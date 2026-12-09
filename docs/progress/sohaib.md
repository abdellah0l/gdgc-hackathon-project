# Sohaib — frontend pages

- Works now: `/dashboard`, `/dashboard/new`, `/dashboard/[id]` and `/p/[slug]` are built from the tRPC contract, with typed mock fixtures rendering until the routers exist (`USE_MOCKS` in `src/mocks/mock-mode.ts`).
- Next: flip `USE_MOCKS` to `false` once Noah's routers are live, add UploadThing upload to the new-test form, and verify the stale-verdict "Recompute" flow with real orders.
