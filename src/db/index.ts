import "server-only";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

let client: Client | undefined;

/** Lazily initialize the server-side connection; UI prototypes do not need credentials. */
export function getDb() {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (!url || !authToken) {
    throw new Error("Укажите TURSO_DATABASE_URL и TURSO_AUTH_TOKEN в серверном окружении.");
  }
  client ??= createClient({ url, authToken });
  return drizzle(client);
}
