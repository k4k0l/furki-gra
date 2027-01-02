// @furki rank=1680 view
// furki — Z278 (D220, OWN): the drag strip drawn (drag.js: the races). On the runway (view_airfield.js airPaving → drawDragGround): the racers'
// own fresh paint over the old runway — the two lanes' lines, the start line, the chequered finish with its „META · 1/4”, black rubber where the
// cars launch. Over the buildings (drawAirHigh → drawDragHigh): the light tree on its pole between the lanes — for each lane its stage lamps,
// three ambers, green, red — and the board of the session's best times by the apron. On the HUD (view_hud.js → drawDragHud): what to do at
// the line, who pulls up beside you, the tree big at the top while it counts down, your clock in the run, then both lanes' reaction, elapsed
// time and trap speed, who won, the board. Everything from W.drag — the host's, or a network guest's copy of it (dragApply): the same lamps.
const DRAGLOOK = { paint: 'rgba(240,236,226,0.85)', rubber: 'rgba(20,18,16,0.28)', amber: '#ffb02e', green: '#52e06a', red: '#ff3b2e', stage: '#fff2c0', off: '#2a2622',
  box: '#1d1b18', pole: '#55504a' };
const dragNum = (v, d = 3) => (v == null ? '—' : v.toFixed(d).replace('.', ','));
const dragOdl = (d) => (typeof odlTxt === 'function' ? odlTxt(d) : dragNum(d, 1) + ' bl');   // v275h (D1953): in metres (view_msgs.js)
function drawDragGround(R, A) {   // view_airfield.js: the strip's paint and rubber
  const { X, Y, sc } = R, G = dragGeo(), [l0, l1] = G.lanes, w = (l1 - l0) / 2, ys = [l0 - w, (l0 + l1) / 2, l1 + w], L = DRAGLOOK;
  if (G.x0 - 10 > R.vx1 || G.x1 + 3 < R.vx0) return;
  g.fillStyle = L.rubber; for (const y of G.lanes) for (const o of [-0.2, 0.2]) for (let k = 0; k < 6; k++) {   // the rubber of the launches, fading out
    g.globalAlpha = 1 - k / 6; g.fillRect(X(G.x0 - 0.6 + k * 1.2), Y(y + o + 0.06), 1.2 * sc, 0.12 * sc); }
  g.globalAlpha = 1; g.fillStyle = L.paint; for (const y of ys) g.fillRect(X(G.x0 - 9), Y(y + 0.05), (G.dist + 10) * sc, Math.max(1, 0.1 * sc));
  g.fillRect(X(G.x0 - 0.06), Y(ys[2]), Math.max(2, 0.12 * sc), (ys[2] - ys[0]) * sc);   // the start line
  for (let j = 0; j < 16; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#1a1a1a' : '#f2efe6';   // the finish: chequered
    g.fillRect(X(G.x1 - 0.3 + i * 0.3), Y(ys[2] - j * 0.3), 0.3 * sc, 0.3 * sc); }
  g.save(); g.fillStyle = L.paint; g.font = `800 ${Math.max(8, Math.round(0.7 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [x, t] of [[G.x0 - 2.2, 'START'], [G.x1 + 2.2, 'META · 1/4']]) { g.save(); g.translate(X(x), Y((ys[0] + ys[2]) / 2)); g.rotate(-Math.PI / 2); g.fillText(t, 0, 0); g.restore(); }
  g.restore(); }
function drawDragHigh(R) {   // view_airfield.js drawAirHigh: the light tree on its pole, the board of best times
  if (!W.drag && !(MAPCAP.airfield)) return; const { proj, sc } = R, G = dragGeo(), [tx, ty] = G.tree, L = DRAGLOOK, D = W.drag, c = W.cycle || 0;
  if (tx > R.vx0 - 3 && tx < R.vx1 + 3 && ty > R.vy0 - 3 && ty < R.vy1 + 3) {
    g.strokeStyle = L.pole; g.lineWidth = Math.max(2, 0.08 * sc); g.beginPath(); g.moveTo(...proj(tx, ty, 0)); g.lineTo(...proj(tx, ty, 1.1)); g.stroke();
    const P = (dx, dy) => proj(tx + dx, ty + dy, 1.15), q = [P(-0.45, -0.24), P(0.45, -0.24), P(0.45, 0.24), P(-0.45, 0.24)];
    g.fillStyle = L.box; g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
    G.lanes.forEach((y, k) => { const s = D ? dragLamps(D, k, c) : null, side = y < ty ? -0.15 : 0.15;   // (a column of lamps on the lane's side, west to east)
      const cols = [s && s.stage ? L.stage : L.off, ...[0, 1, 2].map((i) => (s && s.amb[i] ? L.amber : L.off)), s && s.green ? L.green : L.off, s && s.red ? L.red : L.off];
      cols.forEach((col, i) => { const [x, yy] = P(-0.36 + i * 0.145, side); g.fillStyle = col; g.beginPath(); g.arc(x, yy, Math.max(1.5, 0.055 * sc), 0, 7); g.fill(); }); }); }
  const A = CITY.airfield, [bx, by] = A.drag.board; if (bx < R.vx0 - 3 || bx > R.vx1 + 3 || by < R.vy0 - 3 || by > R.vy1 + 3) return;
  const [px, py] = proj(bx, by, 1.2); signBoard(g, px, py, 'REKORDY ĆWIARTKI', sc, '#d8962e');
  g.font = `700 ${Math.max(10, Math.round(0.2 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ffe9b8';
  ((D && D.best) || []).slice(0, 4).forEach((b, i) => g.fillText(`${b.m}: ${dragNum(b.et)} s · ${b.v} km/h — ${b.who}`, px, py + (0.55 + 0.28 * i) * sc));
  if (!D || !D.best.length) g.fillText('jeszcze nikt — Ty pierwszy', px, py + 0.55 * sc); g.textAlign = 'left'; }
function drawDragHud(c) {   // view_hud.js: the strip's line of help, the tree big, your clock, the result and the board
  if (!MAPCAP.airfield) return; const D = W.drag, P = VP(), V = P && !P.foot ? P.car : null, G = dragGeo(), me = posOf(W, P), { Wd } = c;
  if (Math.abs(me.y - (G.lanes[0] + G.lanes[1]) / 2) > 9 || me.x < G.x0 - 18 || me.x > G.x1 + 60) return;
  const k = D ? D.L.findIndex((L) => L.pid === P.id) : -1, cy = W.cycle || 0, fs = Math.max(13, Wd / 48), box = (txt, col, y) => { g.font = `700 ${fs}px "Space Grotesk", Inter, sans-serif`;
    const tw = g.measureText(txt).width; g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(Wd / 2 - tw / 2 - 12, y, tw + 24, fs * 1.6); g.fillStyle = col; g.textAlign = 'center';
    g.fillText(txt, Wd / 2, y + fs * 1.15); g.textAlign = 'left'; };
  const ph = D ? D.ph : 'idle';
  if (ph === 'idle' || (ph === 'call' && k < 0)) { if (!V || me.x > G.x0 + 3) return;
    const lane = G.lanes.findIndex((y) => Math.abs(V.st.y - y) < DRAG.lane), f = dragFront(V);
    const t = D && D.wait ? 'Samolot zaraz użyje pasa — poczekaj' : lane < 0 ? 'WYŚCIG NA PROSTĄ: wjedź w tor (dwa pasy przy linii START) nosem na wschód'
      : f > G.x0 - 0.02 ? 'Za linią — cofnij przed START' : f < G.x0 + DRAG.win[0] ? `Podjedź do linii START (${dragOdl(G.x0 - f)})` : 'Stoisz w torze — czekaj, miejscowy podjedzie obok';
    box(t, '#ffd24a', 70); return; }
  if (ph === 'call') { const N = D.L.find((L) => L.npc); box(`Podjeżdża ${N ? N.who : 'rywal'} — stój na linii`, '#ffd24a', 70); return; }
  const my = k >= 0 ? k : 0, ot = 1 - my, name = (L, i) => (i === k ? 'TY' : L.npc ? L.who
    : typeof mgNick === 'function' && W.players.some((Q) => Q.id === L.pid) ? mgNick(W, L.pid) : `gracz ${L.pid}`);   // (zmpgracz, D972: his name)
  if (ph === 'tree' || ph === 'run') {   // the tree big: your column and your rival's
    const r = Math.max(9, Wd / 70), x0 = 16, y0 = 90; g.fillStyle = 'rgba(14,10,8,0.82)'; g.fillRect(x0, y0, r * 12, r * 17);
    [my, ot].forEach((i, col) => { const s = dragLamps(D, i, cy), x = x0 + r * (col ? 8.5 : 3.5), L = DRAGLOOK;
      g.font = `700 ${Math.round(r * 0.95)}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#f1e8d8'; g.fillText(name(D.L[i], i).split(' ')[0].slice(0, 9), x, y0 + r * 1.4);
      const cols = s ? [s.stage ? L.stage : L.off, ...s.amb.map((a) => (a ? L.amber : L.off)), s.green ? L.green : L.off, s.red ? L.red : L.off] : [];
      cols.forEach((cl, j) => { g.fillStyle = cl; g.beginPath(); g.arc(x, y0 + r * (3 + j * 2.2), r * 0.8, 0, 7); g.fill(); }); g.textAlign = 'left'; });
    if (ph === 'run' && D.L[my] && D.L[my].fin < 0 && !D.L[my].red) box(`${dragNum(Math.max(0, cy - D.g) / CPS, 2)} s`, '#f1e8d8', 64);
    if (D.L[my] && D.L[my].red) box('FALSTART — czerwone światło!', '#ff6a4a', 64); return; }
  const res = D.res; if (!res) return; const me2 = res.R[my], ri = res.R[ot];
  const head = !me2 ? 'Wyścig skończony' : me2.red ? 'FALSTART — przegrana' : res.win === my ? 'WYGRANA!' : res.win < 0 ? 'Remis — bez zwycięzcy' : 'PRZEGRANA';
  box(head, res.win === my && k >= 0 ? '#9fe0a0' : '#ff8a5a', 64);
  const line = (r, nm) => (r ? `${nm}: R/T ${dragNum(r.rt)} s · ET ${r.red ? 'falstart' : r.dnf ? 'nie dojechał' : dragNum(r.et) + ' s'}${r.v != null ? ' · ' + r.v + ' km/h' : ''}` : '');
  box(line(me2, name(D.L[my], my)), '#f1e8d8', 64 + fs * 1.9); if (ri) box(line(ri, name(D.L[ot], ot)), '#d8cbb4', 64 + fs * 3.8);
  if (D.best && D.best.length) box(`Rekord sesji (${D.best[0].m}): ${dragNum(D.best[0].et)} s — ${D.best[0].who}`, '#ffd24a', 64 + fs * 5.7); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_0500_dragHud(c) { if (MAPCAP.airfield) drawDragHud(c); }   // Z278: the drag strip's help, its tree, your times
