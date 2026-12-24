/* Puck Stack: one tap drops the sliding puck on the tower. Whatever hangs over
   the edge gets shaved off. Prototype for the hidden Scout Elite Arcade. */
(function () {
  'use strict';

  var P = Kit.P, W = 360, H = 520, TH = 24, BASE = H - 74, FULL = 150;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);
  var scoreEl = document.getElementById('score');

  var stack, slider, scraps, cam, streak, clock;
  var pops = Kit.pops();

  function reset() {
    stack = [{ x: W / 2, w: FULL }];
    scraps = [];
    cam = streak = clock = 0;
    pops.clear();
    scoreEl.textContent = '0';
    launch();
  }
  function height() { return stack.length - 1; }
  function launch() {
    var side = height() % 2 ? 1 : -1;
    slider = { x: W / 2 + side * 150, w: stack[stack.length - 1].w, dir: -side, v: Math.min(400, 165 + height() * 5) };
  }

  function drop() {
    if (!round.playing) return;
    Arcade.trackPlay('puck-stack');
    var top = stack[stack.length - 1], off = slider.x - top.x, over = Math.abs(off), y = stack.length;
    if (over >= top.w) {
      scraps.push({ x: slider.x, w: slider.w, y: y, vy: 0, vx: slider.dir * 40, r: 0 });
      slider = null;
      round.over({
        score: height(), title: 'Down it goes', button: 'Stack again',
        msg: (height() === 1 ? 'Puck high.' : 'Pucks high.')
      });
      return;
    }
    if (over < 5) { // dead center costs nothing, and a run of them grows the puck back
      streak++;
      var grow = streak >= 3 ? 10 : 0;
      stack.push({ x: top.x, w: Math.min(FULL, top.w + grow) });
      pops.add(streak > 1 ? 'Dead center x' + streak : 'Dead center', W / 2, yOf(y) - 34, P.yellow, 22);
      Arcade.vibrate(20);
    } else {
      streak = 0;
      var side = off > 0 ? 1 : -1, w = top.w - over;
      stack.push({ x: top.x + off / 2, w: w });
      scraps.push({ x: top.x + off / 2 + side * (w / 2 + over / 2), w: over, y: y, vy: 0, vx: side * 70, r: 0 });
      Arcade.vibrate(8);
    }
    scoreEl.textContent = height();
    launch();
  }

  function yOf(level) { return BASE - (level - cam) * TH; }

  var round = Arcade.rounds({ slug: 'puck-stack', start: reset });
  Arcade.onTap(canvas, drop);
  Arcade.onKey([' ', 'Enter', 'ArrowDown'], drop);

  /* What you rise past, bottom to top. y counts pixels up from the ice. */
  var SKY = [[0, '#8ea7b7'], [500, '#6c8798'], [1000, '#8b98a4'], [1500, '#7fb4dc'], [2300, '#3f78ad'], [3200, '#233f66']];
  function skyAt(h) {
    for (var i = SKY.length - 1; i > 0; i--) if (h >= SKY[i][0]) break;
    var a = SKY[i], b = SKY[i + 1];
    if (!b) return a[1];
    var t = (h - a[0]) / (b[0] - a[0]), out = '#';
    for (var k = 1; k < 7; k += 2) {
      var u = parseInt(a[1].substr(k, 2), 16), v = parseInt(b[1].substr(k, 2), 16);
      out += ('0' + Math.round(u + (v - u) * t).toString(16)).slice(-2);
    }
    return out;
  }

  function drawPlace() {
    var up = cam * TH, floor = BASE + TH / 2 + up; // where the ice is on screen
    var g = ctx.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0, skyAt(up));
    g.addColorStop(1, skyAt(up + H));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var x, i;
    if (floor > -40) { // boards and glass
      ctx.fillStyle = 'rgba(255,255,255,.14)';
      ctx.fillRect(0, floor - 260, W, 170);
      for (x = 0; x <= W; x += 90) Kit.line(ctx, x, floor - 260, x, floor - 90, 'rgba(255,255,255,.4)', 3);
      ctx.fillStyle = P.white; ctx.fillRect(0, floor - 92, W, 80);
      ctx.fillStyle = P.blue; ctx.fillRect(0, floor - 92, W, 7);
      ctx.fillStyle = P.yellow; ctx.fillRect(0, floor - 26, W, 12);
      ctx.save();
      ctx.translate(0, floor - 14);
      Kit.ice(ctx, W, 120, 0, 8);
      ctx.restore();
    }
    for (var row = 0; row < 7; row++) { // the crowd
      var y = floor - 330 - row * 62;
      if (y < -70 || y > H + 60) continue;
      var r = Arcade.seededRand(row + 5);
      ctx.globalAlpha = 0.75;
      for (i = 0; i < 6; i++) {
        Kit.fan(ctx, 32 + i * 60 + (row % 2) * 16 - 8, y, 0.62, {
          shirt: r() < 0.6 ? P.blue : r() < 0.5 ? P.red : '#3a4a57', hair: ['#3b2a1e', '#6b4423', '#c79a4b', '#20242a'][Math.floor(r() * 4)],
          skin: ['#f0c8a4', '#c98d62', '#8a5a3a', '#e9b48c'][Math.floor(r() * 4)], hat: r() < 0.3 ? P.blueLo : null
        });
      }
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < 4; i++) { // championship banners in the rafters
      var by = floor - 960 - i * 110, bx = i % 2 ? 262 : 34;
      if (by < -130 || by > H) continue;
      Kit.line(ctx, 0, by, W, by, '#5b6874', 7);
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx + 64, by); ctx.lineTo(bx + 64, by + 74); ctx.lineTo(bx + 32, by + 92); ctx.lineTo(bx, by + 74);
      ctx.fillStyle = i % 3 ? P.blue : P.red;
      ctx.fill();
      Kit.circ(ctx, bx + 32, by + 38, 15, P.white);
      Kit.circ(ctx, bx + 32, by + 38, 9, P.yellow);
    }
    for (i = 0; i < 9; i++) { // clouds, then the Moon
      var cy = floor - 1650 - i * 170, cx = 40 + (i * 137) % 280;
      if (cy < -40 || cy > H + 40) continue;
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      [[0, 0, 26], [26, 6, 20], [-26, 7, 18]].forEach(function (b) {
        ctx.beginPath(); ctx.arc(cx + b[0], cy + b[1], b[2], 0, 7); ctx.fill();
      });
    }
    var my = floor - 3300;
    if (my > -80 && my < H + 80) Kit.circ(ctx, 280, my, 46, '#e8edf0');
  }

  function drawPuck(x, y, w, mark) {
    Kit.box(ctx, x - w / 2, y - TH / 2, w, TH - 1, Math.min(6, w / 2), P.ink);
    Kit.box(ctx, x - w / 2 + 2, y - TH / 2 + 1.5, Math.max(0, w - 4), 4, 2, '#5d6a76');
    if (w > 16) {
      for (var i = x - w / 2 + 7; i < x + w / 2 - 5; i += 6) Kit.line(ctx, i, y - 2, i, y + 5, 'rgba(255,255,255,.16)', 1.5);
    }
    if (mark) Kit.box(ctx, x - w / 2, y - 3, w, 6, 0, P.yellow);
  }

  function draw(dt) {
    drawPlace();
    stack.forEach(function (p, i) {
      var y = yOf(i);
      if (y < H + 30) drawPuck(p.x, y, p.w, i > 0 && i % 10 === 0);
    });
    scraps.forEach(function (s) {
      ctx.save();
      ctx.translate(s.x, yOf(s.y));
      ctx.rotate(s.r);
      drawPuck(0, 0, s.w);
      ctx.restore();
    });
    if (slider && round.playing) drawPuck(slider.x, yOf(stack.length) - 5, slider.w);
    pops.draw(ctx, dt, W);
  }

  reset();
  Arcade.loop(function (dt) {
    if (round.playing && slider) {
      slider.x += slider.v * slider.dir * dt;
      if (Math.abs(slider.x - W / 2) > 155) {
        slider.x = W / 2 + 155 * Math.sign(slider.x - W / 2);
        slider.dir = slider.x > W / 2 ? -1 : 1;
      }
    }
    cam += (Math.max(0, stack.length - 9) - cam) * Math.min(1, dt * 6);
    scraps.forEach(function (s) {
      s.vy += 34 * dt;
      s.y -= s.vy * dt;
      s.x += s.vx * dt;
      s.r += Math.sign(s.vx) * 2.4 * dt;
    });
    scraps = scraps.filter(function (s) { return yOf(s.y) < H + 60; });
    draw(dt);
  });
})();
