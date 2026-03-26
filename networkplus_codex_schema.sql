-- Network+ Codex Control Panel - lean Supabase/Postgres schema
-- Import CSV seed files after creating tables.
create extension if not exists pgcrypto;

create table if not exists exam_domains (
  domain_code text primary key,
  domain_name text not null,
  exam_weight_percent integer not null check (exam_weight_percent between 0 and 100)
);

create table if not exists course_sections (
  section_number integer primary key,
  section_title text not null,
  priority_bucket text not null check (priority_bucket in ('Must Master','Important','Skim','Practice')),
  study_order integer not null,
  phase text not null,
  objective_ids text,
  domain_focus text,
  recommended_action text,
  notes text
);

create table if not exists practice_tests (
  test_id text primary key,
  source text not null,
  test_name text not null,
  question_count text,
  time_limit_minutes integer,
  recommended_stage text,
  recommended_use text,
  notes text
);

create table if not exists study_plans (
  id uuid primary key default gen_random_uuid(),
  external_plan_id text unique,
  plan_name text not null,
  timezone text not null default 'America/Chicago',
  start_date date not null,
  end_date date not null,
  hours_per_week numeric(5,2),
  config_json jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists study_plan_days (
  id uuid primary key default gen_random_uuid(),
  study_plan_id uuid not null references study_plans(id) on delete cascade,
  plan_day integer not null,
  plan_date date not null,
  weekday text not null,
  phase text,
  target_hours numeric(5,2) not null default 0,
  task_count integer not null default 0,
  tasks_summary text,
  unique (study_plan_id, plan_day),
  unique (study_plan_id, plan_date)
);

create table if not exists study_plan_tasks (
  id uuid primary key default gen_random_uuid(),
  study_plan_day_id uuid not null references study_plan_days(id) on delete cascade,
  task_order integer not null,
  task_type text not null check (task_type in ('section','quiz','practice_test','review','course_transition')),
  ref_id text,
  section_number integer references course_sections(section_number),
  practice_test_id text references practice_tests(test_id),
  title text not null,
  priority_bucket text,
  phase text,
  objective_ids text,
  est_hours numeric(5,2) not null default 0,
  status text not null default 'not_started' check (status in ('not_started','in_progress','done','skipped')),
  notes text,
  unique (study_plan_day_id, task_order)
);

create table if not exists objective_performance (
  id uuid primary key default gen_random_uuid(),
  objective_id text not null,
  source_type text not null check (source_type in ('quiz','practice_test','manual_review')),
  source_ref_id text,
  attempted_at timestamptz not null default now(),
  correct_count integer,
  incorrect_count integer,
  guessed_count integer,
  confidence_rating integer check (confidence_rating between 1 and 5),
  notes text
);

create table if not exists progress_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('section_completed','quiz_completed','practice_test_completed','review_completed')),
  ref_id text not null,
  completed_at timestamptz not null default now(),
  score_percent numeric(5,2),
  duration_minutes integer,
  notes text
);

create index if not exists idx_course_sections_study_order on course_sections(study_order);
create index if not exists idx_study_plan_days_plan_date on study_plan_days(plan_date);
create index if not exists idx_study_plan_tasks_section_number on study_plan_tasks(section_number);
create index if not exists idx_study_plan_tasks_practice_test_id on study_plan_tasks(practice_test_id);
create index if not exists idx_objective_performance_objective_id on objective_performance(objective_id);
create index if not exists idx_progress_events_ref_id on progress_events(ref_id);

create or replace view v_section_checklist as
select
  cs.section_number,
  cs.section_title,
  cs.priority_bucket,
  cs.study_order,
  cs.phase,
  cs.objective_ids,
  cs.domain_focus,
  cs.recommended_action
from course_sections cs
order by cs.study_order;

create or replace view v_today_tasks as
select
  sp.external_plan_id as plan_id,
  sp.plan_name,
  d.plan_date,
  d.plan_day,
  t.task_order,
  t.task_type,
  t.ref_id,
  t.title,
  t.status,
  t.est_hours,
  t.priority_bucket,
  t.objective_ids
from study_plans sp
join study_plan_days d on d.study_plan_id = sp.id
join study_plan_tasks t on t.study_plan_day_id = d.id
where d.plan_date = current_date
order by d.plan_date, t.task_order;

-- Suggested seed import order:
-- 1) exam_domains from networkplus_codex_domain_weights.csv
-- 2) course_sections from networkplus_codex_sections.csv
-- 3) practice_tests from networkplus_codex_practice_tests.csv
-- 4) create one study_plans row using networkplus_codex_plan_config.json
-- 5) import study_plan_days from networkplus_codex_day_by_day_study_plan.csv
-- 6) import study_plan_tasks from networkplus_codex_study_plan_tasks.csv
