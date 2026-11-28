// Real Deal Radar — hand-in program for black-friday-deal-finder-01 (Node 22, standard library only).
//
// The site itself is the static app/ folder beside this file: plain HTML, CSS and JS modules
// plus the checked deals in app/data.js. Nothing loads over the network when it runs.
// This program hands the entry in: it copies app/ and screenshots/ into the output folder
// (MAKEFUN_OUTPUT_DIR locally, /output in the grader) and writes dossier.json there with the
// vendored make.fun library, which must stay byte-identical to the kit's copy — the scorer
// compares the dossier against its own build. Run it before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces (kit reference/gate.json): dossier source text up to 160 KiB,
// at most 4 screenshots of 256 KiB each, app/ up to 993 entries and 16 MiB in all.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'app'), join(outDir, 'app'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossierBytes = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
  // Read the dossier back before declaring success: a hand-in whose summary does
  // not parse would fail the scorer silently, so fail loudly here instead.
  const written = JSON.parse(readFileSync(join(outDir, 'dossier.json'), 'utf8'));
  console.log(`dossier ok: schema ${written.schema ?? 'unknown'}, ${dossierBytes.length} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  if (err.limit) console.error(`cap exceeded: ${err.limit}`);
  console.error('fix the entry to fit the caps above, then run this program again.');
  process.exitCode = 1;
}
