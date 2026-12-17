# Database tests

`npm test` calls the API route handlers, Server Actions and data functions directly against a real
Postgres database. No dev server or browser is needed. Vercel Blob is faked in memory.

**Every table in the test database is wiped.** Set `TEST_DATABASE_URL` in `.env.test.local` (gitignored)
to a throwaway Neon branch or a local database, never the app's own. The setup refuses to run if it
matches a `DATABASE_URL` in your env files.

```sh
neon branches create --name qa-db-check                       # once
DATABASE_URL="$(neon cs qa-db-check)" npm run db:migrate      # after each new migration
npm test
```
