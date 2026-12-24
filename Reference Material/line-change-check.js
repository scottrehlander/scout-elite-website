/* Checks the Line Change puzzles: node "Reference Material/line-change-check.js"
   Four groups of four, no repeated words or titles, and no word that another
   puzzle files under a title this puzzle also uses (that would be a second
   right answer). It cannot judge whether a puzzle is fair: play new ones. */
'use strict';
const fs = require('fs'), path = require('path');
const window = {};
eval(fs.readFileSync(path.join(__dirname, '../scripts/games/line-change-puzzles.js'), 'utf8'));
const all = window.LINE_CHANGE_PUZZLES.map(l => l.split(' | ').map(g => {
  const at = g.indexOf(': ');
  return { title: g.slice(0, at), words: g.slice(at + 2).split(', ') };
}));
const byTitle = {};
all.flat().forEach(g => { g.words.forEach(w => { (byTitle[g.title] = byTitle[g.title] || new Set()).add(w); }); });
let bad = 0;
const say = (i, m) => { bad++; console.log('puzzle ' + (i + 1) + ': ' + m); };
all.forEach((p, i) => {
  const words = p.flatMap(g => g.words);
  if (p.length !== 4 || p.some(g => g.words.length !== 4 || !g.title)) say(i, 'needs four groups of four');
  if (new Set(words).size !== 16) say(i, 'repeats ' + words.filter((w, k) => words.indexOf(w) !== k));
  if (new Set(p.map(g => g.title)).size !== p.length) say(i, 'repeats a title');
  words.forEach(w => { if (w !== w.toUpperCase() || w.length > 13) say(i, 'check the word ' + w); });
  p.forEach(g => p.forEach(o => o !== g && o.words.forEach(w => { if (byTitle[g.title].has(w)) say(i, w + ' also fits "' + g.title + '"'); })));
});
console.log(bad ? bad + ' problems' : 'OK: ' + all.length + ' puzzles');
process.exit(bad ? 1 : 0);
