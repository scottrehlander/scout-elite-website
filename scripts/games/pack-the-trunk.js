/* Pack the Trunk: everything has to fit. One trunk a day, the same for
   everybody, plus as many extras as you like. Prototype for the hidden Scout
   Elite Arcade.

   Trunks are made by cutting a full one into pieces, so there is always a way. */
(function () {
  'use strict';

  var P = Kit.P, W = 360, H = 530;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);
  function $(id) { return document.getElementById(id); }

  var COLS = 6, ROWS = 5, T = 42, GX = 54, GY = 34, SMALL = 21;
  var SHELF_Y = 296, SLOT_W = 120, SLOT_H = 77;

  // shape: rows of cells. most: how many of it one trunk may hold.
  var GEAR = [
    { name: 'bag', shape: ['XXX', 'XXX'], color: P.blueLo, most: 1, odds: 5 },
    { name: 'bag', shape: ['XX', 'XX', 'XX'], color: P.blueLo, most: 1, odds: 4 },
    { name: 'sticks', shape: ['XXXXX'], color: '#b98a4a', most: 1, odds: 3 },
    { name: 'sticks', shape: ['XXXX'], color: '#b98a4a', most: 1, odds: 3 },
    { name: 'cooler', shape: ['XX', 'XX'], color: P.red, most: 1, odds: 3 },
    { name: 'stroller', shape: ['X.', 'XX', 'XX'], color: '#4a5b68', most: 1, odds: 7 },
    { name: 'stroller', shape: ['XX', '.X', '.X'], color: '#4a5b68', most: 1, odds: 7 },
    { name: 'chair', shape: ['X', 'X', 'X'], color: '#1f8a4c', most: 1, odds: 4 },
    { name: 'net', shape: ['XXX', 'X..'], color: '#d8653a', most: 1, odds: 7 },
    { name: 'net', shape: ['.XX', 'XX.'], color: '#d8653a', most: 1, odds: 7 },
    { name: 'skates', shape: ['XX'], color: '#20282f', most: 2, odds: 2 },
    { name: 'skates', shape: ['X', 'X'], color: '#20282f', most: 2, odds: 2 },
    { name: 'helmet', shape: ['X'], color: P.steel, most: 1, odds: 1 }
  ];
  GEAR.forEach(function (g) {
    g.cells = [];
    g.shape.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) if (row.charAt(x) === 'X') g.cells.push([x, y]);
    });
    g.w = g.shape[0].length;
    g.h = g.shape.length;
  });

  // Fill the trunk square by square with random gear, backing up when stuck.
  function makeTrunk(seed) {
    var rand = Arcade.seededRand(seed), full, used, out, tries;

    function fill() {
      if (tries++ > 4000) return false;
      var at = full.indexOf(0);
      if (at < 0) return out.length >= 7 && out.length <= 9;
      if (out.length >= 9) return false;
      var cx = at % COLS, cy = Math.floor(at / COLS);
      var order = GEAR.map(function (g) { return { g: g, k: Math.pow(rand(), 1 / g.odds) }; });
      order.sort(function (a, b) { return b.k - a.k; });
      for (var i = 0; i < order.length; i++) {
        var g = order[i].g;
        if ((used[g.name] || 0) >= g.most) continue;
        var ox = cx - g.cells[0][0], oy = cy - g.cells[0][1];
        var ok = g.cells.every(function (c) {
          var x = ox + c[0], y = oy + c[1];
          return x >= 0 && x < COLS && y < ROWS && !full[y * COLS + x];
        });
        if (!ok) continue;
        g.cells.forEach(function (c) { full[(oy + c[1]) * COLS + ox + c[0]] = 1; });
        used[g.name] = (used[g.name] || 0) + 1;
        out.push(g);
        if (fill()) return true;
        out.pop();
        used[g.name]--;
        g.cells.forEach(function (c) { full[(oy + c[1]) * COLS + ox + c[0]] = 0; });
      }
      return false;
    }
    do {
      full = [];
      for (var i = 0; i < COLS * ROWS; i++) full.push(0);
      used = {};
      out = [];
      tries = 0;
    } while (!fill());

    for (var n = out.length - 1; n > 0; n--) { // shuffle the driveway
      var j = Math.floor(rand() * (n + 1)), tmp = out[n];
      out[n] = out[j];
      out[j] = tmp;
    }
    return out.map(function (g, slot) { return { g: g, slot: slot, at: null }; });
  }

  var day = Arcade.dayKey(), daily = true, items = [], held = null, state = 'idle', time = 0, closing = 0;

  function load(seed) {
    items = makeTrunk(seed);
    held = null;
    closing = 0;
    time = 0;
    hud();
  }
  function hud() {
    $('packed').textContent = items.filter(function (i) { return i.at; }).length + '/' + items.length;
    $('time').textContent = Arcade.clockText(time);
    var b = Arcade.recall('pack-the-trunk-' + day, null);
    $('best').textContent = b ? Arcade.clockText(b) : '-:--';
  }
  function start() {
    state = 'playing';
    $('overlay').hidden = true;
    Arcade.endScore(null);
  }
  function extra() {
    daily = false;
    load(Math.floor(Math.random() * 1e9));
    start();
  }

  function finish() {
    state = 'done';
    Arcade.trackDone('pack-the-trunk', { seconds: Math.round(time), daily: daily });
    var old = Arcade.recall('pack-the-trunk-' + day, null), record = daily && (!old || time < old);
    if (record) Arcade.store('pack-the-trunk-' + day, Math.max(1, Math.floor(time)));
    hud();
    $('overlay-title').textContent = 'It all fits';
    $('overlay-msg').textContent = daily ? "Today's trunk is packed." + (record && old ? ' Your best yet.' : '') : 'Packed and ready to go.';
    $('overlay-btn').textContent = 'Pack another';
    Arcade.endScore(Arcade.clockText(time));
    Arcade.vibrate(40);
    setTimeout(function () { $('overlay').hidden = false; }, 900);
  }

  $('overlay-btn').addEventListener('click', function () {
    this.blur();
    if (state === 'idle') start(); else extra();
  });
  $('empty').addEventListener('click', function () {
    if (state !== 'playing') return;
    items.forEach(function (i) { i.at = null; });
    hud();
  });

  function fits(item, x, y) {
    return item.g.cells.every(function (c) {
      var cx = x + c[0], cy = y + c[1];
      return cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS && !items.some(function (o) {
        return o !== item && o.at && o.g.cells.some(function (d) { return o.at[0] + d[0] === cx && o.at[1] + d[1] === cy; });
      });
    });
  }
  // top left corner of an item, and how big its squares are drawn
  function spot(item) {
    if (item.at) return { x: GX + item.at[0] * T, y: GY + item.at[1] * T, t: T };
    return {
      x: (item.slot % 3) * SLOT_W + (SLOT_W - item.g.w * SMALL) / 2,
      y: SHELF_Y + Math.floor(item.slot / 3) * SLOT_H + (SLOT_H - item.g.h * SMALL) / 2, t: SMALL
    };
  }
  function under(p) {
    for (var i = 0; i < items.length; i++) {
      var it = items[i], s = spot(it);
      if (!it.at) { // anywhere in its spot on the driveway will do
        if (p.y >= SHELF_Y && Math.floor(p.x / SLOT_W) + 3 * Math.floor((p.y - SHELF_Y) / SLOT_H) === it.slot) return it;
      } else if (it.g.cells.some(function (c) {
        return p.x >= s.x + c[0] * T && p.x < s.x + (c[0] + 1) * T && p.y >= s.y + c[1] * T && p.y < s.y + (c[1] + 1) * T;
      })) return it;
    }
    return null;
  }
  function target() { // the trunk squares the held item would drop into
    var x = Math.round((held.x - GX) / T), y = Math.round((held.y - GY) / T);
    return fits(held.item, x, y) ? [x, y] : null;
  }

  Arcade.onDrag(canvas, W, H, {
    down: function (p) {
      if (state !== 'playing') return;
      var item = under(p);
      if (!item) return;
      Arcade.trackPlay('pack-the-trunk');
      var s = spot(item), k = T / s.t, lift = p.touch ? 34 : 0; // a finger must not hide it
      held = { item: item, dx: (s.x - p.x) * k, dy: (s.y - p.y) * k - lift };
      if (!item.at) held.dx = Math.max(-item.g.w * T + 8, Math.min(-8, held.dx));
      item.at = null;
      held.x = p.x + held.dx;
      held.y = p.y + held.dy;
      hud();
    },
    move: function (p) {
      if (!held) return;
      held.x = p.x + held.dx;
      held.y = p.y + held.dy;
    },
    up: function () {
      if (!held) return;
      held.item.at = target();
      if (held.item.at) Arcade.vibrate(10);
      held = null;
      hud();
      if (items.every(function (i) { return i.at; })) finish();
    }
  });

  function cellsPath(g, x, y, t, inset) { // squares, bridged where they touch
    g.cells.forEach(function (c) {
      var px = x + c[0] * t, py = y + c[1] * t;
      function has(dx, dy) { return g.cells.some(function (d) { return d[0] === c[0] + dx && d[1] === c[1] + dy; }); }
      Kit.box(ctx, px + inset, py + inset, t - inset * 2, t - inset * 2, t * 0.14, ctx.fillStyle);
      if (has(1, 0)) ctx.fillRect(px + t / 2, py + inset, t, t - inset * 2);
      if (has(0, 1)) ctx.fillRect(px + inset, py + t / 2, t - inset * 2, t);
      if (has(1, 0) && has(0, 1) && has(1, 1)) ctx.fillRect(px + t / 2, py + t / 2, t, t);
    });
  }

  function drawGear(g, x, y, t, alpha) {
    var u = t / 42, w = g.w * t, h = g.h * t, cx = x + w / 2, cy = y + h / 2, i, c;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = P.ink;
    cellsPath(g, x, y, t, 1 * u);
    ctx.fillStyle = g.color;
    cellsPath(g, x, y, t, 3.5 * u);
    if (g.name === 'bag') {
      var wide = g.w > g.h;
      ctx.fillStyle = P.white;
      if (wide) { ctx.fillRect(x + 28 * u, y + 4 * u, 5 * u, h - 8 * u); ctx.fillRect(x + w - 33 * u, y + 4 * u, 5 * u, h - 8 * u); }
      else { ctx.fillRect(x + 4 * u, y + 28 * u, w - 8 * u, 5 * u); ctx.fillRect(x + 4 * u, y + h - 33 * u, w - 8 * u, 5 * u); }
      Kit.circ(ctx, cx, cy, 14 * u, P.yellow, P.ink, 2 * u);
      Kit.puck(ctx, cx, cy, 6 * u);
    } else if (g.name === 'sticks') {
      [-9, 0, 9].forEach(function (d, k) {
        Kit.line(ctx, x + 12 * u, cy + d * u, x + w - 22 * u, cy + d * u, k % 2 ? '#8a6330' : '#e8c890', 5 * u);
        Kit.line(ctx, x + w - 22 * u, cy + d * u, x + w - 10 * u, cy + (d - 4) * u, P.ink, 6 * u);
      });
    } else if (g.name === 'cooler') {
      Kit.box(ctx, x + 6 * u, y + 6 * u, w - 12 * u, 26 * u, 5 * u, P.white);
      Kit.box(ctx, cx - 14 * u, y + 14 * u, 28 * u, 8 * u, 4 * u, P.steel);
    } else if (g.name === 'stroller') {
      g.cells.forEach(function (d) { Kit.box(ctx, x + d[0] * t + 9 * u, y + d[1] * t + 9 * u, t - 18 * u, t - 18 * u, 6 * u, '#6f8494'); });
      [g.cells[0], g.cells[g.cells.length - 1]].forEach(function (d) {
        Kit.circ(ctx, x + (d[0] + 0.5) * t, y + (d[1] + 0.5) * t, 11 * u, P.ink, P.white, 3 * u);
      });
    } else if (g.name === 'chair') {
      for (i = 0; i < 6; i++) Kit.line(ctx, x + 9 * u, y + (15 + i * 19) * u, x + w - 9 * u, y + (15 + i * 19) * u, 'rgba(255,255,255,.75)', 5 * u);
    } else if (g.name === 'net') {
      g.cells.forEach(function (d) {
        for (i = 0; i < 3; i++) {
          var a = (10 + i * 11) * u;
          Kit.line(ctx, x + d[0] * t + a, y + d[1] * t + 7 * u, x + d[0] * t + a, y + (d[1] + 1) * t - 7 * u, 'rgba(255,255,255,.7)', 2 * u);
          Kit.line(ctx, x + d[0] * t + 7 * u, y + d[1] * t + a, x + (d[0] + 1) * t - 7 * u, y + d[1] * t + a, 'rgba(255,255,255,.7)', 2 * u);
        }
      });
    } else if (g.name === 'skates') {
      for (i = 0; i < 2; i++) {
        c = [x + (g.w > 1 ? i : 0) * t, y + (g.h > 1 ? i : 0) * t];
        Kit.box(ctx, c[0] + 11 * u, c[1] + 8 * u, 13 * u, 18 * u, 3 * u, P.white);
        Kit.box(ctx, c[0] + 11 * u, c[1] + 19 * u, 22 * u, 9 * u, 3 * u, P.white);
        Kit.line(ctx, c[0] + 9 * u, c[1] + 33 * u, c[0] + 34 * u, c[1] + 33 * u, P.steel, 3.5 * u);
      }
    } else {
      Kit.circ(ctx, cx, cy, 14 * u, P.white, P.ink, 2 * u);
      Kit.box(ctx, cx - 9 * u, cy + 1 * u, 18 * u, 9 * u, 3 * u, P.ink);
    }
    ctx.restore();
  }

  function drawCar() {
    ctx.fillStyle = '#8b969e'; ctx.fillRect(0, 0, W, H);           // driveway
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.fillRect(0, SHELF_Y - 6, W, 4);
    Kit.box(ctx, 14, -30, W - 28, 310, 30, 'rgba(0,0,0,.25)');
    Kit.box(ctx, 14, -36, W - 28, 310, 30, P.blue);                // the car, hatch open
    Kit.box(ctx, 14, 252, W - 28, 22, 10, P.blueLo);
    [18, W - 44].forEach(function (x) { Kit.box(ctx, x, 196, 26, 48, 7, '#e03a46'); Kit.box(ctx, x + 5, 226, 16, 12, 3, '#fff3c4'); });
    Kit.box(ctx, GX - 9, GY - 12, COLS * T + 18, ROWS * T + 22, 12, P.ink);
    ctx.fillStyle = '#39434b';
    ctx.fillRect(GX, GY, COLS * T, ROWS * T);
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      Kit.box(ctx, GX + x * T + 2, GY + y * T + 2, T - 4, T - 4, 5, '#465159');
    }
    Kit.box(ctx, 144, 256, 72, 16, 3, P.white);
    ctx.fillStyle = P.ink;
    ctx.font = Kit.font(800, 11);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HKY MOM', 180, 264.5);
  }

  Arcade.loop(function (dt) {
    if (state === 'playing') {
      var before = Math.floor(time);
      time += dt;
      if (Math.floor(time) !== before) $('time').textContent = Arcade.clockText(time);
    }
    drawCar();
    items.forEach(function (it) {
      if (held && held.item === it) return;
      var s = spot(it);
      drawGear(it.g, s.x, s.y, s.t, 1);
    });
    if (held) {
      var at = target();
      if (at) {
        ctx.fillStyle = P.yellow;
        ctx.globalAlpha = 0.75;
        cellsPath(held.item.g, GX + at[0] * T, GY + at[1] * T, T, 2);
        ctx.globalAlpha = 1;
      }
      drawGear(held.item.g, held.x, held.y, T, 0.92);
    }
    if (state === 'done') {
      closing = Math.min(1, closing + dt * 2.5);
      Kit.shout(ctx, 'It all fits', W / 2, 140, 20 + closing * 20, 1, P.yellow, W);
    }
  });

  load(day);
})();
