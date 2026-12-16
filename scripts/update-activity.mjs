import { readFile, writeFile, rename } from "node:fs/promises";

const destination = new URL("../lib/github-activity.json", import.meta.url);
const source = "https://raw.githubusercontent.com/LuvZian/LuvZian/main/assets/workspace/activity.svg";

try {
  const input = process.argv[2];
  let svg;
  if (input) {
    svg = await readFile(input, "utf8");
  } else {
    const response = await fetch(source, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    svg = await response.text();
  }
  const days = Array.from(
    svg.matchAll(/<title>(\d{4}-\d{2}-\d{2}) · (\d[\d,]*) contributions?<\/title>/g),
    ([, date, count]) => ({ date, count: Number(count.replaceAll(",", "")) }),
  );
  const dates = new Set(days.map(({ date }) => date));
  if (days.length < 140 || days.length > 182 || dates.size !== days.length ||
      days.some(({ date, count }, index) => !Number.isSafeInteger(count) ||
        (index > 0 && Date.parse(date) - Date.parse(days[index - 1].date) !== 86400000))) {
    throw new Error("Unexpected contribution graph format");
  }
  const snapshot = { through: days.at(-1).date, days };
  const temporary = new URL("./github-activity.json.tmp", destination);
  await writeFile(temporary, `${JSON.stringify(snapshot)}\n`);
  await rename(temporary, destination);
  console.log(`Public contribution snapshot updated through ${snapshot.through}.`);
} catch (error) {
  console.warn(`Contribution refresh failed. Keeping the versioned snapshot. ${error.message}`);
}
