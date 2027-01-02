// @furki rank=2008 core
// @furki export=RAGNET,ragCode,ragDecode,ragTell,ragApply
// furki — Z303 (D403, OWN): the puppets on the network guest. The host tells each guest the poses of the dead people's puppets in his view
// (ragsim.js W.rags) in the NETF key `rg` — a row a puppet: [net id, x, y, code, mask] — x, y its pelvis (in 0.01 b), code the 6 other points
// relative to it (2 characters a coordinate, 0.01 b, ±20 b) and, one off the ground, the 7 heights (a character each, 0.01 b, to 0.63 b), mask its whole links
// (bits 0–5) and its points gone (picked up; bits 6–12); once a second and the first time also its colour and the net ids of its entries in
// W.bodies (the guest draws those as the puppet's pieces, not as bodies: view_ragsim.js). A row goes when the pose changed and at most
// RAGNET.max rows a frame — the ones waiting longest first (Fiedler's priority accumulator), a still one once a second; one gone from his
// view goes as a drop, the roster once a second (netgore.js goreTell's way). The guest steps nothing: he draws the last pose. RAGDOLL=0: no rg.
const RAGNET = { max: 4, q: 0.01, Z: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_' };
const ragQ = (v) => Math.max(0, Math.min(4095, Math.round(v / RAGNET.q) + 2048));
function ragCode(R) {   // the pose as one short string (positions relative to the pelvis, then the heights)
  const Z = RAGNET.Z; let s = '';
  for (let i = 1; i < 7; i++) for (const v of [R.x[i] - R.x[0], R.y[i] - R.y[0]]) { const q = ragQ(v); s += Z[q >> 6] + Z[q & 63]; }
  let up = ''; for (let i = 0; i < 7; i++) up += Z[Math.max(0, Math.min(63, Math.round(R.z[i] / RAGNET.q)))];
  return up === 'AAAAAAA' ? s : s + up; }   // (all on the ground: no heights)
function ragDecode(x, y, s) {   // the guest: → { x[7], y[7], z[7] }
  const Z = RAGNET.Z, at = (k) => Z.indexOf(s[k]), P = { x: [x], y: [y], z: [] };
  for (let i = 1; i < 7; i++) { const k = (i - 1) * 4; P.x.push(x + ((at(k) << 6 | at(k + 1)) - 2048) * RAGNET.q); P.y.push(y + ((at(k + 2) << 6 | at(k + 3)) - 2048) * RAGNET.q); }
  for (let i = 0; i < 7; i++) P.z.push(s.length > 24 ? at(24 + i) * RAGNET.q : 0); return P; }
const ragIn = (R, near) => { for (let i = 0; i < 7; i++) if (!(R.gone >> i & 1) && near(R.x[i], R.y[i])) return true; return false; };
function ragTell(W, id, c, st) {   // NETF own: [rows, drops] and once a second [rows, drops, roster]; undefined: nothing
  if (!st.told) Object.assign(st, { told: new Map(), when: new Map(), c: W.cycle, any: false });
  const want = [], now = [];
  for (const R of W.rags || []) { if (!R.p || R.live || !ragIn(R, c.near)) continue; const k = goreId(R), code = ragCode(R);   // (Z384: a living one flung — his frame row)
    const sig = `${Math.round(R.x[0] * 100)},${Math.round(R.y[0] * 100)},${code},${R.mask | R.gone << 6}`;
    now.push(k); const old = st.told.get(k), due = (W.cycle + k) % NETF.every === 0; if (old === sig && !due) continue;
    want.push([old === undefined ? -1e9 : st.when.get(k) || 0, k, R, code, sig, old === undefined || due]); }
  want.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const add = want.slice(0, RAGNET.max).map(([, k, R, code, sig, full]) => { st.told.set(k, sig); st.when.set(k, W.cycle);
    const row = [k, Math.round(R.x[0] * 100), Math.round(R.y[0] * 100), code, R.mask | R.gone << 6];
    if (full) row.push(R.col, [...new Set(R.ent.filter((e, i) => e && !(R.gone >> i & 1)))].map(goreId)); return row; });
  const seen = new Set(now), drop = []; for (const k of st.told.keys()) if (!seen.has(k)) { drop.push(k); st.told.delete(k); st.when.delete(k); }
  if (add.length || drop.length) st.any = true;
  const all = st.any && (W.cycle - st.c >= NETF.every || W.cycle < st.c); if (all) st.c = W.cycle;
  return add.length || drop.length || all ? (all ? [add, drop, now] : [add, drop]) : undefined; }
function ragApply(W, d) {   // replicate.mjs (NETF rg): the guest's puppets by id — the pose decoded, the colour and the entries kept from a full row
  const [add, drop, roster] = d || [], M = W.netPup || (W.netPup = new Map());
  for (const k of drop || []) M.delete(k);
  if (roster) { const keep = new Set(roster); for (const k of [...M.keys()]) if (!keep.has(k)) M.delete(k); }
  for (const r of add || []) { if (!Array.isArray(r) || !Number.isSafeInteger(r[0]) || typeof r[3] !== 'string' || (r[3].length !== 24 && r[3].length !== 31)) continue; const o = M.get(r[0]) || {};
    M.set(r[0], { ...ragDecode(r[1] / 100, r[2] / 100, r[3]), mask: r[4] & 63, gone: r[4] >> 6, col: r.length > 5 ? r[5] : o.col || 'p1', eids: r.length > 6 ? r[6] : o.eids || [] }); }
  W.netPupE = new Set(); for (const P of M.values()) for (const e of P.eids) W.netPupE.add(e); }
NETF.add({ key: 'rg', name: 'rags', on: () => RAGSIM.on, own: ragTell, apply: (W, d) => ragApply(W, d) });
