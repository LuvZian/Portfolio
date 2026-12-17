import { JournalIndex } from "@/components/journal/index-page";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("개발일지 | ZIAN", "배움과 고민, 시행착오를 기록하는 개발일지.", "/journal/");

export default function Page() {
  return <JournalIndex />;
}
