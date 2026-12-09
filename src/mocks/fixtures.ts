// FIXTURES for the frontend (Sohaib): typed sample data so pages can be built before the backend exists.
// Because they are typed with RouterOutputs, a contract change breaks the build here first.
// Use them like: const data = USE_MOCKS ? mockTestDetail : trpc.tests.byId.useQuery(...).data
import type { LandingData, TestDetail, TestListItem } from "@/types";

export const mockTestDetail: TestDetail = {
  isDemoData: true,
  test: {
    id: "11111111-1111-4111-8111-111111111111", status: "finished", source: "simulated", adBudget: 6000,
    durationDays: 3, videoUrl: null, errorMessage: null, landingSlug: "demo-slug-1",
    landingHeadline: "Smart watch, pre-order now", landingBody: "Track your heart rate all day.",
    startedAt: "2026-12-06T10:00:00.000Z", endedAt: "2026-12-09T10:00:00.000Z", createdAt: "2026-12-06T09:00:00.000Z",
  },
  product: {
    id: "22222222-2222-4222-8222-222222222222", name: "Smart watch", description: "A cheap smart watch with heart rate",
    imageUrl: "https://placehold.co/600x600", baseCost: 3000, sellingPrice: 4500, budget: 100000,
  },
  totals: { spend: 6000, views: 20000, clicks: 300, orders: 10 },
  stats: { margin: 1500, marginPct: 1500 / 4500, clickRate: 0.015, orderRate: 10 / 300, costPerOrder: 600, breakEvenCostPerOrder: 1500 },
  daily: [
    { day: 1, date: "2026-12-07", spend: 1800, views: 6000, clicks: 88, orders: 3 },
    { day: 2, date: "2026-12-08", spend: 2400, views: 8000, clicks: 119, orders: 4 },
    { day: 3, date: "2026-12-09", spend: 1800, views: 6000, clicks: 93, orders: 3 },
  ],
  orders: [
    { id: "33333333-3333-4333-8333-333333333333", name: "Yacine Benali", phone: "0555100000", wilaya: "Batna", address: "Demo address", isDemo: true, createdAt: "2026-12-09T09:00:00.000Z" },
  ],
  verdict: {
    verdict: "promising", confidence: "medium", unitsToBuy: 27, expectedProfit: 24300,
    explanation: "This product looks promising. Each order cost 600 DZD and you earn 1,500 DZD per unit sold.",
    margin: 1500, spend: 6000, views: 20000, clicks: 300, orders: 10, computedAt: "2026-12-09T10:00:00.000Z",
  },
};

export const mockTestList: TestListItem[] = [
  { id: mockTestDetail.test.id, status: "finished", source: "simulated", adBudget: 6000, spend: 6000, createdAt: "2026-12-06T09:00:00.000Z", productName: "Smart watch", imageUrl: "https://placehold.co/600x600", verdict: "promising" },
  { id: "44444444-4444-4444-8444-444444444444", status: "generating_video", source: "simulated", adBudget: 4000, spend: 0, createdAt: "2026-12-09T08:00:00.000Z", productName: "Phone stand", imageUrl: "https://placehold.co/600x600", verdict: null },
];

export const mockLanding: LandingData = {
  productName: "Smart watch", headline: "Smart watch, pre-order now", body: "Track your heart rate all day.",
  imageUrl: "https://placehold.co/600x600", videoUrl: null, sellingPrice: 4500,
};
