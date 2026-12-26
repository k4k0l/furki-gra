// @furki rank=2029 view
// furki — Z323 (D336; turn_yield.js): a scene of its own (PLAN-RAMY §3 pt 3). The case of v241 (zatoka, z300's scene, seed 3, c 3590): the
// crossing over Kurortowa's mouth east of the junction at (186, 180) — cars from the south turn right into it there; a walker set off over it
// from its north kerb, you stand on the corner beside him.
SCENY.push(...(({ me, stand, footOK }) => {
  const L = [], CX = 187.8, CY0 = 181.8, CY1 = 178.2;   // the crossing (from the north kerb to the south one)
  const walkerOn = (W) => W.peds.find((p) => p.z323 && p.mode === 'cross');
  L.push({ id: 'skret-pieszy', map: 'zatoka', zg: ['Z323'], night: false, title: 'Skręcające auto czeka na pieszego na przejściu',
    check: 'Stoisz na rogu przy skrzyżowaniu; obok pieszy właśnie wszedł na przejście przez ulicę, w którą auta z południa skręcają w prawo. '
      + 'Auto, które skręca, staje przed swoją linią (nie na środku skrzyżowania) i rusza dopiero, gdy pieszy przejdzie jego pas, także przy kolejnych zmianach świateł.',
    setup: (W) => { const f = stand(W, CX + 0.9, CY0 + 0.6, 180, { clear: 0 }); for (let k = 0; k < 3; k++) { tick(W, NOCTL); W.sfx.length = 0; }   // (the town fills round you)
      let best = null; for (const [l, byCi] of CITYCROSS) { const R = ringOf(l); (byCi || []).forEach((opts, ci) => { for (const o of opts || []) {
        const d = Math.hypot(R[ci][0] - CX, R[ci][1] - CY0) + Math.hypot(o.tx - CX, o.ty - CY1); if (!best || d < best.d) best = { d, l, ci, o, x: R[ci][0], y: R[ci][1] }; } }); }
      const p = W.peds.find((q) => q.mode === 'walk' && !q.dog && !q.role && !q.cop && !q.picked); if (!best || !p) return;
      Object.assign(p, { x: best.x, y: best.y, lot: best.l, ci: best.ci, mode: 'cross', back: [best.l, best.ci, best.x, best.y], tx: best.o.tx, ty: best.o.ty,
        cross: [best.o.l, best.o.ci], picked: true, z323: true, h: 180 }); f.heading = 180; },
    ok: (W) => footOK(W) && !!walkerOn(W) });
  return L;
})(SCENY.kit));
