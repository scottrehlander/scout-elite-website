/* Make the Call: a play flashes by, you are the ref. Prototype for the hidden
   Scout Elite Arcade. */
(function () {
  'use strict';

  var P = Kit.P, W = 360, H = 300, ICE_Y = 246;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);
  var scoreEl = document.getElementById('score'), livesEl = document.getElementById('lives');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-call]'));

  /* What the offender's stick does, measured from his own skates, and what that
     does to the other player. gap is how far apart they are. */
  var PLAYS = [
    { call: 'trip', name: 'Tripping', stick: [62, -5], gap: 66, fall: 0.62, chase: true },
    { call: 'hook', name: 'Hooking', stick: [54, -56], gap: 66, fall: -0.34, chase: true },
    { call: 'high', name: 'High-sticking', stick: [52, -104], gap: 68, fall: -0.3, chase: false },
    { call: 'clean', name: 'Clean hit', stick: [30, -3], gap: 42, fall: -0.5, chase: false },
    { call: 'clean', name: 'Clean poke check', stick: [48, -3], gap: 92, fall: 0, chase: false, poke: true }
  ];
  var MAX_MISSES = 3;

  var play, phase, t, score, misses, right;

  function hud() {
    scoreEl.textContent = score;
    livesEl.textContent = MAX_MISSES - misses;
  }
  function reset() {
    score = misses = 0;
    hud();
    next();
  }
  function next() {
    // the three penalties and a clean play come up equally often
    var roll = Math.floor(Math.random() * 4);
    var n = roll < 3 ? roll : score > 3 && Math.random() < 0.5 ? 4 : 3;
    play = { kind: PLAYS[n], flip: Math.random() < 0.5 ? -1 : 1, bad: Math.random() < 0.5 ? 'red' : 'blue' };
    phase = 'show';
    t = 0;
    light(null);
  }
  function showTime() { return Math.max(0.55, 1.35 - score * 0.035); }
  function callTime() { return Math.max(1.3, 3.2 - score * 0.05); }

  function light(call) {
    buttons.forEach(function (b) { b.classList.toggle('is-answer', b.getAttribute('data-call') === call); });
  }

  function answer(call) {
    if (!round.playing || (phase !== 'show' && phase !== 'wait')) return;
    Arcade.trackPlay('make-the-call');
    right = call === play.kind.call;
    if (right) score++;
    else misses++;
    hud();
    light(play.kind.call);
    Arcade.vibrate(right ? 12 : 50);
    phase = 'reveal';
    t = 0;
  }

  var round = Arcade.rounds({ slug: 'make-the-call', start: reset });
  buttons.forEach(function (b, i) {
    b.addEventListener('click', function () { answer(b.getAttribute('data-call')); });
    Arcade.onKey([String(i + 1)], function () { answer(b.getAttribute('data-call')); });
  });

  function update(dt) {
    t += dt;
    if (phase === 'show' && t > showTime()) { phase = 'wait'; t = 0; }
    else if (phase === 'wait' && t > callTime()) answer(null);
    else if (phase === 'reveal' && t > (right ? 1 : 1.9)) {
      if (misses < MAX_MISSES) next();
      else round.over({ score: score, title: 'Back to the video room', msg: score === 1 ? 'Right call.' : 'Right calls.', button: 'Drop the puck' });
    }
  }

  function backdrop() {
    var g = ctx.createLinearGradient(0, 0, 0, 120);
    g.addColorStop(0, '#3d5465');
    g.addColorStop(1, '#8ea7b7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 130);
    for (var x = 0; x <= W; x += 90) Kit.line(ctx, x, 0, x, 120, 'rgba(255,255,255,.35)', 3);
    ctx.fillStyle = P.white; ctx.fillRect(0, 116, W, 66);
    ctx.fillStyle = P.blue; ctx.fillRect(0, 116, W, 7);
    ctx.fillStyle = P.yellow; ctx.fillRect(0, 172, W, 11);
    ctx.save();
    ctx.translate(0, 183);
    Kit.ice(ctx, W, H - 183, 0, 14);
    ctx.restore();
  }

  // k runs 0 to 1: arrive, then contact at 0.45, then what comes of it
  function drawPlay(k) {
    var p = play.kind, s = 1.18;
    var hit = Math.max(0, Math.min(1, (k - 0.25) / 0.2)), after = Math.max(0, (k - 0.45) / 0.55);
    var rest = [40, -3], other = play.bad === 'red' ? 'blue' : 'red';
    ctx.save();
    ctx.translate(W / 2, ICE_Y);
    ctx.scale(play.flip, 1);
    ctx.translate(-34 + (k - 0.5) * 34, 0);
    var close = p.gap + (1 - hit) * 40;
    Kit.player(ctx, close * s + after * (p.fall ? 8 : 0) - 34, 0, {
      team: other, s: s, face: p.chase ? 1 : -1, lean: p.fall * after, stick: p.poke ? [38, -3] : [38, -4]
    });
    Kit.player(ctx, -34, 0, {
      team: play.bad, s: s, lean: 0.12 + (p.gap < 50 ? 0.12 * hit : 0),
      stick: [rest[0] + (p.stick[0] - rest[0]) * hit, rest[1] + (p.stick[1] - rest[1]) * hit]
    });
    if (p.poke) Kit.puck(ctx, -34 + (p.stick[0] + 14 + after * 8) * s, 1 + after * 26, 7);
    else if (p.chase) Kit.puck(ctx, (close + 62) * s - 34 + after * 30, 2, 7);
    ctx.restore();
  }

  function draw() {
    backdrop();
    if (!play) return;
    if (phase === 'show') drawPlay(Math.min(1, t / showTime()));
    else if (phase === 'reveal') {
      drawPlay(0.45 + 0.4 * Math.min(1, t * 2));
      Kit.shout(ctx, play.kind.name, W / 2, 36, 27, 1, right ? P.yellow : P.white, W);
      Kit.shout(ctx, right ? 'Good call' : 'Missed it', W / 2, 64, 17, 1, right ? P.white : '#ff8f99', W);
    } else {
      Kit.shout(ctx, 'What was it?', W / 2, 150, 28, 1, P.white, W);
      var left = Math.max(0, 1 - t / callTime());
      Kit.box(ctx, 60, 184, 240, 16, 8, P.ink);
      Kit.box(ctx, 63, 187, Math.max(10, 234 * left), 10, 5, left < 0.3 ? P.red : P.yellow);
    }
  }

  Arcade.loop(function (dt) {
    if (round.playing) update(dt);
    draw();
  });
})();
