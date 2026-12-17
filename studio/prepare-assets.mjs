import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const target = new URL("./assets/fonts/", import.meta.url);
await mkdir(target, { recursive: true });
await Promise.all([
  copyFile(new URL("../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2", import.meta.url), new URL("pretendard.woff2", target)),
  copyFile(new URL("../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2", import.meta.url), new URL("fraunces.woff2", target)),
]);

const vendor = new URL("./assets/vendor/", import.meta.url);
await mkdir(vendor, { recursive: true });
const [archiveModule, archiveLicense] = await Promise.all([
  readFile(new URL("../node_modules/fflate/esm/browser.js", import.meta.url), "utf8"),
  readFile(new URL("../node_modules/fflate/LICENSE", import.meta.url), "utf8"),
]);
await writeFile(new URL("fflate.mjs", vendor), `/*!\n${archiveLicense}\n*/\n${archiveModule}`);
