/* Line Change: sixteen words, four lines of four. One puzzle a day, the same
   for everybody. Puzzles are in line-change-puzzles.js. Prototype for the
   hidden Scout Elite Arcade. */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  var ALL = window.LINE_CHANGE_PUZZLES;
  var DAY = Arcade.dayNumber(2026, 12, 24);                 // puzzle 1 ran on December 24, 2026
  var TODAY = ((DAY - 1) % ALL.length + ALL.length) % ALL.length;
  var SAVE = 'line-change-day', MISTAKES = 4;
  var SQUARES = ['\uD83D\uDFE8', '\uD83D\uDFE6', '\u2B1C', '\uD83D\uDFE5'];

  var puzzle, daily, groups, tiles, picked, solved, guesses, left, busy;

  function parse(line) {
    return line.split(' | ').map(function (g) {
      var at = g.indexOf(': ');
      return { title: g.slice(0, at), words: g.slice(at + 2).split(', ') };
    });
  }
  function shuffle(list, rand) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = list[i];
      list[i] = list[j];
      list[j] = t;
    }
    return list;
  }
  function groupOf(word) {
    for (var i = 0; i < 4; i++) if (groups[i].words.indexOf(word) >= 0) return i;
    return -1;
  }
  function over() { return solved.length === 4 || left === 0; }

  function load(n, isDaily) {
    puzzle = n;
    daily = isDaily;
    groups = parse(ALL[n]);
    picked = [];
    solved = [];
    guesses = [];
    left = MISTAKES;
    busy = false;
    tiles = shuffle(groups[0].words.concat(groups[1].words, groups[2].words, groups[3].words), Arcade.seededRand(n * 97 + 11));
    var old = daily && Arcade.recall(SAVE, null);
    if (old && old.day === DAY) old.guesses.forEach(function (g) { play(g, true); });
    say(over() ? '' : 'Find four words that go together.');
    draw();
  }

  function play(words, quiet) {
    var ids = words.map(groupOf), counts = [0, 0, 0, 0];
    ids.forEach(function (g) { counts[g]++; });
    guesses.push(words);
    if (counts[ids[0]] === 4) {
      solved.push(ids[0]);
      tiles = tiles.filter(function (w) { return words.indexOf(w) < 0; });
    } else {
      left--;
      if (!quiet) say(Math.max.apply(null, counts) === 3 ? 'One away.' : 'Not a line.');
    }
    if (left === 0) { // show the ones you missed
      [0, 1, 2, 3].forEach(function (g) { if (solved.indexOf(g) < 0) solved.push(g); });
      tiles = [];
    }
    return counts[ids[0]] === 4;
  }

  function submit() {
    if (picked.length !== 4 || over() || busy) return;
    var key = picked.slice().sort().join();
    if (guesses.some(function (g) { return g.slice().sort().join() === key; })) { say('You already tried that line.'); return; }
    Arcade.trackPlay('line-change');
    var right = play(picked, false);
    Arcade.vibrate(right ? 20 : 50);
    if (daily) Arcade.store(SAVE, { day: DAY, guesses: guesses });
    if (right) { picked = []; say(over() ? '' : 'That line works.'); }
    if (over()) {
      picked = [];
      say('');
      Arcade.trackDone('line-change', { won: left > 0, mistakes: MISTAKES - left, daily: daily });
    } else if (!right) {
      busy = true;
      $('board').classList.add('is-wrong');
      setTimeout(function () { busy = false; $('board').classList.remove('is-wrong'); }, 420);
    }
    draw();
  }

  // How wide a word's longest part is, in ems, so its tile can size the type to fit.
  var ruler = document.createElement('canvas').getContext('2d');
  function widest(word) {
    ruler.font = '800 100px Inter, sans-serif';
    return Math.max.apply(null, word.split(' ').map(function (s) { return ruler.measureText(s).width / 100; }));
  }

  function say(text) { $('say').textContent = text; }

  function draw() {
    var html = solved.map(function (g) {
      return '<div class="lc-line lc-line--' + g + '"><strong>' + groups[g].title + '</strong><span>' + groups[g].words.join(', ') + '</span></div>';
    }).join('');
    html += tiles.map(function (w) {
      return '<button type="button" class="lc-word" style="--w:' + widest(w).toFixed(2) + '" data-word="' + w +
        '" aria-pressed="' + (picked.indexOf(w) >= 0) + '">' + w + '</button>';
    }).join('');
    $('board').innerHTML = html;
    $('left').textContent = over() && left === 0 ? 0 : left;
    $('number').textContent = daily ? '#' + (puzzle + 1) : 'Extra';
    $('submit').disabled = picked.length !== 4;
    $('clear').disabled = !picked.length;
    $('playing').hidden = over();
    $('finished').hidden = !over();
    if (over()) {
      var missed = MISTAKES - left;
      $('result').textContent = left === 0 ? 'Out of mistakes. The lines are on the board.'
        : missed === 0 ? 'Perfect. All four lines, no mistakes.' : 'All four lines, ' + missed + (missed === 1 ? ' mistake.' : ' mistakes.');
      $('share').hidden = !daily;
    }
  }

  $('board').addEventListener('click', function (e) {
    var b = e.target.closest('[data-word]');
    if (!b || busy) return;
    var w = b.getAttribute('data-word'), at = picked.indexOf(w);
    if (at >= 0) picked.splice(at, 1);
    else if (picked.length < 4) picked.push(w);
    // update in place so keyboard focus stays on the word
    b.setAttribute('aria-pressed', picked.indexOf(w) >= 0);
    $('submit').disabled = picked.length !== 4;
    $('clear').disabled = !picked.length;
  });
  $('submit').addEventListener('click', submit);
  $('clear').addEventListener('click', function () { picked = []; draw(); });
  $('mix').addEventListener('click', function () { shuffle(tiles, Math.random); draw(); });
  $('extra').addEventListener('click', function () {
    var n;
    do { n = Math.floor(Math.random() * ALL.length); } while (n === TODAY || n === puzzle);
    load(n, false);
  });
  $('share').addEventListener('click', function () {
    var btn = this;
    var text = 'Line Change #' + (puzzle + 1) + '\n' + guesses.map(function (g) {
      return g.map(function (w) { return SQUARES[groupOf(w)]; }).join('');
    }).join('\n') + '\nscout-elite.com/arcade/line-change/';
    function copied(ok) {
      btn.textContent = ok ? 'Copied' : 'Could not copy';
      setTimeout(function () { btn.textContent = 'Copy result'; }, 1600);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { copied(true); }, function () { copied(false); });
    else copied(false);
  });

  load(TODAY, true);
  if (document.fonts && document.fonts.load) document.fonts.load('800 20px Inter').then(draw, function () {});
})();
