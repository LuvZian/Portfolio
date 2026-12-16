import { notFound } from "next/navigation";
import { JournalIndex } from "@/components/journal/index-page";
import { journalEntries, paramValues } from "@/lib/content/journal";
import { getJournalTags, tagHref } from "@/lib/content/journal-shared";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ tag: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return paramValues("tag", getJournalTags(journalEntries()).map(item => item.slug));
}

async function getTag({ params }: Props) {
  const { tag } = await params;
  const match = getJournalTags(journalEntries()).find(item => item.slug === tag || encodeURIComponent(item.slug).toLowerCase() === tag.toLowerCase());
  if (!match) notFound();
  return match;
}

export async function generateMetadata(props: Props) {
  const { label } = await getTag(props);
  return pageMetadata(`#${label} | Dev Journal`, "Dev Journal 태그", tagHref(label));
}

export default async function Page(props: Props) {
  const { slug, label } = await getTag(props);
  return <JournalIndex title={`#${label}`} tag={slug} />;
}
