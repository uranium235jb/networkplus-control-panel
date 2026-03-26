import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toTitleStatus(status: string) {
  switch (status) {
    case "not_started":
      return "Not Started";
    case "in_progress":
      return "In Progress";
    case "done":
      return "Done";
    case "skipped":
      return "Needs Review";
    default:
      return status;
  }
}

export function toTaskStatus(status: string) {
  switch (status) {
    case "Not Started":
      return "not_started";
    case "In Progress":
      return "in_progress";
    case "Done":
      return "done";
    case "Needs Review":
      return "skipped";
    default:
      return status;
  }
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}
