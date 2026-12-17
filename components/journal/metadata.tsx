"use client";

import { useLocale, useT } from "@/components/locale";
import { formatPublicDate } from "@/lib/i18n/public-date";

export function JournalDates({ date, updatedAt }: { date: string; updatedAt?: string }) {
  const locale = useLocale();
  const t = useT();
  return <>
    <time dateTime={date}>{formatPublicDate(date, locale)}</time>
    {updatedAt && updatedAt !== date && <span>{t("수정")} <time dateTime={updatedAt}>{formatPublicDate(updatedAt, locale)}</time></span>}
  </>;
}

export function JournalReadTime({ minutes }: { minutes: number }) {
  const locale = useLocale();
  return <span className="journal-read-time">{locale === "ko" ? `${minutes}분 읽기` : `${minutes} min read`}</span>;
}
