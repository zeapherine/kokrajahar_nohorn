import { readFileSync, existsSync } from "node:fs";
import { parseEnv } from "node:util";
import { beforeEach, vi } from "vitest";

import { nextMocks, blobStore } from "./helpers/mocks";

// Every table is wiped before each test file, so refuse to run against the app's own database.
function readEnv(file: string) {
  return existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {};
}

const testUrl = process.env.TEST_DATABASE_URL || readEnv(".env.test.local").TEST_DATABASE_URL;
if (!testUrl) throw new Error("Set TEST_DATABASE_URL (environment or .env.test.local). See tests/README.md.");

// Same Neon endpoint with or without the pooler counts as the same database.
const identity = (url: string) => {
  const u = new URL(url);
  return `${u.hostname.replace("-pooler", "")}${u.pathname}`;
};
const appUrls = [".env", ".env.local", ".env.development.local", ".env.production.local"].flatMap((file) => {
  const env = readEnv(file);
  return [env.DATABASE_URL, env.DATABASE_URL_UNPOOLED].filter(Boolean) as string[];
});
if (appUrls.some((url) => identity(url) === identity(testUrl))) {
  throw new Error("TEST_DATABASE_URL points at a database the app uses. Tests would wipe it.");
}

process.env.DATABASE_URL = testUrl;
process.env.PLEDGE_EXPORT_TOKEN = "test-export-token";
process.env.BLOB_READ_WRITE_TOKEN = "test-blob-token"; // Blob itself is mocked below.

vi.mock("next/headers", () => ({ cookies: async () => nextMocks.cookieStore }));
vi.mock("next/cache", () => ({ io: async () => {}, refresh: () => {} }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new nextMocks.Redirect(url);
  },
}));
vi.mock("@vercel/blob", () => ({
  put: async (path: string, body: Buffer, options: { contentType: string; access: string }) => {
    blobStore.set(path, { body, ...options });
    return { pathname: path };
  },
  get: async (path: string) => {
    const file = blobStore.get(path);
    return file ? { statusCode: 200, stream: new Blob([new Uint8Array(file.body)]).stream(), blob: file } : null;
  },
}));

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
