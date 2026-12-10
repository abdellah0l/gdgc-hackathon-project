# Abdellah (lead)

## Better Auth
- Works now: Server config validates the Better Auth secret and URL, supports email/password, and enables OAuth only when provider credentials are complete.
- Next: Verify the signup/sign-in UI integration after Sohaib's PR lands.

## Database seed
- Works now: `npm run db:seed -- --email you@example.com` idempotently adds demo products, tests, metrics, orders, and formula-based verdicts for an existing account.
- Next: Team members should run it only after `db:push` on their own database and signing up.

## Dashboard database list
- Works now: `/dashboard` reads the signed-in user's test list from `tests.list` instead of rendering the mock fixture.
- Next: Verify seeded records in the dashboard after signing in; detail and creation screens remain mocked.

## Product image upload
- Works now: The new-test form accepts a direct UploadThing image upload and saves its returned URL with the product.
- Next: Verify a real upload and test creation with UploadThing credentials configured.

## Live database mode
- Works now: Mock mode is off, so tests, test details, and public pre-orders use the tRPC database paths.
- Next: Verify the full flow with a signed-in seeded account; simulated ad metrics remain demo-generated and are persisted to the database.

## Vercel preview access
- Works now: Team PRs through #15 are merged, and their quality checks passed.
- Next: Verify an owner-authored PR deploys a Vercel preview, then resolve the Vercel team access issue for contributor previews.
