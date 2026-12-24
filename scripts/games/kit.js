/* ============================================================
   Rink kit: every prop the arcade draws, in one place, so all the
   games share the same ice, players and lettering. Load after
   arcade.js. Light comes from the top left. Exposes window.Kit.

   Color rule inside a game: blue is you, red is trouble, yellow is
   the target. Use Kit.P rather than new hex values.

   Kit.ice(c, w, h [, scroll, scratches])   the sheet
   Kit.hline / dot / circle / sideboards     rink markings
   Kit.puck / skater / goalie / net / block / zamboni   props from above
   Kit.player / goalieFront / fan   people from the side or the front
   Kit.car / mascot / snack     parking lot, bear, concession stand
   Kit.ring(c, x, y, r, level)   1 = white, slick; 2 = yellow, go now
   Kit.tile(...)                 a letter tile (menu art)
   Kit.shout(c, text, x, y, size, alpha [, color, maxW])
                                 outlined lettering; shrinks and
                                 shifts so it always stays on screen
   Kit.font(weight, size)        canvas font string in the game face
   ============================================================ */
window.Kit = (function () {
  'use strict';

  var P = {
    ice: '#e6f0f6', iceHi: '#f3f9fc', iceLo: '#d3e3ed', scuffed: '#a9bfcd',
    ink: '#141a20', white: '#ffffff', steel: '#8fa3b1',
    blue: '#007acc', blueLo: '#005a99',
    red: '#d22f3f', redLo: '#9c1f2d',
    yellow: '#ffc72c', wood: '#8a5a2b',
    shade: 'rgba(22,52,78,.22)'
  };
  var TAU = Math.PI * 2;

  // the canvas only gets the web font if something asks for it
  if (document.fonts && document.fonts.load) document.fonts.load('800 20px Montserrat');

  function font(weight, size) {
    return weight + ' ' + size + 'px Montserrat, Inter, sans-serif';
  }

  function circ(c, x, y, r, fill, stroke, width) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }

  function box(c, x, y, w, h, r, fill) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }

  function line(c, x0, y0, x1, y1, color, width, dash) {
    c.save();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
    c.restore();
  }

  function ellipse(c, x, y, rx, ry, fill) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }

  function ice(c, w, h, scroll, scratches) {
    var g = c.createLinearGradient(0, 0, w * 0.5, h);
    g.addColorStop(0, P.iceHi);
    g.addColorStop(1, P.iceLo);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    var r = Arcade.seededRand(7);
    var n = scratches === undefined ? 26 : scratches;
    c.strokeStyle = 'rgba(120,155,178,.32)';
    c.lineWidth = 1;
    for (var i = 0; i < n; i++) {
      var x = r() * w, y = (r() * h + (scroll || 0)) % h, a = r() * 6, len = 10 + r() * 26;
      c.beginPath();
      c.arc(x, y, len, a, a + 0.7);
      c.stroke();
    }
  }

  // markings are painted under the ice, so they are never fully opaque
  function faded(c, alpha, fn) {
    c.save();
    c.globalAlpha *= alpha;
    fn();
    c.restore();
  }

  function hline(c, y, w, color, thick) {
    var t = thick || 8;
    faded(c, 0.8, function () { c.fillStyle = color; c.fillRect(0, y - t / 2, w, t); });
  }

  function dot(c, x, y) {
    faded(c, 0.62, function () { circ(c, x, y, 6, P.red); });
  }

  function circle(c, x, y, r) {
    faded(c, 0.62, function () { circ(c, x, y, r, null, P.red, 3); circ(c, x, y, 6, P.red); });
  }

  function sideboards(c, w, h) {
    for (var s = 0; s < 2; s++) {
      c.save();
      if (s) { c.translate(w, 0); c.scale(-1, 1); }
      c.fillStyle = P.shade; c.fillRect(14, 0, s ? 2 : 7, h);
      c.fillStyle = P.ink; c.fillRect(0, 0, 6, h);
      c.fillStyle = P.white; c.fillRect(6, 0, 5, h);
      c.fillStyle = P.yellow; c.fillRect(11, 0, 3, h);
      c.restore();
    }
  }

  function puck(c, x, y, radius) {
    var r = radius || 7;
    circ(c, x + r * 0.35, y + r * 0.5, r, P.shade);
    circ(c, x, y, r, P.ink);
    c.beginPath();
    c.arc(x, y, r * 0.68, 3.3, 5);
    c.strokeStyle = '#74828d';
    c.lineWidth = r * 0.2;
    c.stroke();
  }

  /* opts: ang (0 = skating up the screen), team 'blue' | 'red', s scale,
     stick false to leave the stick to the caller, shadow false to skip it */
  function skater(c, x, y, opts) {
    var o = opts || {}, ang = o.ang || 0, s = o.s || 1;
    var main = o.team === 'red' ? P.red : P.blue;
    var low = o.team === 'red' ? P.redLo : P.blueLo;
    if (o.shadow !== false) {
      c.save();
      c.translate(x + 4 * s, y + 6 * s); c.rotate(ang); c.scale(s, s);
      ellipse(c, 0, 0, 20, 13, P.shade);
      c.restore();
    }
    c.save();
    c.translate(x, y); c.rotate(ang); c.scale(s, s);
    box(c, -10, 2, 6, 17, 3, P.ink);
    box(c, 4, 2, 6, 17, 3, P.ink);
    if (o.stick !== false) {
      line(c, 14, -4, 3, -27, P.wood, 3);
      line(c, 4, -27, -6, -29, P.ink, 4);
    }
    ellipse(c, 0, 0, 19, 11.5, main);
    c.save();
    c.clip();
    c.fillStyle = low; c.fillRect(-20, 3, 40, 10);
    c.fillStyle = P.white; c.fillRect(-20, 3, 40, 2.6);
    c.restore();
    circ(c, 14, -6, 4.4, P.ink);
    circ(c, -13, -6, 4.4, P.ink);
    circ(c, 0, -2, 8, P.white);
    c.beginPath(); c.arc(0, -2, 8, 0.2, 2.9); c.fillStyle = '#c9d6df'; c.fill();
    c.fillStyle = main; c.fillRect(-1.4, -10, 2.8, 15);
    c.restore();
  }

  function goalie(c, x, y, s, team) {
    var main = team === 'blue' ? P.blue : P.red, low = team === 'blue' ? P.blueLo : P.redLo;
    c.save();
    c.translate(x, y);
    c.scale(s || 1, s || 1);
    ellipse(c, 4, 7, 27, 13, P.shade);
    box(c, -23, 2, 19, 13, 4, P.white);
    box(c, 4, 2, 19, 13, 4, P.white);
    c.fillStyle = main; c.fillRect(-23, 7, 19, 3); c.fillRect(4, 7, 19, 3);
    line(c, -20, 16, 12, 18, P.wood, 4);
    ellipse(c, 0, 0, 22, 12, main);
    box(c, -29, -4, 12, 14, 3, low);
    circ(c, 24, 3, 8, low);
    circ(c, 0, 0, 8.5, P.white);
    line(c, -5, 5, 5, 5, P.ink, 2);
    c.restore();
  }

  /* The goalie face on, for games that look at the net from the ice. (x, y) is
     the middle of his chest; his skates stay planted at iceY. */
  function goalieFront(c, x, y, iceY) {
    var top = y + 22, legs = iceY - top;
    ellipse(c, x + 4, iceY, 50, 7, P.shade);
    line(c, x + 36, y + 2, x + 20, iceY - 5, P.wood, 5);
    line(c, x + 20, iceY - 4, x - 14, iceY - 4, P.ink, 6);
    [-1, 1].forEach(function (s) {
      var px = x + (s < 0 ? -30 : 6);
      box(c, px, top, 24, legs, 7, P.white);
      c.fillStyle = P.red;
      c.fillRect(px, top + legs * 0.3, 24, 6);
      c.fillRect(px, top + legs * 0.62, 24, 6);
      c.fillStyle = '#c9d6df';
      c.fillRect(px + (s < 0 ? 20 : 0), top + 5, 4, legs - 10);
    });
    line(c, x - 22, y - 22, x - 40, y - 2, P.red, 17);
    line(c, x + 22, y - 22, x + 38, y - 4, P.red, 17);
    box(c, x - 29, y - 36, 58, 66, 15, P.red);
    c.fillStyle = P.redLo; c.fillRect(x - 29, y + 12, 58, 11);
    c.fillStyle = P.white; c.fillRect(x - 29, y + 12, 58, 3);
    circ(c, x - 44, y - 2, 15, P.redLo, P.ink, 2.5);
    circ(c, x - 46, y - 4, 7, '#6e1420');
    box(c, x + 31, y - 20, 20, 30, 4, P.white);
    c.fillStyle = P.red; c.fillRect(x + 31, y - 9, 20, 6);
    circ(c, x, y - 48, 17, P.white, P.ink, 2.5);
    box(c, x - 10, y - 53, 20, 16, 5, P.ink);
    [-5, 0, 5].forEach(function (d) { line(c, x + d, y - 52, x + d, y - 38, P.steel, 1.5); });
    line(c, x - 9, y - 45, x + 9, y - 45, P.steel, 1.5);
  }

  /* A player from the side, standing on the ice at (x, y), about 110 tall.
     opts: team, face 1 (right) or -1, lean in radians (forward is positive),
     s scale, stick [dx, dy] = where the blade is, measured from the skates */
  function player(c, x, y, opts) {
    var o = opts || {}, s = o.s || 1, st = o.stick || [40, -3];
    var main = o.team === 'red' ? P.red : P.blue, low = o.team === 'red' ? P.redLo : P.blueLo;
    ellipse(c, x, y + 2 * s, 27 * s, 5 * s, P.shade);
    c.save();
    c.translate(x, y);
    c.scale(s * (o.face || 1), s);
    c.rotate(o.lean || 0);
    line(c, -5, -42, -13, -10, low, 12);
    line(c, 6, -42, 13, -10, main, 12);
    box(c, -24, -11, 20, 8, 3, P.ink);
    box(c, 5, -11, 20, 8, 3, P.ink);
    line(c, -23, -1, -5, -1, P.steel, 2.5);
    line(c, 6, -1, 24, -1, P.steel, 2.5);
    box(c, -15, -58, 30, 24, 7, P.ink);
    box(c, -16, -90, 32, 40, 11, main);
    c.fillStyle = P.white; c.fillRect(-16, -62, 32, 4);
    c.fillStyle = low; c.fillRect(-16, -58, 32, 8);
    circ(c, 4, -101, 12, P.white, P.ink, 2);
    box(c, 5, -103, 11, 11, 4, '#e9b48c');
    line(c, 15, -104, 15, -94, P.ink, 1.6);
    line(c, 10, -99, 16, -99, P.ink, 1.6);
    // the stick runs from the top hand through the bottom one to the blade
    line(c, 6, -66, st[0], st[1], P.wood, 4);
    line(c, st[0], st[1], st[0] + 11, st[1] - 1, P.ink, 5);
    line(c, -2, -82, 7, -66, low, 11);
    circ(c, 8, -65, 6, P.ink);
    c.restore();
  }

  /* Head and shoulders of somebody in the stands or at the counter. (x, y) is
     the chin. opts: shirt, hair, skin, hat (a color), mood 0 cross to 1 happy */
  function fan(c, x, y, s, opts) {
    var o = opts || {}, skin = o.skin || '#e9b48c', mood = o.mood === undefined ? 1 : o.mood;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    box(c, -30, 4, 60, 56, 18, o.shirt || P.blue);
    c.fillStyle = P.white; c.fillRect(-30, 30, 60, 5);
    box(c, -7, -4, 14, 14, 5, skin);
    if (o.hair) circ(c, 0, -18, 21, o.hair);
    circ(c, 0, -15, 18, skin);
    if (o.hat) {
      c.beginPath(); c.arc(0, -19, 20, Math.PI, 0); c.closePath();
      c.fillStyle = o.hat; c.fill();
      box(c, -21, -23, 42, 8, 4, P.white);
      circ(c, 0, -40, 5, P.white);
    } else if (o.hair) {
      c.beginPath(); c.arc(0, -19, 18.5, Math.PI, 0); c.closePath();
      c.fillStyle = o.hair; c.fill();
    }
    circ(c, -6, -13, 2.2, P.ink);
    circ(c, 6, -13, 2.2, P.ink);
    var bend = (mood - 0.5) * 9;
    c.beginPath();
    c.moveTo(-6, -5 - bend * 0.3);
    c.quadraticCurveTo(0, -5 + bend, 6, -5 - bend * 0.3);
    c.strokeStyle = P.ink; c.lineWidth = 2; c.lineCap = 'round'; c.stroke();
    if (mood < 0.35) {
      line(c, -10, -20, -3, -17.5, P.ink, 2);
      line(c, 10, -20, 3, -17.5, P.ink, 2);
    }
    c.restore();
  }

  // a car from above, filling a w x h box; it faces right, or down when taller than wide
  function car(c, x, y, w, h, color) {
    c.save();
    c.translate(x + w / 2, y + h / 2);
    if (h > w) c.rotate(Math.PI / 2);
    var l = Math.max(w, h), t = Math.min(w, h), a = -l / 2, b = -t / 2;
    box(c, a + 4, b + 6, l, t, 9, 'rgba(0,0,0,.35)');
    [a + l * 0.14, a + l * 0.68].forEach(function (wx) {
      box(c, wx, b - 2, l * 0.17, 5, 2, P.ink);
      box(c, wx, -b - 3, l * 0.17, 5, 2, P.ink);
    });
    box(c, a, b, l, t, 10, color);
    box(c, a + l * 0.1, b + 5, l * 0.72, t - 10, 7, 'rgba(12,20,28,.78)');
    box(c, a + l * 0.22, b + 6, l * 0.42, t - 12, 5, color);
    box(c, a + l * 0.25, b + 8, l * 0.36, t - 16, 4, 'rgba(255,255,255,.18)');
    [b + 5, -b - 11].forEach(function (ly) {
      box(c, -a - 5, ly, 4, 6, 2, '#fff3c4');
      box(c, a + 1, ly, 4, 6, 2, '#ff5a5a');
    });
    c.restore();
  }

  // the team bear from above, facing up the screen
  function mascot(c, x, y, s) {
    var fur = '#8a5a2b', dark = '#5e3b1a';
    c.save();
    c.translate(x, y);
    c.scale(s || 1, s || 1);
    ellipse(c, 3, 7, 18, 12, P.shade);
    ellipse(c, 0, 4, 18, 11, P.blue);
    c.fillStyle = P.white; c.fillRect(-14, 9, 28, 2.5);
    circ(c, -16, -1, 5, fur); circ(c, 16, -1, 5, fur);
    circ(c, -9, -10, 5, dark); circ(c, 9, -10, 5, dark);
    circ(c, 0, -3, 12, fur);
    ellipse(c, 0, -12, 6, 4.5, '#d9b48a');
    circ(c, 0, -15, 2.2, P.ink);
    circ(c, 0, 1, 4, P.yellow);
    c.restore();
  }

  // snack bar items, about 40 tall, centered on (x, y)
  function snack(c, kind, x, y, s) {
    var i;
    c.save();
    c.translate(x, y);
    c.scale(s || 1, s || 1);
    if (kind === 'cocoa') {
      c.beginPath(); c.arc(14, 4, 8, -1.4, 1.4); c.strokeStyle = P.blue; c.lineWidth = 5; c.stroke();
      box(c, -15, -10, 30, 29, 6, P.blue);
      c.fillStyle = P.white; c.fillRect(-15, 1, 30, 6);
      ellipse(c, 0, -10, 15, 5, '#5b3417');
      box(c, -8, -14, 8, 6, 2, P.white); box(c, 2, -12, 7, 6, 2, P.white);
    } else if (kind === 'fries') {
      for (i = 0; i < 6; i++) box(c, -14 + i * 5, -20 + (i * 7) % 9, 4.4, 26, 1, i % 2 ? '#f5b82e' : P.yellow);
      c.beginPath(); c.moveTo(-17, -4); c.lineTo(17, -4); c.lineTo(12, 20); c.lineTo(-12, 20); c.closePath();
      c.fillStyle = P.red; c.fill();
      circ(c, 0, 7, 5, P.white);
    } else if (kind === 'popcorn') {
      [[-10, -10], [0, -15], [10, -10], [-5, -6], [6, -6]].forEach(function (p) { circ(c, p[0], p[1], 7, '#fff3c4', '#e8c874', 1); });
      c.beginPath(); c.moveTo(-17, -5); c.lineTo(17, -5); c.lineTo(12, 20); c.lineTo(-12, 20); c.closePath();
      c.fillStyle = P.white; c.fill();
      c.save(); c.clip(); c.fillStyle = P.blue;
      for (i = -14; i < 16; i += 12) c.fillRect(i, -5, 6, 25);
      c.restore();
    } else {
      box(c, -19, -5, 38, 16, 5, P.ink);
      ellipse(c, 0, -5, 19, 8, '#2b343d');
      ellipse(c, 0, -5, 11, 4.4, P.steel);
    }
    c.restore();
  }

  /* Little words that pop up over the action and drift away.
     var pops = Kit.pops(); pops.add('+2', x, y); each frame pops.draw(c, dt, W) */
  function pops() {
    var list = [];
    return {
      add: function (text, x, y, color, size) { list.push({ text: text, x: x, y: y, color: color || P.yellow, size: size || 24, t: 0 }); },
      clear: function () { list = []; },
      draw: function (c, dt, stageW) {
        list = list.filter(function (p) { return (p.t += dt) < 0.9; });
        list.forEach(function (p) {
          shout(c, p.text, p.x, p.y - p.t * 34, p.size, Math.min(1, (0.9 - p.t) * 3), p.color, stageW);
        });
      }
    };
  }

  /* Mouth along y, mesh running down the screen from it (flip the canvas for
     a net at the top). lane 0..1 lights the middle, where a bar down lives. */
  function net(c, x, y, w, d, lane) {
    var h = w / 2, i;
    function path() {
      c.beginPath();
      c.moveTo(-h, 0); c.lineTo(h, 0); c.lineTo(h - 8, d); c.lineTo(-h + 8, d);
      c.closePath();
    }
    c.save();
    c.translate(x + 5, y + 7);
    path(); c.fillStyle = P.shade; c.fill();
    c.translate(-5, -7);
    path(); c.fillStyle = '#b9cbd7'; c.fill();
    c.save();
    c.clip();
    c.strokeStyle = P.white;
    c.lineWidth = 1.4;
    for (i = -h; i <= h; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i * 0.8, d); c.stroke(); }
    for (i = 8; i < d; i += 8) { c.beginPath(); c.moveTo(-h, i); c.lineTo(h, i); c.stroke(); }
    c.restore();
    if (lane) faded(c, lane, function () { c.fillStyle = P.yellow; c.fillRect(-w * 0.15, 3, w * 0.3, d - 4); });
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = P.redLo;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-h, 0); c.lineTo(-h + 8, d); c.lineTo(h - 8, d); c.lineTo(h, 0);
    c.stroke();
    line(c, -h, 0, h, 0, P.red, 6);
    line(c, -h, -1.5, h, -1.5, '#f07a85', 1.5);
    c.restore();
  }

  // one square of boards; front = its bottom edge faces open ice
  function block(c, x, y, t, front) {
    c.fillStyle = P.ink; c.fillRect(x, y, t, t);
    c.fillStyle = '#2b343d'; c.fillRect(x, y, t, t * 0.16);
    if (front) {
      var f = t * 0.34;
      c.fillStyle = P.white; c.fillRect(x, y + t - f, t, f);
      c.fillStyle = P.yellow; c.fillRect(x, y + t - 5, t, 5);
    }
  }

  function zamboni(c, x, y, ang, s) {
    var k = s || 1;
    c.save();
    c.translate(x + 3 * k, y + 5 * k); c.rotate(ang || 0); c.scale(k, k);
    box(c, -18, -13, 36, 26, 6, P.shade);
    c.restore();
    c.save();
    c.translate(x, y); c.rotate(ang || 0); c.scale(k, k);
    [-14, 4].forEach(function (wx) {
      box(c, wx, -14, 9, 5, 2, P.ink);
      box(c, wx, 9, 9, 5, 2, P.ink);
    });
    box(c, -20, -13, 5, 26, 2, P.steel);
    box(c, -17, -12, 35, 24, 5, P.blue);
    box(c, -1, -9, 17, 18, 4, P.white);
    box(c, 1, -7, 13, 14, 3, '#dfe9ef');
    c.fillStyle = P.blueLo; c.fillRect(-1, -1.6, 17, 3.2);
    box(c, -14, -8, 10, 16, 3, P.ink);
    circ(c, -9, 0, 4.6, P.yellow);
    c.restore();
  }

  function ring(c, x, y, r, level) {
    var go = level > 1;
    circ(c, x, y, r, null, P.ink, go ? 7 : 5);
    circ(c, x, y, r, null, go ? P.yellow : P.white, go ? 5 : 2.5);
  }

  var TILE = {
    blank: P.white, word: '#cfe6f7', on: P.yellow, done: P.blue,
    hit: '#1f8a4c', near: '#f0b429', miss: '#5d6b76'
  };
  function tile(c, x, y, t, ch, state, num) {
    box(c, x + 2, y + 3, t - 2, t - 2, 4, P.shade);
    box(c, x, y, t - 2, t - 2, 4, TILE[state]);
    c.fillStyle = /done|hit|miss/.test(state) ? P.white : P.ink;
    c.textBaseline = 'middle';
    if (ch) {
      c.font = font(800, t * 0.52);
      c.textAlign = 'center';
      c.fillText(ch, x + t / 2 - 1, y + t / 2 + 1);
    }
    if (num) {
      c.font = font(800, t * 0.25);
      c.textAlign = 'left';
      c.textBaseline = 'top';
      c.fillText(num, x + 3, y + 3);
    }
    c.textBaseline = 'alphabetic';
  }

  function shout(c, text, x, y, size, alpha, color, stageW) {
    var w = stageW || 360, pad = 20, s = size;
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, alpha === undefined ? 1 : alpha));
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.font = font(800, s);
    var tw = c.measureText(text).width;
    if (tw > w - pad * 2) {
      s = s * (w - pad * 2) / tw;
      tw = w - pad * 2;
      c.font = font(800, s);
    }
    var cx = Math.max(pad + tw / 2, Math.min(w - pad - tw / 2, x));
    c.strokeStyle = P.ink;
    c.lineWidth = Math.max(3.5, s * 0.26);
    c.strokeText(text, cx, y);
    c.fillStyle = color || P.yellow;
    c.fillText(text, cx, y);
    c.restore();
  }

  /* Any <canvas data-ice> becomes a sheet of ice filling its parent: the
     backdrop for games built from HTML rather than drawn on a canvas. */
  function iceBackdrops() {
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-ice]'), function (cv) {
      function paint() {
        var w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h) return;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (cv.width === Math.round(w * dpr) && cv.height === Math.round(h * dpr)) return;
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        var c = cv.getContext('2d');
        c.scale(dpr, dpr);
        ice(c, w, h);
      }
      paint();
      if (window.ResizeObserver) new ResizeObserver(paint).observe(cv.parentElement);
      else window.addEventListener('resize', paint);
    });
  }
  iceBackdrops();

  return {
    P: P, font: font, circ: circ, box: box, line: line, ice: ice, hline: hline,
    dot: dot, circle: circle, sideboards: sideboards, puck: puck, skater: skater,
    goalie: goalie, goalieFront: goalieFront,
    player: player, fan: fan, car: car, mascot: mascot, snack: snack, pops: pops, net: net, block: block, zamboni: zamboni, ring: ring,
    tile: tile, shout: shout
  };
})();
