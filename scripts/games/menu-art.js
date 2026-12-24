/* Menu pictures. Each game on the arcade menu gets a scene here, drawn with
   the same Kit props the games use, so the cards always match the games.
   Scenes are drawn on a 320 x 200 stage (350 x 200 for the featured pair).
   To add one: add a function named after the game's slug (or its `art` value
   in _data/arcade.yml). */
(function () {
  'use strict';

  var P = Kit.P;

  function flipNet(c, x, y, w, d) { // a net at the far end, mouth facing you
    c.save();
    c.translate(x, y);
    c.scale(1, -1);
    Kit.net(c, 0, 0, w, d);
    c.restore();
  }

  function word(c, text, x, y, dx, dy, t, state, num) {
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      Kit.tile(c, (x + dx * i) * t, (y + dy * i) * t, t, ch === ' ' ? '' : ch,
        typeof state === 'function' ? state(i) : state, i === 0 ? num : null);
    }
  }

  var ART = {
    'crossword': function (c, w) {
      Kit.ice(c, w, 200, 0, 40);
      Kit.circle(c, w * 0.84, 40, 30);
      c.save();
      c.translate(w * 0.5, 100);
      c.rotate(-0.07);
      c.translate(-98, -93);
      var T = 28;
      c.globalAlpha = 0.8;
      c.fillStyle = P.blue;
      c.fillRect(-400, T * 3.5 - 4.5, 900, 9);
      c.globalAlpha = 1;
      word(c, 'FORECHECK', 3, -1, 0, 1, T, 'done', 1);
      word(c, 'POINT', 2, 0, 1, 0, T, 'done', 2);
      word(c, 'IC   ', 2, 3, 1, 0, T, function (i) { return i === 1 ? 'done' : i === 2 ? 'on' : 'word'; }, 3);
      word(c, '  E   ', 1, 5, 1, 0, T, function (i) { return i === 2 ? 'done' : 'blank'; }, 4);
      c.restore();
      Kit.skater(c, w * 0.12, 144, { ang: 0.7, s: 1.2 });
      Kit.puck(c, w * 0.235, 100, 8);
      Kit.zamboni(c, w * 0.88, 148, -2.7, 1.3);
    },

    'five-hole': function (c, w) {
      Kit.ice(c, w, 200, 0, 34);
      var T = 42;
      c.save();
      c.translate(w * 0.5, 97);
      c.rotate(0.05);
      [['SKATE', 'near near miss miss miss'], ['TRICK', 'miss miss miss near near'], ['PUCKS', 'hit hit hit hit hit']]
        .forEach(function (row, y) {
          var states = row[1].split(' ');
          for (var i = 0; i < 5; i++) {
            Kit.tile(c, (i - 2.5) * T, (y - 1.5) * (T + 1.5), T, row[0].charAt(i), states[i]);
          }
        });
      c.restore();
      flipNet(c, w * 0.5, 198, 75, 23);
      Kit.goalie(c, w * 0.1, 140, 0.85);
      Kit.puck(c, w * 0.9, 64, 8);
      Kit.skater(c, w * 0.91, 136, { ang: -0.5, s: 0.95 });
    },

    'breakaway': function (c) {
      Kit.ice(c, 320, 200);
      Kit.circle(c, 82, 84, 44);
      Kit.circle(c, 238, 84, 44);
      Kit.sideboards(c, 320, 200);
      Kit.skater(c, 160, 138, { team: 'red', ang: 2.9 });
      c.beginPath();
      c.arc(228, 156, 31, -1.4, 1.5);
      c.strokeStyle = P.yellow;
      c.lineWidth = 5;
      c.globalAlpha = 0.75;
      c.stroke();
      c.globalAlpha = 1;
      Kit.puck(c, 203, 138, 5.5);
      Kit.skater(c, 228, 156, { ang: -0.75, s: 1.05 });
      Kit.shout(c, 'Spinorama +30', 160, 38, 27, 1, P.yellow, 320);
    },

    'zamboni': function (c) {
      var T = 40, map = ['########', '#Z    .#', '#.     #', '#.  # ##', '#. #   #', '########'];
      Kit.ice(c, 320, 200, 0, 0);
      map.forEach(function (row, y) {
        for (var x = 0; x < 8; x++) {
          var px = x * T, py = y * T - 14, ch = row.charAt(x);
          if (ch === '.') {
            c.fillStyle = P.scuffed;
            c.fillRect(px, py, T, T);
            var r = Arcade.seededRand(x * 31 + y * 7 + 1);
            for (var i = 0; i < 6; i++) {
              var u = 5 + r() * 24, v = 6 + r() * 26;
              Kit.line(c, px + u, py + v, px + u + 9, py + v + r() * 8 - 4, i % 2 ? '#f7fbfd' : '#7e98a9', 1.6);
            }
          } else if (ch === ' ') {
            Kit.line(c, px + 12, py + 28, px + 27, py + 13, 'rgba(255,255,255,.75)', 4);
          }
        }
      });
      map.forEach(function (row, y) {
        for (var x = 0; x < 8; x++) {
          if (row.charAt(x) === '#') Kit.block(c, x * T, y * T - 14, T, y < 5 && map[y + 1].charAt(x) !== '#');
        }
      });
      Kit.zamboni(c, 62, 46, 0, 1);
    },

    'bar-down': function (c) {
      Kit.ice(c, 320, 200);
      Kit.circle(c, 88, 104, 52);
      Kit.circle(c, 232, 104, 52);
      Kit.sideboards(c, 320, 200);
      Kit.net(c, 196, 142, 84, 38, 0.8);
      Kit.puck(c, 196, 116, 8);
      Kit.shout(c, 'Bar down', 184, 82, 27, 1, P.yellow, 320);
    },

    'grind-line': function (c) {
      Kit.ice(c, 320, 200);
      Kit.hline(c, 30, 320, P.blue, 10);
      Kit.line(c, 84, 150, 226, 62, P.yellow, 7, [2, 13]);
      Kit.skater(c, 76, 158, { ang: 1, s: 1.2 });
      Kit.skater(c, 238, 56, { ang: -0.4, s: 1.2 });
      Kit.skater(c, 120, 70, { team: 'red', ang: 2.6, s: 1.2 });
      Kit.skater(c, 232, 146, { team: 'red', ang: -1.2, s: 1.2 });
    },

    'keep-it-in': function (c) {
      Kit.ice(c, 320, 200);
      Kit.hline(c, 150, 320, P.blue, 14);
      Kit.sideboards(c, 320, 200);
      Kit.puck(c, 34, 96, 9);
      Kit.skater(c, 86, 132, { ang: -0.9, s: 1.4 });
    },

    'shootout': function (c) {
      Kit.ice(c, 320, 200);
      flipNet(c, 160, 92, 170, 54);
      Kit.hline(c, 92, 320, P.red, 5);
      Kit.ring(c, 88, 72, 13, 2);
      Kit.ring(c, 232, 72, 13, 2);
      Kit.goalie(c, 160, 106, 1.6);
      Kit.puck(c, 160, 176, 9);
    },

    'coaches-challenge': function (c) {
      Kit.ice(c, 320, 200);
      c.fillStyle = P.blue;
      c.fillRect(150, 0, 16, 200);
      Kit.skater(c, 186, 66, { ang: 1.57, s: 1.4 });
      Kit.puck(c, 122, 112, 9);
      Kit.skater(c, 84, 112, { ang: 1.57, s: 1.4 });
      Kit.box(c, 24, 164, 272, 18, 9, P.ink);
      Kit.box(c, 24, 164, 150, 18, 9, P.yellow);
      Kit.circ(c, 174, 173, 14, P.white, P.ink, 4);
    },

    'telestrator': function (c) {
      Kit.ice(c, 320, 200);
      Kit.circle(c, 214, 100, 58);
      c.strokeStyle = P.yellow;
      c.lineWidth = 8;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(66, 146);
      c.bezierCurveTo(90, 20, 180, 30, 176, 100);
      c.bezierCurveTo(174, 160, 250, 160, 268, 70);
      c.stroke();
      c.beginPath();
      c.moveTo(252, 84); c.lineTo(270, 62); c.lineTo(282, 88);
      c.stroke();
      Kit.skater(c, 62, 158, { ang: 0.2, s: 1.3 });
    }
  };

  function paint() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-art]'), function (cv) {
      var c = cv.getContext('2d'), k = cv.height / 200;
      c.setTransform(k, 0, 0, k, 0, 0);
      (ART[cv.getAttribute('data-art')] || function () { Kit.ice(c, 350, 200); })(c, cv.width / k);
    });
  }

  paint();
  // letters are drawn into the pictures, so redraw once the font is in
  if (document.fonts && document.fonts.load) document.fonts.load('800 20px Montserrat').then(paint, function () {});
})();
