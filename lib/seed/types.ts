export type PriorityBucket = "Must Master" | "Important" | "Skim" | "Practice";
export type SectionStatus = "Not Started" | "In Progress" | "Done" | "Needs Review";
export type TaskStatus = "not_started" | "in_progress" | "done" | "skipped";
export type TaskType =
  | "section"
  | "quiz"
  | "practice_test"
  | "review"
  | "course_transition";
export type ObjectiveSourceType = "quiz" | "practice_test" | "manual_review";
export type ProgressEventType =
  | "section_completed"
  | "quiz_completed"
  | "practice_test_completed"
  | "review_completed";

export interface DomainWeight {
  domain_code: string;
  domain_name: string;
  exam_weight_percent: number;
}

export interface CourseSection {
  section_number: number;
  section_title: string;
  priority_bucket: PriorityBucket;
  study_order: number;
  phase: string;
  objective_ids: string;
  domain_focus: string;
  recommended_action: string;
  notes: string;
}

export interface PracticeTest {
  test_id: string;
  source: string;
  test_name: string;
  question_count: string;
  time_limit_minutes: number;
  recommended_stage: string;
  recommended_use: string;
  notes: string;
}

export interface StudyPlanConfig {
  plan_id: string;
  plan_name: string;
  timezone: string;
  start_date: string;
  end_date: string;
  hours_per_week_assumption: number;
  notes: string[];
  daily_defaults: {
    weekday_target_hours: number;
    saturday_target_hours: number;
    sunday_target_hours: number;
  };
}

export interface StudyPlanDaySeed {
  plan_id: string;
  plan_name: string;
  plan_day: number;
  plan_date: string;
  weekday: string;
  phase: string;
  target_hours: number;
  task_count: number;
  sections: string;
  practice_tests: string;
  tasks_summary: string;
}

export interface StudyPlanTaskSeed {
  plan_id: string;
  plan_name: string;
  plan_day: number;
  plan_date: string;
  weekday: string;
  task_order: number;
  task_type: TaskType;
  ref_id: string;
  title: string;
  priority_bucket: string;
  phase: string;
  objective_ids: string;
  est_hours: number;
  status_default: TaskStatus;
  notes: string;
}

export interface SectionProgress {
  section_number: number;
  status: SectionStatus;
  completion_date: string | null;
  notes: string | null;
  updated_at?: string;
}

export interface PracticeTestAttempt {
  id?: string;
  test_id: string;
  taken_at: string;
  score_percent: number;
  duration_minutes: number | null;
  notes: string | null;
}

export interface ObjectivePerformanceEntry {
  id?: string;
  objective_id: string;
  source_type: ObjectiveSourceType;
  source_ref_id: string | null;
  attempted_at: string;
  correct_count: number | null;
  incorrect_count: number | null;
  guessed_count: number | null;
  confidence_rating: number | null;
  notes: string | null;
}

export interface ProgressEvent {
  id?: string;
  event_type: ProgressEventType;
  ref_id: string;
  completed_at: string;
  score_percent: number | null;
  duration_minutes: number | null;
  notes: string | null;
}

export interface PlanTaskRecord {
  id?: string;
  plan_day: number;
  plan_date: string;
  task_order: number;
  task_type: TaskType;
  ref_id: string;
  title: string;
  priority_bucket: string;
  phase: string;
  objective_ids: string;
  est_hours: number;
  status: TaskStatus;
  notes: string | null;
}

export interface SeedBundle {
  domains: DomainWeight[];
  sections: CourseSection[];
  practiceTests: PracticeTest[];
  planConfig: StudyPlanConfig;
  planDays: StudyPlanDaySeed[];
  planTasks: StudyPlanTaskSeed[];
  context: {
    exam: {
      name: string;
      exam_code: string;
      domain_weights: DomainWeight[];
    };
    strategic_takeaways: string[];
    codex_control_panel_suggestions: {
      status_values: string[];
    };
  };
}

export interface AppData extends SeedBundle {
  sectionProgress: SectionProgress[];
  practiceTestAttempts: PracticeTestAttempt[];
  objectivePerformance: ObjectivePerformanceEntry[];
  progressEvents: ProgressEvent[];
  taskProgress: PlanTaskRecord[];
}
