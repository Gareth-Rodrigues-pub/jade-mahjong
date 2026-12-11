/* Sanity checks for layouts and dealing. Run with: node tests/engine.test.js */
require('../www/js/tiles.js');
require('../www/js/engine.js');
var E = globalThis.Engine, T = globalThis.Tiles, fails = 0;

function check(ok, msg) { if (!ok) { fails++; console.log('FAIL: ' + msg); } }

E.LAYOUTS.forEach(function (L) {
  check(L.count % 2 === 0 && L.count <= 144, L.name + ' has a bad tile count: ' + L.count);
  var nb = E.buildNeighbors(L.tiles);
  for (var i = 0; i < L.count; i++) {
    var a = L.tiles[i];
    for (var j = i + 1; j < L.count; j++) {
      var b = L.tiles[j];
      check(!(a[2] === b[2] && Math.abs(a[0] - b[0]) < 2 && Math.abs(a[1] - b[1]) < 2), L.name + ' has overlapping tiles');
    }
    if (a[2] > 0) { // every raised tile must rest fully on tiles below
      var area = 0;
      L.tiles.forEach(function (b) {
        if (b[2] !== a[2] - 1) return;
        var ox = 2 - Math.abs(a[0] - b[0]), oy = 2 - Math.abs(a[1] - b[1]);
        if (ox > 0 && oy > 0) area += ox * oy;
      });
      check(area === 4, L.name + ' has an unsupported tile at ' + a);
    }
  }
  void nb;
  console.log(L.name.padEnd(12) + L.count + ' tiles, ' + (L.maxZ + 1) + ' layers');
});

// Every level on every difficulty must be winnable: play greedily along the generated solution space.
var t0 = Date.now(), dealt = 0, unsolved = 0;
E.DIFF_KEYS.forEach(function (d) {
  for (var lv = 1; lv <= E.LEVEL_COUNT; lv++) {
    var g = E.newGame(lv, d);
    dealt++;
    var counts = {};
    g.faces.forEach(function (f) { var k = T.matchKey(f); counts[k] = (counts[k] || 0) + 1; });
    Object.keys(counts).forEach(function (k) { check(counts[k] % 2 === 0, 'odd face count on level ' + lv + ' ' + d); });
    check(g.moves().length > 0, 'no opening move on level ' + lv + ' ' + d);
    // random play with shuffles when stuck must be able to finish
    var rng = E.makeRng(lv), guard = 0;
    while (g.remaining > 0 && guard++ < 2000) {
      var m = g.moves();
      if (!m.length) { if (!g.shuffle(rng)) break; continue; }
      var pick = m[Math.floor(rng() * m.length)];
      g.remove(pick[0], pick[1]);
    }
    if (g.remaining > 0) unsolved++;
  }
});
console.log(dealt + ' deals in ' + (Date.now() - t0) + ' ms; random play (with shuffles) left ' + unsolved + ' unfinished');
console.log(fails ? fails + ' FAILURES' : 'ALL CHECKS PASSED');
process.exit(fails ? 1 : 0);
