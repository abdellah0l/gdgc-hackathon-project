import type { Metadata } from "next";

import { DashboardList } from "@/components/dashboard/DashboardList";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your product ad tests and their verdicts.",
};

export default function DashboardPage() {
  return <DashboardList />;
}
