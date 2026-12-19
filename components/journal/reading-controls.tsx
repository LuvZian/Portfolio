"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import { useT } from "@/components/locale";

export function JournalFragmentLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  return <a {...props} href={href} onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    let id: string;
    try { id = decodeURIComponent(href.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    const question = target?.closest("details.journal-question");
    if (question instanceof HTMLDetailsElement) question.open = true;
    target?.focus({ preventScroll: true });
  }} />;
}

export function JournalQuestionControls() {
  const t = useT();
  const controls = useRef<HTMLDivElement>(null);

  function setAnswers(open: boolean) {
    // The Markdown renderer places the controls inside each group of questions.
    for (let node = controls.current?.nextElementSibling; node && node.tagName !== "H2"; node = node.nextElementSibling) {
      if (node instanceof HTMLDetailsElement && node.classList.contains("journal-question")) node.open = open;
    }
  }

  return <div className="journal-question-controls" ref={controls}>
    <button type="button" className="button button-outline" onClick={() => setAnswers(true)}>{t("답변 모두 펼치기")}</button>
    <button type="button" className="button button-outline" onClick={() => setAnswers(false)}>{t("답변 모두 접기")}</button>
  </div>;
}

export function JournalScrollArea({ kind, children, codeRef }: {
  kind: "table" | "code";
  children: ReactNode;
  codeRef?: RefObject<HTMLPreElement | null>;
}) {
  const t = useT();
  const frame = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const [edges, setEdges] = useState({ start: false, end: false });
  const hasOverflow = edges.start || edges.end;

  useEffect(() => {
    const scroller = frame.current?.firstElementChild;
    if (!(scroller instanceof HTMLElement)) return;
    let active = true;
    function update() {
      if (!active || !(scroller instanceof HTMLElement)) return;
      const start = scroller.scrollLeft > 1;
      const end = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft > 1;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    }
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild);
    scroller.addEventListener("scroll", update, { passive: true });
    void document.fonts.ready.then(update);
    update();
    return () => {
      active = false;
      observer.disconnect();
      scroller.removeEventListener("scroll", update);
    };
  }, [children]);

  return <div ref={frame} className="journal-scroll-area"
    data-scroll-start={edges.start || undefined} data-scroll-end={edges.end || undefined}>
    {kind === "table"
      ? <div className="journal-table" role="region" tabIndex={hasOverflow ? 0 : undefined}
        aria-label={t("표")} aria-describedby={hasOverflow ? hintId : undefined}>{children}</div>
      : <pre ref={codeRef} tabIndex={hasOverflow ? 0 : undefined} aria-label={t("코드")}
        aria-describedby={hasOverflow ? hintId : undefined}>{children}</pre>}
    {hasOverflow && <span id={hintId} className="sr-only">{t("가로로 스크롤하여 전체 내용을 볼 수 있습니다.")}</span>}
  </div>;
}
