/* Coach's Challenge — scrub the replay, make the offside call.
   Prototype for the hidden Scout Elite Arcade.

   Truth is generated FIRST: each round picks a margin in frames and a
   sign (onside/offside), then builds 90 precomputed frames of positions
   so the trailing teammate crosses the blue line exactly that many
   frames before or after the puck. The puck is drawn from its own
   precomputed frames, the same data used for judging. */
(function () {
  'use strict';

  var P = Kit.P;
  var W = 360, H = 300;
  var canvas = document.getElementById('game');
  var ctx = Arcade.setupCanvas(canvas, W, H, 480);

  var FRAMES = 90;       // 3.0s of "video" at 30fps
  var FPS = 30;
  var LINE_X = 180;      // vertical blue line, attack goes left to right
  var BOARD = 8;         // top/bottom board edge thickness
  var BEST_KEY = 'coaches-challenge';

  var streakEl = document.getElementById('streak');
  var bestEl = document.getElementById('best');
  var overlay = document.getElementById('overlay');
  var overlayTitle = document.getElementById('overlay-title');
  var overlayMsg = document.getElementById('overlay-msg');
  var overlayBtn = document.getElementById('overlay-btn');
  var scrub = document.getElementById('scrub');
  var playBtn = document.getElementById('btn-play');
  var backBtn = document.getElementById('btn-back');
  var fwdBtn = document.getElementById('btn-fwd');
  var counterEl = document.getElementById('frame-counter');
  var onsideBtn = document.getElementById('btn-onside');
  var offsideBtn = document.getElementById('btn-offside');

  var state = 'idle';    // idle | watching | review | verdict | over
  var streak = 0;
  var roundIndex = 0;
  var round = null;      // { offside, margin, decisive, puck[], carrier[], mate[], dman[] }
  var playhead = 0;      // float frame position, 0 .. FRAMES-1
  var playing = false;
  var verdictT = 0;      // seconds since the correct call, drives the line flash
  var clock = 0;         // global clock for the pulsing ring
  var nextTimer = null;

  scrub.max = String(FRAMES - 1);
  bestEl.textContent = Arcade.best(BEST_KEY);

  function irand(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function rand(lo, hi) { return lo + Math.random() * (hi - lo); }
  function frameWord(n) { return n === 1 ? 'frame' : 'frames'; }

  /* ---------- round generation, truth first ---------- */

  // Monotonic left-to-right x per frame, with mild speed variation, shifted
  // so the FIRST frame with x >= LINE_X is exactly crossFrame.
  function buildXs(crossFrame, speed, speedVar) {
    var xs = [0];
    var phase = rand(0, Math.PI * 2);
    var i;
    for (i = 1; i < FRAMES; i++) {
      xs.push(xs[i - 1] + speed * (1 + speedVar * Math.sin(phase + i * 0.13)));
    }
    var step = xs[crossFrame] - xs[crossFrame - 1];
    var shift = (LINE_X + step * 0.35) - xs[crossFrame];
    for (i = 0; i < FRAMES; i++) xs[i] += shift;
    return xs;
  }

  // Gentle vertical curve around a lane.
  function buildYs(y0, amp, freq) {
    var ys = [];
    var phase = rand(0, Math.PI * 2);
    for (var i = 0; i < FRAMES; i++) ys.push(y0 + amp * Math.sin(phase + i * freq));
    return ys;
  }

  function newRound() {
    var margin = Math.round(Math.max(1, 12 * Math.pow(0.85, roundIndex)));
    var offside = Math.random() < 0.5;
    var puckCross = 45 + irand(-8, 8);
    var mateCross = offside ? puckCross - margin : puckCross + margin;

    var topLane = Math.random() < 0.5;
    var carrierY0 = topLane ? rand(88, 120) : rand(180, 212);
    var mateY0 = topLane ? rand(180, 212) : rand(88, 120);

    var i, puck = [], carrier = [], mate = [], dman = [];

    // Puck path first; its frames are the truth for the call.
    var puckXs = buildXs(puckCross, rand(2.0, 2.5), 0.12);
    var puckYs = buildYs(carrierY0, rand(4, 10), rand(0.03, 0.055));
    for (i = 0; i < FRAMES; i++) puck.push({ x: puckXs[i], y: puckYs[i] });

    // Carrier trails his own puck by ~10px along the travel direction.
    for (i = 0; i < FRAMES; i++) {
      var a = puck[Math.max(i - 1, 0)];
      var b = puck[Math.min(i + 1, FRAMES - 1)];
      var dx = b.x - a.x, dy = b.y - a.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      carrier.push({ x: puck[i].x - (dx / len) * 10, y: puck[i].y - (dy / len) * 10 });
    }

    // Trailing teammate: different lane, gentle curve, crosses exactly
    // margin frames before (offside) or after (onside) the puck.
    var mateXs = buildXs(mateCross, rand(1.9, 2.4), 0.14);
    var mateYs = buildYs(mateY0, rand(14, 26), rand(0.02, 0.04));
    for (i = 0; i < FRAMES; i++) mate.push({ x: mateXs[i], y: mateYs[i] });

    // Defender backing up on the far side of the line. Visual noise only.
    var dx0 = rand(206, 224);
    var dSpeed = rand(0.9, 1.3);
    var dYs = buildYs(rand(138, 162), rand(8, 16), rand(0.02, 0.04));
    for (i = 0; i < FRAMES; i++) {
      dman.push({ x: Math.min(dx0 + dSpeed * i, W - 24), y: dYs[i] });
    }

    round = {
      offside: offside,
      margin: margin,
      decisive: puckCross, // the frame the puck crosses; the call is judged here
      puck: puck,
      carrier: carrier,
      mate: mate,
      dman: dman
    };
    playhead = 0;
    playing = true;
    state = 'watching';
    syncDeck();
  }

  /* ---------- replay deck ---------- */

  function canDrive() { return state === 'watching' || state === 'review'; }
  function atEnd() { return playhead >= FRAMES - 1 - 1e-6; }

  function syncDeck() {
    var f = Math.round(playhead);
    scrub.value = String(f);
    counterEl.textContent = 'f ' + (f + 1) + ' / ' + FRAMES;
    playBtn.textContent = playing ? 'Pause' : (atEnd() ? 'Replay' : 'Play');
  }

  function pauseForReview() {
    playing = false;
    if (state === 'watching') state = 'review';
  }

  function togglePlay() {
    if (!canDrive()) return;
    if (playing) {
      pauseForReview();
    } else {
      if (atEnd()) playhead = 0;
      playing = true;
    }
    syncDeck();
  }

  function stepFrame(dir) {
    if (!canDrive()) return;
    pauseForReview();
    playhead = Math.min(Math.max(Math.round(playhead) + dir, 0), FRAMES - 1);
    syncDeck();
  }

  function onScrub() {
    if (!canDrive()) return;
    pauseForReview();
    playhead = Number(scrub.value);
    syncDeck();
  }

  /* ---------- making the call ---------- */

  function makeCall(saidOffside) {
    if (!canDrive()) return;
    Arcade.trackPlay('coaches-challenge');
    playing = false;
    if (saidOffside === round.offside) {
      state = 'verdict';
      verdictT = 0;
      playhead = round.decisive;
      streak++;
      streakEl.textContent = String(streak);
      syncDeck();
      Arcade.vibrate(20);
      nextTimer = setTimeout(function () {
        if (state !== 'verdict') return;
        roundIndex++;
        newRound();
      }, 1400);
    } else {
      gameOver();
    }
  }

  function gameOver() {
    state = 'over';
    playhead = round.decisive;
    syncDeck();
    var truth = 'It was ' + (round.offside ? 'offside' : 'onside') + ' by ' +
      round.margin + ' ' + frameWord(round.margin) + '.';
    var newBest = Arcade.saveBest(BEST_KEY, streak);
    bestEl.textContent = Arcade.best(BEST_KEY);
    Arcade.endScore(streak);
    overlayTitle.textContent = 'Wrong call';
    overlayMsg.textContent = truth + ' That ends the streak.' +
      (newBest ? ' New best.' : ' Best is ' + Arcade.best(BEST_KEY) + '.');
    overlayBtn.textContent = 'Run it back';
    overlay.hidden = false;
    Arcade.vibrate(60);
  }

  function start() {
    if (nextTimer) { clearTimeout(nextTimer); nextTimer = null; }
    streak = 0;
    roundIndex = 0;
    streakEl.textContent = '0';
    overlay.hidden = true;
    newRound();
  }

  /* ---------- input ---------- */

  // One listener on the overlay covers the button too (click bubbles up),
  // so a tap anywhere on the game-over card restarts.
  overlay.addEventListener('click', function () {
    if (state === 'idle' || state === 'over') start();
  });
  playBtn.addEventListener('click', togglePlay);
  backBtn.addEventListener('click', function () { stepFrame(-1); });
  fwdBtn.addEventListener('click', function () { stepFrame(1); });
  scrub.addEventListener('input', onScrub);
  onsideBtn.addEventListener('click', function () { makeCall(false); });
  offsideBtn.addEventListener('click', function () { makeCall(true); });

  // Tapping the replay itself plays/pauses, like a video player.
  Arcade.onTap(canvas, function () { togglePlay(); });

  Arcade.onKey([' '], function () {
    if (state === 'idle' || state === 'over') start();
    else togglePlay();
  });
  Arcade.onKey(['Enter'], function () {
    if (state === 'idle' || state === 'over') start();
  });
  Arcade.onKey(['ArrowLeft'], function () { stepFrame(-1); });
  Arcade.onKey(['ArrowRight'], function () { stepFrame(1); });
  Arcade.onKey(['o', 'O'], function () { makeCall(false); });
  Arcade.onKey(['f', 'F'], function () { makeCall(true); });

  /* ---------- drawing ---------- */

  function lerpPos(arr, ph) {
    var f0 = Math.floor(ph);
    var f1 = Math.min(f0 + 1, FRAMES - 1);
    var t = ph - f0;
    var a = arr[f0], b = arr[f1];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  function drawRink(flashLine) {
    Kit.ice(ctx, W, H);

    // attack goes left to right: neutral zone dots, then the end-zone circles
    Kit.dot(ctx, 126, 76);
    Kit.dot(ctx, 126, H - 76);
    Kit.circle(ctx, 278, 76, 44);
    Kit.circle(ctx, 278, H - 76, 44);

    // the blue line, exactly as wide as the call allows
    ctx.fillStyle = P.blue;
    ctx.globalAlpha = flashLine ? 0.45 + 0.55 * Math.abs(Math.sin(verdictT * 9)) : 0.9;
    ctx.fillRect(LINE_X - 3, 0, 6, H);
    ctx.globalAlpha = 1;

    // boards along both sides
    [0, 1].forEach(function (far) {
      ctx.save();
      if (far) { ctx.translate(0, H); ctx.scale(1, -1); }
      ctx.fillStyle = P.shade; ctx.fillRect(0, BOARD, W, far ? 2 : 6);
      ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, 4);
      ctx.fillStyle = P.white; ctx.fillRect(0, 4, W, 3);
      ctx.fillStyle = P.yellow; ctx.fillRect(0, 7, W, 2);
      ctx.restore();
    });
  }

  // which way somebody is skating at this point of the replay
  function headingAt(arr, ph) {
    var f = Math.max(1, Math.min(FRAMES - 2, Math.floor(ph)));
    return Math.atan2(arr[f + 1].y - arr[f - 1].y, arr[f + 1].x - arr[f - 1].x);
  }

  function drawVerdict(m) {
    // marker showing the gap between the teammate and the line
    [[P.ink, 6], [P.yellow, 3]].forEach(function (coat) {
      Kit.line(ctx, m.x, m.y, LINE_X, m.y, coat[0], coat[1]);
      Kit.line(ctx, m.x, m.y - 8, m.x, m.y + 8, coat[0], coat[1]);
      Kit.line(ctx, LINE_X, m.y - 8, LINE_X, m.y + 8, coat[0], coat[1]);
    });

    if (state !== 'verdict') return;

    var label = (round.offside ? 'Offside by ' : 'Onside by ') +
      round.margin + ' ' + frameWord(round.margin) + '.';
    Kit.shout(ctx, label, W / 2, 42, 22, 1, P.yellow, W);
  }

  function drawScene() {
    drawRink(state === 'verdict');
    if (!round) return;

    var d = lerpPos(round.dman, playhead);
    var m = lerpPos(round.mate, playhead);
    var p = lerpPos(round.puck, playhead);

    // backing-up defender, noise
    Kit.skater(ctx, d.x, d.y, { team: 'red', ang: -Math.PI / 2, s: 0.8 });

    // The carrier is drawn far enough behind his puck to have it on his blade.
    // The puck itself, and the teammate, are drawn exactly where they are judged.
    var ch = headingAt(round.puck, playhead);
    Kit.skater(ctx, p.x - Math.cos(ch) * 23, p.y - Math.sin(ch) * 23, { ang: ch + Math.PI / 2, s: 0.8 });
    Kit.skater(ctx, m.x, m.y, { ang: headingAt(round.mate, playhead) + Math.PI / 2, s: 0.8 });

    // the ring marks the one the call is about; its ticks mark his exact spot
    var rr = 21 + 1.5 * Math.sin(clock * 4);
    Kit.ring(ctx, m.x, m.y, rr, 2);
    Kit.line(ctx, m.x, m.y - rr - 5, m.x, m.y - rr + 3, P.ink, 3);
    Kit.line(ctx, m.x, m.y + rr - 3, m.x, m.y + rr + 5, P.ink, 3);

    Kit.puck(ctx, p.x, p.y, 5.5);

    if (state === 'verdict' || state === 'over') drawVerdict(m);
  }

  Arcade.loop(function (dt) {
    clock += dt;
    if (state === 'verdict') verdictT += dt;
    if (playing && canDrive()) {
      playhead += dt * FPS;
      if (playhead >= FRAMES - 1) {
        playhead = FRAMES - 1;
        playing = false;
        if (state === 'watching') state = 'review';
      }
      syncDeck();
    }
    drawScene();
  });
})();
