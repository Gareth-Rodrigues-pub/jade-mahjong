/* Jade Mahjong — layouts, dealing and rules. No DOM in here, so it can be tested with Node. */
(function (global) {
  'use strict';

  var Tiles = global.Tiles;

  /* ---------- layouts ----------
     Positions are in half-tile units: a tile at (x, y) covers x..x+2, y..y+2.
     Helpers below take whole-tile columns/rows (halves allowed, e.g. 3.5). */

  function rect(out, col, row, w, h, z) {
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) out.push([(col + c) * 2, (row + r) * 2, z]);
  }
  function spans(out, z, rows) { // rows: [row, firstCol, lastCol, firstCol, lastCol, ...]
    rows.forEach(function (d) {
      for (var k = 1; k < d.length; k += 2) rect(out, d[k], d[0], d[k + 1] - d[k] + 1, 1, z);
    });
  }

  var LAYOUT_DEFS = [
    ['Garden', function (o) {
      rect(o, 0, 0, 6, 4, 0); rect(o, 1, 1, 4, 2, 1);
    }],
    ['Bridge', function (o) {
      rect(o, 0, 0, 10, 3, 0); rect(o, 1, 0.5, 8, 2, 1); rect(o, 4, 1, 2, 1, 2);
    }],
    ['Pyramid', function (o) {
      rect(o, 0, 0, 6, 6, 0); rect(o, 1, 1, 4, 4, 1); rect(o, 2, 2, 2, 2, 2);
    }],
    ['Twin Towers', function (o) {
      [0, 6].forEach(function (c) {
        rect(o, c, 0, 4, 4, 0); rect(o, c + 0.5, 0.5, 3, 3, 1); rect(o, c + 1, 1, 2, 2, 2); rect(o, c + 1.5, 1.5, 1, 1, 3);
      });
      rect(o, 4, 1, 2, 2, 0);
    }],
    ['Cross', function (o) {
      rect(o, 3, 0, 4, 8, 0); rect(o, 0, 2, 3, 4, 0); rect(o, 7, 2, 3, 4, 0);
      rect(o, 4, 1, 2, 6, 1); rect(o, 1, 3, 3, 2, 1); rect(o, 6, 3, 3, 2, 1);
      rect(o, 4, 3, 2, 2, 2);
    }],
    ['Diamond', function (o) {
      spans(o, 0, [[0, 4, 7], [1, 3, 8], [2, 2, 9], [3, 0, 11], [4, 2, 9], [5, 3, 8], [6, 4, 7]]);
      spans(o, 1, [[1, 4, 7], [2, 3, 8], [3, 2, 9], [4, 3, 8], [5, 4, 7]]);
      spans(o, 2, [[2, 4, 7], [3, 4, 7], [4, 4, 7]]);
      spans(o, 3, [[3, 5, 6]]);
    }],
    ['Fortress', function (o) {
      rect(o, 0, 0, 10, 6, 0);
      rect(o, 0, 0, 10, 1, 1); rect(o, 0, 5, 10, 1, 1); rect(o, 0, 1, 1, 4, 1); rect(o, 9, 1, 1, 4, 1);
      rect(o, 3, 2, 4, 2, 1);
      rect(o, 0, 0, 1, 1, 2); rect(o, 9, 0, 1, 1, 2); rect(o, 0, 5, 1, 1, 2); rect(o, 9, 5, 1, 1, 2);
      rect(o, 4, 2.5, 2, 1, 2);
    }],
    ['Butterfly', function (o) {
      spans(o, 0, [[0, 0, 2, 9, 11], [1, 0, 3, 8, 11], [2, 0, 4, 7, 11], [3, 1, 10], [4, 1, 10], [5, 0, 4, 7, 11], [6, 0, 3, 8, 11], [7, 0, 2, 9, 11]]);
      spans(o, 1, [[1, 1, 2, 9, 10], [2, 1, 3, 8, 10], [3, 2, 9], [4, 2, 9], [5, 1, 3, 8, 10], [6, 1, 2, 9, 10]]);
      spans(o, 2, [[3, 4, 7], [4, 4, 7]]);
      rect(o, 5, 3.5, 2, 1, 3);
    }],
    ['Castle', function (o) {
      rect(o, 0, 0, 12, 7, 0);
      rect(o, 0, 0, 2, 2, 1); rect(o, 10, 0, 2, 2, 1); rect(o, 0, 5, 2, 2, 1); rect(o, 10, 5, 2, 2, 1);
      rect(o, 4, 2, 4, 3, 1);
      rect(o, 0.5, 0.5, 1, 1, 2); rect(o, 10.5, 0.5, 1, 1, 2); rect(o, 0.5, 5.5, 1, 1, 2); rect(o, 10.5, 5.5, 1, 1, 2);
      rect(o, 5, 2.5, 2, 2, 2);
    }],
    ['Colosseum', function (o) {
      rect(o, 0, 0, 14, 7, 0);
      rect(o, 1, 1, 12, 1, 1); rect(o, 1, 5, 12, 1, 1); rect(o, 1, 2, 1, 3, 1); rect(o, 12, 2, 1, 3, 1);
      rect(o, 5, 2.5, 4, 2, 1);
      rect(o, 1, 1, 1, 1, 2); rect(o, 12, 1, 1, 1, 2); rect(o, 1, 5, 1, 1, 2); rect(o, 12, 5, 1, 1, 2);
      rect(o, 6, 3, 2, 1, 2);
    }],
    ['Turtle', function (o) { // the classic 144-tile layout
      spans(o, 0, [[0, 1, 12], [1, 3, 10], [2, 2, 11], [3, 1, 12], [4, 1, 12], [5, 2, 11], [6, 3, 10], [7, 1, 12]]);
      rect(o, 0, 3.5, 1, 1, 0); rect(o, 13, 3.5, 2, 1, 0);
      rect(o, 4, 1, 6, 6, 1); rect(o, 5, 2, 4, 4, 2); rect(o, 6, 3, 2, 2, 3); rect(o, 6.5, 3.5, 1, 1, 4);
    }]
  ];

  var LAYOUTS = LAYOUT_DEFS.map(function (d) {
    var pts = [];
    d[1](pts);
    var minX = Infinity, minY = Infinity, maxX = 0, maxY = 0, maxZ = 0;
    pts.forEach(function (p) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); });
    pts.forEach(function (p) {
      p[0] -= minX; p[1] -= minY;
      maxX = Math.max(maxX, p[0]); maxY = Math.max(maxY, p[1]); maxZ = Math.max(maxZ, p[2]);
    });
    return { name: d[0], tiles: pts, maxX: maxX, maxY: maxY, maxZ: maxZ, count: pts.length };
  });

  /* ---------- difficulty ---------- */

  var DIFFS = {
    easy: {
      label: 'Easy', blurb: 'Four of each tile, playable tiles lit up, unlimited hints, shuffles and undo.',
      hints: Infinity, shuffles: Infinity, undos: Infinity, deck: 'quads', secPerTile: 6, showPlayable: true
    },
    normal: {
      label: 'Normal', blurb: 'Standard tile mix. 5 hints and 3 shuffles per level, unlimited undo.',
      hints: 5, shuffles: 3, undos: Infinity, deck: 'mixed', secPerTile: 4.5, showPlayable: false
    },
    hard: {
      label: 'Hard', blurb: 'Fewest duplicate tiles. 2 hints, 1 shuffle and 5 undos per level.',
      hints: 2, shuffles: 1, undos: 5, deck: 'pairs', secPerTile: 3.5, showPlayable: false
    }
  };
  var DIFF_KEYS = ['easy', 'normal', 'hard'];

  /* ---------- random ---------- */

  function makeRng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffleArr(a, rng) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- geometry ---------- */

  function buildNeighbors(pts) {
    var n = pts.length, above = [], left = [], right = [], i, j;
    for (i = 0; i < n; i++) { above.push([]); left.push([]); right.push([]); }
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        if (i === j) continue;
        var dx = pts[j][0] - pts[i][0], dy = pts[j][1] - pts[i][1], dz = pts[j][2] - pts[i][2];
        if (Math.abs(dy) >= 2) continue;
        if (dz === 1 && Math.abs(dx) < 2) above[i].push(j);
        else if (dz === 0 && dx === -2) left[i].push(j);
        else if (dz === 0 && dx === 2) right[i].push(j);
      }
    }
    return { above: above, left: left, right: right };
  }

  function isFreeIn(i, present, nb) {
    var k, a = nb.above[i];
    for (k = 0; k < a.length; k++) if (present[a[k]]) return false;
    var l = nb.left[i], lf = true;
    for (k = 0; k < l.length; k++) if (present[l[k]]) { lf = false; break; }
    if (lf) return true;
    var r = nb.right[i];
    for (k = 0; k < r.length; k++) if (present[r[k]]) return false;
    return true;
  }

  /* ---------- dealing ---------- */

  // Pick the pairs of faces used for a board of `count` tiles.
  function choosePairs(count, deck, rng) {
    var need = count / 2, groups = [], f, i;
    for (f = 0; f < 34; f++) groups.push([[f, f], [f, f]]);
    var fl = shuffleArr([34, 35, 36, 37], rng), se = shuffleArr([38, 39, 40, 41], rng);
    groups.push([[fl[0], fl[1]], [fl[2], fl[3]]]);
    groups.push([[se[0], se[1]], [se[2], se[3]]]);
    shuffleArr(groups, rng);
    var out = [];
    if (deck === 'quads') {          // as many complete sets of four as possible
      for (i = 0; out.length < need; i++) {
        out.push(groups[i][0]);
        if (out.length < need) out.push(groups[i][1]);
      }
    } else if (deck === 'pairs') {   // as many different faces as possible
      for (i = 0; i < groups.length && out.length < need; i++) out.push(groups[i][0]);
      for (i = 0; i < groups.length && out.length < need; i++) out.push(groups[i][1]);
    } else {
      var all = [];
      groups.forEach(function (g) { all.push(g[0], g[1]); });
      shuffleArr(all, rng);
      out = all.slice(0, need);
    }
    return out;
  }

  // Place pairs by "playing the board backwards", which guarantees a solution exists.
  function assignSolvable(indices, pairs, nb, total, rng) {
    for (var attempt = 0; attempt < 400; attempt++) {
      var present = new Array(total).fill(false), faces = {}, left = indices.length, ok = true, i;
      for (i = 0; i < indices.length; i++) present[indices[i]] = true;
      var order = shuffleArr(pairs.slice(), rng);
      for (var p = 0; p < order.length; p++) {
        var free = [];
        for (i = 0; i < indices.length; i++) {
          var id = indices[i];
          if (present[id] && isFreeIn(id, present, nb)) free.push(id);
        }
        if (free.length < 2) { ok = false; break; }
        var a = free.splice(Math.floor(rng() * free.length), 1)[0];
        var b = free[Math.floor(rng() * free.length)];
        var flip = rng() < 0.5;
        faces[a] = order[p][flip ? 1 : 0]; faces[b] = order[p][flip ? 0 : 1];
        present[a] = present[b] = false; left -= 2;
      }
      if (ok && left === 0) return faces;
    }
    return null;
  }

  function assignRandom(indices, pairs, rng) {
    var flat = [], faces = {};
    pairs.forEach(function (p) { flat.push(p[0], p[1]); });
    shuffleArr(flat, rng);
    indices.forEach(function (id, k) { faces[id] = flat[k]; });
    return faces;
  }

  /* ---------- game ---------- */

  function Game(layoutIndex, diffKey, seed) {
    var L = LAYOUTS[layoutIndex], rng = makeRng(seed);
    this.layout = L;
    this.diffKey = diffKey;
    this.diff = DIFFS[diffKey];
    this.nb = buildNeighbors(L.tiles);
    this.present = new Array(L.count).fill(true);
    this.remaining = L.count;
    this.history = [];
    var all = L.tiles.map(function (_, i) { return i; });
    var pairs = choosePairs(L.count, this.diff.deck, rng);
    var faces = assignSolvable(all, pairs, this.nb, L.count, rng) || assignRandom(all, pairs, rng);
    this.faces = all.map(function (i) { return faces[i]; });
  }

  Game.prototype.isFree = function (i) {
    return this.present[i] && isFreeIn(i, this.present, this.nb);
  };
  Game.prototype.freeTiles = function () {
    var out = [];
    for (var i = 0; i < this.present.length; i++) if (this.isFree(i)) out.push(i);
    return out;
  };
  Game.prototype.matches = function (a, b) {
    return a !== b && Tiles.matchKey(this.faces[a]) === Tiles.matchKey(this.faces[b]);
  };
  Game.prototype.moves = function () {
    var free = this.freeTiles(), byKey = {}, out = [], self = this;
    free.forEach(function (i) {
      var k = Tiles.matchKey(self.faces[i]);
      (byKey[k] = byKey[k] || []).push(i);
    });
    Object.keys(byKey).forEach(function (k) {
      var g = byKey[k];
      for (var i = 0; i < g.length; i++) for (var j = i + 1; j < g.length; j++) out.push([g[i], g[j]]);
    });
    return out;
  };
  Game.prototype.remove = function (a, b) {
    this.present[a] = this.present[b] = false;
    this.remaining -= 2;
    this.history.push([a, b]);
  };
  Game.prototype.undo = function () {
    var m = this.history.pop();
    if (!m) return null;
    this.present[m[0]] = this.present[m[1]] = true;
    this.remaining += 2;
    return m;
  };
  // Re-deal the faces of the tiles still on the board (solvable whenever the shape allows it).
  Game.prototype.shuffle = function (rng) {
    var idx = [], byKey = {}, pairs = [], self = this, i;
    for (i = 0; i < this.present.length; i++) if (this.present[i]) idx.push(i);
    idx.forEach(function (id) {
      var k = Tiles.matchKey(self.faces[id]);
      (byKey[k] = byKey[k] || []).push(self.faces[id]);
    });
    Object.keys(byKey).forEach(function (k) {
      var g = byKey[k];
      for (var j = 0; j + 1 < g.length; j += 2) pairs.push([g[j], g[j + 1]]);
    });
    var faces = assignSolvable(idx, pairs, this.nb, this.present.length, rng);
    var solvable = !!faces;
    if (!faces) faces = assignRandom(idx, pairs, rng);
    idx.forEach(function (id) { self.faces[id] = faces[id]; });
    return solvable;
  };

  /* ---------- levels ---------- */

  var LEVEL_COUNT = LAYOUTS.length * 6; // every layout six times, each with a different deal

  function levelInfo(level) { // level is 1-based
    var li = (level - 1) % LAYOUTS.length;
    var round = Math.floor((level - 1) / LAYOUTS.length) + 1;
    return { layoutIndex: li, round: round, name: LAYOUTS[li].name, tiles: LAYOUTS[li].count };
  }
  function levelSeed(level, diffKey) {
    return (level * 7919 + DIFF_KEYS.indexOf(diffKey) * 104729 + 12345) >>> 0;
  }
  function newGame(level, diffKey) {
    return new Game(levelInfo(level).layoutIndex, diffKey, levelSeed(level, diffKey));
  }

  global.Engine = {
    LAYOUTS: LAYOUTS, DIFFS: DIFFS, DIFF_KEYS: DIFF_KEYS, LEVEL_COUNT: LEVEL_COUNT,
    Game: Game, newGame: newGame, levelInfo: levelInfo, makeRng: makeRng, buildNeighbors: buildNeighbors
  };
})(typeof window !== 'undefined' ? window : globalThis);
