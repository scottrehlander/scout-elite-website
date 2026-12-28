// The five games the phone app has too come from scout-elite-core (its README, "The arcade"). This copies them here.
//   node "Reference Material/sync-games.mjs" v0.9.0    copy that version from ../scout-elite-core
//   node "Reference Material/sync-games.mjs" --check   fail if a copy was edited here (GitHub runs this on every push)
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const core = join(site, '../scout-elite-core');
const manifest = join(site, '_data/arcade_core.json');
const sha = (text) => createHash('sha256').update(text).digest('hex');
const here = (path) => readFileSync(join(site, path), 'utf8').replace(/\r\n/g, '\n');

const arg = process.argv[2];
if (arg === '--check') {
  const { version, files, games } = JSON.parse(readFileSync(manifest, 'utf8'));
  const problems = Object.entries(files).flatMap(([path, want]) => {
    try {
      return sha(here(path)) === want ? [] : [`${path} was edited here`];
    } catch {
      return [`${path} is missing`];
    }
  });
  // The menu keeps its own list (order, prototypes): the names must still match the app's.
  const menu = here('_data/arcade.yml');
  for (const [slug, g] of Object.entries(games)) {
    if (!menu.includes(`- slug: ${slug}\n  name: ${g.name}\n`)) problems.push(`_data/arcade.yml: ${slug} should be called "${g.name}"`);
  }
  if (problems.length) {
    console.error(`${problems.join('\n')}\n\nThese games are shared with the phone app. Change them in scout-elite-core, then sync both.`);
    process.exit(1);
  }
  console.log(`Games match core ${version}.`);
} else if (/^v\d+\.\d+\.\d+$/.test(arg ?? '')) {
  const show = (path) => execFileSync('git', ['show', `${arg}:games/${path}`], { cwd: core, encoding: 'utf8', maxBuffer: 1e7 });
  const list = JSON.parse(show('games.json'));
  const files = {};
  const put = (path, text) => {
    mkdirSync(dirname(join(site, path)), { recursive: true });
    writeFileSync(join(site, path), text);
    files[path] = sha(text);
  };
  for (const name of new Set(['arcade', 'kit', ...list.flatMap((g) => g.scripts)])) put(`scripts/games/${name}.js`, show(`scripts/${name}.js`));
  for (const g of list) put(`_includes/arcade/${g.slug}.html`, show(`pages/${g.slug}.html`));
  put('styles/games-core.css', show('games.css'));
  const games = Object.fromEntries(list.map((g) => [g.slug, { name: g.name, tools: g.tools, scripts: g.scripts }]));
  writeFileSync(manifest, JSON.stringify({ version: arg, games, files }, null, 2) + '\n');
  console.log(`Copied ${Object.keys(files).length} files from core ${arg}. Now bump the app to it too.`);
} else {
  console.error('Usage: sync-games.mjs vX.Y.Z | --check');
  process.exit(1);
}
