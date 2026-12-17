"use client";

import { LocaleMetadata, useLocale, useT } from "@/components/locale";
import type { CategoryLabels } from "@/lib/content/journal-shared";

export function JournalIndexHeading({ labels, description }: { labels: CategoryLabels; description: string }) {
  const locale = useLocale();
  const t = useT();
  return <>
    <LocaleMetadata title={`${labels[locale]} | ${t("개발일지")}`} description={t(description)} verbatim />
    <div className="section-heading">
      <h1>{labels[locale]}</h1>
      <span className="section-heading-line" aria-hidden="true" />
    </div>
  </>;
}
