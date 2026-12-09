import { MinusCircle, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export type VerdictValue = "promising" | "risky" | "not_worth_it";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

const VERDICT: Record<VerdictValue, { label: string; variant: BadgeVariant; icon: LucideIcon }> = {
  promising: { label: "Promising", variant: "default", icon: TrendingUp },
  risky: { label: "Risky", variant: "secondary", icon: MinusCircle },
  not_worth_it: { label: "Not worth it", variant: "destructive", icon: TrendingDown },
};

export function VerdictBadge({ verdict }: { verdict: VerdictValue }) {
  const config = VERDICT[verdict];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant}>
      <Icon aria-hidden />
      {config.label}
    </Badge>
  );
}
