import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { visit } from "unist-util-visit";

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath).freeze();
const englishWordsPerMinute = 200;
const koreanCharactersPerMinute = 350;

/** Estimate from the Markdown body after frontmatter has been removed. @param {string} markdown */
export function estimateReadingMinutes(markdown) {
  let hangul = 0;
  let words = 0;

  // Count prose, including link labels and table cells. A short inline code span
  // counts as one term. Fenced code, Mermaid source, and link URLs are not prose.
  visit(parser.parse(markdown), ["text", "inlineCode"], (node, _index, parent) => {
    if (node.type === "inlineCode" || parent?.type === "link" && node.value === parent.url) {
      words++;
      return;
    }
    const korean = node.value.normalize("NFC").match(/\p{Script=Hangul}/gu);
    hangul += korean?.length ?? 0;
    const prose = node.value.replace(/\p{Script=Hangul}/gu, " ");
    words += prose.match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu)?.length ?? 0;
  });

  return Math.max(1, Math.ceil(hangul / koreanCharactersPerMinute + words / englishWordsPerMinute));
}
