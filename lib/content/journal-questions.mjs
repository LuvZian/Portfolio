import { toString } from "hast-util-to-string";

/** A numbered question owns the blocks up to the next heading or divider. */
export function journalQuestions() {
  /** @param {import("hast").Root} tree */
  return tree => {
    const blocks = tree.children;
    const boundary = node => node.type === "element" && /^(?:h[1-6]|hr)$/.test(node.tagName);
    tree.children = [];

    for (let index = 0; index < blocks.length;) {
      const heading = blocks[index++];
      if (heading.type !== "element" || !/^h[2-6]$/.test(heading.tagName) || !/^Q\d+[.)]\s+\S/i.test(toString(heading))) {
        tree.children.push(heading);
        continue;
      }
      let end = index;
      while (end < blocks.length && !boundary(blocks[end])) end++;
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
            children: answer,
          },
        ],
      });
      index = end;
    }
  };
}
