# Abdellah (lead)

## Better Auth
- Works now: Server config validates the Better Auth secret and URL, supports email/password, and enables OAuth only when provider credentials are complete.
- Next: Verify the signup/sign-in UI integration after Sohaib's PR lands.

## Database seed
- Works now: `npm run db:seed -- --email you@example.com` idempotently adds demo products, tests, metrics, orders, and formula-based verdicts for an existing account.
- Next: Team members should run it only after `db:push` on their own database and signing up.
