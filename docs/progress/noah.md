# Noah (backend)

## Tests CRUD, landing page, orders
- Works now: `tests.create`, `tests.list`, `tests.byId`, `tests.delete`, `landing.bySlug`, `orders.create` (rate limited), formulas in `src/lib/analysis.ts`.

## Simulation and verdict
- Works now: `tests.simulate` (3 scenarios, repeatable) and `tests.computeVerdict` (formulas decide, AI explains, plain template if the AI fails).
- Demo tip: use an ad budget of at least 3000 DZD and 2x the margin, otherwise no whole number of orders can give "risky" or "weak".

## AI video and landing copy
- Works now: `tests.generateVideo` (background job, retry after 10 min if the server died) and `tests.generateLandingCopy`. Tested with mocked models only: the AI Gateway refuses calls until a credit card is added.
- Next: try both with the real models once the gateway is unlocked. `tests.syncMeta` is not started (not needed for the demo).
