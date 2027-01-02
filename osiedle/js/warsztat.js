// @furki rank=1068 core
// @furki export=ULEPSZENIE,WARSZ,warszIn,warszBuy,warszArm,stepWarsztat,warszPub,warszApply,warszView,warszBoom,warszCode,warszNetRows
// @furki switch=WARSZ url=warsztat default=on z=Z413 d=D1329 v=v271 — WARSZ=0: the respray bay as v270 — no menu, nothing to buy, no armour, no car bomb
// @furki phase=stepWarsztat | F9 policja i broń | miasto | Z413 (zcombo, D1329): warsztat u Mietka — menu w lakierni, zakupy za punkty, pancerz, bomby w autach (P.warsz, V.bomba)
// furki — Z413 „warsztat u Mietka” (docs/plan-2212.md P4, Michał 22.12 01:17 „Przyjmuję też wszystkie twoje pomysły!”: „przemalowanie gubi pościg,
// nitro (Z362), opancerzenie, bomba w aucie”; plan-mechaniki M8 `ULEPSZENIE`; zcombo, D1329–D1333, OWN). The workshop is the respray bay that
// is already on the town boards (police.js SPRAY — world_city.js CITYSPRAY: the notch in the Zakłady hall, the map's „lakiernia”): Mietek works
// there. Stop your car inside (WARSZ.otworz steps) and his menu opens: ◀ ▶ (the weapon keys: Z / X, a pad's LB / RB, the phone's ◀ ▶) choose,
// the fire key or the horn buys (F / Ctrl, H; X or Y; STRZAŁ), driving out closes it. While it is open the fire and weapon keys only work the
// menu. Each row of ULEPSZENIE: its price (P.score — the game's cash, the points in the corner, D1330), its check (null: can buy) and its effect:
//   lakier  — the respray that loses the chase (the bay's own one, police.js: resprayPaint, callOff — no second copy of it); free, as the bay;
//   nitro   — +3 charges of the existing nitro (nitro.js AKCJA.nitro, up to its max) — Z362's „po wizycie w warsztacie”;
//   pancerz — armour plates: the car's row copied with WARSZ.masa × its mass and `pancerz` WARSZ.dmg (collide.js damage: × that, shotCar: a
//             bullet counts that much) — less damage, heavier in every push;
//   bomba   — a bomb with a fuse: armed when you get out, WARSZ.lont steps later it blows (collide.js explode, yours: the kills are yours);
//   pilot   — a bomb on a remote: armed when you get out, your horn on foot (≥ WARSZ.pilotMin b away) blows it.
// The host's; the guest is told his own menu and his car's upgrades in the frame's 'ws' (warszPub / warszApply). No draw of W.R but the
// respray's colour (W.cR, as the bay's).
const WARSZ = { on: CITYSW('warsztat', typeof FURKI_WARSZ !== 'undefined' ? FURKI_WARSZ : true), otworz: 8, masa: 1.6, dmg: 0.5, lont: 5 * 23, tyk: 23, pilotMin: 2,
  imie: 'Mietek' };   // (otworz, lont, tyk: steps; pilotMin: b)
const ULEPSZENIE = {
  lakier: { n: 'Przemalowanie', cena: 0, opis: 'nowy kolor — policja gubi trop', check: () => null, go: (W, P, V) => warszLakier(W, P, V) },
  nitro: { n: 'Nitro +3', cena: 400, opis: 'Shift w aucie — zryw z płomieniem', check: (W, P, V) => (typeof NITRO !== 'object' || !NITRO.on ? 'nitro wyłączone'
    : nitroOf(V).n >= AKCJA.nitro.max ? 'bak nitro pełny' : null), go: (W, P, V) => { const N = nitroOf(V); N.n = Math.min(AKCJA.nitro.max, N.n + AKCJA.nitro.ladunki);
    return `nitro: ${N.n} ładunków — Shift odpala`; } },
  pancerz: { n: 'Opancerzenie', cena: 1200, opis: 'połowa obrażeń, cięższe auto', check: (W, P, V) => (V.t.pancerz ? 'już opancerzone' : null),
    go: (W, P, V) => { V.t = Object.assign({}, V.t, { m: V.t.m * WARSZ.masa, pancerz: WARSZ.dmg, base: V.t.base || V.t }); return 'blachy przyspawane — auto ciężkie jak czołg'; } },
  bomba: { n: 'Bomba z zapalnikiem', cena: 800, opis: `wysiądź — ${Math.round(WARSZ.lont / 23)} s i bum`, check: (W, P, V) => (V.bomba ? 'w aucie już jest bomba' : null),
    go: (W, P, V) => { V.bomba = { typ: 'czas', st: 'czeka', by: P.id, c1: 0 }; return `bomba pod siedzeniem — wysiądź i uciekaj, ${Math.round(WARSZ.lont / 23)} s`; } },
  pilot: { n: 'Bomba na pilota', cena: 1000, opis: 'wysiądź, odejdź, KLAKSON — bum', check: (W, P, V) => (V.bomba ? 'w aucie już jest bomba' : null),
    go: (W, P, V) => { V.bomba = { typ: 'pilot', st: 'czeka', by: P.id, c1: 0 }; return 'bomba na pilota — wysiądź, odejdź i wciśnij KLAKSON'; } } };
const WARSZIDS = ['lakier', 'nitro', 'pancerz', 'bomba', 'pilot'];   // the menu's order (a row added at the end)
function warszIn(W, P) {   // P's car standing in the bay (the respray's own rectangle) — or null
  if (!WARSZ.on || !MAPCAP.city || typeof CITYSPRAY === 'undefined' || !CITYSPRAY || !P || P.foot || P.dead > 0 || P.busted > 0 || !P.car) return null;
  const V = P.car, s = V.st; if (V.t.boat || V.state === 'wreck' || !W.veh.includes(V)) return null;
  return s.x > SPRAY.x0 && s.x < SPRAY.x1 && s.y > SPRAY.y0 && s.y < SPRAY.y1 ? V : null; }
function warszLakier(W, P, V) {   // the bay's respray (police.js, the 25-step one) bought from the menu: a new colour; wanted — the chase lost
  V.paint = resprayPaint(V, W.cR()); W.sfx.push({ type: 'pickup' });
  if ((P.wanted || 0) > 0) { P.wanted = 0; P.roadblock = false; callOff(W, posOf(W, P), P); return 'nowy lakier — policja przestała Cię szukać'; }
  return 'nowy lakier — jak nowe'; }
function warszBuy(W, P, id) {   // buy row id for P's car in the bay → the line said (bought) or why not (null: not in the bay)
  const V = warszIn(W, P), U = ULEPSZENIE[id]; if (!V || !U) return null; const cash = P.score || 0;
  const no = U.check(W, P, V) || (cash < U.cena ? `za mało kasy (${cash} z ${U.cena} pkt)` : null);
  if (no) { event(W, 'door', `${WARSZ.imie}: ${no}`, P.id); return no; }
  P.score = cash - U.cena; const say = U.go(W, P, V); if (U.cena > 0) W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id });
  event(W, 'door', `${WARSZ.imie}: ${say}${U.cena ? ` (−${U.cena} pkt)` : ''}`, P.id); return say; }
const warszEdge = (S, k, v) => { const on = !!v, e = on && !S[k]; S[k] = on; return e; };   // (a press: held keys solo, a step's presses in a room — both 0/1)
function stepWarsztat(W, cs) {   // sim.js tick, after the vehicles moved and before the weapons: the menus, the purchases, the bombs
  if (!WARSZ.on || !MAPCAP.city) return;
  for (let j$0 = 0, A$0 = W.players; j$0 < A$0.length; j$0++) { const P = A$0[j$0]; if (P.bot) continue; const c = cs[P.id] || {}, S = P.wsKey || (P.wsKey = {});
    const V = warszIn(W, P), still = V && Math.abs(V.st.v) < 0.02;
    if (!V) { if (P.warsz) P.warsz = null; P.wsStill = 0; }
    else { P.wsStill = still ? (P.wsStill | 0) + 1 : P.warsz ? P.wsStill : 0;
      if (!P.warsz && P.wsStill >= WARSZ.otworz) { P.warsz = { sel: 0, c0: W.cycle }; event(W, 'door', `${WARSZ.imie}: „Co robimy, szefie?” — ◀ ▶ wybór, strzał albo klakson kupuje`, P.id); } }
    const M = P.warsz, nx = warszEdge(S, 'n', c.next), pv = warszEdge(S, 'p', c.prev), buy = warszEdge(S, 'f', c.fire) | warszEdge(S, 'h', c.horn);
    if (M) { if (nx) M.sel = (M.sel + 1) % WARSZIDS.length; if (pv) M.sel = (M.sel + WARSZIDS.length - 1) % WARSZIDS.length;
      if (buy) warszBuy(W, P, WARSZIDS[M.sel]); cs[P.id] = { ...c, fire: 0, next: 0, prev: 0 }; }   // (the menu has the keys: no shot, no weapon switch)
    else if (P.foot && !P.dead && warszEdge(S, 'hp', c.horn)) warszPilot(W, P); else if (!P.foot) S.hp = !!c.horn; }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.bomba) warszArm(W, V); } }
function warszArm(W, V) {   // a car's bomb: armed once its buyer is out of it; the fuse ticks; a wreck takes it
  const B = V.bomba; if (V.state === 'wreck' || !W.veh.includes(V)) { V.bomba = null; return; } const P = playerById(W, B.by);
  if (B.st === 'czeka') { if (P && (P.foot || P.car !== V)) { B.st = 'uzbr'; B.c1 = B.typ === 'czas' ? W.cycle + WARSZ.lont : 0;
    event(W, 'door', B.typ === 'czas' ? `${WARSZ.imie}: bomba uzbrojona — ${Math.round(WARSZ.lont / 23)} s, uciekaj!` : `${WARSZ.imie}: bomba uzbrojona — odejdź i KLAKSON`, P.id); }
    return; }
  if (B.typ === 'czas') { const left = B.c1 - W.cycle; if (left > 0 && left % WARSZ.tyk === 0) W.sfx.push({ type: 'ding', x: V.st.x, y: V.st.y });
    if (left <= 0) warszBoom(W, V); } }
function warszPilot(W, P) {   // P's horn on foot: his remote bombs armed and far enough from him blow
  const me = posOf(W, P); let n = 0;
  for (const V of W.veh.slice()) { const B = V.bomba; if (!B || B.typ !== 'pilot' || B.st !== 'uzbr' || B.by !== P.id) continue;
    if (Math.hypot(V.st.x - me.x, V.st.y - me.y) < WARSZ.pilotMin) { event(W, 'door', `${WARSZ.imie}: za blisko — odejdź od auta, zanim naciśniesz`, P.id); continue; }
    warszBoom(W, V); n++; }
  return n; }
function warszBoom(W, V) {   // the bomb goes off: the car blows up as by a crash, yours — the kills and the frags of it are its buyer's
  const B = V.bomba; if (!B) return; V.bomba = null; const P = playerById(W, B.by); W.flashes.push({ x: V.st.x, y: V.st.y, r: 4.5, a: 1.4, t: 18 });
  explode(W, V, 'bomba', P && W.players.includes(P) ? P : null); W.shake = Math.max(W.shake || 0, 16); wstrzas(W, 16, V.st); }
function warszPub(W, id) {   // the frame's 'ws' for player id: [his menu's row (−1: shut), his car armoured, its bomb ('' none, 'czas'/'pilot'), armed, the fuse's end]
  const P = W.players ? playerById(W, id) : null; if (!P) return null; const V = P.car && W.veh.includes(P.car) ? P.car : null, B = V && V.bomba;
  const o = [P.warsz ? P.warsz.sel : -1, V && V.t.pancerz ? 1 : 0, B ? B.typ : '', B && B.st === 'uzbr' ? 1 : 0, B ? B.c1 : 0];
  return o[0] < 0 && !o[1] && !o[2] ? null : o; }
function warszApply(W, d) { W.wsNet = Array.isArray(d) && d.length >= 5 ? { sel: d[0] | 0, pancerz: !!d[1], bomba: d[2] ? String(d[2]) : '', uzbr: !!d[3], c1: d[4] | 0 } : null; }
function warszView(W, P) {   // what the view shows of P's workshop: { sel (−1: shut), pancerz, bomba, uzbr, c1 } — the host's own, the guest's from the frame
  if (!WARSZ.on || !P) return null; if (W.wsNet !== undefined) return W.wsNet;   // (only a guest's world is told it)
  const V = P.car && !P.foot ? P.car : null, B = V && V.bomba;
  return { sel: P.warsz ? P.warsz.sel : -1, pancerz: !!(V && V.t.pancerz), bomba: B ? B.typ : '', uzbr: !!(B && B.st === 'uzbr'), c1: B ? B.c1 : 0 }; }
NETF.add({ key: 'ws', of: (W, id) => (WARSZ.on ? warszPub(W, id) : null), send: (out) => out || [], apply: warszApply });
// v273b (D1631, OWN): 'wv' — every car in his view with armour or an armed bomb, not only his own ('ws'): [net id, code (1 armour, 2 an armed bomb,
// 4 on a remote), and for an armed fuse its buyer's id and the fuse's end — his countdown after he got out]; a car that lost both told once: [n, 0]
const warszCode = (V) => (V.t && V.t.pancerz ? 1 : 0) | (V.bomba && V.bomba.st === 'uzbr' ? 2 | (V.bomba.typ === 'pilot' ? 4 : 0) : 0);
const WARSZN = new WeakSet();   // (the cars ever told: a bomb gone off, an armour lost — one row of 0)
const warszNetList = (W) => { const v = []; for (const V of W.veh || []) { if (!V.st) continue; const k = warszCode(V); if (k) WARSZN.add(V);   // v283perfA: the
  else if (!WARSZN.has(V)) continue; v.push([V, k]); } return v; };   // cars to tell, once a step for all guests (NETF.memo) — each frame looks at those only
function warszNetRows(W, id, c) { const out = []; if (!WARSZ.on) return out;
  for (const [V, k] of NETF.memo(W, 'wv', (W.veh || []).length, () => warszNetList(W))) { if (!c.near(V.st.x, V.st.y)) continue;
    const n = c.nid(V); if (n == null) continue; const t = (k & 6) === 2 ? [V.bomba.by, V.bomba.c1 | 0] : []; out.push([n, `${k}|${t.join(',')}`, [n, k, ...t]]); }
  return out; }
NETF.add({ key: 'wv', rows: warszNetRows, quiet: (k, sig) => sig === '0|',
  apply: (W, d) => { const by = W.byNid || new Map(); for (const r of Array.isArray(d) ? d : []) { const V = by.get(r[0]); if (!V || !V.st) continue; const k = r[1] | 0;
    V.netWs = k ? { pancerz: !!(k & 1), bomba: k & 2 ? { typ: k & 4 ? 'pilot' : 'czas', st: 'uzbr', by: r[2] ?? null, c1: r[3] | 0 } : null } : null; } } });
