// @furki rank=1558 view
// furki — Z318 MG5 (zmg5, D442, D444): a punished player as all see him (a guest: `pf`) — pink, tail, green, icon; the map's legend line
const FORMV = { kol: { rozowe: '#ff4fb0', zombie: '#6fbf3a' }, ogon: '#c98a4a' };
function formvPos(R, Q) {   // where he is drawn, his heading
  if (Q === VP() && !Q.gadget) return [R.bx ?? R.ax, R.by ?? R.ay, Q.foot ? Q.foot.heading : Q.car.st.heading];
  if (Q.foot) return [Q.foot.x, Q.foot.y, Q.foot.heading]; const a = Q.car.st, b = Q.car.pv || a; return [lerp(b.x, a.x, R.alpha), lerp(b.y, a.y, R.alpha), a.heading]; }
function formvTint(col, w, l) { g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = 0.75; g.fillStyle = col; g.fillRect(-w / 2, -l / 2, w, l); g.restore(); }
function formvTail(sc, l, k) {   // behind him (+y in his frame), wagging
  const s = Math.sin(W.cycle * 0.45 + k), L = 0.55 * sc; g.strokeStyle = FORMV.ogon; g.lineWidth = Math.max(2, 0.05 * sc); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, l / 2); g.quadraticCurveTo(s * 0.3 * sc, l / 2 + L * 0.6, -s * 0.2 * sc, l / 2 + L); g.stroke();
  g.fillStyle = '#f6e6d0'; g.beginPath(); g.arc(-s * 0.2 * sc, l / 2 + L, 0.06 * sc, 0, Math.PI * 2); g.fill(); }
function formvDraw(R) {
  const { at, vx0, vx1, vy0, vy1 } = R, ok = (x, y) => x > vx0 - 1 && x < vx1 + 1 && y > vy0 - 1 && y < vy1 + 1;
  for (const p of W.peds) { const D = p.def && odefOf(W, p); if (!D || D.id !== 'zombie' || p.mode === 'dead' || !ok(p.x, p.y)) continue;
    const [X, Y, sc] = at(thingZ(p.x, p.y, {})); g.save(); g.translate(X(p.x), Y(p.y)); formvTint(FORMV.kol.zombie, 0.22 * sc, 0.22 * sc); g.restore(); }
  for (const Q of W.players) { const F = Q.form; if (!F || Q.dead || (!Q.foot && !(Q.car && Q.car.st)) || !FORMY[F.f]) continue;
    const [x, y, h] = formvPos(R, Q); if (!ok(x, y)) continue; const [X, Y, sc] = at(thingZ(x, y, {})), V = !Q.foot && Q.car;
    const w = (V ? V.t.W : 0.26) * sc, l = (V ? V.t.L : 0.26) * sc; g.save(); g.translate(X(x), Y(y)); g.rotate(h * D2R);
    if (FORMV.kol[F.f]) formvTint(FORMV.kol[F.f], w, l); if (F.f === 'ogon') formvTail(sc, l, Q.id); g.restore();
    g.font = `700 ${Math.max(12, Math.round(0.3 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = FORMV.kol[F.f] || '#ffe08a';
    g.fillText(FORMY[F.f].ikona, X(x), Y(y) - Math.max(l, w) * 0.6 - 0.12 * sc); g.textAlign = 'left'; } }
function formvLegend() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof MG !== 'object' || !MG.on) return null;
  const on = FORMY.pilnuje || PERSONY[MG.persona].kultura === 'pilnuje';
  return { t: 'Kary mistrza gry', d: `${FORMY.ids.map((f) => FORMY[f].ikona + ' ' + FORMY[f].nazwa).join(' · ')} — wujek ` + (on ? 'pilnuje: bluzgi → kara' : 'tylko gada (?kultura=1)') }; }
function layer_2060_formy(R) { if (W.objs || W.players.some((Q) => Q.form)) formvDraw(R); }
function jak_2345_formy() { return formvLegend(); }
