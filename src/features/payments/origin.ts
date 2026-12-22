import "server-only";
import { headers } from "next/headers";

export const requestOrigin = async () => {
  const headerList = await headers();
  const origin = headerList.get("origin");

  if (origin) {
    return origin;
  }

  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const protocol = headerList.get("x-forwarded-proto") ?? "https";

  return `${protocol}://${host}`;
};
