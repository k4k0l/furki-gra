// @furki rank=760 core
// @furki export=CEM,crack,onPavement
// furki sandbox — K31 (OWN): the cement works and its road crew. Pavement slabs crack under heavy vehicles (the roller, a bus, the fire
// engine, the garbage or tow truck) driving on the pavement, and next to explosions; visible cracks gathering in one place report the
// stretch for repair (F7): the crew van comes out of the cement works, the crew puts cones round the spot and mends it (a lighter patch
// stays), then packs up and drives back. With no damage, now and then a planned job. Calling in a machine (the mixer) comes with K36.
const CEM = { heavy: 2.4, every: 20, need: 3, cluster: 2, work: 500, planned: [20000, 30000], blast: 1.8, cracksPerBlast: 4, keep: 200, keepPatch: 120 };
Object.assign(VT, { CREW: { name: 'ekipa remontowa', p: 'C', L: 1.2, W: 0.52, col: 'crew', m: 2.0, crew: true, drive: 'rwd' } });
Object.assign(BASE_DEF, { cement: { lot: [0, 0], face: 'S', dir: 'W', from: [1, 0], veh: 'CREW', name: 'CEMENTOWNIA', go: 'ekipa remontowa wyjeżdża z cementowni' } });
SVC.work.repair = CEM.work; SVC.work.pour = 120;
// zcost (v252, measured: on the zatoka's 208 lots the town's crack check — kit_town.js townCracks — spent ~9 µs a call in LOTS.find): the lots by
// a cell of LOTCELL.c b, a lot in every cell its box touches, in LOTS' order — a place's lot is the first of its cell's that holds it, as LOTS.find
const LOTCELL = { c: 8, n: -1 };
function lotCells() { const G = LOTCELL; G.n = LOTS.length; G.x0 = Math.min(...LOTS.map((q) => q.x0)); G.y0 = Math.min(...LOTS.map((q) => q.y0));
  G.nx = LOTS.length ? Math.floor((Math.max(...LOTS.map((q) => q.x1)) - G.x0) / G.c) + 1 : 0; G.ny = LOTS.length ? Math.floor((Math.max(...LOTS.map((q) => q.y1)) - G.y0) / G.c) + 1 : 0;
  G.cells = Array.from({ length: G.nx * G.ny }, () => []);
  LOTS.forEach((q, k) => { for (let j = Math.floor((q.y0 - G.y0) / G.c); j <= Math.floor((q.y1 - G.y0) / G.c); j++) for (let i = Math.floor((q.x0 - G.x0) / G.c); i <= Math.floor((q.x1 - G.x0) / G.c); i++) G.cells[j * G.nx + i].push(k); }); }
function lotAtXY(x, y) {   // the first lot (LOTS' order) with (x, y) inside — LOTS.find's, through the cells
  const G = LOTCELL; if (G.n !== LOTS.length) lotCells(); const i = Math.floor((x - G.x0) / G.c), j = Math.floor((y - G.y0) / G.c);
  if (!(i >= 0 && j >= 0 && i < G.nx && j < G.ny)) return undefined;
  for (const k of G.cells[j * G.nx + i]) { const q = LOTS[k]; if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) return q; } return undefined; }
function onPavement(x, y) {   // the pavement strip round a lot (not the building, not an open lot's middle)
  const l = lotAtXY(x, y); if (!l || FIXED.some((F) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) return false;
  { const D = l.dgCut && diagSeg(x, y); if (D) return Math.abs(dgSQ(x, y, D)[1]) > D.hw; }   // (Z225: on the diagonal avenue — its pavement, not its carriageway; diag.js)
  return Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < PAVE + 0.15;
}
function crack(W, x, y) { if (GATES.on && onDrive(W, x, y)) return;   // Z157: never on a base's driveway (gates.js)
  if (!onPavement(x, y) || (W.cracks || []).some((c) => Math.hypot(c.x - x, c.y - y) < 0.3)) return; (W.cracks = W.cracks || []).push({ x, y, h: W.R() * 180, t: W.cycle });
  if (W.cracks.length > CEM.keep) W.cracks.shift(); }   // Z231: a lone crack (no cluster to report) stayed for good — the last CEM.keep
function blastCracks(W, x, y) { const n0 = (W.cracks || []).length; for (let k = 0; k < 40 && (W.cracks || []).length - n0 < CEM.cracksPerBlast; k++) { const a = W.R() * Math.PI * 2, r = 0.4 + W.R() * CEM.blast; crack(W, x + Math.sin(a) * r, y + Math.cos(a) * r); } }   // (tries until it has its cracks or the pavement is out of reach)
function stepCement(W) {
  if (!W.bases || !W.bases.cement) return; W.cracks = W.cracks || [];
  if (W.cycle % CEM.every === 0) for (const V of W.veh) if (V.t.m >= CEM.heavy && V.st.v > 0.01 && !V.air && onPavement(V.st.x, V.st.y)) crack(W, V.st.x, V.st.y);   // heavy wheels on the slabs
  if (W.cycle % 100 === 0) for (const c of W.cracks) { if (c.reported) continue; const near = W.cracks.filter((o) => Math.hypot(o.x - c.x, o.y - c.y) < CEM.cluster);   // a stretch with visible cracks gets reported
    if (near.length >= CEM.need) { const cx = near.reduce((s, o) => s + o.x, 0) / near.length, cy = near.reduce((s, o) => s + o.y, 0) / near.length;
      if (addCall(W, 'repair', ...(GATES.on ? gateAside(W, cx, cy) : [cx, cy]))) near.forEach((o) => { o.reported = true; }); } }   // (Z157: aside of a door)
  if (W.planT == null) W.planT = CEM.planned[0] + W.R() * (CEM.planned[1] - CEM.planned[0]);   // with no damage: a planned job now and then
  if (--W.planT <= 0) { W.planT = CEM.planned[0] + W.R() * (CEM.planned[1] - CEM.planned[0]); const l = LOTS.filter((q) => !q.yard && !q.pitch)[Math.floor(W.R() * 10)];
    if (l) { const [x, y] = GATES.on ? gateAside(W, (l.x0 + l.x1) / 2, l.y0 + 0.3) : [(l.x0 + l.x1) / 2, l.y0 + 0.3];   // Z157: not in front of a door (gates.js)
    const c = addCall(W, 'repair', x, y); if (c) c.planned = true; } }
  for (const V of W.veh) { const S = V.svc; if (!V.t.crew || !S || S.phase !== 'work') continue; const c = S.call;   // on the job: cones round the spot, two workers, then the patch
    if (S.workT === CEM.work - 1) addCall(W, 'pour', c.x, c.y);   // K36: the crew calls the mixer
    if (S.workT === CEM.work - 1) { const l = LOTS.find((q) => c.x > q.x0 && c.x < q.x1 && c.y > q.y0 && c.y < q.y1), m = l ? [c.x - l.x0, l.x1 - c.x, c.y - l.y0, l.y1 - c.y] : [1, 1, 1, 1], k = m.indexOf(Math.min(...m)), out = [[-1, 0], [1, 0], [0, -1], [0, 1]][k], al = [out[1], out[0]];   // along the pavement strip, kerb side and building side
      S.cones = [-1, 1].flatMap((sa) => [0.2, -0.2].map((so) => { const [qx, qy] = freeSpot(c.x + al[0] * sa * 0.9 + out[0] * so, c.y + al[1] * sa * 0.9 + out[1] * so, PROP.cone.r); return addProp(W, 'cone', qx, qy); })); S.crew = [0, 1].map((k) => { const p = newPed(W, V.st.x + (k ? 0.3 : -0.3), V.st.y, 'crewman'); p.col = 'p2'; p.job = c; p.home = V;
      p.crew = 'crewman'; return p; }); }   // Z245 (crews.js): after a fright back to the job, as the town's crew
    if (S.workT === 1) { W.cracks = W.cracks.filter((o) => Math.hypot(o.x - c.x, o.y - c.y) >= CEM.cluster + 0.3); (W.patches = W.patches || []).push({ x: c.x, y: c.y, t: W.cycle }); while (W.patches.length > CEM.keepPatch) W.patches.shift();
      (S.cones || []).forEach((q) => { q.gone = true; }); (S.crew || []).forEach((p) => { if (p.mode === 'crewman') p.mode = 'gone'; else p.crew = null; });
      eventNear(W, 'door', c.planned ? 'ekipa naprawiła chodnik — planowo, czyli z rocznym poślizgiem' : 'ekipa naprawiła chodnik', c.x, c.y, FEEDLOK.near.svc); } }
}
function stepCrewPed(W, p) {   // a worker: walks to the spot, crouches over it, goes back to the van at the end
  if (p.medic) return stepMedic(W, p);   // Z192: a paramedic (crews.js)
  if (p.cev) return stepEvPed(W, p);   // Z236: one of a town event's people (events_town.js)
  if (p.ven) return stepVenuePed(W, p);   // D (zd): one of a place's people (venue.js)
  if (p.fare) return stepFarePed(W, p);   // Z238 taxi: a fare hailing at the kerb, walking to his taxi (taxi.js)
  if (p.zaw) return stepZawPed(W, p);   // M3: a paramedic of a player's ambulance (zawody.js)
  if (p.pasJob) return stepPasCrew(W, p);   // Z286 (v275d): road works in a lane (pas_blok.js)
  if (p.mar) return stepMarPed(W, p);   // Z510 (v281i, D2563): a sailor of the ship in the dock (marynarze.js)
  const c = p.job, d = steer(W, p, c.x + (p.x < c.x ? -0.25 : 0.25), c.y, CROWD.walk, 0.15, false); if (d < 0.2) { p.walking = false; p.h = Math.atan2(c.x - p.x, c.y - p.y) / D2R; }
  return true;
}
// v51: a cone was pushed out of one building straight into the one next to it (two blocks share a face) and stayed in a wall. The
// nearest point round the wanted spot that is clear of every wall (rings of 0.1 b, up to 1.2 b), else the push-out as before.
function freeSpot(x, y, r) {
  const clear = (a, b) => !FIXED.some((F) => a > F.x0 - r && a < F.x1 + r && b > F.y0 - r && b < F.y1 + r);
  if (clear(x, y)) return [x, y];
  for (let d = 0.1; d <= 1.2; d += 0.1) for (let k = 0; k < 8; k++) { const a = x + Math.cos(k * Math.PI / 4) * d, b = y + Math.sin(k * Math.PI / 4) * d; if (clear(a, b)) return [a, b]; }
  return pushOutFixed(x, y, r);
}
