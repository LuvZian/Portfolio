import { toString } from "hast-util-to-string";

const element = (tagName, children, className) => ({
  type: "element", tagName, properties: className ? { className: className.split(" ") } : {}, children,
});
const text = value => ({ type: "text", value });

function boldParagraph(node) {
  const child = node.type === "element" && node.tagName === "p" && node.children.length === 1 && node.children[0];
  return child?.type === "element" && child.tagName === "strong" ? toString(child) : "";
}

const headingOrRule = node => node.type === "element" && /^(?:h[1-6]|hr)$/.test(node.tagName);

function reviewBlocks(blocks) {
  const labels = {
    "면접 예상 답변": "journal-answer-highlight",
    "기억할 핵심": "journal-recap",
    "답변 순서": "journal-recap",
  };
  const result = [];
  for (let index = 0; index < blocks.length;) {
    const block = blocks[index++];
    const label = boldParagraph(block);
    if (Object.hasOwn(labels, label)) {
      let end = index;
      while (end < blocks.length && !headingOrRule(blocks[end]) && !boldParagraph(blocks[end]) &&
        !(blocks[end].type === "element" && blocks[end].tagName === "blockquote")) end++;
      result.push(element("div", [
        element("p", block.children[0].children, "journal-answer-label"), ...blocks.slice(index, end),
      ], labels[label]));
      index = end;
    } else {
      if (block.type === "element" && block.tagName === "blockquote" &&
          block.children.some(child => boldParagraph(child) === "답변 예시")) {
        block.properties.className = ["journal-answer-highlight"];
      }
      result.push(block);
    }
  }
  return result;
}

function structuredAnswer(answer) {
  const blocks = answer.filter(node => node.type !== "text" || node.value.trim());
  if (!blocks.length) return answer;
  if (boldParagraph(blocks[0]) !== "질문 의도") return [element("div", answer, "journal-answer-highlight")];

  const sections = [];
  let keywords;
  for (const block of blocks) {
    if (keywords) return answer;
    const label = boldParagraph(block);
    if (label === "질문 의도" || label === "예상 답변" || /^꼬리 질문 \d+\.\s+\S/.test(label)) {
      sections.push({ label, blocks: [] });
    } else if (block.type === "element" && block.tagName === "blockquote" && /^핵심 키워드:\s*\S/.test(toString(block).trim())) {
      keywords = toString(block).trim().replace(/^핵심 키워드:\s*/, "").split(",").map(value => value.trim()).filter(Boolean);
    } else {
      sections.at(-1).blocks.push(block);
    }
  }

  const [intent, expected, ...followups] = sections;
  if (expected?.label !== "예상 답변" || !followups.length || !keywords?.length ||
      sections.some(section => !section.blocks.length) || followups.some(section => !section.label.startsWith("꼬리 질문 "))) return answer;

  const section = ({ label, blocks }) => element("div", [
    element("p", [text(label)], "journal-answer-label"), ...blocks,
  ], label === "예상 답변" ? "journal-answer-field journal-answer-highlight" : "journal-answer-field");

  return [
    section(intent),
    section(expected),
    element("div", [
      element("p", [text("꼬리 질문")], "journal-answer-label"),
      ...followups.map(({ label, blocks }) => element("details", [
        element("summary", [text(label)]),
        element("div", blocks, "journal-followup-answer"),
      ], "journal-followup")),
    ], "journal-followups"),
    element("div", [
      element("p", [text("핵심 키워드")], "journal-answer-label"),
      element("ul", keywords.map(keyword => element("li", [text(keyword)])), "journal-answer-keywords"),
    ], "journal-answer-field"),
  ];
}

/** A numbered question owns the blocks up to the next heading or divider. */
export function journalQuestions() {
  /** @param {import("hast").Root} tree */
  return tree => {
    const blocks = tree.children;
    tree.children = [];

    for (let index = 0; index < blocks.length;) {
      const heading = blocks[index++];
      if (heading.type !== "element" || !/^h[2-6]$/.test(heading.tagName) || !/^Q\d+[.)]\s+\S/i.test(toString(heading))) {
        tree.children.push(heading);
        continue;
      }
      let end = index;
      while (end < blocks.length && !headingOrRule(blocks[end])) end++;
      const answer = blocks.slice(index, end);
      if (!answer.some(node => node.type === "element" || node.type === "text" && node.value.trim())) {
        tree.children.push(heading);
        continue;
      }
      tree.children.push({
        type: "element", tagName: "details", properties: { className: ["journal-question"] },
        children: [
          {
            type: "element", tagName: "summary", properties: { id: heading.properties.id },
            children: heading.children,
          },
          {
            type: "element", tagName: "div", properties: { className: ["journal-answer"] },
            children: structuredAnswer(answer),
          },
        ],
      });
      index = end;
    }
    tree.children = reviewBlocks(tree.children);
  };
}
