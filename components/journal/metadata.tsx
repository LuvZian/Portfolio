"use client";

import { Clock } from "lucide-react";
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
  return <span className="journal-read-time">
    <Clock size={14} aria-hidden="true" />
    <span>
      {locale === "ko" ? "예상 읽기 시간" : "Estimated reading time:"}{" "}
      <span className="journal-read-duration">{locale === "ko" ? `${minutes}분` : `${minutes} min`}</span>
    </span>
  </span>;
}
