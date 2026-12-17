"use client";

import { Minus, Plus } from "lucide-react";
import { useT } from "@/components/locale";

export function ZoomControls({ zoom, onZoom, step = .25 }: { zoom: number; onZoom: (zoom: number) => void; step?: number }) {
  const t = useT();
  return <>
    <button type="button" className="icon-button" disabled={zoom <= 1} onClick={() => onZoom(Math.max(1, zoom - step))} aria-label={t("축소")}><Minus size={16} /></button>
    <button type="button" className="zoom-reset" onClick={() => onZoom(1)} aria-label={`${zoom * 100}% · ${t("배율 초기화")}`}>{zoom * 100}%</button>
    <button type="button" className="icon-button" disabled={zoom >= 3} onClick={() => onZoom(Math.min(3, zoom + step))} aria-label={t("확대")}><Plus size={16} /></button>
  </>;
}
