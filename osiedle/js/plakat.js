// @furki rank=1062 core
// @furki export=PLAKAT,plakSloty,plakSlot,stepPlakat,plakNaklej,plakApply,plakOf,plakNowe
// @furki switch=PLAKAT url=plakat default=on z=Z418 d=D741 v=v268 — PLAKAT=0: no poster with your face after a big rampage (the chronicle and the radio
// @furki switch=PLAKAT — say nothing of one; a world that never had one has no W.plakaty: the traces as without it)
// @furki phase=stepPlakat | F8 policja | miasto | P9 (zsz1, D741): po rzezi albo pięciu gwiazdkach plakaty z twarzą sprawcy na murach i kioskach (W.plakaty)
// furki — P9 „Miasto pamięta: … plakat z Twoją twarzą po dużej rozróbie” (docs/plan-2212.md, Michał 22.12 01:17 „Przyjmuję też wszystkie twoje
// pomysły!”; plan-mechaniki §6 „dynamiczny obraz z wyglądu gracza”; zsz1, D741, OWN). Not a game for small children (Michał 19.12): the poster says
// POSZUKIWANY over your face, the count of the dead under it.
// When: a player kills PLAKAT.n people (his kill counter, P.kills) within PLAKAT.okno, or his wanted level reaches PLAKAT.gwiazdki — at most once
// per PLAKAT.odstep for him. Where: up to PLAKAT.ile of the board's poster slots within PLAKAT.r of where it happened, PLAKAT.odl apart — the
// slots are read once per board (plakSloty): the street side of the buildings' walls at eye height, every PLAKAT.co b, never over a door's awning,
// a café, a fire escape or another decoration (decor.js — its taken stretches), and the kiosks' sides that face a street. The choice is a hash
// (RND.PLAKAT of the seed, the poster batch, the slot), never a draw. What: W.plakaty — { n, L: [{ k: the batch, s: the slot, kto, nick, col: his
// figure's colour, ile: his dead, lg: a reward (list_gonczy.js, P3) or 0, c }] }, at most PLAKAT.max kept (the oldest peeled off first). The chronicle
// (M9: kronMiastoPamieta, list_gonczy.js) writes its event 'plakat' (cause: his massacre, his chase), the radio tells the chain, the uncle texts him.
// Drawn: view_plakat.js (your figure's colours on paper, on the wall, upright); a guest's copy gets W.plakaty in the frame (NETF 'pk').
const PLAKAT = { on: CITYSW('plakat', typeof FURKI_PLAKAT !== 'undefined' ? FURKI_PLAKAT : true), n: 5, okno: 20 * 23, gwiazdki: 5, odstep: 120 * 23, ile: 6, r: 24, odl: 3,
  co: 2.6, z: 0.3, wys: 0.46, szer: 0.34, max: 40, kiosk: 0.12 };   // (okno, odstep: steps; r, odl, co, z, wys, szer: b)
Object.assign(RND, { PLAKAT: 110 });   // (rnd.js: each purpose its own stream)
let PLAKSLOTY = null;
function plakSloty() {   // the board's poster slots (once): [{ i, F, fi, e, u, x, y, z, kiosk }] — the same on every machine
  if (PLAKSLOTY) return PLAKSLOTY; const out = (PLAKSLOTY = []); if (!MAPCAP.city || typeof decWall !== 'function') return out;
  if (typeof decorItems === 'function') decorItems();   // (its taken stretches first: a poster never over a neon or an AC unit)
  const h = PLAKAT.wys, w = PLAKAT.szer;
  FIXED.forEach((F, fi) => { const kiosk = F.kind === 'kiosk'; if (!kiosk && (F.kind !== 'building' || F.house || F.silo || F.base || F.air || !(F.h > 0))) return;
    for (let e = 0; e < 4; e++) { const [a0, a1] = decWall(F, e), L = a1 - a0, n = kiosk ? 1 : Math.floor((L - 0.6) / PLAKAT.co);
      for (let j = 0; j < n; j++) { const u = kiosk ? (a0 + a1) / 2 : a0 + 0.3 + PLAKAT.co * (j + 0.5), z = kiosk ? PLAKAT.kiosk : PLAKAT.z;
        if (u - w / 2 < a0 + 0.1 || u + w / 2 > a1 - 0.1) continue; const [x, y] = decPt(F, e, u, 0.06);
        if (!decStreet(F, e, u) || inWater(x, y) || decSolid(F, x, y, 0.02)) continue;
        if (!kiosk && (decTaken(fi, e, u - w / 2, u + w / 2, z, z + h) || decKeepOff(F, fi, e, u - w / 2, u + w / 2, z))) continue;
        out.push({ i: out.length, F, fi, e, u, x, y, z, kiosk }); } } });
  return out; }
const plakSlot = (i) => plakSloty()[i] || null;
const plakOf = (W) => (W && W.plakaty ? W.plakaty.L : []);
function plakNaklej(W, P, at, lg = 0) {   // a batch of posters with P's face round `at` → how many (0: no slot there); lg — a reward on them (P3)
  if (!PLAKAT.on || !MAPCAP.city || !P) return 0; const S = W.plakaty || (W.plakaty = { n: 0, L: [], ost: {} }), k = ++S.n, L = plakSloty();
  const near = L.filter((q) => Math.hypot(q.x - at.x, q.y - at.y) < PLAKAT.r).map((q) => [h32(RND.PLAKAT, W.seed | 0, k, q.i), q]).sort((a, b) => a[0] - b[0] || a[1].i - b[1].i);
  const pick = []; for (const [, q] of near) { if (pick.length >= PLAKAT.ile) break; if (pick.every((o) => Math.hypot(o.x - q.x, o.y - q.y) >= PLAKAT.odl)) pick.push(q); }
  if (!pick.length) return 0; const nick = typeof mgNick === 'function' ? mgNick(W, P.id) : 'gracz ' + P.id;
  for (const q of pick) { S.L = S.L.filter((o) => o.s !== q.i); S.L.push({ k, s: q.i, kto: P.id, nick, col: P.col || '#ffb070', ile: P.kills | 0, lg: lg | 0, c: W.cycle }); }
  while (S.L.length > PLAKAT.max) S.L.shift(); S.ost[P.id] = W.cycle; S.at = { k, x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10, kto: P.id, lg: lg | 0 };
  event(W, 'door', lg ? `LIST GOŃCZY: twoja twarz na murach w okolicy, nagroda ${lg} zł` : 'Na murach w okolicy wiszą plakaty z twoją twarzą — POSZUKIWANY', P.id);
  return pick.length; }
const plakNowe = (W) => (W && W.plakaty && W.plakaty.at) || null;   // the last batch: { k, x, y, kto, lg } (the chronicle's observer reads it)
function stepPlakat(W) {   // sim.js tick, after the police: a player's massacre or five stars — his posters round him
  if (!PLAKAT.on || !MAPCAP.city) return; const c = W.cycle;
  for (const P of W.players) { if (P.bot || P.dead > 0) continue; const k = P.kills | 0; let r = W.plakH ? W.plakH[P.id] : null;
    if (!r && k > 0) r = (W.plakH || (W.plakH = {}))[P.id] = { k: 0, t: [] };   // (from his first kill: W.plakH — a world with none never has it)
    if (r) { for (let j = r.k; j < k; j++) r.t.push(c); r.k = k; while (r.t.length && r.t[0] <= c - PLAKAT.okno) r.t.shift(); }
    const rzez = !!r && r.t.length >= PLAKAT.n, gw = (P.wanted | 0) >= PLAKAT.gwiazdki; if (!rzez && !gw) continue;
    const ost = W.plakaty && W.plakaty.ost[P.id]; if (ost != null && c - ost < PLAKAT.odstep) continue;
    if (!plakNaklej(W, P, posOf(W, P), 0)) W.plakaty.ost[P.id] = c;   // (no slot near: tried again after the pause — never every step)
    if (r) r.t.length = 0; } }
function plakApply(W, d) { if (!Array.isArray(d)) return; W.plakaty = { n: d[0] | 0, L: (d[1] || []).map((o) => ({ k: o[0], s: o[1], kto: o[2], nick: o[3], col: o[4], ile: o[5], lg: o[6] })),
  ost: {}, at: null }; }
onPlayerGone((W, id) => { if (W.plakH) delete W.plakH[id]; if (W.plakaty) delete W.plakaty.ost[id]; });   // (Z231: a departed page's id is nobody's key — z231_soak)
NETF.add({ key: 'pk', of: (W) => (W.plakaty && W.plakaty.L.length ? [W.plakaty.n, W.plakaty.L.map((o) => [o.k, o.s, o.kto, o.nick, o.col, o.ile, o.lg])] : null),
  sig: (out) => (out ? out[0] + ':' + out[1].length + ':' + out[1].map((o) => o[1]).join(',') : ''), send: (out) => out || [0, []], apply: plakApply });
