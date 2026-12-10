import { MinusCircle, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type VerdictValue = "promising" | "risky" | "not_worth_it";

// Only the icon is coloured: the label keeps the text colour, so the meaning never depends on colour.
export const VERDICTS: Record<
  VerdictValue,
  { label: string; icon: LucideIcon; iconClass: string }
> = {
  promising: { label: "Promising", icon: TrendingUp, iconClass: "text-chart-2" },
  risky: { label: "Risky", icon: MinusCircle, iconClass: "text-chart-4" },
  not_worth_it: { label: "Not worth it", icon: TrendingDown, iconClass: "text-destructive" },
};

export function VerdictLabel({
  verdict,
  className,
}: {
  verdict: VerdictValue;
  className?: string;
}) {
  const { label, icon: Icon, iconClass } = VERDICTS[verdict];

  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-medium", className)}>
      <Icon aria-hidden className={cn("size-4 shrink-0", iconClass)} />
      {label}
    </span>
  );
}

export function VerdictBadge({ verdict }: { verdict: VerdictValue }) {
  const { label, icon: Icon, iconClass } = VERDICTS[verdict];

  return (
    <Badge variant="outline">
      <Icon aria-hidden className={iconClass} />
      {label}
    </Badge>
  );
}
