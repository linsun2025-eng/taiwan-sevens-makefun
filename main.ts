// main.ts — hand-in program for "Taiwan Sevens" (best-card-game-20261218-0000).
// The game itself is the static site under game/ (no build step, no
// network). This program copies game/ and screenshots/ into the
// output directory and writes dossier.json there with the vendored
// make.fun library, exactly as the competition's hand-in requires.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
  const shotsDir = join(repoDir, 'screenshots');
  if (existsSync(shotsDir)) {
    mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
    cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeDossier() {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

try {
  copyIntoOutput();
  writeDossier();
  console.log('Taiwan Sevens handed in to ' + outputDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Dossier refused: ' + err.message);
  }
  throw err;
}
