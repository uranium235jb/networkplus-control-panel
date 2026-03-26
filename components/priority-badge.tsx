import type { PriorityBucket } from "@/lib/seed/types";
import { Badge } from "@/components/ui/badge";

const variants: Record<PriorityBucket, "default" | "secondary" | "outline" | "accent"> = {
  "Must Master": "default",
  Important: "accent",
  Skim: "outline",
  Practice: "secondary"
};

export function PriorityBadge({ value }: { value: PriorityBucket }) {
  return <Badge variant={variants[value]}>{value}</Badge>;
}
