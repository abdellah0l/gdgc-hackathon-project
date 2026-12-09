import { FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function DemoBadge() {
  return (
    <Badge variant="outline">
      <FlaskConical aria-hidden />
      Demo data
    </Badge>
  );
}
