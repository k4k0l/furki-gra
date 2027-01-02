// @furki rank=1048 core
// furki sandbox — stepWater and playerWater, the vehicles and the players in the water (moved word for word out of sim.js in v282, D2781: sim.js
// back under 64 KB after the v282 merges; no behaviour change — classic-script functions, called at run time by sim.js tick; SINK stays in sim.js). No DOM.
function stepWater(W) {   // the vehicles in the water (once a cycle); MP1 S6: each player's own part in playerWater
  for (const V of W.veh) {
    if (V.t.boat) continue;   // K6: boats float
    if (V.sinkT == null && !V.air && !V.flewOff && V.st.v > 0.08 && V.prev && inWater(V.st.x, V.st.y) && !inWater(V.prev[0], V.prev[1])) {   // Z97 (OWN): off the quay at speed
      V.air = { t: 0, T: Math.round(3 + 6 * V.st.v), water: true }; V.flewOff = true; continue; }   // it flies on and drops a level (the quay is one up, Z46), then sinks
    if (V.sinkT == null && !V.air && (inWater(V.st.x, V.st.y) || drawWater(W, V.st.x, V.st.y))) {   // M3: the open gap of the drawbridge is water too
      V.sinkT = 0; V.state = 'wreck'; V.flameT = 0; V.burnT = 0; V.alarmT = 0; V.stuckGas = false; if (V.ai) { lockDrop(W, V); V.ai = null; } W.sfx.push({ type: 'splash' });
      const D = W.players.find((Q) => !Q.foot && V === Q.car && !Q.dead); if (D) startSwim(W, V.st.x, V.st.y, V.st.heading, D); /* K6: you get out of the sinking car and swim */ else event(W, 'hit',
        `${V.t.name.split(' ')[0]} wpadło do rzeki`); }
    if (V.sinkT != null && V.sinkT < SINK) { V.sinkT++; V.st.v *= 0.85; V.st.w = 0; }
  }
  for (const P of W.players) playerWater(W, P);
  if (MAPCAP.city) { cityWaterPeds(W); if (W.buoys) stepBuoys(W); }   // Z134: once a step in the town; Z117 port: the mouths' buoys
}
function playerWater(W, P) {   // S6: a player who walked into the water swims (Z354, D549: not one up over it — on a gangway, a deck, a roof)
  const f = P.foot, up = !!f && (!!f.stair || !!f.roof || !!f.zjazd);   // (Z385: in the chute or flying off it — over the water, not in it)
  if (f && !up && !P.dead && !P.entering && !f.swim && !f.sewer && (inWater(f.x, f.y) || drawWater(W, f.x, f.y))) startSwim(W, f.x, f.y, f.heading, P);
  stepSwim(W, P); }   // K6: swimming instead of instant drowning
