import {
  CircleCheck,
  CircleX,
  Loader2,
  PenLine,
  Play,
  Video,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

export type TestStatus =
  | "draft"
  | "generating_video"
  | "video_ready"
  | "running"
  | "finished"
  | "failed";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const STATUS: Record<
  TestStatus,
  { label: string; variant: BadgeVariant; icon: LucideIcon; spin?: boolean }
> = {
  draft: { label: "Draft", variant: "secondary", icon: PenLine },
  generating_video: {
    label: "Generating video",
    variant: "secondary",
    icon: Loader2,
    spin: true,
  },
  video_ready: { label: "Video ready", variant: "outline", icon: Video },
  running: { label: "Running", variant: "outline", icon: Play },
  finished: { label: "Finished", variant: "secondary", icon: CircleCheck },
  failed: { label: "Failed", variant: "destructive", icon: CircleX },
};

export function StatusBadge({ status }: { status: TestStatus }) {
  const config = STATUS[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant}>
      <Icon
        aria-hidden
        className={config.spin ? "animate-spin motion-reduce:animate-none" : undefined}
      />
      {config.label}
    </Badge>
  );
}
