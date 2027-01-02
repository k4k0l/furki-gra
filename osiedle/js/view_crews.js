// @furki rank=1560 view
// furki sandbox — Z192 (OWN): how the services' crews look (drawing only; the network guest gets the mode and colour in its frame, so it draws
// the same). A road crew (cement.js crewman: the estate's pavement crew, the town's road works of crews.js) wears an orange vest with two
// reflective bands and a yellow helmet; the ambulance's paramedics — white, the second in green — wear a reflective band and carry a
// stretcher between them (a body on it once they have picked one up). CREWLOOK.on = false: the crews drawn as any passer-by (v188).
const CREWLOOK = { on: true, vest: '#ff7a1a', band: '#f4f1c8', helmet: '#ffd23a', stretcher: '#d9d4c6', pole: '#6d675d', sheet: '#f3f0ea', len: 0.95 };
Object.assign(MAT.ped, { medic: '#efebe3', medic2: '#3f9e62' });   // (crews.js: a paramedic's p.col)
MAT.ped.vest = CREWLOOK.vest;   // Z342 (D484): a worker's body in his vest (collide.js vestCol) — dead as he stood
// Z236 (events_town.js, OWN): a town event's people by their colour — the brass band in maroon with gold (its leader in white with a red
// shako and his mace), each with a gold horn at his chest; the market's sellers in a white apron; its buyers as passers-by (no kit)
Object.assign(MAT.ped, { band: '#7a2430', bandL: '#efe8d6', seller: '#5d7a86', ev1: '#c98a4a', ev2: '#8fa3c9', ev3: '#b5838d' });
const EVLOOK = { band: 1, bandL: 1, seller: 1, ev1: 0, ev2: 0, ev3: 0, run1: 1, run2: 1 };   // (C2: the run — view_events.js)
function drawEvKit(g, sc, p) {   // drawCrewKit for an event's person: the band's horn and cap, the leader's shako and mace, the seller's apron
  if (p.col === 'seller') { g.fillStyle = '#efe9da'; g.fillRect(-0.05 * sc, -0.03 * sc, 0.1 * sc, 0.08 * sc); return; }
  if (p.col === 'run1' || p.col === 'run2') { g.fillStyle = '#f4f1e6'; g.fillRect(-0.035 * sc, -0.005 * sc, 0.07 * sc, 0.045 * sc);   // Z236 C2: a runner's number
    g.strokeStyle = '#f4f1e6'; g.lineWidth = Math.max(1, 0.014 * sc); g.beginPath(); g.arc(0, -0.04 * sc, 0.04 * sc, 0, Math.PI * 2); g.stroke(); return; }   // and his headband
  if (p.col === 'bandL') { g.strokeStyle = '#d9b44a'; g.lineWidth = Math.max(1, 0.016 * sc); g.beginPath(); g.moveTo(0.07 * sc, 0.02 * sc); g.lineTo(0.1 * sc, -0.16 * sc); g.stroke();
    g.fillStyle = '#b8232f'; g.beginPath(); g.arc(0, -0.04 * sc, 0.045 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f4e9c8'; g.beginPath();
    g.arc(0, -0.04 * sc, 0.016 * sc, 0, Math.PI * 2); g.fill(); return; }
  g.fillStyle = '#d9b44a'; g.beginPath(); g.arc(0.025 * sc, -0.085 * sc, 0.032 * sc, 0, Math.PI * 2); g.fill();   // the horn's bell ahead of him
  g.fillStyle = '#2a2230'; g.beginPath(); g.arc(0, -0.04 * sc, 0.043 * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#d9b44a'; g.lineWidth = Math.max(1, 0.01 * sc);
  g.beginPath(); g.arc(0, -0.04 * sc, 0.043 * sc, 0, Math.PI * 2); g.stroke(); }
function drawCrewKit(g, sc, p, bob) {   // view_actors.js drawPed, in the person's own turned frame after his body and head: the kit over them
  if (!CREWLOOK.on || p.mode !== 'crewman') return; if (p.col in EVLOOK) { if (EVLOOK[p.col]) drawEvKit(g, sc, p); return; }   // (Z236)
  const medic = p.col === 'medic' || p.col === 'medic2';
  if (!medic && typeof vestCol === 'function' && vestCol(p) !== 'vest') return;   // Z507, Z510 (D2560): the harvest's people and the sailors wear no vest — not even far out
  if (!medic) { g.fillStyle = CREWLOOK.vest; g.beginPath(); g.ellipse(0, 0.005 * sc, 0.085 * sc, (0.058 + bob) * sc, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = CREWLOOK.band; g.lineWidth = Math.max(1, 0.014 * sc); g.beginPath();
  for (const y of medic ? [0.02] : [-0.012, 0.028]) { g.moveTo(-0.075 * sc, y * sc); g.lineTo(0.075 * sc, y * sc); } g.stroke();
  g.fillStyle = medic ? MAT.inkDark : CREWLOOK.helmet; g.beginPath(); g.arc(0, -0.04 * sc, 0.042 * sc, 0, Math.PI * 2); g.fill();   // the head again (a helmet on a worker)
  if (!medic) { g.strokeStyle = 'rgba(120,80,10,0.6)'; g.lineWidth = Math.max(1, 0.01 * sc); g.beginPath(); g.moveTo(-0.042 * sc, -0.04 * sc); g.lineTo(0.042 * sc, -0.04 * sc); g.stroke(); } }
function drawStretchers(R) {   // view_actors.js drawActors, before the people: a stretcher between a paramedic and his mate (≤ 0.95 b apart)
  if (!CREWLOOK.on) return; const { X, Y, sc, alpha, vx0, vx1, vy0, vy1 } = R, at = (p) => { const q = p.pv || [p.x, p.y]; return [lerp(q[0], p.x, alpha), lerp(q[1], p.y, alpha)]; };
  const mates = W.peds.filter((p) => p.mode === 'crewman' && p.col === 'medic2');
  for (const a of W.peds) { if (a.mode !== 'crewman' || a.col !== 'medic' || a.x < vx0 || a.x > vx1 || a.y < vy0 || a.y > vy1) continue;
    const [ax, ay] = at(a), b = mates.map((q) => [q, ...at(q)]).filter(([, x, y]) => Math.hypot(x - ax, y - ay) < CREWLOOK.len).sort((u, v) => Math.hypot(u[1] - ax, u[2] - ay)
      - Math.hypot(v[1] - ax, v[2] - ay))[0]; if (!b) continue;
    const [, bx, by] = b, d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d, nx = -uy * 0.09, ny = ux * 0.09;
    const s0 = [ax + ux * 0.1, ay + uy * 0.1], s1 = [bx - ux * 0.1, by - uy * 0.1], corner = (s, k) => [X(s[0] + nx * k), Y(s[1] + ny * k)];
    g.fillStyle = CREWLOOK.stretcher; g.beginPath(); for (const q of [corner(s0, 1), corner(s1, 1), corner(s1, -1), corner(s0, -1)]) g.lineTo(...q); g.closePath(); g.fill();
    g.strokeStyle = CREWLOOK.pole; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath();
    for (const k of [1, -1]) { g.moveTo(X(ax + nx * k), Y(ay + ny * k)); g.lineTo(X(bx + nx * k), Y(by + ny * k)); } g.stroke();
    if (a.load > 0) { const mx = (s0[0] + s1[0]) / 2, my = (s0[1] + s1[1]) / 2; g.fillStyle = CREWLOOK.sheet; g.beginPath();
      g.ellipse(X(mx), Y(my), Math.max(2, d * 0.32 * sc), 0.07 * sc, -Math.atan2(uy, ux), 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(140,22,22,0.55)'; g.beginPath(); g.arc(X(mx + ux * 0.05), Y(my + uy * 0.05), 0.03 * sc, 0, Math.PI * 2); g.fill(); } }   // (a red stain shows through)
}
