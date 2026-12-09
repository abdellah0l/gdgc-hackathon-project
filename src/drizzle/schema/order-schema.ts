import { pgTable, uuid, varchar, text, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { tests } from "./test-schema";

// A pre-order placed on the public landing page (no payment, no delivery).
// One order = one unit. PRIVATE: phone and address are shown only to the seller.
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    testId: uuid("test_id")
      .notNull()
      .references(() => tests.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    wilaya: varchar("wilaya", { length: 60 }).notNull(),
    address: text("address").notNull(),
    isDemo: boolean("is_demo").default(false).notNull(), // true for orders created by the simulation
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("idx_orders_test_id").on(t.testId)],
);
