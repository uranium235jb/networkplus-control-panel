import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  detail
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-[family-name:var(--font-display)] text-3xl">{value}</CardTitle>
      </CardHeader>
      <CardContent className="mt-2 text-sm text-muted-foreground">{detail}</CardContent>
    </Card>
  );
}
