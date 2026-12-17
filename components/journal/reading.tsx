"use client";

import Link from "next/link";
import { JournalToc, type JournalHeading } from "@/components/journal/toc";
import { LocaleMetadata, useLocale, useT } from "@/components/locale";
import type { CategoryLabels, JournalLanguage } from "@/lib/content/journal-shared";
import type { ReactNode } from "react";

export type Reading = JournalLanguage & { headings: JournalHeading[]; rendered: ReactNode };

export function JournalReading({ original, translation, date, updatedAt, author, category, afterMeta }: {
  original: Reading; translation?: Reading; date: string; updatedAt?: string; author?: string; category: { slug: string; labels: CategoryLabels }; afterMeta?: ReactNode;
}) {
  const locale = useLocale();
  const t = useT();
  const article = translation?.lang === locale ? translation : original;
  return <>
    <LocaleMetadata title={`${article.title} | ${t("개발일지")}`} description={article.description} verbatim />
    <header className="journal-header">
      <Link className="eyebrow" href={`/journal/category/${category.slug}/`}>{category.labels[locale]}</Link>
      <h1 className="display-title" lang={article.lang}>{article.title}</h1>
      <p lang={article.lang}>{article.description}</p>
      <p className="journal-meta">{author && <span>{author}</span>}<time dateTime={date}>{date}</time>
        {updatedAt && updatedAt !== date && <span>{t("수정")} <time dateTime={updatedAt}>{updatedAt}</time></span>}
        <span>{locale === "ko" ? `약 ${article.minutes}분` : `About ${article.minutes} min read`}</span>
        {article.lang !== locale && <span>{t("원문 언어")} · {t(article.lang === "ko" ? "한국어" : "영어")}</span>}
      </p>
      {afterMeta}
    </header>
    <div className={`journal-layout${article.headings.length ? "" : " journal-no-toc"}`}>
      {article.headings.length > 0 && <JournalToc key={article.lang} headings={article.headings} />}
      <article className="journal-prose" lang={article.lang}>{article.rendered}</article>
    </div>
  </>;
}
