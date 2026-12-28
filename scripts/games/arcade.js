/* ============================================================
   Scout Elite Arcade — shared helpers for every /arcade/ game.
   Load before each game's own script. Exposes window.Arcade:

   Arcade.colors            theme colors read from CSS custom props
   Arcade.setupCanvas(c, w, h [, maxCss])
                            DPR-aware canvas that fills its container
                            width while keeping a fixed logical
                            coordinate system (w x h). Also keeps the
                            board short enough to see all of it without
                            scrolling. Returns ctx.
   Arcade.endScore(v)       the big number on the end screen; null hides it.
   Arcade.loop(fn)          rAF loop, fn(dtSeconds); dt capped at 50ms.
                            Returns { stop() }.
   Arcade.onTap(el, fn)     unified touch/mouse press. fn(evt, pt)
                            where pt = { nx, ny } normalized 0..1
                            within el. Prevents scroll on el.
   Arcade.onKey(keys, fn)   keydown helper for desktop extras.
   Arcade.onDrag(canvas, w, h, handlers)   drags in board coordinates.
   Arcade.rounds({slug, start})   start screen, end screen, best score and
                            analytics for a score-chasing game. Call it before
                            the game's own onKey. Use this in new games.
   Arcade.dayNumber(y,m,d)  1 on that date, 2 the day after, and so on.
   Arcade.clockText(sec)    75 becomes 1:15.
   Arcade.best(key)         numeric best score from localStorage.
   Arcade.saveBest(key, s)  stores if s > current best; returns true
                            when a new best was set.
   Arcade.store / recall    tiny JSON localStorage helpers.
   Arcade.seededRand(seed)  deterministic PRNG (mulberry32), 0..1.
   Arcade.dayKey()          integer like 20260812 (local date), for
                            daily-seeded games.
   Arcade.vibrate(ms)       haptic tick on phones, no-op elsewhere.

   Analytics (GA4). gtag only loads on production builds, so all three of
   these are no-ops locally and must never throw:
   Arcade.share(text, done) a result to send on: share sheet in the app,
                            clipboard in a browser.
   Arcade.inApp             true inside the phone app.
   Arcade.trackPlay(game)   fires `arcade_play` the FIRST time a visitor
                            actually does something in a game, so a real
                            play is distinguishable from a page view.
                            Call it from the first meaningful input, not
                            from page load or a Start button.
   Arcade.trackDone(game, params)
                            fires `arcade_complete` when a run/level/puzzle
                            is genuinely finished.
   Arcade.track(name, params)
                            any other event.
   ============================================================ */

window.Arcade = (function () {
  'use strict';

  var rootStyle = getComputedStyle(document.documentElement);
  function cssVar(name, fallback) {
    var v = rootStyle.getPropertyValue(name).trim();
    return v || fallback;
  }

  var colors = {
    bg: cssVar('--card-bg', '#2a2a2a'),
    bgDeep: cssVar('--primary-bg', '#0a0a0a'),
    surface: cssVar('--secondary-bg', '#1a1a1a'),
    line: cssVar('--border-color', '#333333'),
    text: cssVar('--text-primary', '#ffffff'),
    dim: cssVar('--text-secondary', '#b3b3b3'),
    muted: cssVar('--text-muted', '#6b8aaa'),
    accent: cssVar('--accent-primary', '#007acc'),
    accentHover: cssVar('--accent-hover', '#0099ff'),
    success: cssVar('--success', '#28a745'),
    warning: cssVar('--warning', '#ffc107'),
    danger: cssVar('--danger', '#dc3545')
  };

  function setupCanvas(canvas, logicalW, logicalH, maxCssWidth) {
    var ctx = canvas.getContext('2d');
    var lastW = 0, lastH = 0;
    function fit() {
      var stage = canvas.parentElement;
      var parentW = stage.clientWidth || logicalW;
      // the whole board has to fit between the scoreboard and the bottom of
      // the screen, or the last thing you need to see is under the fold
      var top = stage.getBoundingClientRect().top + (window.scrollY || 0);
      var room = (window.innerHeight - top - 12) * (logicalW / logicalH);
      var cssW = Math.min(parentW, maxCssWidth || 640, Math.max(room, 250));
      var cssH = cssW * (logicalH / logicalW);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(canvas.width / logicalW, 0, 0, canvas.height / logicalH, 0, 0);
    }
    function refit() {
      // phone browsers fire resize as the address bar slides away: ignore
      // small height-only changes so the board never jumps mid-game
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return;
      lastW = window.innerWidth;
      lastH = window.innerHeight;
      fit();
    }
    refit();
    window.addEventListener('resize', refit);
    window.addEventListener('load', fit);
    return ctx;
  }

  function endScore(v) {
    var el = document.getElementById('overlay-big');
    if (!el) return;
    el.hidden = v === null || v === undefined;
    el.textContent = el.hidden ? '' : String(v);
  }

  function loop(fn) {
    var last = performance.now();
    var running = true;
    var raf;
    function frame(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      fn(dt);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () {
      last = performance.now();
    });
    return {
      stop: function () {
        running = false;
        cancelAnimationFrame(raf);
      }
    };
  }

  function onTap(el, fn) {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var r = el.getBoundingClientRect();
      fn(e, {
        nx: (e.clientX - r.left) / r.width,
        ny: (e.clientY - r.top) / r.height
      });
    });
  }

  /* The life of a score-chasing game, so they all start and end alike: the
     overlay, the Restart button, Enter or space to go again, the saved best
     and the analytics. Returns { playing, over(result) }. */
  function rounds(opts) {
    function $(id) { return document.getElementById(id); }
    var overlay = $('overlay'), again = $('restart'), endedAt = 0;
    var round = { playing: false, over: over };

    function showBest() { if ($('best')) $('best').textContent = best(opts.slug); }
    function start() {
      round.playing = true;
      overlay.hidden = true;
      endScore(null);
      opts.start();
    }
    // result: { score, title, msg, button, params }
    function over(result) {
      if (!round.playing) return;
      round.playing = false;
      endedAt = Date.now();
      var newBest = saveBest(opts.slug, result.score);
      showBest();
      endScore(result.score);
      $('overlay-title').textContent = result.title;
      $('overlay-msg').textContent = result.msg + (newBest ? ' New best.' : ' Best is ' + best(opts.slug) + '.');
      $('overlay-btn').textContent = result.button || 'Play again';
      overlay.hidden = false;
      vibrate(60);
      var params = { score: result.score };
      Object.keys(result.params || {}).forEach(function (k) { params[k] = result.params[k]; });
      trackDone(opts.slug, params);
    }

    showBest();
    $('overlay-btn').addEventListener('click', function () { this.blur(); start(); });
    if (again) again.addEventListener('click', function () { this.blur(); start(); });
    document.addEventListener('keydown', function (e) {
      if (round.playing || (e.key !== 'Enter' && e.key !== ' ')) return;
      if (e.target.closest && e.target.closest('button, a, summary, input')) return;
      e.preventDefault();
      e.stopImmediatePropagation(); // this press starts the game, nothing else
      if (Date.now() - endedAt > 500) start();
    });
    return round;
  }

  /* Drags in board coordinates: h.down(p), h.move(p), h.up(p), all optional.
     p = { x, y, touch }. A mouse also reports moves with no button held when
     h.hover is true. */
  function onDrag(canvas, w, h, on) {
    var active = null;
    function point(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * w, y: (e.clientY - r.top) / r.height * h, touch: e.pointerType === 'touch' };
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (active !== null || e.button > 0) return;
      e.preventDefault();
      active = e.pointerId;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ }
      if (on.down) on.down(point(e));
    });
    canvas.addEventListener('pointermove', function (e) {
      if (e.pointerId === active || (active === null && on.hover && e.pointerType === 'mouse')) {
        if (on.move) on.move(point(e));
      }
    });
    ['pointerup', 'pointercancel'].forEach(function (name) {
      canvas.addEventListener(name, function (e) {
        if (e.pointerId !== active) return;
        active = null;
        if (on.up) on.up(point(e));
      });
    });
  }

  // whole calendar days since a date, for numbering daily puzzles (first day = 1)
  function dayNumber(y, m, d) {
    var now = new Date();
    return Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(y, m - 1, d)) / 864e5) + 1;
  }

  function clockText(seconds) {
    var s = Math.floor(seconds);
    return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
  }

  function onKey(keys, fn) {
    document.addEventListener('keydown', function (e) {
      // Enter and space on a focused button or link belong to that button
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('button, a, summary, input')) return;
      if (keys.indexOf(e.key) !== -1) {
        e.preventDefault();
        fn(e.key);
      }
    });
  }

  var PREFIX = 'se-arcade-';

  /* In the phone app: the app keeps the saves (window.ARCADE_SAVES holds them at load), and shares, buzzes and counts
     plays for us. In a browser all of that is the browser's. */
  var native = window.ReactNativeWebView && window.ARCADE_SAVES ? window.ReactNativeWebView : null;
  function tell(msg) { native.postMessage(JSON.stringify(msg)); }

  function read(key) {
    return native ? window.ARCADE_SAVES[PREFIX + key] : localStorage.getItem(PREFIX + key);
  }

  function write(key, value) {
    if (native) {
      window.ARCADE_SAVES[PREFIX + key] = value;
      tell({ t: 'save', key: PREFIX + key, value: value });
      return;
    }
    try { localStorage.setItem(PREFIX + key, value); } catch (err) { /* private mode */ }
  }

  function best(key) {
    return Number(read(key) || 0);
  }

  function saveBest(key, score) {
    if (score > best(key)) {
      write(key, String(score));
      return true;
    }
    return false;
  }

  function store(key, obj) {
    write(key, JSON.stringify(obj));
  }

  function recall(key, fallback) {
    try {
      var raw = read(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function seededRand(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dayKey() {
    var d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  function vibrate(ms) {
    if (native) tell({ t: 'buzz', ms: ms });
    else if (navigator.vibrate) navigator.vibrate(ms);
  }

  /* A result to send to friends: the phone's share sheet in the app, the clipboard in a browser.
     done('shared' | 'copied' | 'failed') */
  function share(text, done) {
    if (native) {
      tell({ t: 'share', text: text });
      done('shared');
      return;
    }
    function fallback() {
      var ta = document.createElement('textarea'), ok = false;
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (err) { /* handled below */ }
      document.body.removeChild(ta);
      done(ok ? 'copied' : 'failed');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done('copied'); }, fallback);
    } else fallback();
  }

  /* ---- analytics ---- */
  var playedThisLoad = {};

  function track(name, params) {
    if (native) return tell({ t: 'track', name: name, params: params || {} });
    if (typeof window.gtag !== 'function') return; // no analytics off production
    try {
      window.gtag('event', name, params || {});
    } catch (err) {
      /* analytics must never break the game */
    }
  }

  function trackPlay(game, params) {
    if (playedThisLoad[game]) return; // once per page load
    playedThisLoad[game] = true;
    var p = params || {};
    p.game = game;
    track('arcade_play', p);
  }

  function trackDone(game, params) {
    var p = params || {};
    p.game = game;
    track('arcade_complete', p);
  }

  return {
    colors: colors,
    setupCanvas: setupCanvas,
    endScore: endScore,
    loop: loop,
    onTap: onTap,
    onKey: onKey,
    onDrag: onDrag,
    rounds: rounds,
    dayNumber: dayNumber,
    clockText: clockText,
    best: best,
    saveBest: saveBest,
    store: store,
    recall: recall,
    seededRand: seededRand,
    dayKey: dayKey,
    vibrate: vibrate,
    share: share,
    inApp: !!native,
    track: track,
    trackPlay: trackPlay,
    trackDone: trackDone
  };
})();
