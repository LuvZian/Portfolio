import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { notFound } from "next/navigation";
import { CaseNav } from "@/components/case-nav";
import { compileJournal } from "@/components/journal/article-content";
import { projects } from "@/content/projects";
import { journalArticles, paramValues } from "@/lib/content/journal";
import { categories, tagHref } from "@/lib/content/journal-shared";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return paramValues("slug", journalArticles().map(item => item.slug));
}

async function findArticle({ params }: Props) {
  const { slug } = await params;
  const articles = journalArticles();
  const index = articles.findIndex(item => item.slug === slug);
  const article = articles[index];
  if (!article) notFound();
  return { articles, index, article };
}

export async function generateMetadata(props: Props) {
  const { article } = await findArticle(props);
  return pageMetadata(`${article.title} | Dev Journal`, article.description, `/journal/${article.slug}/`, article.coverImage);
}

export default async function Page(props: Props) {
  const { articles, index, article } = await findArticle(props);
  const { headings, rendered } = await compileJournal(article);
  const relatedNotes = articles.filter(other => other.slug !== article.slug && (other.category === article.category ||
    other.tags.some(tag => article.tags.includes(tag)))).slice(0, 3);
  const relatedProjects = projects.filter(project => article.relatedProjects.includes(project.slug));
  return <main id="main" className="shell subpage journal-page">
    <Link className="text-link back-link" href="/journal/"><ArrowLeft size={16} /> Dev Journal</Link>
    <header className="journal-header">
      <Link className="eyebrow" href={`/journal/category/${article.category}/`}>{categories[article.category]}</Link>
      <h1 className="display-title">{article.title}</h1>
      <p>{article.description}</p>
      <p className="journal-meta"><time dateTime={article.date}>{article.date}</time>
        {article.updatedAt && <>수정 <time dateTime={article.updatedAt}>{article.updatedAt}</time></>}
        <span>약 {article.minutes}분</span></p>
      {article.tags.length > 0 && <ul className="journal-tags">{article.tags.map(tag => <li key={tag}><Link href={tagHref(tag)}>#{tag}</Link></li>)}</ul>}
      {article.coverImage && <Image className="journal-header-cover" src={article.coverImage} alt="" width={1000} height={560} />}
    </header>
    <div className={`case-layout journal-layout${headings.length ? "" : " journal-no-toc"}`}>
      {headings.length > 0 && <CaseNav sections={headings} label="게시글 목차" />}
      <article className="journal-prose">{rendered}</article>
    </div>
    {relatedNotes.length > 0 && <section className="case-block"><h2>관련 글</h2><ul className="evidence">
      {relatedNotes.map(note => <li key={note.slug}><Link className="text-link" href={`/journal/${note.slug}/`}>{note.title}</Link></li>)}
    </ul></section>}
    {relatedProjects.length > 0 && <section className="case-block"><h2>관련 프로젝트</h2><ul className="evidence">
      {relatedProjects.map(project => <li key={project.slug}><Link className="text-link" href={`/projects/${project.slug}/`}>{project.name}</Link></li>)}
    </ul></section>}
    <nav className="project-pagination" aria-label="다른 글 탐색">
      {articles[index + 1] && <Link href={`/journal/${articles[index + 1].slug}/`}><ArrowLeft size={16} /> 이전 · {articles[index + 1].title}</Link>}
      <a href="#top">맨 위로 <ArrowUp size={16} /></a>
      {articles[index - 1] && <Link href={`/journal/${articles[index - 1].slug}/`}>다음 · {articles[index - 1].title} <ArrowRight size={16} /></Link>}
    </nav>
  </main>;
}
