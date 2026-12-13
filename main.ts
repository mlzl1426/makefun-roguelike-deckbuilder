// LANTERNCHAIN entry builder (Node 22, standard library only).
// Copies the explicit game/ file list and screenshots/ beside this file into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library. Explicit lists (not whole-tree copies) keep stale
// files from earlier pushes out of the dossier. Deterministic: same inputs, same bytes.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GAME_FILES = [
  'index.html',
  'src/rng.js', 'src/cards.js', 'src/enemies.js', 'src/map.js',
  'src/combat.js', 'src/render.js', 'src/main.js',
];
const SCREENSHOTS = ['01-cover-chain.jpg', '02-map-spire.jpg', '03-reward-relic.jpg', '04-boss-unlit.jpg'];

for (const rel of GAME_FILES) {
  const dest = join(out, 'game', rel);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(here, 'game', rel), dest);
}
mkdirSync(join(out, 'screenshots'), { recursive: true });
for (const name of SCREENSHOTS) {
  const src = join(here, 'screenshots', name);
  if (existsSync(src)) copyFileSync(src, join(out, 'screenshots', name));
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('LANTERNCHAIN dossier written to', join(out, 'dossier.json'));
