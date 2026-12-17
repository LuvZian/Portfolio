"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useT } from "@/components/locale";
import { Check, Copy, Link2 } from "lucide-react";

export function CopyableCode({ children }: { children: ReactNode }) {
  const t = useT();
  const pre = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(pre.current?.textContent?.trimEnd() ?? "");
      setStatus("복사됨");
    } catch {
      setStatus("복사할 수 없습니다.");
    }
  }
  return <div className="journal-code">
    <button type="button" className="icon-button" aria-label={t("코드 복사")} onClick={copy}>
      {status === "복사됨" ? <Check size={16} /> : <Copy size={16} />}
    </button>
    <span className="sr-only" role="status">{status && t(status)}</span>
    <pre ref={pre}>{children}</pre>
  </div>;
}

export function CopyArticleLink() {
  const t = useT();
  const [status, setStatus] = useState("");
  return <div className="journal-share">
    <button type="button" className="button button-outline" onClick={async () => {
      try {
        await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
        setStatus("글 링크를 복사했습니다.");
      } catch {
        setStatus("링크를 복사하지 못했습니다.");
      }
    }}>
      <Link2 size={16} aria-hidden="true" />{t(status === "글 링크를 복사했습니다." ? "복사됨" : "글 링크 복사")}
    </button>
    <span className="sr-only" role="status">{status && t(status)}</span>
  </div>;
}

export function JournalMermaid({ source }: { source: string }) {
  const t = useT();
  const id = useId().replaceAll(/[^a-zA-Z0-9-]/g, "");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function render() {
      try {
        const { default: mermaid } = await import("mermaid");
        if (!active) return;
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", look: "classic",
          theme: "neutral", suppressErrorRendering: true });
        const result = await mermaid.render(`journal-${id}`, source);
        if (active) setSvg(result.svg);
      } catch {
        if (active) setError(true);
      }
    }
    void render();
    return () => { active = false; };
  }, [id, source]);

  return <figure className="journal-diagram">
    {svg ? <div role="img" aria-label={t("Mermaid 다이어그램")} dangerouslySetInnerHTML={{ __html: svg }} /> : <pre>{source}</pre>}
    {error && <figcaption>{t("다이어그램을 표시하지 못해 원본을 표시합니다.")}</figcaption>}
  </figure>;
}
