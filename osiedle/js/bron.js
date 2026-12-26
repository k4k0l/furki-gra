// @furki rank=1354 core
// @furki export=WEAPDEF,BRONROW,BRONSTART,bronFire,crateDraw,teslaFly,rayLine,bronStartSpot
// furki — M2 „Broń i skutki” (docs/plan-mechaniki.md §3, D564, OWN): the weapons as rows of one table. WEAPON (weapons.js) is WEAPDEF: each
// row gets `trafienie` (what a hit does to a pedestrian, a player, an animal …: the names of skutki.js's SKUTEK), `skrzynia` (its weight in
// a city board's crates: police_city.js cityCrates draws by it, decision 2 of §10), `dowod` (what mech_bron_test checks of it), `hint` (said
// when you pick it up). Three new rows: the chainsaw (piła, Z359: a melee blade, held — whoever is in its reach is cut into parts), the ray
// gun (promień, Z360: a beam through the whole crowd to the first wall or car, everyone it touches turns to ash), the Tesla bomb (Z361:
// thrown, it goes off on the first wall, car or person, or where it lands — the third rail's shock for everyone in its radius). A new weapon
// from these effects: a row here and an icon (view_wicons.js). The pistol's row: `rana` (Z358) — the machine gun's stays `zabij`. What a row
// does NOT carry (D572): the four old weapons' hits on players, animals, cars, glass and things — stepShots's branches by `.kind` — the
// inventories' literals, the old crate draws, the icons, the effects in the picture and the sounds (view_wicons.js, view_bron.js, sound.js).
const WEAPDEF = WEAPON;
const BRONROW = {
  pistol: { trafienie: { pieszy: 'rana' }, skrzynia: { waga: 42 }, dowod: { pieszy: 'czolga' } },
  mg: { trafienie: { pieszy: 'zabij' }, skrzynia: { waga: 37 }, dowod: { pieszy: 'dead' } },
  rocket: { trafienie: { pieszy: 'wybuch' }, skrzynia: { waga: 7 }, dowod: { pieszy: 'dead', czesci: 3 } },
  flame: { trafienie: { pieszy: 'pal' }, skrzynia: { waga: 6 }, dowod: { pieszy: 'burning' } },
  saw: { name: 'piła łańcuchowa', every: 2, speed: 0, range: 0.34, perCount: 1, kind: 'saw', own: true, ammo: 99, dmg: 20, hint: 'trzymaj F przy kimś — tnie na kawałki',
    trafienie: { pieszy: 'rozerwij', gracz: 'obrazenia', zwierze: 'rozerwij' }, skrzynia: { waga: 3 }, dowod: { pieszy: 'dead', czesci: 3 } },
  ray: { name: 'promień lasera', every: 14, speed: 0, range: 7, perCount: 1, kind: 'ray', own: true, ammo: 12, przebija: true, w: 0.13,
    hint: 'F — promień przez cały tłum, każdy trafiony w popiół', trafienie: { pieszy: 'popiol', gracz: 'popiol', zwierze: 'popiol' }, skrzynia: { waga: 3 },
    dowod: { pieszy: 'ash', min: 3 } },
  tesla: { name: 'bomba Tesli', every: 24, speed: 0.15, range: 3.2, perCount: 1, kind: 'tesla', own: true, ammo: 3, hint: 'F — rzut; poraża wszystkich w promieniu',
    trafienie: { pieszy: 'porazenie', gracz: 'porazenie', zwierze: 'porazenie' }, skrzynia: { waga: 2 }, dowod: { pieszy: 'charred', min: 3 } } };
const BRONSTART = ['saw', 'ray', 'tesla'];   // decision 2: one crate of each new weapon by a city board's start (after its other crates: their places stay)
SKUTEK.pal = { opis: 'płonie, biega w panice, potem zwęglony', na: (W, p, o) => { request(W, p, 'burning'); p.timer = 60; p.burnBy = o.P ? o.P.id : null;
  W.sfx.push({ type: 'scream' }); event(W, 'kill', 'pieszy się pali!'); return true; } };   // (the flamethrower's own, as stepShots had it)
if (BRON.on) for (const [t, r] of Object.entries(BRONROW)) { const { ammo, ...rest } = r; WEAPON[t] = Object.assign(WEAPON[t] || {}, rest); if (ammo) CRATE.ammo[t] = ammo; }
function crateDraw(u) {   // police_city.js cityCrates: a crate's weapon by the rows' weights (u in [0, 1): one draw, as before)
  const L = CRATE.types.concat(BRON.types).filter((t) => WEAPON[t] && WEAPON[t].skrzynia), S = L.reduce((s, t) => s + WEAPON[t].skrzynia.waga, 0); let a = 0;
  for (const t of L) { a += WEAPON[t].skrzynia.waga / S; if (u < a) return t; } return L[L.length - 1]; }
function bronStartSpot(W, S) {   // police_city.js cityCrates: a dry free point 1.6–6 b from the start, off walls and other crates (none: null)
  for (const d of [1.6, 2.2, 2.8, 3.4, 4, 5, 6]) for (let k = 0; k < 16; k++) { const a = (k * 22.5 + 45) * D2R, x = S.x + Math.sin(a) * d, y = S.y + Math.cos(a) * d;
    if (wetRaw(x, y) || inWater(x, y) || W.crates.some((c) => Math.hypot(c.x - x, c.y - y) < 0.7)) continue;
    if (!fixedNear(x - 0.3, y - 0.3, x + 0.3, y + 0.3).some((F) => x > F.x0 - 0.25 && x < F.x1 + 0.25 && y > F.y0 - 0.25 && y < F.y1 + 0.25)) return [x, y]; }
  return null; }
const SAWLESS = new Set(['dead', 'gone', 'carried', 'ferry', 'board', 'swim']);
function bronFire(W, P, w) {   // weapons.js fire, on foot with a weapon of a new kind and its pause over → true: fired (the count and the pause here)
  const k = BRON.on && w && { saw: sawCut, ray: rayBeam, tesla: teslaThrow }[w.kind]; if (!k) return false; const f = P.foot;
  k(W, P, w); P.inv[P.weapon] -= 1; P.cool = w.every; scare(W, f.x, f.y); stimEmit(W, 'shot', f.x, f.y, P.id);
  if (P.inv[P.weapon] <= 0) switchWeapon(W, 1, P); return true; }
function sawCut(W, P, w) {   // Z359: whoever is in the blade's reach (a cone ahead, as a fist's) is cut into parts; a dog, an animal too; a player loses health
  const f = P.foot, a = f.heading * D2R, F = [Math.sin(a), Math.cos(a)], lv = footZ(f), on = (x, y, r) => { const rx = x - f.x, ry = y - f.y, u = rx * F[0] + ry * F[1];
    return u > -0.05 && u < w.range + r && Math.abs(rx * F[1] - ry * F[0]) < 0.14 + r; };
  W.sfx.push({ type: 'saw', x: f.x, y: f.y }); W.flashes.push({ x: f.x + F[0] * 0.25, y: f.y + F[1] * 0.25, r: 0.2, a: 0.25, t: 2 });
  for (const p of W.peds) if (!SAWLESS.has(p.mode) && sameZ(lv, pedZ(p)) && on(p.x, p.y, 0.08)) skutekPed(W, p, w, P, { how: 'pieszy rozczłonkowany piłą łańcuchową', h: f.heading });
  for (const D of W.dogs || []) if (!D.dead && on(D.x, D.y, DOG.r) && sameZ(lv, groundZ(D.x, D.y))) skutekZw(W, w, P, { dog: D, how: 'pies rozcięty piłą łańcuchową' });
  if (MAPCAP.animals && W.zoo && typeof zooDie === 'function') for (const z of W.zoo.list) if (zooAlive(z) && on(z.x, z.y, ZK[z.k].r) && zooAt(lv, z))
    skutekZw(W, w, P, { zoo: z, h: f.heading });
  for (const Q of W.players) { const g = Q.foot; if (Q === P || !g || Q.dead || !on(g.x, g.y, 0.1) || !sameZ(lv, footZ(g))) continue;
    skutekGracz(W, w, P, Q, { how: `rozcięty piłą gracza ${pname(P)}`, hit: (R) => `gracz ${pname(P)} tnie cię piłą — zdrowie ${R.hp}` }); }
  for (const c of W.crates) if (c.st === 'crate' && on(c.x, c.y, CRATE.r)) openCrate(W, c, 'punch'); }
function rayLine(W, f, w) {   // Z360: the beam's reach from a foot ahead: to the first wall (not from a roof or a train, as a shot) or the first car → { L, V }
  const a = f.heading * D2R, F = [Math.sin(a), Math.cos(a)], z = footZ(f), high = !!(f.roof || f.ride), cars = W.veh.filter((U) => U.state !== 'wreck'
    && Math.hypot(U.st.x - f.x, U.st.y - f.y) < w.range + U.t.L && sameZ(z, vehZ(U)));
  for (let u = 0.25; u < w.range; u += 0.05) { const x = f.x + F[0] * u, y = f.y + F[1] * u;
    if (!high && fixedNear(x, y, x, y).some((B) => x > B.x0 && x < B.x1 && y > B.y0 && y < B.y1)) return { L: u, V: null, F, z };
    const V = cars.find((U) => pedContact(W, U, obb(U), { x, y })); if (V) return { L: u, V, F, z }; }
  return { L: w.range, V: null, F, z }; }
function rayBeam(W, P, w) {   // Z360: everyone on the beam's line (within w.w of it, at its level) turns to ash; a car on it catches fire
  const f = P.foot, { L, V, F, z } = rayLine(W, f, w), on = (x, y, r) => { const rx = x - f.x, ry = y - f.y, u = rx * F[0] + ry * F[1];
    return u > 0.15 && u < L + r && Math.abs(rx * F[1] - ry * F[0]) < w.w + r; };
  for (const p of W.peds) if (!SAWLESS.has(p.mode) && sameZ(z, pedZ(p)) && on(p.x, p.y, 0.02)) skutekPed(W, p, w, P, { how: 'pieszy zamieniony w popiół (promień)' });
  for (const D of W.dogs || []) if (!D.dead && on(D.x, D.y, DOG.r) && sameZ(z, groundZ(D.x, D.y))) skutekZw(W, w, P, { dog: D, how: 'pies zamieniony w popiół (promień)' });
  if (MAPCAP.animals && W.zoo && typeof zooDie === 'function') for (const a of W.zoo.list) if (zooAlive(a) && on(a.x, a.y, ZK[a.k].r) && zooAt(z, a))
    skutekZw(W, w, P, { zoo: a });   // (D571: a dog, a farm animal of ash — a heap, no puppet; skutki.js appends 'ash' to GSTY)
  for (const Q of W.players) { const g = Q.foot; if (Q === P || !g || Q.dead || Q.entering || !on(g.x, g.y, 0.06) || !sameZ(z, footZ(g))) continue;
    skutekGracz(W, w, P, Q, { how: `zamieniony w popiół promieniem gracza ${pname(P)}` }); }
  for (const c of W.crates) if (c.st === 'crate' && on(c.x, c.y, CRATE.r)) openCrate(W, c, 'shot');
  if (V) igniteCar(W, V, P);
  (W.beams || (W.beams = [])).push({ x0: f.x + F[0] * 0.2, y0: f.y + F[1] * 0.2, x1: f.x + F[0] * L, y1: f.y + F[1] * L, t0: W.cycle, z }); while (W.beams.length > 8) W.beams.shift();
  W.sfx.push({ type: 'ray', x: f.x, y: f.y }); W.flashes.push({ x: f.x + F[0] * 0.3, y: f.y + F[1] * 0.3, r: 0.5, a: 0.6, t: 3 }); }
function teslaThrow(W, P, w) {   // Z361: the bomb leaves your hand (from a roof it flies over the buildings, as a shot)
  const f = P.foot, a = f.heading * D2R, F = [Math.sin(a), Math.cos(a)];
  W.shots.push({ x: f.x + F[0] * 0.3, y: f.y + F[1] * 0.3, vx: F[0] * w.speed, vy: F[1] * w.speed, left: w.range - 0.3, w: P.weapon, t: 0, high: !!(f.roof || f.ride), pid: P.id,
    z: footZ(f) }); W.sfx.push({ type: 'hop' }); }
function teslaFly(W, s, P) {   // weapons.js stepShots, the bomb in flight → true: it went off — on a wall, a car, a person, or where it lands
  const wall = !s.high && fixedNear(s.x, s.y, s.x, s.y).some((B) => s.x > B.x0 && s.x < B.x1 && s.y > B.y0 && s.y < B.y1);
  const hit = wall || s.left <= 1e-6 || W.peds.some((q) => !ZAPLESS.has(q.mode) && Math.abs(q.x - s.x) < 0.12 && Math.hypot(q.x - s.x, q.y - s.y) < 0.12 && sameZ(s.z, pedZ(q)))
    || W.veh.some((U) => U.state !== 'wreck' && Math.abs(U.st.x - s.x) < 1.5 && Math.abs(U.st.y - s.y) < 1.5 && sameZ(s.z, vehZ(U)) && pedContact(W, U, obb(U), { x: s.x, y: s.y }));
  if (!hit) return false; const n = Math.hypot(s.vx, s.vy) || 1, back = wall ? 0.08 : 0;
  teslaBurst(W, s.x - s.vx / n * back, s.y - s.vy / n * back, s.z, P); return true; }
