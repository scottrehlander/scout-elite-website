/* Snack Bar: the period just ended and here comes the line. Load the tray, tap
   the customer it is for. Prototype for the hidden Scout Elite Arcade. */
(function () {
  'use strict';

  var P = Kit.P, W = 360, H = 480;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);
  var scoreEl = document.getElementById('score'), livesEl = document.getElementById('lives');

  var MENU = [['cocoa', 'Cocoa'], ['fries', 'Fries'], ['popcorn', 'Popcorn'], ['puck', 'Puck']];
  var SPOTS = 4, TRAY_MAX = 3, MAX_WALKOUTS = 3;
  var SKIN = ['#f0c8a4', '#e9b48c', '#c98d62', '#8a5a3a'], HAIR = ['#3b2a1e', '#6b4423', '#c79a4b', '#20242a', '#a8adb2'];
  var SHIRT = [P.blue, P.red, '#3a4a57', '#1f8a4c', P.blueLo];

  var line, tray, score, walkouts, arrive, shake;
  var pops = Kit.pops();

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function hud() {
    scoreEl.textContent = score;
    livesEl.textContent = MAX_WALKOUTS - walkouts;
  }
  function reset() {
    line = [null, null, null, null];
    tray = [];
    score = walkouts = shake = 0;
    arrive = 0.2;
    pops.clear();
    hud();
  }

  function newCustomer() {
    var most = score < 4 ? 1 : score < 12 ? 2 : 3, n = 1 + Math.floor(Math.random() * most), order = [];
    while (order.length < n) order.push(Math.floor(Math.random() * MENU.length));
    return {
      order: order, t: 0, walkIn: 0, leaving: 0,
      patience: Math.max(7.5, 15 - score * 0.16) + n * 1.5,
      look: { skin: pick(SKIN), hair: pick(HAIR), shirt: pick(SHIRT), hat: Math.random() < 0.35 ? pick([P.blue, P.red]) : null }
    };
  }

  function add(i) {
    if (!round.playing) return;
    Arcade.trackPlay('snack-bar');
    if (tray.length < TRAY_MAX) tray.push(i);
    else shake = 0.25;
  }
  function takeBack() { if (round.playing) tray.pop(); }

  function serve(i) {
    var c = line[i];
    if (!round.playing || !c || c.leaving || !tray.length) return;
    var same = tray.slice().sort().join() === c.order.slice().sort().join();
    var x = spotX(i);
    if (!same) {
      c.t += 1.5; // wrong tray: he is not impressed, but you keep it
      shake = 0.25;
      pops.add('Not mine', x, 120, P.white, 17);
      Arcade.vibrate(40);
      return;
    }
    tray = [];
    c.leaving = 1;
    c.happy = true;
    score++;
    pops.add(c.t < c.patience * 0.35 ? 'Fast!' : 'Thanks!', x, 120, P.yellow, 20);
    Arcade.vibrate(12);
    hud();
  }

  function spotX(i) { return 45 + i * 90; }

  var round = Arcade.rounds({ slug: 'snack-bar', start: reset });
  Arcade.onTap(canvas, function (e, pt) {
    var x = pt.nx * W, y = pt.ny * H, i = Math.max(0, Math.min(3, Math.floor(x / 90)));
    if (y > 344) add(i);
    else if (y > 252) takeBack();
    else serve(i);
  });
  ['q', 'w', 'e', 'r'].forEach(function (k, i) {
    Arcade.onKey([k, k.toUpperCase()], function () { serve(i); });
    Arcade.onKey([String(i + 1)], function () { add(i); });
  });
  Arcade.onKey(['Backspace'], takeBack);

  function update(dt) {
    arrive -= dt;
    if (arrive <= 0) {
      var free = [0, 1, 2, 3].filter(function (i) { return !line[i]; });
      if (free.length) {
        line[pick(free)] = newCustomer();
        arrive = Math.max(1.25, 2.7 - score * 0.045);
      }
    }
    for (var i = 0; i < SPOTS; i++) {
      var c = line[i];
      if (!c) continue;
      c.walkIn = Math.min(1, c.walkIn + dt * 3.5);
      if (c.leaving) {
        c.leaving -= dt * 2;
        if (c.leaving <= 0) line[i] = null;
        continue;
      }
      c.t += dt;
      if (c.t >= c.patience) {
        c.leaving = 1;
        c.t = c.patience;
        walkouts++;
        pops.add('Walked out', spotX(i), 120, P.white, 16);
        Arcade.vibrate(60);
        hud();
        if (walkouts >= MAX_WALKOUTS) {
          round.over({ score: score, title: 'Line out the door', msg: score === 1 ? 'Customer served.' : 'Customers served.', button: 'Open back up' });
          return;
        }
      }
    }
  }

  function drawRoom() {
    ctx.fillStyle = '#5d7485';
    ctx.fillRect(0, 0, W, 250);
    for (var y = 0; y < 250; y += 24) { // painted cinder block, like every rink
      Kit.line(ctx, 0, y, W, y, 'rgba(255,255,255,.1)', 2);
      for (var x = (y / 24) % 2 ? 24 : 0; x < W; x += 48) Kit.line(ctx, x, y, x, y + 24, 'rgba(255,255,255,.1)', 2);
    }
    ctx.fillStyle = P.blueLo;
    ctx.fillRect(0, 186, W, 64);
  }

  function drawCustomer(c, i) {
    var x = spotX(i), left = 1 - c.t / c.patience, out = c.leaving ? 1 - c.leaving : 0;
    ctx.save();
    ctx.globalAlpha = c.leaving ? c.leaving : c.walkIn;
    Kit.fan(ctx, x, 188 + (1 - c.walkIn) * 50 + out * 40, 1.02, {
      skin: c.look.skin, hair: c.look.hair, shirt: c.look.shirt, hat: c.look.hat, mood: c.leaving ? (c.happy ? 1 : 0) : left
    });
    if (!c.leaving) {
      Kit.box(ctx, x - 41, 14, 82, 76, 12, P.white);
      ctx.beginPath();
      ctx.moveTo(x - 9, 89); ctx.lineTo(x + 9, 89); ctx.lineTo(x, 102);
      ctx.fillStyle = P.white;
      ctx.fill();
      var n = c.order.length, s = n === 1 ? 1.1 : n === 2 ? 0.86 : 0.62;
      c.order.forEach(function (item, k) { Kit.snack(ctx, MENU[item][0], x + (k - (n - 1) / 2) * (n === 2 ? 37 : 25.5), 44, s); });
      Kit.box(ctx, x - 33, 74, 66, 9, 4.5, '#cfd8de');
      Kit.box(ctx, x - 33, 74, Math.max(9, 66 * left), 9, 4.5, left < 0.3 ? P.red : left < 0.6 ? P.yellow : P.blue);
    }
    ctx.restore();
  }

  function draw(dt) {
    drawRoom();
    line.forEach(function (c, i) { if (c) drawCustomer(c, i); });

    // the counter, with the tray on it
    ctx.fillStyle = P.ink; ctx.fillRect(0, 246, W, 98);
    ctx.fillStyle = '#c79556'; ctx.fillRect(0, 246, W, 84);
    ctx.fillStyle = '#d9ab6e'; ctx.fillRect(0, 246, W, 7);
    var sx = shake > 0 ? Math.sin(shake * 60) * 4 : 0;
    Kit.box(ctx, 87 + sx, 266, 190, 56, 13, 'rgba(0,0,0,.25)');
    Kit.box(ctx, 85 + sx, 262, 190, 56, 13, P.red);
    Kit.box(ctx, 91 + sx, 268, 178, 44, 9, P.redLo);
    if (!tray.length) {
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.font = Kit.font(700, 14);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Your tray', 180 + sx, 291);
    }
    tray.forEach(function (item, k) { Kit.snack(ctx, MENU[item][0], 180 + sx + (k - (tray.length - 1) / 2) * 54, 288, 0.92); });

    ctx.fillStyle = '#1a2126'; ctx.fillRect(0, 344, W, H - 344);
    MENU.forEach(function (m, i) {
      Kit.box(ctx, 6 + i * 88, 356, 84, 112, 11, '#0a0d10');
      Kit.box(ctx, 6 + i * 88, 354, 84, 110, 11, P.white);
      Kit.snack(ctx, m[0], 48 + i * 88, 398, 1.25);
      ctx.fillStyle = P.ink;
      ctx.font = Kit.font(700, 14);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m[1], 48 + i * 88, 447);
    });
    pops.draw(ctx, dt, W);
  }

  reset();
  Arcade.loop(function (dt) {
    if (round.playing) update(dt);
    if (shake > 0) shake -= dt;
    draw(dt);
  });
})();
