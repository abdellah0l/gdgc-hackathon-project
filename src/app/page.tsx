import type { Metadata } from "next";

import { HomeLanding } from "@/components/landing/HomeLanding";

export const metadata: Metadata = {
  title: "ProCom — know what sells before you buy stock",
  description:
    "Test a product with a pre-order page and a small ad budget, then get a clear buy, risky or not-worth-it verdict with the units to order.",
};

export default function HomePage() {
  return <HomeLanding />;
}
