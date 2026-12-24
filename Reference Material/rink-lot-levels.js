/* Builds and checks the Rink Lot levels.
     node "Reference Material/rink-lot-levels.js"          check every level and its par
     node "Reference Material/rink-lot-levels.js" build    make a new set (about a minute)
   A move is one car sliding any distance. The van (A) is always on the third row. */
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '../scripts/games/rink-lot-levels.js');
const N = 6;

function parse(map) {
  const cars = {};
  [...map].forEach((ch, i) => {
    if (ch === '.') return;
    const x = i % N, y = (i / N) | 0, c = cars[ch];
    if (!c) cars[ch] = { x, y, len: 1, across: false };
    else { c.len++; if (y === c.y) c.across = true; }
  });
  return Object.keys(cars).sort().map(k => cars[k]);
}

// fewest moves to get the van to the right wall, or 0 if it cannot be done
function solve(map) {
  const cars = parse(map), start = cars.map(c => (c.across ? c.x : c.y));
  const goal = N - cars[0].len, seen = new Set([start.join('')]);
  let layer = [start], depth = 0;
  while (layer.length) {
    depth++;
    const next = [];
    for (const s of layer) {
      const grid = new Uint8Array(36);
      cars.forEach((c, i) => { for (let k = 0; k < c.len; k++) grid[c.across ? c.y * N + s[i] + k : (s[i] + k) * N + c.x] = 1; });
      for (let i = 0; i < cars.length; i++) {
        const c = cars[i];
        for (const d of [-1, 1]) {
          let p = s[i];
          for (;;) {
            const edge = d < 0 ? p - 1 : p + c.len;
            if (edge < 0 || edge >= N || grid[c.across ? c.y * N + edge : edge * N + c.x]) break;
            p += d;
            const t = s.slice(); t[i] = p;
            const key = t.join('');
            if (seen.has(key)) continue;
            seen.add(key);
            if (i === 0 && p === goal) return depth;
            next.push(t);
          }
        }
      }
    }
    layer = next;
  }
  return 0;
}

function random(cars) {
  const g = Array(36).fill('.');
  const vx = (Math.random() * 3) | 0;
  g[12 + vx] = g[13 + vx] = 'A';
  let id = 1;
  for (let tries = 0; id < cars && tries < 200; tries++) {
    const len = Math.random() < 0.3 ? 3 : 2, across = Math.random() < 0.45;
    const x = (Math.random() * (across ? N - len + 1 : N)) | 0, y = (Math.random() * (across ? N : N - len + 1)) | 0;
    if (across && y === 2) continue;
    const at = Array.from({ length: len }, (_, k) => (across ? y * N + x + k : (y + k) * N + x));
    if (at.some(i => g[i] !== '.')) continue;
    at.forEach(i => { g[i] = String.fromCharCode(65 + id); });
    id++;
  }
  return g.join('');
}

if (process.argv[2] === 'build') {
  const want = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24], got = {};
  const end = Date.now() + 50000;
  while (Date.now() < end && want.some(p => !got[p])) {
    const map = random(8 + ((Math.random() * 5) | 0)), par = solve(map);
    if (want.includes(par) && !got[par]) got[par] = map;
  }
  const rows = want.filter(p => got[p]).map(p => `  { par: ${p}, map: '${got[p]}' }`);
  fs.writeFileSync(FILE, `/* Rink Lot levels, easiest first. Built and checked by
   Reference Material/rink-lot-levels.js. map reads left to right, top to bottom;
   A is the team van; par is the fewest moves it can be done in. */
window.RINK_LOT_LEVELS = [\n${rows.join(',\n')}\n];\n`);
}
const window = {};
eval(fs.readFileSync(FILE, 'utf8'));
let bad = 0;
window.RINK_LOT_LEVELS.forEach((l, i) => {
  const par = solve(l.map);
  if (l.map.length !== 36 || par !== l.par || parse(l.map)[0].y !== 2) { bad++; console.log('level', i + 1, 'says', l.par, 'solver says', par); }
});
console.log(bad ? bad + ' bad levels' : 'all ' + window.RINK_LOT_LEVELS.length + ' levels solvable, all pars correct: ' + window.RINK_LOT_LEVELS.map(l => l.par).join(' '));
process.exit(bad ? 1 : 0);
