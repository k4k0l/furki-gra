// @furki rank=1364 view
// furki — Z369 (zreag v271, D1315–D1317, OWN): the protests drawn from above, no perspective (Michał 26.12) — the glued ones' long banner held
// across the road in front of them („OSTATNIE POKOLENIE — KLIMAT UMIERA”, a green stripe), a sign on a stick over every other marcher (PRECZ!,
// DOŚĆ!, STOP!, WOLNOŚĆ!) and the JAK GRAĆ row (its street on the M map: view_mapa_dane.js mapaFixed, kind 'protest'). Its people
// are drawn as people (view_actors.js); only the banners and signs are here, found by the numbers of the shared entry 'pr' (a guest the same).
// View only — nothing in W is written.
const PROTV = { cloth: '#f2ead8', green: '#3a8a4a', ink: '#1c1d20', board: ['#f2ead8', '#ffd84a', '#f07a5a', '#bfe6ff'], stick: '#6a5030' };
function protMine(W) { const T = W.protest; return T && T.on ? W.peds.filter((p) => T.pids.includes(p.pid) && p.mode !== 'dead' && p.mode !== 'gone') : []; }
function protBanner(R, L, mode = 'klej') {   // the glued ones' banner: from the first to the last of them still sitting, held a step in front (Z369 D2665: the lying ones' — over them)
  const S = typeof protestSpot === 'function' ? protestSpot() : null; const sit = L.filter((p) => p.mode === mode); if (!S || sit.length < 2) return;
  const a = sit[0], b = sit[sit.length - 1], [ox, oy] = S.ax === 'v' ? [0, -0.2] : [-0.2, 0], A = [R.X(a.x + ox), R.Y(a.y + oy)], B = [R.X(b.x + ox), R.Y(b.y + oy)];
  const w = Math.max(6, R.sc * 0.2), dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1; g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(dy, dx));
  g.fillStyle = 'rgba(8,5,3,0.3)'; g.fillRect(3, -w / 2 + 3, d, w); g.fillStyle = PROTV.cloth; g.fillRect(0, -w / 2, d, w); g.fillStyle = PROTV.green; g.fillRect(0, w / 2 - w * 0.22, d, w * 0.22);
  const fs = Math.max(6, Math.round(w * 0.5)); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = PROTV.ink;
  const t = PROTEST.rows[mode === 'lezy' ? 'lezy' : 'klej'].transparent; g.fillText(g.measureText(t).width < d * 0.95 ? t : t.split(' — ')[0], d / 2, fs * 0.25); g.restore(); }
function protSigns(R, L) {   // a sign on a stick over every other marcher
  for (const p of L) { if (!p.prot || p.prot.i % 2 || p.mode === 'down') continue; const [px, py] = [R.X(p.x), R.Y(p.y)], s = R.sc, k = p.prot.i / 2;
    g.strokeStyle = PROTV.stick; g.lineWidth = Math.max(1, s * 0.02); g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * 0.04, py - s * 0.14); g.stroke();
    const w = s * 0.34, h = s * 0.16, bx = px - w / 2 + s * 0.04, by = py - s * 0.14 - h; g.fillStyle = PROTV.board[k % 4]; g.fillRect(bx, by, w, h);
    g.strokeStyle = PROTV.ink; g.strokeRect(bx, by, w, h);
    const fs = Math.max(6, Math.round(h * 0.62)); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = PROTV.ink;
    g.fillText(PROTEST.rows.marsz.transparent[k % PROTEST.rows.marsz.transparent.length], px + s * 0.04, py - s * 0.14 - h * 0.25); } }
function jak_2393_protest() {   // zmapa (D924): a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof PROTEST !== 'object' || !PROTEST.on || !protestSpot()) return null;
  const nm = protestSpot().name; return { t: 'Protesty na ulicy', d: `na ulicy przy rynku${nm ? ' (' + nm + ')' : ''} co jakiś czas przyklejają się „ostatnie pokolenie”, idzie manifestacja z transparentami albo protestujący kładą się w poprzek pasa (auta ich objeżdżają, a oni wrzeszczą) — `
    + 'ruch staje, kierowcy wysiadają się kłócić; odciągnij przyklejonego (wejdź w niego) albo poczekaj (scenki „protest-klej”, „protest-marsz”, „protest-lezy”)' }; }
// A1-lite: this module's draw layer (render.js finds it by rank)
function layer_2022_protest(R) { if (typeof PROTEST !== 'object' || !PROTEST.on) return; const L = protMine(W); if (!L.length) return;
  if (W.protest.kind === 'klej') protBanner(R, L); else if (W.protest.kind === 'lezy') { protBanner(R, L, 'lezy'); protYellDraw(R, L); } else protSigns(R, L); }   // Z369: the banner
// across the road, the marchers' signs; D2665: the lying ones' banner along their lane and the word shouted at a car
function protYellDraw(R, L) {   // Z369 (D2665): the shout of the lying one nearest a passing car (W.protest.yell — a guest's from NETF 'pr'), 2 s over him
  const Y = W.protest.yell, p = Y && W.cycle - Y.c < 46 && L.find((q) => q.pid === Y.pid); if (!p) return; const t = PROTEST.rows.lezy.krzyk[Y.n % PROTEST.rows.lezy.krzyk.length];
  const fs = Math.max(8, Math.round(R.sc * 0.13)); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; const x = R.X(p.x), y = R.Y(p.y) - R.sc * 0.3;
  g.lineWidth = Math.max(2, fs * 0.25); g.strokeStyle = 'rgba(10,8,6,0.85)'; g.strokeText(t, x, y); g.fillStyle = '#ffd84a'; g.fillText(t, x, y); }
