import type { Language } from "@/lib/translations";

const LOCALES: Record<Language, string> = { de: "de-DE", en: "en-US" };

export function getLocale(language: Language): string {
  return LOCALES[language];
}

export function formatNumber(value: number | null, language: Language, fractionDigits = 2): string {
  if (value === null) return "";

  return value.toLocaleString(getLocale(language), {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/** Formatiert YYYY-MM-DD ohne Date-Objekt, damit keine Zeitzone das Datum verschiebt. */
export function formatIsoDate(isoDate: string | null, language: Language): string {
  if (!isoDate) return "";

  const [year, month, day] = isoDate.split("-");
  return language === "de" ? `${day}.${month}.${year}` : `${month}/${day}/${year}`;
}

export function formatTrendLabel(isoDate: string, granularity: "month" | "day", language: Language): string {
  const [year, month, day] = isoDate.split("-");
  if (granularity === "month") return `${month}/${year}`;

  return language === "de" ? `${day}.${month}.` : `${month}/${day}`;
}
