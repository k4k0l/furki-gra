// @furki rank=1063 core
// @furki export=LG,stepLg,lgStart,lgStop,lgSeen,lgPub,lgApply,lgNagroda,lgLowcy,lgFrag,lgAuto,lgLider
// @furki switch=LISTG url=listg default=on z=Z412 d=D743 v=v268 — LISTG=0: no wanted list — the police never post a bounty, no card „List gończy”,
// @furki switch=LISTG — no bounty hunters; a world that never had one has no W.lg (the traces as without it)
// @furki phase=stepLg | F0 taśma i wejście | miasto | P3 (zsz1, D743): list gończy — nagroda za gracza, łowcy nagród (boty) w autach, wypłata zabójcy, premia za przetrwanie (W.lg)
// furki — P3 „List gończy na lidera” (docs/plan-2212.md, Michał 22.12 01:17 „Przyjmuję też wszystkie twoje pomysły!”: „wujek wyznacza nagrodę
// za lidera, reszta poluje, lider dostaje premię za przetrwanie — napięcie w grze sieciowej”; plan-mechaniki M6: „reguła meczu plus karta w
// KARTY.talia”; zsz1, D743, OWN). One list at a time, on one player:
//   — who posts it: the uncle (the game master's automat, lgAuto from mg_auto.js — his words: „wujek wyznacza nagrodę za lidera”): in a game of
//     two or more, the leader by frags (≥ LG.auto.frag, LG.auto.przewaga ahead of the next, a human), LG.auto.po after the start and LG.odstep
//     after the last list, as the tape's op `lg.start` by 'auto'; the police, when a player's wanted level stays ≥ LG.lvl for LG.trzyma (solo too
//     — „police post your face and a bounty”); a card of the game master's economy (KARTY.talia.list_gonczy, at a rival — by default the
//     leader); the same op `lg.start` by the host or a model (console, tests);
//   — what it does: posters with his face and the reward (plakat.js, P9) round him, the chronicle and the radio tell it (M9: 'list_gonczy'),
//     LG.lowcy bounty hunters — bots of the bots' stack (bot_seat.js) in their dark cars, seated out of every frame LG.r b away: driving they
//     ram his car, near him on foot they get out and fight him with their pistols (bot_percept.js: their only foe is he; bot_tryb.js drives
//     them by lgSeen, the way along the streets as the modes' bots, tryb.js trybRoute); in the network game every other player hunts him too;
//   — the end: he is killed — the one who killed him takes the reward (a player: his score; a hunter: the hunters take it): the frag on him
//     (weapons.js frag → lgFrag: W.lg.zab), else the driver of the car that ran him over; nobody's death (drowned, the police) — nobody's; busted — the
//     police keep it; he lasts LG.czas — he takes half of it as a premium; he leaves the game — off. Then the hunters drive away and go
//     (out of every human's sight, LG.odjazd steps at most).
// State W.lg (plain JSON), its network copy the frame's 'lg' (pub: who, how much, till when, the hunters). Draws: none (h32 RND.LG).
const LG = { on: CITYSW('listg', typeof FURKI_LISTG !== 'undefined' ? FURKI_LISTG : true), lvl: 4, trzyma: 8 * 23, czas: 180 * 23, odstep: 240 * 23, lowcy: 2, bot0: 41,
  r: [20, 34], blisko: 6, piesz: 14, odjazd: 30 * 23, daleko: 22, nag: { min: 1000, max: 5000, gw: 600, ofiara: 100 }, uid: 3.8e6, lvlBot: 3,
  imiona: ['Łowca Zenon', 'Łowca Bożena'], kolor: '#1d1d22', auto: { po: 120 * 23, frag: 3, przewaga: 2 } };   // (trzyma, czas, odstep, odjazd, auto.po: steps;
// r, blisko, piesz, daleko: b; nag: zł; auto.frag, auto.przewaga: frags)
Object.assign(RND, { LG: 111 });   // (rnd.js: each purpose its own stream)
const lgLive = (W) => (W.lg && W.lg.st === 'on' ? W.lg : null);
const LGTU = () => !!(MAPCAP.city && MAPCAP.townTraffic && MAPCAP.jobs);   // (a town of shop fronts and traffic: its streets, its walls for the posters)
const lgLowcy = (W) => (W.lg ? W.lg.low : []);
function lgNagroda(W, P) {   // the reward on P: by his wanted level and his dead, in hundreds
  const N = LG.nag, k = P.kills | 0, w = P.wanted | 0; return Math.max(N.min, Math.min(N.max, Math.round((N.min + Math.max(0, w - 3) * N.gw + k * N.ofiara) / 100) * 100)); }
function lgStart(W, id, by, from) {   // a list on player id (by: 'policja', 'wujek', 'karta', 'mg'; from: the card's player) → null or why (refused: nothing made)
  if (!LG.on) return 'list gończy wyłączony'; if (!LGTU()) return 'brak miasta na tej planszy'; const P = playerById(W, id);
  if (!P || P.bot) return 'nie ma takiego gracza'; if (lgLive(W)) return 'już trwa list gończy';
  if (W.tryb && W.tryb.st === 'on') return 'trwa tryb'; if (P.dead > 0 || P.busted > 0) return 'gracz nie żyje albo siedzi';
  const n = (W.lg ? W.lg.n : W.lgN || 0) + 1; const nag = lgNagroda(W, P), q = posOf(W, P);
  W.lg = { n, st: 'on', kto: P.id, nick: typeof mgNick === 'function' ? mgNick(W, P.id) : 'gracz ' + P.id, nag, by, from: from ?? null, c0: W.cycle, c1: W.cycle + LG.czas,
    low: [], why: null, kto2: null, x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10, cE: null, tr: {} };
  W.lgN = n; if (typeof plakNaklej === 'function') plakNaklej(W, P, q, nag);
  for (let k = 0; k < LG.lowcy; k++) lgLowca(W, P, k);
  event(W, 'door', `${by === 'wujek' ? 'WUJEK WYZNACZA NAGRODĘ ZA LIDERA' : 'LIST GOŃCZY'}: ${W.lg.nick} — nagroda ${nag} zł${W.players.filter((Q) => !Q.bot).length > 1 ? ' — dorwij go!' : ''}`);
  event(W, 'door', `Na Twoją głowę wyznaczono ${nag} zł — łowcy nagród już jadą. Przetrwaj ${Math.round(LG.czas / 23 / 60)} min.`, P.id); W.sfx.push({ type: 'siren', to: P.id });
  return null; }
function lgSpot(W, P, k) {   // a junction LG.r b from P, out of every frame, its street pointing at him
  const q = posOf(W, P), L = [...CITYNET.nodes.values()].filter((N) => { const d = Math.hypot(N.x - q.x, N.y - q.y); return !N.dead && d >= LG.r[0] && d <= LG.r[1]
    && !inWater(N.x, N.y) && NEAR.out(W, N.x, N.y, 2) && !W.veh.some((V) => Math.abs(V.st.x - N.x) < 1.2 && Math.abs(V.st.y - N.y) < 1.2); });
  if (!L.length) return null; const key = (N) => h32(RND.LG, W.seed | 0, W.lg.n, k, Math.round(N.x * 10) * 100003 + Math.round(N.y * 10)); L.sort((a, b) => key(a) - key(b) || a.x - b.x || a.y - b.y);
  const N = L[0]; return [N.x, N.y, Math.atan2(q.x - N.x, q.y - N.y) / D2R]; }
function lgLowca(W, P, k) {   // bounty hunter k: a bot in a dark car of its own, out of every frame
  const s = lgSpot(W, P, k); if (!s) return; const id = LG.bot0 + k; if (W.players.some((Q) => Q.id === id)) return; const [x, y, h] = s;
  const b = botSeat(W, id, x, y, h, LG.lvlBot, BOT_CHARS[(k + 4) % BOT_CHARS.length].name), Q = playerById(W, id); b.lg = W.lg.n;
  if (P.car && !P.foot) b.K.car[P.id] = { c: W.cycle };   // (told which car is his: bot_percept.js follows a foe in a car it saw him take)
  Q.name = LG.imiona[k % LG.imiona.length] + ' [BOT]'; Q.col = LG.kolor; Q.lgLowca = P.id; Q.inv = { pistol: 80, mg: 0, rocket: 0, flame: 0 }; Q.weapon = 'pistol'; Q.wanted = 0;
  const V = { id: 'B', t: VT.B, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', uid: LG.uid + W.lg.n * 8 + k, lg: W.lg.n, paint: LG.kolor };
  W.veh.push(V); Q.foot = null; Q.car = V; W.lg.low.push(id); }
function lgEnd(W, why, kto2) {   // the end: who takes the reward — a player's score, the hunters', his premium; then the hunters drive away
  const L = W.lg; if (!L || L.st !== 'on') return; L.st = 'koniec'; L.why = why; L.kto2 = kto2 ?? null; L.cE = W.cycle; const P = playerById(W, L.kto), K = kto2 != null ? playerById(W, kto2) : null;
  if (why === 'zabity' && K && !K.bot) { K.score = (K.score | 0) + L.nag; event(W, 'door', `NAGRODA: ${L.nag} zł za ${L.nick} — dla ${typeof mgNick === 'function' ? mgNick(W, K.id) : K.id}`); }
  else if (why === 'zabity' && K) event(W, 'door', `Łowcy nagród dopadli: ${L.nick} — ${L.nag} zł dla nich`);
  else if (why === 'zatrzymany') event(W, 'door', `Policja zgarnęła ${L.nick} — nagroda przepada`);
  else if (why === 'zabity') event(W, 'door', `${L.nick} nie żyje — nagrody nikt nie odebrał`);
  else if (why === 'przetrwal' && P) { const p = Math.round(L.nag / 200) * 100; P.score = (P.score | 0) + p; event(W, 'door', `Przetrwałeś list gończy — premia ${p} zł`, P.id);
    event(W, 'door', `${L.nick} przetrwał list gończy — premia ${p} zł`); }
  else event(W, 'door', 'List gończy odwołany'); }
function lgStop(W) { if (!lgLive(W)) return 'nie trwa'; lgEnd(W, 'odwolany', null); return null; }
function stepLg(W) {   // sim.js tick, first (after the tape, before the keys: a hunter seated now has his keys this step): the police's list (wanted
  // ≥ LG.lvl held), the end, the hunters' doors, their leaving
  if (!LG.on || !LGTU()) return; const c = W.cycle, L = W.lg;
  if (!lgLive(W)) for (const P of W.players) { if (P.bot) continue; const T = W.lgT || null;
    if ((P.wanted | 0) < LG.lvl) { if (T && T[P.id]) delete T[P.id]; continue; } const R = W.lgT || (W.lgT = {}); R[P.id] = (R[P.id] || 0) + 1;
    if (R[P.id] >= LG.trzyma && !(L && L.cE != null && c - L.cE < LG.odstep)) { R[P.id] = 0; lgStart(W, P.id, 'policja'); break; } }
  const G = lgLive(W);
  if (G) { const P = playerById(W, G.kto);
    if (!P || !W.players.includes(P)) lgEnd(W, 'wyszedl', null);
    else if (P.dead > 0) { const K = G.zab != null ? playerById(W, G.zab) : lgPrzejechal(W, P); lgEnd(W, 'zabity', K ? K.id : null); }   // (the frag on him, else the
    // driver who ran him over — before: the first player with any new frag, on whoever it was)
    else if (P.busted > 0) lgEnd(W, 'zatrzymany', null);
    else if (c >= G.c1) lgEnd(W, 'przetrwal', P.id); }
  if (W.lg) lgHunters(W); }
function lgFrag(W, P, Q) { const L = lgLive(W); if (L && P && Q && Q.id === L.kto && P.id !== Q.id) L.zab = P.id; }   // weapons.js frag: P killed Q — his mark?
function lgPrzejechal(W, P) {   // the player whose car ran P over this moment (his death „przejechał Cię …” — collide.js), the nearest such; null: none
  if (!/^przejechał Cię (auto|autobus)/.test(P.deathCause || '')) return null; const t = posOf(W, P); let best = null, bd = 1.2;
  for (const Q of W.players) { const V = Q !== P && Q.car && !Q.foot && !Q.dead ? Q.car : null; if (!V) continue;
    const d = Math.hypot(V.st.x - t.x, V.st.y - t.y) - V.t.L / 2; if (d < bd) { bd = d; best = Q; } }
  return best; }
function lgLider(W) {   // the leader the uncle puts a price on: the most frags (≥ LG.auto.frag), LG.auto.przewaga ahead of the next, a human; null: none
  const L = W.players.filter((Q) => Q.lgLowca == null).sort((a, b) => (b.frags | 0) - (a.frags | 0) || a.id - b.id); if (L.length < 2) return null;
  const A = L[0]; return !A.bot && (A.frags | 0) >= LG.auto.frag && (A.frags | 0) - (L[1].frags | 0) >= LG.auto.przewaga && !(A.dead > 0) && !(A.busted > 0) ? A : null; }
function lgAuto(W, A, play) {   // mg_auto.js mgAutoStep (the host, between steps): the uncle puts the bounty on the leader — the tape's lg.start by 'auto'
  if (!LG.on || !LGTU() || lgLive(W) || W.cycle - A.c0 < LG.auto.po || (W.lg && W.lg.cE != null && W.cycle - W.lg.cE < LG.odstep)) return;
  if (W.tryb && W.tryb.st === 'on') return; const P = lgLider(W); if (P) play('lg.start', { dla: P.id }); }
function lgHunters(W) {   // the hunters: out of the car by him on foot; dead — gone; the list over — away, and gone out of every human's sight
  const L = W.lg, on = L.st === 'on', P = on ? playerById(W, L.kto) : null, go = [];
  for (const id of L.low) { const Q = playerById(W, id); if (!Q) { go.push(id); continue; } const me = posOf(W, Q);
    if (Q.dead > 0) { if (Q.dead < 20) go.push(id); continue; }   // (dead: he lies a moment, then gone — a hunter never respawns)
    if (on && P && P.car && !P.foot) { const b = (W.bots || []).find((o) => o.id === id); if (b && b.K) b.K.car[P.id] = { c: W.cycle }; }   // (his car told by radio:
    // bot_percept.js keeps a foe in a car only while it saw him get in)
    if (on && P && Q.car && !Q.foot && !Q.entering) { const t = posOf(W, P), d = Math.hypot(t.x - me.x, t.y - me.y), stoi = Q.car.st.v < 0.03 && (P.foot || P.car.st.v < 0.03);
      Q.lgStoj = stoi && d < 3 ? (Q.lgStoj | 0) + 1 : 0;   // (by his stopped car 2 s: out, with the pistol at the car — collide.js shotCar)
      if ((P.foot && d < LG.blisko && Q.car.st.v < 0.05) || Q.lgStoj > 46) { Q.lgStoj = 0; door(W, Q); } }
    if (!on) { const far = W.players.filter((H) => !H.bot).every((H) => { const h = posOf(W, H); return Math.hypot(h.x - me.x, h.y - me.y) > LG.daleko; });
      if (far || W.cycle - L.cE > LG.odjazd) go.push(id); } }
  for (const id of go) { const Q = playerById(W, id), V = Q && Q.car && Q.car.lg === L.n ? Q.car : null; if (Q) removePlayer(W, id);
    if (W.bots) { W.bots = W.bots.filter((b) => b.id !== id); if (!W.bots.length) delete W.bots; } if (V && !W.players.some((H) => H.car === V)) vehRemove(W, V, 'home');
    L.low = L.low.filter((q) => q !== id); }
  if (!on && !L.low.length) L.done = true; }
function lgSeen(W, P) {   // bot_percept.js: what a bounty hunter is told (as a mode's bot: cel, trasa, stoj) — null: his own brain (on foot by him: the fight)
  const L = W.lg; if (!L || P.lgLowca == null || !L.low.includes(P.id)) return null; const me = posOf(W, P), o = { cel: null, od: null, trasa: null, stoj: false };
  const S = L.tr, route = (x, y) => { const r = S[P.id]; if (r && W.cycle - r[0] < 46 && Math.hypot(r[1] - x, r[2] - y) < 2) return r[3];
    const R = trybRoute(me.x, me.y, x, y); S[P.id] = [W.cycle, x, y, R]; return R; };
  if (L.st !== 'on') { const T = playerById(W, L.kto), t = T ? posOf(W, T) : me, d = Math.hypot(me.x - t.x, me.y - t.y) || 1;   // (away from him)
    o.cel = [me.x + (me.x - t.x) / d * 30, me.y + (me.y - t.y) / d * 30]; if (P.car && !P.foot) o.trasa = route(o.cel[0], o.cel[1]); return o; }
  const T = playerById(W, L.kto); if (!T) return o; const t = posOf(W, T), d = Math.hypot(t.x - me.x, t.y - me.y);
  if (P.foot) return d > LG.piesz ? { ...o, cel: [t.x, t.y] } : null;
  const ahead = T.car && !T.foot ? 1.5 : 0, h = T.car && !T.foot ? T.car.st.heading * D2R : 0;   // (at his car: a point past him — a ram, not a stop)
  o.cel = [t.x + Math.sin(h) * ahead, t.y + Math.cos(h) * ahead]; if (d > 8) o.trasa = route(t.x, t.y); return o; }
function lgPub(W) { const L = W.lg; if (!L || L.done) return null;
  return [L.n, L.st === 'on' ? 0 : 1, L.kto, L.nick, L.nag, L.c1, L.why || '', L.kto2 ?? -1, L.low.slice(), L.c0]; }
function lgApply(W, d) { if (!Array.isArray(d) || !d[0]) { if (W.lg && W.lg.guest) W.lg = null; return; }
  W.lg = { guest: true, n: d[0], st: d[1] ? 'koniec' : 'on', kto: d[2], nick: d[3], nag: d[4], c1: d[5], why: d[6] || null, kto2: d[7] < 0 ? null : d[7], low: d[8] || [], c0: d[9] }; }
NETF.add({ key: 'lg', of: (W) => lgPub(W), sig: (out) => (out ? JSON.stringify(out) : ''), send: (out) => out || [0], apply: lgApply });
onPlayerGone((W, id) => { if (W.lgT) delete W.lgT[id]; if (W.lg && W.lg.tr) delete W.lg.tr[id]; if (W.lg && W.lg.zab === id) W.lg.zab = null; });   // (Z231: no departed id kept)
Object.assign(OPS, {
  'lg.start': { args: { dla: ['player', false] }, role: TRYB.who, cost: 0, cool: 23, show: (W, a) => `list gończy: ${typeof mgNick === 'function' ? mgNick(W, a.dla) : a.dla}`,
    check: (W, a) => (LG.on ? (lgLive(W) ? 'już trwa list gończy' : !LGTU() ? 'brak miasta na tej planszy' : null) : 'list gończy wyłączony'),
    run: (W, a, m) => lgStart(W, a.dla, m && m.by === 'auto' ? 'wujek' : 'mg') },   // (by: 'wujek' — the uncle's own, on the leader; 'mg' — the host's, a model's)
  'lg.stop': { args: {}, role: TRYB.who, cost: 0, cool: 0, show: () => 'list gończy odwołany', check: (W) => (lgLive(W) ? null : 'nie trwa'), run: (W) => lgStop(W) } });
if (typeof KARTY === 'object' && KARTY && KARTY.talia) {   // the game master's economy (MG7, karty.js): a card at a rival — the leader by default
  KARTY.talia.list_gonczy = { n: 'List gończy na lidera', r: 'M', z: 3, cel: 1, tu: () => LG.on && LGTU(),
    at: (W, P, T) => (lgLive(W) ? 'już trwa list gończy' : !LG.on ? 'list gończy wyłączony' : kAt(W, T)),
    go: (W, P, T) => { const no = lgStart(W, T.id, 'karta', P.id); return no || { na: T.id }; } };
  KARTY.ids.push('list_gonczy'); }
