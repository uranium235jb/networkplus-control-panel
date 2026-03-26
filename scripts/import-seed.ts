import fs from "node:fs/promises";
import path from "node:path";

import postgres from "postgres";

import { parseCsv, toNumber } from "../lib/seed/csv";
import type {
  CourseSection,
  DomainWeight,
  PracticeTest,
  StudyPlanConfig,
  StudyPlanDaySeed,
  StudyPlanTaskSeed
} from "../lib/seed/types";

const root = process.cwd();

async function read(fileName: string) {
  return fs.readFile(path.join(root, fileName), "utf8");
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to run the seed import.");
  }

  const sql = postgres(databaseUrl, { prepare: false });

  try {
    const [schemaSql, extensionSql, domainsCsv, sectionsCsv, testsCsv, configJson, daysCsv, tasksCsv] =
      await Promise.all([
        read("networkplus_codex_schema.sql"),
        read("supabase/app_extensions.sql"),
        read("networkplus_codex_domain_weights.csv"),
        read("networkplus_codex_sections.csv"),
        read("networkplus_codex_practice_tests.csv"),
        read("networkplus_codex_plan_config.json"),
        read("networkplus_codex_day_by_day_study_plan.csv"),
        read("networkplus_codex_study_plan_tasks.csv")
      ]);

    const domains = parseCsv<DomainWeight>(domainsCsv);
    const sections = parseCsv<CourseSection>(sectionsCsv);
    const tests = parseCsv<PracticeTest>(testsCsv);
    const config = JSON.parse(configJson) as StudyPlanConfig;
    const days = parseCsv<StudyPlanDaySeed>(daysCsv);
    const tasks = parseCsv<StudyPlanTaskSeed>(tasksCsv);

    await sql.unsafe(schemaSql);
    await sql.unsafe(extensionSql);

    await sql.begin(async (tx) => {
      const query = tx as unknown as typeof sql;

      await query`truncate table practice_test_attempts, section_progress, progress_events, objective_performance, study_plan_tasks, study_plan_days, study_plans, practice_tests, course_sections, exam_domains restart identity cascade`;

      for (const domain of domains) {
        await query`
          insert into exam_domains (domain_code, domain_name, exam_weight_percent)
          values (${domain.domain_code}, ${domain.domain_name}, ${toNumber(domain.exam_weight_percent)})
        `;
      }

      for (const section of sections) {
        await query`
          insert into course_sections (
            section_number,
            section_title,
            priority_bucket,
            study_order,
            phase,
            objective_ids,
            domain_focus,
            recommended_action,
            notes
          ) values (
            ${toNumber(section.section_number)},
            ${section.section_title},
            ${section.priority_bucket},
            ${toNumber(section.study_order)},
            ${section.phase},
            ${section.objective_ids || null},
            ${section.domain_focus || null},
            ${section.recommended_action || null},
            ${section.notes || null}
          )
        `;
      }

      for (const test of tests) {
        await query`
          insert into practice_tests (
            test_id,
            source,
            test_name,
            question_count,
            time_limit_minutes,
            recommended_stage,
            recommended_use,
            notes
          ) values (
            ${test.test_id},
            ${test.source},
            ${test.test_name},
            ${String(test.question_count)},
            ${toNumber(test.time_limit_minutes)},
            ${test.recommended_stage || null},
            ${test.recommended_use || null},
            ${test.notes || null}
          )
        `;
      }

      const [plan] = await query`
        insert into study_plans (
          external_plan_id,
          plan_name,
          timezone,
          start_date,
          end_date,
          hours_per_week,
          config_json
        ) values (
          ${config.plan_id},
          ${config.plan_name},
          ${config.timezone},
          ${config.start_date},
          ${config.end_date},
          ${config.hours_per_week_assumption},
          ${JSON.stringify(config)}
        )
        returning id
      `;

      const dayMap = new Map<number, string>();

      for (const day of days) {
        const [createdDay] = await query`
          insert into study_plan_days (
            study_plan_id,
            plan_day,
            plan_date,
            weekday,
            phase,
            target_hours,
            task_count,
            tasks_summary
          ) values (
            ${plan.id},
            ${toNumber(day.plan_day)},
            ${day.plan_date},
            ${day.weekday},
            ${day.phase || null},
            ${toNumber(day.target_hours)},
            ${toNumber(day.task_count)},
            ${day.tasks_summary || null}
          )
          returning id
        `;

        dayMap.set(toNumber(day.plan_day), createdDay.id);
      }

      for (const task of tasks) {
        const studyPlanDayId = dayMap.get(toNumber(task.plan_day));

        if (!studyPlanDayId) {
          throw new Error(`Missing study_plan_day for plan day ${task.plan_day}`);
        }

        const sectionMatch = /^SEC-(\d+)$/.exec(task.ref_id);

        await query`
          insert into study_plan_tasks (
            study_plan_day_id,
            task_order,
            task_type,
            ref_id,
            section_number,
            practice_test_id,
            title,
            priority_bucket,
            phase,
            objective_ids,
            est_hours,
            status,
            notes
          ) values (
            ${studyPlanDayId},
            ${toNumber(task.task_order)},
            ${task.task_type},
            ${task.ref_id},
            ${sectionMatch ? Number(sectionMatch[1]) : null},
            ${task.task_type === "practice_test" ? task.ref_id : null},
            ${task.title},
            ${task.priority_bucket || null},
            ${task.phase || null},
            ${task.objective_ids || null},
            ${toNumber(task.est_hours)},
            ${task.status_default},
            ${task.notes || null}
          )
        `;
      }

      const defaultStatuses = sections.map((section) => ({
        section_number: toNumber(section.section_number),
        status: "Not Started"
      }));

      for (const item of defaultStatuses) {
        await query`
          insert into section_progress (section_number, status)
          values (${item.section_number}, ${item.status})
        `;
      }
    });

    console.log("Seed import completed.");
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
