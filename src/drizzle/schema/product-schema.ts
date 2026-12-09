import { pgTable, uuid, varchar, text, integer, timestamp, index } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

// A product the seller wants to test.
// MONEY RULE: every price/budget is an integer number of DZD (no decimals).
export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade", onUpdate: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    description: text("description").notNull(),
    imageUrl: text("image_url").notNull(), // UploadThing URL of the product photo
    baseCost: integer("base_cost").notNull(), // what the seller pays per unit (DZD)
    sellingPrice: integer("selling_price").notNull(), // price to the customer (DZD)
    budget: integer("budget").notNull(), // total money the seller could invest in stock + ads (DZD)
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("idx_products_user_id").on(t.userId)],
);
