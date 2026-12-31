// @furki rank=1165 core
// @furki export=DACHY,dachT,dachDachy,dachSloty,dachWziety,stepDachy,dachSkok,dachFall,dachLand,dachPup,dachApply,dachKarty,dachKarta,dachAuto
// @furki switch=DACHY url=dachy default=on z=Z519 d=D2690 v=v281 — DACHY=0: the fire escapes as v280 (decor.js's one roll), no rare loot on the roofs, the jump key
// @furki switch=DACHY — does nothing up there, a fall from a roof as v280 (18 c spinning, ≥ 4 storeys dead, else 70 c down; no puppet), the uncle silent about roofs
// @furki phase=stepDachy | F1 wejście i dachy | oba | Z519 (D2690–D2709): rzadkie bronie i karty na dachach, kukiełka zeskoku z dachu
// furki — Z519 (Michał 31.12 02:33: „W ogóle nie wykorzystałeś powierzchni dachów do gry!!! Nie ustawiłeś chyba żadnych schodów przeciwpożarowych!! …
// Na dachach można znaleźć bardzo rzadkie bronie lub karty. Można z dachu zeskoczyć i powinna istnieć animacja koziołkująca, ragdoll.”; v281p,
// D2690–D2709, OWN). No new frame: the roofs are ROOFNET rows (roofs.js), the fire escapes PPOZ rows (decor.js, Z372), the loot the crates' own
// pick (weapons.js give) and the cards' tape op (karty.js card.draw), the tumble a puppet of the ragdoll (ragsim.js, Z303).
// (1) D2691: more fire escapes — Z372 put 27 on the 499 buildings of the bay (one roll of its district's density, only the two ends of an E or W
// wall): a second roll at DACHY.ppoz of the density on the blocks still without one, at the wall's ends or its middle — every town board by the
// same rule (decor.js gestosc per district; no board named here, Z233). DACHY.rzeczy: each reachable roof's own list R.rzeczy — the hook for the
// roof props (v281q: cans, chimneys, HVAC, the beach chair: rows { k, x, y }); the loot keeps off what is on it.
// (2) D2692: very rare weapons and cards on some roofs a ladder reaches — DACHY.lup of them, picked by a hash of the WORLD's seed and the board
// (RND.DACHY: the same on every machine of a room, another layout in another game), at a hashed spot off the stairs' top and the bottles
// (flaszki.js). A weapon: the rare kinds only (DACHY.bron: the rocket, the flamethrower, the chainsaw, the ray, the Tesla bomb), given as a
// crate's item. A card (KARTY and the tape on): the taker's, the automat books it on the tape (karty.js kartyAuto → card.draw za 'dach', ref:
// the step it was taken — a replay deals the same). Taken: W.dach { got: { slot: [player, step] } } (a world that never took one has none: the
// traces as without it), back after DACHY.wraca steps; a guest's copy gets it in the frame (NETF 'dl').
// (3) D2693–D2695: off the edge — the jump key on a roof at its edge (facing it, within DACHY.skok) jumps (roofs.js startFall; pushing on at the
// parapet still goes over, Z59). The fall lasts as long as a body falls from that height under the puppets' g (√(2h/g) steps, DACHY.t), and
// solo or on a split screen it is a puppet of the ragdoll (R.live, R.fall: the player's id) flung out over the edge with a spin — it
// somersaults down, lands, bounces. In a network room none (D527's rule: a puppet's pose is the host's only) — every screen draws the tumble
// from the fall itself (view_dachy.js). The landing by height: under DACHY.lekko storeys a stagger (DACHY.chwiej steps), up to ROOF.deadly
// knocked down (ROOF.downT) and DACHY.dmg health a storey over one, at ROOF.deadly or more dead — the puppet then lies as his corpse (a body
// entry: the paramedics, the sweeper) after he is back on his feet elsewhere; alive, it goes when he gets up.
// (4) D2696: the uncle (mg_auto.js → dachAuto, observer only: A.dach, never W): „na dach wejdziesz schodami przeciwpożarowymi” to one standing by
// a fire escape's foot who never was up; a word on the loot taken, on a fall survived, on a fall to death. Drawn: view_dachy.js.
const DACHY = { on: CITYSW('dachy', typeof FURKI_DACHY !== 'undefined' ? FURKI_DACHY : true), ppoz: 1.6, lup: 0.16, r: 0.3, wcina: 0.4, odGory: 1, odFl: 0.6,
  wraca: 20 * 60 * 23, karta: 0.35, bron: { rocket: 4, flame: 3, saw: 3, ray: 2, tesla: 2 }, skok: 0.6, lekko: 1.5, chwiej: 14, dmg: 30, t: [12, 40], spin: 0.4, z0: 0.12,
  od: 0.35, up: 0.03, mg: { cisza: 8, odstep: 30, swiezy: 20, blisko: 2.5 } };   // (b, steps, health; spin: rad a step; od: b out over the edge; up: b a step)
Object.assign(RND, { DACHY: 251 });   // (rnd.js: each purpose its own stream)
const DACHMG = ['dach_schody', 'dach_lup', 'dach_zeskok', 'dach_trup'];
if (typeof MG === 'object') for (const k of DACHMG) if (!MG.kinds.includes(k)) MG.kinds.push(k);   // (mg.js mg.say: appended — a recorded tape plays as before)
const dachJest = (R) => (/dach/.test(R.name || '') || !!R.ppoz) && !R.noFall;   // (a roof — not a platform, the ship's deck, the footbridge)
function dachPpoz() {   // D2691: the second roll — a block of 2–4 storeys still without a fire escape, its district's density × DACHY.ppoz, ends or middle of E/W
  if (!DACHY.on || typeof PPOZ !== 'object' || !DECOR.on) return; const G = PROP.schody_ppoz.gdzie;
  FIXED.forEach((F, fi) => { if (!decBld(F, G) || F.y1 - F.y0 < PPOZ.wall || PPOZ.rects.some((R) => R.fi === fi) || decH(5, 8, fi) >= decDens(G, decDist(F)) * DACHY.ppoz) return;
    const ends = [F.y0 + PPOZ.end, (F.y0 + F.y1) / 2, F.y1 - PPOZ.end], sides = decH(6, 8, fi) < 0.5 ? [1, 3] : [3, 1];
    for (const e of sides) for (const wy of ends) { if (!ppozFree(F, e, wy)) continue; const L = ppozLadder(F, e, wy); if (!dachWay(L)) continue;
      const R = { x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1, h: F.h || 1, name: 'dach', ppoz: true, fi, dach: 1 };
      ROOFNET.rects.push(R); ROOFNET.ladders.push(L); PPOZ.rects.push(R); PPOZ.ladders.push(L); L.fi = fi; L.e = e; L.dach = 1; return; } }); }
function dachWay(L) {   // its foot and flights 0.2 b off the walkers' rings and the pavement net (mech_wypelnienie_test (3), as Z372's)
  const pv = paveNet(), sd = (ax, ay, bx, by, x, y) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(ax + dx * t - x, ay + dy * t - y); };
  return [L.base, ...L.path.slice(1, -1)].every((p) => decRingD(p.x, p.y) >= 0.2
    && pv.edges.every((E) => sd(pv.nodes[E.a].x, pv.nodes[E.a].y, pv.nodes[E.b].x, pv.nodes[E.b].y, p.x, p.y) >= 0.2)); }
dachPpoz();
let DACHDACHY = null;
function dachDachy() {   // the roofs a ladder reaches (each with its R.rzeczy — the props' hook), once
  if (DACHDACHY) return DACHDACHY; const N = ROOFNET;
  DACHDACHY = N.rects.filter((R) => dachJest(R) && N.ladders.some((L) => L.top && L.top.x > R.x0 - 0.05 && L.top.x < R.x1 + 0.05 && L.top.y > R.y0 - 0.05 && L.top.y < R.y1 + 0.05));
  for (const R of DACHDACHY) if (!Array.isArray(R.rzeczy)) R.rzeczy = [];   // v281q: { k, x, y } a thing on this roof
  return DACHDACHY; }
function dachBron(u) {   // a rare weapon by DACHY.bron's weights (only the kinds this page has: BRON off — no chainsaw, ray nor bomb)
  const L = Object.keys(DACHY.bron).filter((t) => WEAPON[t] && CRATE.ammo[t]), S = L.reduce((s, t) => s + DACHY.bron[t], 0); let a = 0;
  for (const t of L) { a += DACHY.bron[t] / S; if (u < a) return t; } return L[L.length - 1] || null; }
const DACHSLOTY = new Map();
function dachSloty(W) {   // the world's loot: [{ i, x, y, z, R, k: 'bron' | 'karta', type }] — a pure function of the world's seed and the board
  const s = (W && W.seed) | 0; if (DACHSLOTY.has(s)) return DACHSLOTY.get(s); const out = []; if (typeof dachRzeczy === 'function') dachRzeczy(s); if (!DACHY.on) { DACHSLOTY.set(s, out); return out; }
  const id = typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.id : 'osiedle', b = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7);
  const fl = typeof flaszSloty === 'function' && FLASZ.on ? flaszSloty() : [], cards = !!(KARTY.on && TAPE.on), m = DACHY.wcina, r2 = (v) => Math.round(v * 100) / 100;
  const ord = dachDachy().map((R, k) => [h32(RND.DACHY, s, b, Math.round(R.x0 * 10), Math.round(R.y0 * 10)), k, R]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  for (const [h, , R] of ord) { if (u01(h32(h, 7)) >= DACHY.lup || R.x1 - R.x0 < 2 * m || R.y1 - R.y0 < 2 * m) continue; let at = null;
    for (let t = 1; t <= 6 && !at; t++) { const x = r2(R.x0 + m + u01(h32(h, t, 1)) * (R.x1 - R.x0 - 2 * m)), y = r2(R.y0 + m + u01(h32(h, t, 2)) * (R.y1 - R.y0 - 2 * m));
      if (ROOFNET.ladders.some((L) => L.top && Math.hypot(L.top.x - x, L.top.y - y) < DACHY.odGory) || fl.some((q) => Math.hypot(q.x - x, q.y - y) < DACHY.odFl)
        || R.rzeczy.some((q) => Math.hypot(q.x - x, q.y - y) < DACHY.odFl) || !onRoofAt(x, y)) continue; at = [x, y]; }
    if (!at) continue; const k = cards && u01(h32(h, 9)) < DACHY.karta ? 'karta' : 'bron', type = k === 'bron' ? dachBron(u01(h32(h, 10))) : null;
    if (k === 'bron' && !type) continue; out.push({ i: out.length, x: at[0], y: at[1], z: R.h || 1, R, k, type }); }
  DACHSLOTY.set(s, out); return out; }
const dachWziety = (W, i) => (W && W.dach && W.dach.got[i] ? W.dach.got[i][0] : null);   // who took loot i (null: still up there)
function stepDachy(W) {   // sim.js tick, after the bottles: the loot back after its time, a player on foot up there by it takes it; the fall's puppets
  if (!DACHY.on) return; const G = W.dach;
  if (G) for (const i in G.got) if (W.cycle - G.got[i][1] >= DACHY.wraca) delete G.got[i];
  for (const P of W.players) { const f = P.foot; if (!f || !f.roof || f.stair || f.climb || f.fall || P.dead > 0) continue;
    for (const q of dachSloty(W)) { if (Math.abs(q.x - f.x) > DACHY.r || Math.abs(q.y - f.y) > DACHY.r || dachWziety(W, q.i) != null) continue;
      (W.dach || (W.dach = { got: {} })).got[q.i] = [P.id, W.cycle];
      if (q.k === 'bron') { give(W, { x: q.x, y: q.y, type: q.type, st: 'item', t: 0 }, P); W.popups.push({ x: q.x, y: q.y + 0.8, txt: 'RZADKA BROŃ!', t: 50, big: true }); }
      else { W.sfx.push({ type: 'pickup', to: P.id }); W.popups.push({ x: q.x, y: q.y, txt: 'KARTA!', t: 50, big: true });
        event(W, 'pick', 'Karta na dachu! Wujek dopisze ją do twojej ręki (karty: /karta 1–5 na czacie)', P.id); } } }
  if (W.rags && W.rags.some((R) => R.fall != null)) dachPups(W); }
function dachSkok(W, P) {   // sim.js walkStep: the jump key on a roof — at its edge, facing it, you jump off (roofs.js startFall); elsewhere a hint
  if (!DACHY.on) return false; const f = P.foot, R0 = onRoofAt(f.x, f.y, 0); if (!R0 || R0.noFall || !dachJest(R0)) return false;
  const a = f.heading * D2R, hx = Math.sin(a), hy = Math.cos(a), to = (p, v, lo, hi) => (v > 1e-6 ? (hi - p) / v : v < -1e-6 ? (lo - p) / v : Infinity);
  if (Math.min(to(f.x, hx, R0.x0, R0.x1), to(f.y, hy, R0.y0, R0.y1)) > DACHY.skok) { event(W, 'door', 'Podejdź do krawędzi dachu, przodem do niej — wtedy skacz (spacja)', P.id); return false; }
  if (!startFall(f, hx, hy, R0.h)) { event(W, 'door', 'Za krawędzią stoi ściana sąsiedniego budynku — stąd nie skoczysz', P.id); return false; }
  W.sfx.push({ type: 'hop', to: P.id }); return true; }
const dachT = (h) => { const g = RAGSIM.g, v = DACHY.up; return clamp(Math.round((v + Math.sqrt(v * v + 2 * g * (h + DACHY.z0))) / g), DACHY.t[0], DACHY.t[1]); };   // (up at v, from h + z0)
function dachFall(W, P, F) {   // roofs.js stepFall, its first step: the fall's length by the height; solo and split screen the puppet flung out over the edge
  if (!DACHY.on) return; F.T = dachT(F.h); F.dach = 1;
  if (!RAGSIM.on || W.netRoom || dachPup(W, P)) return; const f = P.foot, ux = F.ux ?? Math.sin(f.heading * D2R), uy = F.uy ?? Math.cos(f.heading * D2R);
  const R = ragNew(W, { k: 'ped', s: 1, m: 1, col: P.col || 'p1', p: null, x: f.x - ux * DACHY.od, y: f.y - uy * DACHY.od, h: Math.atan2(ux, uy) / D2R });
  R.live = true; R.fall = P.id; const v = DACHY.od / F.T, x0 = R.x[0], y0 = R.y[0];
  for (let i = 0; i < 7; i++) { const u = (R.x[i] - x0) * ux + (R.y[i] - y0) * uy; R.z[i] = F.h + DACHY.z0;   // (lying at the roof's height: the spin turns it over and over)
    ragPush(R, i, ux * v, uy * v, DACHY.up - DACHY.spin * u); }
  return R; }
function dachLand(W, P, F) {   // roofs.js stepFall, on landing (true: handled): by the height — a stagger, knocked down and hurt, or dead
  if (!DACHY.on || !F.dach) return false; const f = P.foot, to = MPSYM.on ? P.id : undefined, R = dachPup(W, P);
  if (F.h >= ROOF.deadly) { if (playerDies(W, `skoczyłeś z dachu (${F.h} pięter) — roztrzaskany o chodnik`, MPSYM.on ? P : undefined) && R) R.trup = 1; return true; }
  if (F.h < DACHY.lekko) { f.down = DACHY.chwiej; event(W, 'hit', 'zeskoczyłeś — zachwiałeś się', to); return true; }
  const d = Math.round(DACHY.dmg * (F.h - 1)); P.hp = Math.max(0, (P.hp ?? 100) - d); W.popups.push({ x: f.x, y: f.y, txt: '-' + d, t: 30 });
  if (P.hp <= 0) { if (playerDies(W, `spadłeś z dachu (wysokość ${F.h})`, MPSYM.on ? P : undefined) && R) R.trup = 1; return true; }
  f.down = ROOF.downT; event(W, 'hit', `spadasz z dachu — leżysz chwilę, zdrowie ${P.hp}`, to); return true; }
const dachPup = (W, P) => (W.rags ? W.rags.find((R) => R.fall === P.id) || null : null);   // the puppet that is his body now (view_actors.js hides his figure)
function dachPups(W) {   // the fall's puppets: alive and up again — gone; dead and back on his feet elsewhere — his corpse (a body entry, gore's)
  W.rags = W.rags.filter((R) => { if (R.fall == null) return true; const P = W.players.find((Q) => Q.id === R.fall), f = P && P.foot;
    if (!P) return false; if (f && f.fall) return true; if (R.trup) { if (P.dead > 0) return true; dachTrup(W, R); return true; }
    return !!(f && f.down > 0); }); }
function dachTrup(W, R) {   // the puppet a corpse: an entry in W.bodies (drawn as a puppet: view_ragsim.js), the paramedics collect it
  const r3 = (v) => Math.round(v * 1e3) / 1e3, e = { x: r3(R.x[0]), y: r3(R.y[0]), h: Math.round(wrap(Math.atan2(R.x[1] - R.x[0], R.y[1] - R.y[0]) / D2R)), col: R.col, t0: W.cycle };
  W.bodies.push(e); while (W.bodies.length > GORE.keep) W.bodies.shift(); R.b = e; R.ent.fill(e); e.pup = R; R.p = { x: e.x, y: e.y, dach: 1 }; R.x0 = e.x; R.y0 = e.y;
  R.live = false; R.fall = null; R.trup = 0; }
function dachApply(W, d) { if (!Array.isArray(d)) return; const got = {}; for (const [i, p, c] of d) if (Number.isSafeInteger(i) && i >= 0 && i < 512) got[i] = [p, c | 0]; W.dach = { got }; }
NETF.add({ key: 'dl', of: (W) => (W.dach ? Object.entries(W.dach.got).map(([i, q]) => [+i, q[0], q[1]]) : null), sig: (out) => (out ? out.map((q) => q.join(':')).join(',') : ''),
  send: (out) => out || [], apply: dachApply });
function dachKarty(W) {   // karty.js kartyAuto: the cards taken from the roofs → [[player, step]] (the tape refuses one booked already: E.got)
  if (!DACHY.on || !W.dach) return []; const S = dachSloty(W); return Object.entries(W.dach.got).filter(([i]) => S[+i] && S[+i].k === 'karta').map(([, q]) => q); }
const dachKarta = (W, id, ref) => dachKarty(W).some((q) => q[0] === id && q[1] === ref);   // karty.js card.draw za 'dach': this one took a card at that step
function dachAuto(W, A, play, telling) {   // mg_auto.js mgAutoStep (the host, between steps): the uncle on the roofs — the edges seen (A.dach), one line when it may
  if (!DACHY.on || typeof MG !== 'object' || !MG.on || !W || !W.players || !W.players.some((Q) => !Q.bot)) return;
  const M = A.dach || (A.dach = { s: {}, up: {}, f: {}, got: null, pend: [], last: -1e12, n: 0 }), c = W.cycle, s = MG.cps || 23, got = W.dach ? W.dach.got : {};
  if (M.got) for (const i in got) if (!M.got[i] || M.got[i][1] !== got[i][1]) M.pend.push(['dach_lup', got[i][0], c]);
  M.got = Object.fromEntries(Object.entries(got).map(([i, q]) => [i, q.slice()]));   // (the first look only remembers)
  for (const P of W.players) { if (P.bot) continue; const f = P.foot, id = P.id, b = DACHY.mg.blisko; if (f && (f.roof || f.stair)) M.up[id] = 1;
    if (f && !f.roof && !f.stair && !M.up[id] && !M.s[id] && !(P.dead > 0) && PPOZ.ladders.some((L) => Math.abs(L.base.x - f.x) < b && Math.abs(L.base.y - f.y) < b)) {
      M.s[id] = 1; M.pend.push(['dach_schody', id, c]); }
    const fl = !!(f && f.fall && f.fall.dach); if (M.f[id] && !fl) M.pend.push([P.dead > 0 ? 'dach_trup' : 'dach_zeskok', id, c]); M.f[id] = fl; }
  M.pend = M.pend.filter((q) => c - q[2] <= DACHY.mg.swiezy * s && W.players.some((Q) => Q.id === q[1]));
  if (!M.pend.length || A.act === c || telling() || c - A.act < DACHY.mg.cisza * s || c - M.last < DACHY.mg.odstep * s || (W.poll && W.poll.st === 'open')
    || (typeof mgmBusy === 'function' && mgmBusy())) return;
  const [k, dla] = M.pend.shift(), L = PERSONY[MG.persona].linie[k] || [''], i = h32(RND.DACHY, W.seed | 0, ++M.n) % L.length;
  if (play('mg.say', { k, i, dla })) M.last = c; }
if (typeof PERSONY === 'object') for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // his words ({nick}: the one it is about — said TO him)
  dach_schody: ['{nick}, widzisz te schody przeciwpożarowe przy bloku? Na dach wejdziesz schodami przeciwpożarowymi — idź w nie strzałką. Z góry lepiej widać, kogo rozjechać.',
    '{nick}, na dach wejdziesz schodami przeciwpożarowymi. Na dachach ludzie chowają różne rzeczy — wujek wie, wujek sam tam chował bimber.',
    'Te żelazne schody, {nick}, to nie ozdoba — na dach wejdziesz schodami przeciwpożarowymi. Tylko nie skacz, bo matka mnie zabije.'],
  dach_lup: ['{nick} znalazł coś na dachu! Ktoś to tam schował przed żoną. Teraz to twoje.', 'Patrzcie, {nick} grzebie po dachach jak gołąb w śmietniku. I coś wygrzebał!',
    '{nick}, rzadka rzecz z tego dachu, szanuj ją. Drugi raz nie będzie.'],
  dach_zeskok: ['{nick} zeskoczył z dachu i żyje — ciocia Halina po weselu też chciała. Zatrzymał ją bufet.',
    'Koziołek jak na zawodach, {nick}! Sędziowie dają szóstkę za styl i jedynkę za lądowanie.', 'Polecieć, poleciałeś, {nick}. Wstawaj, nikt nie będzie cię zbierał z chodnika.'],
  dach_trup: ['{nick} skoczył z dachu i sanitariusze mają robotę na szufelkę. No i po co?', 'Z takiej wysokości, {nick}? Grawitacja jest jak teściowa — zawsze wygrywa.',
    '{nick}, wujek mówił: schodami się schodzi. Ale kto słucha wujka.'] });
