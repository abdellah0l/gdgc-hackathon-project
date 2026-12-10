# Sohaib — frontend pages

- Works now: `/dashboard`, `/dashboard/new`, `/dashboard/[id]` and `/p/[slug]` are built from the tRPC contract, with typed mock fixtures rendering until the routers exist (`USE_MOCKS` in `src/mocks/mock-mode.ts`).
- Next: flip `USE_MOCKS` to `false` once Noah's routers are live, add UploadThing upload to the new-test form, and verify the stale-verdict "Recompute" flow with real orders.
- Added: marketing landing page at `/` (hero with sample verdict, how it works, the maths, the three verdicts, closing CTA), using tokens, shadcn primitives and lucide icons only.
- Works now: hero and footer CTAs route through the auth flow, with the create-test CTA returning signed-up users to the new-test page.

## Auth UI
- Works now: `/auth` supports Better Auth email/password signup and sign-in with validation, pending, success, and safe error states.
- Next: verify signup and sign-in with a test account on a non-demo database.

## Design compliance
- Fixed: nav, loading spinner and table/loader sizes now use `globals.css` tokens and the DESIGN.md spacing scale (no zinc/blue utilities, no arbitrary `[...]` values).
- Next: lead should fill the `FILL IN` colour/font/theme values and align the `ui/` primitives (card radius, button heights, in-button icon size) with DESIGN.md.
