import { config } from "dotenv";
import { createClient } from "@libsql/client";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
if (!url || !authToken) {
  console.error("Укажите TURSO_DATABASE_URL и TURSO_AUTH_TOKEN в .env.local или переменных окружения.");
  process.exitCode = 1;
} else {
  let client;
  try {
    client = createClient({ url, authToken });
    const result = await client.execute("SELECT 1 AS ok");
    if (Number(result.rows[0]?.ok) !== 1) throw new Error("Unexpected response");
    console.log("Соединение с базой установлено (SELECT 1).");
  } catch {
    console.error("Не удалось подключиться к базе. Проверьте URL, токен и доступность Turso.");
    process.exitCode = 1;
  } finally {
    client?.close();
  }
}
