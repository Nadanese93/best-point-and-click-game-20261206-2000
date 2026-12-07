// main.ts — hands in "The Lighthouse Keeper's Last Letter" for the
// best-point-and-click-game-20261206-2000 bounty. Node 22, standard library
// only. It copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts. Two runs write byte-identical bytes.

import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Copy one tree, entries in sorted order, so the run is deterministic.
// Directories are created 0755 and files are written 0644; nothing is ever
// deleted, and the output directory itself is never removed.
function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  chmodSync(targetDir, 0o755);
  const entries = readdirSync(sourceDir).sort();
  for (const entry of entries) {
    const source = join(sourceDir, entry);
    const target = join(targetDir, entry);
    const info = statSync(source);
    if (info.isDirectory()) {
      copyTree(source, target);
    } else if (info.isFile()) {
      cpSync(source, target);
      chmodSync(target, 0o644);
    }
  }
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  chmodSync(OUTPUT_DIR, 0o755);

  copyTree(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'));
  copyTree(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));

  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);

  if (!existsSync(join(OUTPUT_DIR, 'game', 'index.html'))) {
    throw new Error('game/index.html is missing from the output');
  }
}

main();
