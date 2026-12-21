#!/usr/bin/env node
import {execFileSync} from "node:child_process"
import {createHash} from "node:crypto"
import {existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync} from "node:fs"
import {basename, dirname, join, posix, relative, resolve} from "node:path"
import {fileURLToPath} from "node:url"

const SELF = fileURLToPath(import.meta.url)
const SCRIPT = (process.argv[1] ?? SELF).replaceAll("\\", "/")
const COPY = "docs/verify.mjs"
const LOCK = "docs/verify.lock.json"
const LEGACY_LOCK = "docs/.local/doc-check.lock.json"
const TASK = `node ${COPY} --hook pre-commit`
const HOOK = `test ! -f ${COPY} || ${TASK}`
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "coverage"])
const LIST_LIMIT = 15
const WORKFLOW = ".github/workflows/docs-verify.yml"
const WORKFLOW_TEXT = `name: Docs Verify

on:
  pull_request:
  push:
    branches:
      - main
      - dev

jobs:
  docs-verify:
    name: Docs Verify
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - name: Check docs against the changed code
        run: node ${COPY} --ci "$BASE"
        env:
          BASE: \${{ github.event.pull_request.base.sha || github.event.before }}
`

const findRoot = (start) => {
  let dir = resolve(start)

  while (true) {
    if (existsSync(join(dir, "docs", "README.md"))) {
      return dir
    }

    const parent = dirname(dir)

    if (parent === dir) {
      return null
    }

    dir = parent
  }
}

const splitList = (value) => {
  const items = []
  let depth = 0
  let current = ""

  for (const char of value) {
    if (char === "{") {
      depth++
    } else if (char === "}") {
      depth = Math.max(0, depth - 1)
    }

    if (char === "," && depth === 0) {
      items.push(current)
      current = ""
      continue
    }

    current += char
  }

  items.push(current)

  return items
}

const headingSlugs = (text) => {
  const slugs = new Set()
  const seen = new Map()

  for (const match of text.replace(/```[\s\S]*?```/g, "").matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const base = match[1]
      .toLowerCase()
      .replace(/<[^>]*>/g, "")
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .replace(/\s/g, "-")
    const count = seen.get(base) ?? 0

    slugs.add(count ? `${base}-${count}` : base)
    seen.set(base, count + 1)
  }

  for (const match of text.matchAll(/<a\s+(?:name|id)=["']([^"']+)["']/g)) {
    slugs.add(match[1])
  }

  return slugs
}

const parseFrontmatter = (text) => {
  const match =
    text.match(/<!--\r?\n((?:(?!-->)[\s\S])*?)\r?\n-->\s*$/) ??
    text.match(/^---\r?\n([\s\S]*?)\r?\n---/)

  if (!match) {
    return {}
  }

  const result = {}
  let key = null

  for (const line of match[1].split(/\r?\n/)) {
    const inline = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/)

    if (inline) {
      key = inline[1]

      const value = inline[2].trim()

      result[key] = value.startsWith("[")
        ? splitList(value.replace(/^\[|\]$/g, ""))
            .map((item) => item.trim().replace(/^["']|["']$/g, ""))
            .filter(Boolean)
        : value
          ? value.replace(/^["']|["']$/g, "")
          : []
      continue
    }

    const item = line.match(/^\s*-\s*(.+)$/)

    if (item && key && Array.isArray(result[key])) {
      result[key].push(item[1].trim().replace(/^["']|["']$/g, ""))
    }
  }

  return result
}

const globToRegex = (glob) => {
  let source = ""

  for (let index = 0; index < glob.length; index++) {
    const char = glob[index]

    if (char === "*" && glob[index + 1] === "*") {
      const slash = glob[index + 2] === "/"

      source += slash ? "(?:.*/)?" : ".*"
      index += slash ? 2 : 1
    } else if (char === "*") {
      source += "[^/]*"
    } else if (char === "?") {
      source += "[^/]"
    } else if (char === "{") {
      source += "(?:"
    } else if (char === "}") {
      source += ")"
    } else if (char === ",") {
      source += "|"
    } else {
      source += char.replace(/[.+^$()|[\]\\]/g, "\\$&")
    }
  }

  return new RegExp(`^${source}$`)
}

const matcher = (globs) => {
  const patterns = globs.map((glob) => globToRegex(glob.replace(/\/$/, "/**")))

  return (path) => patterns.some((pattern) => pattern.test(path))
}

const walk = (root, dir = "") => {
  const files = []

  for (const entry of readdirSync(join(root, dir), {withFileTypes: true})) {
    const path = dir ? `${dir}/${entry.name}` : entry.name

    if (entry.isDirectory()) {
      if (!(SKIP_DIRS.has(entry.name) || path === "docs/.local")) {
        files.push(...walk(root, path))
      }
    } else if (entry.isFile()) {
      files.push(path)
    }
  }

  return files
}

const listFiles = (root) => {
  try {
    const output = execFileSync(
      "git",
      ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        stdio: ["ignore", "pipe", "ignore"]
      }
    )

    return [...new Set(output.split("\0").filter(Boolean))]
      .filter((path) => !path.startsWith("docs/.local/"))
      .filter((path) => existsSync(join(root, path)))
      .sort()
  } catch {
    return walk(root).sort()
  }
}

const hashFile = (root, path) =>
  createHash("sha256")
    .update(readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n"))
    .digest("hex")
    .slice(0, 16)

const normalized = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n")

const lockPath = (root) =>
  existsSync(join(root, COPY)) || existsSync(join(root, LOCK)) ? LOCK : LEGACY_LOCK

const command = (root) => (existsSync(join(root, COPY)) ? `node ${COPY}` : `node "${SCRIPT}"`)

const copyOutdated = (root) => {
  const copy = join(root, COPY)

  return existsSync(copy) && resolve(copy) !== resolve(SELF) && normalized(copy) !== normalized(SELF)
}

const readLock = (root, path = lockPath(root)) => {
  if (!existsSync(join(root, path))) {
    return {
      version: 1,
      docs: {}
    }
  }

  return JSON.parse(readFileSync(join(root, path), "utf8"))
}

const writeLock = (root, lock, path = lockPath(root)) => {
  const docs = Object.fromEntries(
    Object.keys(lock.docs)
      .sort()
      .map((doc) => [
        doc,
        {
          files: lock.docs[doc].files
        }
      ])
  )

  mkdirSync(dirname(join(root, path)), {recursive: true})
  writeFileSync(
    join(root, path),
    `${JSON.stringify(
      {
        version: 1,
        docs
      },
      null,
      2
    )}\n`
  )
}

const loadProject = (root) => {
  const files = listFiles(root)
  const docPaths = files.filter(
    (path) =>
      path === "README.md" ||
      path === "AGENTS.md" ||
      (path.startsWith("docs/") && path.endsWith(".md"))
  )
  const docs = docPaths.map((path) => {
    const text = readFileSync(join(root, path), "utf8")
    const meta = parseFrontmatter(text)
    const sources = Array.isArray(meta.sources) ? meta.sources : []

    return {
      path,
      text,
      meta,
      sources,
      misplaced: !Object.keys(meta).length && /<!--[ \t]*\r?\n\s*(?:sources|coverage|ignore):/.test(text),
      files: sources.length ? files.filter(matcher(sources)) : []
    }
  })
  const config = docs.find((doc) => doc.path === "docs/README.md")?.meta ?? {}
  const enabled = docs.some((doc) => doc.sources.length) || existsSync(join(root, COPY))

  return {
    files,
    docs,
    config,
    enabled
  }
}

const currentHashes = (root, doc) =>
  Object.fromEntries(doc.files.map((path) => [path, hashFile(root, path)]))

const staleDocs = (root, project, lock) =>
  project.docs
    .filter((doc) => doc.sources.length)
    .map((doc) => {
      const now = currentHashes(root, doc)
      const before = lock.docs[doc.path]?.files

      if (!before) {
        return {
          doc: doc.path,
          reason: "never reviewed",
          files: []
        }
      }

      const changed = Object.keys(now).filter((path) => before[path] && before[path] !== now[path])
      const added = Object.keys(now).filter((path) => !before[path])
      const removed = Object.keys(before).filter((path) => !now[path])
      const files = [
        ...changed.map((path) => `changed ${path}`),
        ...added.map((path) => `added ${path}`),
        ...removed.map((path) => `removed ${path}`)
      ]

      return files.length
        ? {
            doc: doc.path,
            reason: "code changed since last review",
            files
          }
        : null
    })
    .filter(Boolean)

const emptySources = (project) =>
  project.docs
    .filter((doc) => doc.sources.length && !doc.files.length)
    .map((doc) => doc.path)

const uncoveredFiles = (project) => {
  const coverage = Array.isArray(project.config.coverage) ? project.config.coverage : []

  if (!coverage.length) {
    return []
  }

  const inCoverage = matcher(coverage)
  const ignored = matcher(Array.isArray(project.config.ignore) ? project.config.ignore : [])
  const covered = new Set(project.docs.flatMap((doc) => doc.files))

  return project.files.filter((path) => inCoverage(path) && !ignored(path) && !covered.has(path))
}

const brokenLinks = (root, project) => {
  const broken = []

  for (const doc of project.docs) {
    const text = doc.text.replace(/```[\s\S]*?```/g, "")

    for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const [rawTarget, anchor] = match[1].split("#")
      const target = rawTarget.split("?")[0]

      if (/^[a-z]+:/i.test(target)) {
        continue
      }

      const path = target
        ? posix.normalize(posix.join(posix.dirname(doc.path), decodeURI(target)))
        : doc.path

      if (!existsSync(join(root, path))) {
        broken.push(`${doc.path} -> ${match[1]}`)
        continue
      }

      if (anchor && path.endsWith(".md") && statSync(join(root, path)).isFile()) {
        const slugs = headingSlugs(readFileSync(join(root, path), "utf8"))

        if (!slugs.has(decodeURIComponent(anchor))) {
          broken.push(`${doc.path} -> ${match[1]} (no such heading)`)
        }
      }
    }
  }

  return broken
}

const undocumentedEnv = (root, project) => {
  const example = join(root, ".env.example")

  if (!existsSync(example)) {
    return []
  }

  const text = project.docs.map((doc) => doc.text).join("\n")
  const annotated = new Set()
  const names = []
  let comment = ""

  for (const line of readFileSync(example, "utf8").split(/\r?\n/)) {
    const variable = line.match(/^([A-Z][A-Z0-9_]*)=/)

    if (variable) {
      names.push(variable[1])

      if (/\brequired:/i.test(comment)) {
        annotated.add(variable[1])
      }

      comment = ""
    } else {
      comment = line.startsWith("#") ? `${comment}\n${line}` : ""
    }
  }

  return [...new Set(names)].filter((name) => !annotated.has(name) && !new RegExp(`\\b${name}\\b`).test(text))
}

const check = (root, project = loadProject(root)) => {
  if (!project.enabled) {
    return null
  }

  const lock = readLock(root)

  return {
    stale: staleDocs(root, project, lock),
    emptySources: emptySources(project),
    misplaced: project.docs.filter((doc) => doc.misplaced).map((doc) => doc.path),
    uncovered: uncoveredFiles(project),
    brokenLinks: brokenLinks(root, project),
    undocumentedEnv: undocumentedEnv(root, project)
  }
}

const countIssues = (result) =>
  result.stale.length +
  result.emptySources.length +
  result.misplaced.length +
  result.uncovered.length +
  result.brokenLinks.length +
  result.undocumentedEnv.length

const limited = (items) =>
  items.length > LIST_LIMIT
    ? [...items.slice(0, LIST_LIMIT), `… and ${items.length - LIST_LIMIT} more`]
    : items

const format = (result) => {
  const lines = []

  if (result.stale.length) {
    lines.push("Stale docs (code changed since the doc was last reviewed):")

    for (const item of result.stale) {
      lines.push(`- ${item.doc} (${item.reason})`)
      lines.push(...limited(item.files).map((file) => `    ${file}`))
    }
  }

  if (result.emptySources.length) {
    lines.push("Docs whose `sources` match no file:", ...result.emptySources.map((path) => `- ${path}`))
  }

  if (result.misplaced.length) {
    lines.push(
      "Docs whose hidden block is not at the very end of the file (move it there):",
      ...result.misplaced.map((path) => `- ${path}`)
    )
  }

  if (result.uncovered.length) {
    lines.push(
      "Code files not covered by any doc `sources` (add them to a doc, or to `ignore` in docs/README.md):",
      ...limited(result.uncovered).map((path) => `- ${path}`)
    )
  }

  if (result.brokenLinks.length) {
    lines.push("Broken links:", ...result.brokenLinks.map((link) => `- ${link}`))
  }

  if (result.undocumentedEnv.length) {
    lines.push(
      "Variables in .env.example with no `required:` comment above them and no mention in any doc:",
      ...result.undocumentedEnv.map((name) => `- ${name}`)
    )
  }

  return lines.join("\n")
}

const accept = (root, targets) => {
  const project = loadProject(root)
  const lock = readLock(root)
  const wanted = targets.map((target) => relative(root, resolve(target)).replaceAll("\\", "/"))
  const docs = project.docs.filter(
    (doc) => doc.sources.length && (!wanted.length || wanted.includes(doc.path))
  )

  for (const doc of docs) {
    lock.docs[doc.path] = {
      files: currentHashes(root, doc)
    }
  }

  for (const path of Object.keys(lock.docs)) {
    if (!project.docs.some((doc) => doc.path === path && doc.sources.length)) {
      delete lock.docs[path]
    }
  }

  writeLock(root, lock)

  return docs.map((doc) => doc.path)
}

const gitPaths = (root, args) =>
  execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"]
  })
    .split("\0")
    .filter(Boolean)

const stagedFiles = (root) => {
  try {
    return new Set(gitPaths(root, ["diff", "--cached", "--name-only", "--relative", "-z", "--no-renames", "--diff-filter=ACMRD"]))
  } catch {
    return new Set()
  }
}

const scopeToChanged = (result, project, changed) => {
  const docFiles = new Map(project.docs.map((doc) => [doc.path, doc.files]))
  const touches = (item) =>
    changed.has(item.doc) ||
    (docFiles.get(item.doc) ?? []).some((path) => changed.has(path)) ||
    item.files.some((entry) => changed.has(entry.replace(/^\w+ /, "")))

  return {
    stale: result.stale.filter(touches),
    emptySources: result.emptySources.filter((path) => changed.has(path)),
    misplaced: result.misplaced.filter((path) => changed.has(path)),
    uncovered: result.uncovered.filter((path) => changed.has(path)),
    brokenLinks: result.brokenLinks.filter((link) => changed.has(link.split(" -> ")[0])),
    undocumentedEnv: changed.has(".env.example") ? result.undocumentedEnv : []
  }
}

const indexLock = (root) => {
  try {
    return JSON.parse(
      execFileSync("git", ["show", `:${LOCK}`], {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        stdio: ["ignore", "pipe", "ignore"]
      })
    )
  } catch {
    return {
      version: 1,
      docs: {}
    }
  }
}

const unstagedReviews = (root, project, staged) => {
  if (lockPath(root) !== LOCK || !existsSync(join(root, LOCK))) {
    return []
  }

  const before = indexLock(root).docs ?? {}
  const now = readLock(root).docs
  const docFiles = new Map(project.docs.map((doc) => [doc.path, doc.files]))
  const fingerprint = (entry) => JSON.stringify(entry?.files ?? null)

  return [...new Set([...Object.keys(before), ...Object.keys(now)])]
    .filter((doc) => fingerprint(before[doc]) !== fingerprint(now[doc]))
    .filter((doc) => staged.has(doc) || (docFiles.get(doc) ?? []).some((path) => staged.has(path)))
    .sort()
}

const runPreCommit = () => {
  const root = findRoot(process.cwd())

  if (!root) {
    process.exit(0)
  }

  const staged = stagedFiles(root)

  if (!staged.size) {
    process.exit(0)
  }

  const project = loadProject(root)
  const result = check(root, project)

  if (!result) {
    process.exit(0)
  }

  const scoped = scopeToChanged(result, project, staged)
  const unstaged = unstagedReviews(root, project, staged)

  if (!(countIssues(scoped) || unstaged.length)) {
    process.exit(0)
  }

  const lines = countIssues(scoped) ? [format(scoped)] : []

  if (unstaged.length) {
    lines.push(
      `Reviews recorded in ${LOCK} but not staged:`,
      ...unstaged.map((doc) => `- ${doc}`)
    )
  }

  process.stderr.write(
    `${lines.join("\n")}\nDocs Verify: commit blocked. Bring the docs in line with the staged code, record each with ${command(root)} --accept <doc>, and stage ${LOCK} with the change.\n`
  )
  process.exit(1)
}

const changedSince = (root, base) => {
  try {
    execFileSync("git", ["cat-file", "-e", `${base}^{commit}`], {
      cwd: root,
      stdio: "ignore"
    })
  } catch {
    return null
  }

  try {
    return new Set(
      gitPaths(root, ["diff", "--name-only", "--relative", "-z", "--no-renames", "--diff-filter=ACMRD", `${base}...HEAD`])
    )
  } catch {
    return null
  }
}

const runCi = (base) => {
  const root = findRoot(process.cwd())

  if (!root) {
    process.stdout.write("Docs Verify: no docs/README.md found; nothing to check.\n")
    process.exit(0)
  }

  const project = loadProject(root)
  const result = check(root, project)

  if (!result) {
    process.stdout.write("Docs Verify: no doc declares `sources`; nothing to check.\n")
    process.exit(0)
  }

  const changed = base ? changedSince(root, base) : null
  const scoped = changed ? scopeToChanged(result, project, changed) : result
  const scope = changed ? `changes since ${base.slice(0, 12)}` : "the whole project"
  const issues = countIssues(scoped)

  if (!issues) {
    process.stdout.write(`Docs Verify: docs are in sync with ${scope}.\n`)
    process.exit(0)
  }

  process.stderr.write(
    `${format(scoped)}\nDocs Verify: ${issues} issue(s) in ${scope}. Bring the docs in line with the code, record each with node ${COPY} --accept <doc>, and commit ${LOCK} with the change.\n`
  )
  process.exit(1)
}

const editJson = (path, edit) => {
  const text = existsSync(path) ? readFileSync(path, "utf8") : null
  const data = text ? JSON.parse(text) : {}
  const before = JSON.stringify(data)

  edit(data)

  if (text && JSON.stringify(data) === before) {
    return false
  }

  writeFileSync(path, `${JSON.stringify(data, null, text?.match(/^([ \t]+)"/m)?.[1] ?? 2)}\n`)

  return true
}

const excludeFromBiome = (root) => {
  const path = join(root, "biome.json")

  if (!existsSync(path)) {
    return "no biome.json"
  }

  const text = readFileSync(path, "utf8")

  if (/"!(?:\.\/)?docs(?:\/verify\.\*)?\/?"/.test(text)) {
    return "already excluded"
  }

  const match = text.match(/"includes"\s*:\s*\[(\s*)"\*\*",/)

  if (!match) {
    return `add "!docs/verify.*" to files.includes in biome.json by hand`
  }

  const end = match.index + match[0].length

  writeFileSync(path, `${text.slice(0, end)}${match[1] || " "}"!docs/verify.*",${text.slice(end)}`)

  return "excluded docs/verify.*"
}

const ensureText = (path, present, add) => {
  const raw = existsSync(path) ? readFileSync(path, "utf8") : ""

  if (present.test(raw)) {
    return false
  }

  const text = raw && !raw.endsWith("\n") ? `${raw}\n` : raw

  writeFileSync(path, add(text))

  return true
}

const run = (root, program, args) =>
  execFileSync(program, args, {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32"
  })

const setup = (root, filesOnly) => {
  const done = []

  if (resolve(join(root, COPY)) === resolve(SELF)) {
    process.stderr.write(`Docs Verify: run --setup from the original script, not from ${COPY}.\n`)
    process.exit(1)
  }

  if (!existsSync(join(root, COPY)) || copyOutdated(root)) {
    writeFileSync(join(root, COPY), normalized(SELF))
    done.push(`${COPY}: written`)
  }

  const workflow = join(root, WORKFLOW)

  if (!existsSync(workflow) || normalized(workflow) !== WORKFLOW_TEXT) {
    const replaced = existsSync(workflow)

    mkdirSync(dirname(workflow), {recursive: true})
    writeFileSync(workflow, WORKFLOW_TEXT)
    done.push(`${WORKFLOW}: ${replaced ? "replaced (local edits to this file are not kept)" : "written"}`)
  }

  if (existsSync(join(root, LEGACY_LOCK)) && !existsSync(join(root, LOCK))) {
    writeLock(root, readLock(root, LEGACY_LOCK), LOCK)
    unlinkSync(join(root, LEGACY_LOCK))
    done.push(`${LOCK}: moved from ${LEGACY_LOCK}`)
  }

  const manifest = join(root, "package.json")
  let hasDependency = false
  let wiring = "simple-git-hooks pre-commit"
  const changed = editJson(manifest, (data) => {
    data.name ??= basename(root).toLowerCase()
    data.private ??= true
    data.scripts ??= {}
    data["simple-git-hooks"] ??= {}

    const prepare = data.scripts.prepare
    const preCommit = data["simple-git-hooks"]["pre-commit"]
    const lintStaged = data["lint-staged"]

    hasDependency = Boolean(
      data.devDependencies?.["simple-git-hooks"] || data.dependencies?.["simple-git-hooks"]
    )

    if (!prepare?.includes("simple-git-hooks")) {
      data.scripts.prepare = prepare ? `${prepare} && simple-git-hooks` : "simple-git-hooks"
    }

    if (lintStaged && preCommit?.includes("lint-staged")) {
      const globs = Object.keys(lintStaged)

      wiring = "lint-staged, first task for every staged file"

      if (JSON.stringify(lintStaged).includes(COPY)) {
        return
      }

      if (globs.length === 1) {
        data["lint-staged"] = {
          "*": [TASK, ...[lintStaged[globs[0]]].flat()]
        }
      } else {
        wiring = `lint-staged has several globs: merge them by hand into "*": ["${TASK}", ...]`
      }
    } else if (!preCommit) {
      data["simple-git-hooks"]["pre-commit"] = HOOK
    } else if (!preCommit.includes(COPY)) {
      data["simple-git-hooks"]["pre-commit"] = `${HOOK} && ${preCommit}`
    }
  })

  done.push(`package.json: ${changed ? "updated" : "unchanged"}; gate runs from ${wiring}`)

  done.push(`biome.json: ${excludeFromBiome(root)}`)

  if (ensureText(join(root, ".gitignore"), /^\S*node_modules\/?\s*$/m, (text) => `${text}node_modules/\n`)) {
    done.push(".gitignore: node_modules added")
  }

  if (
    ensureText(join(root, "pnpm-workspace.yaml"), /^\s+simple-git-hooks:/m, (text) =>
      /^allowBuilds:\s*$/m.test(text)
        ? text.replace(/^allowBuilds:\s*$/m, (line) => `${line}\n  simple-git-hooks: true`)
        : `${text}allowBuilds:\n  simple-git-hooks: true\n`
    )
  ) {
    done.push("pnpm-workspace.yaml: simple-git-hooks allowed to build")
  }

  if (!filesOnly) {
    const workspace = ["-w"]

    if (!hasDependency) {
      run(root, "pnpm", ["add", "-D", ...workspace, "simple-git-hooks"])
      done.push("simple-git-hooks: added to devDependencies")
    } else if (!existsSync(join(root, "node_modules", "simple-git-hooks"))) {
      run(root, "pnpm", ["install"])
    }

    run(root, "pnpm", ["exec", "simple-git-hooks"])
    done.push("git pre-commit hook: installed")
  }

  process.stdout.write(`Docs Verify: setup in ${root}\n${done.map((line) => `- ${line}`).join("\n")}\n`)
}

const main = () => {
  const args = process.argv.slice(2)
  const hookIndex = args.indexOf("--hook")

  if (hookIndex !== -1 && args[hookIndex + 1] === "pre-commit") {
    runPreCommit()

    return
  }

  if (hookIndex !== -1) {
    process.exit(0)
  }

  const ciIndex = args.indexOf("--ci")

  if (ciIndex !== -1) {
    runCi(args[ciIndex + 1] ?? "")

    return
  }

  const root = findRoot(process.cwd())

  if (!root) {
    process.stdout.write("Docs Verify: no docs/README.md found in this directory or above.\n")
    process.exit(0)
  }

  if (args[0] === "--setup") {
    setup(root, args.includes("--files-only"))
    process.exit(0)
  }

  if (args[0] === "--accept") {
    const accepted = accept(root, args.slice(1))

    process.stdout.write(`Docs Verify: accepted ${accepted.length} doc(s):\n${accepted.map((path) => `- ${path}`).join("\n")}\n`)
    process.exit(0)
  }

  const outdated = copyOutdated(root)
    ? `Docs Verify: ${COPY} is older than the original; run node "${SCRIPT}" --setup.\n`
    : ""
  const result = check(root)

  if (!result) {
    process.stdout.write(`${outdated}Docs Verify: no doc declares \`sources\`; nothing to check.\n`)
    process.exit(0)
  }

  const issues = countIssues(result)

  process.stdout.write(
    `${outdated}${issues ? `${format(result)}\nDocs Verify: ${issues} issue(s).\n` : "Docs Verify: docs are in sync with the code.\n"}`
  )
  process.exit(issues ? 1 : 0)
}

main()
