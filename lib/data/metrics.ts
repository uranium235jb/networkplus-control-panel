import {
  differenceInCalendarDays,
  format,
  isWithinInterval,
  parseISO,
  startOfDay
} from "date-fns";

import type { AppData, DomainWeight, PlanTaskRecord, ProgressEvent } from "@/lib/seed/types";

export function getSectionState(appData: AppData, sectionNumber: number) {
  return appData.sectionProgress.find((entry) => entry.section_number === sectionNumber);
}

export function getTaskState(appData: AppData, refId: string) {
  return appData.taskProgress.find((task) => task.ref_id === refId);
}

export function computeDashboardMetrics(appData: AppData) {
  const totalSections = appData.sections.length;
  const completedSections = appData.sectionProgress.filter((section) => section.status === "Done").length;
  const totalPracticeTests = appData.practiceTests.length;
  const completedPracticeTests = new Set(
    appData.practiceTestAttempts.map((attempt) => attempt.test_id)
  ).size;

  const plannedHours = appData.planDays.reduce((sum, day) => sum + day.target_hours, 0);
  const completedHours = appData.progressEvents.reduce(
    (sum, event) => sum + (event.duration_minutes ? event.duration_minutes / 60 : 0),
    0
  );

  const nextSection =
    appData.sections.find((section) => getSectionState(appData, section.section_number)?.status !== "Done") ??
    appData.sections[0];

  const weakestObjectives = Object.entries(
    appData.objectivePerformance.reduce<Record<string, number>>((acc, entry) => {
      acc[entry.objective_id] =
        (acc[entry.objective_id] ?? 0) +
        (entry.incorrect_count ?? 0) +
        (entry.guessed_count ?? 0) +
        (entry.confidence_rating && entry.confidence_rating <= 2 ? 1 : 0);
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([objectiveId, misses]) => ({ objectiveId, misses }));

  return {
    totalSections,
    completedSections,
    totalPracticeTests,
    completedPracticeTests,
    plannedHours,
    completedHours,
    nextSection,
    weakestObjectives
  };
}

export function computeUpcomingTasks(appData: AppData, daysAhead = 7) {
  const start = startOfDay(parseISO(appData.planConfig.start_date));
  const end = startOfDay(parseISO(appData.planConfig.start_date));
  end.setDate(end.getDate() + daysAhead);

  return appData.taskProgress.filter((task) =>
    isWithinInterval(parseISO(task.plan_date), { start, end })
  );
}

export function computeReadinessTrend(appData: AppData) {
  let cumulativePlanned = 0;
  let cumulativeActual = 0;

  return appData.planDays.map((day) => {
    cumulativePlanned += day.target_hours;
    cumulativeActual += appData.progressEvents
      .filter((event) => format(parseISO(event.completed_at), "yyyy-MM-dd") === day.plan_date)
      .reduce((sum, event) => sum + (event.duration_minutes ? event.duration_minutes / 60 : 0), 0);

    const progressRatio = cumulativePlanned === 0 ? 0 : Math.min((cumulativeActual / cumulativePlanned) * 100, 100);
    return {
      date: day.plan_date,
      plannedHours: Number(cumulativePlanned.toFixed(2)),
      completedHours: Number(cumulativeActual.toFixed(2)),
      readiness: Number(progressRatio.toFixed(1))
    };
  });
}

export function computeDomainProgress(appData: AppData) {
  return appData.domains.map((domain) => {
    const relatedSections = appData.sections.filter((section) => section.domain_focus.includes(domain.domain_name));
    const doneCount = relatedSections.filter(
      (section) => getSectionState(appData, section.section_number)?.status === "Done"
    ).length;
    const ratio = relatedSections.length === 0 ? 0 : (doneCount / relatedSections.length) * 100;

    return {
      domain: domain.domain_name,
      weight: domain.exam_weight_percent,
      completion: Number(ratio.toFixed(1))
    };
  });
}

export function computePracticeTestTrend(appData: AppData) {
  return appData.practiceTestAttempts
    .slice()
    .sort((a, b) => a.taken_at.localeCompare(b.taken_at))
    .map((attempt) => ({
      date: format(parseISO(attempt.taken_at), "MMM d"),
      score: attempt.score_percent,
      test: attempt.test_id
    }));
}

export function computeWeakAreas(appData: AppData, sourceType?: string) {
  const filtered = sourceType
    ? appData.objectivePerformance.filter((entry) => entry.source_type === sourceType)
    : appData.objectivePerformance;

  return Object.entries(
    filtered.reduce<Record<string, { misses: number; confidence: number; count: number }>>((acc, entry) => {
      const current = acc[entry.objective_id] ?? { misses: 0, confidence: 0, count: 0 };
      current.misses += entry.incorrect_count ?? 0;
      current.confidence += entry.confidence_rating ?? 0;
      current.count += 1;
      acc[entry.objective_id] = current;
      return acc;
    }, {})
  )
    .map(([objectiveId, value]) => ({
      objectiveId,
      misses: value.misses,
      averageConfidence: value.count === 0 ? 0 : Number((value.confidence / value.count).toFixed(1)),
      attempts: value.count
    }))
    .sort((a, b) => b.misses - a.misses || a.averageConfidence - b.averageConfidence);
}

export function getTodayFocus(appData: AppData) {
  const today = appData.planConfig.start_date;
  const tasks = appData.taskProgress.filter((task) => task.plan_date === today);
  const totalHours = tasks.reduce((sum, task) => sum + task.est_hours, 0);

  return {
    date: today,
    tasks,
    totalHours: Number(totalHours.toFixed(2))
  };
}

export function summarizePlanPace(appData: AppData) {
  const start = parseISO(appData.planConfig.start_date);
  const end = parseISO(appData.planConfig.end_date);
  const duration = differenceInCalendarDays(end, start) + 1;

  return {
    durationDays: duration,
    averageDailyHours: Number((computeDashboardMetrics(appData).plannedHours / duration).toFixed(1))
  };
}

export function buildDomainChecklist(appData: AppData, domain: DomainWeight) {
  return appData.sections.filter((section) => section.domain_focus.includes(domain.domain_name));
}

export function groupTasksByDate(tasks: PlanTaskRecord[]) {
  return tasks.reduce<Record<string, PlanTaskRecord[]>>((acc, task) => {
    acc[task.plan_date] ??= [];
    acc[task.plan_date].push(task);
    return acc;
  }, {});
}

export function findEventByRef(events: ProgressEvent[], refId: string) {
  return events.find((event) => event.ref_id === refId);
}
