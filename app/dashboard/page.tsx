import { format, parseISO } from "date-fns";

import { DomainProgressChart, ReadinessChart } from "@/components/charts";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  computeDashboardMetrics,
  computeDomainProgress,
  computeReadinessTrend,
  computeUpcomingTasks,
  getTodayFocus
} from "@/lib/data/metrics";
import { getAppData } from "@/lib/data/repository";

export default async function DashboardPage() {
  const appData = await getAppData();
  const metrics = computeDashboardMetrics(appData);
  const upcoming = computeUpcomingTasks(appData, 7);
  const readiness = computeReadinessTrend(appData);
  const domainProgress = computeDomainProgress(appData);
  const today = getTodayFocus(appData);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Keep the sprint honest"
        description="Track execution against the seeded 4-week Network+ plan, surface weak areas early, and keep the next action impossible to miss."
        badge={appData.planConfig.plan_name}
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Sections"
          value={`${metrics.completedSections}/${metrics.totalSections}`}
          detail="Completed against the canonical course section list."
        />
        <MetricCard
          label="Practice Tests"
          value={`${metrics.completedPracticeTests}/${metrics.totalPracticeTests}`}
          detail="Distinct tests logged from the 7-test bank."
        />
        <MetricCard
          label="Hours"
          value={`${metrics.completedHours.toFixed(1)}/${metrics.plannedHours.toFixed(1)}`}
          detail="Completed hours from progress events vs seeded target hours."
        />
        <MetricCard
          label="Next Section"
          value={`#${metrics.nextSection.section_number}`}
          detail={metrics.nextSection.section_title}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardDescription>Today</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              {format(parseISO(today.date), "EEEE, MMMM d")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[1.5rem] bg-secondary/70 p-4 text-sm text-secondary-foreground">
              {today.tasks.length} tasks · {today.totalHours.toFixed(2)} target hours
            </div>
            <div className="space-y-3">
              {today.tasks.map((task) => (
                <div key={task.ref_id} className="rounded-[1.5rem] border border-border bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityBadge value={task.priority_bucket as never} />
                    <StatusBadge value={task.status} />
                  </div>
                  <div className="mt-3 text-base font-semibold">{task.title}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{task.notes}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Weakest Objectives</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              Misses worth fixing next
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.weakestObjectives.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-border p-6 text-sm text-muted-foreground">
                No objective misses logged yet. Use the Weak Areas page to record quiz and practice-test misses by objective ID.
              </div>
            ) : (
              metrics.weakestObjectives.map((entry) => (
                <div key={entry.objectiveId} className="flex items-center justify-between rounded-[1.5rem] bg-muted/50 px-4 py-3">
                  <div className="font-medium">{entry.objectiveId}</div>
                  <div className="text-sm text-muted-foreground">{entry.misses} misses</div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Readiness Trend</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              Planned vs actual pace
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ReadinessChart data={readiness} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Domain Weight Coverage</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              Progress by exam emphasis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DomainProgressChart data={domainProgress} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardDescription>Upcoming</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              Next 7 days
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.map((task) => (
              <div key={`${task.plan_date}-${task.ref_id}`} className="grid gap-2 rounded-[1.5rem] border border-border bg-white p-4 md:grid-cols-[110px_1fr_auto] md:items-center">
                <div className="text-sm font-medium text-muted-foreground">{task.plan_date}</div>
                <div>
                  <div className="font-medium">{task.title}</div>
                  <div className="text-sm text-muted-foreground">{task.phase}</div>
                </div>
                <StatusBadge value={task.status} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Recommendation</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              Next best section
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PriorityBadge value={metrics.nextSection.priority_bucket} />
            <div className="text-2xl font-semibold">
              Section {metrics.nextSection.section_number}: {metrics.nextSection.section_title}
            </div>
            <div className="text-sm text-muted-foreground">{metrics.nextSection.recommended_action}</div>
            <div className="rounded-[1.5rem] bg-muted/60 p-4 text-sm">
              Objectives: {metrics.nextSection.objective_ids || "Not mapped"}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
