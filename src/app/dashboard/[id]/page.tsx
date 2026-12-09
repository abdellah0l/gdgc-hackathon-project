import type { Metadata } from "next";

import { TestDetail } from "@/components/dashboard/TestDetail";

export const metadata: Metadata = {
  title: "Test detail",
  description: "The numbers, orders and verdict of one product test.",
};

export default async function TestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TestDetail testId={id} />;
}
