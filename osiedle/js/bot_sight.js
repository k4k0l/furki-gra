// @furki rank=1220 core
// @furki export=botView,botSeesPoint,botWalks
// @furki switch=BOTWID url=botwid default=off z=Z125 d=D2280 v=v278 — BOTWID=1: bot widzi co najmniej 9 × 6,75 b (dalej niż gracz), ale strzela z broni tylko do tych w dawnym ekranie 5,9 × 4,4 b — dalszych tylko goni (wyłączone: rakiet zza rogu nie przybyło, poziom 5 za celny rakietą w ai_b4 — D2282; v285b D2933: z BOTWID=1 poziom 4 bije 3 tylko w 50 % — v285b_drabina_test 6)
// furki bots — AI-B2 (MANIFEST-AI §5.3; D79, OWN): what the bot's screen shows — the host's side (it reads W). The renderer's own camera
// for the bot's seat (render.js, model.js): the view centred on it plus the camera's lead, 5.9·h × 4.425·h blocks (the 4:3 game screen),
// D75 (v140): the game's camera since v119 (Z132) — straight down, the eye 7.4 levels up at every zoom (model.js PERSP; the page's tilt switch
// is its own viewer's): a point z storeys up is drawn at the ground point projAt gives. Drawn after the people, a block's roof and walls
// spread out from the view's middle and hide whoever stands under them (view_build.js); see-through
// only: the block that hides the viewer himself, a tree's crown over him, the shop's roof while he is in the shop, the spray bay's roof while
// his car is in it, the shop window, fences. Pedestrians, crates and cars under the viaduct's deck are drawn before it (view_actors.js) and
// hidden too — unless the deck hides the viewer (then it is see-through). Players on foot are drawn after the deck; on a roof, high on the
// stairs or falling they are not drawn for anyone else at all. Bullets and rockets are drawn over everything (never hidden).
// Z162: a tower's roof lies where the page draws it (persS); the frame stays the measured one (VIEWF.bot 1) until the AI's metrics are taken
// with the page's default drawn zoom (model.js viewH, VIEWF.def).
const BOTSIGHT = { tilt: 0, eye: PERSP.E, w: 5.9, h: 5.9 * 0.75, pad: 3, thin: new Set(['bridge', 'rail', 'fence', 'tree', 'post', 'booth', 'kiosk']) };
// Z125 (v278d, D2280–D2282, Michał 30.12 q23 (c): „boty widzą dalej niż gracz”): BOTWID on — the bot's screen is at least BOTWID.w × ¾ of it
// (a 4:3 screen of 9 b at its walking zoom; at speed the game's own zoom is larger and wins). What it sees only there (outside the old
// 5.9 × 4.4 b screen: V.hw0, V.hh0) is `far` in its Percept: it knows where you are and goes after you (bot_brain.js botRecall), its rocket
// plan sees you there (bot_rakieta.js), but it never shoots at a far foe (bot_brain.js botSees) — a gun only at whom the old screen shows.
const BOTWID = { on: typeof CITYSW === 'function' ? CITYSW('botwid', typeof FURKI_BOTWID !== 'undefined' ? FURKI_BOTWID : false) : false, w: 9 };
const BOT_BAY = { x0: SPRAY.x0 - 0.1, x1: SPRAY.x1 + 0.1, y0: SPRAY.y0 - 0.2, y1: SPRAY.y1, hb: 1.05, h: 1.15, kind: 'bayroof' };   // view_build.js bayRoof
let BOT_OSTAMP = null, botOStamp = 0, BOT_OLIST = new Map();   // (scratch for collecting each building once; the lists by bucket window, per map)
const BOT_VIEWS = new WeakMap();   // (scratch: each seat's last camera — a standing bot's occluders are the same as a step ago; never state)
function botView(W, P) {   // the camera of P's seat this step (as render.js draws it)
  const me = P.foot || (P.car && P.car.st) || { x: 0, y: 0 }, c = P.cam || { h: 1, LE: 0, LN: 0 }, h = viewH(c.h || 1, VIEWF.bot), cx = me.x + (c.LE || 0), cy = me.y + (c.LN || 0);
  const E = BOTSIGHT.eye, hw0 = BOTSIGHT.w * h / 2, hh0 = BOTSIGHT.h * h / 2, hw = BOTWID.on ? Math.max(hw0, BOTWID.w / 2) : hw0,
    hh = BOTWID.on ? Math.max(hh0, BOTWID.w * 0.375) : hh0, f = P.foot, roof = !!(f && f.roof), lay = (f ? f.lay : P.car && P.car.lay) || 0;
  const o = BOT_VIEWS.get(P), M = botMapOf(W);
  if (o && o.M === M && o.cx === cx && o.cy === cy && o.h === h && o.mx === me.x && o.my === me.y && o.roof === roof && o.foot === !!f && o.lay === lay && o.c === W.cycle - 1) {
    o.c = W.cycle; return o; }   // (not one bit moved: the same picture of the buildings)
  const V = { W, P, M, c: W.cycle, cx, cy, h, E, ex: cx, ey: cy - E * Math.tan(BOTSIGHT.tilt * D2R), hw, hh, hw0, hh0, mx: me.x, my: me.y, F: [cx - hw, cy - hh, cx + hw, cy + hh],
    roof, foot: !!f, lay, occ: null, decks: null }; BOT_VIEWS.set(P, V); return V; }
const botPj = (V, x, y, z) => { const s = persS(V.E, z); return [V.ex + (x - V.ex) * s, V.ey + (y - V.ey) * s]; };   // model.js projAt
const botOnScr = (V, px, py, n) => Math.abs(px - V.cx) <= (n ? V.hw0 : V.hw) && Math.abs(py - V.cy) <= (n ? V.hh0 : V.hh);   // (n: the old screen, BOTWID)
function botHull(pp) {   // the convex hull of projected points, counter-clockwise (monotone chain)
  const p = pp.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let k = p.length - 1; k >= 0; k--) { const q = p[k]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop(); return lo.concat(up); }
function botInHull(H, x, y) { for (let k = 0; k < H.length; k++) { const a = H[k], b = H[(k + 1) % H.length];
  if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < -1e-9) return false; } return H.length > 2; }
const botBox = (R, z0, z1) => [[R.x0, R.y0, z0], [R.x1, R.y0, z0], [R.x1, R.y1, z0], [R.x0, R.y1, z0], [R.x0, R.y0, z1], [R.x1, R.y0, z1], [R.x1, R.y1, z1], [R.x0, R.y1, z1]];
function botOcc(V, list, R, z0, z1, F, kind, more, circ, top) {   // one thing drawn over the people: rectangle R from z0 up to z1 (and more points, up to
  // top); its box on the ground plane now, its hull only when something falls in that box; kept only when its box reaches the screen
  let x0, y0, x1, y1; if (circ) { x0 = circ[0] - circ[2]; y0 = circ[1] - circ[2]; x1 = circ[0] + circ[2]; y1 = circ[1] + circ[2]; }
  else { const s0 = persS(V.E, z0), s1 = persS(V.E, top || z1), ex = V.ex, ey = V.ey;   // (a point higher up lies further from the eye's foot)
    x0 = ex + (R.x0 - ex) * (R.x0 < ex ? s1 : s0); y0 = ey + (R.y0 - ey) * (R.y0 < ey ? s1 : s0); x1 = ex + (R.x1 - ex) * (R.x1 > ex ? s1 : s0); y1 = ey + (R.y1 - ey) * (R.y1 > ey ? s1 : s0); }
  if (x1 < V.cx - V.hw || x0 > V.cx + V.hw || y1 < V.cy - V.hh || y0 > V.cy + V.hh) return null;
  const o = { R, z0, z1, more, bb: [x0, y0, x1, y1], hull: null, F, kind, circ }; list.push(o); return o; }
const botPts = (o) => (o.mk ? o.mk() : botBox(o.R, o.z0, o.z1).concat(o.more || []));   // (its corners in 3-D)
function botInBox(V, o, px, py) {   // a plain box: under its roof, its foot or one of its four walls (view_build.js's own quads — no hull needed)
  const R = o.R, ex = V.ex, ey = V.ey, s0 = persS(V.E, o.z0), s1 = persS(V.E, o.z1);
  const bx = [ex + (R.x0 - ex) * s0, ex + (R.x1 - ex) * s0], by = [ey + (R.y0 - ey) * s0, ey + (R.y1 - ey) * s0];
  const tx = [ex + (R.x0 - ex) * s1, ex + (R.x1 - ex) * s1], ty = [ey + (R.y0 - ey) * s1, ey + (R.y1 - ey) * s1];
  if ((px >= tx[0] && px <= tx[1] && py >= ty[0] && py <= ty[1]) || (px >= bx[0] && px <= bx[1] && py >= by[0] && py <= by[1])) return true;
  const C = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (let e = 0; e < 4; e++) { const a = C[e], b = C[(e + 1) % 4], q = [[bx[a[0]], by[a[1]]], [bx[b[0]], by[b[1]]], [tx[b[0]], ty[b[1]]], [tx[a[0]], ty[a[1]]]]; let sg = 0, ok = true;
    for (let k = 0; k < 4 && ok; k++) { const u = q[k], w = q[(k + 1) % 4], c = (w[0] - u[0]) * (py - u[1]) - (w[1] - u[1]) * (px - u[0]);
      if (Math.abs(c) < 1e-12) continue; if (sg && Math.sign(c) !== sg) ok = false; sg = Math.sign(c); }
    if (ok) return true; }
  return false; }
function botHidesMe(V, F) {   // view_build.js hidesMe: this block lies over the viewer's own spot (then it is drawn see-through)
  if (V.roof || !(F.h >= 1) || BOTSIGHT.thin.has(F.kind)) return false;
  if (V.mx > F.x0 - 0.05 && V.mx < F.x1 + 0.05 && V.my > F.y0 - 0.05 && V.my < F.y1 + 0.05) return false;
  return botInBox(V, { R: F, z0: 0, z1: F.h }, V.mx, V.my); }   // (its roof or a wall over the viewer's ground spot: view_build.js's own quads)
function botSeeThrough(V, o) {   // drawn faint over this viewer (so whoever is behind it shows; a block's chimneys with it)
  const F = o.F; if (o.kind === 'crown') return V.foot && Math.hypot(V.mx - F.cx, V.my - F.cy) < F.r * 1.2; if (o.kind === 'trunk') return false;
  const C = V.see || (V.see = new Map()); if (C.has(F)) return C.get(F); const in4 = (R) => V.mx > R.x0 && V.mx < R.x1 && V.my > R.y0 && V.my < R.y1;
  const v = F.kind === 'shoproof' ? (SHOP.hall && in4(SHOP.hall)) || botHidesMe(V, F) : F.kind === 'bayroof' ? (!V.foot && in4(SPRAY)) || botHidesMe(V, F) : botHidesMe(V, F);
  C.set(F, v); return v; }
function botOccl(V) {   // everything drawn over the people in this frame (render.js: the buildings within the view and 3 b round it)
  if (V.occ) return V.occ; const L = V.occ = [], M = botMapOf(V.W), p = BOTSIGHT.pad, x0 = V.cx - V.hw - p, x1 = V.cx + V.hw + p, y0 = V.cy - V.hh - p, y1 = V.cy + V.hh + p;
  const vis = (R) => !(R.x1 < x0 || R.x0 > x1 || R.y1 < y0 || R.y0 > y1);
  const i0 = Math.floor(x0 / M.bk), i1 = Math.floor(x1 / M.bk), j0 = Math.floor(y0 / M.bk), j1 = Math.floor(y1 / M.bk), wk = ((j0 * 4099 + i0) * 64 + i1 - i0) * 64 + j1 - j0;
  if (BOT_OLIST.M !== M) { BOT_OLIST = new Map(); BOT_OLIST.M = M; } let ks = BOT_OLIST.get(wk);
  if (!ks) { if (!BOT_OSTAMP || BOT_OSTAMP.length < FIXED.length) BOT_OSTAMP = new Int32Array(FIXED.length + 64); botOStamp = (botOStamp + 1) | 0; ks = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const k of M.buckets[j * M.bx + i] || []) { if (BOT_OSTAMP[k] === botOStamp) continue; BOT_OSTAMP[k] = botOStamp;
      const F = FIXED[k]; if (F && F.kind !== 'wall' && F.kind !== 'fence' && F.kind !== 'glass') ks.push(k); }
    if (BOT_OLIST.size > 4096) BOT_OLIST.clear(); BOT_OLIST.set(wk, ks); }
  for (const k of ks) { const F = FIXED[k]; if (!vis(F)) continue;
    if (F.kind === 'tree') { const s = persS(V.E, 1.3); botOcc(V, L, F, 0, 0.6, F, 'trunk');
      botOcc(V, L, null, 0, 0, F, 'crown', null, [V.ex + (F.cx - V.ex) * s, V.ey + (F.cy - V.ey) * s, F.r * s]); continue; }
    if (F.kind === 'gate' || F.kind === 'rail') { botOcc(V, L, F, 0, F.h, F, F.kind); continue; }
    const H = F.h || 1;
    if (F.house && F.roofCol) { const rx = F.ridge ? F.ridge === 'x' : F.x1 - F.x0 >= F.y1 - F.y0, mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2, Hr = H + 0.75;
      botOcc(V, L, F, 0, H, F, 'block', rx ? [[F.x0, my, Hr], [F.x1, my, Hr]] : [[mx, F.y0, Hr], [mx, F.y1, Hr]], null, Hr); }   // a house's pitched roof: its ridge
    else botOcc(V, L, F, 0, H, F, 'block');
    for (const q of F.roof || []) botOcc(V, L, q, H, H + q.dh, F, 'item'); }   // Z17: chimneys, tanks — see-through with their block
  for (const F of BRIDGES) if (vis(F)) botOcc(V, L, F, F.hb || 0, F.h, F, 'prism');
  for (const F of [BOT_BAY, SHOP.roof]) if (F && vis(F)) botOcc(V, L, F, F.hb || 0, F.h, F, 'prism');
  return L; }
function botDecks(V) {   // the viaduct's deck and ramps (view_levels.js), drawn over what is below it — none when it hides the viewer
  if (V.decks) return V.decks; const L = V.decks = [], seg = (pt, us, zs, under, q0, q1) => { if (under) return;
    for (let k = 0; k < 3; k++) { const b = k === 1 ? zs[1] - 0.35 : 0, A = pt(us[k], q0, 0), B = pt(us[k + 1], q1, 0);
      const o = botOcc(V, L, { x0: Math.min(A[0], B[0]), y0: Math.min(A[1], B[1]), x1: Math.max(A[0], B[0]), y1: Math.max(A[1], B[1]) }, 0, Math.max(zs[k], zs[k + 1]), null, 'deck');
      if (o) o.mk = () => [pt(us[k], q0, zs[k]), pt(us[k], q1, zs[k]), pt(us[k + 1], q0, zs[k + 1]), pt(us[k + 1], q1, zs[k + 1]),
        pt(us[k], q0, b), pt(us[k], q1, b), pt(us[k + 1], q0, b), pt(us[k + 1], q1, b)]; } };   // (its corners only when needed)
  const p = BOTSIGHT.pad + 1, near = (x0, y0, x1, y1) => !(x1 < V.cx - V.hw - p || x0 > V.cx + V.hw + p || y1 < V.cy - V.hh - p || y0 > V.cy + V.hh + p);
  if (!MAPCAP.city) { const H = LEVEL.deck, R = LEVEL.ramp, x0 = VIA.x - ROAD / 2, sy0 = VIA.y - ROAD / 2, sy1 = VIA.y + ROAD / 2; if (!near(x0, sy0 - R, x0 + ROAD, sy1 + R)) return L;
    seg((u, q, z) => [q, u, z], [sy0 - R, sy0, sy1, sy1 + R], [0, H, H, 0], !V.lay && inViaSquare(V.mx, V.my), x0, x0 + ROAD); return L; }
  for (const S of FLY) { if (!near(...(S.hz ? [S.f0, S.c - S.w / 2, S.f1, S.c + S.w / 2] : [S.c - S.w / 2, S.f0, S.c + S.w / 2, S.f1]))) continue;
    const s = persS(V.E, S.lv), wx = V.ex + (V.mx - V.ex) / s, wy = V.ey + (V.my - V.ey) / s;   // flyHides
    const inS = (px, py, m) => { const u = S.hz ? px : py, q = S.hz ? py : px; return Math.abs(q - S.c) < S.w / 2 && u > S.t0 - m && u < S.t1 + m; };
    seg((u, q, z) => (S.hz ? [u, q, z] : [q, u, z]), [S.f0, S.t0, S.t1, S.f1], [0, S.lv, S.lv, 0], !V.lay && (inS(V.mx, V.my, 0) || inS(wx, wy, S.ramp * 0.5)),
      S.c - S.w / 2, S.c + S.w / 2); }
  return L; }
function botCovered(V, list, px, py) { for (const o of list) { if (px < o.bb[0] || px > o.bb[2] || py < o.bb[1] || py > o.bb[3]) continue;
  if (o.circ ? Math.hypot(px - o.circ[0], py - o.circ[1]) > o.circ[2] : o.more || o.mk ? !botInHull(o.hull || (o.hull = botHull(botPts(o).map(([x, y, z]) => botPj(V, x, y, z)))), px, py)
    : !botInBox(V, o, px, py)) continue;
  if (o.kind !== 'deck' && botSeeThrough(V, o)) continue; return true; } return false; }
const botHid = (V, px, py, below) => botCovered(V, botOccl(V), px, py) || (below && botCovered(V, botDecks(V), px, py));
function botVis(V, x, y, z, r, below, n) {   // a thing of radius r at (x, y), z up, on the screen and not all of it under something drawn over it
  // (n: on the old screen — BOTWID; the buildings' list is the wide screen's, a superset: one that does not reach a point never covers it)
  const s = persS(V.E, z), [px, py] = botPj(V, x, y, z); if (!botOnScr(V, px, py, n)) return false; if (!botHid(V, px, py, below)) return true;
  const d = r * s; for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (botOnScr(V, px + a, py + b, n) && !botHid(V, px + a, py + b, below)) return true;
  return false; }
function botCarVis(V, U, n) {   // (n: on the old screen, BOTWID)   // a car: its middle or a corner shows (view_actors.js draws it at its level; boats on the water; sunk: not at all)
  if (U.sinkT != null && U.sinkT >= SINK) return false; const st = U.st, z = U.sinkT != null ? LEVEL.water : vehZ(U);   // (Z117 port: a boat at the water's
  if (U.t.boat && underDeck(st.x, st.y)) return false;   // level as weapons.js vehZ, under a deck too — where the page hides it, view_actors.js)
  { const s = persS(V.E, z), m = U.t.L * 0.5 * s, hw = n ? V.hw0 : V.hw, hh = n ? V.hh0 : V.hh;
    if (Math.abs(V.ex + (st.x - V.ex) * s - V.cx) > hw + m || Math.abs(V.ey + (st.y - V.ey) * s - V.cy) > hh + m) return false; }
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], l = U.t.L * 0.45, w = U.t.W * 0.45, below = !U.lay;
  for (const [u, v] of [[0, 0], [l, w], [l, -w], [-l, w], [-l, -w]]) { const x = st.x + f[0] * u + r[0] * v, y = st.y + f[1] * u + r[1] * v, [px, py] = botPj(V, x, y, z);
    if (botOnScr(V, px, py, n) && !botHid(V, px, py, below)) return true; }
  return false; }
const botWalks = (Q) => !!Q.foot && !Q.foot.roof && !(Q.foot.stair && Q.foot.z > 0.05) && !Q.foot.fall && !Q.crane   // view_actors.js: drawn for the others
  && !(Q.foot.swim && underDeck(Q.foot.x, Q.foot.y));   // (Z117 port: not swimming under a fixed deck)
function botSeesPoint(W, P, x, y, z = 0, below = false) { return botVis(botView(W, P), x, y, z, 0.1, below); }   // (the tests: a point as P's screen shows it)
