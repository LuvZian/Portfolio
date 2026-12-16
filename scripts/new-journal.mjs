import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = new URL("../content/journal/", import.meta.url);
const categories = JSON.parse(await readFile(new URL("categories.json", root), "utf8"));
const ui = createInterface({ input: stdin, output: stdout });

try {
  const title = (await ui.question("제목: ")).trim();
  for (const [slug, label] of Object.entries(categories)) stdout.write(`  ${slug}  ${label}\n`);
  const category = (await ui.question("카테고리: ")).trim();
  const slug = (await ui.question("슬러그 (영문 소문자, 숫자, 하이픈): ")).trim();
  const tags = (await ui.question("태그 (쉼표로 구분): ")).split(",").map(tag => tag.trim()).filter(Boolean);
  if (!title) throw new Error("제목이 필요합니다.");
  if (!Object.hasOwn(categories, category)) throw new Error("카테고리 목록에서 선택해 주세요.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || ["category", "tag", "static-empty"].includes(slug)) throw new Error("사용할 수 없는 슬러그입니다.");
  for (const current of Object.keys(categories)) {
    const directory = new URL(`${current}/`, root);
    await mkdir(directory, { recursive: true });
    const files = await readdir(directory, { withFileTypes: true });
    for (const file of files) {
      if (!file.isFile() || !/\.mdx?$/.test(file.name)) continue;
      const parsed = matter(await readFile(new URL(encodeURIComponent(file.name), directory), "utf8"));
      if (parsed.data.slug === slug || file.name.replace(/\.mdx?$/, "") === slug) throw new Error("이미 사용 중인 슬러그입니다.");
    }
  }
  const path = new URL(`${category}/${slug}.mdx`, root);
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  await writeFile(path, `---
title: ${JSON.stringify(title)}
slug: ${slug}
description: ""
date: "${date}"
category: ${category}
tags: ${JSON.stringify(tags)}
draft: true
relatedProjects: []
---

## 질문

## 확인한 내용

## 재현 또는 예제

## 배운 점

## 참고 자료
`, { flag: "wx" });
  stdout.write(`작성용 초안을 생성했습니다. ${fileURLToPath(path)}\n`);
} catch (error) {
  process.exitCode = 1;
  stdout.write(`${error.message}\n`);
} finally {
  ui.close();
}
