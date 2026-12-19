import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import remarkStringify from "remark-stringify";
import rehypeSlug from "rehype-slug";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";
import { visit } from "unist-util-visit";
import { journalQuestions } from "../lib/content/journal-questions.mjs";
import { Problem } from "./security.mjs";

const markdown = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkStringify);
export const mediaName = /^[a-f0-9]{24}\.webp$/;

function transformImages(tree, transform) {
  const references = new Set();
  visit(tree, "imageReference", node => references.add(node.identifier));
  visit(tree, ["image", "definition", "link"], node => {
    if (node.type === "image" || node.type === "definition" && references.has(node.identifier)) {
      node.url = transform(node.url);
    } else if (node.url.startsWith("studio-image:")) {
      node.url = transform(node.url);
    }
  });
}

export function publicMarkdown(body, id, allowed, used) {
  const tree = markdown.parse(body);
  transformImages(tree, url => {
    const name = url.startsWith("studio-image:") && url.slice("studio-image:".length);
    if (!name || !mediaName.test(name) || !allowed.has(name)) throw new Problem(422, "image-reference");
    used.add(name);
    return `/images/journal/${id}/${name}`;
  });
  return markdown.stringify(tree);
}

export function inspectMarkdown(body) {
  const images = [];
  const relative = [];
  const tree = markdown.parse(body);
  transformImages(tree, value => { if (!/^studio-image:[a-f0-9]{24}\.webp$/.test(value)) images.push(value); return value; });
  visit(tree, ["link", "definition"], node => {
    if (/^(?:\.{1,2}\/|[^#/:]+\.(?:md|png|jpg|jpeg|webp)(?:#.*)?$)/i.test(node.url)) relative.push(node.url);
  });
  return { images: [...new Set(images)].slice(0, 20), relative: [...new Set(relative)].slice(0, 20), platformSyntax: /\[\[|^>\s*\[!/m.test(body) };
}

export function previewMarkdown(body, id, revision = "") {
  const tree = markdown.parse(body);
  transformImages(tree, url => {
    const name = url.startsWith("studio-image:") && url.slice("studio-image:".length);
    return name && mediaName.test(name) ? `/studio/api/images/${id}/${name}${revision ? `?revision=${revision}` : ""}` : "#";
  });
  visit(tree, ["link", "definition"], node => {
    if (!/^(?:https?:\/\/|mailto:|#|\/studio\/api\/images\/)/i.test(node.url)) node.url = "#";
  });
  const render = unified().use(remarkRehype, { clobberPrefix: "journal-preview-" })
    .use(rehypeSlug, { prefix: "journal-preview-" })
    .use(journalQuestions)
    .use(() => tree => visit(tree, "element", node => {
      if (node.tagName === "a" && typeof node.properties.href === "string" && /^https?:\/\//i.test(node.properties.href)) {
        node.properties.target = "_blank";
        node.properties.rel = ["noopener", "noreferrer"];
      }
      if (node.tagName !== "img" || typeof node.properties.title !== "string") return;
      const details = node.properties.title.match(/^(.*)\s*\| studio-width:(320|640|960|1280)$/);
      if (details) { node.properties.title = details[1].trim(); node.properties.width = Number(details[2]); }
    }))
    .use(rehypeKatex, { output: "mathml" })
    .use(rehypeHighlight, { ignoreMissing: true }).use(rehypeStringify);
  return render.stringify(render.runSync(tree));
}

export function validateWebp(bytes) {
  if (bytes.length < 24 || bytes.length > 650000) throw new Problem(415, "image-type");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = (offset) => String.fromCharCode(...bytes.slice(offset, offset + 4));
  if (text(0) !== "RIFF" || text(8) !== "WEBP" || view.getUint32(4, true) + 8 !== bytes.length) {
    throw new Problem(415, "image-type");
  }
  let image = false;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const type = text(offset);
    const length = view.getUint32(offset + 4, true);
    const start = offset + 8;
    offset = start + length + (length % 2);
    if (offset > bytes.length || type === "ANIM" || type === "ANMF") throw new Problem(415, "image-type");
    if (type === "VP8 " || type === "VP8L") {
      if (image) throw new Problem(415, "image-type");
      image = true;
      const lossy = type === "VP8 ";
      if (lossy ? length < 10 || bytes[start + 3] !== 157 || bytes[start + 4] !== 1 || bytes[start + 5] !== 42
        : length < 5 || bytes[start] !== 47) throw new Problem(415, "image-type");
      const packed = lossy ? 0 : view.getUint32(start + 1, true);
      const width = lossy ? view.getUint16(start + 6, true) & 16383 : (packed & 16383) + 1;
      const height = lossy ? view.getUint16(start + 8, true) & 16383 : ((packed >>> 14) & 16383) + 1;
      if (!width || !height || width > 1920 || height > 1920) throw new Problem(415, "image-type");
    }
  }
  if (!image || offset !== bytes.length) throw new Problem(415, "image-type");
}
