"use client";

import { useT } from "@/components/locale";
import type { Diagram } from "@/lib/diagrams";

export function DiagramArt({ diagram, id }: { diagram: Diagram; id: string }) {
  const t = useT();
  return <svg className="diagram-art" viewBox={`0 0 810 ${diagram.height}`} role="img" aria-labelledby={`${id}-title ${id}-desc`}>
    <title id={`${id}-title`}>{t(diagram.title)}</title>
    <desc id={`${id}-desc`}>{t(diagram.description)}</desc>
    <defs>
      <marker id={`${id}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M1 1l6 3-6 3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </marker>
    </defs>
    {diagram.edges.map(([path, label, x, y]) => <g key={path}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.65" markerEnd={`url(#${id}-arrow)`} />
      {label && <text x={x} y={y} textAnchor="middle" className="diagram-edge-label">{t(label)}</text>}
    </g>)}
    {diagram.nodes.map(([key, title, detail, x, y]) => <g key={key} transform={`translate(${x} ${y})`}>
      <rect width="160" height="54" rx="3" />
      <text x="80" y="22" textAnchor="middle" className="diagram-title">{t(title)}</text>
      <text x="80" y="40" textAnchor="middle" className="diagram-detail">{t(detail)}</text>
    </g>)}
  </svg>;
}

export function downloadDiagram(svg: SVGSVGElement, name: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const original = [svg, ...svg.querySelectorAll("*")];
  const elements = [copy, ...copy.querySelectorAll("*")];
  for (const [index, element] of elements.entries()) {
    const style = getComputedStyle(original[index]);
    for (const property of ["color", "fill", "stroke", "stroke-width", "font-size", "font-family", "font-weight"]) {
      (element as SVGElement).style.setProperty(property, style.getPropertyValue(property));
    }
  }
  copy.setAttribute("width", String(svg.viewBox.baseVal.width));
  copy.setAttribute("height", String(svg.viewBox.baseVal.height));
  const background = document.createElementNS(svg.namespaceURI, "rect");
  background.setAttribute("width", "100%");
  background.setAttribute("height", "100%");
  background.setAttribute("fill", getComputedStyle(svg.closest(".diagram-viewport") ?? svg).backgroundColor);
  copy.prepend(background);
  const file = new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `diagram-${name}.svg`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
