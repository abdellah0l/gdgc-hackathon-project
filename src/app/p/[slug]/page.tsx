import type { Metadata } from "next";

import { PublicLanding } from "@/components/landing/PublicLanding";

export const metadata: Metadata = {
  title: "Pre-order",
  description: "Pre-order this product. No payment is taken now.",
};

export default async function LandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <PublicLanding slug={slug} />;
}
