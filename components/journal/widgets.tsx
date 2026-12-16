"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

export function CopyableCode({ children }: { children: ReactNode }) {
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
    <button type="button" className="icon-button" aria-label="코드 복사" onClick={copy}>
      {status === "복사됨" ? <Check size={16} /> : <Copy size={16} />}
    </button>
    <span className="sr-only" role="status">{status}</span>
    <pre ref={pre}>{children}</pre>
  </div>;
}

export function JournalMermaid({ source }: { source: string }) {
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
    {svg ? <div role="img" aria-label="Mermaid 다이어그램" dangerouslySetInnerHTML={{ __html: svg }} /> : <pre>{source}</pre>}
    {error && <figcaption>다이어그램을 표시하지 못해 원본을 표시합니다.</figcaption>}
  </figure>;
}
