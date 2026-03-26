import { logPracticeTestAttempt } from "@/app/actions";
import { PracticeTrendChart } from "@/components/charts";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { computePracticeTestTrend } from "@/lib/data/metrics";
import { getAppData } from "@/lib/data/repository";

export default async function PracticeTestsPage() {
  const appData = await getAppData();
  const trend = computePracticeTestTrend(appData);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Practice Tests"
        title="All 7 tests, plus attempt logging"
        description="Use the canonical practice test bank, log timed attempts, and watch the score line tighten up before exam week."
        badge={`${appData.practiceTests.length} seeded tests`}
      />

      <Card>
        <CardHeader>
          <CardDescription>Trend</CardDescription>
          <CardTitle>Practice score history</CardTitle>
        </CardHeader>
        <CardContent>
          {trend.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-border p-6 text-sm text-muted-foreground">
              No attempts logged yet. Record the first baseline after course coverage to start the trend.
            </div>
          ) : (
            <PracticeTrendChart data={trend} />
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {appData.practiceTests.map((test) => {
          const attempts = appData.practiceTestAttempts.filter((attempt) => attempt.test_id === test.test_id);

          return (
            <Card key={test.test_id}>
              <CardHeader>
                <CardDescription>{test.source}</CardDescription>
                <CardTitle>{test.test_name}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5 lg:grid-cols-[1fr_360px]">
                <div className="space-y-3">
                  <div className="rounded-[1.5rem] bg-muted/50 p-4 text-sm">
                    {test.recommended_stage} · {test.recommended_use}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {test.question_count} questions · {test.time_limit_minutes} minutes
                  </div>
                  <div className="space-y-2">
                    {attempts.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No attempts logged yet.</div>
                    ) : (
                      attempts.map((attempt) => (
                        <div key={attempt.id ?? attempt.taken_at} className="rounded-[1.25rem] border border-border bg-white px-4 py-3 text-sm">
                          {attempt.taken_at.slice(0, 10)} · {attempt.score_percent}% · {attempt.duration_minutes ?? "?"} min
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <form action={logPracticeTestAttempt} className="space-y-3 rounded-[1.5rem] border border-border bg-white p-4">
                  <input type="hidden" name="test_id" value={test.test_id} />
                  <label className="block text-sm font-medium">Date taken</label>
                  <Input type="datetime-local" name="taken_at" />
                  <label className="block text-sm font-medium">Score percent</label>
                  <Input type="number" min="0" max="100" name="score_percent" />
                  <label className="block text-sm font-medium">Duration minutes</label>
                  <Input type="number" min="1" name="duration_minutes" />
                  <label className="block text-sm font-medium">Notes</label>
                  <Textarea name="notes" placeholder="What broke down? Which objectives need review?" />
                  <Button className="w-full">Log Attempt</Button>
                </form>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
