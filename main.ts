// HearthLedger hand-in program (Node 22, standard library only).
// The site itself is the static app/ folder beside this file. This
// program delivers it: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there with the kit's vendored
// buildDossier, exactly as the competition contract requires.
// vendor/makefun-frontend.ts must stay byte-identical to the kit copy —
// the gate rebuilds the dossier with its own copy and compares.
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsTarget = join(outputDir, "screenshots");
mkdirSync(shotsTarget, { recursive: true });
const shotsSource = join(repoRoot, "screenshots");
if (existsSync(shotsSource)) {
  cpSync(shotsSource, shotsTarget, { recursive: true });
}

const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};
writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, dossierOptions));
