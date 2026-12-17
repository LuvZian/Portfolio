import { notFound } from "next/navigation";
import { JournalIndex } from "@/components/journal/index-page";
import { journalEntries, paramValues } from "@/lib/content/journal";
import { categories } from "@/lib/content/journal-shared";
import { translate } from "@/lib/i18n/messages";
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
  return entry.category;
}

export async function generateMetadata(props: Props) {
  const category = await getCategory(props);
  return pageMetadata(`${translate("ko", categories[category])} | 개발 기록`, "Dev Journal 카테고리", `/journal/category/${category}/`);
}

export default async function Page(props: Props) {
  const category = await getCategory(props);
  return <JournalIndex title={categories[category]} category={category} />;
}
