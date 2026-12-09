import {
  pgTable, pgEnum, uuid, text, integer, timestamp, date, index, unique,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import { products } from "./product-schema";

// draft -> generating_video -> video_ready -> running -> finished   (or failed)
export const testStatus = pgEnum("test_status", [
  "draft",
  "generating_video",
  "video_ready",
  "running",
  "finished",
  "failed",
]);

// "simulated" = demo data we generate. "meta" = real numbers from the Meta Marketing API.
export const testSource = pgEnum("test_source", ["simulated", "meta"]);

export const verdictValue = pgEnum("verdict_value", ["promising", "risky", "not_worth_it"]);
export const confidenceLevel = pgEnum("confidence_level", ["low", "medium", "high"]);

// One ad test of one product.
export const tests = pgTable(
  "tests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    // userId is repeated here so ownership checks never need a join
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade", onUpdate: "cascade" }),
    status: testStatus("status").default("draft").notNull(),
    source: testSource("source").default("simulated").notNull(),
    adBudget: integer("ad_budget").notNull(), // DZD to spend on the test ads
    durationDays: integer("duration_days").default(3).notNull(),
    adPrompt: text("ad_prompt"), // prompt written by the text model (backend fills it)
    videoUrl: text("video_url"),
    errorMessage: text("error_message"), // why status = failed
    // public landing page: /p/<landingSlug>. Random + unguessable.
    landingSlug: text("landing_slug").notNull().unique(),
    landingHeadline: text("landing_headline"),
    landingBody: text("landing_body"),
    metaCampaignId: text("meta_campaign_id"), // only when source = meta
    startedAt: timestamp("started_at"),
    endedAt: timestamp("ended_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
  },
  (t) => [index("idx_tests_user_id").on(t.userId), index("idx_tests_product_id").on(t.productId)],
);

// One row per test day. Totals are ALWAYS the sum of these rows (never stored twice).
// Orders per day are NOT stored here: they are counted from the `orders` table.
export const testDailyMetrics = pgTable(
  "test_daily_metrics",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    testId: uuid("test_id")
      .notNull()
      .references(() => tests.id, { onDelete: "cascade" }),
    day: integer("day").notNull(), // 1, 2, 3, ...
    date: date("date").notNull(),
    spend: integer("spend").notNull(), // DZD
    views: integer("views").notNull(),
    clicks: integer("clicks").notNull(),
  },
  (t) => [unique("uq_daily_test_day").on(t.testId, t.day)],
);

// The latest computed verdict of a test (one row per test, overwritten on recompute).
export const verdicts = pgTable("verdicts", {
  testId: uuid("test_id")
    .primaryKey()
    .references(() => tests.id, { onDelete: "cascade" }),
  verdict: verdictValue("verdict").notNull(),
  confidence: confidenceLevel("confidence").notNull(),
  unitsToBuy: integer("units_to_buy").notNull(),
  expectedProfit: integer("expected_profit").notNull(), // DZD, estimate
  explanation: text("explanation").notNull(), // plain-language text for the seller
  // Snapshot of the numbers the verdict was computed from
  margin: integer("margin").notNull(),
  spend: integer("spend").notNull(),
  views: integer("views").notNull(),
  clicks: integer("clicks").notNull(),
  orders: integer("orders").notNull(),
  computedAt: timestamp("computed_at").defaultNow().notNull(),
});

