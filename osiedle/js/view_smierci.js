// @furki rank=1414 view
// furki — Z489 (D2445, OWN): more pixel blood — Michał 31.12: „śmierciom możesz nadać więcej pikselowej krwi tryskającej prawie jak z kałuży przy zadawaniu
// obrażeń”. Drawing only: it reads W and never writes it (the traces, the step's cost and the puppets' budget untouched — z303_rag_budget times the core).
// A hurt or killed body squirts drops of blood — a short arc (a height z thrown up, falling back: its shadow parts from it and meets it again), the drops
// land and leave small pools of pixels that dry and fade; a flying part (W.gibs) leaves a trail of drops; a crawling wounded one (skutki.js) and one spun in
// a sweeper's brushes or held at a wall by the water (smierci.js p.wir, p.smPres) drip and fling drops; a vehicle's signature death (W.smierci) its own spray:
// the combine out of its spout's side, the sweeper every way round, the water back off the wall, the tank along its tracks, the bus a flat splash ring, the
// ice-cream van a fountain. Read off the steps once a step (as view_fx.js fxStep): a body new on the ground (W.bodies, its t0 fresh), a new wound, a new gib.
// The pools: fixed typed arrays (KREW.max drops, KREW.pools pools), the oldest taken when full — no allocation per frame; the view's own dice (never the
// game's). Pixels on view_fxpix.js's grid when it is there (Z279: crisp, one size). A network guest gets the squirts of the bodies and parts the host tells
// (netgore.js: t0, ids), not the signature sprays (W.smierci, p.wir stay the host's). KREW.on false (?krew=0): no drops, no pools — v280's picture.
const KREW = { on: typeof CITYSW === 'function' ? CITYSW('krew', true, 'view') : true, max: 384, pools: 224, g: 0.012, drag: 0.94, life: 1600, fade: 400,
  cyc: -1, W: null, sig: 0, seed: 7, di: 0, pi: 0, netSeen: new Set(), seen: new WeakSet(), col: ['#c01a12', '#a3150e', '#7c0f0a'], pool: ['#7a0e0a', '#5e0a07'], shade: 'rgba(20,6,4,0.35)' };
const KRD = { x: new Float32Array(KREW.max), y: new Float32Array(KREW.max), z: new Float32Array(KREW.max), vx: new Float32Array(KREW.max), vy: new Float32Array(KREW.max),
  vz: new Float32Array(KREW.max), on: new Uint8Array(KREW.max), s: new Uint8Array(KREW.max) };
const KRP = { x: new Float32Array(KREW.pools), y: new Float32Array(KREW.pools), r: new Uint8Array(KREW.pools), t0: new Int32Array(KREW.pools).fill(-1e9) };
function krewR() { KREW.seed = (Math.imul(KREW.seed, 1664525) + 1013904223) >>> 0; return KREW.seed / 4294967296; }
function krewDrop(x, y, z, vx, vy, vz, s) {   // one drop into the ring (the oldest goes when it is full)
  const i = KREW.di; KREW.di = (i + 1) % KREW.max; KRD.x[i] = x; KRD.y[i] = y; KRD.z[i] = z; KRD.vx[i] = vx; KRD.vy[i] = vy; KRD.vz[i] = vz; KRD.on[i] = 1; KRD.s[i] = s || 1; }
function krewPool(x, y, r, t) { const i = KREW.pi; KREW.pi = (i + 1) % KREW.pools; KRP.x[i] = x; KRP.y[i] = y; KRP.r[i] = r; KRP.t0[i] = t; }
function krewSquirt(x, y, h, n, cone, v0, v1, z0, vz0, vz1, s) {   // n drops in a cone round heading h (degrees, the world's: x = sin, y = cos; cone π: all round)
  const a0 = (h || 0) * Math.PI / 180;
  for (let k = 0; k < n; k++) { const a = a0 + (krewR() - 0.5) * 2 * cone, v = v0 + (v1 - v0) * krewR();
    krewDrop(x, y, z0, Math.sin(a) * v, Math.cos(a) * v, vz0 + (vz1 - vz0) * krewR(), s || (krewR() < 0.3 ? 2 : 1)); } }
const KSIG = {   // a signature death's spray (smierci.js styl → what it throws): [heading offset °, cone, n, v0, v1, vz0, vz1]
  kosi: [[90, 0.5, 34, 0.06, 0.15, 0.05, 0.11], [180, 0.9, 12, 0.02, 0.06, 0.03, 0.06]],   // (out of the spout's side, the rest back under the machine)
  wir: [[0, Math.PI, 46, 0.05, 0.13, 0.03, 0.08]], przyszpil: [[180, 1.4, 40, 0.04, 0.12, 0.04, 0.1]], miel: [[0, 0.35, 24, 0.03, 0.09, 0.02, 0.05]],
  plama: [[0, Math.PI, 36, 0.05, 0.11, 0.005, 0.02]], wystrzal: [[0, 0.6, 22, 0.01, 0.04, 0.1, 0.16]] };
function krewSeen(b) {   // whether this entry was met before (a guest's bodies are new objects every frame: by their id)
  if (b.net) { if (KREW.netSeen.has(b.nid)) return true; if (KREW.netSeen.size > 4000) KREW.netSeen.clear(); KREW.netSeen.add(b.nid); return false; }
  if (KREW.seen.has(b)) return true; KREW.seen.add(b); return false; }
function krewStep(W) {   // once a step: the drops fly and land, the new blood of the step squirts
  if (!KREW.on || !W || !W.bodies) return; const dc = (W.cycle || 0) - KREW.cyc;
  if (KREW.W !== W || dc < 0 || dc > 6) { KREW.W = W; KREW.cyc = W.cycle || 0; KRD.on.fill(0); KRP.t0.fill(-1e9); KREW.seen = new WeakSet(); KREW.netSeen.clear();   // a new world or a jump
    for (const b of W.bodies) krewSeen(b); KREW.sig = (W.smierci && W.smierci.length) ? W.smierci[W.smierci.length - 1].id : 0; return; }
  if (!dc) return; KREW.cyc = W.cycle;
  for (let s = 0; s < dc; s++) for (let i = 0; i < KREW.max; i++) { if (!KRD.on[i]) continue;   // the flight: thrown, slowed, falling back; landed — a pool
    KRD.x[i] += KRD.vx[i]; KRD.y[i] += KRD.vy[i]; KRD.z[i] += KRD.vz[i]; KRD.vz[i] -= KREW.g; KRD.vx[i] *= KREW.drag; KRD.vy[i] *= KREW.drag;
    if (KRD.z[i] <= 0) { KRD.on[i] = 0; krewPool(KRD.x[i], KRD.y[i], KRD.s[i], W.cycle); } }
  KREW.seed = (KREW.seed ^ Math.imul(W.cycle | 0, 2654435761)) >>> 0 || 7;
  for (const b of W.bodies) { if (krewSeen(b) || b.t0 == null || W.cycle - b.t0 > 3) continue;   // a body new on the ground: its squirt (a part landing: a splash)
    const k = b.kind || 'body'; if (k === 'ash' || k === 'charred') continue;
    if (k === 'bit') krewSquirt(b.x, b.y, 0, 4, Math.PI, 0.01, 0.03, 0.02, 0.02, 0.04);
    else { krewSquirt(b.x, b.y, b.h, k === 'half' ? 16 : 11, 1.1, 0.02, 0.07, 0.06, 0.04, 0.09); krewPool(b.x, b.y, 3, W.cycle); } }
  for (const q of W.gibs || []) krewDrop(q.x - (q.vx || 0) * 0.5, q.y - (q.vy || 0) * 0.5, 0.06, (q.vx || 0) * 0.3, (q.vy || 0) * 0.3, 0.01, 1);   // a part's trail
  for (const p of W.peds) { const w = p.wound;
    if (w && w.t0 >= W.cycle - dc) krewSquirt(p.x, p.y, Math.atan2(w.ux || 0, w.uy || 1) * 180 / Math.PI, 9, 0.7, 0.02, 0.06, 0.08, 0.03, 0.07);   // the shot's way
    else if (w && W.cycle % 9 === 0) krewDrop(p.x, p.y, 0.03, 0, 0, 0, 1);   // (crawling: a drip)
    if (p.mode === 'wir' && p.wir) { const t = p.wir.t / (p.wir.T || 40), n = 1 + Math.floor(t * 4);   // in the brushes: flung off round him, more as he spins faster
      for (let k = 0; k < n; k++) { const a = krewR() * 2 * Math.PI, v = 0.03 + 0.07 * t; krewDrop(p.x, p.y, 0.1, Math.sin(a) * v, Math.cos(a) * v, 0.02 + 0.03 * krewR(), 1); } }
    if (p.smPres > 0 && W.cycle % 2 === 0) krewSquirt(p.x, p.y, krewR() * 360, 2, Math.PI, 0.02, 0.05, 0.08, 0.02, 0.05); }   // (held at the wall by the water)
  for (const e of W.smierci || []) { if (e.id <= KREW.sig) continue; KREW.sig = e.id;   // a signature death: its own spray
    for (const [dh, cone, n, v0, v1, vz0, vz1] of KSIG[e.styl] || []) krewSquirt(e.x, e.y, (e.h || 0) + dh, n, cone, v0, v1, 0.12, vz0, vz1); krewPool(e.x, e.y, 4, W.cycle); } }
function krewBegin(R) {   // the pixel grid of view_fxpix.js when it is there → [pixel size, cell(x, y, col, a)]
  const { X, Y, sc } = R; if (typeof pixBegin === 'function' && typeof FXPIX === 'object' && FXPIX.on) { const sm = pixBegin(g, X, Y, sc); return [FXPIX.P, (x, y, c, a) => pixCell(g, x, y, c, a), sm]; }
  const P = Math.max(2, Math.round(sc / 32)); return [P, (x, y, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x - P / 2), Math.round(y - P / 2), P, P); }, g.imageSmoothingEnabled]; }
function krewEnd(sm) { g.globalAlpha = 1; g.imageSmoothingEnabled = sm; if (typeof FXPIX === 'object') { FXPIX.la = -1; FXPIX.lc = ''; } }
function drawKrewPools(R) {   // the ground: the pools of landed drops (a pixel, a plus of five when bigger), darker as they dry, gone after KREW.life steps
  if (!KREW.on) return; krewStep(W); const { X, Y, vx0, vx1, vy0, vy1 } = R, now = W.cycle || 0; let any = false;
  for (let i = 0; i < KREW.pools; i++) if (now - KRP.t0[i] < KREW.life) { any = true; break; } if (!any) return;
  const [P, cell, sm] = krewBegin(R);
  for (let i = 0; i < KREW.pools; i++) { const age = now - KRP.t0[i]; if (age >= KREW.life || age < 0) continue; const x = KRP.x[i], y = KRP.y[i];
    if (x < vx0 - 0.5 || x > vx1 + 0.5 || y < vy0 - 0.5 || y > vy1 + 0.5) continue; const a = 0.9 * Math.min(1, (KREW.life - age) / KREW.fade), c = KREW.pool[age > 300 ? 1 : 0], sx = X(x), sy = Y(y);
    cell(sx, sy, c, a); if (KRP.r[i] >= 2) { cell(sx + P, sy, c, a); cell(sx, sy + P, c, a); }
    if (KRP.r[i] >= 3) { cell(sx - P, sy, c, a); cell(sx, sy - P, c, a); cell(sx + P, sy + P, c, a * 0.8); }
    if (KRP.r[i] >= 4) { cell(sx + 2 * P, sy, c, a * 0.8); cell(sx - P, sy + P, c, a * 0.8); cell(sx, sy + 2 * P, c, a * 0.7); cell(sx - 2 * P, sy - P, c, a * 0.6); } }
  krewEnd(sm); }
function drawKrewDrops(R) {   // in the air: each drop a pixel (two when big), its shadow off it the sun's way the higher it flies (Z425: from above, as the puppets)
  if (!KREW.on) return; let any = false; for (let i = 0; i < KREW.max; i++) if (KRD.on[i]) { any = true; break; } if (!any) return;
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, [P, cell, sm] = krewBegin(R);
  for (let i = 0; i < KREW.max; i++) { if (!KRD.on[i]) continue; const x = KRD.x[i], y = KRD.y[i], z = KRD.z[i]; if (x < vx0 - 1 || x > vx1 + 1 || y < vy0 - 1 || y > vy1 + 1) continue;
    const sx = X(x), sy = Y(y); if (z > 0.03) cell(sx + z * 0.5 * sc, sy + z * 0.6 * sc, KREW.shade, 1);
    const c = KREW.col[i % 3]; cell(sx, sy, c, 1); if (KRD.s[i] >= 2) cell(sx, sy - P, c, 1); }
  krewEnd(sm); }
function layer_1845_krewPools(R) { drawKrewPools(R); }   // Z489 (D2445): the pools of the squirted blood, under the puppets (view_ragsim.js 1850)
function layer_2101_krewDrops(R) { drawKrewDrops(R); }   // Z489 (D2445): the drops in the air, over the actors and the flying debris
function jak_2440_smierci() {   // Z489 (D2446): a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof SMIERC !== 'object' || !SMIERC.on) return null;
  return { t: 'Śmierć po swojemu', d: 'każdy z sześciu pojazdów zabija na swój sposób: kombajn kosi całą szerokością hedera, zamiatarka wkręca i kręci, aż człowiek się rozleci, '
    + 'sikawka wozu strażackiego przyszpila do muru, aż rozsadzi go woda, czołg mieli na dwa pasy, autobus zostawia wielką plamę, lodziarka wystrzeliwuje w niebo '
    + '(scenki „smierc-…”)' }; }
