// @furki rank=1410 view
// furki sandbox — Z60 (OWN): the rag doll. Someone knocked down, killed, or the player falling: the body is drawn in parts (head,
// torso, two arms, two legs) that fly apart and settle on the ground over ~1.5 s, each body a little differently. View only: the
// pose is a pure function of the time since the fall and a seed, so the simulation (and the network) know only where the body lies,
// as before. Drawn in the body's own frame (the caller has translated and rotated to it; −y is where it faced).
// Z425 (D860): ONE figure's strokes for everyone on foot, alive or not (b, times the ground's scale): the torso's width, an arm's or a leg's, the
// head's radius, the hips' and shoulders' half widths (ludzie.js LEN) — the puppets (view_ragsim.js PUPV), the figures (view_ludzie.js ludFig), the
// rag doll here and the crawling (view_bron.js) all draw with these, so no pose is drawn bigger or smaller than another
const FIGW = { torso: 0.085, limb: 0.04, head: 0.048, hip: 0.03, sh: 0.045, leg: '#2e2a26' };
const RAG = { tau: 4.5, slide: 0.18, lift: 0.3, flightT: 10, arm: 0.11, leg: 0.13, wob: 28, legCol: FIGW.leg };
const ragHash = (a, b) => { let h = Math.imul(Math.floor(a * 1000) | 0, 0x9e3779b1) ^ Math.imul(Math.floor(b * 1000) | 0, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Z208 (Michał 5.12: „Leżące ciało bite powinno być targane jak »rag doll«, jak lalka”, OWN): a blow (weapons.js BLOWDOLL: its step and
// direction on the person, the guest's from the frame) throws the torso and the limbs its way — a jolt that peaks 3 steps after and is
// gone in ~30 (blow: { age, x, y } — its direction in the body's frame, kick: a kick throws harder); without one the pose is as before
const RAGBLOW = { peak: 3, last: 30, shove: 0.13, lift: 0.14, spin: 22, limb: 0.8, flail: 45 };
const ragJolt = (b) => (b && b.age >= 0 && b.age < RAGBLOW.last ? (b.age / RAGBLOW.peak) * Math.exp(1 - b.age / RAGBLOW.peak) * (b.kick ? 1.4 : 1) : 0);
function ragPose(age, seed, blow) {   // → { ox, oy, lift, spin, limbs: [[x0, y0, x1, y1] ×4: left arm, right arm, left leg, right leg] } in blocks
  const r = (k) => ragHash(seed, k), a = Math.max(0, age), e = Math.exp(-a / RAG.tau), set = 1 - e, wob = RAG.wob * e * Math.sin(a * 0.9);
  const slideA = r(1) * Math.PI * 2, slide = RAG.slide * Math.exp(-a / 5), spin = (r(2) < 0.5 ? -1 : 1) * (25 + 35 * r(3)) * (1 - Math.exp(-a / 5));
  const lift = a < RAG.flightT ? RAG.lift * Math.sin(Math.PI * a / RAG.flightT) : 0;
  const fin = [40 + 100 * r(4), 40 + 100 * r(5), 10 + 35 * r(6), 10 + 35 * r(7)], start = [170, 170, 4, 4];   // the angle from the body axis, outwards
  const roots = [[-0.05, -0.08], [0.05, -0.08], [-0.035, 0.08], [0.035, 0.08]], len = [RAG.arm, RAG.arm, RAG.leg, RAG.leg];
  const limbs = roots.map(([x, y], k) => { const side = k % 2 ? 1 : -1, axis = k < 2 ? -1 : 1, th = (start[k] + (fin[k] - start[k]) * set + (k < 2 ? wob : wob * 0.4)) * Math.PI / 180;
    return [x, y, x + side * Math.sin(th) * len[k], y + axis * Math.cos(th) * len[k]]; });   // arms: 0° over the head, 180° along the body; legs: 0° straight down
  const j = ragJolt(blow); if (!j) return { ox: Math.sin(slideA) * slide, oy: Math.cos(slideA) * slide, lift, spin, limbs };
  const bx = blow.x, by = blow.y, fl = (k) => RAGBLOW.flail * j * Math.sin(blow.age * 1.3 + k * 1.7) * Math.PI / 180;   // Z208: flung the blow's way
  const flung = limbs.map(([x0, y0, x1, y1], k) => { const c = Math.cos(fl(k)), s = Math.sin(fl(k)), ex = x1 - x0, ey = y1 - y0, L = len[k] * RAGBLOW.limb * j;
    return [x0, y0, x0 + ex * c - ey * s + bx * L, y0 + ex * s + ey * c + by * L]; });
  return { ox: Math.sin(slideA) * slide + bx * RAGBLOW.shove * j, oy: Math.cos(slideA) * slide + by * RAGBLOW.shove * j, lift: lift + RAGBLOW.lift * j,
    spin: spin + (r(8) < 0.5 ? -1 : 1) * RAGBLOW.spin * j, limbs: flung };
}
function drawRag(g, sc, col, age, seed, ink, blow, kit) {   // the parts, in the body’s frame; col: clothes, ink: hair, blow: the last blow (Z208); kit: Z507's outfit (view_stroje.js)
  const P = ragPose(age, seed, blow), s = (1 + P.lift) * sc; g.save(); g.translate(P.ox * sc, P.oy * sc); g.rotate(P.spin * Math.PI / 180);
  g.lineCap = 'round'; g.lineWidth = Math.max(1, FIGW.limb * s);   // (Z425: the figure's strokes — was 0.05, the torso 0.11 wide, the head 0.045)
  const torso = kit ? kit.torso : col, arms = kit ? kit.arms : col;   // (Z507, D2560: the same clothes as standing — the vest, its sleeves)
  P.limbs.forEach(([x0, y0, x1, y1], k) => { g.strokeStyle = k < 2 ? arms : RAG.legCol; g.beginPath(); g.moveTo(x0 * s, y0 * s); g.lineTo(x1 * s, y1 * s); g.stroke(); });
  g.fillStyle = torso; g.fillRect(-FIGW.torso / 2 * s, -0.1 * s, FIGW.torso * s, 0.2 * s); g.fillStyle = ink; g.beginPath(); g.arc(0, -0.14 * s, FIGW.head * s, 0, Math.PI * 2); g.fill();
  if (kit && typeof strojRag === 'function') strojRag(g, kit, s);   // Z507: the straps, the helmet, the kerchief; a hat knocked off beside him
  g.lineCap = 'butt'; g.restore(); }
function ragBlow(W, p) {   // Z208: p's last blow in his body's frame (the caller rotated to p.h), while fresh
  if (p.blowC == null || !(W.cycle - p.blowC < RAGBLOW.last)) return null; const a = (p.blowA - p.h) * Math.PI / 180;
  return { age: W.cycle - p.blowC, x: Math.sin(a), y: -Math.cos(a), kick: !!p.blowK }; }
const ragSeen = new WeakMap();   // the view's own memory: when it first saw this person down (the simulation keeps no such time)
function ragAge(W, who, down) { if (!down) { ragSeen.delete(who); return 0; } if (!ragSeen.has(who)) ragSeen.set(who, W.cycle); return W.cycle - ragSeen.get(who); }
