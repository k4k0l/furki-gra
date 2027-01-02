// @furki rank=15 core
// @furki export=NETF
// furki — A2 (PLAN-RAMY.md §3 „Pomocnik ramki sieci”, D355, OWN): the network frame's helper. A thing the host tells each guest is one entry:
//   NETF.add({ key, of(W, id, c), apply(W, d, g) })
// and the helper keeps what was told to whom: a key goes in a guest's frame when its JSON signature changed since his last one, and again once
// a second (NETF.every steps — the motion channel loses frames and never repeats them). Before A2 eight methods of town.mjs (buoysFor …
// dragFor) each kept that by hand. The frames are the same to the byte (experiments/netf_dump.mjs: a recorded session on v242 and on this tree, 3 boards).
// An entry (each field in backticks is code):
//   `key` — the frame's key; the entries' order is the frame's order (the modules' ranks, then their order in a module)
//   `at: 'shared'` — inside the frame's shared part (else at the top, town.mjs view: after tur)
//   `name` — the per-guest map's name on the town adapter, name + Sent (z231_leave_test reads them); the key when none
//   `on(W)` false — nothing this step, nothing remembered (as the old early returns of the methods)
//   `of(W, id, c)` — what player id is told now; c holds `near(x, y)` (in his view), `P` (his player), `nid(o)` (a net id) and `crates0`
//   `sig(out)` — its signature, '' for nothing (not sent while his last one was nothing too, unless `always`); default the JSON or ''
//   `send(out)` — what goes in the frame (default out; `out || [0, []]` — an end he must be told once)
//   `rows(W, id, c)` — instead of of: one `[k, sig, row]` for each thing in his view; a row goes when its sig changed since his last frame,
//     all of them once a second; `quiet(k, sig, c)` true — a thing he was never told with this sig needs no row (his copy starts so)
//   `own(W, id, c, st)` — instead of of and rows: the entry keeps what it told him itself in st (one object a guest, {} at first; forget drops
//     it) and returns what goes in his frame (undefined: nothing) — netgore.js gb: rows told once, gone ones dropped, a roster once a second
//   `apply(W, d, g)` — the guest (replicate.mjs): d is what the frame brought (only a frame with the key), g holds `me` (his id)
// No binary coding, no bits from the ranks, no hash of the layout (PLAN-RAMY §3). NETF.bytes(frame): the bytes of each key (mp2_budget prints them).
const NETFMEMO = new WeakMap();   // v283perfA: per world — NETF.memo's values of the step (not in W: nothing of it saved or sent)
const NETF = { every: 23, list: [], add(e) {   // (every: v166's EVERY — a step a frame, once a second at 23/s)
  if (!e || typeof e.key !== 'string' || !e.key || (!e.of && !e.rows && !e.own) || NETF.list.some((q) => q.key === e.key)) throw new Error(`NETF.add: a bad or second key ${e && e.key}`);
  NETF.list.push(e); return e; },
host() { const sent = new Map(NETF.list.map((e) => [e.key, new Map()]));   // one per room: key → (guest id → what he was told)
  const one = (e, W, id, c) => { if (e.on && !e.on(W)) return undefined; const S = sent.get(e.key) || (sent.set(e.key, new Map()), sent.get(e.key));
    if (e.own) { let o = S.get(id); if (!o) S.set(id, (o = {})); return e.own(W, id, c, o); }
    if (e.rows) { const o = S.get(id) || { c: -1e9, last: new Map() }, all = W.cycle - o.c >= NETF.every || W.cycle < o.c, out = [];
      for (const [k, sig, row] of e.rows(W, id, c)) { if (!all && (o.last.get(k) === sig || (!o.last.has(k) && e.quiet && e.quiet(k, sig, c)))) continue;
        out.push(row); o.last.set(k, sig); }
      if (all) o.c = W.cycle; S.set(id, o); return out.length ? out : undefined; }
    const o = S.get(id) || { c: -1e9, sig: '' }, out = e.of(W, id, c), sig = e.sig ? e.sig(out) : out ? JSON.stringify(out) : '';
    if (sig === o.sig && W.cycle - o.c < NETF.every && W.cycle >= o.c) return undefined; if (!e.always && !sig && !o.sig) return undefined;
    S.set(id, { c: W.cycle, sig }); return e.send ? e.send(out) : out; };
  let byAt = null, byN = -1;   // v283perfA: the entries of each place (e.at) listed once — again only when one more was added
  const place = (at) => { if (byN !== NETF.list.length) { byAt = new Map(); byN = NETF.list.length;
    for (const e of NETF.list) { const k = e.at || null; if (!byAt.has(k)) byAt.set(k, []); byAt.get(k).push(e); } } return byAt.get(at || null) || []; };
  return { part(W, id, c, at) { const o = {}; for (const e of place(at)) { const d = one(e, W, id, c); if (d !== undefined) o[e.key] = d; }
      return o; },   // the keys of one place in his frame, in the entries' order (none: not in the frame)
    forget(id) { for (const S of sent.values()) S.delete(id); },   // Z231: a page that left — every entry's map drops him
    maps() { const o = {}; for (const e of NETF.list) o[`${e.name || e.key}Sent`] = sent.get(e.key) || (sent.set(e.key, new Map()), sent.get(e.key)); return o; } }; },
apply(W, v, g) { const S = v.shared || {}; for (const e of NETF.list) { const d = e.at === 'shared' ? S[e.key] : v[e.key]; if (d != null && e.apply) e.apply(W, d, g); } },
memo(W, key, n, build) {   // v283perfA: what one step (W.cycle) gives every guest's frame alike — built at his first frame, the others reuse it while
  // the cycle and n (its list's length) are the same (pojazdy.js pojNetList's rule); a world with no cycle (a test's bare one): built every time
  if (!W || !Number.isFinite(W.cycle)) return build(); let M = NETFMEMO.get(W); if (!M) NETFMEMO.set(W, (M = new Map()));
  const m = M.get(key); if (m && m.c === W.cycle && m.n === n) return m.v; const v = build(); M.set(key, { c: W.cycle, n, v }); return v; },
bytes(v) { const o = {}, B = (x) => (typeof Buffer !== 'undefined' ? Buffer.byteLength(JSON.stringify(x)) : JSON.stringify(x).length);   // a key's bytes in the frame
  for (const k of Object.keys(v || {})) if (k !== 'shared' && v[k] !== undefined) o[k] = B(v[k]) + k.length + 4;
  for (const k of Object.keys((v && v.shared) || {})) if (v.shared[k] !== undefined) o['shared.' + k] = B(v.shared[k]) + k.length + 4;
  return o; } };
