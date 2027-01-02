// @furki rank=1557 view
// furki — Z319, Z318 (D373, D374): the look part of a definition (objdef.js wyglad) — drawn here, under the people (the actors' layer draws
// the person over it: postawa `siedzi` — his legs forward over the footrest, no walking step under him) and over them (a fist shaken at a
// shot, the chair left rolling). rekwizyt `wozek`: two big wheels at his sides, small casters ahead, the push handles behind; kolory[0] the
// frame, kolory[1] the rims; skala the size. The player in the punishment's chair the same, with its time on the HUD. A guest draws what
// its host's definitions (OBJNET, sent before the frame — session.mjs) say; a definition it does not know: a plain person.
const OBJV = { wheel: 0.12, rim: '#9aa3ad', tyre: '#1c1d20', fist: '#e8b48a', player: 1.6 };   // (player: a player's body and ring are bigger than a passer-by's)
function drawChair(g, sc, D, k) {   // in the person's own frame (forward: −y), k — a seed for the wheels' spokes
  const L = D.wyglad, s = L.skala * sc, fr = L.kolory[0], rim = L.kolory[1] || OBJV.rim, r = OBJV.wheel * s;
  g.fillStyle = fr; g.fillRect(-0.1 * s, -0.08 * s, 0.2 * s, 0.17 * s);   // the seat
  g.strokeStyle = fr; g.lineWidth = Math.max(1.5, 0.025 * s); g.beginPath(); g.moveTo(-0.07 * s, -0.08 * s); g.lineTo(-0.05 * s, -0.17 * s); g.moveTo(0.07 * s, -0.08 * s);
  g.lineTo(0.05 * s, -0.17 * s); g.moveTo(-0.08 * s, 0.09 * s); g.lineTo(-0.08 * s, 0.15 * s); g.moveTo(0.08 * s, 0.09 * s); g.lineTo(0.08 * s, 0.15 * s); g.stroke();   // footrest struts, handles
  for (const sx of [-1, 1]) { g.fillStyle = OBJV.tyre; g.fillRect(sx * 0.115 * s - 0.025 * s, -r, 0.05 * s, 2 * r);   // the big wheels side on
    g.fillStyle = rim; g.fillRect(sx * 0.115 * s - 0.008 * s, -r * 0.85, 0.016 * s, 1.7 * r);
    g.fillStyle = OBJV.tyre; g.beginPath(); g.arc(sx * 0.06 * s, -0.18 * s, 0.022 * s, 0, Math.PI * 2); g.fill(); }   // casters
  g.strokeStyle = '#2b2622'; g.lineWidth = Math.max(1.5, 0.03 * s); g.beginPath(); for (const sx of [-1, 1]) { g.moveTo(sx * 0.035 * s, -0.02 * s); g.lineTo(sx * 0.04 * s, -0.15 * s); }
  g.stroke(); }   // his legs forward, sitting
function objChairs(R) {   // under the actors: every person and player of a definition with a chair
  const { at, vx0, vx1, vy0, vy1, alpha } = R, ok = (x, y) => x > vx0 - 1 && x < vx1 + 1 && y > vy0 - 1 && y < vy1 + 1;
  W.peds.forEach((p, k) => { if (p.mode !== 'obj') return; const D = odefOf(W, p); if (!D || D.wyglad.rekwizyt !== 'wozek') return;
    const pp = p.pv || [p.x, p.y], x = lerp(pp[0], p.x, alpha), y = lerp(pp[1], p.y, alpha); if (!ok(x, y)) return;
    const [X, Y, sc] = at(thingZ(x, y, {})); g.save(); g.translate(X(x), Y(y)); g.rotate(p.h * D2R); drawChair(g, sc, D, k); g.restore(); });
  for (const Q of W.players) { const f = Q.foot, D = Q.form && f && !Q.dead && !(f.down > 0) ? odefOf(W, Q.form) : null; if (!D || D.wyglad.rekwizyt !== 'wozek') continue;
    const me = Q === VP(), x = me ? R.bx ?? R.ax : f.x, y = me ? R.by ?? R.ay : f.y; if (!ok(x, y)) continue;
    const [X, Y, sc] = at(thingZ(x, y, {})); g.save(); g.translate(X(x), Y(y)); g.rotate(f.heading * D2R); drawChair(g, sc * OBJV.player, D, Q.id); g.restore(); } }
function objOver(R) {   // over the actors: a fist shaken (a shot heard — panika 0), the chair left rolling from its fallen rider
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, ok = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
  for (const p of W.peds) { if (!p.fist || p.mode !== 'obj' || !ok(p.x, p.y)) continue; const up = 0.16 + 0.04 * Math.sin(W.cycle * 0.9 + p.x * 7);
    g.strokeStyle = MAT.ped[p.col] || '#888'; g.lineWidth = Math.max(2, 0.03 * sc); g.beginPath(); g.moveTo(X(p.x) + 0.05 * sc, Y(p.y)); g.lineTo(X(p.x) + 0.1 * sc, Y(p.y) - up * sc); g.stroke();
    g.fillStyle = OBJV.fist; g.beginPath(); g.arc(X(p.x) + 0.1 * sc, Y(p.y) - up * sc, 0.035 * sc, 0, Math.PI * 2); g.fill(); }
  for (const q of W.props || []) { if (q.kind !== 'wozek' || q.gone || !ok(q.x, q.y)) continue; g.save(); g.translate(X(q.x), Y(q.y)); g.rotate((q.h || 0) * D2R);
    g.fillStyle = OBJV.tyre; for (const sx of [-1, 1]) g.fillRect(sx * 0.115 * sc - 0.025 * sc, -OBJV.wheel * sc, 0.05 * sc, 2 * OBJV.wheel * sc); g.restore(); } }
function drawFormHud(c) {   // the punishment's time left over the stamina bar (a guest: as its host last said)
  const Q = typeof VP === 'function' ? VP() : null, F = Q && Q.form; if (!F || Q.dead) return; const left = F.end != null ? F.end - W.cycle : F.left, s = Math.max(0, Math.ceil(left / 23));
  const y = c.Hd - 20 - c.Wd / 15 - 26 - (typeof dolUp === 'function' ? dolUp(c.Wd, c.Hd) : 0);
  g.font = `800 ${Math.max(11, Math.round(c.Wd / 70))}px Inter, sans-serif`; g.fillStyle = 'rgba(14,10,8,0.6)';
  g.fillRect(10, y - 14, Math.max(150, c.Wd / 6), 19); const dar = F.why === 'prosba'; g.fillStyle = dar ? '#9fe09a' : '#ff9a9a';   // (D918: asked for — a gift)
  g.fillText(`${dar ? 'NA ŻYCZENIE' : 'KARA'}: ${(FORMY[F.f] || FORMY.wozek).nazwa.toUpperCase()} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 14, y); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
const objNet = () => typeof OBJNET === 'object' && Object.keys(OBJNET.defs).length > 0;   // (a guest: its host's definitions came)
function layer_1950_objChairs(R) { if (W.objs || W.odefs || objNet()) objChairs(R); }   // Z319, Z318: the chairs, under the actors
function layer_2050_objOver(R) { if (W.objs || objNet()) objOver(R); }   // Z319: fists, the chair left rolling
function hud_1650_objForm(c) { drawFormHud(c); }   // Z318: the punishment's time
