/* Jade Mahjong — tile artwork.
   Every face is vector SVG drawn in a 100 x 132 box, so it stays razor sharp
   at any screen resolution. */
(function (global) {
  'use strict';

  var G = { d: '#0a5c33', m: '#19a05b', l: '#8fe0b0' };
  var R = { d: '#9c1420', m: '#e2403f', l: '#ffb3a8' };
  var B = { d: '#12336b', m: '#2f6fc6', l: '#a9cdf7' };
  var CJK = "'KaiTi','Kaiti SC','STKaiti','BiauKai','DFKai-SB','Noto Serif CJK SC','Songti SC','SimSun','Microsoft YaHei','Noto Sans CJK SC',serif";
  var LATIN = "Georgia,'Times New Roman',serif";

  function n(v) { return Math.round(v * 100) / 100; }

  /* ---------- shared pieces ---------- */

  function corner(txt, color) {
    return '<text x="6" y="17" font-family="' + LATIN + '" font-size="13" font-weight="700" fill="' +
      (color || '#3b3a30') + '" opacity=".85">' + txt + '</text>';
  }

  function coin(cx, cy, r, c) {
    var s = '<g transform="translate(' + cx + ' ' + cy + ') scale(' + n(r / 20) + ')">';
    s += '<circle r="20" fill="' + c.d + '"/>';
    s += '<circle r="19" fill="none" stroke="' + c.m + '" stroke-width="1"/>';
    s += '<circle r="16.6" fill="none" stroke="#fff6dc" stroke-width="1.7"/>';
    s += '<circle r="13.6" fill="' + c.m + '"/>';
    for (var i = 0; i < 8; i++) {
      s += '<ellipse cx="0" cy="-8.6" rx="2.5" ry="4.4" fill="#fff6dc" transform="rotate(' + (i * 45) + ')"/>';
    }
    s += '<circle r="4.8" fill="' + c.d + '"/><circle r="2.1" fill="#fff6dc"/>';
    s += '<path d="M-14 -9 A17 17 0 0 1 -4 -16" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".45"/>';
    return s + '</g>';
  }

  function bigCoin(cx, cy) {
    var s = '<g transform="translate(' + cx + ' ' + cy + ')">';
    s += '<circle r="36" fill="' + G.d + '"/>';
    s += '<circle r="33.4" fill="none" stroke="#fff6dc" stroke-width="1.6"/>';
    for (var i = 0; i < 20; i++) {
      s += '<circle cx="0" cy="-29.3" r="2.1" fill="#f3c64b" transform="rotate(' + (i * 18) + ')"/>';
    }
    s += '<circle r="25" fill="' + R.d + '"/>';
    s += '<circle r="23.4" fill="none" stroke="#fff6dc" stroke-width="1.2"/>';
    s += '<circle r="21" fill="' + R.m + '"/>';
    for (i = 0; i < 12; i++) {
      s += '<ellipse cx="0" cy="-13.6" rx="3" ry="6.6" fill="#fff6dc" transform="rotate(' + (i * 30) + ')"/>';
    }
    s += '<circle r="9" fill="' + B.d + '"/>';
    s += '<circle r="7.4" fill="none" stroke="#fff6dc" stroke-width="1"/>';
    for (i = 0; i < 6; i++) {
      s += '<ellipse cx="0" cy="-3.6" rx="1.5" ry="2.6" fill="#f3c64b" transform="rotate(' + (i * 60) + ')"/>';
    }
    s += '<circle r="1.6" fill="#fff6dc"/>';
    s += '<path d="M-27 -17 A32 32 0 0 1 -9 -30.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
    return s + '</g>';
  }

  function stick(cx, cy, h, c, rot) {
    var t = -h / 2;
    var s = '<g transform="translate(' + cx + ' ' + cy + ')' + (rot ? ' rotate(' + rot + ')' : '') + '">';
    s += '<rect x="-4.6" y="' + t + '" width="9.2" height="' + h + '" rx="4" fill="' + c.d + '"/>';
    s += '<rect x="-3.1" y="' + (t + 1.4) + '" width="6.2" height="' + (h - 2.8) + '" rx="3" fill="' + c.m + '"/>';
    s += '<rect x="-1.9" y="' + (t + 4.5) + '" width="1.5" height="' + n(h / 2 - 8) + '" rx=".7" fill="' + c.l + '" opacity=".9"/>';
    s += '<rect x="-1.9" y="3.5" width="1.5" height="' + n(h / 2 - 8) + '" rx=".7" fill="' + c.l + '" opacity=".9"/>';
    s += '<rect x="-5.8" y="-2" width="11.6" height="4" rx="2" fill="' + c.d + '"/>';
    s += '<rect x="-5.8" y="' + t + '" width="11.6" height="3.6" rx="1.8" fill="' + c.d + '"/>';
    s += '<rect x="-5.8" y="' + (h / 2 - 3.6) + '" width="11.6" height="3.6" rx="1.8" fill="' + c.d + '"/>';
    return s + '</g>';
  }

  function bird() {
    var s = '', angles = [-56, -28, 0, 28, 56], i;
    // tail fan
    for (i = 0; i < angles.length; i++) {
      s += '<g transform="rotate(' + angles[i] + ' 50 88)">';
      s += '<path d="M50 88 Q39 62 50 30 Q61 62 50 88Z" fill="' + G.m + '" stroke="' + G.d + '" stroke-width="1.2"/>';
      s += '<path d="M50 86 L50 40" stroke="' + G.d + '" stroke-width="1"/>';
      s += '<path d="M50 74 l-5 -6 M50 74 l5 -6 M50 64 l-5.5 -6 M50 64 l5.5 -6" stroke="' + G.d + '" stroke-width=".9" fill="none"/>';
      s += '<ellipse cx="50" cy="44" rx="6.4" ry="7.6" fill="#f3c64b"/>';
      s += '<ellipse cx="50" cy="44.6" rx="4.3" ry="5.3" fill="' + B.m + '"/>';
      s += '<circle cx="50" cy="45.4" r="2.1" fill="' + B.d + '"/>';
      s += '</g>';
    }
    // legs
    s += '<path d="M45 104 L44 115 M44 115 l-5 3 M44 115 l1 4 M44 115 l5 2.4" stroke="#c98a12" stroke-width="2" fill="none" stroke-linecap="round"/>';
    s += '<path d="M55 104 L56 115 M56 115 l-5 2.4 M56 115 l-1 4 M56 115 l5 3" stroke="#c98a12" stroke-width="2" fill="none" stroke-linecap="round"/>';
    // body
    s += '<path d="M50 62 C38 70 34 90 41 101 C46 108 54 108 59 101 C66 90 62 70 50 62Z" fill="' + B.m + '" stroke="' + B.d + '" stroke-width="1.4"/>';
    s += '<path d="M43 82 C45 96 54 101 58 99 C60 90 56 81 43 82Z" fill="' + R.m + '" stroke="' + R.d + '" stroke-width="1.1"/>';
    s += '<path d="M46 86 q5 2 9 9 M45 90 q4 2 7 8" stroke="#fff6dc" stroke-width="1" fill="none" opacity=".8"/>';
    s += '<path d="M44 72 q6 4 12 0 M43.4 77 q6.6 4 13.2 0" stroke="#fff6dc" stroke-width="1" fill="none" opacity=".7"/>';
    // neck + head
    s += '<path d="M45 68 C45 60 46 56 50 54 C54 56 55 60 55 68Z" fill="' + B.m + '" stroke="' + B.d + '" stroke-width="1.2"/>';
    s += '<circle cx="50" cy="53" r="7.6" fill="' + B.d + '"/>';
    s += '<circle cx="50" cy="53" r="6" fill="' + B.m + '"/>';
    s += '<path d="M56.6 51 L66 54 L56.6 56.4Z" fill="#f3c64b" stroke="#a66c00" stroke-width=".8"/>';
    s += '<circle cx="52.2" cy="51.4" r="2.2" fill="#fff"/><circle cx="52.7" cy="51.5" r="1.1" fill="#111"/>';
    // crest
    s += '<path d="M48 46 L44 37 M50 45.4 L50 35 M52 46 L56 37" stroke="' + R.d + '" stroke-width="1.3" fill="none"/>';
    s += '<circle cx="44" cy="36.4" r="2.1" fill="' + R.m + '"/><circle cx="50" cy="34.4" r="2.1" fill="' + R.m + '"/><circle cx="56" cy="36.4" r="2.1" fill="' + R.m + '"/>';
    return s;
  }

  function cjk(ch, x, y, size, fill) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="' + CJK + '" font-size="' + size +
      '" font-weight="700" fill="' + fill + '">' + ch + '</text>';
  }

  function blossom(cx, cy, r, petal, edge, center, count) {
    count = count || 5;
    var s = '<g transform="translate(' + cx + ' ' + cy + ')">';
    for (var i = 0; i < count; i++) {
      s += '<circle cx="0" cy="' + n(-r * 0.62) + '" r="' + n(r * 0.5) + '" fill="' + petal + '" stroke="' + edge +
        '" stroke-width=".8" transform="rotate(' + n(i * 360 / count) + ')"/>';
    }
    s += '<circle r="' + n(r * 0.3) + '" fill="' + center + '"/>';
    for (i = 0; i < count; i++) {
      s += '<circle cx="0" cy="' + n(-r * 0.45) + '" r="' + n(r * 0.07) + '" fill="' + edge + '" transform="rotate(' + n(i * 360 / count + 36) + ')"/>';
    }
    return s + '</g>';
  }

  function leaf(x, y, len, rot, c) {
    return '<path transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')" d="M0 0 Q' + n(len * 0.5) + ' ' + n(-len * 0.26) +
      ' ' + len + ' 0 Q' + n(len * 0.5) + ' ' + n(len * 0.26) + ' 0 0Z" fill="' + c.m + '" stroke="' + c.d + '" stroke-width=".9"/>' +
      '<path transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')" d="M2 0 L' + n(len - 3) + ' 0" stroke="' + c.d + '" stroke-width=".7"/>';
  }

  function frame(color) {
    return '<rect x="6.5" y="22" width="87" height="74" rx="5" fill="none" stroke="' + color + '" stroke-width="1" opacity=".5"/>';
  }

  /* ---------- the 42 faces ---------- */

  function dots(v) {
    var s = corner(v, B.d), i, j;
    switch (v) {
      case 1: s += bigCoin(50, 70); break;
      case 2: s += coin(50, 43, 21, G) + coin(50, 97, 21, B); break;
      case 3: s += coin(27, 38, 15.5, B) + coin(50, 70, 15.5, R) + coin(73, 102, 15.5, G); break;
      case 4: s += coin(30, 44, 18, B) + coin(70, 44, 18, G) + coin(30, 96, 18, G) + coin(70, 96, 18, B); break;
      case 5: s += coin(27, 40, 15, B) + coin(73, 40, 15, G) + coin(50, 70, 15, R) + coin(27, 100, 15, G) + coin(73, 100, 15, B); break;
      case 6:
        s += coin(31, 36, 14.5, G) + coin(69, 36, 14.5, G);
        s += coin(31, 75, 14.5, R) + coin(69, 75, 14.5, R) + coin(31, 106, 14.5, R) + coin(69, 106, 14.5, R);
        break;
      case 7:
        s += coin(30, 29, 10, G) + coin(50, 38, 10, G) + coin(70, 47, 10, G);
        s += coin(33, 78, 12.5, R) + coin(67, 78, 12.5, R) + coin(33, 107, 12.5, R) + coin(67, 107, 12.5, R);
        break;
      case 8:
        for (i = 0; i < 4; i++) s += coin(33, 29 + i * 26, 12, B) + coin(67, 29 + i * 26, 12, B);
        break;
      case 9:
        var cs = [G, R, B];
        for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) s += coin(25 + j * 25, 34 + i * 35, 12, cs[i]);
        break;
    }
    return s;
  }

  function bamboo(v) {
    var s = corner(v, G.d), i;
    switch (v) {
      case 1: s += bird(); break;
      case 2: s += stick(50, 44, 40, G) + stick(50, 96, 40, B); break;
      case 3: s += stick(50, 44, 40, G) + stick(30, 96, 40, G) + stick(70, 96, 40, G); break;
      case 4: s += stick(32, 44, 40, G) + stick(68, 44, 40, B) + stick(32, 96, 40, B) + stick(68, 96, 40, G); break;
      case 5: s += stick(26, 44, 40, G) + stick(74, 44, 40, B) + stick(50, 70, 40, R) + stick(26, 96, 40, B) + stick(74, 96, 40, G); break;
      case 6:
        for (i = 0; i < 3; i++) s += stick(26 + i * 24, 44, 40, G) + stick(26 + i * 24, 96, 40, B);
        break;
      case 7:
        s += stick(50, 33, 28, R);
        for (i = 0; i < 3; i++) s += stick(26 + i * 24, 70, 28, G) + stick(26 + i * 24, 104, 28, G);
        break;
      case 8:
        s += stick(18, 44, 40, G) + stick(40, 44, 40, G, -24) + stick(60, 44, 40, G, 24) + stick(82, 44, 40, G);
        s += stick(18, 96, 40, B) + stick(40, 96, 40, B, 24) + stick(60, 96, 40, B, -24) + stick(82, 96, 40, B);
        break;
      case 9:
        for (i = 0; i < 3; i++) {
          s += stick(26, 34 + i * 35, 28, G) + stick(50, 34 + i * 35, 28, R) + stick(74, 34 + i * 35, 28, B);
        }
        break;
    }
    return s;
  }

  var NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function character(v) {
    return corner(v, R.d) + cjk(NUMERALS[v - 1], 50, 60, 46, '#16233f') + cjk('萬', 50, 114, 48, '#b3151b');
  }

  function wind(i) {
    return corner('ESWN'.charAt(i), '#16233f') + cjk('東南西北'.charAt(i), 50, 96, 78, '#16233f');
  }

  function dragon(i) {
    if (i === 0) return corner('C', R.d) + cjk('中', 50, 96, 80, '#c0161e');
    if (i === 1) return corner('F', G.d) + cjk('發', 50, 95, 76, '#0b6b3a');
    var s = corner('P', B.d);
    s += '<rect x="20" y="26" width="60" height="86" rx="5" fill="none" stroke="' + B.d + '" stroke-width="5.5"/>';
    s += '<rect x="28" y="34" width="44" height="70" rx="2.5" fill="none" stroke="' + B.m + '" stroke-width="1.6"/>';
    var pts = [[20, 26], [80, 26], [20, 112], [80, 112]];
    for (var k = 0; k < 4; k++) {
      s += '<rect x="-5" y="-5" width="10" height="10" fill="' + B.m + '" stroke="#fff6dc" stroke-width="1.2" transform="translate(' +
        pts[k][0] + ' ' + pts[k][1] + ') rotate(45)"/>';
    }
    s += '<path d="M50 52 l9 17 l-9 17 l-9 -17Z" fill="none" stroke="' + B.m + '" stroke-width="1.6"/>';
    s += '<circle cx="50" cy="69" r="3" fill="' + B.d + '"/>';
    return s;
  }

  function flower(i) {
    var s = corner(i + 1, R.d) + frame(R.d), k;
    if (i === 0) { // plum blossom
      s += '<path d="M14 92 C30 84 34 66 52 60 C64 56 72 44 84 30" fill="none" stroke="#5a3a22" stroke-width="3.4" stroke-linecap="round"/>';
      s += '<path d="M40 70 C46 76 56 78 66 76 M60 52 C58 44 60 38 64 32" fill="none" stroke="#5a3a22" stroke-width="2.2" stroke-linecap="round"/>';
      s += blossom(34, 70, 12, '#f7a8c0', '#c2305c', '#f3c64b');
      s += blossom(62, 48, 13, '#f9b9cc', '#c2305c', '#f3c64b');
      s += blossom(70, 76, 9, '#f7a8c0', '#c2305c', '#f3c64b');
      s += blossom(84, 32, 6.5, '#fbd0dc', '#c2305c', '#f3c64b');
      s += '<circle cx="48" cy="84" r="3" fill="#e5688f"/><circle cx="22" cy="86" r="2.6" fill="#e5688f"/>';
    } else if (i === 1) { // orchid
      s += '<path d="M48 94 C40 70 28 50 12 40 C30 54 38 72 44 94Z" fill="' + G.m + '" stroke="' + G.d + '" stroke-width="1"/>';
      s += '<path d="M50 94 C54 66 66 44 88 34 C70 48 60 68 55 94Z" fill="' + G.m + '" stroke="' + G.d + '" stroke-width="1"/>';
      s += '<path d="M49 94 C46 70 48 44 54 26 C54 46 53 70 53 94Z" fill="' + G.l + '" stroke="' + G.d + '" stroke-width="1"/>';
      var pos = [[36, 46, -20], [66, 58, 25]];
      for (k = 0; k < 2; k++) {
        s += '<g transform="translate(' + pos[k][0] + ' ' + pos[k][1] + ') rotate(' + pos[k][2] + ')">';
        s += '<path d="M0 0 Q-13 -7 -17 -1 Q-11 5 0 0Z M0 0 Q13 -7 17 -1 Q11 5 0 0Z M0 0 Q-5 -14 0 -19 Q5 -14 0 0Z" fill="#b684e0" stroke="#5e2d91" stroke-width=".9"/>';
        s += '<path d="M0 0 Q-6 8 0 12 Q6 8 0 0Z" fill="#f3c64b" stroke="#a66c00" stroke-width=".8"/><circle r="2" fill="#5e2d91"/></g>';
      }
    } else if (i === 2) { // chrysanthemum
      s += '<path d="M50 96 C50 84 49 74 50 62" stroke="' + G.d + '" stroke-width="3" fill="none"/>';
      s += leaf(50, 86, 24, -28, G) + leaf(50, 90, 24, 208, G);
      s += '<g transform="translate(50 52)">';
      for (k = 0; k < 18; k++) s += '<ellipse cx="0" cy="-15" rx="3" ry="10.5" fill="#f6b21b" stroke="#b96a00" stroke-width=".7" transform="rotate(' + (k * 20) + ')"/>';
      for (k = 0; k < 12; k++) s += '<ellipse cx="0" cy="-8.4" rx="2.4" ry="6.4" fill="#fbd25a" stroke="#b96a00" stroke-width=".6" transform="rotate(' + (k * 30 + 15) + ')"/>';
      s += '<circle r="4.4" fill="#c7570d"/><circle r="2" fill="#f6b21b"/></g>';
    } else { // bamboo
      s += '<g transform="rotate(-6 40 60)">';
      for (k = 0; k < 4; k++) s += '<rect x="35" y="' + (28 + k * 17) + '" width="9" height="15.4" rx="3" fill="' + G.m + '" stroke="' + G.d + '" stroke-width="1.1"/>';
      s += '</g><g transform="rotate(7 64 64)">';
      for (k = 0; k < 3; k++) s += '<rect x="60" y="' + (44 + k * 17) + '" width="8" height="15.4" rx="3" fill="' + G.l + '" stroke="' + G.d + '" stroke-width="1.1"/>';
      s += '</g>';
      s += leaf(46, 44, 26, -30, G) + leaf(46, 44, 22, 8, G) + leaf(40, 30, 22, -160, G) + leaf(66, 46, 22, -52, G) + leaf(68, 60, 20, -8, G) + leaf(36, 62, 20, 160, G);
    }
    s += cjk('梅蘭菊竹'.charAt(i), 50, 123, 25, '#b3151b');
    return s;
  }

  function season(i) {
    var s = corner(i + 1, B.d) + frame(B.d), k;
    if (i === 0) { // spring: sprout and butterfly
      s += '<path d="M12 92 Q50 80 88 92" fill="none" stroke="#7a5a2c" stroke-width="2.4" stroke-linecap="round"/>';
      s += '<path d="M46 88 C46 74 44 62 46 46" stroke="' + G.d + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
      s += leaf(46, 72, 26, -150, G) + leaf(46, 62, 28, -32, G) + leaf(46, 50, 18, -120, G);
      s += blossom(46, 40, 9, '#f9b9cc', '#c2305c', '#f3c64b');
      s += '<g transform="translate(74 38) rotate(18)"><path d="M0 0 C-12 -14 -17 -2 0 2 C-12 6 -8 15 0 4Z M0 0 C12 -14 17 -2 0 2 C12 6 8 15 0 4Z" fill="#f6b21b" stroke="#8a4b00" stroke-width=".9"/>';
      s += '<path d="M0 -3 L0 7 M0 -3 l-3 -5 M0 -3 l3 -5" stroke="#3b2a12" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="-7" cy="-3" r="1.6" fill="#c7570d"/><circle cx="7" cy="-3" r="1.6" fill="#c7570d"/></g>';
    } else if (i === 1) { // summer: sun over water
      s += '<g transform="translate(50 52)">';
      for (k = 0; k < 12; k++) s += '<path d="M-3.4 -19 L0 -30 L3.4 -19Z" fill="#f6b21b" stroke="#b96a00" stroke-width=".7" transform="rotate(' + (k * 30) + ')"/>';
      s += '<circle r="16.5" fill="#e2403f" stroke="#9c1420" stroke-width="1.2"/><circle r="11" fill="#f6b21b"/><circle r="5" fill="#fbd25a"/></g>';
      for (k = 0; k < 2; k++) {
        s += '<path d="M10 ' + (86 + k * 7) + ' q6.6 -6 13.2 0 t13.2 0 t13.2 0 t13.2 0 t13.2 0 t13.2 0" fill="none" stroke="' + (k ? B.m : B.d) + '" stroke-width="2.2" stroke-linecap="round"/>';
      }
    } else if (i === 2) { // autumn: maple leaf
      s += '<g transform="translate(50 58) rotate(-10)">';
      s += '<path d="M0 -32 L6 -19 L16 -24 L13 -10 L30 -10 L20 0 L28 10 L12 9 L10 22 L0 15 L-10 22 L-12 9 L-28 10 L-20 0 L-30 -10 L-13 -10 L-16 -24 L-6 -19Z" fill="#e2581c" stroke="#8a2a08" stroke-width="1.3" stroke-linejoin="round"/>';
      s += '<path d="M0 -26 L0 34 M0 4 L22 -7 M0 4 L-22 -7 M0 10 L19 8 M0 10 L-19 8 M0 -6 L11 -18 M0 -6 L-11 -18" stroke="#8a2a08" stroke-width="1" fill="none"/>';
      s += '</g>';
      s += '<path d="M76 84 l4 3 l5 -2 l-2 5 l4 3 l-6 0 l-2 5 l-2 -5 l-6 0 l4 -3Z" fill="#f6b21b" stroke="#b96a00" stroke-width=".7"/>';
    } else { // winter: snowflake
      s += '<g transform="translate(50 58)" stroke="' + B.d + '" stroke-linecap="round" fill="none">';
      for (k = 0; k < 6; k++) {
        s += '<g transform="rotate(' + (k * 60) + ')"><path d="M0 0 L0 -31" stroke-width="3"/>' +
          '<path d="M0 -12 l-7 -7 M0 -12 l7 -7 M0 -22 l-5.4 -5.4 M0 -22 l5.4 -5.4" stroke-width="2.2"/>' +
          '<path d="M0 0 L0 -31" stroke="' + B.l + '" stroke-width="1"/></g>';
      }
      s += '<circle r="5" fill="' + B.m + '" stroke-width="1.4"/><circle r="1.8" fill="#fff" stroke="none"/></g>';
      s += '<circle cx="17" cy="32" r="2" fill="' + B.m + '"/><circle cx="84" cy="86" r="2.4" fill="' + B.m + '"/><circle cx="18" cy="88" r="1.6" fill="' + B.m + '"/><circle cx="83" cy="30" r="1.6" fill="' + B.m + '"/>';
    }
    s += cjk('春夏秋冬'.charAt(i), 50, 123, 25, '#12336b');
    return s;
  }

  /* Face ids:
     0-8 dots, 9-17 bamboo, 18-26 characters, 27-30 winds, 31-33 dragons,
     34-37 flowers (any flower matches any flower), 38-41 seasons (likewise). */
  var FACE_COUNT = 42;

  function faceMarkup(id) {
    if (id < 9) return dots(id + 1);
    if (id < 18) return bamboo(id - 8);
    if (id < 27) return character(id - 17);
    if (id < 31) return wind(id - 27);
    if (id < 34) return dragon(id - 31);
    if (id < 38) return flower(id - 34);
    return season(id - 38);
  }

  function matchKey(id) {
    if (id >= 38) return 'season';
    if (id >= 34) return 'flower';
    return id;
  }

  function defsMarkup() {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    s += '<linearGradient id="gFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffef6"/><stop offset=".55" stop-color="#faf4df"/><stop offset="1" stop-color="#ece1bf"/></linearGradient>';
    s += '<linearGradient id="gBone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1e7c6"/><stop offset="1" stop-color="#c9b98a"/></linearGradient>';
    s += '<linearGradient id="gBack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f9a5c"/><stop offset="1" stop-color="#075029"/></linearGradient>';
    for (var i = 0; i < FACE_COUNT; i++) s += '<g id="face' + i + '">' + faceMarkup(i) + '</g>';
    return s + '</defs></svg>';
  }

  /* One tile = shadow + jade back + bone layer + ivory face + artwork. 112 x 144 box. */
  function tileMarkup(id) {
    return '<svg viewBox="0 0 112 144" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="9" y="9" width="103" height="135" rx="13" fill="#000" opacity=".3"/>' +
      '<rect x="8" y="8" width="100" height="132" rx="11" fill="url(#gBack)"/>' +
      '<rect x="4" y="4" width="100" height="132" rx="11" fill="url(#gBone)"/>' +
      '<rect x=".5" y=".5" width="99" height="131" rx="10.5" fill="url(#gFace)" stroke="#b5a77c" stroke-width="1"/>' +
      '<rect x="3" y="3" width="94" height="126" rx="8.5" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>' +
      '<use class="art" href="#face' + id + '"/>' +
      '<rect class="shade" x=".5" y=".5" width="99" height="131" rx="10.5"/>' +
      '<rect class="glow" x="2" y="2" width="96" height="128" rx="9"/>' +
      '</svg>';
  }

  global.Tiles = {
    FACE_COUNT: FACE_COUNT,
    defsMarkup: defsMarkup,
    tileMarkup: tileMarkup,
    faceMarkup: faceMarkup,
    matchKey: matchKey
  };
})(typeof window !== 'undefined' ? window : globalThis);
