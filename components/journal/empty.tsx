import { Text } from "@/components/locale";
import { JournalArtwork } from "@/components/workspace-art";

export function JournalEmpty({ id }: { id?: string }) {
  return <div className="journal-empty journal-empty-illustrated" id={id}>
    <p><Text value="아직 공개된 글이 없습니다." /></p>
    <JournalArtwork />
  </div>;
}
