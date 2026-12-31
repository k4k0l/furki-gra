// qr.mjs — Z259 (OWN): a small QR code encoder for the invitation link, so a phone or a second computer can scan it off the screen.
// No download and no library at run time: byte mode, error correction M (15 % of the symbol can be lost — a screen's glare), the
// smallest version 1–40 that holds the text, the mask of the lowest penalty (ISO/IEC 18004 rules N1–N4). The steps follow the public
// algorithm as Project Nayuki's "QR Code generator" (MIT licence) lays it out; the code here is written for this page.
// `qrEncode(text)` gives { version, mask, size, dark } or null (too long); `drawQr(canvas, text)` draws it with its quiet zone.
// No DOM in qrEncode: the Node test (z259_qr_test.mjs) checks the symbol, and a QR reader on the Nucbox decodes it back.
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  28, 28, 28, 28, 28, 28, 28, 28];   // M: error correction codewords per block, by version
const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37,
  38, 40, 43, 45, 47, 49];   // M: blocks, by version
const bit = (x, i) => ((x >>> i) & 1) !== 0;

export function rawModules(v) {   // the modules left for data and error correction in version v
  let n = (16 * v + 128) * v + 64;
  if (v >= 2) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; }
  return n;
}
export const dataCodewords = (v) => Math.floor(rawModules(v) / 8) - ECC[v] * BLOCKS[v];

function gfMul(x, y) {   // GF(2^8) modulo x^8 + x^4 + x^3 + x^2 + 1
  let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
  return z;
}
function rsDivisor(n) {   // the generator polynomial of degree n, its leading 1 left out
  const r = new Array(n).fill(0); r[n - 1] = 1; let root = 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) { r[j] = gfMul(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; }
    root = gfMul(root, 2);
  }
  return r;
}
function rsRemainder(data, div) {
  const r = new Array(div.length).fill(0);
  for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= gfMul(c, f); }); }
  return r;
}
export function alignments(v) {   // the alignment patterns' centre coordinates
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, out = [6];
  for (let pos = v * 4 + 17 - 7; out.length < n; pos -= step) out.splice(1, 0, pos);
  return out;
}

function codewords(bytes, v) {   // the data with its terminator and padding, split into blocks, error correction added, interleaved
  const bits = [], put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); for (const b of bytes) put(b, 8);
  const cap = dataCodewords(v) * 8;
  put(0, Math.min(4, cap - bits.length)); put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  const nb = BLOCKS[v], e = ECC[v], raw = Math.floor(rawModules(v) / 8), short = nb - (raw % nb), shortLen = Math.floor(raw / nb) - e;
  const div = rsDivisor(e), blocks = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + shortLen + (i < short ? 0 : 1)); k += d.length; blocks.push({ d, e: rsRemainder(d, div) }); }
  const out = [];
  for (let i = 0; i <= shortLen; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
  for (let i = 0; i < e; i++) for (const b of blocks) out.push(b.e[i]);
  return out;
}

const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];

function symbol(v, words, mask) {   // the modules of version v with these codewords under this mask
  const size = v * 4 + 17, m = Array.from({ length: size }, () => new Array(size).fill(false)), fn = m.map((r) => r.map(() => false));
  const set = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }   // timing
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {   // finders
    const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
  }
  const al = alignments(v), last = al.length - 1;
  for (let i = 0; i <= last; i++) for (let j = 0; j <= last; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;   // (under the finders)
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const f = mask; let rem = f; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);   // format: level M (00), the mask
  const fb = ((f << 10) | rem) ^ 0x5412;
  for (let i = 0; i <= 5; i++) set(8, i, bit(fb, i));
  set(8, 7, bit(fb, 6)); set(8, 8, bit(fb, 7)); set(7, 8, bit(fb, 8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(fb, i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(fb, i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(fb, i));
  set(8, size - 8, true);
  if (v >= 7) {   // the version information, twice
    let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const vb = (v << 12) | r;
    for (let i = 0; i < 18; i++) { const a = size - 11 + (i % 3), b = Math.floor(i / 3); set(a, b, bit(vb, i)); set(b, a, bit(vb, i)); }
  }
  let i = 0; const n = words.length * 8, M = MASKS[mask];
  for (let right = size - 1; right >= 1; right -= 2) {   // the zigzag, two columns at a time, skipping the vertical timing column
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
      if (fn[y][x]) continue;
      const d = i < n ? bit(words[i >>> 3], 7 - (i & 7)) : false; i++;
      m[y][x] = d !== M(x, y);
    }
  }
  return m;
}

function penalty(m) {   // ISO/IEC 18004 §7.8.3: runs (N1), 2×2 blocks (N2), finder-like rows and columns (N3), dark balance (N4)
  const size = m.length; let p = 0, dark = 0;
  const lines = [...m.map((r) => r), ...m.map((_, x) => m.map((r) => r[x]))];
  for (const L of lines) {
    for (let i = 0; i < size;) { let j = i; while (j < size && L[j] === L[i]) j++; if (j - i >= 5) p += 3 + (j - i - 5); i = j; }
    const s = L.map((d) => (d ? '1' : '0')).join('');
    for (const pat of ['10111010000', '00001011101']) for (let k = s.indexOf(pat); k >= 0; k = s.indexOf(pat, k + 1)) p += 40;
  }
  for (let y = 0; y + 1 < size; y++) for (let x = 0; x + 1 < size; x++) {
    const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
  }
  for (const r of m) for (const d of r) if (d) dark++;
  return p + (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1) * 10;
}

export function qrEncode(text, { mask = null } = {}) {
  const bytes = [...new TextEncoder().encode(String(text))];
  let v = 1; while (v <= 40 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataCodewords(v) * 8) v++;
  if (v > 40) return null;
  const words = codewords(bytes, v);
  let best = null, bestP = Infinity, bestK = 0;
  for (let k = 0; k < 8; k++) {
    if (mask !== null && k !== mask) continue;
    const m = symbol(v, words, k), p = mask !== null ? 0 : penalty(m);
    if (p < bestP) { best = m; bestP = p; bestK = k; }
  }
  return { version: v, mask: bestK, size: best.length, dark: (x, y) => best[y][x] };
}

// The symbol on a canvas: black modules on white, a 4-module quiet zone, whole pixels per module (sharp on any screen); false: too long.
export function drawQr(canvas, text, px = 200) {
  const q = canvas && typeof canvas.getContext === 'function' && qrEncode(text); if (!q) return false;
  const n = q.size + 8, s = Math.max(2, Math.floor(px / n)); canvas.width = canvas.height = n * s;
  const g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n * s, n * s); g.fillStyle = '#000';
  for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.dark(x, y)) g.fillRect((x + 4) * s, (y + 4) * s, s, s);
  return true;
}
