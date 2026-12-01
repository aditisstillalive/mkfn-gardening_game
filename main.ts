// Bramblewick Allotment: the make.fun hand-in for "Make the best gardening game" (Node 22, standard library only).
//
// The entry is an original cosy gardening game in game/: six raised beds, 28 crops that grow through five drawn
// stages, soil moisture and fertility that carry between days, four seasons of 28 days with rolled weather and a
// four-day forecast, a seed satchel and harvest basket, patron orders, festivals, a market with price trends and an
// upgrade bench. Plain ES modules on a 2D canvas, no library, no network, every picture drawn by its own code.
//
// This program hands the game in: it copies game/ and screenshots/ (the four shots, cover first) to /output and writes
// /output/dossier.json with the kit's vendored buildDossier, which the judge reads. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty (RULES.txt, The gate): the dossier text is cut at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy the playable game and its screenshots into the hand-in directory. */
function stageEntry(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(repo, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(repo, 'screenshots'))) cpSync(join(repo, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

/** Count the game's source files the way the dossier does (vendor/ and *.min.* files are not source). */
function sourceFiles(dir: string): number {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) n += name === 'vendor' ? 0 : sourceFiles(path);
    else if (/\.(html|js|mjs|css|json)$/.test(name) && !/\.min\.(js|mjs|css)$/.test(name)) n++;
  }
  return n;
}

/** Write dossier.json, or explain what the dossier library refused and exit 1; then report how full its text is. */
function writeDossier(): void {
  let dossier: Uint8Array | string;
  try {
    dossier = buildDossier(out, caps);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  const json = typeof dossier === 'string' ? dossier : Buffer.from(dossier).toString('utf8');
  const text: string = JSON.parse(json).text ?? '';
  const used = Buffer.byteLength(text);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(`Bramblewick Allotment: ${sourceFiles(join(out, 'game'))} source files, ${shots.length} screenshots (${shots.join(', ')}); dossier ${Buffer.byteLength(json)} bytes, text ${used}/${caps.text_max_bytes} bytes.`);
  if (/\nCut at |left out/.test(text.slice(-400))) console.warn('main.ts: the dossier text was cut: some source is not shown whole. Trim the game source.');
}

stageEntry();
writeDossier();
