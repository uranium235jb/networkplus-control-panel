import { parse } from "csv-parse/sync";

export function parseCsv<T>(input: string): T[] {
  return parse(input, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as T[];
}

export function toNumber(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  return typeof value === "number" ? value : Number(value);
}

export function toNullableNumber(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return typeof value === "number" ? value : Number(value);
}
