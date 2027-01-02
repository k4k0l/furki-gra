// @furki rank=2006 core
// @furki export=NETGORE,goreFrame,goreApply,goreStep
// @furki switch=NETGORE url=netgore default=on z=Z303 d=D357 v=v243 — NETGORE=0: the network guest sees no bodies, blood, smears nor flying
// @furki switch=NETGORE — parts (as v242: only the bodies on a station's bed); the frames are v242's to the byte
// furki — R1 of docs/design/ragdoll.md (Z303, Z304 on the network, D357, OWN): the dead and the blood on the network guest. Before, the host's
// frame carried none of W.bodies (only the ones on a station's bed, rb), W.smears, W.splats nor W.gibs: a guest saw no corpse at all (the page
// draws the dead from W.bodies, never a ped in mode 'dead'), no pool, no smear, no parts after a blast. Now the first client of A2 (NETF, netf.js):
// key `gb` — the newest of each in his view (at most NETGORE.bodies bodies, .smears smears, .splats splats, .gibs flying parts). A body, a smear
// and a splat lie still once down, so each is a row told once (by a net id the host keeps off the world: NETGORE.ids), again when it changed and
// once a second (one row in every NETF.every steps, by its id — lost frames, spread over the second); one gone from his view goes as a drop, and
// once a second the roster of the ones he should have (a lost drop; [] too — a lost clear). A flying part goes once, where and how fast it flies,
// and the guest flies it as sim.js does (goreStep) — before, the whole list went in every step the parts flew (3.8 Mbit/s under a massacre, D357).
// A body with the step it fell (t0 — its pool grows on the guest as on the host, the rag doll the same: view_ground.js), its kind, colour and
// heading; a smear's ends and width; a splat (blood, a melon, a crate's splinters, a ring on the water) as the host has it. The guest's copy keeps
// them by id (W.netGore; replicate.mjs: W.netBodies under the station's bodies). The farm animals' corpses and pools came before (Z304, animals.js
// zooFrame: zo). Network only — the host's world, its draws and the traces are untouched (the ids live in a WeakMap, not on the things).
const NETGORE = { on: CITYSW('netgore', typeof FURKI_NETGORE !== 'undefined' ? FURKI_NETGORE : true, 'net'), bodies: 32, smears: 16, splats: 16, gibs: 16,
  fly: 14, drag: 0.82, seq: 0, ids: new WeakMap() };   // (fly, drag: sim.js K38's flying parts — 14 steps, ×0.82 a step)
const GBKIND = ['body', 'half', 'bit', 'charred', 'ash'], gr3 = (v) => Math.round(v * 1000) / 1000, gr1 = (v) => Math.round(v * 10) / 10;
const gr4 = (v) => Math.round(v * 1e4) / 1e4, gr5 = (v) => Math.round(v * 1e5) / 1e5;
const goreLast = (L, n, keep) => { const out = []; for (let i = (L || []).length - 1; i >= 0 && out.length < n; i--) if (keep(L[i])) out.push(L[i]); return out.reverse(); };
const goreId = (q) => { let i = NETGORE.ids.get(q); if (i == null) NETGORE.ids.set(q, (i = ++NETGORE.seq)); return i; };   // (the host's net id of a thing)
function goreFrame(W, near) {   // [id, kind, …] of the newest bodies (kind 0), smears (1), splats (2) in his view and [id, 3, x, y, vx, vy, t, col] of the
  // flying parts — the ids in the host's order (the lists' whole length: one never seen gets its id in its place)
  for (let j$0 = 0, A$0 = [W.bodies, W.smears, W.splats, W.gibs]; j$0 < A$0.length; j$0++) { const L = A$0[j$0]; for (let j$1 = 0, A$1 = L || []; j$1 < A$1.length; j$1++) { const q = A$1[j$1];
    goreId(q); } }
  const out = [];
  for (let j$0 = 0, A$0 = goreLast(W.bodies, NETGORE.bodies, (q) => !q.z && !q.swept && !(q.part && q.pup) && near(q.x, q.y)); j$0 < A$0.length; j$0++) { const q = A$0[j$0];
    out.push([goreId(q), 0, gr3(q.x), gr3(q.y), gr1(q.h || 0), Math.max(0, GBKIND.indexOf(q.kind || 'body')), q.col || 'p1', q.t0 == null ? -1 : q.t0]); }
  for (let j$0 = 0, A$0 = goreLast(W.smears, NETGORE.smears, (q) => !q.swept && (near(q.x0, q.y0) || near(q.x1, q.y1))); j$0 < A$0.length; j$0++) { const q = A$0[j$0];
    out.push([goreId(q), 1, gr3(q.x0), gr3(q.y0), gr3(q.x1), gr3(q.y1), gr3(q.w)]); }
  for (let j$0 = 0, A$0 = goreLast(W.splats, NETGORE.splats, (q) => !q.swept && near(q.x, q.y)); j$0 < A$0.length; j$0++) { const q = A$0[j$0];
    out.push([goreId(q), 2, gr3(q.x), gr3(q.y), gr3(q.r), q.col,
    q.melon ? 1 : q.slats ? 2 : q.ripple != null ? 3 : 0, q.melon ? gr3(q.k || 0) : q.ripple != null ? q.ripple : 0]); }   // (its kind: the drawing's own marks)
  for (let j$0 = 0, A$0 = goreLast(W.gibs, NETGORE.gibs, (q) => near(q.x, q.y)); j$0 < A$0.length; j$0++) { const q = A$0[j$0];
    out.push([goreId(q), 3, gr4(q.x), gr4(q.y), gr5(q.vx), gr5(q.vy), q.t, q.col || 'red']); }
  return out; }
function goreTell(W, id, c, st) {   // NETF own (town.mjs): what he is told now — [rows, drops] and once a second [rows, drops, roster]; undefined: nothing
  if (!st.told) Object.assign(st, { told: new Map(), flew: new Set(), c: W.cycle, any: false });   // (told: id → the row's signature; flew: the parts he got)
  const add = [], drop = [], now = [], live = new Set();
  for (const r of goreFrame(W, c.near)) { const k = r[0];
    if (r[1] === 3) { live.add(k); if (!st.flew.has(k)) { st.flew.add(k); add.push(r); } continue; }   // a flying part: once (he flies it)
    const sig = r.join(); now.push(k); if (st.told.get(k) !== sig || (W.cycle + k) % NETF.every === 0) { add.push(r); st.told.set(k, sig); } }
  const seen = new Set(now); for (const k of st.told.keys()) if (!seen.has(k)) { drop.push(k); st.told.delete(k); }
  if (st.flew.size > live.size) { const up = new Set((W.gibs || []).map(goreId)); for (const k of st.flew) if (!up.has(k)) st.flew.delete(k); }   // (landed)
  if (add.length || drop.length) st.any = true;
  const all = st.any && (W.cycle - st.c >= NETF.every || W.cycle < st.c); if (all) st.c = W.cycle;
  return add.length || drop.length || all ? (all ? [add, drop, now] : [add, drop]) : undefined; }
function goreApply(W, d) {   // replicate.mjs (NETF gb): the guest's copy — the host's rows by id, the parts flying
  const [add, drop, roster] = d || [], M = W.netGore || (W.netGore = new Map());
  for (const k of drop || []) M.delete(k);
  if (roster) { const keep = new Set(roster); for (const k of [...M.keys()]) if (!keep.has(k)) M.delete(k); }
  for (const r of add || []) { if (!Array.isArray(r) || !Number.isSafeInteger(r[0])) continue;
    if (r[1] === 3) { const [, , x, y, vx, vy, t, col] = r; (W.gibs || (W.gibs = [])).push({ x, y, vx, vy, t, col }); } else M.set(r[0], r); }
  const rows = [...M.values()].sort((a, b) => a[0] - b[0]);
  W.netBodies = rows.filter((r) => r[1] === 0).map(([nid, , x, y, h, k, col, t0]) => ({ x, y, h, kind: GBKIND[k] || 'body', col, t0: t0 < 0 ? null : t0, net: true, nid }));
  W.bodies = (W.bodies || []).filter((q) => !q.net).concat(W.netBodies);
  W.smears = rows.filter((r) => r[1] === 1).map(([, , x0, y0, x1, y1, w]) => ({ x0, y0, x1, y1, w }));
  W.splats = rows.filter((r) => r[1] === 2).map(([, , x, y, r, col, f, k]) => ({ x, y, r, col, ...(f === 1 ? { melon: true, k } : f === 2 ? { slats: true } : f === 3 ? { ripple: k } : {}) })); }
function goreStep(W, dc) {   // replicate.mjs, every frame before its keys: the guest's flying parts fly dc steps as sim.js flies the host's; landed — gone
  // (the host tells the part lying there as a body)
  if (!W.gibs || !W.gibs.length) return;
  for (let s = 0; s < dc; s++) W.gibs = W.gibs.filter((q) => { q.x += q.vx; q.y += q.vy; q.vx *= NETGORE.drag; q.vy *= NETGORE.drag; return ++q.t < NETGORE.fly; }); }
NETF.add({ key: 'gb', name: 'gore', on: () => NETGORE.on, own: goreTell, apply: (W, d) => goreApply(W, d) });
