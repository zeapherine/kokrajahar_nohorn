@AGENTS.md

# Kokrajhar Horn Free Town (no_horn)

Single-page civic campaign site for **#ISupportHornFreeKokrajhar**, an initiative of Kokrajhar Municipal Board with Mijing Youth Foundation. The campaign launches 1 January 2027 (IST). Most visitors come from phones and share to iOS, so design mobile-first. SEO matters: metadata is in `src/app/layout.tsx`, plus `src/app/sitemap.ts` and `src/app/robots.ts`.

## Commands

- `npm run dev`: dev server at http://localhost:3000
- `npm run lint`: ESLint (next core-web-vitals + typescript)
- `npm run build`: production build, which also type-checks
- `npm run db:generate` / `npm run db:migrate`: Drizzle migrations (see `src/db/` below)
- `npm run portal:add-official -- --email … --name "…" --role admin`: create a portal account from the shell (used once for the first admin; prints a temporary password)

There is no test suite yet. **A change is done when `npm run lint` and `npm run build` both pass**, and UI changes have been looked at in a browser.

## Stack and config gotchas

- Next.js 16.5 (App Router), React 19.3, TypeScript (strict), Tailwind CSS 4. Read `AGENTS.md`: Next 16 APIs differ from what you remember, so check `node_modules/next/dist/docs/` before using one.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Keep server components free of request-time or clock reads unless they are wrapped properly. `LaunchCountdown.tsx` shows the pattern: `useSyncExternalStore` with a `null` server snapshot.
- Tailwind runs through the `@tailwindcss/turbopack` loader in `next.config.ts`, not PostCSS. Tokens are set with `@theme` in `src/app/globals.css`; there is no `tailwind.config`.
- Path alias: `@/*` → `src/*`.
- Session reads: `getCurrentOfficial()` calls `await io()` before its expiry check. Anything else that reads the clock in a server component must run after a session read or `io()`; use `requestTime()` from `src/lib/portal/data.ts` for "3h ago" labels (the `react-hooks/purity` lint rule flags a bare `Date.now()` in render).

## Structure

- `src/app/page.tsx` puts all the page sections together.
- `src/components/` holds mostly server components (heroes, scenes, motifs). The client components (`"use client"`) are:
  - `SupportActions.tsx`: pledge form, pledge counter, Web Share/PNG sharing, and pledge state saved in localStorage
  - `SiteHeader.tsx` (header for every public page)
  - `LaunchCountdown.tsx`
- `src/app/api/pledges/route.ts`: pledge API. GET returns `{ count }`, POST validates `{ name, driveFor }` with Zod and returns `{ count }` (the new pledge's id = Quiet Driver #).
- `src/app/api/pledges/export/route.ts`: CSV export of all pledges, needs `PLEDGE_EXPORT_TOKEN` (Bearer header or `?token=`).
- `src/db/`: Drizzle ORM schema (`schema.ts`) and lazy client (`getDb()` in `index.ts`, server-only): Neon over HTTP, or node-postgres when `DATABASE_URL` points at localhost. Migrations are in `drizzle/`: change the schema, run `npm run db:generate`, commit the SQL, then `npm run db:migrate`.

### Public feedback, requests and tracking

- `/report` (request: category, map pin via Leaflet + OSM tiles, optional photo, optional contact) and `/feedback` (mood + message, plus the moderated community wall). Both POST multipart to `src/app/api/submissions/route.ts` (Zod, honeypot, 6 per 15 min per IP hash). Photos are shrunk on the phone (`components/public/photo.ts`) and stored in a **private** Vercel Blob store.
- Every submission gets a random ref (`K7QM-2XPA`); `/track/[ref]` shows public status wording and public replies only. Public queries live in `src/lib/public-data.ts` and must never return contact details, IP hashes or internal notes.

### Officials portal (`/portal`)

- Accounts in `officials`, sessions in `sessions` (hashed token, httpOnly cookie `khf_portal`, 14 days). `src/proxy.ts` only does an optimistic redirect; real checks are `requireOfficial()` / `requireAdmin()` in `src/lib/auth/session.ts`, called inside every function in `src/lib/portal/data.ts` and every Server Action in `src/app/portal/actions.ts`.
- `submissions` holds both feedback and requests. `status`: new → action ("Needs action") / later ("Saved for later") → resolved / dismissed. `wall` (feedback only): pending → published / hidden; requests are never published. `submission_events` is the activity log (status, wall, public reply, internal note), each with the official's id.
- Pages under `src/app/portal/(app)/`: overview, inbox (list + detail via `?status=&kind=&view=wall&q=&id=`), map, pledges, volunteers, team, account. Request photos are served only through `/api/portal/photos/[id]`.

## Environment

- `DATABASE_URL`: Neon Postgres connection string (set by the Vercel Neon integration; `vercel env pull .env.local` locally).
- `PLEDGE_EXPORT_TOKEN`: secret for the CSV export route (signed-in officials can also download it from the portal).
- `BLOB_STORE_ID` (with Vercel's OIDC token) or `BLOB_READ_WRITE_TOKEN`: private Vercel Blob store for request photos. Without either, photo uploads are refused with a clear message; everything else works.
- Local development: Homebrew Postgres database `no_horn_dev`, set in `.env.development.local` (`DATABASE_URL=postgres://<user>@localhost:5432/no_horn_dev`). drizzle-kit and `portal:add-official` don't load that file, so pass it inline: `DATABASE_URL=postgres://$USER@localhost:5432/no_horn_dev npm run db:migrate`.
- `NEXT_PUBLIC_SITE_URL`: canonical URL; falls back to https://kokrajharhornfree.org.
- Values live in `.env.local` (gitignored). Don't read it or print its values.

## Design language

- Bodo cultural palette: cream `#FFFDF7`, forest `#0F5132`, crimson `#C81D25`, ochre `#F5B700`, indigo `#1D1636`. These are also `@theme` tokens (`bg-cream`, `text-indigo`, …). Existing components often use the hex values as arbitrary classes (`text-[#1D1636]`). Stay within this palette; don't add new colors.
- Fonts: `font-sans` (Plus Jakarta Sans) for body text, `font-serif` (Playfair Display) for display headings.
- Reuse the motifs before drawing new ones: `BodoMotifs.tsx`, `PatternBorder.tsx` (Aronai borders), and the `.bg-boro-weave` background in `globals.css`.
- The tone is warm, community-led and positive ("Not just a rule. A movement."), never scolding.

## Workflow

- Work on a branch (`feat/…`, `design/…`, `fix/…`), never commit to `main`.
- Commit messages: a short imperative subject, usually with a `feat:` / `fix:` / `chore:` prefix.

## MCP servers (`.mcp.json`)

- **next-devtools**: runtime and build errors and route info from the running `npm run dev`. Check it first when something breaks.
- **playwright**: open localhost:3000 to click through flows and take screenshots. Check UI changes at a phone width (390px) as well as desktop.
- **context7**: current docs for libraries other than Next.js (Tailwind v4, React 19, etc.). For Next.js, use the bundled docs in `node_modules/next/dist/docs/`.
