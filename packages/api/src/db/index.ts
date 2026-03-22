import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@oracle/shared";

const { Pool } = pg;

const connectionString =
  process.env["DATABASE_URL"] ??
  "postgresql://oracle:oracle_password@localhost:5432/oracle_db";

const pool = new Pool({ connectionString, max: 10 });

export const db = drizzle(pool, { schema });

export type Database = typeof db;
