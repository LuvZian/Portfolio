"use client";

import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { categories, getJournalTags, tagHref, tagSlug, type JournalEntry } from "@/lib/content/journal-shared";

export function JournalCard({ entry }: { entry: JournalEntry }) {
  return <article className="journal-note">
    {entry.coverImage && <Link href={`/journal/${entry.slug}/`} tabIndex={-1} aria-hidden="true" className="journal-cover">
      <Image src={entry.coverImage} alt="" width={480} height={270} />
    </Link>}
    <div>
      <p className="journal-meta"><Link href={`/journal/category/${entry.category}/`}>{categories[entry.category]}</Link>
        <time dateTime={entry.date}>{entry.date}</time></p>
      <h3><Link href={`/journal/${entry.slug}/`}>{entry.title}</Link></h3>
      <p>{entry.description}</p>
      {entry.tags.length > 0 && <ul className="journal-tags">{entry.tags.map(tag => <li key={tag}><Link href={tagHref(tag)}>#{tag}</Link></li>)}</ul>}
    </div>
    <Link className="journal-read text-link" href={`/journal/${entry.slug}/`} aria-label={`${entry.title} 읽기`}><ArrowRight size={19} /></Link>
  </article>;
}

export function JournalFilters({ entries, initialCategory = "", initialTag = "" }: {
  entries: (JournalEntry & { searchText: string })[]; initialCategory?: string; initialTag?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [tag, setTag] = useState(initialTag);
  const [sort, setSort] = useState("new");
  const terms = query.trim().normalize("NFKC").toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const results = entries.filter(entry => (!category || entry.category === category) &&
    (!tag || entry.tags.some(label => tagSlug(label) === tag)) &&
    terms.every(term => entry.searchText.includes(term) ||
      `${entry.title} ${entry.description}`.normalize("NFKC").toLocaleLowerCase().includes(term)));
  if (sort === "old") results.reverse();
  return <>
    <div className="journal-filters" id="journal-search" role="search" aria-label="Dev Journal 검색">
      <label className="journal-filter-search"><span>글 검색</span><span><Search size={16} aria-hidden="true" />
        <input type="search" value={query} placeholder="제목, 요약 또는 본문" onChange={event => setQuery(event.target.value)} /></span></label>
      <label>카테고리 <select value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">전체</option>
        {Object.entries(categories).filter(([key]) => entries.some(entry => entry.category === key))
          .map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <label>태그 <select value={tag} onChange={event => setTag(event.target.value)}>
        <option value="">전체</option>
        {getJournalTags(entries).map(item => <option key={item.slug} value={item.slug}>{item.label}</option>)}
      </select></label>
      <label>정렬 <select value={sort} onChange={event => setSort(event.target.value)}>
        <option value="new">최신순</option><option value="old">오래된 순</option>
      </select></label>
    </div>
    <p className="journal-total" role="status">{results.length}개 기록</p>
    {results.length ? <div className="journal-list">{results.map(entry => <JournalCard key={entry.slug} entry={entry} />)}</div> :
      <p className="journal-empty">조건에 맞는 기록이 없습니다.</p>}
  </>;
}
