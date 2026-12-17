"use client";


import { useT } from "@/components/locale";
import { ArrowLeft, ArrowRight, Maximize, Minus, Plus, X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { ArchiveImage } from "@/content/projects";
import type { Diagram } from "@/lib/diagrams";
import { DiagramArt } from "@/components/diagram";

type ViewerProps = { images: ArchiveImage[]; diagram?: never; featured?: boolean } |
  { diagram: Diagram; images?: never; featured?: never };

export function Viewer({ images, diagram, featured }: ViewerProps) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const hintsId = useId();
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [open, setOpen] = useState(false);
  const current = images?.[index];

  function openAt(next: number, button: HTMLButtonElement) {
    trigger.current = button;
    setIndex(next);
    setZoom(1);
    setOpen(true);
    dialog.current?.showModal();
    close.current?.focus({ preventScroll: true });
  }

  function changeIndex(offset: number) {
    if (!images || images.length < 2) return;
    setIndex((index + offset + images.length) % images.length);
    setZoom(1);
    viewport.current?.scrollTo(0, 0);
  }

  function changeZoom(value: number) {
    setZoom(value);
    if (value === 1) viewport.current?.scrollTo(0, 0);
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || zoom <= 1) return;
    const element = event.currentTarget;
    element.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, left: element.scrollLeft, top: element.scrollTop };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const position = drag.current;
    event.currentTarget.scrollTo(position.left + position.x - event.clientX, position.top + position.y - event.clientY);
  }

  return <>
    {diagram ? <button type="button" className="diagram-preview" onClick={event => openAt(0, event.currentTarget)}>
      <DiagramArt diagram={diagram} id={diagram.title.includes("ERD") ? "erd-preview" : "architecture-preview"} />
      <span><Maximize size={15} aria-hidden="true" /> {t("확대하여 보기")}</span>
    </button> : <div className={featured ? "case-cover" : "gallery"}>
      {images?.map((image, i) => <figure key={image.src}>
        <button type="button" className="gallery-button" onClick={event => openAt(i, event.currentTarget)} aria-label={`${t("확대")} · ${t(image.caption)}`}>
          <Image src={image.src} alt={t(image.alt)} width={image.width} height={image.height} preload={featured}
            sizes={featured ? "100vw" : "(max-width: 600px) 75vw, 32vw"} />
          <span className="image-expand"><Maximize size={16} aria-hidden="true" /></span>
        </button>
        <figcaption>{t(image.caption)}</figcaption>
      </figure>)}
    </div>}
    <dialog ref={dialog} className="viewer dialog-shell" aria-label={diagram ? `${t(diagram.title)} ${t("뷰어")}` : t("서비스 화면 뷰어")}
      onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={event => {
        if (event.key === "+" || event.key === "=") { event.preventDefault(); changeZoom(Math.min(3, zoom + 0.5)); }
        if (event.key === "-") { event.preventDefault(); changeZoom(Math.max(1, zoom - 0.5)); }
        if (event.target !== viewport.current && event.key === "ArrowRight") changeIndex(1);
        if (event.target !== viewport.current && event.key === "ArrowLeft") changeIndex(-1);
      }}>
      <div className="dialog-content">
        <div className="viewer-bar">
          <p>{t(diagram?.title ?? current?.caption ?? "")}</p>
          <div className="viewer-controls">
            {(images?.length ?? 0) > 1 && <>
              <button type="button" className="icon-button" onClick={() => changeIndex(-1)} aria-label={t("이전 이미지")}><ArrowLeft size={17} /></button>
              <button type="button" className="icon-button" onClick={() => changeIndex(1)} aria-label={t("다음 이미지")}><ArrowRight size={17} /></button>
            </>}
            <button type="button" className="icon-button" onClick={() => changeZoom(Math.max(1, zoom - 0.5))} disabled={zoom <= 1} aria-label={t("축소")}><Minus size={17} /></button>
            <button type="button" className="zoom-reset" onClick={() => changeZoom(1)} aria-label={`${zoom * 100}% · ${t("배율 초기화")}`}>{zoom * 100}%</button>
            <button type="button" className="icon-button" onClick={() => changeZoom(Math.min(3, zoom + 0.5))} disabled={zoom >= 3} aria-label={t("확대")}><Plus size={17} /></button>
            <button type="button" ref={close} className="icon-button" onClick={() => dialog.current?.close()} aria-label={t("뷰어 닫기")}><X size={19} /></button>
          </div>
        </div>
        {diagram && <p className="viewer-hint" id={hintsId}>{t("확대 후 이미지 영역을 밀거나 방향키로 이동할 수 있습니다.")}</p>}
        <div ref={viewport} className="viewer-viewport" tabIndex={0} role="region" aria-label={t("확대된 이미지 영역")} aria-describedby={diagram ? hintsId : undefined}
          style={diagram ? { "--diagram-min-width": `${zoom * 350}px` } as CSSProperties : undefined}
          data-zoomed={zoom > 1 ? "" : undefined} onPointerDown={beginDrag} onPointerMove={moveDrag}
          onLostPointerCapture={() => { drag.current = null; }}>
          {open && <div className="viewer-media" style={{
            width: diagram ? `${zoom * 100}%` : `min(${zoom * 100}%, ${zoom * Math.min(current?.width ?? 900, 1000)}px, ${zoom * 65 * (current ? current.width / current.height : 1)}dvh)`,
          }}>
            {diagram ? <DiagramArt diagram={diagram} id="expanded-diagram" /> :
              current && <Image src={current.src} alt={t(current.alt)} width={current.width} height={current.height} draggable={false} />}
          </div>}
        </div>
      </div>
    </dialog>
  </>;
}
