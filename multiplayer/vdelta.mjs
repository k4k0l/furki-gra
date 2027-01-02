// vdelta.mjs — Z231c (D454, D456, OWN): the town's cars (and people) in a guest's frame as changes against the last frame he acknowledged. The
// soak of Z231 (docs/design/osiem-miejsc.md) was red on a guest's frame p95 in dense zatoka traffic: 3.0–3.3 KB against the 2560 B budget, the
// cars ~88 B each (1305 B of a 2569 B frame with ~15 moving cars). A car's row of town.mjs look() is [nid, type, x, y, heading, speed, state,
// flags, dyn] and, within FINE of his own car, its exact state as a 10th field; a person's [nid, x, y, heading, mode, colour, …] (D456: on the
// estate the people of a dense frame took as much as its cars). What a guest's copy gets stays the same to the bit: each row is rebuilt exactly
// as the host made it (the codec is lossless — no new rounding, so no new prediction error), only its bytes change:
//   a row the base frame had: [nid, mask, …values] flat in the list — only the fields that changed (one mask bit each, LISTS ord), a rounded
//     number as whole steps of its grid (LISTS q: x, y, speed 0.001, the heading 0.1), a car's dyn of the same shape as whole steps too (dd);
//     with an exact state (fine) a car's rounded place, heading, speed and dyn are not sent at all when they are fine's own rounded values
//     (fromFine, dynFine: the guest rounds them as the host did); fine itself as its numbers' 8 bytes in base64 (packFine — the same doubles);
//   a row new to the base frame, or one the grid cannot carry exactly: the row as it was (an array in the list; a car's fine packed);
//   every row whole again once in REFRESH frames (its net id + the frame's tick), a guest with no acknowledged frame kept: all whole.
// The base is a frame the guest acknowledged (session.mjs: each input packet carries `fa`, the tick of his newest frame) — a lost or late frame
// never breaks the next ones; a page that never acknowledges (an older page, a test, a spectator) gets the rows as before, byte for byte.
// Both sides keep the rows of the last KEEP frames by tick: the host what it sent (vdEncode), the guest what it rebuilt (vdDecode, in
// room.mjs Replica.accept). No PROTOCOL change: an older host never sends `vb`, an older page never acknowledges.
// v247 (D458): the players' list as well (town.mjs look: [id, foot, car nid, hp, wanted, score, dead, busted, entering, punchT, kick, tag, …]) —
// 8 rows of ~55 B a frame that mostly stay as they were; dense traffic on Linux (Node 22) was 2.52 KB p95 with only cars and people coded.
export const VD = { keep: 64, refresh: 23 };   // (KEEP: 2.8 s of frames at 23/s; REFRESH: once a second, as NETF.every)
export const LISTS = { veh: { q: { 2: 1000, 3: 1000, 4: 10, 5: 1000 }, dyn: 8, fine: 9, ord: [2, 3, 4, 5, 8, 9, 7, 6, 1] },   // (town.mjs r3, r1; ord: the fields
  peds: { q: { 1: 1000, 2: 1000, 3: 10 }, ord: [1, 2, 3] },   // that change most first — the smallest bits; the rest after them by index)
  players: { q: {}, ord: [1, 9, 3, 5, 10, 8, 4] } };   // v247 (D458): the players' rows too — [id, foot, car, hp, wanted, score, …]: most do not change in a step
export const VDF = { len: 1, dd: 2, fromFine: 4, dynFine: 8 }, AT = 4;   // a row's flags; field i changed: bit 2 ** (AT + its place in ord) (len: its new length first)
const DQ = [10, 1000, 1000, 1, 1, 1, 1000, 1];   // dyn (town.mjs dyn): phi 0.1, delta, w 0.001; a chasing police car: revT, stuckT, target, engine, empty
const r3 = (v) => Math.round(v * 1000) / 1000, r1 = (v) => Math.round(v * 10) / 10;
const onGrid = (a, q) => typeof a === 'number' && Number.isFinite(a) && Math.round(a * q) / q === a;
const same = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]));
const fromFine = (f) => [r3(f[0]), r3(f[1]), r1(f[2]), r3(f[4])];   // (town.mjs fine: x, y, heading, phi, v, delta, yaw, spin, w)
const dynFine = (f) => [r1(f[3]), r3(f[5]), r3(f[8])];
const bit = (L, i) => { const k = L.ord.indexOf(i); return 2 ** (AT + (k >= 0 ? k : L.ord.length + i)); }, has = (m, L, i) => Math.floor(m / bit(L, i)) % 2 === 1;
// fine's 9 numbers (full doubles: ~17 digits each in JSON) as [zero mask, base64 of the others' 8 bytes little-endian, count] — 64 chars for 6
// numbers where JSON takes ~110; only when every one is a finite number (a NaN is JSON's null on the old path); a zero (−0 too) comes back 0 (JSON's)
export function packFine(f) { if (!Array.isArray(f) || f.length > 30 || !f.every(Number.isFinite)) return null; let zm = 0; const nz = [];
  f.forEach((x, i) => { if (x === 0) zm += 2 ** i; else nz.push(x); }); const dv = new DataView(new ArrayBuffer(nz.length * 8));
  nz.forEach((x, i) => dv.setFloat64(i * 8, x, true)); return [zm, btoa(String.fromCharCode(...new Uint8Array(dv.buffer))), f.length]; }
export function unpackFine(p) { const s = atob(p[1]), dv = new DataView(new ArrayBuffer(s.length)), out = [];
  for (let i = 0; i < s.length; i++) dv.setUint8(i, s.charCodeAt(i));
  for (let i = 0, j = 0; i < p[2]; i++) out.push(Math.floor(p[0] / 2 ** i) % 2 ? 0 : dv.getFloat64(8 * j++, true)); return out; }
const packed = (x) => Array.isArray(x) && x.length === 3 && typeof x[1] === 'string' && Number.isSafeInteger(x[2]) && x[2] <= 30;
export const vdState = () => ({ rec: new Map(), ack: -1 });   // a guest's on the host: tick → { list → (nid → row) } sent; his newest acknowledged tick
export function vdAck(st, tick) { if (Number.isSafeInteger(tick) && tick > st.ack) st.ack = tick; }
function keep(M, tick, world, floor) {   // a frame's rows by list and net id; ticks below floor (no base any more) and over KEEP frames dropped
  const o = {}; for (const k of Object.keys(LISTS)) if (Array.isArray(world[k])) { const m = new Map(); for (const r of world[k]) if (Array.isArray(r)) m.set(r[0], r); o[k] = m; }
  M.delete(tick); M.set(tick, o);
  for (const t of M.keys()) { if (t < floor || M.size > VD.keep) M.delete(t); else break; } }
function code(r, b, L) {   // a row against the base's row of the same thing: [nid, mask, …values in the bits' order] or null (whole)
  if (!Array.isArray(b) || r.length > 26 || b.length > 26) return null;
  let m = 0; const v = []; if (r.length !== b.length) { m += VDF.len; v.push(r.length); }
  const f = L.fine != null ? r[L.fine] : undefined, ff = Array.isArray(f) && f.length === 9 && f.every(Number.isFinite) ? f : null;
  const fd = !!ff && same(fromFine(ff), r.slice(2, 6)), df = !!ff && L.dyn != null && Array.isArray(r[L.dyn]) && same(dynFine(ff), r[L.dyn]);
  let ffl = false, dfl = false, ddl = false;
  for (let i = 1; i < r.length; i++) { if (i < b.length && same(r[i], b[i])) continue;
    if (fd && i >= 2 && i <= 5) { ffl = true; continue; }
    if (df && i === L.dyn) { dfl = true; continue; }
    const q = L.q[i]; m += bit(L, i);
    if (q && i < b.length) { if (!onGrid(r[i], q) || !onGrid(b[i], q)) return null; v.push(Math.round(r[i] * q) - Math.round(b[i] * q)); continue; }
    if (i === L.dyn && Array.isArray(r[i]) && Array.isArray(b[i]) && r[i].length === b[i].length && r[i].length <= DQ.length
      && r[i].every((x, j) => onGrid(x, DQ[j]) && onGrid(b[i][j], DQ[j]))) { const d = r[i].map((x, j) => Math.round(x * DQ[j]) - Math.round(b[i][j] * DQ[j]));
      let n = d.length; while (n && !d[n - 1]) n--; ddl = true; v.push(d.slice(0, n)); continue; }
    v.push(i === L.fine ? packFine(r[i]) || r[i] : r[i] === undefined ? null : r[i]); }
  m += (ffl ? VDF.fromFine : 0) + (dfl ? VDF.dynFine : 0) + (ddl ? VDF.dd : 0);
  return [r[0], m, ...v];
}
const whole = (r, L) => { const p = L.fine != null && r.length > L.fine ? packFine(r[L.fine]) : null; if (!p) return r; const o = r.slice(); o[L.fine] = p; return o; };
// The host: world (town.mjs look) → the world to send — the same keys, the lists coded and vb (the base's tick) after the first, or world as it was
export function vdEncode(st, tick, world) {
  if (!world || !Object.keys(LISTS).some((k) => Array.isArray(world[k]))) return world;
  keep(st.rec, tick, world, st.ack);
  const base = st.ack >= 0 && st.ack < tick ? st.rec.get(st.ack) : null; if (!base) return world;
  const o = {}; let vb = false;
  for (const k of Object.keys(world)) { const L = LISTS[k]; if (!L || !Array.isArray(world[k]) || !base[k]) { o[k] = world[k]; continue; }
    const out = [];
    for (const r of world[k]) { const b = Array.isArray(r) && base[k].get(r[0]), d = b && (r[0] + tick) % VD.refresh ? code(r, b, L) : null;
      if (d) for (const x of d) out.push(x); else out.push(Array.isArray(r) ? whole(r, L) : r); }
    o[k] = out; if (!vb) { o.vb = st.ack; vb = true; } }
  return o;
}
function decodeList(s, b0, L) {   // a coded list against the base's rows (nid → row) → the rows, or null (a base it has no row for, a broken list)
  if (!Array.isArray(s)) return null; const out = []; let i = 0;
  while (i < s.length) { const e = s[i++];
    if (Array.isArray(e)) { if (L.fine != null && packed(e[L.fine])) { const r = e.slice(); r[L.fine] = unpackFine(e[L.fine]); out.push(r); } else out.push(e); continue; }
    const b = b0.get(e), m = s[i++]; if (!b || !Number.isSafeInteger(m) || m < 0) return null;
    const len = m % 2 ? s[i++] : b.length; if (!Number.isSafeInteger(len) || len < 1 || len > 26) return null;
    const r = []; for (let j = 0; j < len; j++) r.push(j < b.length ? (Array.isArray(b[j]) ? b[j].slice() : b[j]) : null);
    const dd = Math.floor(m / VDF.dd) % 2 === 1, ffl = Math.floor(m / VDF.fromFine) % 2 === 1, dfl = Math.floor(m / VDF.dynFine) % 2 === 1;
    for (let j = 1; j < len; j++) { if (!has(m, L, j)) continue; const x = s[i++], q = L.q[j];
      if (q && j < b.length) r[j] = (Math.round(b[j] * q) + x) / q;
      else if (j === L.dyn && dd) { if (!Array.isArray(x) || !Array.isArray(b[j])) return null; r[j] = b[j].map((y, k) => (Math.round(y * DQ[k]) + (x[k] || 0)) / DQ[k]); }
      else r[j] = j === L.fine && packed(x) ? unpackFine(x) : x; }
    if (ffl || dfl) { const f = r[L.fine]; if (!Array.isArray(f)) return null;
      if (ffl) [r[2], r[3], r[4], r[5]] = fromFine(f);
      if (dfl) r[L.dyn] = dynFine(f); }
    r[0] = e; out.push(r); }
  return i === s.length ? out : null;
}
// The guest: rebuilds the lists of an accepted frame (tick) from the base he kept; false — no base for it (the frame is not used)
export function vdDecode(M, world, tick) {
  if (!world) return true;
  if (world.vb == null) { keep(M, tick, world, -1); return true; }
  const base = Number.isSafeInteger(world.vb) ? M.get(world.vb) : null; if (!base) return false;
  const got = {}; for (const k of Object.keys(LISTS)) if (Array.isArray(world[k])) { if (!base[k]) return false; const rows = decodeList(world[k], base[k], LISTS[k]);
    if (!rows) return false; got[k] = rows; }
  Object.assign(world, got); const vb = world.vb; delete world.vb; keep(M, tick, world, vb); return true;
}
