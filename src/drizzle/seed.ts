import { createHash, randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { analyze } from "../lib/analysis";
import { schema, products, testDailyMetrics, tests, orders, user, verdicts } from "./schema";

const loadEnvConfig: typeof import("@next/env").loadEnvConfig =
  createRequire(import.meta.url)("@next/env").loadEnvConfig;

type DailySeed = {
  spend: number;
  views: number;
  clicks: number;
  orders: number;
};

type SeedScenario = {
  key: string;
  name: string;
  description: string;
  imageUrl: string;
  baseCost: number;
  sellingPrice: number;
  budget: number;
  adBudget: number;
  status: "finished" | "draft";
  daily: DailySeed[];
};

const scenarios: SeedScenario[] = [
  {
    key: "smart-watch-promising",
    name: "Smart watch",
    description: "A smart watch with heart-rate tracking and daily activity summaries.",
    imageUrl: "https://placehold.co/600x600?text=Smart+Watch",
    baseCost: 3000,
    sellingPrice: 4500,
    budget: 100000,
    adBudget: 6000,
    status: "finished",
    daily: [
      { spend: 1800, views: 6000, clicks: 88, orders: 3 },
      { spend: 2400, views: 8000, clicks: 119, orders: 4 },
      { spend: 1800, views: 6000, clicks: 93, orders: 3 },
    ],
  },
  {
    key: "phone-stand-risky",
    name: "Adjustable phone stand",
    description: "A foldable, adjustable stand for phones and small tablets.",
    imageUrl: "https://placehold.co/600x600?text=Phone+Stand",
    baseCost: 1400,
    sellingPrice: 2600,
    budget: 50000,
    adBudget: 4800,
    status: "finished",
    daily: [
      { spend: 1600, views: 4000, clicks: 40, orders: 1 },
      { spend: 1600, views: 4200, clicks: 43, orders: 1 },
      { spend: 1600, views: 3800, clicks: 37, orders: 2 },
    ],
  },
  {
    key: "earbuds-not-worth-it",
    name: "Wireless earbuds",
    description: "Compact wireless earbuds with a charging case.",
    imageUrl: "https://placehold.co/600x600?text=Wireless+Earbuds",
    baseCost: 2100,
    sellingPrice: 3000,
    budget: 60000,
    adBudget: 6000,
    status: "finished",
    daily: [
      { spend: 2000, views: 5000, clicks: 55, orders: 1 },
      { spend: 2000, views: 5000, clicks: 50, orders: 1 },
      { spend: 2000, views: 5000, clicks: 45, orders: 0 },
    ],
  },
  {
    key: "desk-lamp-draft",
    name: "Rechargeable desk lamp",
    description: "A compact rechargeable lamp with adjustable brightness.",
    imageUrl: "https://placehold.co/600x600?text=Desk+Lamp",
    baseCost: 1800,
    sellingPrice: 3200,
    budget: 50000,
    adBudget: 5000,
    status: "draft",
    daily: [],
  },
];

const verdictExplanations = {
  promising: "Demo data suggests this product may be worth testing further.",
  risky: "Demo data is near break-even; review costs before buying stock.",
  not_worth_it: "Demo data estimates the cost per order is above the unit margin.",
} as const;

function stableUuid(userId: string, key: string) {
  const hex = createHash("sha256").update(`procom-demo-v1:${userId}:${key}`).digest("hex").slice(0, 32).split("");
  hex[12] = "5";
  hex[16] = (Number.parseInt(hex[16], 16) & 0x3 | 0x8).toString(16);
  const value = hex.join("");
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}

function dateDaysAgo(days: number, now: Date) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days));
  return date.toISOString().slice(0, 10);
}

function timestampOn(date: string, hour: number) {
  return new Date(`${date}T${String(hour).padStart(2, "0")}:00:00.000Z`);
}

async function main() {
  loadEnvConfig(process.cwd());

  const emailIndex = process.argv.indexOf("--email");
  const emailResult = z.string().email().safeParse(emailIndex >= 0 ? process.argv[emailIndex + 1] : undefined);
  if (!emailResult.success) {
    throw new Error("Provide the email of an existing account with --email, for example --email you@example.com.");
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Set it to your own database before running the seed.");
  }

  const [{ Pool }, { drizzle }] = await Promise.all([import("pg"), import("drizzle-orm/node-postgres")]);
  const pool = new Pool({ connectionString: databaseUrl, max: 1 });

  try {
    const db = drizzle(pool, { schema });
    const [existingUser] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, emailResult.data))
      .limit(1);

    if (!existingUser) {
      throw new Error("No matching account exists in this database. Sign up in the app first, then retry.");
    }

    const now = new Date();
    await db.transaction(async (tx) => {
      for (const scenario of scenarios) {
        const productId = stableUuid(existingUser.id, `${scenario.key}:product`);
        const testId = stableUuid(existingUser.id, `${scenario.key}:test`);
        const product = {
          id: productId,
          userId: existingUser.id,
          name: scenario.name,
          description: scenario.description,
          imageUrl: scenario.imageUrl,
          baseCost: scenario.baseCost,
          sellingPrice: scenario.sellingPrice,
          budget: scenario.budget,
          createdAt: now,
        };

        await tx.insert(products).values(product).onConflictDoUpdate({
          target: products.id,
          set: {
            userId: product.userId,
            name: product.name,
            description: product.description,
            imageUrl: product.imageUrl,
            baseCost: product.baseCost,
            sellingPrice: product.sellingPrice,
            budget: product.budget,
            createdAt: product.createdAt,
          },
        });

        const [existingTest] = await tx
          .select({ landingSlug: tests.landingSlug })
          .from(tests)
          .where(eq(tests.id, testId))
          .limit(1);
        const landingSlug = existingTest?.landingSlug ?? randomBytes(18).toString("base64url");
        const daily = scenario.daily.map((metrics, index) => ({
          ...metrics,
          day: index + 1,
          date: dateDaysAgo(scenario.daily.length - index, now),
        }));
        const startedAt = daily.length ? timestampOn(daily[0].date, 9) : null;
        const endedAt = daily.length ? timestampOn(daily[daily.length - 1].date, 18) : null;
        const createdAt = startedAt ?? new Date(now.getTime() - 60 * 60 * 1000);
        const test = {
          id: testId,
          productId,
          userId: existingUser.id,
          status: scenario.status,
          source: "simulated" as const,
          adBudget: scenario.adBudget,
          durationDays: 3,
          adPrompt: null,
          videoUrl: null,
          errorMessage: null,
          landingSlug,
          landingHeadline: scenario.status === "finished" ? `${scenario.name} - pre-order now` : null,
          landingBody: scenario.status === "finished" ? scenario.description : null,
          metaCampaignId: null,
          startedAt,
          endedAt,
          createdAt,
          updatedAt: now,
        };

        await tx.insert(tests).values(test).onConflictDoUpdate({
          target: tests.id,
          set: {
            productId: test.productId,
            userId: test.userId,
            status: test.status,
            source: test.source,
            adBudget: test.adBudget,
            durationDays: test.durationDays,
            adPrompt: test.adPrompt,
            videoUrl: test.videoUrl,
            errorMessage: test.errorMessage,
            landingHeadline: test.landingHeadline,
            landingBody: test.landingBody,
            metaCampaignId: test.metaCampaignId,
            startedAt: test.startedAt,
            endedAt: test.endedAt,
            createdAt: test.createdAt,
            updatedAt: test.updatedAt,
          },
        });

        const totals = daily.reduce(
          (sum, day) => ({
            spend: sum.spend + day.spend,
            views: sum.views + day.views,
            clicks: sum.clicks + day.clicks,
            orders: sum.orders + day.orders,
          }),
          { spend: 0, views: 0, clicks: 0, orders: 0 },
        );
        const analysis = analyze(product, totals);

        for (const day of daily) {
          await tx.insert(testDailyMetrics).values({
            testId,
            day: day.day,
            date: day.date,
            spend: day.spend,
            views: day.views,
            clicks: day.clicks,
          }).onConflictDoUpdate({
            target: [testDailyMetrics.testId, testDailyMetrics.day],
            set: { date: day.date, spend: day.spend, views: day.views, clicks: day.clicks },
          });

          for (let orderIndex = 0; orderIndex < day.orders; orderIndex += 1) {
            const orderId = stableUuid(existingUser.id, `${scenario.key}:order:${day.day}:${orderIndex}`);
            const order = {
              id: orderId,
              testId,
              name: `Demo Customer ${String(day.day * 10 + orderIndex + 1).padStart(2, "0")}`,
              phone: "0000000000",
              wilaya: "Alger",
              address: "Demo data only",
              isDemo: true,
              createdAt: timestampOn(day.date, 12),
            };
            await tx.insert(orders).values(order).onConflictDoUpdate({
              target: orders.id,
              set: {
                testId: order.testId,
                name: order.name,
                phone: order.phone,
                wilaya: order.wilaya,
                address: order.address,
                isDemo: order.isDemo,
                createdAt: order.createdAt,
              },
            });
          }
        }

        if (scenario.status === "finished") {
          if (endedAt === null) {
            throw new Error(`Finished seed scenario "${scenario.key}" must include daily metrics.`);
          }

          await tx.insert(verdicts).values({
            testId,
            ...analysis,
            explanation: verdictExplanations[analysis.verdict],
            computedAt: endedAt,
          }).onConflictDoUpdate({
            target: verdicts.testId,
            set: {
              verdict: analysis.verdict,
              confidence: analysis.confidence,
              unitsToBuy: analysis.unitsToBuy,
              expectedProfit: analysis.expectedProfit,
              explanation: verdictExplanations[analysis.verdict],
              margin: analysis.margin,
              spend: analysis.spend,
              views: analysis.views,
              clicks: analysis.clicks,
              orders: analysis.orders,
              computedAt: endedAt,
            },
          });
        } else {
          await tx.delete(testDailyMetrics).where(eq(testDailyMetrics.testId, testId));
          await tx.delete(orders).where(and(eq(orders.testId, testId), eq(orders.isDemo, true)));
          await tx.delete(verdicts).where(eq(verdicts.testId, testId));
        }
      }
    });

    console.log("Seeded 4 demo tests and their related records for the existing account.");
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("Database seed failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
