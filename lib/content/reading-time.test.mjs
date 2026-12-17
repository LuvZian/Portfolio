import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateReadingMinutes } from "./reading-time.mjs";

test("estimates Korean and English prose independently of whitespace", () => {
  assert.equal(estimateReadingMinutes("가".repeat(351)), 2);
  assert.equal(estimateReadingMinutes("word ".repeat(201)), 2);
  assert.equal(estimateReadingMinutes(`${"한글 ".repeat(100)} ${"word ".repeat(101)}`), 2);
});

test("Markdown syntax, fenced code, Mermaid source and link targets do not inflate estimates", () => {
  const prose = "word ".repeat(199);
  const markdown = `## [Heading](https://example.com/${"url/".repeat(200)})\n\n${prose}\n\n`
    + "```js\n" + "longCode ".repeat(500) + "\n```\n\n"
    + "```mermaid\n" + "flowchart LR\nA --> B\n".repeat(300) + "\n```";
  assert.equal(estimateReadingMinutes(markdown), 1);
  assert.equal(estimateReadingMinutes(`${markdown}\n\n| Word | Value |\n| --- | --- |\n| A | B |`), 2);
  assert.equal(estimateReadingMinutes(`<https://example.com/${"url/".repeat(300)}>`), 1);
  assert.equal(estimateReadingMinutes(""), 1);
});
