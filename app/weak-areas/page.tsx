import { logObjectivePerformance } from "@/app/actions";
import { PageHeader } from "@/components/page-header";
import { WeakAreaChart } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { computeWeakAreas } from "@/lib/data/metrics";
import { getAppData } from "@/lib/data/repository";

export default async function WeakAreasPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sourceType = typeof params.source === "string" ? params.source : "";
  const appData = await getAppData();
  const ranked = computeWeakAreas(appData, sourceType || undefined);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Weak Areas"
        title="Objective-level misses, not vague feelings"
        description="Log misses from quizzes, practice tests, or manual review and let repeated trouble spots rise to the top."
        badge={sourceType || "all sources"}
      />

      <Card>
        <CardHeader>
          <CardDescription>Filter</CardDescription>
          <CardTitle>Source type</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap gap-3">
            <select name="source" defaultValue={sourceType} className="h-10 min-w-52 rounded-2xl border border-input bg-white px-3 text-sm">
              <option value="">All sources</option>
              {["quiz", "practice_test", "manual_review"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <Button variant="secondary">Apply</Button>
          </form>
        </CardContent>
      </Card>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardDescription>Heat Map</CardDescription>
            <CardTitle>Most repeated weak objectives</CardTitle>
          </CardHeader>
          <CardContent>
            {ranked.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-border p-6 text-sm text-muted-foreground">
                No weak areas logged yet.
              </div>
            ) : (
              <WeakAreaChart data={ranked} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Log Misses</CardDescription>
            <CardTitle>Add an objective performance entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={logObjectivePerformance} className="space-y-3">
              <Input name="objective_id" placeholder="Objective ID, e.g. 5.5" />
              <select name="source_type" className="h-10 w-full rounded-2xl border border-input bg-white px-3 text-sm">
                {["quiz", "practice_test", "manual_review"].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <Input name="source_ref_id" placeholder="Source ref, e.g. SET1-PT2 or QUIZ-8" />
              <Input type="datetime-local" name="attempted_at" />
              <div className="grid gap-3 md:grid-cols-3">
                <Input type="number" min="0" name="correct_count" placeholder="Correct" />
                <Input type="number" min="0" name="incorrect_count" placeholder="Incorrect" />
                <Input type="number" min="0" name="guessed_count" placeholder="Guessed" />
              </div>
              <Input type="number" min="1" max="5" name="confidence_rating" placeholder="Confidence 1-5" />
              <Textarea name="notes" placeholder="Why this objective failed and what to review next." />
              <Button className="w-full">Log Weak Area</Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardDescription>Ranked List</CardDescription>
          <CardTitle>Weak objective list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {ranked.map((item) => (
            <div key={item.objectiveId} className="grid gap-2 rounded-[1.5rem] border border-border bg-white p-4 md:grid-cols-[1fr_auto_auto_auto] md:items-center">
              <div className="font-semibold">{item.objectiveId}</div>
              <div className="text-sm text-muted-foreground">{item.misses} misses</div>
              <div className="text-sm text-muted-foreground">{item.attempts} logs</div>
              <div className="text-sm text-muted-foreground">Confidence {item.averageConfidence}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
