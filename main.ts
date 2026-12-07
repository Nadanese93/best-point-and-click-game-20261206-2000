// main.ts — the hand-in program for The Lighthouse Keeper's Last Letter
// (Node 22, standard library only). It copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with buildDossier from the vendored make.fun library.
//
// The output directory itself is never chmodded and never re-owned: on the
// grader it is a mount owned by root, and this program runs as an unprivileged
// user, so touching its mode would fail with EPERM. mkdirSync with
// { recursive: true } creates it when it does not exist yet and leaves an
// existing one exactly as it is. Only directories and files this program
// creates itself are ever written inside it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create the output directory when it is missing; an existing one — root
// owned on the grader, or a local folder — is used exactly as it stands.
mkdirSync(out, { recursive: true });

// Copy the game in, then the screenshots. cpSync creates the subdirectories
// it needs; nothing here ever changes the mode of `out` itself.
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps for this competition: the dossier text cap shapes the
// bytes; the others refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
