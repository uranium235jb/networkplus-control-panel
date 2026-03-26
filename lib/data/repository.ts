import { cache } from "react";

import { loadLocalAppData, loadSeedBundle } from "@/lib/seed/loaders";
import type {
  AppData,
  ObjectivePerformanceEntry,
  PlanTaskRecord,
  PracticeTestAttempt,
  ProgressEvent,
  SectionProgress
} from "@/lib/seed/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function normalizeSectionProgress(rows: unknown[]): SectionProgress[] {
  return rows as SectionProgress[];
}

function normalizePracticeAttempts(rows: unknown[]): PracticeTestAttempt[] {
  return rows as PracticeTestAttempt[];
}

function normalizeObjectivePerformance(rows: unknown[]): ObjectivePerformanceEntry[] {
  return rows as ObjectivePerformanceEntry[];
}

function normalizeProgressEvents(rows: unknown[]): ProgressEvent[] {
  return rows as ProgressEvent[];
}

function normalizeTaskProgress(rows: unknown[]): PlanTaskRecord[] {
  return rows as PlanTaskRecord[];
}

export const getAppData = cache(async (): Promise<AppData> => {
  const supabase = createSupabaseServerClient();
  const seed = await loadSeedBundle();

  if (!supabase) {
    return loadLocalAppData();
  }

  try {
    const [sectionProgress, attempts, objectivePerformance, progressEvents, taskProgress] = await Promise.all([
      supabase.from("section_progress").select("*"),
      supabase.from("practice_test_attempts").select("*").order("taken_at"),
      supabase.from("objective_performance").select("*").order("attempted_at", { ascending: false }),
      supabase.from("progress_events").select("*").order("completed_at", { ascending: false }),
      supabase
        .from("study_plan_tasks")
        .select("id, task_order, task_type, ref_id, title, priority_bucket, phase, objective_ids, est_hours, status, notes, study_plan_days(plan_day, plan_date)")
    ]);

    if (sectionProgress.error || attempts.error || objectivePerformance.error || progressEvents.error || taskProgress.error) {
      return loadLocalAppData();
    }

    const tasks = (taskProgress.data ?? []).map((row) => {
      const relation = (row as { study_plan_days?: unknown }).study_plan_days;
      const day = Array.isArray(relation)
        ? (relation[0] as { plan_day: number; plan_date: string } | undefined)
        : (relation as { plan_day: number; plan_date: string } | undefined);

      return {
        id: (row as { id: string }).id,
        plan_day: day?.plan_day ?? 0,
        plan_date: day?.plan_date ?? seed.planConfig.start_date,
        task_order: (row as { task_order: number }).task_order,
        task_type: (row as { task_type: PlanTaskRecord["task_type"] }).task_type,
        ref_id: (row as { ref_id: string }).ref_id,
        title: (row as { title: string }).title,
        priority_bucket: (row as { priority_bucket: string }).priority_bucket ?? "",
        phase: (row as { phase: string }).phase ?? "",
        objective_ids: (row as { objective_ids: string }).objective_ids ?? "",
        est_hours: Number((row as { est_hours: number }).est_hours ?? 0),
        status: (row as { status: PlanTaskRecord["status"] }).status,
        notes: (row as { notes: string | null }).notes
      };
    });

    return {
      ...seed,
      sectionProgress: normalizeSectionProgress(sectionProgress.data ?? []),
      practiceTestAttempts: normalizePracticeAttempts(attempts.data ?? []),
      objectivePerformance: normalizeObjectivePerformance(objectivePerformance.data ?? []),
      progressEvents: normalizeProgressEvents(progressEvents.data ?? []),
      taskProgress: normalizeTaskProgress(tasks)
    };
  } catch {
    return loadLocalAppData();
  }
});
