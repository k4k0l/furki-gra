// @furki rank=1710 view
// furki sandbox — Z271 (Michał 18.12: „efekty pikselowe podczas strzałów i uderzeń pocisków”, D212, OWN): the shooting effects drawn
// smooth and warm. Soft round particles from sprites made once (radial gradients on small canvases, drawn scaled with smoothing on); a
// muzzle flash by day too; tapered tracers moving smoothly between two steps; an impact where a bullet ends (sparks, chips and dust off a
// wall, sparks off a car, a red mist off a person, a little dust where it drops); a rocket's smoke trail; an explosion as a fireball with
// flames, smoke, sparks and debris; the flamer's stream as soft flames; the old flat discs and square bits gone. View only: nothing in W
// is written — the effects are read off W.shots, W.blasts, W.smoke, W.sparks and W.gibs as the steps leave them (a shot gone between two
// steps ended there). A fixed pool of particles, each a pure function of its age (no allocation per frame). VFX.on false (?fx=0): v234.
const VFX = { on: true, max: 384, spr: null, P: null, i: 0, W: null, cyc: -1, seed: 1, prev: [], pn: 0, pset: null, cset: null, bset: null, bset2: null, dt: 0 };
try { const q = new URLSearchParams(location.search); if (q.get('fx') === '0') VFX.on = false; } catch (e) { VFX.on = true; }   // (headless: no address)
const FXSPR = {   // name: [size in px, colour stops [offset, r, g, b, a] ...] — the warm palette of the lamps and the fires
  hot: [128, [0, 255, 252, 236, 1], [0.22, 255, 228, 156, 0.95], [0.55, 255, 152, 62, 0.42], [1, 255, 112, 32, 0]],
  fire: [96, [0, 255, 216, 124, 0.95], [0.45, 246, 130, 50, 0.62], [1, 190, 62, 24, 0]],
  smoke: [96, [0, 62, 56, 52, 0.82], [0.5, 70, 64, 60, 0.46], [1, 78, 72, 68, 0]],
  steam: [64, [0, 168, 160, 150, 0.7], [0.55, 150, 142, 132, 0.32], [1, 140, 132, 124, 0]],
  dust: [64, [0, 208, 190, 160, 0.78], [0.55, 188, 168, 138, 0.36], [1, 176, 156, 128, 0]],
  blood: [64, [0, 156, 18, 14, 0.95], [0.5, 132, 14, 10, 0.58], [1, 112, 10, 8, 0]],
  spark: [48, [0, 255, 255, 242, 1], [0.3, 255, 230, 156, 0.85], [1, 255, 150, 50, 0]],
  chip: [32, [0, 62, 55, 50, 1], [0.6, 62, 55, 50, 0.92], [1, 62, 55, 50, 0]],
  glass: [32, [0, 238, 252, 255, 1], [0.5, 196, 234, 246, 0.72], [1, 170, 220, 240, 0]],
};
const FXCOL = { glowLine: 'rgb(255,190,110)', coreLine: 'rgb(255,246,224)', ring: 'rgb(255,226,170)', body: 'rgb(70,66,62)', gib: 'rgb(150,22,18)' };
function fxSprites() {   // the sprites, once; false where no canvas can be made (a test's recording context): the old drawing then
  if (VFX.spr !== null) return VFX.spr; VFX.spr = false;
  if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') return false;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext && c.getContext('2d'); return x && x.createRadialGradient ? [c, x] : null; };
  const S = {};
  for (const k of Object.keys(FXSPR)) { const [n, ...st] = FXSPR[k], m = mk(n, n); if (!m) return false; const [c, x] = m, gr = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    for (const [o, r, gg, b, a] of st) gr.addColorStop(o, `rgba(${r},${gg},${b},${a})`); x.fillStyle = gr; x.fillRect(0, 0, n, n); S[k] = c; }
  const m = mk(128, 64); if (!m) return false; const [c, x] = m;   // the muzzle flash: along +x from (16, 32) — a hot tongue, two short side tongues, a round core
  const tongue = (len, wid, ang) => { x.save(); x.translate(16, 32); x.rotate(ang); x.translate(len * 0.42, 0); x.scale(len / 64, wid / 64);
    const gr = x.createRadialGradient(0, 0, 0, 0, 0, 32); for (const [o, r, gg, b, a] of FXSPR.hot.slice(1)) gr.addColorStop(o, `rgba(${r},${gg},${b},${a})`);
    x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 32, 0, Math.PI * 2); x.fill(); x.restore(); };
  tongue(104, 30, 0); tongue(36, 11, -0.7); tongue(36, 11, 0.7); tongue(34, 34, 0); S.flash = c;
  VFX.P = Array.from({ length: VFX.max }, () => ({ spr: 'dust', glow: false, kind: 0, x: 0, y: 0, vx: 0, vy: 0, t0: 0, life: 0, r0: 0, r1: 0, a0: 0, drag: 0, rot: 0, len: 0 }));
  VFX.pset = new Set(); VFX.cset = new Set(); VFX.bset = new Set(); VFX.bset2 = new Set();
  return (VFX.spr = S); }
function fxR() { VFX.seed = (Math.imul(VFX.seed, 1664525) + 1013904223) >>> 0; return VFX.seed / 4294967296; }   // the view's own dice (the game's are untouched)
const fxSeed = (x, y, c) => { VFX.seed = (Math.imul(Math.floor(x * 977) ^ Math.floor(y * 631), 2654435761) ^ c) >>> 0 || 1; };
// a particle: kind 0 a puff (round, grows r0 → r1), 1 a spark (a tapered streak along its flight), 2 a flash (the muzzle sprite turned to rot)
function fxAdd(spr, glow, kind, x, y, vx, vy, t0, life, r0, r1, a0, drag) {
  const q = VFX.P[VFX.i]; VFX.i = (VFX.i + 1) % VFX.max;
  q.spr = spr; q.glow = glow; q.kind = kind; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.t0 = t0; q.life = life; q.r0 = r0; q.r1 = r1; q.a0 = a0; q.drag = drag; q.rot = 0; q.len = 0; return q; }
function fxBurst(spr, glow, kind, n, x, y, dx, dy, cone, v0, v1, t0, life0, life1, r0, r1, a0, drag) {   // n particles in a cone round (dx, dy) (cone π: all round)
  const base = Math.atan2(dy, dx); for (let k = 0; k < n; k++) { const an = base + (fxR() - 0.5) * 2 * cone, v = v0 + (v1 - v0) * fxR();
    fxAdd(spr, glow, kind, x, y, Math.cos(an) * v, Math.sin(an) * v, t0, life0 + (life1 - life0) * fxR(), r0 * (0.8 + 0.4 * fxR()), r1 * (0.8 + 0.4 * fxR()), a0, drag); } }
const FXWIND = [0.008, 0.012];   // the smoke's drift a step, as sim.js moves W.smoke
function fxMuzzle(s, k, t0) {   // a new shot: the flash at the muzzle, a wisp of smoke (a rocket: its back-blast; the tank: a big flash and a ring of smoke)
  const sp = Math.hypot(s.vx, s.vy), ux = s.vx / sp, uy = s.vy / sp, n = Math.max(1, Math.ceil(sp / 0.08)), back = (s.t || 0) / n * sp + 0.06;   // (s.t: the sub-steps it has flown)
  const mx = s.x - ux * back, my = s.y - uy * back; fxSeed(mx, my, VFX.cyc);
  if (k === 'bullet') { const L = s.w === 'mg' ? 0.44 : 0.36, f = fxAdd('flash', true, 2, mx, my, 0, 0, t0, 1.8, L, L, 1, 0); f.rot = Math.atan2(uy, ux);
    fxAdd('hot', true, 0, mx, my, 0, 0, t0, 1.4, 0.1, 0.14, 0.7, 0);
    fxAdd('steam', false, 0, mx + ux * 0.1, my + uy * 0.1, ux * 0.012 + FXWIND[0], uy * 0.012 + FXWIND[1], t0, 14, 0.03, 0.15, 0.32, 0.6); return; }
  if (k !== 'rocket') return;
  const big = s.w === 'shell', L = big ? 0.9 : 0.5, f = fxAdd('flash', true, 2, mx, my, 0, 0, t0, big ? 2.6 : 2, L, L, 1, 0); f.rot = Math.atan2(uy, ux);
  fxAdd('hot', true, 0, mx, my, 0, 0, t0, big ? 2.6 : 2, big ? 0.3 : 0.18, big ? 0.42 : 0.26, 0.85, 0);
  if (big) { fxBurst('smoke', false, 0, 6, mx, my, ux, uy, Math.PI, 0.02, 0.05, t0, 18, 26, 0.1, 0.45, 0.5, 1);
    fxBurst('dust', false, 0, 3, mx, my, -ux, -uy, 1.2, 0.02, 0.04, t0, 14, 18, 0.2, 0.6, 0.3, 1); }
  else fxBurst('smoke', false, 0, 3, mx, my, -ux, -uy, 0.5, 0.03, 0.06, t0, 16, 20, 0.06, 0.3, 0.5, 1); }
function fxTrail(s, t0) {   // a rocket's smoke trail and the flame at its tail (the tank's shell: a thin trail)
  const big = s.w !== 'shell', sp = Math.hypot(s.vx, s.vy); fxSeed(s.x, s.y, VFX.cyc);
  for (let k = 0; k < (big ? 2 : 1); k++) { const u = (k + fxR() * 0.5) / 2, x = s.x - s.vx * u - s.vx / sp * 0.12, y = s.y - s.vy * u - s.vy / sp * 0.12;
    fxAdd('smoke', false, 0, x, y, (fxR() - 0.5) * 0.01 + FXWIND[0] * 0.5, (fxR() - 0.5) * 0.01 + FXWIND[1] * 0.5, t0, big ? 20 + 6 * fxR() : 12, 0.06, big ? 0.3 : 0.14, big ? 0.55 : 0.3, 0.5); }
  if (big) fxAdd('fire', true, 0, s.x - s.vx / sp * 0.14, s.y - s.vy / sp * 0.14, 0, 0, t0, 2, 0.09, 0.04, 0.9, 0); }
function fxInside(x, y) { for (const F of FIXED) if (x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) return F; return null; }   // (as stepShots: any fixed box)
function fxCarAt(W, x, y) { for (const V of W.veh) { const dx = x - V.st.x, dy = y - V.st.y; if (Math.abs(dx) > 2 || Math.abs(dy) > 2) continue; const a = V.st.heading * D2R;
  if (Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < V.t.L / 2 + 0.1 && Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < V.t.W / 2 + 0.1) return V; } return null; }
function fxBodyAt(W, x, y, dc) {   // a living person here, or one who has just fallen here (his body made this step: K38 gore)
  for (const p of W.peds) if (p.mode !== 'dead' && Math.abs(p.x - x) < 0.22 && Math.abs(p.y - y) < 0.22) return true;
  for (const b of W.bodies || []) if (b.t0 != null && b.t0 >= W.cycle - dc - 1 && Math.abs(b.x - x) < 0.25 && Math.abs(b.y - y) < 0.25) return true;
  for (const Q of W.players) if (Q.foot && Math.abs(Q.foot.x - x) < 0.22 && Math.abs(Q.foot.y - y) < 0.22) return true; return false; }
function fxEnd(W, r, t0, dc) {   // a shot gone: where it ended and into what (its blast draws a rocket's end — W.blasts)
  const w = WEAPON[r.w], k = w && w.kind, sp = Math.hypot(r.vx, r.vy); if (!k || k === 'rocket' || !sp) return;
  const ux = r.vx / sp, uy = r.vy / sp; fxSeed(r.x, r.y, VFX.cyc);
  if (k === 'flame') { fxAdd('smoke', false, 0, r.x + r.vx, r.y + r.vy, FXWIND[0], FXWIND[1], t0, 12, 0.12, 0.3, 0.3, 0.5); return; }   // the stream's end goes up as smoke
  if (k !== 'bullet') return;
  const n = 6 * dc; let x = r.x, y = r.y, hit = 0, car = null;   // 1 a wall (a fixed box), 2 a car, 3 a person
  for (let i = 1; i <= n && !hit; i++) { const px = r.x + r.vx * dc * i / n, py = r.y + r.vy * dc * i / n;
    if (!r.high && fxInside(px, py)) hit = 1; else if ((car = fxCarAt(W, px, py))) hit = 2; else if (fxBodyAt(W, px, py, dc)) hit = 3; else { x = px; y = py; } }
  if (hit === 1) { const F = fxInside(x + ux * 0.05, y + uy * 0.05), glass = F && F.kind === 'glass';   // off a wall: sparks and chips back towards the shooter, a puff of dust
    fxBurst('spark', true, 1, 4, x, y, -ux, -uy, 1.1, 0.06, 0.12, t0, 3, 6, 0.02, 0.02, 1, 0.7);
    fxBurst(glass ? 'glass' : 'chip', false, 0, glass ? 5 : 3, x, y, -ux, -uy, 1.2, 0.03, 0.07, t0, 7, 10, 0.022, 0.018, 1, 1);
    fxBurst('dust', false, 0, 3, x, y, -ux, -uy, 0.9, 0.008, 0.024, t0, 12, 18, 0.05, 0.24, 0.7, 1); return; }
  if (hit === 2) { fxBurst('spark', true, 1, 5, x, y, -ux, -uy, 1.4, 0.06, 0.12, t0, 3, 6, 0.02, 0.02, 1, 0.6);   // off a car: bright sparks, a flash, a wisp
    fxAdd('spark', true, 0, x, y, 0, 0, t0, 1.6, 0.1, 0.16, 0.9, 0); fxAdd('steam', false, 0, x, y, FXWIND[0], FXWIND[1], t0, 12, 0.04, 0.16, 0.35, 0.5);
    if (car && typeof debFleck === 'function') debFleck(W, car, x, y, -ux, -uy, t0); return; }   // Z279: flecks of its paint (view_debris.js)
  if (hit === 3) { fxBurst('blood', false, 0, 7, x, y, ux, uy, 0.75, 0.03, 0.08, t0, 7, 10, 0.05, 0.04, 1, 1);   // a person: a red mist through him
    fxAdd('blood', false, 0, x, y, ux * 0.012, uy * 0.012, t0, 11, 0.08, 0.32, 0.8, 1); return; }
  const far = r.left <= sp * dc + 1e-9, ex = r.x + r.vx * dc, ey = r.y + r.vy * dc;   // ran out: it drops in a little dust; else a crate, a prop, a hydrant: dust and chips
  fxBurst('dust', false, 0, 2, ex, ey, ux, uy, Math.PI, 0.004, 0.012, t0, 10, 14, 0.03, far ? 0.13 : 0.2, 0.5, 1);
  if (!far) fxBurst('chip', false, 0, 3, ex, ey, -ux, -uy, 1.3, 0.03, 0.06, t0, 7, 9, 0.02, 0.016, 1, 1); }
function fxBoom(x, y, t0) {   // a blast: a fireball, flames, then smoke; sparks and debris thrown out, a ring of dust on the ground
  fxSeed(x, y, VFX.cyc); fxAdd('dust', false, 0, x, y, 0, 0, t0, 14, 0.5, 2.0, 0.35, 0);
  fxAdd('hot', true, 0, x, y, 0, 0, t0, 8, 0.4, 1.3, 1, 0); fxBurst('fire', true, 0, 7, x, y, 1, 0, Math.PI, 0.02, 0.06, t0, 9, 15, 0.22, 0.6, 0.9, 1);
  fxBurst('smoke', false, 0, 10, x, y, 1, 0, Math.PI, 0.015, 0.05, t0 + 2, 34, 50, 0.25, 0.95, 0.62, 1);
  fxBurst('spark', true, 1, 9, x, y, 1, 0, Math.PI, 0.1, 0.22, t0, 4, 8, 0.025, 0.025, 0.85, 0.8);
  fxBurst('chip', false, 0, 10, x, y, 1, 0, Math.PI, 0.06, 0.14, t0, 10, 14, 0.04, 0.03, 1, 1); }
function fxKeep(s) { let r = VFX.prev[VFX.pn]; if (!r) r = VFX.prev[VFX.pn] = { s: null, x: 0, y: 0, vx: 0, vy: 0, left: 0, w: '', high: false };
  r.s = s; r.x = s.x; r.y = s.y; r.vx = s.vx; r.vy = s.vy; r.left = s.left; r.w = s.w; r.high = !!s.high; VFX.pn++; }
function fxStep(W) {   // once a step: what the step did to the shots and the blasts
  if (!fxSprites() || !W || !W.shots) return;
  const dc = W.cycle - VFX.cyc;
  if (VFX.W !== W || dc < 0 || dc > 4) { VFX.W = W; VFX.cyc = W.cycle; for (const q of VFX.P) q.life = 0;   // a new world or a jump: nothing of the old one bursts
    VFX.pn = 0; VFX.pset.clear(); VFX.bset.clear(); for (const s of W.shots) { fxKeep(s); VFX.pset.add(s); } for (const b of W.blasts || []) VFX.bset.add(fxBlastKey(b)); return; }
  if (!dc) return; VFX.cyc = W.cycle; const t0 = W.cycle - 1, cs = VFX.cset; cs.clear(); for (const s of W.shots) cs.add(s);
  for (let i = 0; i < VFX.pn; i++) { const r = VFX.prev[i]; if (!cs.has(r.s) && (r.vx || r.vy)) fxEnd(W, r, t0, dc); r.s = null; }   // (a network guest's shots have no speed)
  for (const s of W.shots) { if (!(s.vx || s.vy) || !WEAPON[s.w]) continue; const k = WEAPON[s.w].kind; if (!VFX.pset.has(s)) fxMuzzle(s, k, t0); if (k === 'rocket') fxTrail(s, t0); }
  VFX.cset = VFX.pset; VFX.pset = cs; VFX.pn = 0; for (const s of W.shots) fxKeep(s);
  const bs = VFX.bset2; bs.clear(); for (const b of W.blasts || []) { const k = fxBlastKey(b); bs.add(k); if (!VFX.bset.has(k)) fxBoom(b.x, b.y, t0); } VFX.bset2 = VFX.bset; VFX.bset = bs; }
// Z279 fix: a blast known by its place — a network guest's copy (replicate.mjs) makes new objects every frame, and by the object each of them
// blew up again every frame of its 16 steps; FXPIX.on false: by the object as in v235
const fxBlastKey = (b) => (typeof FXPIX === 'object' && FXPIX.on ? Math.round(b.x * 64) * 65536 + Math.round(b.y * 64) : b);
function fxSprite(g, S, name, x, y, d, a) { if (a <= 0.004 || d < 0.5) return; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(S[name], x - d / 2, y - d / 2, d, d); }
function fxParts(g, S, now, X, Y, sc, glow, b) {   // the pool's particles of one pass (glow: the bright ones, drawn unlit over the night)
  for (const q of VFX.P) { if (q.glow !== glow || !q.life) continue; const a = now - q.t0; if (a < 0 || a >= q.life) continue;
    const u = a / q.life, s = a * (1 - q.drag * u * 0.5), wx = q.x + q.vx * s, wy = q.y + q.vy * s; if (wx < b.vx0 || wx > b.vx1 || wy < b.vy0 || wy > b.vy1) continue;
    const e = 1 - (1 - u) * (1 - u), r = (q.r0 + (q.r1 - q.r0) * e) * sc, al = q.a0 * (q.kind === 1 ? (1 - u) * (1 - u) : 1 - u) * (u < 0.08 && q.spr === 'smoke' ? u / 0.08 : 1);
    if (q.kind === 2) { if (al <= 0.004) continue; g.save(); g.translate(X(wx), Y(wy)); g.rotate(-q.rot); g.globalAlpha = al; const k = q.r0 * sc / 104;   // (the screen's y is the world's −y)
      g.drawImage(S.flash, -16 * k, -32 * k, 128 * k, 64 * k); g.restore(); continue; }
    if (q.kind === 1) { const v = 1 - q.drag * u, tx = wx - q.vx * v * 2.2, ty = wy - q.vy * v * 2.2, hx = X(wx), hy = Y(wy);   // a spark: a short tapered streak
      g.globalAlpha = al * 0.55; g.strokeStyle = FXCOL.glowLine; g.lineWidth = Math.max(2, 0.04 * sc); g.beginPath(); g.moveTo(X(tx), Y(ty)); g.lineTo(hx, hy); g.stroke();
      g.globalAlpha = al; g.strokeStyle = FXCOL.coreLine; g.lineWidth = Math.max(1, 0.016 * sc); g.stroke(); fxSprite(g, S, 'spark', hx, hy, Math.max(5, 0.09 * sc), al); continue; }
    fxSprite(g, S, q.spr, X(wx), Y(wy), Math.max(2, 2 * r), al); } }
function fxBegin(g) { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in g) g.imageSmoothingQuality = 'high';
  g.lineCap = 'round'; return sm; }
function fxEndPass(g, sm) { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = sm; g.lineCap = 'butt'; }
// (Z279: FXPIX.on — both passes as pixels, view_fxpix.js pixFxLit / pixFxGlow)
// drawBuildings (view_build.js) step 5, lit (the night darkens them): the smoke of fires and wrecks, dust, chips, blood, the rockets' trails
function drawFxLit(R) {
  const S = fxSprites(); if (!S) return false; fxStep(W); if (typeof FXPIX === 'object' && FXPIX.on) return pixFxLit(R);
  const { X, Y, sc, alpha } = R, now = (W.cycle || 0) - 1 + (alpha ?? 1), sm = fxBegin(g);
  for (const q of W.smoke) { if (q.x < R.vx0 || q.x > R.vx1 || q.y < R.vy0 || q.y > R.vy1) continue;   // (sim.js: fire puffs live 18 steps, smoke 40)
    const r = (q.fire ? (q.big ? 0.22 : 0.1) + q.t * 0.012 : 0.1 + q.t * 0.018) * sc, a = q.fire ? 0.9 * (1 - q.t / 18) : 0.6 * (1 - q.t / 40);
    fxSprite(g, S, q.fire ? 'fire' : 'smoke', X(q.x + (q.s - 0.5) * 0.1), Y(q.y), 2.6 * r, a); }
  fxParts(g, S, now, X, Y, sc, false, R); fxEndPass(g, sm); return true; }
// drawOverlays (view_hud.js) step 7, unlit (bright at night): tracers, rockets, flames, flashes, sparks, the fireballs, the blasts' rings, flying parts
function drawFxGlow(c) {
  const S = fxSprites(); if (!S) return false; fxStep(W); if (typeof FXPIX === 'object' && FXPIX.on) return pixFxGlow(c);
  const { X, Y, sc } = c, al = c.alpha ?? 1, now = (W.cycle || 0) - 1 + al, sm = fxBegin(g);
  for (const s of W.shots || []) { const w = WEAPON[s.w]; if (!w || s.x < c.vx0 || s.x > c.vx1 || s.y < c.vy0 || s.y > c.vy1) continue;
    const sp = Math.hypot(s.vx, s.vy), hx = s.x - s.vx * (1 - al), hy = s.y - s.vy * (1 - al), k = w.kind;   // (between the last two steps, as the cars)
    if (k === 'flame') { const u = Math.min(1, Math.max(0, 1 - s.left / Math.max(0.1, w.range - (w.start || 0)))), r = (0.1 + s.t * 0.011) * sc, j = ((s.t * 7) % 5 - 2) * 0.012;
      fxSprite(g, S, 'fire', X(hx + j), Y(hy - j), 2.4 * r, 0.9 * (1 - 0.55 * u)); if (u < 0.4) fxSprite(g, S, 'hot', X(hx), Y(hy), 1.4 * r, 0.9 * (1 - u / 0.4));
      if (u > 0.65) fxSprite(g, S, 'smoke', X(hx + 0.03), Y(hy + 0.05), 2.8 * r, (u - 0.65) * 1.2); continue; }
    if (!sp) { fxSprite(g, S, k === 'rocket' ? 'hot' : 'spark', X(s.x), Y(s.y), Math.max(6, (k === 'rocket' ? 0.3 : 0.1) * sc), 1); continue; }   // (a guest's: no speed)
    const ux = s.vx / sp, uy = s.vy / sp, flown = Math.max(0, w.range - s.left);
    if (k === 'rocket') { const L = Math.min(s.w === 'shell' ? 0.22 : 0.3, flown + 0.05);   // the rocket's body, its hot tail
      g.globalAlpha = 1; g.strokeStyle = FXCOL.body; g.lineWidth = Math.max(3, (s.w === 'shell' ? 0.06 : 0.07) * sc); g.beginPath(); g.moveTo(X(hx - ux * L), Y(hy - uy * L));
      g.lineTo(X(hx), Y(hy)); g.stroke(); fxSprite(g, S, 'hot', X(hx - ux * L), Y(hy - uy * L), (s.w === 'shell' ? 0.3 : 0.38) * sc, 0.95); continue; }
    const L = Math.min(sp * 1.2, flown + 0.1), tx = X(hx - ux * L), ty = Y(hy - uy * L), px = X(hx), py = Y(hy);   // a tracer: a warm streak, a hot thin core
    g.globalAlpha = 0.3; g.strokeStyle = FXCOL.glowLine; g.lineWidth = Math.max(2.5, 0.035 * sc); g.beginPath(); g.moveTo(tx, ty); g.lineTo(px, py); g.stroke();
    g.globalAlpha = 1; g.strokeStyle = FXCOL.coreLine; g.lineWidth = Math.max(1.4, 0.018 * sc); g.beginPath(); g.moveTo((tx + px * 2) / 3, (ty + py * 2) / 3); g.lineTo(px, py); g.stroke();
    fxSprite(g, S, 'spark', px, py, Math.max(6, 0.08 * sc), 0.9); }
  for (const b of W.blasts) { if (b.t >= 16 || b.x < c.vx0 - 3 || b.x > c.vx1 + 3 || b.y < c.vy0 - 3 || b.y > c.vy1 + 3) continue; const u = (b.t + al) / 16;   // the shock ring
    g.globalAlpha = 0.55 * (1 - u) * (1 - u); g.strokeStyle = FXCOL.ring; g.lineWidth = Math.max(1.5, 0.05 * sc * (1 - u)); g.beginPath();
    g.arc(X(b.x), Y(b.y), (0.3 + (b.t + al) * 0.16) * sc, 0, Math.PI * 2); g.stroke(); }
  fxParts(g, S, now, X, Y, sc, true, c);
  for (const s of W.sparks) { const u = (s.t + al) / 10, hx = X(s.x), hy = Y(s.y), tx = X(s.x - s.vx * 4), ty = Y(s.y - s.vy * 4); if (u >= 1) continue;   // K23: long streaks
    g.globalAlpha = 0.5 * (1 - u); g.strokeStyle = FXCOL.glowLine; g.lineWidth = Math.max(2.5, sc * 0.045); g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke();
    g.globalAlpha = 1 - u; g.strokeStyle = FXCOL.coreLine; g.lineWidth = Math.max(1.2, sc * 0.018); g.stroke(); fxSprite(g, S, 'spark', hx, hy, Math.max(6, 0.1 * sc), 1 - u); }
  for (const q of W.gibs) { const x = X(q.x), y = Y(q.y); fxSprite(g, S, 'blood', x, y, 0.2 * sc, 0.75);   // K38: flying parts — round, a red smear round them
    g.globalAlpha = 1; g.fillStyle = q.col === 'red' ? FXCOL.gib : MAT.ped[q.col] || FXCOL.gib; g.beginPath(); g.arc(x, y, Math.max(2, 0.038 * sc), 0, Math.PI * 2); g.fill(); }
  fxEndPass(g, sm); return true; }
