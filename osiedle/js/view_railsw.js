// @furki rank=1439 view
// furki — Z347 (D490, OWN): the points where the village branch leaves the loop's deck and joins it again (railsw.js), drawn on the deck under
// the village trains (view_railx.js drawRailxUp calls drawRailSw between the decks and its trains): the two blades from the toe —
// along the loop's rails for its red trains, over to the branch for the green village trains, moving shortly before a train comes — the point
// machine in yellow and black by the deck's edge with its rod, a lamp on a post showing the way set (a white bar straight or slanted). On a train's
// front car a destination plate (PĘTLA / WIEŚ), on the whole map a fork at each junction.
const RAILSWV = { blade: '#f4f6f8', bladeS: '#5d6670', box: '#e2b13c', boxS: '#1d1a16', rod: '#b9bec4', lamp: '#111', bar: '#fffbe8',
  plateBg: 'rgba(18,16,14,0.92)', loopInk: '#ffd7c8', vilInk: '#d6ffb8' };
function drawRailSw(R) {   // view_railx.js drawRailxUp, after the decks, before the village trains
  if (typeof RAILSW === 'undefined' || !RAILSW.length) return; const { proj, vis, sc } = R, lv = RAIL.lv, z = lv + 0.04;
  const ln = (a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...proj(...a)); g.lineTo(...proj(...b)); g.stroke(); };
  const quad = (pts, col) => { g.fillStyle = col; g.beginPath(); for (const p of pts) g.lineTo(...proj(...p)); g.closePath(); g.fill(); };
  for (const S of RAILSW) { if (!vis({ x0: S.x - 4, x1: S.x + 4, y0: S.y - 4, y1: S.y + 5 })) continue; const st = railswState(S, railxT(R)), [tx, ty] = S.T;
    const a = S.kind === 'out' ? S.lu : [-S.lu[0], -S.lu[1]], hx = S.x + S.bu[0] * 1.4 - tx, hy = S.y + S.bu[1] * 1.4 - ty, hl = Math.hypot(hx, hy), d = [hx / hl, hy / hl];
    const n = [-a[1], a[0]], nd = [-d[1], d[0]], side = n[0] * S.bu[0] + n[1] * S.bu[1] > 0 ? -1 : 1, L = 1.55, q = 0.22;   // (side: the box off the branch's side)
    if (!(st.lock && st.set === 0)) for (const k of [-1, 1]) { ln([tx + n[0] * q * k, ty + n[1] * q * k, z - 0.01], [tx + n[0] * q * k + a[0] * 3.4, ty + n[1] * q * k + a[1] * 3.4,
      z - 0.01], RAILXV.rail, Math.max(1, sc * 0.035));   // the loop's rails on through the branch's deck (no gap: it goes on) and the branch's from the toe
      ln([tx + n[0] * q * k, ty + n[1] * q * k, z - 0.01], [tx + d[0] * L + nd[0] * q * k, ty + d[1] * L + nd[1] * q * k, z - 0.01], RAILXV.rail, Math.max(1, sc * 0.035)); }
    if (!(st.lock && st.set === 0)) for (const k of [-1, 1]) {   // the blades (a red train on them: under it, not drawn — it was drawn before the branch)
      const toe = [tx + n[0] * q * k, ty + n[1] * q * k], h0 = [tx + a[0] * L + n[0] * q * k, ty + a[1] * L + n[1] * q * k], h1 = [tx + d[0] * L + nd[0] * q * k, ty + d[1] * L + nd[1] * q * k];
      const h = [h0[0] + (h1[0] - h0[0]) * st.b, h0[1] + (h1[1] - h0[1]) * st.b];
      ln([...toe, z], [...h, z], RAILSWV.bladeS, Math.max(2, sc * 0.075)); ln([...toe, z + 0.01], [...h, z + 0.01], RAILSWV.blade, Math.max(1.5, sc * 0.045)); }
    const bx = tx + n[0] * 0.68 * side + a[0] * 0.15, by = ty + n[1] * 0.68 * side + a[1] * 0.15, bs = 0.13;   // the point machine and its rod to the toe
    const sh = (st.b - 0.5) * 0.12;   // (the rod pushes the blades over: its end moves with them)
    ln([bx, by, z + 0.06], [tx + n[0] * (q * side + sh), ty + n[1] * (q * side + sh), z], RAILSWV.rod, Math.max(1, sc * 0.03));
    quad([[bx - bs, by - bs, z + 0.12], [bx + bs, by - bs, z + 0.12], [bx + bs, by + bs, z + 0.12], [bx - bs, by + bs, z + 0.12]], RAILSWV.box);
    for (const o of [-0.06, 0.06]) ln([bx - bs * 0.9, by + o, z + 0.125], [bx + bs * 0.9, by + o + 0.03, z + 0.125], RAILSWV.boxS, Math.max(1, sc * 0.025));
    const lx = tx - a[0] * 0.45 + n[0] * 0.62 * side, ly = ty - a[1] * 0.45 + n[1] * 0.62 * side, [p0x, p0y] = proj(lx, ly, z), [px, py] = proj(lx, ly, z + 0.55);   // the lamp
    g.strokeStyle = '#2a2f36'; g.lineWidth = Math.max(1.5, sc * 0.035); g.beginPath(); g.moveTo(p0x, p0y); g.lineTo(px, py); g.stroke();
    const r = Math.max(3.5, sc * 0.12); g.fillStyle = RAILSWV.lamp; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    const dir = st.set ? d : a, [qx, qy] = proj(lx + dir[0], ly + dir[1], z + 0.55), dl = Math.hypot(qx - px, qy - py) || 1, ux = (qx - px) / dl * r * 0.75, uy = (qy - py) / dl * r * 0.75;
    g.strokeStyle = st.lock || !st.moving ? RAILSWV.bar : '#9a968a'; g.lineWidth = Math.max(1.5, r * 0.35); g.beginPath(); g.moveTo(px - ux, py - uy); g.lineTo(px + ux, py + uy); g.stroke(); } }
function railPlate(R, A, txt, vil) {   // view_rail.js, view_railx.js: a destination plate on a train's front car (read when zoomed in)
  if (typeof RAILSW === 'undefined' || !RAILSW.length || R.sc < 26) return; const [px, py] = R.proj(A.x + A.f[0] * 0.35, A.y + A.f[1] * 0.35, (A.z ?? RAIL.lv) + 0.64);
  const f = Math.max(9, Math.round(R.sc * 0.14)); g.font = `800 ${f}px Inter, sans-serif`; g.textAlign = 'center'; const w = g.measureText(txt).width + 6;
  g.fillStyle = RAILSWV.plateBg; g.fillRect(px - w / 2, py - f * 0.85, w, f * 1.15); g.fillStyle = vil ? RAILSWV.vilInk : RAILSWV.loopInk; g.fillText(txt, px, py + f * 0.1);
  g.textAlign = 'left'; }
function railPlateW(T) {   // Z348 (D491): a green train's plate — the branch it is on, or the next it turns off to (METRO, WIEŚ)
  if (!RAILW.metro) return 'WIEŚ'; let best = null, bd = Infinity;
  for (const S of RAILSW) { if (S.kind !== 'out') continue; const d = ((S.sw - T.s) % RAILW.L + RAILW.L) % RAILW.L; if (d < bd) { bd = d; best = S; } }
  const G = RAILW.segs.find((Q) => T.s >= Q.s && T.s < Q.s + Q.L); if (G && !G.ring) return G.m ? 'METRO' : 'WIEŚ'; return best && best.m ? 'METRO' : 'WIEŚ'; }
function railswMap(c, v0) {   // the whole map: a fork at each junction (zmapa: its legend row — view_mapa_dane.js zwrotnica)
  const v = v0 || miniView(c.Wd, c.Hd, 'big', 0, 0), k = Math.max(1, v.k); g.save(); g.lineCap = 'round';
  for (const S of RAILSW) { const [px, py] = miniPt(v, S.x, S.y), [ax, ay] = miniPt(v, S.x - S.lu[0] * 3, S.y - S.lu[1] * 3), [bx, by] = miniPt(v, S.x + S.lu[0] * 3, S.y + S.lu[1] * 3);
    const [cx, cy] = miniPt(v, S.x + S.bu[0] * 3, S.y + S.bu[1] * 3);
    for (const [w, col] of [[Math.max(4, k * 1.6), 'rgba(14,10,8,0.95)'], [Math.max(2, k * 0.7), '#fff0b0']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath();
      g.moveTo(ax, ay); g.lineTo(bx, by); g.moveTo(px, py); g.lineTo(cx, cy); g.stroke(); } }
  g.restore(); }
function mapa_2371_railswMap(M) { if (typeof RAILSW !== 'undefined' && RAILSW.length) railswMap(null, M.v); }   // Z347: the points (zmapa: only while the whole map is drawn)
