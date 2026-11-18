import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Match Next.js precedence: process environment, then .env.local, then .env.
config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL || "",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  },
  strict: true,
});
