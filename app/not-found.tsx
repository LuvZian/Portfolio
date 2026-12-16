import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return <main id="main" className="shell subpage not-found">
    <p className="eyebrow ornament">404</p>
    <h1 className="display-title">Page not found</h1>
    <p>요청하신 기록을 찾을 수 없습니다.</p>
    <Link href="/" className="button button-primary"><ArrowLeft size={16} aria-hidden="true" /> 홈으로</Link>
  </main>;
}
