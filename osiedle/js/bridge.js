// @furki rank=500 core
// @furki export=DRAW,drawWater,gatesDown,stepDraw,drawGap,gateAhead,drawX,spanBoats,deckBusy
// furki sandbox — M3 / K4 (OWN): the drawbridge on the east bridge. Two leaves hinge at the quays and open the middle of the river.
// Cycle: open → warn (gates down, bells; the deck must clear) → lift → up → lower → open. AI cars stop at the gates (traffic.js);
// a leaf that is still low is a ramp (fast enough = you jump the gap), a steep one is a wall, the gap is water.
const DRAW = { open: 2400, warn: 90, lift: 100, up: 700, lower: 100, gate: 0.35, wallA: 0.45, jumpMin: 0.12, airK: 46, boatWait: 300 };
// (Z117 port, OWN: boatWait — how long a raised bridge waits for a boat still in its span before it comes down; then the boat is moved off it)
// v66: the span in its own frame (like the ferry): u along it (the estate: y, RIVER.y0 → y1), w across (x, the bridge street's line); the
// town's drawbridge spans the east arm along x (maps.js draw)
const DRF = MAPCAP.city && CITY.draw ? { ax: 'x', w: CITY.draw.at, q0: CITY.draw.q0, q1: CITY.draw.q1 } : { ax: 'y', w: null, q0: RIVER.y0, q1: RIVER.y1 };
const du = (x, y) => (DRF.ax === 'y' ? y : x), dwOf = (x, y) => (DRF.ax === 'y' ? x : y);
const drawX = () => (DRF.ax === 'y' ? bridgeX(RIVER.draw) : DRF.w), drawMid = () => (DRF.q0 + DRF.q1) / 2;
const LEAF = DRF.ax === 'y' ? ROAD / 2 : (DRF.q1 - DRF.q0) / 2;   // each leaf covers half the water
function drawInit(W) { W.draw = { phase: 'open', t: 0, a: 0, start: 600 }; }   // the first lift 600 c + the open time after the start
function onDrawRoad(x) { return Math.abs(x - drawX()) < ROAD / 2; }   // (the estate's street column)
const onDrawLine = (x, y) => Math.abs(dwOf(x, y) - drawX()) < ROAD / 2;   // v66: on the bridge street's line, either axis
function drawGap(W) { const a = W.draw ? W.draw.a : 0; return a <= 0 ? 0 : LEAF * (1 - Math.cos(a * Math.PI / 2)); }   // half-width of the open water between the tips
function drawWater(W, x, y) { return !!W && !!W.draw && onDrawLine(x, y) && Math.abs(du(x, y) - drawMid()) < drawGap(W); }
const gatesDown = (W) => !!W.draw && W.draw.phase !== 'open';
function deckBusy(W) { return W.veh.some((V) => onDrawLine(V.st.x, V.st.y) && V.sinkT == null && !(PORTON && V.t.boat) && du(V.st.x, V.st.y) + V.t.L / 2 > DRF.q0 - DRAW.gate + 0.05
  && du(V.st.x, V.st.y) - V.t.L / 2 < DRF.q1 + DRAW.gate - 0.05)   // any part of a car past a gate line (one waiting at the gate is not)
  || (MPFIX.on ? W.players.some((P) => spanFoot(P.foot)) : spanFoot(W.foot)); }   // (MPFIX: anyone on foot on the span — was the first player only)
const spanFoot = (f) => !!f && onDrawLine(f.x, f.y) && du(f.x, f.y) > DRF.q0 && du(f.x, f.y) < DRF.q1;
function drawSay(W, t) { const m = drawMid(), w = drawX(); eventNear(W, 'wanted', t, DRF.ax === 'y' ? w : m, DRF.ax === 'y' ? m : w, FEEDLOK.near.draw, FEEDLOK.draw); }   // Z336 (D1466):
// only to those near the bridge, each line once in 5 minutes (it was told to everybody on the board, 9 times in 10 minutes)
function stepDraw(W) {
  const D = W.draw; if (!D) return; if (W.drawForce) { Object.assign(D, W.drawForce); return; }   // tests and M5 set the state directly
  D.t++;
  if (D.phase === 'open' && D.t >= (D.start || DRAW.open)) { D.phase = 'warn'; D.t = 0; D.start = 0; drawSay(W, 'most zwodzony idzie w górę — szlabany w dół, kto nie zdąży, ten pływa'); }
  else if (D.phase === 'warn' && D.t >= DRAW.warn && !deckBusy(W)) { D.phase = 'lift'; D.t = 0; }
  else if (D.phase === 'lift') { D.a = Math.min(1, D.t / DRAW.lift); if (D.t >= DRAW.lift) { D.phase = 'up'; D.t = 0; } }
  else if (D.phase === 'up' && D.t >= DRAW.up && !(PORTON && D.t < DRAW.up + DRAW.boatWait && spanBoats(W).length)) { D.phase = 'lower'; D.t = 0; if (PORTON) clearSpan(W); }
  else if (D.phase === 'lower') { D.a = Math.max(0, 1 - D.t / DRAW.lower); if (PORTON) clearSpan(W);   // (Z117 port: no boat under it)
    if (D.t >= DRAW.lower) { D.phase = 'open'; D.t = 0; D.a = 0; drawSay(W, 'most zwodzony opuszczony — szlabany w górę, jazda'); } }
  if (D.phase === 'warn' && D.t % 16 === 0) { const m = (DRF.q0 + DRF.q1) / 2, w = drawX();   // (zobserw, D1442: the bell rings AT the bridge — sound.js sndFar)
    W.sfx.push({ type: 'bell', x: DRF.ax === 'y' ? w : m, y: DRF.ax === 'y' ? m : w }); }
}
// Z117 port (OWN): the town's boats under the raised span — the bridge waits for them (DRAW.boatWait) and never comes down on a hull: one still
// there is moved off the deck's band to the nearer side, its speed gone, at every step of the lowering (the span is no water then: swim.js
// keepAfloat); a boat never holds the gates (deckBusy) — one locked in the lowered deck used to keep them down for good
const spanBoats = (W) => W.veh.filter((V) => V.t.boat && V.sinkT == null && Math.abs(dwOf(V.st.x, V.st.y) - drawX()) < ROAD / 2 + V.t.L / 2 + 0.1
  && du(V.st.x, V.st.y) > DRF.q0 && du(V.st.x, V.st.y) < DRF.q1);
function clearSpan(W) { for (const V of spanBoats(W)) { const s = Math.sign(dwOf(V.st.x, V.st.y) - drawX()) || 1, w = drawX() + s * (ROAD / 2 + V.t.L / 2 + 0.15);
  if (DRF.ax === 'y') V.st.x = w; else V.st.y = w; V.st.v = 0; } }
function gateAhead(W, V) {   // distance from the car's centre to the gate in front of it, while the gates are down; null otherwise
  if (!gatesDown(W) || !onDrawLine(V.st.x, V.st.y)) return null; const h = ((V.st.heading % 360) + 360) % 360, u = du(V.st.x, V.st.y);
  const fwd = DRF.ax === 'y' ? h < 45 || h > 315 : h > 45 && h < 135, back = DRF.ax === 'y' ? h > 135 && h < 225 : h > 225 && h < 315;   // towards +u / −u
  if (fwd && u < DRF.q0) return DRF.q0 - DRAW.gate - u; if (back && u > DRF.q1) return u - (DRF.q1 + DRAW.gate); return null;
}
function leafStep(W, V) {   // one vehicle at the drawbridge's leaves (MP3: also the guest's predicted car)
  const D = W.draw; if (!D) return; const mid = drawMid();
  if (V.air && jumpAir(W, V)) return;   // Z386 (zport, D530): a flight's step and its landing (jump.js; JUMP off — as below)
  if (V.air) { V.air.t++; if (V.air.t >= V.air.T) { const wet = V.air.water; V.air = null; W.shake = Math.max(W.shake, wet ? 3 : 6); wstrzas(W, wet ? 3 : 6, V);   // Z97: off the quay — a splash
    if (wet) { W.splats.push({ x: V.st.x, y: V.st.y, r: 0.5, col: 'rgba(200,230,240,0.5)', ripple: W.cycle }); while (W.splats.length > 60) W.splats.shift(); W.flashes.push({ x: V.st.x, y: V.st.y, r: 1.1, a: 0.5, t: 6 }); }
    else W.sfx.push({ type: 'wall', u: 0.1 }); } return; }
  if (D.a <= 0 || !onDrawLine(V.st.x, V.st.y) || V.sinkT != null || (PORTON && V.t.boat)) return;   // (Z117 port: a boat sails through the open span)
  const off = du(V.st.x, V.st.y) - mid, pOff = V.prev ? du(V.prev[0], V.prev[1]) - mid : off, onLeaf = Math.abs(off) < LEAF;
  const towards = (pOff || off) * (DRF.ax === 'y' ? Math.cos(V.st.phi * D2R) : Math.sin(V.st.phi * D2R)) < 0;   // judged from where it came from
  const ca = Math.abs(Math.cos(V.st.heading * D2R)), sa = Math.abs(Math.sin(V.st.heading * D2R)), hy = DRF.ax === 'y' ? ca * V.t.L / 2 + sa * V.t.W / 2
    : sa * V.t.L / 2 + ca * V.t.W / 2, nose = Math.abs(off) - hy;   // the half-extent along the span
  if (!towards || nose >= LEAF) return;
  // Z71: a steep leaf is a wall for the whole car, not just its centre (the nose used to hang over the water)
  if (D.a > DRAW.wallA && V.prev) { V.st.x = V.prev[0]; V.st.y = V.prev[1]; setVel(V.st, 0, 0); W.sfx.push({ type: 'wall', u: 0.2 }); return; }
  // Z71 (OWN): too slow to jump, a car on a low leaf stops at its tip instead of rolling off into the gap
  if (V.st.v < DRAW.jumpMin && drawGap(W) > 0.05 && nose < drawGap(W) + 0.02 && V.prev) { V.st.x = V.prev[0]; V.st.y = V.prev[1]; setVel(V.st, 0, 0); return; }
  if (!onLeaf) return;
  const gap = drawGap(W), crossed = Math.abs(pOff) >= gap - 0.02 && (Math.abs(off) < gap + 0.05 || Math.sign(off) !== Math.sign(pOff));
  if (crossed && V.st.v >= DRAW.jumpMin) {   // crossed the tip this cycle with speed: off the ramp (a fast car skips the edge in one step)
    if (DRF.ax === 'y') V.st.y = mid + Math.sign(pOff || off) * gap; else V.st.x = mid + Math.sign(pOff || off) * gap;   // take off from the tip
    const T = Math.round(DRAW.airK * V.st.v * Math.sin(D.a * Math.PI / 2));
    if (T > 2) { V.air = { t: 0, T }; const Q = carOf(W, V, true); if (Q) event(W, 'hit', 'skok nad mostem zwodzonym!', Q.id); } }   // (D970: any player)
}
function stepLeaves(W) {   // a car driving onto a leaf: low leaf = ramp (jump), steep leaf = wall; airborne cars fly on and land
  const D = W.draw; if (!D) return; const mid = drawMid();
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; leafStep(W, V); }
  for (let j$0 = 0, A$0 = MPFIX.on ? W.players.map((P) => P.foot) : [W.foot]; j$0 < A$0.length; j$0++) { const f = A$0[j$0];
    leafFoot(W, f, mid); }   // (MPFIX: everyone on foot — was the first player only)
}
function leafFoot(W, f, mid = drawMid()) {   // Z71: on foot too — a steep leaf holds you back from the gap (MP3: also the guest's predicted walk)
  if (W.draw && W.draw.a > DRAW.wallA && f && !f.swim && onDrawLine(f.x, f.y) && Math.abs(du(f.x, f.y) - mid) < LEAF + 0.12) {
    const u = mid + Math.sign(du(f.x, f.y) - mid || -1) * (LEAF + 0.12); if (DRF.ax === 'y') f.y = u; else f.x = u; } }
