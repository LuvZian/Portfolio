import type { Locale } from "@/lib/i18n/messages";

const englishDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const englishMonth = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatPublicDate(date: string, locale: Locale) {
  return locale === "ko" ? date.replaceAll("-", ".") : (date.length === 7 ? englishMonth : englishDate).format(new Date(date));
}

export function formatProjectPeriod({ start, end }: { start: string; end?: string }, locale: Locale) {
  const from = formatPublicDate(start, locale);
  if (!end) return locale === "ko" ? `${from} ~ (진행 중)` : `${from} – present`;
  if (locale === "en" && start.length === end.length) {
    return (start.length === 7 ? englishMonth : englishDate).formatRange(new Date(start), new Date(end));
  }
  return `${from}–${formatPublicDate(end, locale)}`;
}
