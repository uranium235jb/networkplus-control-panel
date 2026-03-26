import { format, parseISO } from "date-fns";

import { rescheduleTask, saveTaskProgress } from "@/app/actions";
import { PageHeader } from "@/components/page-header";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getAppData } from "@/lib/data/repository";
import { groupTasksByDate } from "@/lib/data/metrics";
import { toTitleStatus } from "@/lib/utils";

export default async function StudyPlanPage() {
  const appData = await getAppData();
  const taskGroups = groupTasksByDate(appData.taskProgress);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Study Plan"
        title="Agenda and calendar, tied to the seeded sprint"
        description="Today stays prominent, each task keeps its target hours, and you can update status or move a task onto another seeded day."
        badge={`${appData.planDays.length} days`}
      />

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardDescription>Calendar View</CardDescription>
            <CardTitle>4-week sprint map</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {appData.planDays.map((day) => {
              const tasks = taskGroups[day.plan_date] ?? [];
              const isToday = day.plan_date === appData.planConfig.start_date;

              return (
                <div
                  key={day.plan_date}
                  className={`rounded-[1.5rem] border p-4 ${isToday ? "border-primary bg-primary/8" : "border-border bg-white"}`}
                >
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{day.weekday}</div>
                  <div className="mt-2 text-lg font-semibold">{format(parseISO(day.plan_date), "MMM d")}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{day.phase}</div>
                  <div className="mt-4 text-sm">{day.target_hours.toFixed(1)} hrs target</div>
                  <div className="mt-1 text-sm text-muted-foreground">{tasks.length} tasks</div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Today</CardDescription>
            <CardTitle>Current-day execution block</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(taskGroups[appData.planConfig.start_date] ?? []).map((task) => (
              <div key={task.ref_id} className="rounded-[1.5rem] border border-border bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge value={task.priority_bucket as never} />
                  <StatusBadge value={task.status} />
                </div>
                <div className="mt-3 font-semibold">{task.title}</div>
                <div className="text-sm text-muted-foreground">
                  {task.est_hours.toFixed(2)} hrs · {task.phase}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardDescription>Agenda View</CardDescription>
          <CardTitle>Daily tasks with quick actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {appData.planDays.map((day) => {
            const tasks = taskGroups[day.plan_date] ?? [];

            return (
              <div key={day.plan_date} className="rounded-[1.5rem] border border-border bg-white p-4">
                <div className="mb-4 flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
                  <div>
                    <div className="text-sm font-medium text-primary">{format(parseISO(day.plan_date), "EEEE, MMMM d")}</div>
                    <div className="text-sm text-muted-foreground">
                      Day {day.plan_day} · {day.phase} · {day.target_hours.toFixed(1)} planned hours
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">{day.tasks_summary}</div>
                </div>

                <div className="space-y-4">
                  {tasks.map((task) => (
                    <div key={task.ref_id} className="grid gap-4 rounded-[1.5rem] bg-muted/35 p-4 xl:grid-cols-[1fr_280px_220px]">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <PriorityBadge value={task.priority_bucket as never} />
                          <StatusBadge value={task.status} />
                        </div>
                        <div className="mt-3 font-semibold">{task.title}</div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {task.task_type} · {task.objective_ids || "No objective mapping"} · {task.est_hours.toFixed(2)} hrs
                        </div>
                      </div>

                      <form action={saveTaskProgress} className="space-y-2 rounded-[1.25rem] border border-border bg-white p-3">
                        <input type="hidden" name="task_id" value={task.id ?? ""} />
                        <select
                          name="status"
                          defaultValue={toTitleStatus(task.status)}
                          className="h-10 w-full rounded-2xl border border-input bg-white px-3 text-sm"
                          disabled={!task.id}
                        >
                          {["Not Started", "In Progress", "Done", "Needs Review"].map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                        <Input name="notes" defaultValue={task.notes ?? ""} placeholder="Task note" disabled={!task.id} />
                        <Button className="w-full" variant="secondary" disabled={!task.id}>
                          Save Task
                        </Button>
                      </form>

                      <form action={rescheduleTask} className="space-y-2 rounded-[1.25rem] border border-border bg-white p-3">
                        <input type="hidden" name="task_id" value={task.id ?? ""} />
                        <Input type="date" name="target_date" defaultValue={task.plan_date} disabled={!task.id} />
                        <Button className="w-full" variant="outline" disabled={!task.id}>
                          Move Task
                        </Button>
                      </form>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
