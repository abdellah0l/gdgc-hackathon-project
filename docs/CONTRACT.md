# API contract and spec (lead owns it. Ask before changing a shape)

- **Shapes:** `src/server/contract.ts` (zod input and output of every call). The routers in `src/server/routers/` are stubs.
- **Types for components:** `import type { RouterOutputs } from "@/types"`, for example `RouterOutputs["tests"]["byId"]`.
- **Sample data for the frontend:** `src/mocks/fixtures.ts` (typed, so a contract change breaks the build there first).
- Money = integer DZD. Rates = fractions (0.05 = 5%). Dates = ISO 8601 strings (`.toISOString()`).

## Test lifecycle
`draft` -> `generating_video` -> `video_ready` -> `running` -> `finished` (or `failed` with `errorMessage`).
Demo shortcut: `tests.simulate` takes any test except `generating_video` straight to `finished`.

## Procedures
| Call | Access | Input | Output |
|---|---|---|---|
| `tests.create` | seller | `createTestInput` | `{ testId, landingSlug }` |
| `tests.list` | seller | none | list items (id, status, source, adBudget, spend, createdAt, productName, imageUrl, verdict or null) |
| `tests.byId` | owner | `{ testId }` | `testDetailOutput` (product, test, totals, stats, daily[], orders[], verdict, isDemoData) |
| `tests.generateVideo` | owner | `{ testId }` | `{ status: "generating_video" }` right away, finishes in the background |
| `tests.generateLandingCopy` | owner | `{ testId }` | `{ landingHeadline, landingBody }` |
| `tests.simulate` | owner | `{ testId, scenario }` | `{ status: "finished" }` |
| `tests.computeVerdict` | owner | `{ testId }` | `verdictSchema` |
| `tests.syncMeta` | owner | `{ testId }` | `{ success: true }` (later, not for the demo) |
| `tests.delete` | owner | `{ testId }` | `{ success: true }` |
| `landing.bySlug` | PUBLIC | `{ slug }` | `landingOutput` (nothing private) |
| `orders.create` | PUBLIC | `createOrderInput` | `{ ok: true }` |

Rules for every owner call: compare `tests.userId` with `ctx.session.user.id`. Someone else's test answers `NOT_FOUND`.
Public calls never return budget, base cost, stats, other people's orders, phone numbers or addresses.

## Formulas (the verdict comes ONLY from these, never from the AI)
Constants live in one place in the code so they are easy to tune.
- `margin = sellingPrice - baseCost`, `marginPct = margin / sellingPrice`
- `clickRate = clicks / views`, `orderRate = orders / clicks` (0 when the divisor is 0)
- `costPerOrder = spend / orders` (null when orders = 0), `breakEvenCostPerOrder = margin`
- Totals: `spend, views, clicks` = sum of `test_daily_metrics`. `orders` = count of rows in `orders`. Never store totals.

**Verdict**
1. `margin <= 0` -> `not_worth_it`
2. `orders = 0` -> `not_worth_it` if `clicks >= 100`, otherwise `risky`
3. `ratio = costPerOrder / margin`: `<= 0.7` promising, `<= 1.0` risky, otherwise `not_worth_it`

**Units to buy and profit**
- `unitsAffordable = floor(budget / (baseCost + costPerOrder))` (each unit costs its base cost plus the ad cost to sell it)
- promising: `unitsToBuy = unitsAffordable`. risky: `floor(unitsAffordable / 2)`. not_worth_it, or no orders: `0`
- `expectedProfit = round(unitsToBuy * (margin - costPerOrder))`, 0 when `unitsToBuy` is 0

**Confidence:** `low` if `clicks < 100` or `orders < 5`. `high` if `clicks >= 300` and `orders >= 15`. Otherwise `medium`.

**Explanation:** a text model writes it from the numbers, in plain language with 2 or 3 next steps. It must not change any number or the verdict.
Use a plain template as the fallback if the AI call fails, so the dashboard never breaks.

## Simulation spec (`tests.simulate`, label everything "Demo data")
Goal: each scenario must land on the verdict it is named after, for any prices.
- Spend per day: `adBudget` split over `durationDays` with some random weight (the last day takes the remainder).
- Views = `spend / 300 * 1000` (CPM 300 DZD). Clicks = about 1.5% of views, with +-15% noise per day.
- Total demo orders = `round(adBudget / (margin * targetRatio))`, capped at the total clicks, with `targetRatio`:
  `promising 0.4`, `risky 0.85`, `weak 1.8`. Spread across days in proportion to clicks.
- Demo orders: `isDemo = true`, fake names, obviously fake phones (for example `0555xxxxxx`), `createdAt` on that day.
- Make it deterministic per `testId + scenario` (seeded random) so the demo repeats.

## Pages (Sohaib)
- `/dashboard`: `tests.list`, button to `/dashboard/new`
- `/dashboard/new`: form using `createTestInput`, then `tests.create`
- `/dashboard/[id]`: `tests.byId`; buttons for Simulate and Recompute verdict; clicks and orders chart from `daily`
- `/p/[slug]`: `landing.bySlug` plus the order form (`orders.create`). It must say: pre-order, no payment taken.
- Format money with `Intl.NumberFormat` in DZD. Phone and address appear only on the seller's page.
- Show a visible "Demo data" label when `isDemoData` is true. If `verdict.computedAt` is older than the latest order, show "Recompute".
