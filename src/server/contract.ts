// THE API CONTRACT (lead owns this file. Do not change a shape without asking).
// Every tRPC procedure takes one of the INPUT schemas and must return exactly one of
// the OUTPUT schemas. The routers validate both, and the frontend gets its types from here.
// Money = integer DZD. Rates = fractions (0.05 = 5%). Dates = ISO 8601 strings (use .toISOString()).
import { z } from "zod";

// ---------- enums (match src/drizzle/schema/test-schema.ts) ----------
export const testStatus = z.enum(["draft", "generating_video", "video_ready", "running", "finished", "failed"]);
export const testSource = z.enum(["simulated", "meta"]);
export const verdictValue = z.enum(["promising", "risky", "not_worth_it"]);
export const confidenceLevel = z.enum(["low", "medium", "high"]);
export const scenario = z.enum(["promising", "risky", "weak"]);

const dzd = z.number().int().min(1).max(100_000_000);
const iso = z.string().datetime();
const uuid = z.string().uuid();

// ---------- INPUTS (the frontend also uses these to validate forms) ----------
export const createTestInput = z
  .object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(2000),
    imageUrl: z.string().url(), // UploadThing URL
    baseCost: dzd, // DZD the seller pays per unit
    sellingPrice: dzd, // DZD the customer pays per unit
    budget: dzd, // DZD the seller could invest in stock + ads
    adBudget: dzd, // DZD to spend on the test ads
  })
  .refine((v) => v.adBudget <= v.budget, { message: "Ad budget cannot exceed the total budget", path: ["adBudget"] });

export const testIdInput = z.object({ testId: uuid });
export const simulateInput = z.object({ testId: uuid, scenario: scenario.default("promising") });
export const slugInput = z.object({ slug: z.string().min(6).max(32) });

// Algerian mobile: 05/06/07 + 8 digits, or +213 5/6/7 + 8 digits. Stored normalised as 0XXXXXXXXX.
const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s.-]/g, "").replace(/^(\+213|00213)/, "0"))
  .pipe(z.string().regex(/^0[567]\d{8}$/, "Enter a valid Algerian mobile number"));

export const createOrderInput = z.object({
  slug: z.string().min(6).max(32),
  name: z.string().trim().min(2).max(100),
  phone,
  wilaya: z.string().trim().min(2).max(60),
  address: z.string().trim().min(5).max(300),
  website: z.string().max(0).optional(), // honeypot: hidden field in the form. If filled, it is a bot
});

// ---------- OUTPUTS ----------
export const createTestOutput = z.object({ testId: uuid, landingSlug: z.string() });

export const testListItem = z.object({
  id: uuid,
  status: testStatus,
  source: testSource,
  adBudget: z.number().int(),
  spend: z.number().int(), // sum of daily spend, 0 before any data
  createdAt: iso,
  productName: z.string(),
  imageUrl: z.string(),
  verdict: verdictValue.nullable(), // null until a verdict was computed
});
export const testListOutput = z.array(testListItem);

export const statsSchema = z.object({
  margin: z.number().int(), // sellingPrice - baseCost
  marginPct: z.number(), // margin / sellingPrice
  clickRate: z.number(), // clicks / views (0 if no views)
  orderRate: z.number(), // orders / clicks (0 if no clicks)
  costPerOrder: z.number().nullable(), // spend / orders, null when there are no orders
  breakEvenCostPerOrder: z.number().int(), // = margin
});

export const verdictSchema = z.object({
  verdict: verdictValue,
  confidence: confidenceLevel,
  unitsToBuy: z.number().int(),
  expectedProfit: z.number().int(), // DZD, an estimate
  explanation: z.string(),
  margin: z.number().int(), // the numbers this verdict was computed from
  spend: z.number().int(),
  views: z.number().int(),
  clicks: z.number().int(),
  orders: z.number().int(),
  computedAt: iso, // older than the latest order/metric = stale
});

export const testDetailOutput = z.object({
  isDemoData: z.boolean(), // true when test.source = "simulated"
  test: z.object({
    id: uuid,
    status: testStatus,
    source: testSource,
    adBudget: z.number().int(),
    durationDays: z.number().int(),
    videoUrl: z.string().nullable(),
    errorMessage: z.string().nullable(),
    landingSlug: z.string(),
    landingHeadline: z.string().nullable(),
    landingBody: z.string().nullable(),
    startedAt: iso.nullable(),
    endedAt: iso.nullable(),
    createdAt: iso,
  }),
  product: z.object({
    id: uuid,
    name: z.string(),
    description: z.string(),
    imageUrl: z.string(),
    baseCost: z.number().int(),
    sellingPrice: z.number().int(),
    budget: z.number().int(),
  }),
  totals: z.object({ spend: z.number().int(), views: z.number().int(), clicks: z.number().int(), orders: z.number().int() }),
  stats: statsSchema, // computed live from totals
  daily: z.array(
    z.object({
      day: z.number().int(), // 1, 2, 3 ...
      date: z.string(), // YYYY-MM-DD
      spend: z.number().int(),
      views: z.number().int(),
      clicks: z.number().int(),
      orders: z.number().int(), // counted from the orders table by date
    }),
  ), // feeds the clicks/orders chart
  orders: z.array(
    z.object({
      id: uuid,
      name: z.string(),
      phone: z.string(), // PRIVATE: seller only
      wilaya: z.string(),
      address: z.string(), // PRIVATE: seller only
      isDemo: z.boolean(),
      createdAt: iso,
    }),
  ),
  verdict: verdictSchema.nullable(), // last saved verdict
});

export const simulateOutput = z.object({ status: z.literal("finished") });
export const videoJobOutput = z.object({ status: z.enum(["generating_video"]) }); // returns right away, work continues in the background
export const copyOutput = z.object({ landingHeadline: z.string(), landingBody: z.string() });
export const successOutput = z.object({ success: z.literal(true) });

// PUBLIC output: must contain NOTHING private (no budget, base cost, stats or other people's orders)
export const landingOutput = z.object({
  productName: z.string(),
  headline: z.string(), // falls back to the product name until the AI copy exists
  body: z.string(), // falls back to the product description
  imageUrl: z.string(),
  videoUrl: z.string().nullable(),
  sellingPrice: z.number().int(), // DZD
});

export const orderOutput = z.object({ ok: z.literal(true) });
