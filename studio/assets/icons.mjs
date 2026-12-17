const paths = {
  chart: 'M4 4v16h16M8 15v-3m5 3V8m5 7v-5',
  download: 'M12 4v12m-5-5 5 5 5-5M4 17v3h16v-3',
  strike: 'M6 16c0 3 3 4 6 4s6-1 6-4c0-1-1-2-2-3M18 7c0-2-3-3-6-3S6 5 6 8m-3 3h18',
  ordered: 'M10 6h11M10 12h11M10 18h11M3 4l2-1v5M3 12c0-2 3-2 3 0l-3 4h3',
  undo: 'M3 11h12a5 5 0 0 1 0 10m-8-6-4-4 4-4',
  redo: 'M21 11H9a5 5 0 0 0 0 10m8-6 4-4-4-4',

  sun: 'M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon: 'M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z',
  logout: 'M10 17v3H4V4h6v3m4 1 4 4-4 4m4-4H9',
  plus: 'M12 5v14M5 12h14',
  search: 'M16 16l5 5m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  back: 'M19 12H5m7 7-7-7 7-7',
  heading: 'M5 5v14m14-14v14M5 12h14',
  bold: 'M6 12h8a4 4 0 0 1 0 8H6Zm0 0h7a4 4 0 0 0 0-8H6Z',
  italic: 'M10 4h9M5 20h9M15 4 9 20',
  quote: 'M3 15h6V9H3v8c0 3 2 3 3 3m9-5h6V9h-6v8c0 3 2 3 3 3',
  rule: 'M4 12h16',
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  check: 'm3 12 3 3 5-6m3 3h7',
  table: 'M3 4h18v16H3ZM3 9h18M3 14h18M9 4v16m6-16v16',
  link: 'M10 13l4-4m-6 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 3a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1',
  image: 'M3 5h18v14H3Zm0 10 5-5 5 5 3-3 5 5M16 8h.01',
  code: 'm8 6-6 6 6 6m8-12 6 6-6 6',
  inline: 'M4 6h16v12H4Zm4 3h1m2 0h1m2 0h1m-6 6h6',
  settings: 'M4 7h16M4 17h16M8 4v6m8 4v6',
  edit: 'm14 5 5 5M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15Z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  trash: 'M4 7h16m-14 0 1 14h10l1-14M9 7V4h6v3m-5 4v6m4-6v6',
  restore: 'M4 5v6h6M4 11a8 8 0 1 1 2 7',
  refresh: 'M20 7v5h-5M4 17v-5h5m-4-3a8 8 0 0 1 13-3l2 2m-16 8 2 2a8 8 0 0 0 13-3',
  close: 'm6 6 12 12M18 6 6 18',
  focus: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  upload: 'M12 16V4m-5 5 5-5 5 5m-13 7v4h16v-4',
  external: 'M13 4h7v7m0-7-9 9m7 1v6H4V6h6',
};

export function icon(name) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", name === "more" ? "3.5" : "1.7");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
