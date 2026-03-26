import fs from "node:fs/promises";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAppData } from "@/lib/data/repository";
import { seedPaths } from "@/lib/seed/paths";

async function fileExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export default async function SettingsPage() {
  const appData = await getAppData();
  const importStatus = await Promise.all(
    Object.entries(seedPaths)
      .filter(([key]) => key !== "buildBrief")
      .map(async ([key, filePath]) => ({
        key,
        filePath,
        exists: await fileExists(filePath)
      }))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Import status and plan controls"
        description="This page keeps the seed package visible, shows the active plan config, and documents the local import path for Supabase."
        badge={appData.planConfig.timezone}
      />

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardDescription>Seed Files</CardDescription>
            <CardTitle>Import readiness</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {importStatus.map((item) => (
              <div key={item.key} className="flex items-center justify-between rounded-[1.5rem] border border-border bg-white px-4 py-3">
                <div>
                  <div className="font-medium">{item.key}</div>
                  <div className="text-xs text-muted-foreground">{item.filePath}</div>
                </div>
                <div className={`text-sm font-medium ${item.exists ? "text-primary" : "text-red-600"}`}>
                  {item.exists ? "Present" : "Missing"}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Plan Config</CardDescription>
            <CardTitle>Current sprint assumptions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-[1.5rem] bg-muted/50 p-4">
              {appData.planConfig.plan_name} · {appData.planConfig.start_date} to {appData.planConfig.end_date}
            </div>
            <div>Hours/week: {appData.planConfig.hours_per_week_assumption}</div>
            <div>Weekday default: {appData.planConfig.daily_defaults.weekday_target_hours} hrs</div>
            <div>Saturday default: {appData.planConfig.daily_defaults.saturday_target_hours} hrs</div>
            <div>Sunday default: {appData.planConfig.daily_defaults.sunday_target_hours} hrs</div>
            <div className="rounded-[1.5rem] border border-dashed border-border p-4 text-muted-foreground">
              Lightweight editing is handled by updating the JSON seed file and re-running the import script.
            </div>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardDescription>Local workflow</CardDescription>
          <CardTitle>Seed/import commands</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <pre className="overflow-x-auto rounded-[1.5rem] bg-slate-950 p-4 text-sm text-slate-100">
            <code>{`npm install
npm run seed
npm run dev`}</code>
          </pre>
          <Button asChild>
            <a href="/dashboard">Return to dashboard</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
