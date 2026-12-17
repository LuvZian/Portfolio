import { copyFile, mkdir } from "node:fs/promises";

const target = new URL("./assets/fonts/", import.meta.url);
await mkdir(target, { recursive: true });
await Promise.all([
  copyFile(new URL("../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2", import.meta.url), new URL("pretendard.woff2", target)),
  copyFile(new URL("../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2", import.meta.url), new URL("fraunces.woff2", target)),
]);
