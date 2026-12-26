// @furki rank=398 core
// @furki export=RAILTUN,TUNW?,TUNS?[],tunAt,tunHidden,tunBlocks,stepRailTun
// furki — Z305 K2 (Michał 19.12: „kolejka powinna też w którejś części schodzić pod ziemię! Takie »tunele« można by próbować przechodzić
// uważając na trzecią szynę i spiesząc się by nie rozjechał nas pociąg!”; D432, D433, OWN): the village branch's short tunnel under ulica Wiejska
// and the farmsteads (railx.js tunZ: the level along it). Covered from portal to portal (the world above it is the street and the yards, drawn
// as ever; a train goes into the dark mouth and comes out of the other), an open cut `cut` b long before each portal going down to its floor, held
// by two low retaining walls; you get into a cut only along the track from its ground end. Along the cuts and into the tunnel runs the third
// rail (THIRDRAIL.q3 off the middle line, on the side the data names): whoever steps on it — you on foot or a walker — is shocked for
// THIRDRAIL.T steps (the skeleton in the flashes, view_zap.js) and a charred body stays on the cut's floor. Inside the cover nobody walks in K2:
// each portal's headwall closes the mouth to people and cars (D433), the trains pass. A train in a cut hits as on the ground (railx.js trainBlow).
// Nothing here draws a number; the guest has it all from the step and the walkers' rows (upZ, zap: town.mjs).
const RAILTUN = { wall: 0.8, wallT: 0.12, head: 1.7, headT: 0.3, touch: 0.1, pin: true };   // wall: the retaining walls off the middle line;
// head: the headwall's half width; touch: how near the third rail's line is a touch (as THIRDRAIL.touch)
const tunBuild = (T) => { const [ax, ay, bx, by] = T.at, L = Math.hypot(bx - ax, by - ay), u = [(bx - ax) / L, (by - ay) / L];
  const n = [-u[1], u[0]], q3 = (T.side || 1) * THIRDRAIL.q3, C = RAILTUN, P = (k, q) => [ax + u[0] * k + n[0] * q, ay + u[1] * k + n[1] * q];
  const box = (k0, k1, q0, q1) => { const a = P(k0, q0), b = P(k1, q1); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; };
  const cuts = [[-T.cut, 0, -1], [L, L + T.cut, 1]];   // [k0, k1, the way out of the mouth along u]
  const blocks = [];
  for (const [k0, k1] of cuts) for (const s of [-1, 1]) blocks.push({ ...box(k0, k1, s * C.wall - C.wallT / 2, s * C.wall + C.wallT / 2), wall: true });
  blocks.push({ ...box(0, C.headT, -C.head, C.head), head: true, k: 0, out: -1 }, { ...box(L - C.headT, L, -C.head, C.head), head: true, k: L, out: 1 });
  return { ...T, L, u, n, q3, P, cuts, blocks, mid: P(L / 2, 0), far: L / 2 + T.cut + 3, portals: [{ k: 0, out: -1, at: P(0, 0) }, { k: L, out: 1, at: P(L, 0) }] }; };
const TUNS = RAILW ? (RAILW.tunnels || []).map(tunBuild) : [];   // Z348 (D491): every tunnel of the route — the village's, the metro's under Nadmorze
const TUNW = TUNS[0] || null;   // the village's (K2: its tests and scenes)
function tunAt(x, y) {   // a point against a tunnel: k along it from its first portal, q across (+ toward n), cut — in an open cut, cover — under
  // the cover, U — the tunnel (Z348: the first of them the point is by)
  for (const U of TUNS) { const [ax, ay] = U.at, k = (x - ax) * U.u[0] + (y - ay) * U.u[1], q = (x - ax) * U.n[0] + (y - ay) * U.n[1];
    if (Math.abs(q) > RAILTUN.head + 0.5 || k < -U.cut - 0.5 || k > U.L + U.cut + 0.5) continue;
    return { k, q, U, cut: (k >= -U.cut && k <= 0) || (k >= U.L && k <= U.L + U.cut), cover: k > 0 && k < U.L, z: k < 0 ? -U.deep * clamp(1 + k / U.cut, 0, 1)
      : k > U.L ? -U.deep * clamp(1 - (k - U.L) / U.cut, 0, 1) : -U.deep }; }
  return null; }
const tunHidden = (x, y) => { const a = tunAt(x, y); return !!a && a.cover && Math.abs(a.q) < RAILTUN.wall; };   // a train's point under the cover (the view)
const tunBlocks = () => TUNS.flatMap((U) => U.blocks);
const onRail3 = (a) => !!a && a.cut && Math.abs(a.q - a.U.q3) < RAILTUN.touch && Math.abs(a.q) < RAILTUN.wall;   // only in an open cut: over the cover is the street (D433)
function stepRailTun(W) {   // railx.js stepRailX: the walls and headwalls hold cars, you and the walkers; the third rail shocks whoever steps on it
  if (!TUNS.length) return; const blocks = tunBlocks();
  for (const V of W.veh) { if (V.sinkT != null || V.t.boat || V.air) continue; const st = V.st, r = V.t.L / 2 + 0.5;
    for (const B of blocks) { if (st.x < B.x0 - r || st.x > B.x1 + r || st.y < B.y0 - r || st.y > B.y1 + r) continue;
      const o = obb(V), m = sat(o.poly, rectPoly(B), [[1, 0], [0, 1], o.f, o.r]); if (m) { st.x += m.n[0] * (m.depth + 1e-4); st.y += m.n[1] * (m.depth + 1e-4); st.v *= 0.5; } } }
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || f.roof || f.ride || f.sewer || f.fall) continue; tunHold(f, 0.1);
    const a = tunAt(f.x, f.y); if (!P.zap && onRail3(a)) { P.zap = { t: 0 }; f.down = THIRDRAIL.T + 2; f.walking = false; W.sfx.push({ type: 'zap', to: P.id }); W.shake = Math.max(W.shake || 0, 6);
      event(W, 'hit', 'trzecia szyna w wykopie przed tunelem — porażenie!', P.id); } }   // (Z348: either tunnel's)
  for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'carried' || p.car) continue; if (p.zap && p.zap.tun) { pedZapStep(W, p); continue; }
    if (!TUNS.some((U) => Math.abs(p.x - U.mid[0]) <= U.far && Math.abs(p.y - U.mid[1]) <= U.far)) continue; tunHold(p, 0.08);
    const a = tunAt(p.x, p.y); if (p.upZ == null && onRail3(a)) { p.zap = { t: 0, tun: 1, x: p.x, y: p.y }; p.upZ = Math.min(-0.1, a.z); W.sfx.push({ type: 'zap' }); } }
  for (const b of W.bodies) { if (b.kind !== 'charred' || b.t0 == null || W.cycle - b.t0 > 2 || b.z !== RAIL.lv) continue; const a = tunAt(b.x, b.y);   // you shocked here:
    if (a && a.cut) b.z = Math.min(-0.1, a.z); } }   // thirdrail.js railZapPlayer laid your body at the deck's level — on the cut's floor
function tunHold(o, r) {   // one on foot out of a wall or a headwall, the shortest way (r: his body's half width)
  for (const U of TUNS) for (const B of U.blocks) { if (o.x < B.x0 - r || o.x > B.x1 + r || o.y < B.y0 - r || o.y > B.y1 + r) continue;
    const e = [[B.x0 - r - 1e-3, o.y], [B.x1 + r + 1e-3, o.y], [o.x, B.y0 - r - 1e-3], [o.x, B.y1 + r + 1e-3]]
      .reduce((a, b) => (Math.hypot(b[0] - o.x, b[1] - o.y) < Math.hypot(a[0] - o.x, a[1] - o.y) ? b : a)); o.x = e[0]; o.y = e[1]; } }
function pedZapStep(W, p) {   // a walker on the third rail: he shakes on the spot THIRDRAIL.T steps, then a charred body on the cut's floor — nobody's crime
  p.x = p.zap.x; p.y = p.zap.y; if (++p.zap.t < THIRDRAIL.T) return; const z = p.upZ; p.zap = null; p.upZ = undefined;
  if (!request(W, p, 'dead')) return; W.bodies.push({ x: p.x, y: p.y, h: p.h || 0, col: 'burnt', kind: 'charred', z, t0: W.cycle }); while (W.bodies.length > GORE.keep) W.bodies.shift();
  addCall(W, 'med', p.x, p.y); W.sfx.push({ type: 'kill' }); stimEmit(W, 'corpse', p.x, p.y, p.pid ?? null); event(W, 'kill', 'pieszy porażony prądem — trzecia szyna przed tunelem');
  W.respawn.push(90); }
