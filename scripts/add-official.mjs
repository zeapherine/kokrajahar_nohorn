// Create a portal account (use this once for the first admin; admins add everyone else in the portal).
//
//   npm run portal:add-official -- --email you@example.org --name "Your Name" --role admin
//
// Prints a temporary password once. The official must choose a new one on first sign-in.
import { randomBytes, scrypt } from "node:crypto";
import { parseArgs, promisify } from "node:util";

import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";

nextEnv.loadEnvConfig(process.cwd());

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    role: { type: "string", default: "admin" },
  },
});

const email = values.email?.trim().toLowerCase();
const name = values.name?.trim();
const role = values.role;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || !["admin", "official"].includes(role)) {
  console.error('Usage: npm run portal:add-official -- --email you@example.org --name "Your Name" [--role admin|official]');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (add it to .env.local).");
  process.exit(1);
}

// Must match src/lib/auth/password.ts
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const chars = Array.from(randomBytes(8), (b) => alphabet[b % alphabet.length]).join("");
const tempPassword = `quiet-road-${chars.slice(0, 4)}-${chars.slice(4)}`;
const salt = randomBytes(16);
const hash = await promisify(scrypt)(tempPassword.normalize("NFKC"), salt, 64, {
  N: 16384,
  r: 8,
  p: 1,
  maxmem: 64 * 1024 * 1024,
});
const passwordHash = ["scrypt", 16384, 8, 1, salt.toString("base64url"), hash.toString("base64url")].join("$");

// Neon over HTTP in production; a plain Postgres connection for a local development database.
const url = process.env.DATABASE_URL;
const isLocal = ["localhost", "127.0.0.1", "::1"].includes(new URL(url).hostname);
let sql = neon(url);
let pool;
if (isLocal) {
  const { default: pg } = await import("pg");
  pool = new pg.Pool({ connectionString: url });
  sql = async (strings, ...params) => {
    const text = strings.reduce((acc, part, i) => acc + part + (i < params.length ? `$${i + 1}` : ""), "");
    return (await pool.query(text, params)).rows;
  };
}
const existing = await sql`select id from officials where email = ${email}`;
if (existing.length > 0) {
  console.error(`An account for ${email} already exists.`);
  await pool?.end();
  process.exit(1);
}
await sql`
  insert into officials (email, name, role, password_hash, must_change_password)
  values (${email}, ${name}, ${role}, ${passwordHash}, true)
`;

console.log(`\nCreated ${role} account for ${name} <${email}>.`);
console.log(`Temporary password (shown once): ${tempPassword}`);
console.log("Sign in at /portal/login; you'll be asked to choose your own password.\n");
await pool?.end();
