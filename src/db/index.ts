import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

// Neon (HTTP) in production; a plain local Postgres in development when DATABASE_URL points at localhost.
export function isLocalDatabase(url: string) {
  const host = new URL(url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  if (isLocalDatabase(url)) {
    // Same query API; typed as the Neon client because the app only uses what both support (no transactions).
    return drizzlePg({ client: new Pool({ connectionString: url, max: 5 }), schema }) as unknown as ReturnType<
      typeof createNeonDb
    >;
  }
  return createNeonDb(url);
}

function createNeonDb(url: string) {
  return drizzleNeon({ client: neon(url), schema });
}

let db: ReturnType<typeof createDb> | undefined;

// Created lazily so builds and pages that never touch the database don't need DATABASE_URL.
export function getDb() {
  db ??= createDb();
  return db;
}

export { schema };
