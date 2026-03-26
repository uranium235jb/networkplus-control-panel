import { cache } from "react";
import fs from "node:fs/promises";

import { parseCsv, toNumber } from "@/lib/seed/csv";
import { seedPaths } from "@/lib/seed/paths";
import type {
  AppData,
  CourseSection,
  DomainWeight,
  ObjectivePerformanceEntry,
  PlanTaskRecord,
  PracticeTest,
  PracticeTestAttempt,
  ProgressEvent,
  SectionProgress,
  SeedBundle,
  StudyPlanConfig,
  StudyPlanDaySeed,
  StudyPlanTaskSeed
} from "@/lib/seed/types";

async function readText(filePath: string) {
  return fs.readFile(filePath, "utf8");
}

export const loadSeedBundle = cache(async (): Promise<SeedBundle> => {
  const [domainsCsv, sectionsCsv, testsCsv, daysCsv, tasksCsv, configJson, contextJson] =
    await Promise.all([
      readText(seedPaths.domains),
      readText(seedPaths.sections),
      readText(seedPaths.practiceTests),
      readText(seedPaths.planDays),
      readText(seedPaths.planTasks),
      readText(seedPaths.planConfig),
      readText(seedPaths.context)
    ]);

  const domains = parseCsv<DomainWeight>(domainsCsv).map((row) => ({
    ...row,
    exam_weight_percent: toNumber(row.exam_weight_percent)
  }));

  const sections = parseCsv<CourseSection>(sectionsCsv).map((row) => ({
    ...row,
    section_number: toNumber(row.section_number),
    study_order: toNumber(row.study_order)
  }));

  const practiceTests = parseCsv<PracticeTest>(testsCsv).map((row) => ({
    ...row,
    question_count: String(row.question_count),
    time_limit_minutes: toNumber(row.time_limit_minutes)
  }));

  const planDays = parseCsv<StudyPlanDaySeed>(daysCsv).map((row) => ({
    ...row,
    plan_day: toNumber(row.plan_day),
    target_hours: toNumber(row.target_hours),
    task_count: toNumber(row.task_count)
  }));

  const planTasks = parseCsv<StudyPlanTaskSeed>(tasksCsv).map((row) => ({
    ...row,
    plan_day: toNumber(row.plan_day),
    task_order: toNumber(row.task_order),
    est_hours: toNumber(row.est_hours)
  }));

  return {
    domains,
    sections,
    practiceTests,
    planConfig: JSON.parse(configJson) as StudyPlanConfig,
    planDays,
    planTasks,
    context: JSON.parse(contextJson)
  };
});

export async function loadLocalAppData(): Promise<AppData> {
  const seed = await loadSeedBundle();

  const taskProgress: PlanTaskRecord[] = seed.planTasks.map((task) => ({
    plan_day: task.plan_day,
    plan_date: task.plan_date,
    task_order: task.task_order,
    task_type: task.task_type,
    ref_id: task.ref_id,
    title: task.title,
    priority_bucket: task.priority_bucket,
    phase: task.phase,
    objective_ids: task.objective_ids,
    est_hours: task.est_hours,
    status: task.status_default,
    notes: task.notes
  }));

  return {
    ...seed,
    sectionProgress: [] satisfies SectionProgress[],
    practiceTestAttempts: [] satisfies PracticeTestAttempt[],
    objectivePerformance: [] satisfies ObjectivePerformanceEntry[],
    progressEvents: [] satisfies ProgressEvent[],
    taskProgress
  };
}
