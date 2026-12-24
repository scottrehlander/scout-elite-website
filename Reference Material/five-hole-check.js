/* Checks Five Hole's rules and word lists. Run after ANY change to either:
     node "Reference Material/five-hole-check.js"
   Exits nonzero on a failure. */
'use strict';
var assert = require('assert');
var path = require('path');
var dir = path.join(__dirname, '..', 'scripts', 'games');
global.window = {};
require(path.join(dir, 'five-hole-words.js'));
var W = global.window.FIVE_HOLE_WORDS;
var F = require(path.join(dir, 'five-hole.js'));

// ---- word lists
var guesses = W.guesses.match(/.{5}/g);
assert.strictEqual(guesses.join(''), W.guesses, 'guess list is not a multiple of 5 letters');
W.answers.concat(guesses).forEach(function (w) { assert(/^[a-z]{5}$/.test(w), 'bad word: ' + w); });
var dict = new Set(guesses);
W.answers.forEach(function (w) { assert(dict.has(w), 'answer is not a dictionary word: ' + w); });
assert.strictEqual(new Set(W.answers).size, W.answers.length, 'an answer is listed twice');

// ---- known colorings, doubles included (Y right spot, o wrong spot)
[['geese', 'elder', '.oo..'], ['eerie', 'elder', 'Yoo..'], ['llama', 'level', 'Yo...'],
 ['puppy', 'pucks', 'YY...'], ['skate', 'skate', 'YYYYY'], ['allow', 'llama', 'oYo..'],
 ['speed', 'erase', 'o.oo.'], ['abbey', 'babes', 'ooYY.']].forEach(function (t) {
  var got = F.score(t[0], t[1]).map(function (m) { return { hit: 'Y', near: 'o', miss: '.' }[m]; }).join('');
  assert.strictEqual(got, t[2], t[0] + ' against ' + t[1]);
});

/* ---- every letter, on 200,000 random pairs: exact matches are always hits,
   and a letter is lit exactly min(times in guess, times in answer) times,
   with the leftmost leftovers lit first */
for (var n = 0; n < 200000; n++) {
  var g = guesses[Math.floor(Math.random() * guesses.length)];
  var a = W.answers[Math.floor(Math.random() * W.answers.length)];
  var r = F.score(g, a);
  for (var i = 0; i < 5; i++) {
    var ch = g[i], lit = 0, sawMiss = false;
    if ((r[i] === 'hit') !== (g[i] === a[i])) assert.fail(g + '/' + a + ' hit at ' + i);
    for (var j = 0; j < 5; j++) {
      if (g[j] !== ch) continue;
      if (r[j] !== 'miss') lit++;
      if (r[j] === 'miss') sawMiss = true;
      if (r[j] === 'near' && sawMiss) assert.fail(g + '/' + a + ' lit out of order');
    }
    if (lit !== Math.min(g.split(ch).length, a.split(ch).length) - 1) assert.fail(g + '/' + a + ' count of ' + ch);
  }
}

// ---- hard mode
assert.strictEqual(F.hardError('crane', ['skate'], 'stave'), '1st letter must be S');
assert.strictEqual(F.hardError('stave', ['skate'], 'stave'), '');
assert.strictEqual(F.hardError('spiel', ['sheet'], 'steel'), '3rd letter must be E');
assert.strictEqual(F.hardError('sweep', ['sheet'], 'steel'), 'Guess must contain T');
assert.strictEqual(F.hardError('spend', ['eerie'], 'beech'), '2nd letter must be E');
assert.strictEqual(F.hardError('bench', ['eerie'], 'beech'), 'Guess must contain 2 Es');

// ---- one word a day, no skips or repeats across clock changes, for two years
assert.strictEqual(F.dayNumber(new Date(2026, 11, 24, 0, 0, 1)), 1);
assert.strictEqual(F.dayNumber(new Date(2026, 11, 24, 23, 59, 59)), 1);
for (var d = 0; d < 730; d++) {
  assert.strictEqual(F.dayNumber(new Date(2026, 11, 24 + d, 0, 30)), d + 1);
  assert.strictEqual(F.dayNumber(new Date(2026, 11, 24 + d, 23, 30)), d + 1);
}
assert.strictEqual(F.answerFor(1, W.answers), W.answers[0]);
assert.strictEqual(F.answerFor(W.answers.length + 1, W.answers), W.answers[0]);

console.log('Five Hole OK: ' + W.answers.length + ' answers, ' + dict.size + ' legal guesses');
