# Project brain (humans and AI agents read this first)

## Goal
- App: ProCom
- Challenge: build a solution for the e-commercer
- One-liner: 
- Demo story (3-5 clicks the judges will see): <fill in>

## Team
| Person | Role | Owns |
|---|---|---|
| Abdellah | Lead | Schema, tRPC contract, auth, config, env, merging, deploy |
| Sohaib | Frontend | Pages, components, hooks, UI states |
| Noah | Backend | tRPC routers, business logic, AI calls, uploads |

## Stack
Next.js 16 App Router, TypeScript, tRPC, TanStack Query, Drizzle + Neon Postgres,
Better-Auth, Arcjet, Vercel AI SDK, UploadThing, Tailwind, shadcn/ui.

## Ownership (stay inside your folders)
| Area | Folders | Owner |
|---|---|---|
| Frontend | `src/app/` (pages and layouts), `src/components/` (not `ui/`), `src/hooks/` | Sohaib |
| Backend | `src/server/routers/`, `src/app/api/v1/trpc/`, `src/app/api/v1/uploadthing/`, `src/utils/` | Noah |
| Lead-only (ask first) | `src/drizzle/`, `src/server/index.ts`, `src/server/trpc.ts`, `src/lib/`, `src/data/env/`, `src/middleware.ts`, `src/components/ui/`, `src/app/globals.css`, `src/app/layout.tsx`, `package.json`, config files, `.github/`, `AGENTS.md`, `DESIGN.md` | Abdellah |

Need a change in someone else's area? Ask its owner in the team chat. Do not edit it yourself.

## The contract (how frontend and backend work in parallel)
- The Drizzle schema and tRPC router inputs/outputs are the contract. The lead defines them first and pushes them to `main`.
- **Noah** implements the procedures behind the agreed inputs and outputs. Do not change an input or output shape without telling Sohaib and the lead.
- **Sohaib** builds against the tRPC types (`trpc.<router>.<procedure>`). If the backend is not merged yet, use fake data behind the same shape, then swap it in.
- Export each procedure's zod input schema so the frontend can reuse it for form validation.

## Commands
- `npm run dev`
- `npm run typecheck` / `npm run lint` / `npm run build` (all must pass before a PR)
- `npm run db:push` (your own Neon branch only)

## Rules (no branch protection, so these are agreements, follow them exactly)
1. **Never push to `main`.** Not even a small fix. One task, one branch (`feat/...`, `fix/...`, `chore/...`), one small PR.
2. **Only the lead merges.** Never merge your own PR, and never merge anyone's.
3. **Do not ask to merge while CI is red.** The lead does not merge red PRs.
4. Keep PRs under about 400 lines and branches under a day. Commit with `feat:`, `fix:`, `chore:`.
5. Pull `main` after every merge announcement. If `main` is red, fixing it comes first.
6. Never commit `.env` or any secret. A new env var goes into `.env.example`, `src/data/env/server.ts` and `.github/workflows/ci.yml` (ask the lead).
7. Never force push, rewrite shared history or delete other people's branches.

## Frontend rules
Read `DESIGN.md` before any UI work and follow it exactly: tokens only, the type and
spacing scales, shadcn components, mobile first (375 px), and loading, empty, error
and success states for every screen. If a `FILL IN` value you need is empty, stop and ask the lead.

### Auth UI follow-up (Sohaib)
- Build the `/auth` signup and sign-in UI with email and password, using the existing `authClient` in `src/lib/auth-client.ts`; Better Auth server and API configuration are already in place.
- Use the typed Better Auth email signup/sign-in methods. Do not create a parallel API or mock authentication flow.
- Include name, email, and password for signup; email and password for sign-in; add clear validation, pending, success, and safe error states.
- After successful authentication, navigate to `/dashboard` and refresh the router. Use the existing auth hook/client to reflect session state.
- Keep changes in frontend-owned folders. Do not edit auth configuration, the auth API route, schema, env, or config files; ask the lead if integration changes are needed.
- Do not add OAuth UI unless the lead confirms provider credentials are configured.

## Backend rules
- One router per feature in `src/server/routers/`, registered by the lead in `src/server/index.ts`.
- Use `protectedProcedure` for anything that needs a logged-in user or costs money (AI calls, uploads). Use `publicProcedure` only if the contract says so.
- Validate every input with zod. Check ownership before updating or deleting a row.
- Server-only code (db, secrets, AI calls) is never imported into client components.
- Never log secrets or full user data.

## Database changes
1. Tell the lead in the team chat first. Do not edit `src/drizzle/` yourself.
2. The lead makes a small PR with only the schema change and merges it.
3. After the announcement, everyone runs `git pull` then `npm run db:push` on their own Neon branch.
4. Prefer adding tables and optional columns. Avoid renaming or deleting columns.
5. Only the lead runs `db:push` on the demo database.

## Task loop (follow in order)
1. Start: `git switch main && git pull`, then `git switch -c feat/<task>`.
2. Read `docs/DECISIONS.md` and `docs/progress/`, then build only your task.
3. Run `npm run typecheck && npm run lint && npm run build`.
4. Add 2 lines to your own file (`docs/progress/sohaib.md` or `docs/progress/noah.md`): what works now, what is next.
5. Commit, run `git pull origin main`, resolve conflicts, rerun step 3.
6. Push the branch and open a PR. In the description write what changed and **exact steps to test it**.
7. Fix review comments on the same branch. The lead merges.

## After any merge to main
- Commit your work, then `git pull origin main`.
- If packages changed: `npm install`.
- If the schema changed: `npm run db:push` (your own Neon branch only).

## Instructions for AI agents
- Before coding, read `docs/DECISIONS.md` and every file in `docs/progress/`.
- Stay inside your owner's folders. Ask your human before touching a lead-only file.
- Build against the existing tRPC and Drizzle types. Do not invent endpoints, columns or env vars.
- Do not undo anything listed in `docs/DECISIONS.md`.
- Do not add dependencies without asking.
- Never push to `main`, merge a PR, force push, or resolve a conflict in someone else's code without asking.
- After the lead announces the feature freeze, fix bugs only.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
