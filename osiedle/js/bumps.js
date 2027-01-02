// @furki rank=590 core
// @furki export=PROGI,BUMPS,bumpsOf,bumpsNear,bumpWheels,bumpCross,bumpCrossed,bumpSlow
// furki — Z302 (Michał 19.12: „Na małych uliczkach trzeba dodawać PROGI ZWALNIAJĄCE”; docs/design/fizyka-aut.md F5, D267, OWN): speed bumps
// on a board's small streets, by its data (`bumps: { kinds, gap }` — the districts that get them; MAPCAP.bumps). Laid out once from the streets:
// on every one-way and two-way street (no avenue, no ring, no bridge, no flyover, no slip) between two junctions, a bump every ~gap b
// (evenly, at least `junc` b off either junction), where the district at that point is one of the data's kinds (a residential one). A bump is
// a raised strip across the whole street, `wd` b along it. A wheel rolling over it (wheels.js dynStep → bumpCross: every vehicle under the
// physics, the host and the guest's prediction alike): the car loses lose · v² a wheel, a wheel crossing alone (the street taken at an angle)
// kicks its nose aside (yaw · v² °); over `hop` b/c it bottoms out — sparks under it, damage +dmg (the host's), a thump (the driver's screen
// shakes). The body bounces on its springs (view_susp.js, bumpCrossed: every drawn car, rails too). Traffic on its rails slows to `slow` b/c
// `look` b before a bump until its tail is over (traffic.js targetSpeed → bumpSlow). The bus's and the services' units slow too (OWN: the
// design's „not on the bus's routes” would need the routes as data — the town's buses roam; noted in D267). Always on
// where a board has them (its switch PROGI went in D363); ?kola=0 leaves the bumps whole (dynStep crosses them before it looks at KOLA).
// The drawing: view_susp.js drawBumps (yellow and black stripes, a warning sign by the kerb before each, both ways).
const PROGI = { on: !!MAPCAP.bumps, gap: 12, junc: 4, wd: 0.3, slow: 0.12, look: 3,
  hop: 0.35, dmg: 0.03, lose: 0.05, yaw: 6, cell: 8 };
function bumpsOf(M) {   // the bumps of a board: { hz, c (the street's line), t (along it), w (the street's width), x, y }
  const B = M && M.bumps, out = []; if (!B || !CITYNET) return out; const kinds = B.kinds || [], gap = B.gap || PROGI.gap;
  const kindAt = (x, y) => ((M.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1) || {}).kind;
  for (const R of CITYRUNS) { const o = R.o, cls = o.cls || 'two'; if ((cls !== 'one' && cls !== 'two') || o.med || o.fly || o.bridge || o.slip) continue;
    const L = CITYNET.lines.get(R.hz ? 'h' + R.c : 'v' + R.c) || [], at = L.map((N) => (R.hz ? N.x : N.y)).filter((t) => t > R.a - 0.01 && t < R.b + 0.01);
    const cuts = [...new Set([R.a, ...at, R.b])].sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i++) { const s0 = cuts[i] + PROGI.junc, s1 = cuts[i + 1] - PROGI.junc, len = s1 - s0; if (len < 2) continue;
      const n = Math.max(1, Math.floor(len / gap));
      for (let k = 0; k < n; k++) { const t = s0 + len * (k + 0.5) / n, [x, y] = R.hz ? [t, R.c] : [R.c, t];
        if (!kinds.includes(kindAt(x, y)) || (typeof inWater === 'function' && inWater(x, y))) continue; out.push({ hz: R.hz, c: R.c, t, w: R.w, x, y }); } } }
  return out; }
const BUMPS = PROGI.on ? bumpsOf(CITY) : [];
// z231 (v251, the town's step with 4 players): a cell's key a number, not a string made 9 times a car a step (the same cells, the same order)
const bkey = (i, j) => (i + 32768) * 65536 + (j + 32768);
const BUMPG = new Map(); for (const b of BUMPS) { const k = bkey(Math.floor(b.x / PROGI.cell), Math.floor(b.y / PROGI.cell)); if (!BUMPG.has(k)) BUMPG.set(k, []); BUMPG.get(k).push(b); }
function bumpsNear(x, y) {   // the bumps in the 3 × 3 cells round a point
  const i = Math.floor(x / PROGI.cell), j = Math.floor(y / PROGI.cell), out = [];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = BUMPG.get(bkey(i + a, j + b)); if (L) out.push(...L); } return out; }
function bumpWheels(s0, st, t) {   // the wheels (0 FL, 1 FR, 2 RL, 3 RR) that rolled over a bump between two poses of a vehicle of type t
  if (!BUMPS.length) return null; const near = bumpsNear(st.x, st.y); if (!near.length) return null;
  const P0 = wheelsAt(s0, t), P1 = wheelsAt(st, t), out = [];
  for (let i = 0; i < 4; i++) for (const b of near) { const u0 = b.hz ? P0[i][0] : P0[i][1], u1 = b.hz ? P1[i][0] : P1[i][1], q = b.hz ? P1[i][1] : P1[i][0];
    if (Math.abs(q - b.c) < b.w / 2 && (u0 - b.t) * (u1 - b.t) <= 0 && u0 !== u1) { out.push(i); break; } }
  return out.length ? out : null; }
function bumpCross(V, s0, W) {   // wheels.js dynStep: a vehicle under the physics over a bump (W null: the guest's prediction — the motion only)
  const st = V.st, hit = bumpWheels(s0, st, V.t); if (!hit) return; const v = st.v;
  for (const i of hit) st.v *= 1 - PROGI.lose * v * v;   // (each wheel a little)
  for (const ax of [[0, 1], [2, 3]]) { const a = hit.includes(ax[0]), b = hit.includes(ax[1]); if (a !== b) st.heading += (a ? 1 : -1) * PROGI.yaw * v * v; }   // (one side of
  // an axle first: the street taken at an angle — the bump kicks that side up, the nose turns away from it)
  if (!W || v < PROGI.hop) return; const a = st.heading * D2R, axle = hit[0] < 2 ? 1 : -1;
  for (let k = 0; k < 3; k++) W.sparks.push({ x: st.x + Math.sin(a) * axle * V.t.L * 0.3, y: st.y + Math.cos(a) * axle * V.t.L * 0.3, vx: (k - 1) * 0.03, vy: -Math.cos(a) * 0.04, t: 0 });
  W.sfx.push({ type: 'wall', u: 0.12 }); if (typeof damage === 'function') damage(W, V, DMG.u0 + PROGI.dmg / 2 * Math.sqrt(V.t.m) / DMG.k);   // (+dmg over two axles)
  if (W.players && W.players.some((Q) => Q.car === V && !Q.foot)) W.shake = Math.max(W.shake || 0, 3); wstrzas(W, 3, V); }
function bumpCrossed(s0, st, t) {   // view_susp.js: a drawn vehicle rolled over a bump since its last drawn step → { u: its speed, pitch: −1 front, +1 rear }
  const hit = bumpWheels(s0, st, t); if (!hit) return null; return { u: Math.hypot(st.x - s0.x, st.y - s0.y), pitch: hit[0] < 2 ? -1 : 1 }; }
function bumpSlow(V) {   // traffic.js railStep: a car on its rails slows for a bump ahead of its nose (`look` b; on a turn's arc too) until its tail is over
  if (!BUMPS.length || !V.ai) return Infinity; const st = V.st, a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], hl = V.t.L / 2;
  const i = Math.floor(st.x / PROGI.cell), j = Math.floor(st.y / PROGI.cell);   // (v251: the cells walked here, no list made — any bump ahead gives the same answer)
  for (let ca = -1; ca <= 1; ca++) for (let cb = -1; cb <= 1; cb++) { const L = BUMPG.get(bkey(i + ca, j + cb)); if (L) for (const b of L) {
    const dx = b.x - st.x, dy = b.y - st.y, s = dx * f[0] + dy * f[1], q = Math.abs(dx * f[1] - dy * f[0]);
    if (q < b.w / 2 && s > -hl - 0.3 && s < PROGI.look + hl) return PROGI.slow; } }
  return Infinity; }
