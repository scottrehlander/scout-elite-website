/* Cross the Ice: hop the team bear up an endless rink. Painted lines are safe,
   open ice has traffic. Prototype for the hidden Scout Elite Arcade. */
(function () {
  'use strict';

  var P = Kit.P, W = 360, H = 520, T = 40, COLS = 9, FLOOR = H - 100;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);
  var scoreEl = document.getElementById('score');

  // half: how wide it is from the middle, for bumping into
  var KIND = {
    skater: { half: 14, gap: [120, 175], speed: [48, 88] },
    puck: { half: 7, gap: [230, 330], speed: [190, 250] },
    zamboni: { half: 25, gap: [200, 260], speed: [34, 52] }
  };

  var rows, bear, cam, best, clock, moving, lastSafe;
  var pops = Kit.pops();

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function addRow() {
    var n = rows.length, row;
    var run = Math.min(4, 1 + Math.floor(n / 14));           // most traffic lanes in a row
    if (n < 3 || n - lastSafe > run || (n - lastSafe > 1 && Math.random() < 0.4)) {
      row = { safe: true, color: Math.random() < 0.3 ? P.red : P.blue, cones: [] };
      if (n > 3 && lastSafe !== n - 1) {
        for (var c = 0; c < COLS; c++) if (Math.random() < 0.2 && row.cones.length < 4) row.cones.push(c);
      }
      lastSafe = n;
    } else {
      var roll = Math.random();
      var name = n > 12 && roll < 0.2 ? 'puck' : n > 6 && roll < 0.42 ? 'zamboni' : 'skater';
      var k = KIND[name], gap = rnd(k.gap[0], k.gap[1]);
      var count = Math.ceil((W + 120) / gap);
      row = {
        kind: name, half: k.half, gap: gap, span: count * gap, count: count,
        team: Math.random() < 0.6 ? 'red' : 'blue', off: Math.random() * 500,
        v: rnd(k.speed[0], k.speed[1]) * (1 + Math.min(n, 90) * 0.007) * (Math.random() < 0.5 ? -1 : 1)
      };
    }
    rows.push(row);
  }

  function carX(row, i) { // everything in a lane goes round and round
    var x = (row.off + i * row.gap + row.v * clock) % row.span;
    return (x < 0 ? x + row.span : x) - 60;
  }

  function reset() {
    rows = [];
    lastSafe = 0;
    clock = 0;
    cam = 0;
    best = 0;
    moving = false;
    bear = { col: 4, row: 1, x: 4 * T + T / 2, y: 1, fromX: 0, fromY: 0, t: 1, ang: 0, next: null };
    while (rows.length < 20) addRow();
    pops.clear();
    scoreEl.textContent = '0';
  }

  function hop(dx, dy) {
    if (!round.playing) return;
    if (bear.t < 1) { bear.next = [dx, dy]; return; }
    Arcade.trackPlay('cross-the-ice');
    moving = true;
    bear.ang = Math.atan2(dx, dy);
    var col = bear.col + dx, row = bear.row + dy;
    if (col < 0 || col >= COLS || row < 0) return;
    if (rows[row].safe && rows[row].cones.indexOf(col) >= 0) return;
    bear.fromX = bear.x;
    bear.fromY = bear.y;
    bear.col = col;
    bear.row = row;
    bear.t = 0;
    if (row - 1 > best) {
      best = row - 1;
      scoreEl.textContent = best;
      if (best % 25 === 0) pops.add(best + ' rows', 180, 200, P.yellow, 32);
    }
  }

  var HIT = { skater: 'Bowled over', puck: 'Took a puck', zamboni: 'Flattened by the Zamboni' };
  function done(title) {
    round.over({ score: best, title: title, msg: best === 1 ? 'Row crossed.' : 'Rows crossed.', button: 'Hop again' });
  }

  var round = Arcade.rounds({ slug: 'cross-the-ice', start: reset });

  var from = null;
  function swipe(p, least) {
    var dx = p.x - from.x, dy = p.y - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < least) return false;
    if (Math.abs(dx) > Math.abs(dy)) hop(dx > 0 ? 1 : -1, 0);
    else hop(0, dy > 0 ? -1 : 1);
    return true;
  }
  Arcade.onDrag(canvas, W, H, {
    down: function (p) { from = p; },
    move: function (p) { if (from && swipe(p, 26)) from = null; },
    up: function (p) {
      if (from && !swipe(p, 14)) hop(0, 1);
      from = null;
    }
  });
  Arcade.onKey(['ArrowUp', 'w', 'W', ' '], function () { hop(0, 1); });
  Arcade.onKey(['ArrowDown', 's', 'S'], function () { hop(0, -1); });
  Arcade.onKey(['ArrowLeft', 'a', 'A'], function () { hop(-1, 0); });
  Arcade.onKey(['ArrowRight', 'd', 'D'], function () { hop(1, 0); });

  function update(dt) {
    if (bear.t < 1) {
      bear.t = Math.min(1, bear.t + dt / 0.11);
      bear.x = bear.fromX + (bear.col * T + T / 2 - bear.fromX) * bear.t;
      bear.y = bear.fromY + (bear.row - bear.fromY) * bear.t;
      if (bear.t === 1 && bear.next) {
        var n = bear.next;
        bear.next = null;
        hop(n[0], n[1]);
      }
    }
    if (moving) cam += Math.min(0.95, 0.35 + best * 0.006) * dt; // the ice crew never stops
    cam += Math.max(0, bear.y - 3.5 - cam) * Math.min(1, dt * 5);
    while (rows.length < cam + 18) addRow();

    var row = rows[Math.round(bear.y)];
    if (!row.safe) {
      for (var i = 0; i < row.count; i++) {
        if (Math.abs(carX(row, i) - bear.x) < row.half + 10) { done(HIT[row.kind]); return; }
      }
    }
    if (bear.y < cam - 1.4) done('Swept off the ice');
  }

  function rowY(r) { return FLOOR - (r - cam) * T; }

  function draw(dt) {
    Kit.ice(ctx, W, H, cam * T, 30);
    var first = Math.max(0, Math.floor(cam) - 3), last = Math.min(rows.length - 1, first + 17), r, i;
    for (r = first; r <= last; r++) {
      if (!rows[r].safe) continue;
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = rows[r].color;
      ctx.fillRect(0, rowY(r) - 15, W, 30);
      ctx.globalAlpha = 1;
      rows[r].cones.forEach(function (c) {
        var x = c * T + T / 2, y = rowY(r);
        Kit.box(ctx, x - 13, y + 5, 28, 9, 3, P.shade);
        Kit.box(ctx, x - 13, y + 2, 26, 8, 3, '#d9570f');
        ctx.beginPath();
        ctx.moveTo(x - 8, y + 4); ctx.lineTo(x, y - 17); ctx.lineTo(x + 8, y + 4);
        ctx.fillStyle = '#f47b20';
        ctx.fill();
        Kit.line(ctx, x - 4, y - 5, x + 4, y - 5, P.white, 4);
      });
    }
    for (r = last; r >= first; r--) {
      var row = rows[r], y = rowY(r);
      if (Math.round(bear.y) === r) drawBear();
      if (row.safe) continue;
      for (i = 0; i < row.count; i++) {
        var x = carX(row, i);
        if (row.kind === 'skater') Kit.skater(ctx, x, y, { team: row.team, ang: row.v > 0 ? Math.PI / 2 : -Math.PI / 2, s: 0.82 });
        else if (row.kind === 'zamboni') Kit.zamboni(ctx, x, y, row.v > 0 ? 0 : Math.PI, 1.4);
        else {
          Kit.line(ctx, x - (row.v > 0 ? 34 : -34), y, x, y, 'rgba(20,26,32,.22)', 5);
          Kit.puck(ctx, x, y, 7);
        }
      }
    }
    pops.draw(ctx, dt, W);
  }

  function drawBear() {
    var lift = Math.sin(Math.min(1, bear.t) * Math.PI);
    ctx.save();
    ctx.translate(bear.x, rowY(bear.y) - lift * 9);
    ctx.rotate(bear.ang);
    Kit.mascot(ctx, 0, 0, 0.95 + lift * 0.14);
    ctx.restore();
  }

  reset();
  Arcade.loop(function (dt) {
    clock += dt;
    if (round.playing) update(dt);
    draw(dt);
  });
})();
