import { Badge } from "@/components/ui/badge";
import type { SectionStatus, TaskStatus } from "@/lib/seed/types";
import { toTitleStatus } from "@/lib/utils";

export function StatusBadge({ value }: { value: SectionStatus | TaskStatus }) {
  const label = value.includes("_") ? toTitleStatus(value) : value;
  const variant =
    label === "Done" ? "default" : label === "Needs Review" ? "accent" : label === "In Progress" ? "secondary" : "outline";

  return <Badge variant={variant}>{label}</Badge>;
}
