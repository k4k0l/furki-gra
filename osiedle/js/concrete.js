// @furki rank=770 core
// @furki export=CONC
// furki sandbox — K36 / K35 / F4 (OWN): the concrete mixer and fresh concrete. The mixer carries a finite load; on a sharp turn some
// sloshes out of its chute. Taken over, the action key (H) opens the chute: on the move it lays a long thin strip, standing still a deep
// puddle that spreads with a thinner rim; the load refills at the cement works. Fresh concrete is a sticky surface: wheels drag and
// splash passers-by; a short stretch you cross on momentum, a strong undamaged car digs itself out, a weak or damaged one gets stuck
// (a tow call). Shoes, paws and wheels leave prints that stay once it has set.
const CONC = { load: 120, slosh: 2, sloshYaw: 7, strip: 0.16, stripEvery: 3, puddleMax: 1.1, grow: 0.006, set: 6000, drag: 0.9, stuckV: 0.02, stuckT: 60, splash: 0.9, refill: 2 };
Object.assign(VT, { MIX: { name: 'betoniarka', p: 'C', L: 1.4, W: 0.56, col: 'mix', m: 3.4, mix: true, drive: 'rwd' } });
const wetAt = (W, x, y) => (W.concrete || []).find((b) => b.wet > 0 && Math.hypot(b.x - x, b.y - y) < b.r);
function pour(W, x, y, r, still) {   // a blob of fresh concrete (still: grow the puddle under the chute)
  W.concrete = W.concrete || []; const b = still && W.concrete.find((q) => q.puddle && q.wet > 0 && Math.hypot(q.x - x, q.y - y) < 0.3);
  if (b) { b.r = Math.min(CONC.puddleMax, b.r + CONC.grow * 6); b.wet = CONC.set; return b; }
  const n = { x, y, r, wet: CONC.set, puddle: !!still }; W.concrete.push(n); if (W.concrete.length > 600) W.concrete.shift(); return n;
}
function chuteAt(V) { const a = V.st.heading * D2R; return [V.st.x - Math.sin(a) * (V.t.L / 2 + 0.15), V.st.y - Math.cos(a) * (V.t.L / 2 + 0.15)]; }
function mixToggle(W, V) { if (V.load == null) V.load = CONC.load; V.chute = !V.chute; evDla(W, 'door', V.chute ? (V.load > 0 ? `zsyp otwarty — beton leci (${V.load})` : 'zsyp otwarty — pusto') : 'zsyp zamknięty', W.players.find((Q) => Q.car === V && !Q.foot)); }
function stepConcrete(W) {
  if (!kitNear(W, 'cement')) return;   // (Z379: a board's works and its concrete far from everyone — kit_town.js)
  W.concrete = W.concrete || []; W.prints = W.prints || [];
  for (const b of W.concrete) if (b.wet > 0) b.wet--;
  for (const V of W.veh) { if (!V.t.mix) continue; if (V.load == null) V.load = CONC.load; const [cx, cy] = chuteAt(V); if (V.svc) V.chute = V.svc.phase === 'work';   // on a crew's call: it pours at the site
    if (V.load > 0 && Math.abs(V.st.yaw || 0) * 57.3 > CONC.sloshYaw && V.st.v > 0.06 && W.cycle % 4 === 0) { pour(W, cx, cy, 0.14, false); V.load = Math.max(0, V.load - CONC.slosh); if (!V.sloshT || W.cycle - V.sloshT > 120) { V.sloshT = W.cycle; event(W, 'hit', 'betoniarka chlupnęła betonem na zakręcie'); } }
    if (V.chute && V.load > 0) { if (V.st.v > 0.01) { if (W.cycle % CONC.stripEvery === 0) { pour(W, cx, cy, CONC.strip, false); V.load--; } } else if (W.cycle % 4 === 0) { pour(W, cx, cy, 0.25, true); V.load--; } }
    const B = (W.bases && W.bases.cement) || W.kitCem; if (B && Math.hypot(V.st.x - B.lx, V.st.y - B.ly) < 2.5 && V.st.v < 0.02 && V.load < CONC.load) V.load = Math.min(CONC.load, V.load + CONC.refill); }   // refills at the cement works
  for (const V of W.veh) { if (V.air || V.sinkT != null || V.t.mix) continue; const b = wetAt(W, V.st.x, V.st.y); if (!b) { V.stuckC = 0; continue; }   // K35: wheels in fresh concrete
    const strong = ((V.t.p === 'B' || V.t.p === 'A') || V.t.crew || V.t.mix) && (V.dmg || 0) < 0.5; V.st.v *= strong ? 0.96 : CONC.drag;   // the cement works' own vans know fresh concrete (the crew van bogged down in the mixer's slop and was cleared away as a jam)
    if (W.cycle % 3 === 0) { const a = V.st.heading * D2R; W.prints.push({ x: V.st.x - Math.sin(a) * V.t.L * 0.3, y: V.st.y - Math.cos(a) * V.t.L * 0.3, h: V.st.heading, k: 'wheel' }); }
    if (V.st.v > 0.03) for (const p of W.peds) if (p.mode !== 'dead' && Math.hypot(p.x - V.st.x, p.y - V.st.y) < CONC.splash && !p.splashed) { p.splashed = W.cycle; p.col = 'grey'; }   // splashed passers-by
    if (!strong && V.st.v < CONC.stuckV) { if (++V.stuckC > CONC.stuckT && !V.stuck) { V.stuck = true; event(W, 'hit', `${V.t.name} ugrzęzło w betonie`); if (!V.towCalled) { V.towCalled = true; addCall(W, 'tow', V.st.x, V.st.y, V); } } } else V.stuckC = 0;
    if (V.stuck) { V.st.v = 0; if (V.ai) V.ai.hit = 40; } }
  const walkers = [...W.peds.filter((p) => p.mode !== 'dead' && p.walking !== false), ...eachP(W).filter((Q) => Q.foot && Q.foot.walking).map((Q) => Q.foot)];   // shoes and
  // paws (D970: every player's shoes — were the first player's only)
  if (W.cycle % 6 === 0) { for (const p of walkers) if (wetAt(W, p.x, p.y)) W.prints.push({ x: p.x, y: p.y, h: p.h ?? p.heading, k: 'shoe' }); for (const D of W.dogs || []) if (!D.dead && D.moving && wetAt(W, D.x, D.y)) W.prints.push({ x: D.x, y: D.y, h: D.h, k: 'paw' }); }
  if (W.prints.length > 800) W.prints.splice(0, W.prints.length - 800);
}
