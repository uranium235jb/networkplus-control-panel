"use server";

import { revalidatePath } from "next/cache";

import { toTaskStatus } from "@/lib/utils";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function ensureSupabase() {
  const supabase = createSupabaseServerClient();

  if (!supabase) {
    throw new Error("Supabase environment variables are not configured.");
  }

  return supabase;
}

export async function saveSectionProgress(formData: FormData) {
  const supabase = ensureSupabase();

  const sectionNumber = Number(formData.get("section_number"));
  const status = String(formData.get("status"));
  const completionDate = String(formData.get("completion_date") || "") || null;
  const notes = String(formData.get("notes") || "") || null;

  await supabase.from("section_progress").upsert(
    {
      section_number: sectionNumber,
      status,
      completion_date: completionDate,
      notes
    },
    { onConflict: "section_number" }
  );

  if (status === "Done") {
    await supabase.from("progress_events").insert({
      event_type: "section_completed",
      ref_id: `SEC-${sectionNumber}`,
      completed_at: completionDate ?? new Date().toISOString(),
      notes
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/sections");
}

export async function saveTaskProgress(formData: FormData) {
  const supabase = ensureSupabase();

  const taskId = String(formData.get("task_id"));
  const statusLabel = String(formData.get("status"));
  const notes = String(formData.get("notes") || "") || null;

  await supabase
    .from("study_plan_tasks")
    .update({
      status: toTaskStatus(statusLabel),
      notes
    })
    .eq("id", taskId);

  revalidatePath("/dashboard");
  revalidatePath("/study-plan");
}

export async function rescheduleTask(formData: FormData) {
  const supabase = ensureSupabase();

  const taskId = String(formData.get("task_id"));
  const targetDate = String(formData.get("target_date"));

  const { data: targetDay } = await supabase
    .from("study_plan_days")
    .select("id")
    .eq("plan_date", targetDate)
    .maybeSingle();

  if (!targetDay?.id) {
    return;
  }

  const { data: siblingTasks } = await supabase
    .from("study_plan_tasks")
    .select("task_order")
    .eq("study_plan_day_id", targetDay.id)
    .order("task_order", { ascending: false })
    .limit(1);

  const nextOrder = ((siblingTasks?.[0]?.task_order as number | undefined) ?? 0) + 1;

  await supabase
    .from("study_plan_tasks")
    .update({ study_plan_day_id: targetDay.id, task_order: nextOrder })
    .eq("id", taskId);

  revalidatePath("/study-plan");
}

export async function logPracticeTestAttempt(formData: FormData) {
  const supabase = ensureSupabase();

  const testId = String(formData.get("test_id"));
  const takenAt = String(formData.get("taken_at"));
  const scorePercent = Number(formData.get("score_percent"));
  const durationMinutes = Number(formData.get("duration_minutes") || 0) || null;
  const notes = String(formData.get("notes") || "") || null;

  await supabase.from("practice_test_attempts").insert({
    test_id: testId,
    taken_at: takenAt,
    score_percent: scorePercent,
    duration_minutes: durationMinutes,
    notes
  });

  await supabase.from("progress_events").insert({
    event_type: "practice_test_completed",
    ref_id: testId,
    completed_at: takenAt,
    score_percent: scorePercent,
    duration_minutes: durationMinutes,
    notes
  });

  revalidatePath("/dashboard");
  revalidatePath("/practice-tests");
}

export async function logObjectivePerformance(formData: FormData) {
  const supabase = ensureSupabase();

  await supabase.from("objective_performance").insert({
    objective_id: String(formData.get("objective_id")),
    source_type: String(formData.get("source_type")),
    source_ref_id: String(formData.get("source_ref_id") || "") || null,
    attempted_at: String(formData.get("attempted_at")),
    correct_count: Number(formData.get("correct_count") || 0) || null,
    incorrect_count: Number(formData.get("incorrect_count") || 0) || null,
    guessed_count: Number(formData.get("guessed_count") || 0) || null,
    confidence_rating: Number(formData.get("confidence_rating") || 0) || null,
    notes: String(formData.get("notes") || "") || null
  });

  revalidatePath("/dashboard");
  revalidatePath("/weak-areas");
}
