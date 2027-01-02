// @furki rank=1660 view
// furki — Z276 (Michał 18.12: „Zapomniałeś o bazie wojskowej!!”; D218, OWN): the base's new parts drawn (base_heli.js, base.js milJog,
// base_stealth.js). The ground (view_base.js drawBaseGround, last): the cinder running track round the parade ground, the helipad's two concrete
// pads with a yellow ring and a white H and lamps at their corners, the helicopters' shadows (smaller and paler the higher), the rotor wash —
// a ring of dust blown out from under a helicopter while its rotor turns near the ground — and, when you are on foot by the wall, the faint
// wedges of what the base's eyes see (its soldiers' and the tower lookout's sweep: base_stealth.js milEyes). High (render.js, after the
// buildings): the helicopters at their height — olive drab, skids, the cabin's glazed nose, the tail boom with its fin and tail rotor, the white
// star in a circle, the two-bladed main rotor turning by the clock (a blurred disc at speed), a red beacon blinking while it runs; the corporals'
// running calls and the platoons' answers as speech bubbles (by the clock — a guest's the same); the signs „JEDNOSTKA WOJSKOWA” on Fabryczna's
// pavements and over the gate. At night (render.js light layer): the tower's searchlight sweeping, the pads' lamps, the helicopter's lights.
// The recruits (an olive T-shirt, a soft cap, the rifle across the chest) and the corporals (a darker uniform, the four-cornered cap, two yellow
// stripes on the shoulders) in the people's drawing (view_base.js drawSoldierKit). All from the clock and what the frame brings: the network's
// guest sees it all as the host does. View layer only.
Object.assign(MAT.ped, { milR: '#6f7e47', milC0: '#4a5a30', milC1: '#4a5a30' });   // (a recruit's T-shirt; a corporal's uniform)
const B2LOOK = { track: '#7c5240', lane: 'rgba(236,228,214,0.55)', pad: '#8f8c82', ring: '#e2b23e', H: '#f2eee4', olive: ['#4f5b35', '#606d44', '#3e4829'],
  glass: '#86a8ae', skid: '#2c2e2a', dust: [196, 176, 134], star: '#f2efe6', cone: 'rgba(255,226,150,', board: '#2f5a2e', boardEdge: '#e8e4d6',
  call: ['RAZ, DWA! RAZ, DWA!', 'LEWA! LEWA!', 'KTO NIE BIEGA…', 'JESZCZE JEDNO KÓŁKO!', 'NIE ZWALNIAĆ!', 'GŁOWA DO GÓRY!', 'RÓWNO, PANOWIE!', 'MAMA NIE PATRZY…',
    'PLUTON — BIEGIEM!', 'ODDECH! RYTM!'],
  resp: ['TRZY, CZTERY!', 'LEWA!', '…TEN NIE JE!', 'TAK JEST!', 'TAK JEST, KAPRALU!', 'TAK JEST!', 'RÓWNO!', '…ALE KAPRAL PATRZY!', 'BIEGIEM!', 'RAZ, DWA!'],
  every: 210, callT: 70, respAt: 80, respT: 70, hint: '#e4e8a8' };
const b2on = () => !!(typeof MILBASE !== 'undefined' && MILBASE && W && W.base);
function drawBase2Ground(R) {   // view_base.js drawBaseGround, last: the track, the pads, the shadows, the dust, the eyes' wedges
  if (!b2on()) return; const B = MILBASE, D = B.D, { X, Y, sc, vis } = R;
  if (B.run && vis({ x0: D.run.loop[0] - 1, x1: D.run.loop[1] + 1, y0: D.run.loop[2] - 1, y1: D.run.loop[3] + 1 })) {   // the cinder track, its lane lines
    const path = (o) => { g.beginPath(); B.run.P.forEach(([x, y], i) => { const a = B.run.P[Math.max(0, i - 1)], b = B.run.P[Math.min(B.run.P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1],
      d = Math.hypot(dx, dy) || 1, px = X(x + dy / d * o), py = Y(y - dx / d * o); if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.closePath(); };
    g.lineJoin = 'round'; path(0); g.strokeStyle = B2LOOK.track; g.lineWidth = 1.0 * sc; g.stroke();
    g.strokeStyle = B2LOOK.lane; g.lineWidth = Math.max(1, 0.03 * sc); for (const o of [-0.48, 0, 0.48]) { if (!o) g.setLineDash([0.25 * sc, 0.25 * sc]); path(o); g.stroke(); g.setLineDash([]); } }
  if (D.heli) for (const [x, y, h] of D.heli.pads) { if (!vis({ x0: x - 2, x1: x + 2, y0: y - 2, y1: y + 2 })) continue; const s = 1.65;   // a pad: concrete, a ring, an H
    g.fillStyle = B2LOOK.pad; g.fillRect(X(x - s), Y(y + s), 2 * s * sc, 2 * s * sc); g.strokeStyle = 'rgba(40,38,34,0.5)'; g.lineWidth = Math.max(1, 0.04 * sc);
    g.strokeRect(X(x - s), Y(y + s), 2 * s * sc, 2 * s * sc); g.strokeStyle = B2LOOK.ring; g.lineWidth = Math.max(2, 0.09 * sc); g.beginPath(); g.arc(X(x), Y(y), 1.3 * sc, 0, Math.PI * 2); g.stroke();
    g.save(); g.translate(X(x), Y(y)); g.rotate(h * D2R); g.fillStyle = B2LOOK.H; const u = 0.11 * sc;
    g.fillRect(-0.42 * sc, -0.55 * sc, u * 1.2, 1.1 * sc); g.fillRect(0.42 * sc - u * 1.2, -0.55 * sc, u * 1.2, 1.1 * sc); g.fillRect(-0.42 * sc, -u * 0.6, 0.84 * sc, u * 1.2); g.restore();
    g.fillStyle = '#c88a2a'; for (const [ax, ay] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.arc(X(x + ax * (s - 0.12)), Y(y + ay * (s - 0.12)), Math.max(1.5, 0.05 * sc), 0,
      Math.PI * 2); g.fill(); } }
  if (D.heli) for (const a of heliAll(W.cycle)) if (vis({ x0: a.x - 9, x1: a.x + 9, y0: a.y - 9, y1: a.y + 9 })) drawHeliShadow(R, a);   // the shadow, the rotor wash
  drawBaseEyes(R);
}
function drawHeliShadow(R, a) {   // a helicopter's shadow on the ground (offset by its height) and the rotor wash's dust (Z490: smiglowiec.js's too)
  const { X, Y, sc } = R, k = Math.min(1, a.z / HELI.cruise), sx = a.x + a.z * 0.3, sy = a.y - a.z * 0.3, al = 0.34 - 0.18 * k;
  g.save(); g.translate(X(sx), Y(sy)); g.rotate(a.h * D2R); g.fillStyle = `rgba(10,8,6,${al.toFixed(2)})`; g.beginPath(); g.ellipse(0, -0.25 * sc, 0.32 * sc, 0.8 * sc, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(-0.06 * sc, 0.3 * sc, 0.12 * sc, 1.25 * sc); if (a.rpm > 0.3) { g.fillStyle = `rgba(10,8,6,${(al * 0.35 * a.rpm).toFixed(2)})`; g.beginPath();
    g.arc(0, -0.1 * sc, HELI.rotor * sc, 0, Math.PI * 2); g.fill(); } g.restore();
  const wash = a.rpm * Math.max(0, 1 - a.z / 3.2); if (wash < 0.05) return; const [r0, g0, b0] = B2LOOK.dust;
  for (let i = 0; i < 26; i++) { const u = ((W.cycle * 0.045 + i * 0.381) % 1), ang = i * 2.4 + W.cycle * 0.013, rr = 0.9 + u * 2.6 + a.z * 0.3;
    g.fillStyle = `rgba(${r0},${g0},${b0},${(wash * 0.42 * (1 - u)).toFixed(3)})`; g.beginPath();
    g.arc(X(a.x + Math.cos(ang) * rr), Y(a.y + Math.sin(ang) * rr), (0.16 + u * 0.32) * sc, 0, Math.PI * 2); g.fill(); }
}
function drawBaseEyes(R) {   // on foot by the wall (not on the alarm): what the base's eyes see — a faint wedge each (base_stealth.js milEyes)
  if (typeof STEALTH === 'undefined' || typeof milEyes !== 'function') return; const P = VP(), f = P && P.foot; if (!f || P.dead) return;
  if ((milIn(f.x, f.y) && !f.vault) || !milIn(f.x, f.y, 5) || ((W.base.al || {})[P.id] || {}).lv >= 2) return; const { X, Y, sc } = R;   // (outside by the wall, on it)
  g.save(); g.beginPath(); g.arc(X(f.x), Y(f.y), 3.2 * sc, 0, Math.PI * 2); g.clip();   // (only round you: what matters for your next steps)
  for (const e of milEyes(W)) { if (Math.hypot(e.x - f.x, e.y - f.y) > e.r + 3.2) continue; const a0 = (e.h - e.half) * D2R, a1 = (e.h + e.half) * D2R, sees = eyeSees(e, f.x, f.y);
    g.fillStyle = sees ? 'rgba(255,120,80,0.11)' : B2LOOK.cone + (e.tower ? 0.08 : 0.06) + ')'; g.beginPath(); g.moveTo(X(e.x), Y(e.y));
    for (let k = 0; k <= 10; k++) { const a = a0 + (a1 - a0) * k / 10; g.lineTo(X(e.x + Math.sin(a) * e.r), Y(e.y + Math.cos(a) * e.r)); } g.closePath(); g.fill();
    if (sees) { g.fillStyle = '#ffd24a'; g.font = `900 ${Math.max(12, Math.round(0.22 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText('!', X(e.x), Y(e.y) - 0.3 * sc); } }
  g.restore();
}
// Z276 round 2: the base's bar (base_stealth.js baseHint) — on foot by the wall, in the bottom left where the sewer's bar is (view_sewer.js
// barBox: on two lines clear of the corner map; the message strip goes over it, view_msgs.js hintY); not over a job's bar (view_jobs.js).
function baseBox(c) {   // the base's bar's box for this viewer, or null
  if (typeof baseHint !== 'function' || typeof barBox !== 'function' || !b2on()) return null; const P = VP();
  if (typeof jobHint === 'function' && jobHint(W, P)) return null; return barBox(c, baseHint(W, P)); }
function drawBaseHint(c) {   // view_hud.js drawOverlays, after the job's bar
  const B = baseBox(c); if (!B) return; g.save(); g.font = B.font; g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(B.x, B.y, B.w, B.h); g.fillStyle = B2LOOK.hint;
  B.lines.forEach((t, i) => g.fillText(t, B.x + 10, B.y + B.lh * (i + 0.7))); g.restore(); }
function drawHeli(R, a) {   // one helicopter at its height, in its frame (forward −y): skids, cabin, boom, fin, tail rotor, the star, the main rotor
  const [Xz, Yz, s] = R.at(Math.max(0.01, a.z + 0.32)), L = B2LOOK, x = Xz(a.x), y = Yz(a.y);
  g.save(); g.translate(x, y); g.rotate(a.h * D2R); const r = (x0, y0, w, h, c) => { g.fillStyle = c; g.fillRect(x0 * s, y0 * s, w * s, h * s); };
  g.strokeStyle = L.skid; g.lineWidth = Math.max(1.5, 0.05 * s); g.beginPath(); for (const sx of [-0.34, 0.34]) { g.moveTo(sx * s, -0.62 * s); g.lineTo(sx * s, 0.72 * s); }
  for (const sy of [-0.3, 0.36]) { g.moveTo(-0.34 * s, sy * s); g.lineTo(0.34 * s, sy * s); } g.stroke();
  r(-0.05, 0.4, 0.1, 1.15, L.olive[0]); r(-0.035, 1.25, 0.07, 0.3, L.olive[2]); r(-0.02, 1.4, 0.24, 0.12, L.olive[0]);   // the boom, its end, the fin
  g.fillStyle = L.olive[0]; g.beginPath(); g.ellipse(0, -0.28 * s, 0.35 * s, 0.76 * s, 0, 0, Math.PI * 2); g.fill();   // the cabin
  g.fillStyle = L.olive[1]; g.beginPath(); g.ellipse(0, -0.2 * s, 0.25 * s, 0.52 * s, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = L.glass; g.beginPath(); g.ellipse(0, -0.82 * s, 0.24 * s, 0.17 * s, 0, Math.PI, Math.PI * 2); g.fill(); g.fillRect(-0.24 * s, -0.83 * s, 0.48 * s, 0.1 * s);
  r(-0.15, -0.25, 0.3, 0.5, L.olive[2]);   // the engine's housing behind the mast
  g.strokeStyle = L.star; g.lineWidth = Math.max(1, 0.025 * s); g.beginPath(); g.arc(0, 0.62 * s, 0.13 * s, 0, Math.PI * 2); g.stroke(); g.fillStyle = L.star; g.beginPath();
  for (let k = 0; k < 10; k++) { const t = -Math.PI / 2 + k * Math.PI / 5, rr = (k % 2 ? 0.05 : 0.12) * s; g.lineTo(Math.cos(t) * rr, 0.62 * s + Math.sin(t) * rr); } g.closePath(); g.fill();
  const tr = a.rot * 2.6; g.strokeStyle = 'rgba(30,32,28,0.85)'; g.lineWidth = Math.max(1, 0.03 * s); g.beginPath();   // the tail rotor (beside the fin)
  g.moveTo(0.13 * s, (1.46 + Math.cos(tr) * 0.2) * s); g.lineTo(0.13 * s, (1.46 - Math.cos(tr) * 0.2) * s); g.stroke();
  if (a.rpm > 0 && (W.cycle % 30) < 5) { g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(0, 0.32 * s, Math.max(1.5, 0.05 * s), 0, Math.PI * 2); g.fill(); }   // the beacon
  g.restore();
  const [Xr, Yr, sr] = R.at(a.z + 0.62), mx = Xr(a.x + Math.sin(a.h * D2R) * -0.1), my = Yr(a.y + Math.cos(a.h * D2R) * -0.1), Rr = HELI.rotor * sr;   // the main rotor
  if (a.rpm > 0.35) { g.fillStyle = `rgba(40,42,36,${(0.08 + 0.1 * a.rpm).toFixed(2)})`; g.beginPath(); g.arc(mx, my, Rr, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(30,32,28,0.25)'; g.lineWidth = Math.max(1, 0.02 * sr); g.stroke(); }
  for (const [da, al] of a.rpm > 0.35 ? [[0, 0.85], [-0.22, 0.35], [-0.44, 0.15]] : [[0, 0.95]]) { const t = a.rot + da;
    g.strokeStyle = `rgba(28,30,26,${al})`; g.lineWidth = Math.max(2, 0.075 * sr); g.beginPath(); g.moveTo(mx - Math.cos(t) * Rr, my - Math.sin(t) * Rr); g.lineTo(mx + Math.cos(t) * Rr,
      my + Math.sin(t) * Rr); g.stroke(); }
  g.fillStyle = '#22241f'; g.beginPath(); g.arc(mx, my, Math.max(2, 0.07 * sr), 0, Math.PI * 2); g.fill();
}
function b2Bubble(R, x, y, txt, call) {   // a speech bubble over a point of the world (screen-sized type, as the officers')
  const { X, Y, sc } = R, fs = Math.max(11, Math.round(0.17 * sc)); g.font = `900 ${fs}px Inter, sans-serif`; g.textAlign = 'center';
  const w = g.measureText(txt).width + 10, bx = X(x), by = Y(y) - 0.45 * sc; g.fillStyle = call ? 'rgba(250,246,232,0.92)' : 'rgba(222,236,206,0.9)';
  g.fillRect(bx - w / 2, by - fs, w, fs * 1.35); g.beginPath(); g.moveTo(bx - 4, by + fs * 0.35); g.lineTo(bx, by + fs * 0.35 + 6); g.lineTo(bx + 4, by + fs * 0.35); g.fill();
  g.fillStyle = '#20180f'; g.fillText(txt, bx, by);
}
function drawBaseHigh(R) {   // render.js after the buildings: the helicopters at their height, the platoons' calls, the signs
  if (!b2on()) return; const B = MILBASE, D = B.D, c = W.cycle || 0, { vis } = R;
  if (D.heli) for (const a of heliAll(c)) if (vis({ x0: a.x - 3, x1: a.x + 3, y0: a.y - 3, y1: a.y + 3 })) drawHeli(R, a);
  if (D.run) for (const p of W.peds) { if (p.mode !== 'mil' || !(p.col && String(p.col).startsWith('milC')) || !vis({ x0: p.x - 1, x1: p.x + 1, y0: p.y - 1, y1: p.y + 1 })) continue;
    const q = +String(p.col).slice(4), at = milDuty('corp', q, c); if (Math.hypot(at.x - p.x, at.y - p.y) > 0.6) continue;   // (on his laps — not on the alarm)
    const u = (c + q * 97) % B2LOOK.every, i = Math.floor((c + q * 97) / B2LOOK.every) % B2LOOK.call.length;
    if (u < B2LOOK.callT) b2Bubble(R, p.x, p.y, B2LOOK.call[i], true);
    else if (u >= B2LOOK.respAt && u < B2LOOK.respAt + B2LOOK.respT) { const m = milDuty('rec', q * D.run.size + 3, c); b2Bubble(R, m.x, m.y, B2LOOK.resp[i], false); } }
  if (D.signs) { for (const [x, y, dir] of D.signs) if (vis({ x0: x - 2, x1: x + 2, y0: y - 2, y1: y + 2 })) b2Sign(R, x, y, dir === 'W' ? '◀ JEDNOSTKA WOJSKOWA' : 'JEDNOSTKA WOJSKOWA ▶', 1.3);
    const G = B.gate; if (vis({ x0: G.x0 - 2, x1: G.x1 + 2, y0: G.y - 2, y1: G.y + 2 })) b2Gate(R); }
}
function b2Sign(R, x, y, txt, h) {   // a signpost: its pole, the dark green board with white letters (turned to the viewer, readable)
  const { proj, sc } = R, [px, py] = proj(x, y, 0), [tx, ty] = proj(x, y, h); g.strokeStyle = '#3a3a36'; g.lineWidth = Math.max(2, 0.05 * sc); g.beginPath(); g.moveTo(px, py); g.lineTo(tx, ty);
    g.stroke();
  const fs = Math.max(10, Math.round(0.16 * sc)); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; const w = g.measureText(txt).width + 12, hh = fs * 1.5;
  g.fillStyle = B2LOOK.board; g.fillRect(tx - w / 2, ty - hh, w, hh); g.strokeStyle = B2LOOK.boardEdge; g.lineWidth = 1.5; g.strokeRect(tx - w / 2 + 2, ty - hh + 2, w - 4, hh - 4);
  g.fillStyle = '#f4f1e6'; g.fillText(txt, tx, ty - hh * 0.3);
}
function b2Gate(R) {   // over the gate: two posts and the board across them
  const G = MILBASE.gate, { proj, sc } = R, h = 1.5, y = G.y, n = G.side === 'N' ? 0.08 : -0.08;
  g.strokeStyle = '#4c4a42'; g.lineWidth = Math.max(2, 0.07 * sc); g.beginPath();
  for (const x of [G.x0 - 0.05, G.x1 + 0.05]) { const [a, b] = proj(x, y + n, 0), [c, d] = proj(x, y + n, h + 0.25); g.moveTo(a, b); g.lineTo(c, d); } g.stroke();
  const [lx, ly] = proj(G.x0 - 0.05, y + n, h), [rx, ry] = proj(G.x1 + 0.05, y + n, h + 0.25), fs = Math.max(10, Math.round(0.17 * sc));
  g.fillStyle = B2LOOK.board; g.fillRect(lx, ry, rx - lx, ly - ry); g.strokeStyle = B2LOOK.boardEdge; g.lineWidth = 1.5; g.strokeRect(lx + 2, ry + 2, rx - lx - 4, ly - ry - 4);
  g.font = `900 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#f4f1e6'; g.fillText('JEDNOSTKA WOJSKOWA', (lx + rx) / 2, (ly + ry) / 2 + fs * 0.35);
}
function baseLights(R, s2) {   // render.js's light layer: the tower's searchlight sweeping, the pads' lamps, a running helicopter's landing light
  if (!b2on() || !MILBASE.D.heli || typeof towerLook !== 'function') return; const { proj, sc, X, Y } = R, T = MILBASE.parts.find((F) => F.mil === 'tower');
  if (T && R.dk > 0.15) { const cx = (T.x0 + T.x1) / 2, cy = (T.y0 + T.y1) / 2, h = towerLook(W.cycle || 0) * D2R, w = STEALTH.tower.half * D2R, rr = STEALTH.tower.r * STEALTH.tower.keep;
    const [x0, y0] = [X(cx) * s2, Y(cy) * s2], pt = (a) => [X(cx + Math.sin(a) * rr) * s2, Y(cy + Math.cos(a) * rr) * s2], [ex, ey] = pt(h);
    const gr = lg.createLinearGradient(x0, y0, ex, ey); gr.addColorStop(0, rgba([255, 240, 200], 0.55)); gr.addColorStop(1, rgba([255, 240, 200], 0.08));
    lg.fillStyle = gr; lg.beginPath(); lg.moveTo(x0, y0); for (let k = 0; k <= 8; k++) lg.lineTo(...pt(h - w + 2 * w * k / 8)); lg.closePath(); lg.fill(); }
  for (const [x, y] of MILBASE.D.heli.pads) for (const [ax, ay] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) glow(X(x + ax * 1.53) * s2, Y(y + ay * 1.53) * s2, 0.35 * sc * s2, [255, 190, 90], 0.7);
  for (const a of heliAll(W.cycle || 0)) if (a.rpm > 0.2) { const [px, py] = proj(a.x, a.y, a.z + 0.3); glow(px * s2, py * s2, (1.6 + a.z * 0.15) * sc * s2, [255, 244, 214], 0.45); }
}
function drawRecruitKit(g, sc, p) {   // view_base.js drawSoldierKit, first: a recruit (soft cap, the rifle across his chest) or a corporal (cap, stripes)
  const role = p.mil ? p.mil.role : typeof colRole === 'function' ? colRole(p.col) : null; if (role !== 'rec' && role !== 'corp') return false;
  if (role === 'rec') { g.save(); g.rotate(0.75); g.fillStyle = MILLOOK.rifle; g.fillRect(-0.013 * sc, -0.13 * sc, 0.026 * sc, 0.22 * sc); g.restore();
    g.fillStyle = '#3f4a27'; g.beginPath(); g.arc(0, -0.04 * sc, 0.045 * sc, 0, Math.PI * 2); g.fill(); return true; }
  g.fillStyle = '#e2b23e'; for (const s of [-1, 1]) { g.fillRect((s * 0.075 - 0.02) * sc, -0.012 * sc, 0.04 * sc, 0.012 * sc); g.fillRect((s * 0.075 - 0.02) * sc, 0.008 * sc, 0.04 * sc, 0.012 * sc); }
  g.save(); g.translate(0, -0.04 * sc); g.rotate(Math.PI / 4); g.fillStyle = '#3a4824'; g.fillRect(-0.045 * sc, -0.045 * sc, 0.09 * sc, 0.09 * sc);
  g.strokeStyle = '#c8402e'; g.lineWidth = Math.max(1, 0.012 * sc); g.strokeRect(-0.03 * sc, -0.03 * sc, 0.06 * sc, 0.06 * sc); g.restore(); return true;
}
function miniBasePaint(S, x, ppb, Y) {   // view_minimap.js miniPaint, after the buildings: the compound in olive, its wall, the helipad's rings
  const B = S.base; if (!B) return; const O = B.O, I = B.I; x.fillStyle = 'rgba(96,110,62,0.9)'; x.fillRect(I.x0 * ppb, Y(I.y1), (I.x1 - I.x0) * ppb, (I.y1 - I.y0) * ppb);
  for (const F of B.parts) if (F.kind === 'building') { x.fillStyle = '#5a5a44'; x.fillRect(F.x0 * ppb, Y(F.y1), (F.x1 - F.x0) * ppb, (F.y1 - F.y0) * ppb); }
  x.strokeStyle = '#d8d2bc'; x.lineWidth = Math.max(1, ppb * 0.3); x.strokeRect(O.x0 * ppb, Y(O.y1), (O.x1 - O.x0) * ppb, (O.y1 - O.y0) * ppb);
  if (B.D.heli) for (const [hx, hy] of B.D.heli.pads) { x.strokeStyle = '#e2b23e'; x.lineWidth = Math.max(1, ppb * 0.25); x.beginPath(); x.arc(hx * ppb, Y(hy), Math.max(2, 1.3 * ppb), 0,
    Math.PI * 2); x.stroke(); }
}
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1200_base2Ground(R) { drawBase2Ground(R); }   // Z276: its track, helipad, the helicopters' shadows and dust, its eyes
function layer_3600_base2High(R) { drawBaseHigh(R); }   // Z276: the base's helicopters at their height, the platoons' calls, the signs
function layer_5400_base2Lights(R) { baseLights(R, R.s2); }   // Z276: the base's searchlight, the pads' lamps, a helicopter's light
function hud_0400_base2Hint(c) { drawBaseHint(c); }   // Z276: by the base's wall on foot — how to climb over, what sets them off
