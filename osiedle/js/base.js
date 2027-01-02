// @furki rank=270 core
// @furki export=BASE,MILBASE,milDuty,milAt,milIn,MILROLES,milFlag,milLoop,milPath
// furki — Z193 (Michał 5.12, reminded 17.12: „W mieście powinna być baza wojskowa z zielonymi ludzikami z bronią automatyczną i czołgiem! Wojskowe
// ciężarówki z białą gwiazdą w kółeczku. Łopocząca flaga na placu apelowym…”; D180–D184, OWN): a military base by the board's data
// (map_zatoka.js `base`; map_registry.js MAPCAP.base). This file, loaded before world.js (as squares.js and courts.js): the compound's layout —
// a concrete wall with barbed wire round it and one gate in it onto the street (a gap with a barrier and a sentry box), two barracks, the
// hangar whose roller door faces the gate (the trucks' way out, gates.js), the parade ground with its flagpole, a watchtower, sandbags — as
// FIXED boxes (world_city.js cityBuildings: the lot's hall gives way to it), and the ways its people and its tank keep to, every one a
// function of the clock: the drill's column round the parade ground and its line-up before the flag, the patrols' beats along the wall, the
// sentries' posts, the tank's loop. base_army.js: the soldiers, the alert, the tank, the trucks; view_base.js: the drawing.
// A board without `base` in its data: nothing here runs.
const BASE = { on: true, wall: 0.15, pole: 0.06,
  drill: { v: 0.035, period: 1600, march: 1000, tr: 120, r: 0.8, gap: 0.55, side: 0.44, row: 0.55, rowGap: 0.6, sarge: 0.7, sargeAt: 1 },   // the march: 0.035 b/c
  // (a walker 0.06); tr: the steps from the column to the line-up and back (≤ 0.04 b/c); r: the march's corners (the outer file 0.045 b/c; the sergeant
  // marches on the inner side, sarge b off the column's middle)
  patrol: { v: 0.028 }, glance: { every: 420, len: 60, a: 35 },   // the sentries look about now and then
  col: { hangar: '#7a7a5e', barracks: '#8c8467' },
  run: { v: 0.09, gap: 0.52, side: 0.44, lead: 0.8, catch: 0.13 } };   // Z276 (D218): the recruits' jog (a walker 0.06, the gait's run from 0.085),
// the ranks' gap, the files apart, the corporal ahead of the first rank, the pace a runner left behind catches up at
let MILBASE = null;   // the built layout (milBuild): the data, the wall's inside, the gate, the parts, the ways
function milPath(pts, closed) {   // a polyline (closed: back to its first point) with its lengths
  const P = closed ? [...pts, pts[0]] : pts.slice(), L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, L, len: L[L.length - 1], closed: !!closed };
}
function milAt(Q, s) {   // the point s b along the way and its heading (a closed one wraps round)
  s = Q.closed ? ((s % Q.len) + Q.len) % Q.len : Math.min(Math.max(s, 0), Q.len);
  let i = 1; while (i < Q.L.length - 1 && Q.L[i] < s) i++;
  const a = Q.P[i - 1], b = Q.P[i], seg = Q.L[i] - Q.L[i - 1] || 1, u = (s - Q.L[i - 1]) / seg;
  return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, h: (Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R + 360) % 360 };
}
const milLoop = (T) => milRound(T.loop, T.r, T.park[0]);   // the tank's loop, from its park
function milRound([x0, x1, y0, y1], r, sx) {   // a rectangle with rounded corners from (sx, y0) on its south side heading west, round clockwise
  const n = 18, out = [[sx, y0], [x0 + r, y0]], arc = (f) => { for (let k = 1; k < n; k++) out.push(f(k / n * Math.PI / 2)); };
  arc((t) => [x0 + r - r * Math.sin(t), y0 + r - r * Math.cos(t)]); out.push([x0, y0 + r], [x0, y1 - r]);
  arc((t) => [x0 + r - r * Math.cos(t), y1 - r + r * Math.sin(t)]); out.push([x0 + r, y1], [x1 - r, y1]);
  arc((t) => [x1 - r + r * Math.sin(t), y1 - r + r * Math.cos(t)]); out.push([x1, y1 - r], [x1, y0 + r]);
  arc((t) => [x1 - r + r * Math.cos(t), y0 + r - r * Math.sin(t)]); out.push([x1 - r, y0]);
  return milPath(out, true);
}
const milIn = (x, y, m = 0) => !!MILBASE && x > MILBASE.O.x0 - m && x < MILBASE.O.x1 + m && y > MILBASE.O.y0 - m && y < MILBASE.O.y1 + m;   // within the wall (+ m)
function milBuild(out, M) {   // world_city.js cityBuildings: the lot's hall gives way to the compound (its first part keeps the hall's place, as cityWorks)
  const D = M.base, [x0, x1, y0, y1] = D.fence, t = BASE.wall, G = D.gate, g0 = G.x - G.w / 2, g1 = G.x + G.w / 2, north = G.side === 'N';
  const inF = (F) => { const cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2; return cx > x0 && cx < x1 && cy > y0 && cy < y1; };
  let at = -1; for (let i = out.length - 1; i >= 0; i--) if (inF(out[i])) { at = i; out.splice(i, 1); }
  const box = (r, o) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3], ...o }), dist = D.district;
  const H = box(D.hangar, { kind: 'building', district: dist, hFix: 2, col: BASE.col.hangar, facade: 'hall', sign: 'HANGAR', milB: 'hangar' });
  const parts = [H, ...D.barracks.map((b) => box(b, { kind: 'building', district: dist, hFix: 1, col: BASE.col.barracks, facade: 'brickhall', sign: 'KOSZARY', milB: 'barracks' }))];
  const wall = (r, side) => parts.push(box(r, { kind: 'fence', mil: 'wall', side }));
  const gy = north ? y1 : y0, gr = north ? [gy - t, gy] : [gy, gy + t];
  wall([x0, g0, ...gr], G.side); wall([g1, x1, ...gr], G.side); wall(north ? [x0, x1, y0, y0 + t] : [x0, x1, y1 - t, y1], north ? 'S' : 'N');   // the gate's side in two
  wall([x0, x0 + t, y0, y1], 'W'); wall([x1 - t, x1, y0, y1], 'E');
  parts.push(box(D.tower, { kind: 'post', mil: 'tower' }), box(D.box, { kind: 'booth', mil: 'box' }), ...D.bags.map((b) => box(b, { kind: 'fence', mil: 'bags' })));
  const p = BASE.pole; parts.push(box([D.flag[0] - p, D.flag[0] + p, D.flag[1] - p, D.flag[1] + p], { kind: 'post', mil: 'flag' }));
  if (at >= 0) out.splice(at, 0, parts[0]); else out.push(parts[0]); out.push(...parts.slice(1));
  const [mx0, mx1, my0, my1] = D.drill.march;
  MILBASE = { D, O: { x0, x1, y0, y1 }, I: { x0: x0 + t, x1: x1 - t, y0: y0 + t, y1: y1 - t }, gate: { x0: g0, x1: g1, y: gy, side: G.side, x: G.x }, hangar: H, parts,
    loop: milLoop(D.tank), drill: milRound([mx0, mx1, my0, my1], BASE.drill.r, (mx0 + mx1) / 2), beats: D.patrols.map((q) => milPath(q, false)),
    run: D.run ? milRound(D.run.loop, D.run.r, (D.run.loop[0] + D.run.loop[1]) / 2) : null };   // Z276: the running track's loop
}
// ---- the people's places by the clock (base_army.js walks them there; a test reads them): the drill's column round the parade ground, then the
// line-up before the flag (BASE.drill.period: march for the first `march` steps); the patrols back and forth along their beats; the sentries at their posts
const MILROLES = (D) => [...Array.from({ length: D.drill.n }, (_, k) => ['drill', k]), ['sarge', 0], ...D.sentries.map((_, k) => ['sentry', k]),
  ...D.patrols.map((_, k) => ['patrol', k]), ...(D.run ? Array.from({ length: D.run.platoons }, (_, q) => [['corp', q],
    ...Array.from({ length: D.run.size }, (__, j) => ['rec', q * D.run.size + j])]).flat() : [])];   // Z276: each platoon — its corporal, its recruits
function milDuty(role, k, c) {   // where soldier (role, k) stands at step c: { x, y, h }
  const B = MILBASE, D = B.D, Q = BASE.drill;
  if (role === 'sentry') { const [x, y, h] = D.sentries[k], g = BASE.glance, u = (c + k * 150) % g.every; return { x, y, h: u < g.len ? (h + (k ? -g.a : g.a) + 360) % 360 : h }; }
  if (role === 'patrol') { const W = B.beats[k], u = ((c * BASE.patrol.v + k * W.len * 0.6) % (2 * W.len)), back = u > W.len, p = milAt(W, back ? 2 * W.len - u : u);
    return back ? { ...p, h: (p.h + 180) % 360 } : p; }
  if (role === 'rec' || role === 'corp') return milJog(role, k, c);
  const ph = c % Q.period, [lx, ly] = D.drill.line, files = D.drill.files;
  const line = () => { if (role === 'sarge') return { x: lx, y: ly + Q.sargeAt, h: 180 };   // the line-up: rows of four facing the flag, the sergeant facing them
    const row = Math.floor(k / 4), col = k % 4; return { x: lx + (col - 1.5) * Q.row, y: ly - row * Q.rowGap, h: 0 }; };
  const column = (s0) => { if (role === 'sarge') { const p = milAt(B.drill, s0), a = p.h * D2R; return { x: p.x + Math.cos(a) * Q.sarge, y: p.y - Math.sin(a) * Q.sarge, h: p.h }; }
    const rank = Math.floor(k / files), f = k % files, p = milAt(B.drill, s0 - rank * Q.gap), a = p.h * D2R, off = (f - (files - 1) / 2) * Q.side;
    return { x: p.x + Math.cos(a) * off, y: p.y - Math.sin(a) * off, h: p.h }; };   // (the sergeant right of the front)
  const blend = (a, b, u) => { if (u >= 1) return b; const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, d = Math.hypot(b.x - a.x, b.y - a.y);
    return { x, y, h: d > 0.01 ? (Math.atan2(b.x - a.x, b.y - a.y) / D2R + 360) % 360 : b.h }; };
  if (ph >= Q.march) return blend(column((Q.march - Q.tr) * Q.v), line(), (ph - Q.march) / Q.tr);   // halt: from the column to the line-up
  return blend(line(), column(Math.max(0, ph - Q.tr) * Q.v), ph / Q.tr);   // fall in: from the line-up to the column's start, then march
}
function milJog(role, k, c) {   // Z276 (D218): a platoon on the running track — the corporal at its head, the recruits behind him in a column of twos;
  // the platoons spread evenly round the loop, all at the jog's pace, clockwise; recruit k: platoon ⌊k / size⌋, rank and file within it
  const B = MILBASE, R = B.D.run, Q = BASE.run, q = role === 'corp' ? k : Math.floor(k / R.size), s0 = c * Q.v + q * B.run.len / R.platoons;
  if (role === 'corp') return milAt(B.run, s0);
  const j = k % R.size, rank = Math.floor(j / R.files), f = j % R.files, p = milAt(B.run, s0 - Q.lead - rank * Q.gap), a = p.h * D2R, off = (f - (R.files - 1) / 2) * Q.side;
  return { x: p.x + Math.cos(a) * off, y: p.y - Math.sin(a) * off, h: p.h };
}
function milFlag(c, n = 8) {   // the flag's cloth by the clock (view_base.js): n + 1 points from the pole out, each [u 0..1 along it, its sway across the
  // wind in b] — a wave running out along the cloth, a slower gust under it; the wind from the west
  const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push([u, (Math.sin(c * 0.21 - u * 5.2) * 0.07 + Math.sin(c * 0.053 + u * 2) * 0.025) * u]); }
  return out;
}
