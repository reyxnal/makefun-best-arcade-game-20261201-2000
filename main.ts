// LANTERNFALL ARENA hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory and
// writes dossier.json with the vendored make.fun library, under the scorer's caps.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
  console.error('LANTERNFALL ARENA: game/index.html is missing beside main.ts');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps: only text_max_bytes shapes the dossier bytes; the rest refuse
// an entry the scorer would refuse (screenshot count and size, game tree limits).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('LANTERNFALL ARENA: dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`LANTERNFALL ARENA: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
