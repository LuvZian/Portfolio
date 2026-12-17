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
        <path d="M1 1l6 3-6 3" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </marker>
    </defs>
    {diagram.edges.map(([path, label, x, y]) => <g key={path}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.3" markerEnd={`url(#${id}-arrow)`} />
      {label && <text x={x} y={y} textAnchor="middle" className="diagram-edge-label">{t(label)}</text>}
    </g>)}
    {diagram.nodes.map(([key, title, detail, x, y]) => <g key={key} transform={`translate(${x} ${y})`}>
      <rect width="160" height="54" rx="3" />
      <text x="80" y="22" textAnchor="middle" className="diagram-title">{t(title)}</text>
      <text x="80" y="40" textAnchor="middle" className="diagram-detail">{t(detail)}</text>
    </g>)}
  </svg>;
}
