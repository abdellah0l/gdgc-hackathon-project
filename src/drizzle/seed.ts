import { createHash, randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { analyze, type Analysis } from "../lib/analysis";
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
  status: "finished" | "running" | "draft";
  endedDaysAgo: number; // spreads the tests over time (a draft: when it was created)
  daily: DailySeed[];
};

// Unsplash photos (free licence). The extra parameters lift a light grey backdrop to white.
const WHITER = "&bri=20&con=20";
const EXPOSED = "&exp=4";

function photo(id: string, adjust = "", height = 800) {
  return `https://images.unsplash.com/photo-${id}?w=800&h=${height}&fit=crop&fm=jpg&q=80${adjust}`;
}

const scenarios: SeedScenario[] = [
  {
    key: "smart-watch-promising",
    name: "Smart watch",
    description: "A smart watch with heart-rate tracking and daily activity summaries.",
    imageUrl: photo("1546868871-7041f2a55e12", EXPOSED),
    baseCost: 3000,
    sellingPrice: 4500,
    budget: 100000,
    adBudget: 6000,
    status: "finished",
    endedDaysAgo: 2,
    daily: [
      { spend: 1800, views: 6000, clicks: 88, orders: 3 },
      { spend: 2400, views: 8000, clicks: 119, orders: 4 },
      { spend: 1800, views: 6000, clicks: 93, orders: 3 },
    ],
  },
  {
    key: "headphones-promising",
    name: "Over-ear headphones",
    description: "Padded over-ear headphones with deep bass and a foldable frame.",
    imageUrl: photo("1583394838336-acd977736f90", WHITER),
    baseCost: 3800,
    sellingPrice: 6500,
    budget: 180000,
    adBudget: 9000,
    status: "finished",
    endedDaysAgo: 3,
    daily: [
      { spend: 3000, views: 10000, clicks: 150, orders: 5 },
      { spend: 3000, views: 9800, clicks: 162, orders: 6 },
      { spend: 3000, views: 10100, clicks: 148, orders: 5 },
    ],
  },
  {
    key: "leather-backpack-running",
    name: "Leather backpack",
    description: "A roomy leather backpack with a padded sleeve for a 15-inch laptop.",
    imageUrl: photo("1622560480605-d83c853bc5c3", WHITER),
    baseCost: 3500,
    sellingPrice: 6200,
    budget: 120000,
    adBudget: 7500,
    status: "running",
    endedDaysAgo: 0,
    daily: [
      { spend: 2500, views: 8200, clicks: 121, orders: 2 },
      { spend: 2500, views: 8500, clicks: 134, orders: 3 },
    ],
  },
  {
    key: "sunglasses-risky",
    name: "Classic sunglasses",
    description: "Black everyday sunglasses with UV400 lenses.",
    imageUrl: photo("1572635196237-14b3f281503f", WHITER),
    baseCost: 900,
    sellingPrice: 1900,
    budget: 40000,
    adBudget: 4500,
    status: "finished",
    endedDaysAgo: 5,
    daily: [
      { spend: 1500, views: 5000, clicks: 66, orders: 2 },
      { spend: 1500, views: 5200, clicks: 71, orders: 1 },
      { spend: 1500, views: 4900, clicks: 63, orders: 2 },
    ],
  },
  {
    key: "running-shoes-not-worth-it",
    name: "Running shoes",
    description: "Light running shoes with a cushioned sole for daily training.",
    imageUrl: photo("1600185365926-3a2ce3cdb9eb", WHITER),
    baseCost: 4200,
    sellingPrice: 6900,
    budget: 200000,
    adBudget: 12000,
    status: "finished",
    endedDaysAgo: 6,
    daily: [
      { spend: 4000, views: 13000, clicks: 190, orders: 2 },
      { spend: 4000, views: 12800, clicks: 185, orders: 1 },
      { spend: 4000, views: 12500, clicks: 175, orders: 1 },
    ],
  },
  {
    key: "water-bottle-promising",
    name: "Insulated water bottle",
    description: "A 500 ml steel bottle that keeps drinks cold for the whole day.",
    imageUrl: photo("1602143407151-7111542de6e8", WHITER),
    baseCost: 700,
    sellingPrice: 1700,
    budget: 45000,
    adBudget: 3600,
    status: "finished",
    endedDaysAgo: 8,
    daily: [
      { spend: 1200, views: 4000, clicks: 60, orders: 3 },
      { spend: 1200, views: 4200, clicks: 64, orders: 3 },
      { spend: 1200, views: 3900, clicks: 56, orders: 2 },
    ],
  },
  {
    key: "earbuds-not-worth-it",
    name: "Wireless earbuds",
    description: "Compact wireless earbuds with a charging case.",
    imageUrl: photo("1600294037681-c80b4cb5b434", EXPOSED),
    baseCost: 2100,
    sellingPrice: 3000,
    budget: 60000,
    adBudget: 6000,
    status: "finished",
    endedDaysAgo: 9,
    daily: [
      { spend: 2000, views: 5000, clicks: 55, orders: 1 },
      { spend: 2000, views: 5000, clicks: 50, orders: 1 },
      { spend: 2000, views: 5000, clicks: 45, orders: 0 },
    ],
  },
  {
    key: "minimal-watch-promising",
    name: "Minimalist watch",
    description: "A slim watch with a silicone strap that you can swap in seconds.",
    imageUrl: photo("1523275335684-37898b6baf30", WHITER),
    baseCost: 1800,
    sellingPrice: 3900,
    budget: 90000,
    adBudget: 7500,
    status: "finished",
    endedDaysAgo: 12,
    daily: [
      { spend: 2500, views: 8300, clicks: 118, orders: 2 },
      { spend: 2500, views: 8100, clicks: 126, orders: 3 },
      { spend: 2500, views: 8600, clicks: 121, orders: 2 },
    ],
  },
  {
    key: "cotton-tshirt-risky",
    name: "Printed cotton T-shirt",
    description: "A heavy cotton T-shirt with a small chest print, sizes S to XXL.",
    imageUrl: photo("1618354691373-d851c5c3a990"),
    baseCost: 650,
    sellingPrice: 1600,
    budget: 35000,
    adBudget: 5400,
    status: "finished",
    endedDaysAgo: 14,
    daily: [
      { spend: 1800, views: 6100, clicks: 82, orders: 2 },
      { spend: 1800, views: 5900, clicks: 79, orders: 2 },
      { spend: 1800, views: 6000, clicks: 85, orders: 2 },
    ],
  },
  {
    key: "instant-camera-not-worth-it",
    name: "Instant camera",
    description: "An instant camera that prints each photo in about a minute.",
    imageUrl: photo("1526170375885-4d8ecf77b99f", WHITER),
    baseCost: 9500,
    sellingPrice: 12500,
    budget: 250000,
    adBudget: 15000,
    status: "finished",
    endedDaysAgo: 17,
    daily: [
      { spend: 5000, views: 16000, clicks: 210, orders: 1 },
      { spend: 5000, views: 16400, clicks: 224, orders: 2 },
      { spend: 5000, views: 15800, clicks: 205, orders: 1 },
    ],
  },
  {
    key: "desk-lamp-draft",
    name: "Desk lamp",
    description: "A metal desk lamp with an adjustable head for focused light.",
    imageUrl: photo("1507473885765-e6ed057f782c", WHITER),
    baseCost: 1800,
    sellingPrice: 3200,
    budget: 50000,
    adBudget: 5000,
    status: "draft",
    endedDaysAgo: 19,
    daily: [],
  },
];

// Products of an earlier seed that are no longer used. Only their demo rows are removed.
const retiredKeys = ["phone-stand-risky"];

const customers = [
  ["Yacine Benali", "Alger"],
  ["Amina Kaci", "Tizi Ouzou"],
  ["Karim Haddad", "Oran"],
  ["Sara Meziane", "Bejaia"],
  ["Walid Cherif", "Setif"],
  ["Nadia Boudiaf", "Constantine"],
  ["Riad Belkacem", "Blida"],
  ["Lina Mansouri", "Annaba"],
  ["Sofiane Amrani", "Tlemcen"],
  ["Imene Ferhat", "Batna"],
] as const;

function explain({ verdict, orders, spend, margin }: Analysis) {
  const cost = `Each pre-order cost about ${Math.round(spend / orders)} DZD in ads, against a margin of ${margin} DZD per unit.`;
  if (verdict === "promising") return `${cost} There is room for profit, so this product is worth stocking.`;
  if (verdict === "risky") return `${cost} That is close to break-even, so start with a small stock.`;
  return `${cost} Ads cost more than a sale earns, so do not buy stock at this price.`;
}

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
      for (const key of retiredKeys) {
        await tx.delete(products).where(eq(products.id, stableUuid(existingUser.id, `${key}:product`)));
      }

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
          date: dateDaysAgo(scenario.endedDaysAgo + scenario.daily.length - index, now),
        }));
        const startedAt = daily.length ? timestampOn(daily[0].date, 9) : null;
        const endedAt = scenario.status === "finished" && daily.length ? timestampOn(daily[daily.length - 1].date, 18) : null;
        const createdAt = startedAt ?? timestampOn(dateDaysAgo(scenario.endedDaysAgo, now), 9);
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
          landingHeadline: null, // the page falls back to the product name and description,
          landingBody: null,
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

        // Start clean, so seeding again after a simulation never mixes the two data sets.
        await tx.delete(testDailyMetrics).where(eq(testDailyMetrics.testId, testId));
        await tx.delete(orders).where(and(eq(orders.testId, testId), eq(orders.isDemo, true)));

        let customerIndex = 0;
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
            const [name, wilaya] = customers[customerIndex++ % customers.length];
            const order = {
              id: orderId,
              testId,
              name,
              phone: "0000000000",
              wilaya,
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
            explanation: explain(analysis),
            computedAt: endedAt,
          }).onConflictDoUpdate({
            target: verdicts.testId,
            set: {
              verdict: analysis.verdict,
              confidence: analysis.confidence,
              unitsToBuy: analysis.unitsToBuy,
              expectedProfit: analysis.expectedProfit,
              explanation: explain(analysis),
              margin: analysis.margin,
              spend: analysis.spend,
              views: analysis.views,
              clicks: analysis.clicks,
              orders: analysis.orders,
              computedAt: endedAt,
            },
          });
        } else {
          await tx.delete(verdicts).where(eq(verdicts.testId, testId));
        }
      }
    });

    console.log(`Seeded ${scenarios.length} demo tests and their related records for the existing account.`);
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("Database seed failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
