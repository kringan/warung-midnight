// Warung Midnight - make.fun entry program (Node 22, standard library only).
//
// The game itself is the static tree under game/ (index.html plus ES modules,
// everything drawn in code, no assets and no network). This program hands the
// entry in: it copies game/ and screenshots/ into /output and writes the
// dossier.json the judge reads, using the kit's vendored buildDossier.
//
// Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program must be deterministic: two runs write identical bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the sealed gate enforces; buildDossier refuses anything over them,
// and the refusal is printed here where the maker can read it before submit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main() {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(refusalReport(err));
    process.exitCode = 1;
    return;
  }
  // A short human summary of what was handed in, identical on every run.
  const gameFiles = countFiles(join(out, 'game'));
  const shots = countFiles(join(out, 'screenshots'));
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`warung-midnight: ${gameFiles} game files, ${shots} screenshots, dossier ${dossierBytes} bytes`);
}

function refusalReport(err: DossierError): string {
  return [`dossier refused: ${err.message}`].join('\n');
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) n += countFiles(join(dir, entry.name));
    else n++;
  }
  return n;
}

function sanityCheck() {
  // The judge reads index.html first; if the game's entry file is missing the
  // entry is dead on arrival, so refuse here rather than hand in a hole.
  const index = join(out, 'game', 'index.html');
  if (!existsSync(index)) {
    console.error('game/index.html is missing - nothing to hand in');
    process.exitCode = 1;
    return;
  }
  const bytes = readFileSync(index);
  if (bytes.length === 0) {
    console.error('game/index.html is empty');
    process.exitCode = 1;
  }
}

main();
sanityCheck();
