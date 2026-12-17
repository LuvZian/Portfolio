import { ActionLink } from "@/components/ui-links";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Labelled, Text } from "@/components/locale";
import { JournalReading } from "@/components/journal/reading";
import { CopyArticleLink } from "@/components/journal/widgets";
import { JournalTitle } from "@/components/journal/list";
import { compileJournal } from "@/components/journal/article-content";
import { projects } from "@/content/projects";
import { journalArticles, journalEntries, paramValues } from "@/lib/content/journal";
import { categories, tagHref } from "@/lib/content/journal-shared";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return paramValues("slug", journalArticles().map(item => item.slug));
}

async function findArticle({ params }: Props) {
  const { slug } = await params;
  const articles = journalEntries();
  const index = articles.findIndex(item => item.slug === slug);
  const article = journalArticles().find(item => item.slug === slug);
  if (!article) notFound();
  return { articles, index, article };
}

export async function generateMetadata(props: Props) {
  const { article } = await findArticle(props);
  return pageMetadata(`${article.title} | 개발일지`, article.description, `/journal/${article.slug}/`, article.coverImage);
}

export default async function Page(props: Props) {
  const { articles, index, article } = await findArticle(props);
  const [original, translation] = await Promise.all([compileJournal(article), article.translation && compileJournal(article.translation)]);
  const relatedNotes = articles.filter(other => other.slug !== article.slug && (other.category === article.category ||
    other.tags.some(tag => article.tags.includes(tag)))).slice(0, 3);
  const relatedProjects = projects.filter(project => article.relatedProjects.includes(project.slug));
  return <main id="main" className="shell subpage journal-page">
    <ActionLink className="back-link" href="/journal/" arrow="left"><Text value="개발일지" /></ActionLink>
    <JournalReading original={{ ...original, lang: article.lang, title: article.title, description: article.description, minutes: article.minutes }}
      translation={translation && article.translation && { ...translation, lang: article.translation.lang, title: article.translation.title, description: article.translation.description, minutes: article.translation.minutes }}
      date={article.date} updatedAt={article.updatedAt} author={article.author}
      afterMeta={<>
        <CopyArticleLink />
        {article.tags.length > 0 && <ul className="journal-tags">{article.tags.map(tag => <li key={tag}><Link href={tagHref(tag)}>#{tag}</Link></li>)}</ul>}
        {article.coverImage && <Image className="journal-header-cover" src={article.coverImage} alt="" width={1000} height={560} />}
      </>}>
      <Link className="eyebrow" href={`/journal/category/${article.category}/`}><Text value={categories[article.category]} /></Link>
    </JournalReading>
    {relatedNotes.length > 0 && <section className="case-block"><h2><Text value="관련 글" /></h2><ul className="evidence">
      {relatedNotes.map(note => <li key={note.slug}><ActionLink href={`/journal/${note.slug}/`} arrow="right"><JournalTitle entry={note} /></ActionLink></li>)}
    </ul></section>}
    {relatedProjects.length > 0 && <section className="case-block"><h2><Text value="관련 프로젝트" /></h2><ul className="evidence">
      {relatedProjects.map(project => <li key={project.slug}><ActionLink href={`/projects/${project.slug}/`} arrow="right">{project.name}</ActionLink></li>)}
    </ul></section>}
    <Labelled as="nav" className="project-pagination" label="다른 글 탐색">
      {articles[index + 1] && <ActionLink href={`/journal/${articles[index + 1].slug}/`} arrow="left"><Text value="이전" /> · <JournalTitle entry={articles[index + 1]} /></ActionLink>}
      <ActionLink href="#top" arrow="up"><Text value="맨 위로 이동" /></ActionLink>
      {articles[index - 1] && <ActionLink href={`/journal/${articles[index - 1].slug}/`} arrow="right"><Text value="다음" /> · <JournalTitle entry={articles[index - 1]} /></ActionLink>}
    </Labelled>
  </main>;
}
