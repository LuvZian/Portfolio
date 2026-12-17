"use client";

import { useT } from "@/components/locale";
import { Copy } from "lucide-react";
import { useState } from "react";

export function EmailCopy({ address }: { address: string }) {
  const t = useT();
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return <div className="email-copy">
    <button type="button" className="button button-outline" onClick={copy}>
      <Copy size={16} aria-hidden="true" /> {t("이메일 복사")}
    </button>
    <span className="email-copy-status" role="status">
      {status === "copied" && t("이메일을 복사했습니다.")}
      {status === "manual" && t("아래 주소를 직접 복사해 주세요.")}
    </span>
    {status === "manual" && <input readOnly value={address} aria-label={t("복사할 이메일 주소")}
      onFocus={event => event.currentTarget.select()} />}
  </div>;
}
