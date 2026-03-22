import type { Config } from "drizzle-kit";

export default {
  schema: "../shared/src/schema.ts",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env["DATABASE_URL"] ?? "postgresql://oracle:oracle_password@localhost:5432/oracle_db",
  },
} satisfies Config;
