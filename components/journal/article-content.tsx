import Link from "next/link";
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
import type { JournalBody } from "@/lib/content/journal";
import { CopyableCode, JournalMermaid } from "@/components/journal/widgets";

type Heading = { id: string; title: string };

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
  if (code?.props?.className?.includes("language-mermaid") && typeof code.props.children === "string") {
    return <JournalMermaid source={code.props.children} />;
  }
  return <CopyableCode>{children}</CopyableCode>;
}

function anchor({ href, ...props }: ComponentProps<"a">) {
  const safeHref = href && /^(?:\/(?!\/)|#|https?:\/\/|mailto:)/i.test(href) ? href : undefined;
  if (safeHref?.startsWith("#")) {
    return <Link {...props} href={safeHref} />;
  }
  const external = /^https?:\/\//i.test(safeHref ?? "");
  return <a {...props} href={safeHref} target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer" : undefined} />;
}

export async function compileJournal(article: JournalBody) {
  const headings: Heading[] = [];
  function journalStructure() {
    return (tree: Root) => {
      visit(tree, "element", (element: Element, index, parent) => {
        if ((element.tagName === "h2" || element.tagName === "h3") && typeof element.properties.id === "string") {
          headings.push({ id: element.properties.id, title: toString(element) });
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
  const { default: Content } = await evaluate(article.body, {
    ...runtime, format: "md",
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [rehypeSlug, journalStructure, [rehypeKatex, { output: "mathml" }], [rehypeHighlight, { plainText: ["mermaid"], ignoreMissing: true }]],
  });
  return { headings, rendered: <Content components={{ img: inlineImage, "journal-image": imageBlock, pre: codeBlock, a: anchor }} /> };
}
