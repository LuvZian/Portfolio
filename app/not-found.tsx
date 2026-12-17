import { LocaleMetadata, Text } from "@/components/locale";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return <main id="main" className="shell subpage not-found">
    <LocaleMetadata title="페이지를 찾을 수 없습니다 | ZIAN" description="요청하신 기록을 찾을 수 없습니다." />
    <p className="eyebrow ornament">404</p>
    <h1 className="display-title"><Text value="페이지를 찾을 수 없습니다" /></h1>
    <p><Text value="요청하신 기록을 찾을 수 없습니다." /></p>
    <Link href="/" className="button button-primary"><ArrowLeft size={16} aria-hidden="true" /> <Text value="홈으로" /></Link>
  </main>;
}
