// Black Friday, checked. — entry program for black-friday-deal-finder-01.
// Node 22, standard library only. The site is the app/ folder beside this
// file: plain static files, no build step, no network request at run time.
// This program hands it in: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun
// library. vendor/makefun-frontend.ts is left exactly as the kit shipped it:
// the scorer requires dossier.json to be byte for byte what that library
// writes, so this file does not edit, reformat or second-guess it.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// then serve the output with `node serve.ts` and open http://localhost:8080.
// The output is deterministic: running it twice writes the same bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, "app", "index.html"))) {
  throw new Error("main.ts: app/index.html is missing, refusing to hand in an empty site");
}
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// Caps from the competition's gate: at most 4 screenshots, each at most
// 256 KiB; app/ at most 993 files and directories and 16 MiB in total.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
