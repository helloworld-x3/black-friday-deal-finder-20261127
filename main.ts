// DealHound — entry program for make.fun black-friday-deal-finder-01.
// Node 22, standard library only. It hands the site in: copies the static
// app/ folder and the screenshots/ folder into the output directory, then
// writes dossier.json with the vendored make.fun library. The library file
// must stay exactly as the kit shipped it; the scorer rebuilds the dossier
// with its own copy and compares the two byte for byte.
//
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyFolder(name) {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) return 0;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  return readdirSync(from).length;
}

mkdirSync(outputDir, { recursive: true });
const appEntries = copyFolder('app');
const shotEntries = copyFolder('screenshots');

// The scorer's own caps (reference/gate.json): text_max_bytes is the only
// one that shapes bytes; the others refuse an entry the scorer would refuse
// anyway (more than 4 screenshots or one over 256 KiB; app/ past 993 files
// and directories or 16 MiB — app/ shares /output's 1000-entry cap with
// screenshots/ and dossier.json, so the numbers below leave room).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`DealHound handed in: app/ ${appEntries} entries, screenshots/ ${shotEntries} entries, dossier ${dossier.length} bytes.`);
