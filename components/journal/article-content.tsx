import Image from "next/image";
import type { ComponentProps, ReactElement } from "react";
import type { Element, Root } from "hast";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import { visit } from "unist-util-visit";
import { toString } from "hast-util-to-string";
import { Viewer } from "@/components/viewer";
import { journalQuestions } from "@/lib/content/journal-questions.mjs";
import type { JournalBody } from "@/lib/content/journal";
import { JournalFragmentLink, JournalQuestionControls, JournalScrollArea } from "@/components/journal/reading-controls";
import { ConceptDiagram } from "@/components/journal/concept-diagram";
import { CopyableCode, JournalMermaid } from "@/components/journal/widgets";
import type { SectionHeadingLink } from "@/components/table-of-contents";

function isSafeImage(src: unknown): src is string {
  return typeof src === "string" && (src.startsWith("/") && !src.startsWith("//") || src.startsWith("https://"));
}

function imageDetails(title?: string) {
  const match = title?.match(/^(.*)\s*\| studio-width:(320|640|960|1280)$/);
  return { caption: (match ? match[1] : title)?.trim(), width: match ? Number(match[2]) : undefined };
}

function inlineImage({ src, alt, title }: ComponentProps<"img">) {
  if (!isSafeImage(src)) return null;
  const { caption, width = 800 } = imageDetails(title);
  return <Image className="journal-inline-image" src={src} alt={alt ?? ""} title={caption} width={width} height={Math.round(width * 9 / 16)} />;
}

function imageBlock({ src, alt, title }: ComponentProps<"img">) {
  if (!isSafeImage(src)) return null;
  const { caption, width = 1200 } = imageDetails(title);
  return <div className="journal-article-image" style={{ maxWidth: width }}><Viewer images={[
    { src, alt: alt ?? "", caption: caption || alt || "게시글 이미지", width, height: Math.round(width * 2 / 3) },
  ]} /></div>;
}

function codeBlock({ children }: ComponentProps<"pre">) {
  const code = children as ReactElement<{ className?: string; children?: unknown }> | undefined;
  const language = code?.props?.className?.match(/(?:^|\s)language-([\w+-]+)/)?.[1];
  if (typeof code?.props.children === "string") {
    if (language === "mermaid") return <JournalMermaid source={code.props.children} />;
    if (language === "diagram") return <ConceptDiagram source={code.props.children} />;
  }
  return <CopyableCode language={language}>{children}</CopyableCode>;
}

function anchor({ href, ...props }: ComponentProps<"a">) {
  const safeHref = href && /^(?:\/(?!\/)|#|https?:\/\/|mailto:)/i.test(href) ? href : undefined;
  if (safeHref?.startsWith("#")) {
    return <JournalFragmentLink {...props} href={safeHref} />;
  }
  const external = /^https?:\/\//i.test(safeHref ?? "");
  return <a {...props} href={safeHref} target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer" : undefined} />;
}

function normalizedTitle(title: string) {
  return title.normalize("NFKC").replace(/^\[[^\]]+\]\s*/, "").replace(/\s+/g, " ").trim().toLowerCase();
}

export async function compileJournal(article: JournalBody) {
  const headings: SectionHeadingLink[] = [];
  function journalStructure() {
    return (tree: Root) => {
      const first = tree.children.find(node => node.type === "element");
      if (first?.tagName === "h1" && normalizedTitle(toString(first)) === normalizedTitle(article.title)) {
        // Retain the original fragment for previously shared links.
        first.tagName = "span";
        first.properties.className = ["journal-title-anchor"];
        first.children = [];
      }
      const occupied = new Set(["main", "top"]);
      visit(tree, "element", element => {
        if (typeof element.properties.id === "string") occupied.add(element.properties.id);
      });
      let fallback = 0;
      visit(tree, "element", (element: Element, index, parent) => {
        if (element.tagName === "h1") element.tagName = "h2";
        if (/^h[2-6]$/.test(element.tagName)) {
          const original = element.properties.id;
          let id = typeof original === "string" ? original : "";
          if (!id || id === "main" || id === "top") {
            do { id = `section-${++fallback}`; } while (occupied.has(id));
            occupied.add(id);
            element.properties.id = id;
          }
          const last = element.children.at(-1);
          const explicit = last?.type === "text" && last.value.match(/\s+\{#([\p{L}\p{N}_-]+)\}$/u);
          if (last?.type === "text" && explicit) {
            last.value = last.value.slice(0, explicit.index);
            if (!occupied.has(explicit[1]) || id === explicit[1]) {
              id = explicit[1];
              occupied.add(id);
              element.properties.id = id;
            }
          }
          if (element.tagName === "h2" || element.tagName === "h3") {
            element.properties.tabIndex = -1;
            headings.push({ id, title: toString(element), level: element.tagName === "h2" ? 2 : 3 });
          }
        }
        if (element.tagName === "table") {
          const header = element.children.find(child => child.type === "element" && child.tagName === "thead");
          const labels: string[] = [];
          if (header) visit(header, "element", cell => { if (cell.tagName === "th") labels.push(toString(cell)); });
          if (labels.join("|") === "질문|핵심 키워드|핵심 답변") element.properties.className = ["journal-review-table"];
          if (labels.join("|") === "피하고 싶은 표현|개선된 표현") element.properties.className = ["journal-phrase-table"];
        }
        const onlyChild = element.children[0];
        if (element.tagName === "p" && element.children.length === 1 && onlyChild?.type === "element" &&
            onlyChild.tagName === "img"
            && index !== undefined && parent) {
          onlyChild.tagName = "journal-image";
          parent.children[index] = onlyChild;
        }
      });
    };
  }
  function questionControls() {
    return (tree: Root) => {
      const blocks: Root["children"] = [];
      let controlsIndex: number | undefined;
      let hasControls = false;
      for (const node of tree.children) {
        if (node.type === "element" && node.tagName === "h2") {
          controlsIndex = blocks.length + 1;
          hasControls = false;
        }
        if (node.type === "element" && node.tagName === "details" && !hasControls) {
          blocks.splice(controlsIndex ?? blocks.length, 0, {
            type: "element", tagName: "journal-question-controls", properties: {}, children: [],
          });
          hasControls = true;
        }
        blocks.push(node);
      }
      tree.children = blocks;
    };
  }
  const { default: Content } = await evaluate(article.body, {
    ...runtime, format: "md",
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [rehypeSlug, journalStructure, journalQuestions, questionControls, [rehypeKatex, { output: "mathml" }], [rehypeHighlight, { plainText: ["mermaid", "diagram"], ignoreMissing: true }]],
  });
  function table(props: ComponentProps<"table">) {
    return <JournalScrollArea kind="table"><table {...props} /></JournalScrollArea>;
  }
  return { headings, rendered: <Content components={{ img: inlineImage, "journal-image": imageBlock, pre: codeBlock, a: anchor, table, "journal-question-controls": JournalQuestionControls }} /> };
}
