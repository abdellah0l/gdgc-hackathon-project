import Image from "next/image";
import Link from "next/link";
import { Hourglass } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/DemoBadge";
import { STATUS } from "@/components/dashboard/StatusBadge";
import { VerdictLabel } from "@/components/dashboard/VerdictBadge";
import { formatDate, formatDZD, formatPercent } from "@/components/format";
import type { TestListItem } from "@/types";

export function TestCard({ item, priority }: { item: TestListItem; priority: boolean }) {
  const detail =
    item.status === "running" && item.adBudget > 0
      ? `${formatPercent(item.spend / item.adBudget)} of budget spent`
      : formatDate(item.createdAt);

  return (
    <Link
      href={`/dashboard/${item.id}`}
      className="group flex h-full flex-col rounded-lg bg-card p-4 outline-none transition-shadow hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex min-h-6 items-center justify-between gap-2">
        {item.verdict ? (
          <VerdictLabel verdict={item.verdict} />
        ) : (
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Hourglass aria-hidden className="size-4" />
            No verdict yet
          </span>
        )}
        {item.source === "simulated" ? <DemoBadge /> : null}
      </div>

      <div className="relative my-4 aspect-4/3 w-full overflow-hidden">
        <Image
          src={item.imageUrl}
          alt={item.productName}
          fill
          priority={priority}
          sizes="(min-width: 1536px) 25vw, (min-width: 768px) 40vw, 100vw"
          className="object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
        />
      </div>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 className="text-lg font-medium">{item.productName}</h2>
          <p className="text-sm text-muted-foreground">
            {STATUS[item.status].label} · {detail}
          </p>
        </div>
        <p className="text-lg font-semibold">
          {formatDZD(item.adBudget)}{" "}
          <span className="text-sm font-normal text-muted-foreground">/ ad budget</span>
        </p>
      </div>
    </Link>
  );
}
