// Lanternfall entrypoint (Node 22, standard library only).
//
// The game itself is the static site under game/ — plain HTML, CSS and ES
// modules with no build step and no network calls. This program hands the
// entry in: it copies game/ and screenshots/ next to this file into the
// output directory and writes dossier.json there, the summary the judge
// reads, using the vendored make.fun library in vendor/.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play: node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: at most 4 screenshots of 256 KiB
// each, a bounded game/ tree, and a dossier text budget.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

copyTree(join(here, 'game'), join(outDir, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));
} else {
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('dossier.json written to ' + outDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('buildDossier refused this entry: ' + err.message);
    console.error('Fix the named file, then run main.ts again locally to see the refusal before submitting.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
