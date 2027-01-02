// @furki rank=1378 core
// @furki export=GROZA,grozaRanga,stepGroza,grozaStats,`grozaWidzi: (x0, y0, x1, y1) => stimClear(x0, y0, x1, y1)`
// @furki switch=GROZA url=groza default=on z=Z493 d=D2463,D2464 v=v281 — GROZA=0: przechodnie nie zwracają uwagi na broń w Twoim ręku (uciekają przed
// @furki switch=GROZA — uzbrojonym dopiero przy 2 gwiazdkach, witness.js FEAR — jak v280)
// @furki phase=stepGroza | F7 piesi | miasto | Z493 (v281d, D2463–D2464): broń w ręku gracza straszy przechodniów — im groźniejsza, tym dalej i mocniej
// furki — Z493 (Michał 31.12 01:49: „Gdy mamy co innego niż pięści, NPC powinni się nas trochę bać — im groźniejsza broń, tym większa panika.”; v281d,
// D2463–D2464, OWN). How dangerous each weapon in a hand is — DATA, one row a weapon (GROZA.ranga: the fists 0 … the launcher and the flamethrower 4;
// a weapon not in the table 2, a gadget 0) — and what each rank does (GROZA.rzad, its row): the reach r (b), the share p of the calm passers-by
// within it who react, how (jak: 'odejdz' — he steps back and walks off fast, the walk-off of weapons.js scare, sim.js 'flee', for t steps;
// 'panika' — he runs, peds_react.js's panic, meandering in the flock of ucieczka.js, for t steps, a scream with chance krzyk). Every GROZA.every
// steps, round each human player on foot with a loaded weapon out (not a bot: the people fear YOU; not in the sewer, the water, on a rail): the
// calm passers-by (fala_strachu.js falaCalm — no cop, crew, dog, scooter rider, driver) within the row's reach who see him (a clear line, stim.js
// stimClear) — each looked at once per GROZA.cool steps (one choice by peds_react.js hash3 of his place and the step, never a random stream).
// The first time in GROZA.tell steps, one line to you. The fists, and an empty weapon: nothing (as v280). The police's own fear of an armed wanted
// man (witness.js stepTownFear, ≥ 2 stars) stays as it was, on top of this.
// Cost: nothing while no human player holds a loaded weapon out; else one pass over the people (an axis test first) every GROZA.every steps.
const GROZA = { on: !!MAPCAP.city && CITYSW('groza', typeof FURKI_GROZA !== 'undefined' ? FURKI_GROZA : true), every: 6, cool: 360, tell: 3600, inne: 2,
  ranga: { pistol: 1, mg: 2, saw: 3, ray: 3, tesla: 3, flame: 4, rocket: 4 },   // (the fists — no weapon — 0; a gadget 0; a weapon not here: inne)
  rzad: [null,
    { r: 1.6, p: 0.45, jak: 'odejdz', t: 45, opis: 'pistolet: kto stoi tuż obok, odsuwa się i odchodzi szybkim krokiem' },
    { r: 2.6, p: 0.7, jak: 'odejdz', t: 75, opis: 'karabin: odsuwają się dalej i dłużej, szybkim krokiem' },
    { r: 3.6, p: 0.8, jak: 'panika', t: 70, krzyk: 0.12, opis: 'piła, promień, bomba Tesli: uciekają w panice, ktoś krzyknie' },
    { r: 5.2, p: 0.95, jak: 'panika', t: 100, krzyk: 0.35, opis: 'wyrzutnia, miotacz: panika na pół ulicy, krzyk' }],
  say: ['ludzie odsuwają się od Ciebie — widzą broń w Twojej ręce', 'ludzie uciekają na widok broni w Twojej ręce'] };
const GROZAN = { odejdz: 0, panika: 0, krzyk: 0, widzi: 0 };
function grozaRanga(P) {   // how dangerous the weapon in P's hand is: 0 the fists (none, or an empty one), a gadget; else its row's rank
  const k = P && P.weapon; if (!k || !(P.inv && P.inv[k] > 0) || typeof WEAPON !== 'object' || !WEAPON[k] || WEAPON[k].kind === 'gadget') return 0;
  if (P.form && P.form.f === 'zombie') return 0;   // v283 (D3084): a zombie's gun does not fire (objstep.js: fire 0) — the fists' rank: his bite scares (formy.js), not it (zmg5 K3)
  return GROZA.ranga[k] ?? GROZA.inne; }
const grozaCalm = (p) => (typeof falaCalm === 'function' ? falaCalm(p) : ['walk', 'cross', 'idle'].includes(p.mode)) && !p.crew && !p.driver && !p.lud;
function stepGroza(W) {   // sim.js tick, after the fear wave (F7): the people round a player with a weapon out
  if (!GROZA.on || W.cycle % GROZA.every || !W.peds.length) return; const c = W.cycle;
  for (const P of W.players) { if (P.bot || P.dead) continue; const f = P.foot; if (!f || f.sewer || f.swim || f.ride || f.roof || f.down > 0) continue;
    if (typeof FEAR === 'object' && (P.wanted || 0) >= FEAR.wanted) continue;   // v283 (D3091): wanted at FEAR.wanted his armed self is witness.js FEAR's — its panic
    // as v280 (z190 6.: GROZA's walk-off came first and one of the three only walked off)
    const rk = grozaRanga(P), R = rk ? GROZA.rzad[Math.min(rk, GROZA.rzad.length - 1)] : null; if (!R) continue; let n = 0;
    for (const p of W.peds) { const dx = p.x - f.x, dy = p.y - f.y; if (Math.abs(dx) > R.r || Math.abs(dy) > R.r) continue;
      if (c - (p.grozaC ?? -1e9) < GROZA.cool || !grozaCalm(p)) continue; const d = Math.hypot(dx, dy); if (d > R.r || d < 0.05) continue;
      if (typeof stimClear === 'function' ? !stimClear(f.x, f.y, p.x, p.y) : !clearLine(f.x, f.y, p.x, p.y)) continue;   // (he must see the weapon)
      p.grozaC = c; GROZAN.widzi++; if (hash3(p.x, p.y, c + 41) >= R.p) continue;   // (looked at once a while: some stay put)
      if (p.mate) p.mate.mate = null; p.mate = null; p.look = null; modeKeep(W, p);
      if (R.jak === 'panika') { if (!request(W, p, 'panic')) continue; p.from = [f.x, f.y]; p.timer = R.t; p.walking = true; p.osl = null; GROZAN.panika++;
        if (hash3(p.y, p.x, c + 43) < (R.krzyk || 0)) { W.sfx.push({ type: 'scream', x: p.x, y: p.y }); GROZAN.krzyk++; } }
      else { if (!request(W, p, 'flee')) continue; p.car = { st: { x: f.x, y: f.y } }; p.timer = R.t; GROZAN.odejdz++; }
      n++; }
    if (n && c - (P.grozaTold ?? -1e9) >= GROZA.tell) { P.grozaTold = c; event(W, 'ped', GROZA.say[rk >= 3 ? 1 : 0], P.id); } } }
const grozaStats = () => ({ ...GROZAN });   // (tests: the people who saw a weapon, walked off, ran, screamed)
