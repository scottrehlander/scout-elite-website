/* Rink Lot: slide the cars out of the way so the team van can leave. Levels are
   in rink-lot-levels.js. Prototype for the hidden Scout Elite Arcade. */
(function () {
  'use strict';

  var P = Kit.P, N = 6, T = 54, X0 = 14, Y0 = 34, W = 360, H = 382;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);
  function $(id) { return document.getElementById(id); }
  var LEVELS = window.RINK_LOT_LEVELS;
  var PAINT = ['#d7dde1', '#c02a39', '#5b6874', '#1f8a4c', '#e08b2c', '#8d98a1', '#2b343d', '#b9a27a', '#7a3b3b', '#3f6f63', '#a8b7c1', '#6b5b45'];

  var level = Math.min(LEVELS.length - 1, Arcade.recall('rink-lot-at', 0)), cars, moves, held, picked, state, exit;
  var done = Arcade.recall('rink-lot-done', {});

  function load(n) {
    level = (n + LEVELS.length) % LEVELS.length;
    Arcade.store('rink-lot-at', level);
    var map = LEVELS[level].map, seen = {};
    cars = [];
    for (var i = 0; i < map.length; i++) {
      var ch = map.charAt(i);
      if (ch === '.') continue;
      var x = i % N, y = Math.floor(i / N);
      if (!seen[ch]) cars.push(seen[ch] = { id: ch, x: x, y: y, len: 1, across: false });
      else { seen[ch].len++; if (y === seen[ch].y) seen[ch].across = true; }
    }
    cars.sort(function (a, b) { return a.id < b.id ? -1 : 1; }); // A, the van, is first
    moves = exit = 0;
    held = null;
    picked = 0;
    state = 'playing';
    $('overlay').hidden = true;
    hud();
  }
  function hud() {
    $('level').textContent = (level + 1) + '/' + LEVELS.length;
    $('moves').textContent = moves;
    $('par').textContent = LEVELS[level].par;
    $('done').textContent = done[level] ? 'Your best here: ' + done[level] + ' moves.' : '';
  }

  function taken(x, y, except) {
    return cars.some(function (c) {
      return c !== except && (c.across ? y === c.y && x >= c.x && x < c.x + c.len : x === c.x && y >= c.y && y < c.y + c.len);
    });
  }
  // how far a car can roll each way, in squares
  function room(c) {
    var back = 0, ahead = 0;
    if (c.across) {
      while (c.x - back - 1 >= 0 && !taken(c.x - back - 1, c.y, c)) back++;
      while (c.x + c.len + ahead < N && !taken(c.x + c.len + ahead, c.y, c)) ahead++;
    } else {
      while (c.y - back - 1 >= 0 && !taken(c.x, c.y - back - 1, c)) back++;
      while (c.y + c.len + ahead < N && !taken(c.x, c.y + c.len + ahead, c)) ahead++;
    }
    return [-back, ahead];
  }

  function settle(c, by) {
    if (!by) return;
    if (c.across) c.x += by; else c.y += by;
    moves++;
    Arcade.trackPlay('rink-lot');
    Arcade.vibrate(8);
    hud();
    if (c.id === 'A' && c.x + c.len === N) win();
  }

  function win() {
    state = 'leaving';
    var par = LEVELS[level].par, old = done[level];
    if (!old || moves < old) done[level] = moves;
    Arcade.store('rink-lot-done', done);
    Arcade.trackDone('rink-lot', { level: level + 1, moves: moves, par: par });
    setTimeout(function () {
      if (state !== 'leaving') return;
      state = 'won';
      hud();
      $('overlay-title').textContent = 'On the road';
      Arcade.endScore(moves);
      $('overlay-msg').textContent = moves <= par ? 'Moves. Nobody can do it in fewer.' : 'Moves. It can be done in ' + par + '.';
      $('overlay').hidden = false;
    }, 1000);
  }

  Arcade.onDrag(canvas, W, H, {
    down: function (p) {
      if (state !== 'playing') return;
      var x = Math.floor((p.x - X0) / T), y = Math.floor((p.y - Y0) / T);
      cars.forEach(function (c, i) {
        if (c.across ? y === c.y && x >= c.x && x < c.x + c.len : x === c.x && y >= c.y && y < c.y + c.len) {
          held = { car: c, from: c.across ? p.x : p.y, room: room(c), by: 0 };
          picked = i;
        }
      });
    },
    move: function (p) {
      if (!held) return;
      var by = ((held.car.across ? p.x : p.y) - held.from) / T;
      held.by = Math.max(held.room[0], Math.min(held.room[1], by));
    },
    up: function () {
      if (!held) return;
      var h = held;
      held = null;
      settle(h.car, Math.round(h.by));
    }
  });
  function nudge(dx, dy) {
    if (state !== 'playing' || held) return;
    var c = cars[picked], d = c.across ? dx : dy, r = room(c);
    if (d && d >= r[0] && d <= r[1]) settle(c, d);
  }
  Arcade.onKey(['ArrowLeft'], function () { nudge(-1, 0); });
  Arcade.onKey(['ArrowRight'], function () { nudge(1, 0); });
  Arcade.onKey(['ArrowUp'], function () { nudge(0, -1); });
  Arcade.onKey(['ArrowDown'], function () { nudge(0, 1); });
  Arcade.onKey([' '], function () { if (state === 'playing') picked = (picked + 1) % cars.length; });
  Arcade.onKey(['Enter'], function () { if (state === 'won') load(level + 1); });

  $('overlay-btn').addEventListener('click', function () { this.blur(); load(level + 1); });
  $('prev').addEventListener('click', function () { this.blur(); load(level - 1); });
  $('again').addEventListener('click', function () { this.blur(); load(level); });
  $('next').addEventListener('click', function () { this.blur(); load(level + 1); });

  function drawLot() {
    Kit.ice(ctx, W, H, 0, 0);                                      // snowbanks
    var r = Arcade.seededRand(9);
    for (var i = 0; i < 46; i++) {
      Kit.circ(ctx, r() * W, i % 2 ? 6 + r() * 14 : H - 4 - r() * 8, 7 + r() * 9, i % 3 ? '#ffffff' : '#dfeaf1');
    }
    ctx.fillStyle = '#4a545c';
    ctx.fillRect(X0 - 4, Y0 - 4, N * T + 8, N * T + 8);
    ctx.fillRect(X0 + N * T, Y0 + 2 * T, W, T);                    // the way out
    for (i = 0; i <= N; i++) for (var j = 0; j <= N; j++) {
      Kit.line(ctx, X0 + i * T - 4, Y0 + j * T, X0 + i * T + 4, Y0 + j * T, 'rgba(255,255,255,.35)', 2);
      Kit.line(ctx, X0 + i * T, Y0 + j * T - 4, X0 + i * T, Y0 + j * T + 4, 'rgba(255,255,255,.35)', 2);
    }
    ctx.beginPath();
    var ex = W - 5, ey = Y0 + 2.5 * T;
    ctx.moveTo(ex - 13, ey - 11); ctx.lineTo(ex, ey); ctx.lineTo(ex - 13, ey + 11);
    ctx.strokeStyle = P.yellow;
    ctx.lineWidth = 5;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function drawVan(x, y, w, h) {
    Kit.car(ctx, x, y, w, h, P.blue);
    Kit.box(ctx, x + w * 0.27, y + 10, w * 0.4, h - 20, 4, P.white);
    Kit.puck(ctx, x + w * 0.47, y + h / 2 - 1, 8);
  }

  Arcade.loop(function (dt) {
    if (state === 'leaving' || state === 'won') exit += dt * 260;
    drawLot();
    cars.forEach(function (c, i) {
      var by = held && held.car === c ? held.by * T : 0;
      var x = X0 + c.x * T + 4 + (c.across ? by : 0), y = Y0 + c.y * T + 6 + (c.across ? 0 : by - 2);
      var w = (c.across ? c.len * T : T) - 8, h = (c.across ? T : c.len * T) - 12 + (c.across ? 0 : 4);
      if (!c.across) { x += 2; w -= 4; }
      if (i === picked && state === 'playing') Kit.box(ctx, x - 3, y - 3, w + 6, h + 6, 13, P.yellow);
      if (c.id === 'A') drawVan(x + exit, y, w, h);
      else Kit.car(ctx, x, y, w, h, PAINT[(i - 1) % PAINT.length]);
    });
  });

  load(level);
})();
