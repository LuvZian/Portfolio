import { rmSync } from "node:fs";

// Next needs a static parameter on an empty collection. Let the host return a real 404 for these build-only paths.
for (const route of ["static-empty", "category/static-empty", "tag/static-empty"]) {
  rmSync(new URL(`../out/journal/${route}`, import.meta.url), { recursive: true, force: true });
}
