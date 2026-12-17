import { notFound } from "next/navigation";
import { JournalIndex } from "@/components/journal/index-page";
import { journalEntries, paramValues } from "@/lib/content/journal";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ category: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return paramValues("category", [...new Set(journalEntries().map(({ category }) => category))]);
}

async function getCategory({ params }: Props) {
  const { category } = await params;
  const entry = journalEntries().find(item => item.category === category);
  if (!entry) notFound();
  return entry;
}

export async function generateMetadata(props: Props) {
  const { category, categoryLabels } = await getCategory(props);
  return pageMetadata(`${categoryLabels.ko} | 개발일지`, "Journal 카테고리", `/journal/category/${category}/`);
}

export default async function Page(props: Props) {
  const { category, categoryLabels } = await getCategory(props);
  return <JournalIndex labels={categoryLabels} category={category} />;
}
