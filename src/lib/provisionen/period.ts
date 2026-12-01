import type { ProvisionFilter, TrendGranularity } from "@/types/provision";

export const PERIOD_PRESETS = ["lastMonth", "lastYear", "thisMonth", "thisYear", "custom"] as const;

export type PeriodPreset = (typeof PERIOD_PRESETS)[number];

export const DEFAULT_PERIOD_PRESET: PeriodPreset = "lastMonth";

/** Auswahl des Benutzers; from/to (YYYY-MM-DD) gelten nur für den freien Zeitraum. */
export type PeriodSelection = {
  preset: PeriodPreset;
  from?: string;
  to?: string;
};

type DateRange = Pick<ProvisionFilter, "from" | "to">;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isPeriodPreset(value: string | undefined): value is PeriodPreset {
  return (PERIOD_PRESETS as readonly string[]).includes(value ?? "");
}

export function isValidIsoDate(value: string | undefined): value is string {
  const match = value ? ISO_DATE_PATTERN.exec(value) : null;
  if (!match) return false;

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function wholeMonth(year: number, month: number): DateRange {
  const lastDay = new Date(year, month, 0).getDate();
  return { from: toIsoDate(year, month, 1), to: toIsoDate(year, month, lastDay) };
}

export function resolvePeriod(selection: PeriodSelection, now: Date = new Date()): DateRange {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  switch (selection.preset) {
    case "thisMonth":
      return wholeMonth(year, month);
    case "lastMonth": {
      const previousMonth = new Date(year, month - 2, 1);
      return wholeMonth(previousMonth.getFullYear(), previousMonth.getMonth() + 1);
    }
    case "thisYear":
      return { from: toIsoDate(year, 1, 1), to: toIsoDate(year, 12, 31) };
    case "lastYear":
      return { from: toIsoDate(year - 1, 1, 1), to: toIsoDate(year - 1, 12, 31) };
    case "custom":
      return {
        from: isValidIsoDate(selection.from) ? selection.from : undefined,
        to: isValidIsoDate(selection.to) ? selection.to : undefined,
      };
  }
}

export function isInvalidRange({ from, to }: DateRange): boolean {
  return from !== undefined && to !== undefined && from > to;
}

/** Tageswerte, wenn der Zeitraum innerhalb eines Monats liegt, sonst Monatswerte. */
export function getTrendGranularity({ from, to }: DateRange): TrendGranularity {
  const isSingleMonth = from !== undefined && to !== undefined && from.slice(0, 7) === to.slice(0, 7);
  return isSingleMonth ? "day" : "month";
}
