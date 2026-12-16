import { JournalIndex } from "@/components/journal/index-page";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Dev Journal | ZIAN", "배움과 고민, 시행착오를 기록하는 개발 일지.", "/journal/");

export default function Page() {
  return <JournalIndex />;
}
