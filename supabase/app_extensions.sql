create table if not exists section_progress (
  section_number integer primary key references course_sections(section_number) on delete cascade,
  status text not null check (status in ('Not Started','In Progress','Done','Needs Review')) default 'Not Started',
  completion_date date,
  notes text,
  updated_at timestamptz not null default now()
);

create table if not exists practice_test_attempts (
  id uuid primary key default gen_random_uuid(),
  test_id text not null references practice_tests(test_id) on delete cascade,
  taken_at timestamptz not null,
  score_percent numeric(5,2) not null check (score_percent between 0 and 100),
  duration_minutes integer,
  notes text
);

create index if not exists idx_practice_test_attempts_test_id on practice_test_attempts(test_id);
