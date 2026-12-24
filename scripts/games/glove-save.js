/* Glove Save: you are the goalie, looking out from your own net. Drag the glove
   over every puck headed between the pipes and let the wide ones go by.
   Prototype for the hidden Scout Elite Arcade. */
(function () {
  'use strict';

  var P = Kit.P, W = 360, H = 500;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);
  var scoreEl = document.getElementById('score'), livesEl = document.getElementById('lives');

  var NET = { l: 58, r: 302, t: 178, b: 470 };   // inside of the pipes
  var SHOOTERS = [70, 180, 290], SHOT_Y = 146;
  var REACH = 0.42;      // how far through its flight a puck can first be gloved
  var MAX_GOALS = 3;

  var pucks, glove, score, goals, clock, nextShot, chain, chainT, flash;
  var pops = Kit.pops();

  function reset() {
    pucks = [];
    glove = { x: 180, y: 330, squeeze: 0 };
    score = goals = clock = chain = chainT = flash = 0;
    nextShot = 0.7;
    pops.clear();
    hud();
  }
  function hud() {
    scoreEl.textContent = score;
    livesEl.textContent = MAX_GOALS - goals;
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function shoot(delay) {
    var wide = score >= 4 && Math.random() < 0.26, tx, ty;
    if (!wide) { tx = rnd(NET.l + 26, NET.r - 26); ty = rnd(NET.t + 28, NET.b - 24); }
    else if (Math.random() < 0.3) { tx = rnd(90, 270); ty = 116; }           // over the bar
    else { tx = Math.random() < 0.5 ? 20 : W - 20; ty = rnd(230, 430); }     // past a post
    var from = Math.floor(Math.random() * SHOOTERS.length);
    pucks.push({
      x0: SHOOTERS[from], tx: tx, ty: ty, wide: wide, from: from, wait: delay,
      t: 0, life: Math.max(0.85, 1.45 - score * 0.01) * rnd(0.92, 1.08), arc: rnd(10, 46)
    });
  }

  function place(p) {
    var k = p.t / p.life, e = k * k * 0.55 + k * 0.45; // comes at you faster and faster
    p.x = p.x0 + (p.tx - p.x0) * e;
    p.y = SHOT_Y + (p.ty - SHOT_Y) * e - Math.sin(k * Math.PI) * p.arc;
    p.r = 3.5 + 15 * e;
    p.k = k;
  }

  // distance from the puck to the path the glove just travelled
  function gap(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
    var t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
    return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
  }

  function concede(p, word) {
    goals++;
    flash = 0.4;
    pops.add(word, 180, 250, P.white, 28);
    Arcade.vibrate(50);
    hud();
    if (goals >= MAX_GOALS) {
      round.over({ score: score, title: 'Pulled from the net', msg: score === 1 ? 'Point.' : 'Points.', button: 'Back in net' });
    }
  }

  function reach(to) {
    var from = { x: glove.x, y: glove.y };
    glove.x = to.x;
    glove.y = to.y;
    for (var i = pucks.length - 1; i >= 0 && round.playing; i--) {
      var p = pucks[i];
      if (p.wait > 0 || p.k < REACH || gap(p, from, glove) > p.r + 22) continue;
      pucks.splice(i, 1);
      if (p.wide) { concede(p, 'Tipped it in'); continue; }
      chain = chainT > 0 ? chain + 1 : 1;
      chainT = 0.55;
      score += chain;
      glove.squeeze = 0.18;
      pops.add(chain > 1 ? chain + ' in a row +' + chain : '+1', p.x, p.y - 20);
      Arcade.vibrate(12);
      Arcade.trackPlay('glove-save');
      hud();
    }
  }

  var round = Arcade.rounds({ slug: 'glove-save', start: reset });

  function aim(p) { // keep the glove visible above a fingertip
    if (round.playing) reach({ x: p.x, y: p.y - (p.touch ? 26 : 0) });
  }
  Arcade.onDrag(canvas, W, H, {
    hover: true,
    down: function (p) { // a new touch jumps the glove, it does not sweep there
      glove.x = p.x;
      glove.y = p.y - (p.touch ? 26 : 0);
      aim(p);
    },
    move: aim
  });

  function update(dt) {
    clock += dt;
    nextShot -= dt;
    if (nextShot <= 0) {
      var burst = score > 45 && Math.random() < 0.3 ? 3 : score > 14 && Math.random() < 0.4 ? 2 : 1;
      for (var n = 0; n < burst; n++) shoot(n * 0.16);
      nextShot = Math.max(0.55, 1.05 - score * 0.008) + (burst - 1) * 0.35;
    }
    if (chainT > 0) chainT -= dt;
    for (var i = pucks.length - 1; i >= 0 && round.playing; i--) {
      var p = pucks[i];
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.t += dt;
      place(p);
      if (p.k >= 1) {
        pucks.splice(i, 1);
        if (p.wide) pops.add('Wide', Math.max(44, Math.min(W - 44, p.x)), p.y, P.white, 17);
        else concede(p, 'Goal against');
      }
    }
    reach(glove); // a parked glove still catches what hits it
  }

  function drawRink() {
    // the far end: glass, boards, then ice running back toward you
    var g = ctx.createLinearGradient(0, 0, 0, 96);
    g.addColorStop(0, '#3d5465');
    g.addColorStop(1, '#8ea7b7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 96);
    for (var x = 30; x < W; x += 60) Kit.line(ctx, x, 0, x, 96, 'rgba(255,255,255,.3)', 2);
    ctx.fillStyle = P.white; ctx.fillRect(0, 92, W, 18);
    ctx.fillStyle = P.blue; ctx.fillRect(0, 92, W, 4);
    ctx.fillStyle = P.yellow; ctx.fillRect(0, 107, W, 5);
    ctx.save();
    ctx.translate(0, 112);
    Kit.ice(ctx, W, H - 112, 0, 26);
    ctx.restore();
    Kit.hline(ctx, 158, W, P.blue, 8);
    [-1, 1].forEach(function (s) {
      ctx.beginPath();
      ctx.ellipse(180 + s * 118, 262, 66, 23, 0, 0, 7);
      ctx.strokeStyle = 'rgba(210,47,63,.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.ellipse(180, H + 6, 170, 76, 0, Math.PI, 0);
    ctx.fillStyle = 'rgba(0,122,204,.28)';
    ctx.fill();
    ctx.strokeStyle = P.red;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawPipes() {
    var l = NET.l - 6, r = NET.r + 6, t = NET.t - 6;
    ctx.lineJoin = 'round';
    [[P.redLo, 13, 0], [P.red, 9, 0], ['#f07a85', 2.5, -2]].forEach(function (coat) {
      ctx.strokeStyle = coat[0];
      ctx.lineWidth = coat[1];
      ctx.beginPath();
      ctx.moveTo(l + coat[2], H + 8);
      ctx.lineTo(l + coat[2], t + coat[2]);
      ctx.lineTo(r + coat[2], t + coat[2]);
      ctx.lineTo(r + coat[2], H + 8);
      ctx.stroke();
    });
  }

  function drawGlove() {
    var s = glove.squeeze > 0 ? 0.86 : 1;
    ctx.save();
    ctx.translate(glove.x, glove.y);
    ctx.scale(s, s);
    ctx.rotate(-0.25);
    Kit.box(ctx, -16, 16, 34, 26, 8, P.blueLo);
    Kit.box(ctx, -16, 30, 34, 6, 2, P.white);
    Kit.circ(ctx, 0, 0, 27, P.blue, P.ink, 3);
    Kit.circ(ctx, 2, -3, 17, '#0a3f70');
    [-8, 0, 8].forEach(function (d) { // the pocket's lacing
      Kit.line(ctx, 2 + d, -18, 2 + d, 10, 'rgba(255,255,255,.55)', 2);
    });
    Kit.line(ctx, -12, -4, 16, -4, 'rgba(255,255,255,.55)', 2);
    Kit.box(ctx, -34, -14, 15, 28, 7, P.blue);
    ctx.restore();
  }

  function draw(dt) {
    drawRink();
    SHOOTERS.forEach(function (x, i) {
      var winding = pucks.some(function (p) { return p.from === i && p.wait <= 0 && p.t < 0.3; });
      Kit.player(ctx, x - 16, 146, { team: 'red', s: 0.5, lean: winding ? 0.2 : 0 });
    });
    pucks.forEach(function (p) {
      if (p.wait > 0) return;
      ctx.globalAlpha = Math.min(1, p.k * 2.5);
      if (p.wide) {
        [-1, 1].forEach(function (s) {
          Kit.line(ctx, p.tx - 9, p.ty - 9 * s, p.tx + 9, p.ty + 9 * s, P.ink, 7);
          Kit.line(ctx, p.tx - 9, p.ty - 9 * s, p.tx + 9, p.ty + 9 * s, P.red, 4);
        });
      } else {
        Kit.ring(ctx, p.tx, p.ty, 20 + (1 - p.k) * 16, 2);
      }
      ctx.globalAlpha = 1;
    });
    drawPipes();
    pucks.slice().sort(function (a, b) { return a.r - b.r; }).forEach(function (p) {
      if (p.wait <= 0 && p.r) Kit.puck(ctx, p.x, p.y, p.r);
    });
    drawGlove();
    if (flash > 0) {
      ctx.fillStyle = 'rgba(210,47,63,' + flash * 0.9 + ')';
      ctx.fillRect(0, 0, W, H);
    }
    pops.draw(ctx, dt, W);
  }

  reset();
  Arcade.loop(function (dt) {
    if (round.playing) update(dt);
    if (flash > 0) flash -= dt;
    if (glove.squeeze > 0) glove.squeeze -= dt;
    draw(dt);
  });
})();
