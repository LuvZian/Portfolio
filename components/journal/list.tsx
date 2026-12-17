"use client";

import { useLocale, useT } from "@/components/locale";
import { translate } from "@/lib/i18n/messages";
import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { categories, getJournalTags, tagHref, tagSlug, type JournalEntry } from "@/lib/content/journal-shared";

export function JournalTitle({ entry }: { entry: JournalEntry }) {
  const locale = useLocale();
  const article = entry.translation?.lang === locale ? entry.translation : entry;
  return <span lang={article.lang}>{article.title}</span>;
}

export function JournalCard({ entry }: { entry: JournalEntry }) {
  const locale = useLocale();
  const t = useT();
  const article = entry.translation?.lang === locale ? entry.translation : entry;
  return <article className="journal-note">
    {entry.coverImage && <Link href={`/journal/${entry.slug}/`} tabIndex={-1} aria-hidden="true" className="journal-cover">
      <Image src={entry.coverImage} alt="" width={480} height={270} />
    </Link>}
    <div>
      <p className="journal-meta"><Link href={`/journal/category/${entry.category}/`}>{t(categories[entry.category])}</Link>
        <time dateTime={entry.date}>{entry.date}</time>
        {entry.updatedAt && <span>{t("수정")} <time dateTime={entry.updatedAt}>{entry.updatedAt}</time></span>}
        <span>{locale === "ko" ? `약 ${article.minutes}분` : `${article.minutes} min read`}</span>
        {entry.pinned && <span className="journal-pinned">{t("상단 고정")}</span>}{article.lang !== locale && <span>{t("원문 언어")} · {t(article.lang === "ko" ? "한국어" : "영어")}</span>}</p>
      <h2><Link href={`/journal/${entry.slug}/`}><span lang={article.lang}>{article.title}</span></Link></h2>
      <p lang={article.lang}>{article.description}</p>
      {entry.tags.length > 0 && <ul className="journal-tags">{entry.tags.map(tag => <li key={tag}><Link href={tagHref(tag)}>#{tag}</Link></li>)}</ul>}
    </div>
    <Link className="journal-read text-link" href={`/journal/${entry.slug}/`} aria-label={`${t("읽기")} · ${article.title}`}><ArrowRight size={19} /></Link>
  </article>;
}

export function JournalFilters({ entries, initialCategory = "", initialTag = "" }: {
  entries: (JournalEntry & { searchText: string })[]; initialCategory?: string; initialTag?: string;
}) {
  const t = useT();
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [tag, setTag] = useState(initialTag);
  const [sort, setSort] = useState("new");
  const terms = query.trim().normalize("NFKC").toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const results = entries.filter(entry => {
    if (category && entry.category !== category) return false;
    if (tag && !entry.tags.some(label => tagSlug(label) === tag)) return false;
    const label = categories[entry.category];
    const text = [entry.searchText, entry.title, entry.description, entry.translation?.title,
      entry.translation?.description, translate("ko", label), translate("en", label), ...entry.tags]
      .join(" ").normalize("NFKC").toLocaleLowerCase();
    return terms.every(term => text.includes(term));
  });
  if (sort === "old") results.reverse();
  else results.sort((a, b) => Number(b.pinned) - Number(a.pinned));
  return <>
    <div className="journal-filters" id="journal-search" role="search" aria-label={t("개발일지 검색")}>
      <label className="journal-filter-search"><span>{t("글 검색")}</span><span><Search size={16} aria-hidden="true" />
        <input type="search" value={query} placeholder={t("제목, 요약 또는 본문")} onChange={event => setQuery(event.target.value)} /></span></label>
      <label>{t("카테고리")} <select value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">{t("전체")}</option>
        {Object.entries(categories).filter(([key]) => entries.some(entry => entry.category === key))
          .map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
      </select></label>
      <label>{t("태그")} <select value={tag} onChange={event => setTag(event.target.value)}>
        <option value="">{t("전체")}</option>
        {getJournalTags(entries).map(item => <option key={item.slug} value={item.slug}>{item.label}</option>)}
      </select></label>
      <label>{t("정렬")} <select value={sort} onChange={event => setSort(event.target.value)}>
        <option value="new">{t("최신순")}</option><option value="old">{t("오래된 순")}</option>
      </select></label>
    </div>
    <p className="journal-total" role="status">{locale === "ko" ? `${results.length}개 기록` : `${results.length} ${results.length === 1 ? "post" : "posts"}`}</p>
    {results.length ? <div className="journal-list">{results.map(entry => <JournalCard key={entry.slug} entry={entry} />)}</div> :
      <p className="journal-empty">{t("조건에 맞는 기록이 없습니다.")}</p>}
  </>;
}
