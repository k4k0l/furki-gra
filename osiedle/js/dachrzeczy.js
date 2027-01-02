// @furki rank=1166 core
// @furki export=DACHRZ,dachRzeczy,dachRzOf,dachRzBlok
// @furki switch=DACHRZ url=dachrzeczy default=on z=Z519 d=D2710 v=v281 — DACHRZ=0: the roofs as v281p (only Z17's chimneys, vents, tanks and masts, the dishes;
// @furki switch=DACHRZ — no old cans, no smoking stacks, no blowing AC units, no beach chairs; a walker on a roof crosses it all as before)
// furki — Z519 part 2 (Michał 31.12 02:33: „Na dachach zaś mogłyby leżeć stare puszki, dymiące kominy, wiejące HVAC i zionące lub wiejące
// odpowiednio. Gdzieniegdzie fotel „plażowy”.”; v281q, D2710–D2719, OWN). No new frame: a roof's things are rows { k, x, y, … } of DACHRZ.rodzaje
// (the kind's size, whether a walker bumps into it, its density by district), laid on every flat roof of the board — not only the ones a fire
// escape reaches: the stacks and the AC units on many roofs make the town read from above — by a hash of the WORLD's seed and the board
// (RND.DACHRZ: the same on every machine of a room, another layout in another game). A roof a ladder reaches gets its own list in dachy.js's
// hook R.rzeczy (its loot keeps off them). Smoke and steam are decor.js's emitter rows (dym_komin, para_wywiew), drawn by view_dachrzeczy.js.
// D2711: kinds — komin (a brick stack that always smokes), hvac (a roof AC unit: its fan turns; half of them breathe out steam — „zionące”,
// the others blow air — „wiejące”, its side the hash's), puszki (1–3 old cans, some lying), lezak (a striped beach chair, here and there).
// D2712: a walker on a roof bumps into the big ones (komin, hvac): roofs.js roofStep asks dachRzBlok — he slides along, never goes over the
// parapet for it; stepping out of one (a scene put him in it) is always free. The cans and the chair are only drawn. Nothing in W is written.
const DACHRZ = { on: CITYSW('dachrzeczy', typeof FURKI_DACHRZ !== 'undefined' ? FURKI_DACHRZ : true), wcina: 0.36, odGory: 0.9, odFl: 0.55, odZ17: 0.1, gap: 0.12, body: 0.06,
  rodzaje: {   // r: half-size (b); blok: a walker bumps into it; gest: how many on DACHRZ.pole b² of roof by district (_: any other); max: at most on one roof
    komin: { r: [0.12, 0.12], dh: 0.5, blok: true, max: 6, gest: { osiedle: 0.6, stare: 0.75, srodmiescie: 0.5, zaklady: 0.75, stocznia: 0.65, port: 0.5, nadmorze: 0.45, wies: 0.5, _: 0.5 } },
    hvac: { r: [0.26, 0.17], dh: 0.22, blok: true, max: 8, gest: { srodmiescie: 0.75, centrum: 0.75, zaklady: 0.6, port: 0.55, stocznia: 0.55, osiedle: 0.45, stare: 0.35, nadmorze: 0.5, wies: 0.15, _: 0.45 } },
    puszki: { r: [0.09, 0.09], dh: 0, blok: false, max: 6, gest: { osiedle: 0.6, stare: 0.55, port: 0.5, stocznia: 0.5, zaklady: 0.45, _: 0.45 } },
    lezak: { r: [0.13, 0.22], dh: 0.12, blok: false, max: 2, gest: { osiedle: 0.14, nadmorze: 0.18, stare: 0.09, srodmiescie: 0.08, _: 0.05 } } },
  pole: 12, min: 1.2 };   // (pole: a block's roof, 1.75 × 7 b; min: a roof narrower than this (b) gets nothing)
Object.assign(RND, { DACHRZ: 2711 });   // (rnd.js: each purpose its own stream)
const dachRzPlaski = (F) => F.kind === 'building' && !F.house && !F.silo && !F.roofType && !F.planter && !F.wing && !F.garage && (F.h || 0) >= 1
  && F.x1 - F.x0 >= DACHRZ.min && F.y1 - F.y0 >= DACHRZ.min;   // (a flat roof: no house's pitched one, no silo's cone, no garage)
let DACHRZC = null;   // { seed, all: [items], byF: Map F → [items], cells: Map → [big items] }
function dachRzeczy(W) {   // the world's roof things (a pure function of its seed and the board), once a seed; fills dachy.js's R.rzeczy for it
  const s = typeof W === 'number' ? W | 0 : (W && W.seed) | 0; if (DACHRZC && DACHRZC.seed === s) return DACHRZC;
  const C = (DACHRZC = { seed: s, all: [], byF: new Map(), cells: new Map() }); if (!DACHRZ.on) return C;
  const id = typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.id : 'osiedle', b = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7);
  const tops = ROOFNET.ladders.filter((L) => L.top).map((L) => L.top), fl = typeof flaszSloty === 'function' && typeof FLASZ === 'object' && FLASZ.on ? flaszSloty() : [];
  const m = DACHRZ.wcina, r2 = (v) => Math.round(v * 100) / 100, K = Object.keys(DACHRZ.rodzaje);
  FIXED.forEach((F, fi) => { if (!dachRzPlaski(F)) return; const L = [], d = F.district || '_', A = (F.x1 - F.x0) * (F.y1 - F.y0), H = F.h || 1;
    const u = (...xs) => u01(h32(RND.DACHRZ, s, b, fi, ...xs));
    K.forEach((k, ki) => { const T = DACHRZ.rodzaje[k], p = T.gest[d] ?? T.gest._; const n = Math.min(T.max, Math.floor((A / DACHRZ.pole) * p + u(ki, 0)));   // (by the roof's area: a big one has more)
      for (let j = 0; j < n; j++) { const rot = k === 'lezak' ? 0 : u(ki, j, 3) < 0.5 ? 0 : 1, rx = T.r[rot], ry = T.r[1 - rot]; let at = null;
        for (let t = 1; t <= 6 && !at; t++) { const x = r2(F.x0 + m + rx + u(ki, j, t, 1) * Math.max(0, F.x1 - F.x0 - 2 * (m + rx))), y = r2(F.y0 + m + ry + u(ki, j, t, 2) * Math.max(0, F.y1 - F.y0 - 2 * (m + ry)));
          const rr = Math.max(rx, ry);
          if ((F.roof || []).some((q) => x + rx > q.x0 - DACHRZ.odZ17 && x - rx < q.x1 + DACHRZ.odZ17 && y + ry > q.y0 - DACHRZ.odZ17 && y - ry < q.y1 + DACHRZ.odZ17)) continue;
          if (tops.some((q) => Math.hypot(q.x - x, q.y - y) < DACHRZ.odGory + rr) || fl.some((q) => Math.hypot(q.x - x, q.y - y) < DACHRZ.odFl + rr)) continue;
          if (L.some((q) => Math.abs(q.x - x) < q.rx + rx + DACHRZ.gap && Math.abs(q.y - y) < q.ry + ry + DACHRZ.gap)) continue; at = [x, y]; }
        if (!at) continue; const q = { k, x: at[0], y: at[1], z: H, rx, ry, dh: T.dh, blok: T.blok, F, fi, a: u(ki, j, 4) * 6.283, v: h32(RND.DACHRZ, s, b, fi, ki, j, 5), ph: u(ki, j, 6) };
        if (k === 'hvac') q.zion = u(ki, j, 7) < 0.5;   // (D2711: steam — „zionące”; else air — „wiejące”)
        if (k === 'puszki') q.n = 1 + Math.floor(u(ki, j, 8) * 3);
        L.push(q); C.all.push(q); if (T.blok) dachRzPut(C.cells, q); } });
    if (L.length) C.byF.set(F, L); });
  if (typeof dachDachy === 'function') for (const R of dachDachy()) { const F = footAt((R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2);   // (dachy.js's hook: this seed's things on a roof a ladder reaches)
    R.rzeczy = (F && C.byF.get(F) || []).filter((q) => q.x > R.x0 && q.x < R.x1 && q.y > R.y0 && q.y < R.y1).map((q) => ({ k: q.k, x: q.x, y: q.y })); }
  return C; }
const dachRzCell = (x, y) => Math.floor(x / 4) * 4096 + Math.floor(y / 4);
function dachRzPut(M, q) { const e = DACHRZ.body, S = new Set();   // a big thing into every 4 b cell its box (and a walker's body round it) touches
  for (const x of [q.x - q.rx - e, q.x + q.rx + e]) for (const y of [q.y - q.ry - e, q.y + q.ry + e]) S.add(dachRzCell(x, y));
  for (const c of S) { if (!M.has(c)) M.set(c, []); M.get(c).push(q); } }
const dachRzOf = (W, F) => (DACHRZ.on ? dachRzeczy(W).byF.get(F) || null : null);   // view_dachrzeczy.js: a building's roof things
function dachRzBlok(W, x, y, ox, oy) {   // roofs.js roofStep: (x, y) inside a big thing on the roof that (ox, oy) is not inside — he bumps into it
  if (!DACHRZ.on) return false; const L = dachRzeczy(W).cells.get(dachRzCell(x, y)); if (!L) return false; const e = DACHRZ.body;
  const inq = (q, px, py) => Math.abs(px - q.x) < q.rx + e && Math.abs(py - q.y) < q.ry + e;
  return L.some((q) => inq(q, x, y) && !inq(q, ox, oy)); }
