import path from "node:path";

const root = process.cwd();

export const seedPaths = {
  schema: path.join(root, "networkplus_codex_schema.sql"),
  sections: path.join(root, "networkplus_codex_sections.csv"),
  practiceTests: path.join(root, "networkplus_codex_practice_tests.csv"),
  domains: path.join(root, "networkplus_codex_domain_weights.csv"),
  context: path.join(root, "networkplus_codex_context.json"),
  planConfig: path.join(root, "networkplus_codex_plan_config.json"),
  planDays: path.join(root, "networkplus_codex_day_by_day_study_plan.csv"),
  planTasks: path.join(root, "networkplus_codex_study_plan_tasks.csv"),
  buildBrief: path.join(root, "networkplus_codex_build_brief.md")
};
