// furki sandbox — Z124 (MANIFEST-AI §4.5 „Świadkowie”, D37, OWN): in the town a killing or a run-over with no police in sight raises the
// wanted level only when somebody saw it and phones it in. Up to three passers-by within 7 b with a clear line of sight become witnesses;
// each calls after 60–160 steps — the time is a hash of the step and his place, not a draw, so nobody else's randomness moves — with a
// phone over his head for the last 40 steps (view_hud.js); if he is still alive when he gets through, the level rises by one. Catch him
// first and nobody reports it. The estate keeps S5's observed 1 killing in 4 (the manifest: there the model replaces the draw only once it
// reproduces 25% ± 6 pp).
const WIT = { see: 7, n: 3, min: 60, max: 160, phone: 40 };
const WITLESS = ['dead', 'gone', 'carried', 'swim', 'cop', 'burning'];
const witHash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
function witnessCrime(W, kind, x, y, P) {   // marks the witnesses of a crime; returns how many there are
  const seen = W.peds.filter((p) => !WITLESS.includes(p.mode) && !p.cop && !p.wit).map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) }))
    .filter((q) => q.d < WIT.see && q.d > 0.05 && clearLine(q.p.x, q.p.y, x, y)).sort((a, b) => a.d - b.d).slice(0, WIT.n);
  for (const { p } of seen) p.wit = { by: P.id, kind, x, y, at: W.cycle + WIT.min + Math.floor(witHash(W.cycle, p.x * 31.7 + p.y) * (WIT.max - WIT.min)) };
  return seen.length;
}
function stepWitnesses(W) {   // once a step (police.js stepPolice): a witness who gets through reports
  for (const p of W.peds) { if (!p.wit) continue; if (WITLESS.includes(p.mode)) { p.wit = null; continue; } if (W.cycle < p.wit.at) continue;   // (dead, in the water)
    const P = W.players.find((Q) => Q.id === p.wit.by), k = p.wit.kind; p.wit = null;
    if (P && !P.dead) raiseWanted(W, 1, k === 'runover' ? 'świadek zgłosił potrącenie (Z124)' : 'świadek zgłosił zabójstwo (Z124)', P); }
  stepTownFear(W);
}
// AI-P6 (manifest §4.5 „Inne reakcje pieszych”, OWN): in the town people keep away from an armed player the police are after — within
// 3 b of one on foot with a loaded gun at wanted 2 or more they run from him — and a police car racing by in a chase (its siren on)
// sends a walker who is crossing the street running off it. Every 5 steps; the estate's people are unchanged.
const FEAR = { wanted: 2, r: 3, t: 60, siren: 2.5, sirenV: 0.08, every: 5 };
const fearRun = (p, x, y, t) => { if (p.mate) p.mate.mate = null; p.mode = 'panic'; p.from = [x, y]; p.timer = t; p.mate = null; p.look = null; };
function stepTownFear(W) {
  if (W.cycle % FEAR.every) return;
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || (P.wanted || 0) < FEAR.wanted || !P.weapon || !(P.inv[P.weapon] > 0)) continue;
    for (const p of W.peds) if (CALM.has(p.mode) && !p.scoot && !p.cop && Math.hypot(p.x - f.x, p.y - f.y) < FEAR.r) fearRun(p, f.x, f.y, FEAR.t); }
  for (const V of W.veh) { if (!V.cop || V.cop.mode !== 'chase' || V.st.v < FEAR.sirenV) continue;
    for (const p of W.peds) if (p.mode === 'cross' && Math.hypot(p.x - V.st.x, p.y - V.st.y) < FEAR.siren) fearRun(p, V.st.x, V.st.y, FEAR.t / 2); }
}
const phoning = (W, p) => !!p.wit && W.cycle >= p.wit.at - WIT.phone;   // the phone over his head (view_hud.js)
// AI-P6 (manifest §4.5 „carOnPavement”, OWN D68): in the town a player's car on the pavement that made someone jump aside gets his
// fist — when the jump is over he stands 45 steps facing where the car was, shaking his fist with a shout (view_hud.js; the guests get
// it by his mode), then walks on. A traffic car on the pavement, or the road, gets only the jump; the estate's people are unchanged.
const SHAKE = { t: 45 };
function angryAt(p, V, isPlayer) { p.angry = isPlayer && onPavement(V.st.x, V.st.y) ? { x: V.st.x, y: V.st.y } : null; }   // (collide.js, at the jump)
function shakeFist(p) { const a = p.angry; p.angry = null; p.mode = 'shake'; p.timer = SHAKE.t; p.walking = false; p.h = Math.atan2(a.x - p.x, a.y - p.y) / D2R; }
// AI-T4 (manifest §4.7 „Wrak lub pożar w promieniu 4 bl”, OWN D72): in the town a driver passing within 4 b of a wreck or a burning car
// slows to 60% of his speed to look — the traffic thickens round an accident. The estate's drivers are unchanged (its trace).
const GAWK = { r: 4, k: 0.6, smoke: 0.7, hazard: 300 };   // (v139: a smoking car at 70%, hazard lights 10 s after a crash)
const gawkSlow = (W, V) => (W.veh.some((U) => U !== V && U.sinkT == null && (U.state === 'wreck' || U.flameT > 0 || U.burnT > 0 || U.onFire > 0)
  && Math.abs(U.st.x - V.st.x) < GAWK.r && Math.abs(U.st.y - V.st.y) < GAWK.r && Math.hypot(U.st.x - V.st.x, U.st.y - V.st.y) < GAWK.r) ? GAWK.k : 1);
// AI-T4 (§4.7 „Stłuczka”, „Uszkodzenie (dym)”, OWN D73): in the town a traffic car in a real crash puts its hazard lights on for 10 s
// (collide.js hitVehicles), and one that smokes drives at 70% with them on (traffic.js) — view_actors.js flashes its four corners.
const hazardOn = (W, V) => W.cycle < (V.hazUntil || 0) || (CITY && !!V.ai && V.state === 'smoke');
