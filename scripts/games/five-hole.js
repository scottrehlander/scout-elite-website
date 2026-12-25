/* Five Hole: one five-letter word a day, hockey-heavy, six guesses, standard rules.

   Everyone gets the same word, picked by the local date (puzzle #1 is
   2026-12-24). Any real five-letter word is a legal guess; the words live in
   five-hole-words.js. Progress, stats and streak are saved on the device.

   In node this file exports its rules for the checks in
   'Reference Material/five-hole-check.js'. */
(function (root) {
  'use strict';

  var LEN = 5, ROWS = 6;
  var FIRST_DAY = [2026, 11, 24]; // puzzle #1 (month is 0-based)

  // ---- rules (pure, no DOM)

  /* Letters in the right spot first. Then, left to right, each letter of the
     answer that is still unclaimed can pay for one misplaced letter, so a
     doubled guess never lights up more often than the answer has it. */
  function score(guess, answer) {
    var res = [], left = {}, i;
    for (i = 0; i < LEN; i++) {
      if (guess[i] === answer[i]) res[i] = 'hit';
      else { res[i] = 'miss'; left[answer[i]] = (left[answer[i]] || 0) + 1; }
    }
    for (i = 0; i < LEN; i++) {
      if (res[i] !== 'hit' && left[guess[i]] > 0) { res[i] = 'near'; left[guess[i]]--; }
    }
    return res;
  }

  function count(word, ch) { return word.split(ch).length - 1; }

  /* Hard mode: every hint shown so far has to be used. Returns what is wrong
     with the guess, or '' when it is fine. */
  function hardError(guess, rows, answer) {
    var nth = ['1st', '2nd', '3rd', '4th', '5th'];
    for (var r = 0; r < rows.length; r++) {
      var marks = score(rows[r], answer), need = {}, i;
      for (i = 0; i < LEN; i++) {
        if (marks[i] === 'hit' && guess[i] !== rows[r][i]) {
          return nth[i] + ' letter must be ' + rows[r][i].toUpperCase();
        }
        if (marks[i] !== 'miss') need[rows[r][i]] = (need[rows[r][i]] || 0) + 1;
      }
      for (var ch in need) {
        if (count(guess, ch) < need[ch]) {
          return 'Guess must contain ' + (need[ch] > 1 ? need[ch] + ' ' + ch.toUpperCase() + 's' : ch.toUpperCase());
        }
      }
    }
    return '';
  }

  // counted in calendar days, so clock changes never skip or repeat a word
  function dayNumber(date) {
    var d = date || new Date();
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) -
      Date.UTC(FIRST_DAY[0], FIRST_DAY[1], FIRST_DAY[2])) / 864e5) + 1;
  }

  function answerFor(n, answers) {
    return answers[(((n - 1) % answers.length) + answers.length) % answers.length];
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { score: score, hardError: hardError, dayNumber: dayNumber, answerFor: answerFor };
    return;
  }

  // ---- words and saved progress
  var ANSWERS = root.FIVE_HOLE_WORDS.answers;
  var legal = {};
  for (var gi = 0; gi < root.FIVE_HOLE_WORDS.guesses.length; gi += LEN) {
    legal[root.FIVE_HOLE_WORDS.guesses.substr(gi, LEN)] = true;
  }

  var STORE_KEY = 'five-hole';
  // { hard, day: { n, rows, cur, hard }, stats: { played, won, streak, max, last, dist } }
  var save = Arcade.recall(STORE_KEY, null) || {};
  if (!save.stats) save.stats = { played: 0, won: 0, streak: 0, max: 0, last: 0, dist: [0, 0, 0, 0, 0, 0] };

  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WORDS_FOR = { hit: 'correct spot', near: 'wrong spot', miss: 'not in the word' };
  var CHEERS = ['Bar down!', 'Top shelf!', 'Five hole!', 'Nice snipe!', 'Greasy goal!', 'Buzzer beater!'];

  // ---- page
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }

  var stage = $('fh-stage'), home = $('fh');
  var board = el('div', 'fh-board', home), rowEls = [], tiles = [];
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Guesses');
  for (var y = 0; y < ROWS; y++) {
    rowEls[y] = el('div', 'fh-row', board);
    tiles[y] = [];
    for (var x = 0; x < LEN; x++) {
      tiles[y][x] = el('div', 'fh-tile', rowEls[y]);
      tiles[y][x].setAttribute('role', 'img');
    }
  }
  var toast = el('div', 'fh-toast', home);
  toast.setAttribute('role', 'status');
  var keyboard = el('div', 'letter-keys', home), keyEls = {};
  ['qwertyuiop', 'asdfghjkl', '+zxcvbnm-'].forEach(function (line) {
    var row = el('div', '', keyboard);
    line.split('').forEach(function (ch) {
      var wide = ch === '+' || ch === '-';
      var b = el('button', 'letter-key' + (wide ? ' letter-key--wide' : ''), row);
      b.type = 'button';
      b.setAttribute('data-k', ch === '+' ? 'Enter' : ch === '-' ? 'Backspace' : ch);
      b.textContent = ch === '+' ? 'Enter' : ch === '-' ? '⌫' : ch.toUpperCase();
      if (ch === '-') b.setAttribute('aria-label', 'Delete');
      if (!wide) keyEls[ch] = b;
    });
  });
  var panel = el('div', 'fh-panel', home);
  panel.hidden = true;

  /* On a phone the board and keys take whatever height is left on screen, so
     nothing you need is under the fold. The floor keeps tiles tappable. */
  function fit() {
    if (window.innerWidth > 768) { stage.style.height = ''; return; }
    var top = stage.getBoundingClientRect().top + (window.scrollY || 0);
    stage.style.height = Math.max(380, Math.min(window.innerHeight - top - 8, 760)) + 'px';
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);

  // ---- state
  var mode, g, busy = false, toastTimer;
  // g: { n, answer, rows: [guesses], cur: letters typed, hard }

  function won() { return g.rows[g.rows.length - 1] === g.answer; }
  function done() { return won() || g.rows.length === ROWS; }

  function persist() {
    if (mode === 'daily') save.day = { n: g.n, rows: g.rows, cur: g.cur, hard: g.hard };
    Arcade.store(STORE_KEY, save);
  }

  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 1500);
  }

  // ---- drawing
  function paintTile(t, ch, mark) {
    t.textContent = ch ? ch.toUpperCase() : '';
    t.className = 'fh-tile' + (mark ? ' ' + mark : ch ? ' typed' : '');
    t.setAttribute('aria-label', ch ? ch.toUpperCase() + (mark ? ', ' + WORDS_FOR[mark] : '') : 'empty');
  }

  function paintTyping() {
    if (g.rows.length < ROWS) tiles[g.rows.length].forEach(function (t, i) { paintTile(t, g.cur[i]); });
  }

  function paintKeys() {
    var rank = { miss: 1, near: 2, hit: 3 }, best = {};
    g.rows.forEach(function (row) {
      score(row, g.answer).forEach(function (m, i) {
        if ((rank[best[row[i]]] || 0) < rank[m]) best[row[i]] = m;
      });
    });
    Object.keys(keyEls).forEach(function (ch) {
      keyEls[ch].className = 'letter-key' + (best[ch] ? ' ' + best[ch] : '');
      keyEls[ch].setAttribute('aria-label', ch.toUpperCase() + (best[ch] ? ', ' + WORDS_FOR[best[ch]] : ''));
    });
  }

  function paintHud() {
    $('fh-guess').textContent = g.rows.length + '/' + ROWS;
    $('fh-mode').textContent = mode === 'daily' ? 'Puzzle' : 'Mode';
    $('fh-num').textContent = mode === 'daily' ? '#' + g.n : 'Practice';
    $('fh-streak').textContent = save.stats.streak;
  }

  function paintAll() {
    tiles.forEach(function (row, y) {
      var guess = g.rows[y], marks = guess && score(guess, g.answer);
      row.forEach(function (t, i) { paintTile(t, guess && guess[i], marks && marks[i]); });
    });
    paintTyping();
    paintKeys();
    paintHud();
  }

  // ---- panels
  function openPanel(html) {
    panel.innerHTML = '<button class="fh-close" type="button" data-do="close" aria-label="Close">✕</button>' + html;
    panel.hidden = false;
  }

  function untilNext() {
    var now = new Date();
    var ms = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
    return Math.floor(ms / 36e5) + 'h ' + Math.floor(ms / 6e4) % 60 + 'm';
  }

  function showStats() {
    var s = save.stats, top = Math.max.apply(null, s.dist.concat(1)), over = done();
    var today = mode === 'daily' && over && won() ? g.rows.length : 0;
    openPanel(
      (over
        ? '<h2>' + (won() ? CHEERS[g.rows.length - 1] : 'Off the post') + '</h2><p>The word was <b>' + g.answer.toUpperCase() + '</b></p>'
        : '<h2>Your stats</h2>') +
      '<div class="fh-nums">' + [
        ['Played', s.played], ['Win %', s.played ? Math.round(100 * s.won / s.played) : 0],
        ['Streak', s.streak], ['Best', s.max]
      ].map(function (p) { return '<span><b>' + p[1] + '</b>' + p[0] + '</span>'; }).join('') + '</div>' +
      '<div class="fh-dist" aria-label="Wins by number of guesses">' + s.dist.map(function (v, i) {
        return '<div><i>' + (i + 1) + '</i><span' + (today === i + 1 ? ' class="is-today"' : '') +
          ' style="width:' + (8 + 92 * v / top) + '%">' + v + '</span></div>';
      }).join('') + '</div>' +
      (over ? '<button class="game-btn" type="button" data-do="share">Copy result</button>' : '') +
      '<button class="game-btn game-btn--ghost" type="button" data-do="practice">' +
        (mode === 'practice' && over ? 'Another practice word' : 'Practice word') + '</button>' +
      (mode === 'practice'
        ? '<button class="game-btn game-btn--ghost" type="button" data-do="daily">Back to today</button>'
        : '<p>Next puzzle in ' + untilNext() + '</p>'));
  }

  function example(word, at, mark) {
    return '<div class="fh-example">' + word.split('').map(function (ch, i) {
      return '<span class="fh-tile ' + (i === at ? mark : 'typed') + '">' + ch + '</span>';
    }).join('') + '</div>';
  }

  function showHelp() {
    var tooLate = g.rows.length && !g.hard && !done();
    openPanel('<h2>How to play</h2>' +
      '<p>Find the word in six guesses. Expect plenty of hockey, but any real five-letter word is a legal guess.</p>' +
      example('GLIDE', 0, 'hit') + '<p><b>G</b> is in the right spot.</p>' +
      example('RIVAL', 2, 'near') + '<p><b>V</b> is in the word, wrong spot.</p>' +
      example('BENCH', 3, 'miss') + '<p><b>C</b> is not in the word.</p>' +
      '<p>Doubles count: guess two Es when the word has one, and only one lights up.</p>' +
      '<label class="fh-hard"><input type="checkbox" id="fh-hard"' + (save.hard ? ' checked' : '') +
        (tooLate ? ' disabled' : '') + '> Hard mode: you must use every hint' +
        (tooLate ? ' (turn it on before your first guess)' : '') + '</label>');
  }

  function shareText() {
    var icon = { hit: '🟩', near: '🟨', miss: '⬛' };
    return 'Five Hole ' + (mode === 'daily' ? '#' + g.n : 'practice') + ' ' +
      (won() ? g.rows.length : 'X') + '/' + ROWS + (g.hard ? '*' : '') + '\n\n' +
      g.rows.map(function (r) {
        return score(r, g.answer).map(function (m) { return icon[m]; }).join('');
      }).join('\n') + '\n\nhttps://scout-elite.com/five-hole';
  }

  function share() {
    var text = shareText();
    function fallback() {
      var ta = el('textarea', '', document.body), ok = false;
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      ta.select();
      try { ok = document.execCommand('copy'); } catch (err) { /* handled below */ }
      document.body.removeChild(ta);
      say(ok ? 'Copied. Paste it anywhere.' : 'Could not copy here');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { say('Copied. Paste it anywhere.'); }, fallback);
    } else fallback();
  }

  // ---- play
  function start(newMode) {
    mode = newMode;
    busy = false;
    panel.hidden = true;
    rowEls.forEach(function (r) { r.classList.remove('win', 'shake'); });
    if (mode === 'daily') {
      var n = dayNumber(), d = save.day && save.day.n === n ? save.day : null;
      g = {
        n: n, answer: answerFor(n, ANSWERS), rows: d ? d.rows : [],
        cur: d ? d.cur || '' : '', hard: d ? !!d.hard : !!save.hard
      };
      // a day went by without a win: the streak is over
      if (save.stats.streak && save.stats.last < n - 1) { save.stats.streak = 0; Arcade.store(STORE_KEY, save); }
    } else {
      g = { n: 0, answer: ANSWERS[Math.floor(Math.random() * ANSWERS.length)], rows: [], cur: '', hard: !!save.hard };
    }
    paintAll();
    if (done()) showStats();
  }

  function finish() {
    var s = save.stats;
    if (mode === 'daily' && s.last !== g.n) {
      s.played++;
      if (won()) {
        s.won++;
        s.dist[g.rows.length - 1]++;
        s.streak = s.last === g.n - 1 ? s.streak + 1 : 1;
        s.max = Math.max(s.max, s.streak);
      } else s.streak = 0;
      s.last = g.n;
    }
    Arcade.trackDone('five-hole', { mode: mode, puzzle: g.n, won: won(), guesses: g.rows.length, hard: g.hard });
  }

  function reject(msg) {
    say(msg);
    var row = rowEls[g.rows.length];
    row.classList.remove('shake');
    void row.offsetWidth; // restart the animation
    row.classList.add('shake');
  }

  function submit() {
    var word = g.cur;
    if (word.length < LEN) return reject('Not enough letters');
    if (!legal[word]) return reject('Not in word list');
    var err = g.hard && hardError(word, g.rows, g.answer);
    if (err) return reject(err);

    var y = g.rows.length, marks = score(word, g.answer), round = g;
    busy = true;
    g.rows.push(word);
    g.cur = '';
    if (done()) finish();
    persist(); // saved before the reveal, so closing the tab cannot undo a guess

    function after(ms, fn) { setTimeout(function () { if (g === round) fn(); }, calm ? 0 : ms); }
    function flip(i) {
      if (i === LEN) return after(120, settle);
      tiles[y][i].classList.add('flip-out');
      after(170, function () {
        paintTile(tiles[y][i], word[i], marks[i]);
        tiles[y][i].classList.add('flip-in');
        after(150, function () { flip(i + 1); });
      });
    }
    function settle() {
      paintKeys();
      paintHud();
      busy = false;
      if (!done()) return;
      if (won()) rowEls[y].classList.add('win');
      say(won() ? 'Goal!' : g.answer.toUpperCase());
      Arcade.vibrate(won() ? 60 : 20);
      setTimeout(function () { if (g === round) showStats(); }, 1300);
    }
    flip(0);
  }

  // returns true when the key belonged to the game
  function press(k) {
    var ours = /^([a-z]|Enter|Backspace)$/i.test(k);
    if (!panel.hidden) {
      if (k !== 'Escape') return false;
      panel.hidden = true;
      return true;
    }
    if (!ours) return false;
    if (busy || done()) return true;
    if (k === 'Enter') submit();
    else {
      if (k === 'Backspace') g.cur = g.cur.slice(0, -1);
      else if (g.cur.length < LEN) { Arcade.trackPlay('five-hole'); g.cur += k.toLowerCase(); }
      paintTyping();
      persist();
    }
    return true;
  }

  // ---- input
  keyboard.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-k]');
    if (!b || e.button > 0) return;
    e.preventDefault(); // no focus change, no double-tap zoom
    b.classList.add('is-down');
    setTimeout(function () { b.classList.remove('is-down'); }, 110);
    press(b.getAttribute('data-k'));
  });
  // screen readers and keyboard focus click without a pointer
  keyboard.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]');
    if (b && e.detail === 0) press(b.getAttribute('data-k'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // Enter and space on a focused button press that button
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('button, a, input, summary')) return;
    if (press(e.key)) e.preventDefault();
  });

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]');
    if (!b) return;
    var what = b.getAttribute('data-do');
    if (what === 'close') panel.hidden = true;
    else if (what === 'share') share();
    else start(what);
  });
  panel.addEventListener('change', function (e) {
    if (e.target.id !== 'fh-hard') return;
    save.hard = e.target.checked;
    if (!done()) g.hard = save.hard;
    persist();
  });
  // drop focus from the title buttons so Enter goes back to submitting guesses
  $('fh-stats').addEventListener('click', function () { this.blur(); showStats(); });
  $('fh-help').addEventListener('click', function () { this.blur(); showHelp(); });

  // a tab left open overnight moves on to the new word, unless mid-puzzle
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && mode === 'daily' && g.n !== dayNumber() && (done() || !g.rows.length)) start('daily');
  });

  start('daily');
})(typeof window !== 'undefined' ? window : this);
