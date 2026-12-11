/* Draws the app icon (an ivory mahjong tile with a red "centre" symbol on dark green)
   and writes PNGs with no dependencies.  Run: node tools/make-icons.js */
const fs = require('fs'), path = require('path'), zlib = require('zlib');

function rrect(x, y, x0, y0, x1, y1, r) { // inside a rounded rectangle?
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x, x1 - r)), cy = Math.max(y0 + r, Math.min(y, y1 - r));
  return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// colour of a point in the unit square
function shade(x, y) {
  const d = Math.hypot(x - 0.5, y - 0.4);
  let c = mix([27, 90, 59], [6, 32, 15], Math.min(1, d / 0.75));                 // green backdrop
  if (rrect(x, y, 0.27, 0.165, 0.80, 0.90, 0.07)) c = mix(c, [0, 0, 0], 0.35);    // shadow
  if (rrect(x, y, 0.25, 0.145, 0.78, 0.88, 0.07)) c = [9, 92, 51];                // jade back
  if (rrect(x, y, 0.235, 0.13, 0.765, 0.865, 0.07)) c = [214, 200, 156];          // bone layer
  if (rrect(x, y, 0.22, 0.115, 0.75, 0.85, 0.07)) {                               // ivory face
    c = mix([255, 254, 246], [236, 225, 191], (x - 0.22 + y - 0.115) / 1.265);
    const red = [192, 22, 30];
    const box = rrect(x, y, 0.31, 0.36, 0.66, 0.60, 0.012) && !rrect(x, y, 0.365, 0.415, 0.605, 0.545, 0.004);
    const bar = rrect(x, y, 0.455, 0.215, 0.515, 0.75, 0.012);
    if (box || bar) c = red;
  }
  return c;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4), body = Buffer.concat([Buffer.from(type), data]), sum = Buffer.alloc(4);
  len.writeUInt32BE(data.length); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
}

function png(size) {
  const SS = 4, raw = Buffer.alloc(size * (size * 3 + 1));
  for (let py = 0; py < size; py++) {
    const row = py * (size * 3 + 1);
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const c = shade((px + (sx + 0.5) / SS) / size, (py + (sy + 0.5) / SS) / size);
        r += c[0]; g += c[1]; b += c[2];
      }
      const o = row + 1 + px * 3, n = SS * SS;
      raw[o] = Math.round(r / n); raw[o + 1] = Math.round(g / n); raw[o + 2] = Math.round(b / n);
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const out = path.join(__dirname, '..', 'www', 'icons');
fs.mkdirSync(out, { recursive: true });
for (const s of [180, 192, 512]) {
  fs.writeFileSync(path.join(out, 'icon-' + s + '.png'), png(s));
  console.log('icon-' + s + '.png');
}
