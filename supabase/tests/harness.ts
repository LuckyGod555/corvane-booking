import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";

const supabaseDir = join(import.meta.dirname, "..");

const supabaseStubs = `
create schema extensions;
create schema auth;
create role anon nologin;
create role authenticated nologin;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}'::jsonb);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
create publication supabase_realtime;
set search_path = public, extensions;
`;

export type QueryResult<T> = {
  rows?: T[];
  error?: string;
};

export const createDatabase = async () => {
  const db = new PGlite({
    extensions: {
      btree_gist
    }
  });

  await db.exec(supabaseStubs);

  for (const file of readdirSync(join(supabaseDir, "migrations")).sort()) {
    await db.exec(readFileSync(join(supabaseDir, "migrations", file), "utf8"));
  }

  await db.exec(readFileSync(join(supabaseDir, "seed.sql"), "utf8"));

  const query = async <T>(sql: string, params: unknown[] = []): Promise<QueryResult<T>> => {
    try {
      return {
        rows: (await db.query<T>(sql, params)).rows
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : String(error)
      };
    }
  };

  const as = async <T>(userId: string | null, sql: string, params: unknown[] = []) => {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
    await db.exec(`set role ${userId ? "authenticated" : "anon"}`);

    try {
      return await query<T>(sql, params);
    } finally {
      await db.exec("reset role");
    }
  };

  const createUser = async (id: string, role: "customer" | "admin" = "customer", name = "") => {
    await db.query("insert into auth.users (id, raw_user_meta_data) values ($1, $2)", [
      id,
      {
        full_name: name
      }
    ]);

    if (role === "admin") {
      await db.query("update public.profiles set role = 'admin' where id = $1", [id]);
    }
  };

  const ids = Object.fromEntries(
    (
      await db.query<{ slug: string; id: string }>(
        "select slug, id from public.services union all select slug, id from public.barbers"
      )
    ).rows.map((row) => [row.slug, row.id])
  );

  const nextWeekday = async (weekday: number) =>
    (
      await db.query<{ day: string }>(
        `select d::date::text as day
         from generate_series(
           (now() at time zone 'America/New_York')::date + 2,
           (now() at time zone 'America/New_York')::date + 9,
           interval '1 day'
         ) d
         where extract(dow from d) = $1
         limit 1`,
        [weekday]
      )
    ).rows[0].day;

  return {
    db,
    query,
    as,
    createUser,
    ids,
    nextWeekday
  };
};
