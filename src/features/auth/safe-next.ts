export const safeNext = (value: FormDataEntryValue | string | null | undefined) => {
  const next = typeof value === "string" ? value : "";
  const sameSite = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\");

  return sameSite ? next : "/account";
};
