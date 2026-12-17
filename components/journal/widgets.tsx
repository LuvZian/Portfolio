"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useT } from "@/components/locale";
import { Check, Copy, Download, Link2, Maximize, Minus, Plus, X } from "lucide-react";

export function CopyableCode({ children, language }: { children: ReactNode; language?: string }) {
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
    <div className="journal-code-bar">
      <span>{language || t("코드")}</span>
      <span role="status">{status && t(status)}</span>
      <button type="button" className="icon-button" aria-label={t("코드 복사")} onClick={copy}>
        {status === "복사됨" ? <Check size={16} /> : <Copy size={16} />}
      </button>
    </div>
    <pre ref={pre} tabIndex={0}>{children}</pre>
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

type Diagram = { url: string; width: number; height: number };
type DiagramResult = { diagram?: Diagram; error?: boolean };
let renderQueue: Promise<unknown> = Promise.resolve();

async function renderMermaid(id: string, source: string, darkMode: boolean) {
  const { default: mermaid } = await import("mermaid");
  const tokens = getComputedStyle(document.documentElement);
  const token = (name: string) => tokens.getPropertyValue(name).trim();
  const background = token("--surface");
  const node = token("--surface-elevated");
  const alternate = token("--tint-surface");
  const line = token("--rule");
  const text = token("--text");

  mermaid.initialize({
    startOnLoad: false, securityLevel: "strict", theme: "base", look: "classic",
    suppressErrorRendering: true, htmlLabels: false,
    themeVariables: {
      darkMode, background, fontSize: "17px", fontFamily: "system-ui, sans-serif",
      primaryColor: node, primaryTextColor: text, primaryBorderColor: line,
      secondaryColor: alternate, secondaryTextColor: text, secondaryBorderColor: line,
      tertiaryColor: background, tertiaryTextColor: text, tertiaryBorderColor: line,
      lineColor: line, textColor: text, edgeLabelBackground: background,
      actorBkg: node, actorTextColor: text, actorBorder: line, actorLineColor: line,
      signalColor: line, signalTextColor: text, labelBoxBkgColor: alternate,
      labelTextColor: text, loopTextColor: text, noteBkgColor: alternate, noteTextColor: text,
      noteBorderColor: line, mainBkg: node, nodeBkg: node, nodeBorder: line,
      attributeBackgroundColorEven: alternate, attributeBackgroundColorOdd: node,
    },
  });

  // A fence can define the diagram, while the site owns its appearance and security settings.
  const definition = source.replace(/^\s*---\s*\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "")
    .replace(/%%\{[\s\S]*?\}%%/g, "");
  const { svg } = await mermaid.render(id, definition);
  const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
  const [, , width, height] = (root.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
  if (root.localName !== "svg" || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error("Invalid SVG");
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  (root as unknown as SVGSVGElement).style.backgroundColor = background;
  return {
    url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(root))}`,
    width: Math.ceil(width), height: Math.ceil(height),
  };
}

export function JournalMermaid({ source }: { source: string }) {
  const t = useT();
  const { resolvedTheme } = useTheme();
  const id = useId().replaceAll(/[^a-zA-Z0-9-]/g, "");
  const dialog = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState<DiagramResult>({});
  const [previewZoom, setPreviewZoom] = useState(1);
  const [dialogZoom, setDialogZoom] = useState(1);
  const [copyStatus, setCopyStatus] = useState("");
  const { diagram, error } = result;

  useEffect(() => {
    if (resolvedTheme !== "dark" && resolvedTheme !== "light") return;
    let active = true;
    const run = renderQueue.then(async () => {
      if (!active) return;
      try {
        const diagram = await renderMermaid(`journal-${id}-${resolvedTheme}`, source, resolvedTheme === "dark");
        if (active) setResult({ diagram });
      } catch {
        if (active) setResult({ error: true });
      }
    });
    renderQueue = run;
    return () => { active = false; };
  }, [id, source, resolvedTheme]);

  function zoomControls(zoom: number, setZoom: (value: number) => void) {
    return <>
      <button type="button" className="icon-button" disabled={zoom <= 1} onClick={() => setZoom(zoom - .25)} aria-label={t("축소")}><Minus size={16} /></button>
      <button type="button" className="zoom-reset" onClick={() => setZoom(1)} aria-label={`${zoom * 100}% · ${t("배율 초기화")}`}>{zoom * 100}%</button>
      <button type="button" className="icon-button" disabled={zoom >= 3} onClick={() => setZoom(zoom + .25)} aria-label={t("확대")}><Plus size={16} /></button>
    </>;
  }

  function diagramImage(zoom: number, expanded = false) {
    if (!diagram) return null;
    const minWidth = Math.min(diagram.width, expanded ? 650 : 520);
    return <div className="journal-diagram-viewport" role="region" aria-label={t("Mermaid 다이어그램")} tabIndex={0}>
      <Image unoptimized src={diagram.url} alt={t("Mermaid 다이어그램")} width={diagram.width} height={diagram.height}
        style={{ width: `min(${zoom * diagram.width}px, max(${zoom * 100}%, ${zoom * minWidth}px))` }} />
    </div>;
  }

  return <figure className="journal-diagram">
    <div className="journal-diagram-bar">
      <span className="journal-diagram-name">Mermaid</span>
      <div className="journal-diagram-actions">
        {diagram && <>
          {zoomControls(previewZoom, setPreviewZoom)}
          <button type="button" className="icon-button" aria-label={t("전체 화면 보기")} title={t("전체 화면 보기")} onClick={() => {
            setDialogZoom(1);
            dialog.current?.showModal();
          }}><Maximize size={16} /></button>
          <a className="icon-button" href={diagram.url} download={`diagram-${id}.svg`} aria-label={t("SVG 다운로드")} title={t("SVG 다운로드")}><Download size={16} /></a>
        </>}
        <button type="button" className="icon-button" aria-label={t("Mermaid 원본 복사")} title={t("Mermaid 원본 복사")} onClick={async () => {
          try { await navigator.clipboard.writeText(source); setCopyStatus("복사됨"); }
          catch { setCopyStatus("복사할 수 없습니다."); }
        }}>{copyStatus === "복사됨" ? <Check size={16} /> : <Copy size={16} />}</button>
      </div>
      <span role="status">{copyStatus && t(copyStatus)}</span>
    </div>
    {diagram ? diagramImage(previewZoom) : <pre tabIndex={0}>{source}</pre>}
    {error && <figcaption>{t("다이어그램을 표시하지 못해 원본을 표시합니다.")}</figcaption>}
    <dialog ref={dialog} className="dialog-shell journal-diagram-dialog" aria-label={t("Mermaid 다이어그램")}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="dialog-content">
        <div className="viewer-bar">
          <p>Mermaid</p>
          <div className="viewer-controls">
            {zoomControls(dialogZoom, setDialogZoom)}
            <button type="button" className="icon-button" aria-label={t("뷰어 닫기")} onClick={() => dialog.current?.close()}><X size={18} /></button>
          </div>
        </div>
        {diagramImage(dialogZoom, true)}
      </div>
    </dialog>
  </figure>;
}
