import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  ArrowRight,
  BrainCircuit,
  CalendarRange,
  Flag,
  Radar,
  Sparkles,
  Target,
  TimerReset
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  computeDashboardMetrics,
  computeDomainProgress,
  computeReadinessTrend,
  getTodayFocus,
  summarizePlanPace
} from "@/lib/data/metrics";
import { getAppData } from "@/lib/data/repository";

export default async function HomePage() {
  const appData = await getAppData();
  const metrics = computeDashboardMetrics(appData);
  const domainProgress = computeDomainProgress(appData)
    .slice()
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4);
  const readiness = computeReadinessTrend(appData);
  const today = getTodayFocus(appData);
  const pace = summarizePlanPace(appData);
  const latestReadiness = readiness.at(-1)?.readiness ?? 0;
  const recentAttempts = appData.practiceTestAttempts.slice(-3).reverse();
  const currentPhase = today.tasks[0]?.phase ?? appData.planDays[0]?.phase ?? "Execution";

  return (
    <div className="space-y-6">
      <section className="mission-hero relative overflow-hidden rounded-[2rem] border border-white/70 p-6 shadow-soft md:p-8">
        <div className="mission-grid absolute inset-0 opacity-60" />
        <div className="mission-orb mission-orb-cyan" />
        <div className="mission-orb mission-orb-amber" />

        <div className="relative grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-slate-950/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-100">
              <Sparkles className="h-3.5 w-3.5" />
              Signal Room
            </div>

            <div className="max-w-3xl space-y-4">
              <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-white md:text-6xl">
                Turn exam prep into a command center.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-200 md:text-lg">
                I turned the homepage into a live mission briefing so the project opens with momentum:
                real study metrics, the current phase, and the next targets all in one cinematic view.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="text-xs uppercase tracking-[0.18em] text-cyan-100/80">Current Phase</div>
                <div className="mt-3 text-2xl font-semibold text-white">{currentPhase}</div>
                <div className="mt-1 text-sm text-slate-300">{appData.planConfig.plan_name}</div>
              </div>
              <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="text-xs uppercase tracking-[0.18em] text-cyan-100/80">Readiness</div>
                <div className="mt-3 text-2xl font-semibold text-white">{latestReadiness.toFixed(0)}%</div>
                <div className="mt-1 text-sm text-slate-300">Cumulative pace against planned hours</div>
              </div>
              <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="text-xs uppercase tracking-[0.18em] text-cyan-100/80">Next Section</div>
                <div className="mt-3 text-2xl font-semibold text-white">#{metrics.nextSection.section_number}</div>
                <div className="mt-1 text-sm text-slate-300">{metrics.nextSection.section_title}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-white text-slate-950 hover:bg-slate-100"
              >
                <Link href="/dashboard">
                  Open dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/10 text-white hover:bg-white/15"
              >
                <Link href="/study-plan">Review study plan</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[1.75rem] border border-cyan-200/20 bg-slate-950/85 p-5 text-slate-100 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.18em] text-cyan-200/70">Mission Window</div>
                  <div className="mt-2 font-[family-name:var(--font-display)] text-2xl">
                    {format(parseISO(appData.planConfig.start_date), "MMM d")} to{" "}
                    {format(parseISO(appData.planConfig.end_date), "MMM d")}
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-200">
                  <Radar className="h-6 w-6" />
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.25rem] bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <CalendarRange className="h-4 w-4 text-cyan-200" />
                    Timeline
                  </div>
                  <div className="mt-2 text-2xl font-semibold text-white">{pace.durationDays} days</div>
                  <div className="text-sm text-slate-400">{pace.averageDailyHours} hrs/day average target</div>
                </div>
                <div className="rounded-[1.25rem] bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <TimerReset className="h-4 w-4 text-amber-200" />
                    Hours Logged
                  </div>
                  <div className="mt-2 text-2xl font-semibold text-white">
                    {metrics.completedHours.toFixed(1)} / {metrics.plannedHours.toFixed(0)}
                  </div>
                  <div className="text-sm text-slate-400">Actual versus seeded target</div>
                </div>
              </div>

              <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Target className="h-4 w-4 text-emerald-200" />
                  Today&apos;s payload
                </div>
                <div className="mt-3 space-y-3">
                  {today.tasks.slice(0, 3).map((task) => (
                    <div
                      key={task.ref_id}
                      className="flex items-start justify-between gap-4 rounded-[1rem] bg-white/5 px-4 py-3"
                    >
                      <div>
                        <div className="font-medium text-white">{task.title}</div>
                        <div className="mt-1 text-sm text-slate-400">{task.notes}</div>
                      </div>
                      <div className="whitespace-nowrap text-sm text-cyan-200">
                        {task.est_hours.toFixed(1)}h
                      </div>
                    </div>
                  ))}
                  {today.tasks.length === 0 ? (
                    <div className="rounded-[1rem] border border-dashed border-white/15 px-4 py-5 text-sm text-slate-400">
                      No tasks are pinned to the opening day. Use the study plan and dashboard to steer the next move.
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="bg-white/75">
          <CardHeader>
            <CardDescription>High-Weight Domains</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              Where the exam hits hardest
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {domainProgress.map((domain, index) => (
              <div key={domain.domain} className="rounded-[1.5rem] border border-white/80 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Priority lane {index + 1}
                    </div>
                    <div className="mt-2 text-lg font-semibold">{domain.domain}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-semibold">{domain.weight}%</div>
                    <div className="text-sm text-muted-foreground">exam weight</div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Completion</span>
                    <span className="font-medium">{domain.completion}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-600 via-sky-500 to-amber-400"
                      style={{ width: `${domain.completion}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-white/75">
          <CardHeader>
            <CardDescription>System Pulse</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-2xl">
              What deserves attention next
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] bg-secondary/70 p-4">
                <div className="flex items-center gap-2 text-sm text-secondary-foreground">
                  <BrainCircuit className="h-4 w-4 text-primary" />
                  Sections complete
                </div>
                <div className="mt-3 text-3xl font-semibold">
                  {metrics.completedSections}/{metrics.totalSections}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">Canonical section list closed out</div>
              </div>
              <div className="rounded-[1.5rem] bg-muted/60 p-4">
                <div className="flex items-center gap-2 text-sm text-secondary-foreground">
                  <Flag className="h-4 w-4 text-accent" />
                  Weak objectives
                </div>
                <div className="mt-3 text-3xl font-semibold">{metrics.weakestObjectives.length}</div>
                <div className="mt-1 text-sm text-muted-foreground">Flagged for focused recovery</div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-white p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Recent practice tests</div>
              <div className="mt-4 space-y-3">
                {recentAttempts.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    No attempts logged yet. The practice-tests view is ready for first-pass benchmarking.
                  </div>
                ) : (
                  recentAttempts.map((attempt) => (
                    <div key={`${attempt.test_id}-${attempt.taken_at}`} className="flex items-center justify-between rounded-[1rem] bg-muted/40 px-4 py-3">
                      <div>
                        <div className="font-medium">{attempt.test_id}</div>
                        <div className="text-sm text-muted-foreground">
                          {format(parseISO(attempt.taken_at), "MMM d, yyyy")}
                        </div>
                      </div>
                      <div className="text-lg font-semibold">{attempt.score_percent}%</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-dashed border-border bg-white/60 p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Recommended move</div>
              <div className="mt-2 text-xl font-semibold">
                Section {metrics.nextSection.section_number}: {metrics.nextSection.section_title}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{metrics.nextSection.recommended_action}</p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
