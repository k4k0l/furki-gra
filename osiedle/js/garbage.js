// @furki rank=730 core
// @furki export=GARB,stepToggle
// furki sandbox — K27 (OWN): garbage trucks. Now and then a truck leaves the dump (the scrapyard gate) on a round of the bins: it stops
// beside each bin (nearest first), empties it — the rubbish lying around the bin goes in too — and drives back in. On foot, the
// door key (E) beside its back makes you ride the rear step; E again and you hop off behind it.
const GARB = { every: [4000, 7000], work: 70, pick: 1.6, step: 0.5, firstAt: 1500 };
Object.assign(VT, { GARB: { name: 'śmieciarka', p: 'C', L: 1.45, W: 0.56, col: 'garb', m: 3.2, garb: true, drive: 'rwd' } });
SVC.work.garb = GARB.work;
function garbRound(W) {   // a round: the bins, nearest first from the dump
  if (W.garbT == null) W.garbT = GARB.firstAt; if (--W.garbT > 0 || W.veh.some((V) => V.t.garb)) return;
  W.garbT = GARB.every[0] + W.R() * (GARB.every[1] - GARB.every[0]); const B = W.bases.junk; let at = [B.gx, B.gy]; const left = (W.props || []).filter((q) => q.kind === 'bin' && !q.gone), order = [];
  while (left.length) { left.sort((a, b) => Math.hypot(a.x - at[0], a.y - at[1]) - Math.hypot(b.x - at[0], b.y - at[1])); const b = left.shift(); order.push(b); at = [b.x, b.y]; }
  const first = order.find((b) => callEdge(b.x, b.y, 'garb')); if (!first) return; const c = addCall(W, 'garb', first.x, first.y); if (c) { c.bins = order; c.binI = order.indexOf(first); }
}
function garbEmpty(W, V) {   // at a bin: empty it and pick up the rubbish around it; then on to the next bin, or home
  const S = V.svc, c = S.call, b = c.bins[c.binI]; if (!b) return;
  for (const q of W.props) if (!q.gone && q.kind === 'trash' && Math.hypot(q.x - b.x, q.y - b.y) < GARB.pick) { q.gone = true; W.garbage = (W.garbage || 0) + 1; }
  b.trash = 6; b.w = 0; W.binsEmptied = (W.binsEmptied || 0) + 1; c.emptied = (c.emptied || 0) + 1; W.sfx.push({ type: 'knock' });
  for (let k = c.binI + 1; k < c.bins.length; k++) { const n = c.bins[k], e = !n.gone && callEdge(n.x, n.y, 'garb'); if (!e) continue;   // the next bin
    c.binI = k; c.x = n.x; c.y = n.y; c.edges = e; c.edge = pickEdge(S.base, c) || e[0]; S.phase = 'out'; S.moved = false; S.near = 0; V.ai.yieldT = 0; V.ai.stopT = 0; V.ai.trip = null; return true; }
  return false;
}
function stepRide(W, P) {   // the rear step: you ride along until you hop off (E) or the truck is gone (Z232: P — whose; none — every player's: zmpgracz, D970)
  if (P === undefined) { for (const Q of eachP(W)) stepRide(W, Q); return; }
  const f = P && P.foot; if (!f || !f.step) return; const V = f.step;
  if (!W.veh.includes(V) || V.state === 'wreck' || V.sinkT != null || f.down > 0) { f.step = null; return; }
  const a = V.st.heading * D2R; f.x = V.st.x - Math.sin(a) * (V.t.L / 2 + 0.12); f.y = V.st.y - Math.cos(a) * (V.t.L / 2 + 0.12); f.heading = V.st.heading; f.walking = false;
}
function stepToggle(W, P = W.players[0]) {   // E on foot beside a garbage truck's back: on or off the rear step (null: not this; Z232: P — whose)
  const f = P && P.foot; if (!f) return null;
  if (f.step) { const V = f.step, a = V.st.heading * D2R; f.step = null; [f.x, f.y] = pushOutCircle(V.st.x - Math.sin(a) * (V.t.L / 2 + 0.45), V.st.y - Math.cos(a) * (V.t.L / 2 + 0.45), 0.1, W);
    event(W, 'door', 'zeskakujesz ze stopnia śmieciarki', MPSYM.on ? P.id : undefined); return true; }   // (D970: to the one who hopped off)
  const V = W.veh.find((U) => { if (!U.t.garb || U.state === 'wreck') return false; const a = U.st.heading * D2R; return Math.hypot(U.st.x - Math.sin(a) * (U.t.L / 2 + 0.12) - f.x, U.st.y - Math.cos(a) * (U.t.L / 2 + 0.12) - f.y) < GARB.step; });
  if (!V) return null; f.step = V; event(W, 'door', 'wskakujesz na tylny stopień śmieciarki', MPSYM.on ? P.id : undefined); return true;
}
