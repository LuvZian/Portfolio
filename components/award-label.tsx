"use client";

import { Trophy } from "lucide-react";
import { Text, useLocale } from "@/components/locale";
import type { Award } from "@/content/experience";

export function AwardLabel({ award, icon = false }: { award: Award; icon?: boolean }) {
  return <span className="award-label">
    {icon && <Trophy size={15} aria-hidden="true" />}
    <span><Text value={award.title} /></span>
    <span className="award-badge"><Text value={award.distinction} /></span>
  </span>;
}

export function AwardYear({ year }: { year: number }) {
  const locale = useLocale();
  return <time className="background-date" dateTime={String(year)}>{locale === "ko" ? `${year}년` : year}</time>;
}
