/* Jade Mahjong — screens, input, sound and saving. */
(function () {
  'use strict';

  var E = window.Engine, T = window.Tiles;
  var $ = function (id) { return document.getElementById(id); };
  var STORE_KEY = 'jadeMahjong.v1';

  /* ---------- saved data ---------- */

  var store = (function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { /* first run */ }
    s = s || {};
    if (!E.DIFFS[s.diff]) s.diff = 'easy';
    if (typeof s.sound !== 'boolean') s.sound = true;
    if (typeof s.showPlayable !== 'boolean') s.showPlayable = false;
    s.progress = s.progress || {};
    E.DIFF_KEYS.forEach(function (d) {
      var p = s.progress[d] = s.progress[d] || {};
      p.unlocked = p.unlocked || 1;
      p.stars = p.stars || {};
    });
    return s;
  })();
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* storage unavailable */ }
  }

  /* ---------- sound (synthesised, no audio files) ---------- */

  var audio = null;
  function tone(freq, start, dur, type, vol) {
    if (!store.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + start;
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol || 0.12, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  var sfx = {
    pick: function () { tone(880, 0, 0.07, 'triangle', 0.1); },
    match: function () { tone(660, 0, 0.12, 'sine'); tone(990, 0.07, 0.18, 'sine'); },
    bad: function () { tone(150, 0, 0.12, 'square', 0.05); },
    shuffle: function () { for (var i = 0; i < 6; i++) tone(400 + i * 90, i * 0.04, 0.06, 'triangle', 0.07); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.13, 0.35, 'sine', 0.13); }); }
  };

  /* ---------- helpers ---------- */

  function fmtTime(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function fmtLeft(limit, used) { return limit === Infinity ? '∞' : String(Math.max(0, limit - used)); }
  function starsHtml(n) {
    var s = '';
    for (var i = 1; i <= 3; i++) s += '<span class="' + (i <= n ? 'on' : 'off') + '">★</span>';
    return s;
  }

  var current = 'home';
  function show(name) {
    current = name;
    ['home', 'levels', 'game'].forEach(function (id) { $(id).classList.toggle('hidden', id !== name); });
    if (name !== 'home') { try { history.pushState({ s: name }, ''); } catch (e) { /* ignore */ } }
  }

  /* ---------- dialogs ---------- */

  var dialogOpen = false;
  function dialog(html, buttons) {
    $('dlgBody').innerHTML = html;
    var box = $('dlgButtons');
    box.innerHTML = '';
    buttons.forEach(function (b) {
      var el = document.createElement('button');
      el.className = 'btn' + (b.primary ? ' primary' : '');
      el.textContent = b.label;
      el.disabled = !!b.disabled;
      el.onclick = function () { closeDialog(); b.fn && b.fn(); };
      box.appendChild(el);
    });
    $('overlay').classList.remove('hidden');
    dialogOpen = true;
  }
  function closeDialog() { $('overlay').classList.add('hidden'); dialogOpen = false; }

  /* ---------- home ---------- */

  function renderHome() {
    var seg = $('diffSeg');
    seg.innerHTML = '';
    E.DIFF_KEYS.forEach(function (d) {
      var b = document.createElement('button');
      b.textContent = E.DIFFS[d].label;
      b.className = d === store.diff ? 'on' : '';
      b.onclick = function () { store.diff = d; persist(); renderHome(); };
      seg.appendChild(b);
    });
    $('diffBlurb').textContent = E.DIFFS[store.diff].blurb;
    var sv = store.save, lvl = Math.min(store.progress[store.diff].unlocked, E.LEVEL_COUNT);
    $('btnPlay').textContent = sv && sv.diff === store.diff ? 'Continue level ' + sv.level : 'Play level ' + lvl;
    $('optSound').checked = store.sound;
    $('optPlayable').checked = store.showPlayable || E.DIFFS[store.diff].showPlayable;
    $('optPlayable').disabled = E.DIFFS[store.diff].showPlayable || store.diff === 'hard';
    if (store.diff === 'hard') $('optPlayable').checked = false;
  }
  function goHome() {
    stopTimer();
    closeDialog();
    renderHome();
    show('home');
  }

  $('btnPlay').onclick = function () {
    var sv = store.save;
    if (sv && sv.diff === store.diff) startLevel(sv.level, sv);
    else startLevel(Math.min(store.progress[store.diff].unlocked, E.LEVEL_COUNT));
  };
  $('btnLevels').onclick = function () { renderLevels(); show('levels'); };
  $('btnLevelsBack').onclick = goHome;
  $('optSound').onchange = function () { store.sound = this.checked; persist(); sfx.pick(); };
  $('optPlayable').onchange = function () { store.showPlayable = this.checked; persist(); };
  $('btnHow').onclick = function () {
    dialog('<h3>How to play</h3><ul>' +
      '<li>Clear the board by removing tiles in <b>matching pairs</b>.</li>' +
      '<li>A tile is playable when nothing sits on top of it and its <b>left or right side is open</b>.</li>' +
      '<li>Any Flower matches any Flower, and any Season matches any Season.</li>' +
      '<li><b>Hint</b> shows a pair, <b>Shuffle</b> re-deals what is left, <b>Undo</b> takes back a move. They refill every level.</li>' +
      '<li>Finish quickly and without shuffling to earn 3 stars.</li>' +
      '<li>Keyboard: H hint, S shuffle, U undo, Esc pause.</li></ul>',
      [{ label: 'Got it', primary: true }]);
  };

  /* ---------- level select ---------- */

  function renderLevels() {
    var p = store.progress[store.diff], grid = $('levelGrid'), total = 0;
    $('levelsDiff').textContent = '· ' + E.DIFFS[store.diff].label;
    grid.innerHTML = '';
    for (var lv = 1; lv <= E.LEVEL_COUNT; lv++) {
      (function (lv) {
        var info = E.levelInfo(lv), st = p.stars[lv] || 0, locked = lv > p.unlocked;
        total += st;
        var b = document.createElement('button');
        b.className = 'level' + (locked ? ' locked' : '') + (lv === p.unlocked ? ' current' : '');
        b.innerHTML = '<b>' + lv + '</b><small>' + info.name + ' · ' + info.tiles + '</small><span class="stars">' +
          (locked ? '🔒' : starsHtml(st)) + '</span>';
        if (!locked) b.onclick = function () { startLevel(lv); };
        grid.appendChild(b);
      })(lv);
    }
    $('levelsStars').innerHTML = '★ ' + total + ' / ' + (E.LEVEL_COUNT * 3);
    var cur = grid.querySelector('.current');
    if (cur) setTimeout(function () { cur.scrollIntoView({ block: 'center' }); }, 0);
  }

  /* ---------- game ---------- */

  var S = null;        // current session
  var timerId = null;
  var board = $('board');

  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      if (!S || S.over || S.paused || dialogOpen || document.hidden) return;
      S.time++;
      $('hudTime').textContent = fmtTime(S.time);
      if (S.time % 5 === 0) saveGame();
    }, 1000);
  }

  function startLevel(level, saved) {
    var game = E.newGame(level, store.diff);
    S = {
      game: game, level: level, time: 0, score: 0, hints: 0, shuffles: 0, undos: 0,
      sel: -1, combo: 0, lastMatch: 0, over: false, paused: false, els: []
    };
    if (saved && saved.faces && saved.faces.length === game.faces.length) {
      game.faces = saved.faces.slice();
      (saved.history || []).forEach(function (m) { game.remove(m[0], m[1]); });
      S.time = saved.time || 0; S.score = saved.score || 0;
      S.hints = saved.hints || 0; S.shuffles = saved.shuffles || 0; S.undos = saved.undos || 0;
    }
    var info = E.levelInfo(level);
    $('hudLevel').textContent = 'Level ' + level;
    $('hudName').textContent = info.name + ' · ' + game.diff.label;
    closeDialog();
    show('game');
    buildBoard(true);
    refresh();
    saveGame();
    startTimer();
    if (game.remaining > 0 && !game.moves().length) stuck();
  }

  function saveGame() {
    if (!S || S.over) return;
    store.save = {
      level: S.level, diff: S.game.diffKey, faces: S.game.faces, history: S.game.history,
      time: S.time, score: S.score, hints: S.hints, shuffles: S.shuffles, undos: S.undos
    };
    persist();
  }

  function buildBoard(animate) {
    var g = S.game, L = g.layout;
    board.innerHTML = '';
    S.els = L.tiles.map(function (p, i) {
      var el = document.createElement('div');
      el.className = 'tile' + (g.present[i] ? '' : ' gone') + (animate ? ' deal' : '');
      el.innerHTML = T.tileMarkup(g.faces[i]) + '<div class="hit" data-i="' + i + '"></div>';
      el.style.zIndex = p[2] * 100 + p[0] + p[1];
      if (animate) el.style.animationDelay = (p[2] * 90 + (p[0] + p[1]) * 6) + 'ms';
      board.appendChild(el);
      return el;
    });
    layoutBoard();
  }

  var DEPTH = 0.08; // tile thickness as a fraction of tile width
  function layoutBoard() {
    if (!S) return;
    var L = S.game.layout, wrap = $('boardWrap').getBoundingClientRect();
    var cols = (L.maxX + 2) / 2, rows = (L.maxY + 2) / 2;
    var needW = cols + 0.12 + L.maxZ * DEPTH, needH = rows * 1.32 + 0.12 + L.maxZ * DEPTH;
    var pad = Math.min(wrap.width, wrap.height) * 0.03;
    var W = Math.max(8, Math.min((wrap.width - pad * 2) / needW, (wrap.height - pad * 2) / needH, 170));
    board.style.width = needW * W + 'px';
    board.style.height = needH * W + 'px';
    board.style.left = (wrap.width - needW * W) / 2 + 'px';
    board.style.top = (wrap.height - needH * W) / 2 + 'px';
    L.tiles.forEach(function (p, i) {
      var st = S.els[i].style;
      st.width = 1.12 * W + 'px';
      st.height = 1.44 * W + 'px';
      st.left = (p[0] / 2 + (L.maxZ - p[2]) * DEPTH) * W + 'px';
      st.top = (p[1] / 2 * 1.32 + (L.maxZ - p[2]) * DEPTH) * W + 'px';
    });
  }
  window.addEventListener('resize', layoutBoard);

  function showPlayable() {
    var d = S.game.diff;
    return d.showPlayable || (S.game.diffKey !== 'hard' && store.showPlayable);
  }

  function refresh() {
    var g = S.game, d = g.diff;
    for (var i = 0; i < S.els.length; i++) {
      if (g.present[i]) S.els[i].classList.toggle('blocked', !g.isFree(i));
    }
    board.classList.toggle('show-playable', showPlayable());
    $('hudTime').textContent = fmtTime(S.time);
    $('hudScore').textContent = S.score;
    $('hudTiles').textContent = g.remaining;
    $('hudMoves').textContent = g.moves().length;
    $('cntHint').textContent = fmtLeft(d.hints, S.hints);
    $('cntShuffle').textContent = fmtLeft(d.shuffles, S.shuffles);
    $('cntUndo').textContent = fmtLeft(d.undos, S.undos);
    $('btnHint').disabled = S.hints >= d.hints;
    $('btnShuffle').disabled = S.shuffles >= d.shuffles || g.remaining < 4;
    $('btnUndo').disabled = S.undos >= d.undos || !g.history.length;
  }

  function clearMarks() {
    S.els.forEach(function (el) { el.classList.remove('hint'); });
  }
  function select(i) {
    if (S.sel >= 0) S.els[S.sel].classList.remove('sel');
    S.sel = i;
    if (i >= 0) S.els[i].classList.add('sel');
  }

  function tapTile(i) {
    if (!S || S.over || S.paused || dialogOpen) return;
    var g = S.game;
    if (!g.present[i]) return;
    if (!g.isFree(i)) {
      var el = S.els[i];
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      sfx.bad();
      return;
    }
    clearMarks();
    if (S.sel === i) { select(-1); sfx.pick(); return; }
    if (S.sel >= 0 && g.matches(S.sel, i)) {
      var a = S.sel;
      select(-1);
      removePair(a, i);
      return;
    }
    select(i);
    sfx.pick();
  }

  function removePair(a, b) {
    var g = S.game, now = Date.now();
    g.remove(a, b);
    S.els[a].classList.add('gone');
    S.els[b].classList.add('gone');
    S.combo = now - S.lastMatch < 4000 ? S.combo + 1 : 0;
    S.lastMatch = now;
    S.score += 100 + Math.min(S.combo, 8) * 25;
    sfx.match();
    refresh();
    if (g.remaining === 0) { win(); return; }
    saveGame();
    if (!g.moves().length) setTimeout(stuck, 350);
  }

  function hint() {
    if (!S || S.over || S.paused || dialogOpen) return;
    var g = S.game;
    if (S.hints >= g.diff.hints) return;
    var m = g.moves();
    if (!m.length) { stuck(); return; }
    clearMarks(); select(-1);
    var pick = m[0];
    S.els[pick[0]].classList.add('hint');
    S.els[pick[1]].classList.add('hint');
    S.hints++;
    S.score = Math.max(0, S.score - 30);
    sfx.pick();
    refresh(); saveGame();
    var els = [S.els[pick[0]], S.els[pick[1]]];
    setTimeout(function () { els.forEach(function (el) { el.classList.remove('hint'); }); }, 2600);
  }

  function shuffle() {
    if (!S || S.over || S.paused) return;
    var g = S.game;
    if (S.shuffles >= g.diff.shuffles || g.remaining < 4) return;
    g.shuffle(Math.random);
    S.shuffles++;
    select(-1);
    sfx.shuffle();
    buildBoard(true);
    refresh(); saveGame();
    if (!g.moves().length) setTimeout(stuck, 500);
  }

  function undo() {
    if (!S || S.over || S.paused) return;
    var g = S.game;
    if (S.undos >= g.diff.undos) return;
    var m = g.undo();
    if (!m) return;
    S.undos++;
    S.score = Math.max(0, S.score - 100);
    S.combo = 0;
    clearMarks(); select(-1);
    S.els[m[0]].classList.remove('gone', 'deal');
    S.els[m[1]].classList.remove('gone', 'deal');
    sfx.pick();
    refresh(); saveGame();
  }

  function restart() {
    store.save = null;
    startLevel(S.level);
  }

  function pause() {
    if (!S || S.over || dialogOpen) return;
    S.paused = true;
    board.style.visibility = 'hidden';
    var resume = function () { S.paused = false; board.style.visibility = ''; };
    dialog('<h3>Paused</h3><p>Level ' + S.level + ' · ' + fmtTime(S.time) + ' · ' + S.game.remaining + ' tiles left</p>' +
      '<p>Your game is saved automatically.</p>', [
      { label: 'Resume', primary: true, fn: resume },
      { label: 'Restart', fn: function () { resume(); restart(); } },
      { label: 'Menu', fn: function () { resume(); goHome(); } }
    ]);
  }

  function stuck() {
    if (!S || S.over || dialogOpen) return;
    var g = S.game, d = g.diff;
    if (g.remaining === 0 || g.moves().length) return;
    sfx.bad();
    var canShuffle = S.shuffles < d.shuffles && g.remaining >= 4;
    var canUndo = S.undos < d.undos && g.history.length > 0;
    dialog('<h3>No more moves</h3><p>' + g.remaining + ' tiles are left but none of the open ones match.</p>', [
      { label: 'Shuffle (' + fmtLeft(d.shuffles, S.shuffles) + ')', primary: canShuffle, disabled: !canShuffle, fn: shuffle },
      { label: 'Undo (' + fmtLeft(d.undos, S.undos) + ')', disabled: !canUndo, fn: undo },
      { label: 'Restart', primary: !canShuffle, fn: restart }
    ]);
  }

  function win() {
    var g = S.game, d = g.diff, n = g.layout.count;
    S.over = true;
    stopTimer();
    var target = Math.round(n * d.secPerTile);
    var bonus = Math.max(0, target - S.time) * 5;
    S.score += bonus;
    var stars = 3 - (S.time > target ? 1 : 0) - (S.shuffles > 0 ? 1 : 0);
    var p = store.progress[g.diffKey], last = S.level >= E.LEVEL_COUNT, level = S.level;
    p.stars[level] = Math.max(p.stars[level] || 0, stars);
    p.unlocked = Math.max(p.unlocked, Math.min(level + 1, E.LEVEL_COUNT));
    store.save = null;
    persist();
    refresh();
    sfx.win();
    var tips = [];
    if (S.time > target) tips.push('finish within ' + fmtTime(target));
    if (S.shuffles > 0) tips.push('avoid shuffling');
    setTimeout(function () {
      dialog('<h3>Level ' + level + ' complete!</h3><div class="big-stars stars">' + starsHtml(stars) + '</div>' +
        '<div class="result"><div><span>Time</span><b>' + fmtTime(S.time) + '</b></div><div><span>Score</span><b>' + S.score +
        '</b></div><div><span>Time bonus</span><b>+' + bonus + '</b></div></div>' +
        (tips.length ? '<p>For 3 stars: ' + tips.join(' and ') + '.</p>' : '<p>Perfect clear!</p>') +
        (last ? '<p>You have finished every level on ' + d.label + '!</p>' : ''), [
        last ? { label: 'Levels', primary: true, fn: function () { renderLevels(); show('levels'); } }
             : { label: 'Next level', primary: true, fn: function () { startLevel(level + 1); } },
        { label: 'Replay', fn: function () { startLevel(level); } },
        { label: 'Menu', fn: goHome }
      ]);
    }, 450);
  }

  /* ---------- input ---------- */

  board.addEventListener('pointerdown', function (ev) {
    var t = ev.target;
    if (t && t.classList.contains('hit')) { ev.preventDefault(); tapTile(+t.getAttribute('data-i')); }
  });
  $('btnHint').onclick = hint;
  $('btnShuffle').onclick = shuffle;
  $('btnUndo').onclick = undo;
  $('btnPause').onclick = pause;

  document.addEventListener('keydown', function (ev) {
    if (current !== 'game' || dialogOpen) return;
    var k = ev.key.toLowerCase();
    if (k === 'h') hint();
    else if (k === 's') shuffle();
    else if (k === 'u' || (k === 'z' && (ev.ctrlKey || ev.metaKey))) undo();
    else if (k === 'escape' || k === 'p') pause();
  });

  // Android back button / browser back: return to the menu (the game is already saved).
  window.addEventListener('popstate', function () {
    if (current !== 'home') { if (S) { S.paused = false; board.style.visibility = ''; } saveGame(); goHome(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) saveGame(); });
  document.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });

  /* ---------- boot ---------- */

  $('defs').innerHTML = T.defsMarkup();
  renderHome();

  // Offline cache for the installed web app. Not needed inside the Android app, which bundles the files.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.Capacitor) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache unavailable */ });
  }

  // small hook used by automated checks
  window.__jade = { state: function () { return S; }, startLevel: startLevel, store: store };
})();
