// @furki rank=1024 core
// @furki export=TAKT,taktC
// @furki switch=TAKT url=takt default=off z=Z231 v=v283 — TAKT=1: every 10-step system of the town on its own step of the 10 (off: all on cycle % 10 === 0)
// furki — v283perfB2 (Z231, the gate z231_rooms zatoka 8d): the step's beat. A dozen systems of the town did their bulk work once every 10 steps,
// all on the same step (W.cycle % 10 === 0) — that step cost ~1.1 ms more than the others and the gate's p95 sat on it. Each now keeps its own
// place in the 10 steps (TAKT.r: the step's residue it runs on), the same cadence and the same work, only not all at once:
//   taktC — the clock as system k sees it, W.cycle less its residue; its gates read that instead of W.cycle (all of them: a system with
//   a longer period inside, as zyStep's benches every 30, keeps the two together). TAKT=0 (?takt=0, FURKI_TAKT=0): every residue 0.
// v283perfC (1.01, Nucbox, perfC+fixB against the same with TAKT=1, z231 zatoka 8d, two rounds): p95 7.40 / 7.19 against 7.25 / 7.23 ms, the mean
// 5.54 / 5.45 against 5.60 / 5.57 — no gain: the residue-0 step lost most of its extra (laptop, seed 8: +800 → +300 µs), but the world it makes
// keeps ~4 % more cars and ~2 % more people round the players (every step dearer); mech_zawody zatoka's police chase 0 of 6 (4 of 6 off), the
// director's cost up (its actors 0.82 against 0.39). Kept, off by default, as a lever (?takt=1, TAKT=1 sh build_core.sh).
// Here too (moved from sim.js — its size): the town's walkers (cityPeds; the pavement spot cityPedSpot — world.js).
const TAKT = { on: CITYSW('takt', typeof FURKI_TAKT !== 'undefined' ? FURKI_TAKT : false),   // (v283perfC: off — measured, see below)
  r: { lud: 0, react: 3, oferta: 4, niep: 4, poj: 4, zycie: 5, deptak: 6, army: 6, peds: 8, pedsGo: 9, kit: 9, pitch: 9, gapie: 9 } };   // (lud: its eyes on their own steps
// — ludzie.js ludBorn; the first eye on 0 as before: all of it shifted, a park rider born on another step rode out of a narrow park, mech_ludzie zatoka)
const taktC = (W, k) => (TAKT.on && W.cycle >= 10 ? W.cycle - (TAKT.r[k] || 0) : W.cycle);   // (a residue r: the gate's % n === 0 on the steps ≡ r
// mod n; the first 10 steps as before — the world's first step does every system's work, as the tests and a new room expect)
function cityPeds(W) {   // sim.js stepPeds: the town's walkers — let go far out of sight (TAKT 'pedsGo'), born round the players ('peds')
  if (!W.players.length) return; const born = !(taktC(W, 'peds') % 10), go = !(taktC(W, 'pedsGo') % 10);
  if (born || go) cityPeds0(W, born, go); if (!(taktC(W, 'zycie') % 10)) zyStep(W);   // Z336 (zycie.js, D1468): the district's ambient pauses (ZYCIE off: none)
}
function cityPeds0(W, born, go) {
  const COLS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'], R = W.pR, nd0 = NEAR.d(W), D = new Float64Array(W.peds.length).fill(NaN),
    nd = (p, i) => (D[i] === D[i] ? D[i] : (D[i] = nd0(p.x, p.y)));   // (v283perfC: each one's distance once a step — pure, the same number)
  const live = born && W.peds.filter((p, i) => p.mode !== 'dead' && p.mode !== 'gone' && !(p.lud && !W.netRoom) && !p.ownBud && nd(p, i) < CITYPEDS.far);   // D74; D646; D1525
  if (go) W.peds = W.peds.filter((p, i) => nd(p, i) < CITYPEDS.gone || p.role || p.cop || p.dog || p.ven || p.busk || p.zawSpr || (p.rfix && p.mode === 'crewman')
    || p.mode === 'dead' || p.mode === 'carried'   // (M3, zawody.js: the thief a player chases stays till the chase ends; the distance first — pure reads)
    || !NEAR.out(W, p.x, p.y));   // (D437 rfix: the railway's crew at a barrier stays out of anyone's sight too — railfix.js fixStart)
  if (!born) return; const L = lifeEyes(W), want = Math.min(CITYPEDS.max, CITYPEDS.base + CITYPEDS.per * (L.length - 1)), first = !W.cityPeds; W.cityPeds = true;   // (Z356: L — oko.js)
  const F = PEDFAIR.on ? pedFair(W, live, want, first, L) : null;
  for (let k = 0; F ? F.more() : (first || k < 3) && live.length + k < want * ruralMean(W, 'peds'); k++) { const pk = F ? F.pick() : k % L.length, P = L[pk], me = posOf(W, P);   // Z230: peds_fair.js
    const s = first ? cityPedSpot(W, R, me, CITYPEDS.first, CITYPEDS.far, true) : cityPedSpot(W, R, me, CITYPEDS.near, CITYPEDS.far, false); if (F) F.got(pk, s); if (!s) continue;
    const rg = ringOf(s.l), dir = R() < 0.5 ? 1 : -1, next = dir > 0 ? (s.ci + 1) % 4 : s.ci;
    W.peds.push(paceBorn(W, { x: s.x, y: s.y, h: 0, spd: 0.056 + R() * 0.018, col: COLS[Math.floor(R() * COLS.length)], lot: s.l, dir, ci: next, tx: rg[next][0], ty: rg[next][1], mode: 'walk',
      timer: 0, cool: 0 })); }
}
