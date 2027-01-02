// @furki rank=1353 core
// @furki export=SKUTEK,SKUTEKV250,SKUTEKZW,SKUTEKGR,PEDMODE,BRON,skutekPed,skutekZw,skutekGracz,pedHeld,stepBron,teslaBurst,bronR
// @furki switch=BRON url=bron default=on z=Z358 d=D563 v=v254 — BRON=0: weapons and their effects as v250 — a pistol kills at once, no chainsaw,
// @furki switch=BRON — no ray gun, no Tesla bomb (nor in the crates), tearing with v250's numbers; the traces are v250's to the byte
// @furki phase=stepBron | F9 policja i broń | oba | M2 (Z358–Z361, D563–D567): porażeni bombą Tesli gracze, wygasanie promieni i łuków
// furki — M2 „Broń i skutki” (docs/plan-mechaniki.md §3; Michał 22.12, docs/plan-2212.md: Z358 „karabin raczej zabija od razu; jedna kula z
// pistoletu → ranny czołga się, uciekając w agonii, umiera po chwili”, Z359 „piła łańcuchowa — rozczłonkowanie”, Z360 „promień lasera (ray
// gun) przez tłum — każdy dotknięty zamienia się w popiół z pikseli”, Z361 „bomba Tesli — porażenie wszystkich w promieniu, jak trzecia
// szyna”, Z343 „mocniejsze rozrywanie”; D563–D567, OWN). SKUTEK: the named effects of a hit — a weapon's row (WEAPON.x.trafienie, bron.js)
// names one for each kind of target and skutekPed runs it; a new weapon from these effects is a row of data. The effects:
//   zabij — kill() (collide.js), the one way to die; rana — he falls and crawls away from the shot, bleeding (a smear behind), slower and
//   slower, and bleeds out after `smierc` steps; a second hit kills; rozerwij — the body cut into its parts (the puppet's links torn, blood
//   flying); wybuch — a blast's tearing (Z343: more parts, limbs torn more often in a blast; a run-over as v250, D574); popiol — the body crumbles into
//   pixels that fall into a little heap of ash (a body of kind 'ash', drawn by view_bron.js — not the third rail's charred body);
//   porazenie — the third rail's shock (thirdrail.js, view_zap.js) for everyone in a radius: he shakes in flashes, a skeleton, then lies
//   charred; pedestrians, players on foot (in a car you are safe), dogs and farm animals (these die at once, charred).
// PEDMODE: modes.js's classes with the behaviour of a mode (sim.js stepSpecial asks it first): czolga (crawling, class 4), porazony (shocked,
// class 4). The chain of the old modes in sim.js stays where it was (D565): moving it is not needed for these two and would touch every trace.
// Draws: h32(RND.BRON) only — never W.R / W.pR / W.xR.
const BRON = { on: CITYSW('bron', typeof FURKI_BRON !== 'undefined' ? FURKI_BRON : true), types: ['saw', 'ray', 'tesla'] };
Object.assign(RND, { BRON: 63 });   // (rnd.js: each purpose its own stream)
const bronR = (W, ...k) => u01(h32(RND.BRON, W.seed | 0, ...k));
const SKUTEK = {
  zabij: { opis: 'śmierć od razu', na: (W, p, o) => { kill(W, p, null, o.how, o.style, o.P); return true; } },
  rana: { opis: 'czołga się, krwawi, umiera po chwili', tryb: 'czolga', smierc: [240, 600], v: 0.011, smuga: 8, jek: 70, drugie: 'zabij', na: skRana },
  rozerwij: { opis: 'rozczłonkowanie — kończyny i głowa odcięte', rwie: 0.9, krew: 6, na: skRozerwij },
  wybuch: { opis: 'wybuch rwie ciało na części (Z343: mocniej)', rwie: 0.85, czesci: 6, v: 0.2,   // (D574: a run-over tears as v250 — the z303 budget)
    na: (W, p, o) => { kill(W, p, null, o.how, { burst: o.at || [p.x - 0.3, p.y] }, o.P); return true; } },
  popiol: { opis: 'ciało rozsypuje się w piksele, które opadają w kupkę popiołu', piksele: [40, 80], opad: 30, kupka: true, na: skPopiol },
  porazenie: { opis: 'porażenie jak trzecia szyna: drgawki w błyskach, potem zwęglone ciało', promien: 2.6, drgawki: [34, 46], potem: 'zabij',
    na: skPorazenie } };   // (whom: the rows' trafienie — a pedestrian here, an animal SKUTEKZW, a player SKUTEKGR)
const SKUTEKV250 = { blastP: RAGSIM.blastP, tearK: RAGSIM.tearK, tearMax: RAGSIM.tearMax, tearU: RAGSIM.tearU, blastV: RAGSIM.blastV, bits: GORE.bits };   // (Z343: before)
if (BRON.on) { const S = SKUTEK.wybuch; Object.assign(RAGSIM, { blastP: S.rwie, blastV: S.v }); GORE.bits = S.czesci;
  Object.assign(MODECLASS, { czolga: 4, porazony: 4 });   // Z343 (D566): stronger tearing; the two new modes are the body's class (modes.js)
  if (typeof GSTY !== 'undefined' && !GSTY.includes('ash')) { GSTY.push('ash'); ZDIE.ash = (n, f) => `${n} zamienion${f ? 'a' : 'y'} w popiół (promień)`; } }   // D571: an
  // animal's corpse of ash (appended: the styles before keep their numbers in a frame, zooFrame)
const RANALESS = new Set(['dead', 'gone', 'carried', 'burning', 'courier', 'rival', 'ferry', 'board', 'swim', 'obj', 'mil', 'busk', 'crewman']);   // (these die of a pistol
// as before: their modes carry a job — a crew's work, a unit's car waiting, a courier's bag)
const ZAPLESS = new Set(['dead', 'gone', 'carried', 'ferry', 'board', 'swim', 'porazony']);
const pedHeld = (p) => BRON.on && (p.mode === 'czolga' || p.mode === 'porazony');   // (no dodging, a fist or a car finishes him)
function skutekPed(W, p, w, P, o = {}) {   // weapons.js stepShots, a player's bullet in a pedestrian: the weapon's row says what happens → true: done here
  const k = BRON.on && w && w.trafienie && w.trafienie.pieszy, S = k && SKUTEK[k]; if (!S) return false;
  return S.na(W, p, { P, how: o.how || `pieszy zastrzelony (${w.name})`, from: o.from, h: o.h, at: o.at }); }
const SKUTEKZW = {   // D572: what an effect does to an animal (a row's trafienie.zwierze) — a street dog: dogs.js killDog (dark: burnt), a farm one: zooDie's style
  rozerwij: { ciemny: false, zoo: 'burst' }, popiol: { ciemny: true, popiol: true, zoo: 'ash' }, porazenie: { ciemny: true, zoo: 'burnt' } };
function skutekZw(W, w, P, o) {   // bron.js, skutki.js: the row's effect on an animal — o: { dog } or { zoo }, how (the log's words), h (a farm corpse's heading) → true: done
  const k = BRON.on && w && w.trafienie && w.trafienie.zwierze, S = k && SKUTEKZW[k]; if (!S) return false;
  if (o.dog) { killDog(W, o.dog, o.how, P, S.ciemny); if (S.popiol) o.dog.ash = W.cycle; return true; }   // (D571: a heap of ash, view_bron.js drawBeastAsh)
  zooDie(W, o.zoo, W.zoo.homes[o.zoo.home], S.zoo, P, o.h ?? null); return true; }
const SKUTEKGR = {   // D572: what an effect does to a player or a bot (a row's trafienie.gracz); o.how — his death's words, o.hit(Q) — a hit's
  obrazenia: (W, w, P, Q, o) => { const g = Q.foot; Q.hp = Math.max(0, (Q.hp ?? 100) - w.dmg); pvpCrime(W, P, Q, Q.hp <= 0); W.flashes.push({ x: g.x, y: g.y, r: 0.35, a: 0.6, t: 4 });
    if (Q.hp <= 0) { playerDies(W, o.how, Q); frag(W, P, Q); } else event(W, 'hit', o.hit(Q), Q.id); },
  popiol: (W, w, P, Q, o) => { const g = Q.foot; pvpCrime(W, P, Q, true); playerDies(W, o.how, Q); frag(W, P, Q); Q.ash = W.cycle; Q.zap = null;   // (D571: no pool, no rag doll)
    W.bodies.push({ x: g.x, y: g.y, h: g.heading, col: 'p1', kind: 'ash', t0: W.cycle }); while (W.bodies.length > GORE.keep) W.bodies.shift(); },
  porazenie: (W, w, P, Q) => { const f = Q.foot, T = SKUTEK.porazenie.drgawki[1]; Q.zap = { t: 0, T, tesla: 1, by: P ? P.id : null }; f.down = T + 2; f.walking = false;
    W.sfx.push({ type: 'zap', to: Q.id }); } };   // (skutki.js stepBron counts it out: charred)
function skutekGracz(W, w, P, Q, o = {}) { const k = BRON.on && w && w.trafienie && w.trafienie.gracz, f = k && SKUTEKGR[k]; if (!f) return false;
  if (typeof odrShield === 'function' && odrShield(W, Q)) return true; f(W, w, P, Q, o); return true; }   // Z392 (D761): protected after his spawn
function skRana(W, p, o) {   // Z358 (D563): a pistol's bullet — he falls and crawls away from the shot, bleeding; a second hit, a fist, a car kill him
  const S = SKUTEK.rana; if (p.mode === S.tryb || p.cop || p.role || p.mil || p.crew || RANALESS.has(p.mode)) return SKUTEK[S.drugie].na(W, p, o);
  const [a, b] = S.smierc, T = Math.round(a + bronR(W, Math.round(p.x * 1e3), Math.round(p.y * 1e3), W.cycle) * (b - a));
  let ux = o.from ? p.x - o.from[0] : Math.sin((p.h || 0) * D2R), uy = o.from ? p.y - o.from[1] : Math.cos((p.h || 0) * D2R); const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  if (!request(W, p, S.tryb)) return SKUTEK[S.drugie].na(W, p, o);   // (modes.js: the one way to change a mode)
  p.after = null; p.stack = null; p.reactAt = null; p.timer = T; p.walking = false; p.h = Math.atan2(ux, uy) / D2R;
  p.wound = { t0: W.cycle, T, by: o.P ? o.P.id : null, ux, uy, sx: p.x, sy: p.y };
  W.splats.push({ x: p.x, y: p.y, r: 0.09, col: 'rgba(150,18,16,0.85)' }); if (W.splats.length > 60) W.splats.shift();
  W.flashes.push({ x: p.x, y: p.y, r: 0.3, a: 0.5, t: 4 }); W.sfx.push({ type: 'scream' }); const sq = stimEmit(W, 'corpse', p.x, p.y, p.pid ?? null);
  if (sq && sq.n === 1) RANASTIM.add(sq);   // v283fixB (D3105): the gawkers' 'corpse' of one wounded, not yet a killing (niepokoj.js)
  event(W, 'kill', 'pieszy ranny — czołga się i krwawi', o.P ? o.P.id : undefined); return true; }
const RANASTIM = new WeakSet();   // (the stimulus records of a wound — kept outside the world: no field in its state)
function stepCrawl(W, p) {   // PEDMODE czolga: away from the shot in pulls, slower as he bleeds out; a smear behind; a moan now and then
  const S = SKUTEK.rana; if (!p.wound) p.wound = { t0: W.cycle, T: S.smierc[0], by: null, ux: 0, uy: 1, sx: p.x, sy: p.y };   // (one made so by hand: he bleeds out too)
  const w = p.wound, age = W.cycle - w.t0;
  if (age >= w.T) { const Q = w.by != null ? W.players.find((X) => X.id === w.by) : null; p.wound = null; W.smears.push({ x0: w.sx, y0: w.sy, x1: p.x, y1: p.y, w: 0.06 });
    if (W.smears.length > GORE.smears) W.smears.shift(); kill(W, p, null, 'ranny wykrwawił się na ulicy (pistolet)', undefined, Q || false); return true; }
  const k = 1 - age / w.T, v = S.v * (0.25 + 0.75 * k) * ((age + (p.nid || 0)) % 14 < 9 ? 1 : 0.15);   // (agony: pulls, weaker toward the end)
  [p.x, p.y] = pushOutFixed(p.x + w.ux * v, p.y + w.uy * v, 0.05); p.walking = false; p.timer = w.T - age;
  if (age % S.smuga === 0 && Math.hypot(p.x - w.sx, p.y - w.sy) > 0.02) { W.smears.push({ x0: w.sx, y0: w.sy, x1: p.x, y1: p.y, w: 0.05 });
    if (W.smears.length > GORE.smears) W.smears.shift(); w.sx = p.x; w.sy = p.y; }
  if (age % S.jek === S.jek - 1) W.sfx.push({ type: 'scream' }); return true; }
function skRozerwij(W, p, o) {   // Z359 (D564): the chainsaw — the body cut into its parts, blood out of the blade's side
  const S = SKUTEK.rozerwij, h = (o.h ?? p.h ?? 0) * D2R, f = [Math.sin(h), Math.cos(h)], x = p.x, y = p.y;
  kill(W, p, null, o.how || 'pieszy rozczłonkowany piłą łańcuchową', { burst: [x - f[0] * 0.3, y - f[1] * 0.3], tear: S.rwie, sawn: true }, o.P);
  for (let k = 0; k < S.krew; k++) { const a = h + (bronR(W, W.cycle, k, Math.round(x * 1e3)) - 0.5) * 2.2, s = 0.06 + bronR(W, W.cycle, k, 7) * 0.08;
    W.gibs.push({ x, y, vx: Math.sin(a) * s, vy: Math.cos(a) * s, t: 0, col: 'red' }); }
  W.splats.push({ x, y, r: 0.16, col: 'rgba(150,18,16,0.9)' }); if (W.splats.length > 60) W.splats.shift(); return true; }
function skPopiol(W, p, o) {   // Z360 (D564): the ray gun — the body crumbles into pixels (a body of kind 'ash'; view_bron.js lets them fall into a heap)
  kill(W, p, null, o.how || 'pieszy zamieniony w popiół (promień)', { kind: 'ash', still: true }, o.P); return true; }
function skPorazenie(W, p, o) {   // Z361 (D564): shaking in flashes as on the third rail; PEDMODE porazony counts it out, then kill (charred)
  const [a, b] = SKUTEK.porazenie.drgawki; if (!request(W, p, 'porazony')) return SKUTEK.zabij.na(W, p, { ...o, style: { kind: 'charred', still: true } });
  p.after = null; p.stack = null; p.wound = null; p.reactAt = null; p.walking = false;
  p.zap = { t: 0, T: Math.round(a + bronR(W, Math.round(p.x * 1e3), Math.round(p.y * 1e3), 5) * (b - a)), by: o.P ? o.P.id : null }; p.timer = p.zap.T; return true; }
function stepZapPed(W, p) {   // PEDMODE porazony: stands shaking; at the end dies, charred (nobody's crime but the bomber's)
  if (!p.zap) p.zap = { t: 0, T: SKUTEK.porazenie.drgawki[0], by: null };   // (one made so by hand: he shakes, then dies)
  const z = p.zap; p.walking = false; p.timer = z.T - z.t;
  if (++z.t >= z.T) { const Q = z.by != null ? W.players.find((X) => X.id === z.by) : null; p.zap = null;
    kill(W, p, null, 'pieszy porażony bombą Tesli', { kind: 'charred', still: true }, Q || false); }
  return true; }
const PEDMODE = { czolga: stepCrawl, porazony: stepZapPed };
function teslaBurst(W, x, y, z, P) {   // Z361 (D564): the Tesla bomb goes off — everyone on foot within its radius is shocked
  const S = SKUTEK.porazenie, r = S.promien, at = (h) => z == null || sameZ(z, h), id = P ? P.id : null; let n = 0;
  const w = WEAPON.tesla;   // (D572: what it does to each — the row's trafienie; D1956: !(d < r) — a body at no number (NaN) is in no radius)
  for (const p of W.peds) { if (ZAPLESS.has(p.mode) || !(Math.hypot(p.x - x, p.y - y) < r) || !at(pedZ(p))) continue; skutekPed(W, p, w, P, { how: 'pieszy porażony bombą Tesli' }); n++; }
  for (const D of W.dogs || []) if (!D.dead && Math.hypot(D.x - x, D.y - y) < r && at(groundZ(D.x, D.y))) { skutekZw(W, w, P, { dog: D, how: 'pies porażony bombą Tesli' }); n++; }
  if (MAPCAP.animals && W.zoo && typeof zooDie === 'function') for (const a of W.zoo.list) { if (!zooAlive(a) || !(Math.hypot(a.x - x, a.y - y) < r + ZK[a.k].r) || !zooAt(z, a)) continue;
    skutekZw(W, w, P || null, { zoo: a }); n++; }
  for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || Q.entering || Q.busted || Q.zap || !(Math.hypot(f.x - x, f.y - y) < r) || !at(footZ(f))) continue;
    skutekGracz(W, w, P, Q); n++; }
  (W.teslas || (W.teslas = [])).push({ x, y, t0: W.cycle, r, z: z || 0 }); while (W.teslas.length > 8) W.teslas.shift();
  W.flashes.push({ x, y, r: r * 1.3, a: 0.9, t: 10 }); W.sfx.push({ type: 'zap' }); W.shake = Math.max(W.shake || 0, 6); wstrzas(W, 6, { x, y }); stimEmit(W, 'boom', x, y, id); scare(W, x, y);
  event(W, 'kill', `bomba Tesli: porażonych ${n}`, id ?? undefined); return n; }
function stepBron(W) {   // sim.js tick, after stepShots: a player shocked by a Tesla bomb dies at the end of it (charred); the beams and arcs fade
  if (!BRON.on) return;
  for (const P of W.players) if (!P.dead && (P.ash != null || P.charred)) { P.ash = null; P.charred = null; }   // (D571: back in the game — his next body is drawn as it is)
  for (const P of W.players) { const z = P.zap; if (!z || !z.tesla) continue; const f = P.foot; if (!f || P.dead) { P.zap = null; continue; }
    f.down = Math.max(f.down || 0, 2); f.walking = false; if (++z.t < z.T) continue;
    P.zap = null; P.charred = W.cycle; const K = z.by != null ? W.players.find((X) => X.id === z.by) : null;
    playerDies(W, K && K !== P ? `porażony bombą Tesli gracza ${pname(K)}` : 'porażony bombą Tesli', P); if (K && K !== P) frag(W, K, P);
    W.bodies.push({ x: f.x, y: f.y, h: f.heading, col: 'burnt', kind: 'charred', t0: W.cycle }); while (W.bodies.length > GORE.keep) W.bodies.shift(); }
  if (W.beams && W.beams.length) W.beams = W.beams.filter((b) => W.cycle - b.t0 < 12);
  if (W.teslas && W.teslas.length) W.teslas = W.teslas.filter((b) => W.cycle - b.t0 < SKUTEK.porazenie.drgawki[1] + 6); }
