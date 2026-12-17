"use client";

import { useLocale, useT } from "@/components/locale";
import { useState } from "react";
import { ArrowRight, RotateCcw, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getJournalTags, tagHref, tagSlug, type JournalEntry } from "@/lib/content/journal-shared";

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
      <p className="journal-meta"><Link href={`/journal/category/${entry.category}/`}>{entry.categoryLabels[locale]}</Link>
        <time dateTime={entry.date}>{entry.date}</time>
        {entry.updatedAt && entry.updatedAt !== entry.date && <span>{t("수정")} <time dateTime={entry.updatedAt}>{entry.updatedAt}</time></span>}
        <span>{locale === "ko" ? `약 ${article.minutes}분` : `${article.minutes} min read`}</span>
        {entry.pinned && <span className="journal-pinned">{t("상단 고정")}</span>}{article.lang !== locale && <span>{t("원문 언어")} · {t(article.lang === "ko" ? "한국어" : "영어")}</span>}</p>
      <Link className="journal-note-content" href={`/journal/${entry.slug}/`} lang={article.lang}>
        <h2>{article.title}</h2>
        <p>{article.description}</p>
        <ArrowRight size={19} aria-hidden="true" />
      </Link>
      {entry.tags.length > 0 && <ul className="journal-tags">{entry.tags.map(tag => <li key={tag}><Link href={tagHref(tag)}>#{tag}</Link></li>)}</ul>}
    </div>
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
  const categoryOptions = [...new Map(entries.map(entry => [entry.category, entry.categoryLabels[locale]])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1], locale));
  const terms = query.trim().normalize("NFKC").toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const results = entries.filter(entry => {
    if (category && entry.category !== category) return false;
    if (tag && !entry.tags.some(label => tagSlug(label) === tag)) return false;
    const text = [entry.searchText, entry.title, entry.description, entry.translation?.title,
      entry.translation?.description, entry.categoryLabels.ko, entry.categoryLabels.en, ...entry.tags]
      .join(" ").normalize("NFKC").toLocaleLowerCase();
    return terms.every(term => text.includes(term));
  });
  if (sort === "old") results.reverse();
  else results.sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const filtered = Boolean(query || category || tag || sort !== "new");
  return <>
    <div className="journal-filters" id="journal-search" role="search" aria-label={t("개발일지 검색")}>
      <label className="journal-filter-search"><span>{t("글 검색")}</span><span><Search size={16} aria-hidden="true" />
        <input type="search" value={query} placeholder={t("제목, 요약 또는 본문")} onChange={event => setQuery(event.target.value)} /></span></label>
      <label>{t("태그")} <select value={tag} onChange={event => setTag(event.target.value)}>
        <option value="">{t("전체")}</option>
        {getJournalTags(entries).map(item => <option key={item.slug} value={item.slug}>{item.label}</option>)}
      </select></label>
      <label>{t("정렬")} <select value={sort} onChange={event => setSort(event.target.value)}>
        <option value="new">{t("최신순")}</option><option value="old">{t("오래된 순")}</option>
      </select></label>
      <div className="journal-category-chips" role="group" aria-label={t("카테고리")}>
        {[["", t("전체")], ...categoryOptions].map(([key, label]) =>
          <button type="button" key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{label}</button>)}
      </div>
    </div>
    <div className="journal-results">
      <p className="journal-total" role="status">
        {t("전체 게시글")} {entries.length}{filtered && <> · {t("검색 결과")} {results.length}</>}
      </p>
      <button type="button" className="button button-outline" aria-disabled={!filtered} onClick={() => {
        if (!filtered) return;
        setQuery(""); setCategory(""); setTag(""); setSort("new");
      }}><RotateCcw size={15} aria-hidden="true" />{t("필터 초기화")}</button>
    </div>
    {results.length ? <div className="journal-list">{results.map(entry => <JournalCard key={entry.slug} entry={entry} />)}</div> :
      <p className="journal-empty">{t("조건에 맞는 기록이 없습니다.")}</p>}
  </>;
}
