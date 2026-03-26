import { saveSectionProgress } from "@/app/actions";
import { PageHeader } from "@/components/page-header";
import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getSectionState } from "@/lib/data/metrics";
import { getAppData } from "@/lib/data/repository";

export default async function SectionsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const appData = await getAppData();
  const priority = typeof params.priority === "string" ? params.priority : "";
  const phase = typeof params.phase === "string" ? params.phase : "";
  const objective = typeof params.objective === "string" ? params.objective : "";
  const status = typeof params.status === "string" ? params.status : "";

  const sections = appData.sections.filter((section) => {
    const progress = getSectionState(appData, section.section_number);
    const currentStatus = progress?.status ?? "Not Started";

    return (
      (!priority || section.priority_bucket === priority) &&
      (!phase || section.phase === phase) &&
      (!objective || section.objective_ids.includes(objective)) &&
      (!status || currentStatus === status)
    );
  });

  const phases = [...new Set(appData.sections.map((section) => section.phase))];
  const objectives = [
    ...new Set(
      appData.sections.flatMap((section) =>
        section.objective_ids
          .split(";")
          .map((item) => item.trim())
          .filter(Boolean)
      )
    )
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sections"
        title="Course sections, in the order you should attack them"
        description="The course section list is canonical. Filters stay lightweight, Must Master stays front-loaded, and every section can carry its own execution notes."
        badge={`${sections.length} visible`}
      />

      <Card>
        <CardHeader>
          <CardDescription>Filters</CardDescription>
          <CardTitle>Priority, phase, objective, status</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4">
            <select name="priority" defaultValue={priority} className="h-10 rounded-2xl border border-input bg-white px-3 text-sm">
              <option value="">All priorities</option>
              {["Must Master", "Important", "Skim", "Practice"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select name="phase" defaultValue={phase} className="h-10 rounded-2xl border border-input bg-white px-3 text-sm">
              <option value="">All phases</option>
              {phases.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select name="objective" defaultValue={objective} className="h-10 rounded-2xl border border-input bg-white px-3 text-sm">
              <option value="">All objectives</option>
              {objectives.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select name="status" defaultValue={status} className="h-10 rounded-2xl border border-input bg-white px-3 text-sm">
              <option value="">All statuses</option>
              {["Not Started", "In Progress", "Done", "Needs Review"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <Button variant="secondary" className="md:col-span-4 md:w-fit">
              Apply Filters
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {sections.map((section) => {
          const progress = getSectionState(appData, section.section_number);
          const currentStatus = progress?.status ?? "Not Started";

          return (
            <Card key={section.section_number} className={section.priority_bucket === "Must Master" ? "border-primary/35" : undefined}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge value={section.priority_bucket} />
                  <StatusBadge value={currentStatus} />
                </div>
                <CardTitle className="mt-3">
                  {section.study_order}. Section {section.section_number} - {section.section_title}
                </CardTitle>
                <CardDescription>
                  {section.phase} · Objectives: {section.objective_ids || "Not mapped"}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 lg:grid-cols-[1fr_360px]">
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">{section.recommended_action}</div>
                  <div className="rounded-[1.25rem] bg-muted/50 p-4 text-sm">{section.notes}</div>
                </div>
                <form action={saveSectionProgress} className="space-y-3 rounded-[1.5rem] border border-border bg-white p-4">
                  <input type="hidden" name="section_number" value={section.section_number} />
                  <label className="block text-sm font-medium">Status</label>
                  <select
                    name="status"
                    defaultValue={currentStatus}
                    className="h-10 w-full rounded-2xl border border-input bg-white px-3 text-sm"
                  >
                    {["Not Started", "In Progress", "Done", "Needs Review"].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <label className="block text-sm font-medium">Completion date</label>
                  <Input type="date" name="completion_date" defaultValue={progress?.completion_date ?? ""} />
                  <label className="block text-sm font-medium">Notes</label>
                  <Textarea name="notes" defaultValue={progress?.notes ?? ""} />
                  <Button className="w-full">Save Section Progress</Button>
                </form>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
