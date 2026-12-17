"use client";


import { useT } from "@/components/locale";
import { ArrowLeft, ArrowRight, Download, Maximize, X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type PointerEvent } from "react";
import type { ArchiveImage } from "@/content/projects";
import type { Diagram } from "@/lib/diagrams";
import { DiagramArt, downloadDiagram } from "@/components/diagram";
import { ZoomControls } from "@/components/zoom-controls";

type ViewerProps = { images: ArchiveImage[]; diagram?: never; featured?: boolean } |
  { diagram: Diagram; images?: never; featured?: never };

export function Viewer({ images, diagram, featured }: ViewerProps) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const hintsId = useId();
  const diagramId = hintsId.replaceAll(/[^a-zA-Z0-9-]/g, "");
  const preview = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [previewZoom, setPreviewZoom] = useState(1);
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
    if (event.pointerType !== "mouse" || event.button !== 0 || zoom <= 1 && !diagram) return;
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
    {diagram ? <figure className="diagram-frame project-diagram">
      <div className="diagram-bar">
        <span>{t(diagram.title)}</span>
        <div className="diagram-actions">
          <ZoomControls zoom={previewZoom} onZoom={setPreviewZoom} />
          <button type="button" className="icon-button" onClick={event => openAt(0, event.currentTarget)}
            aria-label={t("전체 화면 보기")} title={t("전체 화면 보기")}><Maximize size={16} /></button>
          <button type="button" className="icon-button" aria-label={t("SVG 다운로드")} title={t("SVG 다운로드")}
            onClick={() => {
              const svg = preview.current?.querySelector("svg");
              if (svg) downloadDiagram(svg, diagramId);
            }}><Download size={16} /></button>
        </div>
      </div>
      <div className="diagram-viewport" ref={preview} tabIndex={0} role="region" aria-label={t(diagram.title)}>
        <div style={{ width: `${900 * previewZoom}px` }}>
          <DiagramArt diagram={diagram} id={`diagram-${diagramId}`} />
        </div>
      </div>
    </figure> : <div className={featured ? "case-cover" : "gallery"}>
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
            <ZoomControls zoom={zoom} onZoom={changeZoom} step={.5} />
            <button type="button" ref={close} className="icon-button" onClick={() => dialog.current?.close()} aria-label={t("뷰어 닫기")}><X size={19} /></button>
          </div>
        </div>
        {diagram && <p className="viewer-hint" id={hintsId}>{t("확대 후 이미지 영역을 밀거나 방향키로 이동할 수 있습니다.")}</p>}
        <div ref={viewport} className="viewer-viewport" tabIndex={0} role="region" aria-label={t("확대된 이미지 영역")} aria-describedby={diagram ? hintsId : undefined}
          data-zoomed={zoom > 1 || diagram ? "" : undefined} onPointerDown={beginDrag} onPointerMove={moveDrag}
          onLostPointerCapture={() => { drag.current = null; }}>
          {open && <div className="viewer-media" style={{
            width: diagram ? `${zoom * 900}px` : `min(${zoom * 100}%, ${zoom * Math.min(current?.width ?? 900, 1000)}px, ${zoom * 65 * (current ? current.width / current.height : 1)}dvh)`,
          }}>
            {diagram ? <DiagramArt diagram={diagram} id={`expanded-${diagramId}`} /> :
              current && <Image src={current.src} alt={t(current.alt)} width={current.width} height={current.height} draggable={false} />}
          </div>}
        </div>
      </div>
    </dialog>
  </>;
}
