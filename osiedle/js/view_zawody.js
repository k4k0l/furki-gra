// @furki rank=1575 view
// furki — M3 „Zawody” (zawody.js, D576–D581): the jobs' own picture. The places a service job drives to, signed where they stand: the hospital
// (D578: the chemist's nearest the board's middle — a white board with a red cross and SZPITAL by its front), the scrapyard (ZŁOMOWISKO by its
// kerb); the police station has its own sign (world_city.js POLICJA). The ambulance's second stretcher (R6, D580): the parts picked up on it
// pile into a heap — pink, red and bone, one lump a part. The ring, the arrow, the bar and the GPS thread are the jobs' own (view_jobs.js, view_gps.js).
// View layer only: reads W and the board's places, never writes W (a network guest draws the same from his copy).
const ZAWLOOK = { plate: '#f4f1ea', cross: '#d0302a', ink: '#1b1714', junk: '#6d675d', heap: ['#c2565a', '#e3a0a0', '#8c1c1c', '#efe6d0', '#b84448'] };
function zawPlate(R, x, y, txt, kind) {   // a board on a post by the kerb point (x, y): its word, a red cross for the hospital
  const { at, vx0, vx1, vy0, vy1 } = R; if (x < vx0 - 2 || x > vx1 + 2 || y < vy0 - 2 || y > vy1 + 2) return;
  const [X, Y, sc] = at(thingZ(x, y, {})), px = X(x), py = Y(y), w = (kind === 'szpital' ? 1.35 : 1.25) * sc, h = 0.34 * sc, top = py - 0.55 * sc;
  g.strokeStyle = ZAWLOOK.ink; g.lineWidth = Math.max(1, 0.03 * sc); g.beginPath(); g.moveTo(px, py); g.lineTo(px, top + h); g.stroke();
  g.fillStyle = 'rgba(8,5,3,0.35)'; g.fillRect(px - w / 2 + 0.03 * sc, top + 0.03 * sc, w, h);
  g.fillStyle = kind === 'szpital' ? ZAWLOOK.plate : ZAWLOOK.junk; g.fillRect(px - w / 2, top, w, h); g.strokeRect(px - w / 2, top, w, h);
  let tx = px; if (kind === 'szpital') { const c = h * 0.7, cx = px - w / 2 + h * 0.55, cy = top + h / 2; g.fillStyle = ZAWLOOK.cross;
    g.fillRect(cx - c / 2, cy - c / 6, c, c / 3); g.fillRect(cx - c / 6, cy - c / 2, c / 3, c); tx = px + h * 0.5; }
  if (h < 7) return; g.fillStyle = kind === 'szpital' ? ZAWLOOK.cross : ZAWLOOK.plate; g.font = `900 ${Math.round(h * 0.55)}px Inter, sans-serif`; g.textAlign = 'center';
  g.textBaseline = 'middle'; g.fillText(txt, tx, top + h / 2); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
function drawZawPlates(R) {   // the hospital's and the scrapyard's boards (a board with the service jobs: MAPCAP.jobs, ZAWODY on)
  if (!MAPCAP.jobs || typeof ZAW !== 'object' || !ZAW.on || typeof zawPlaces !== 'function' || !MAPCAP.city) return; const P = zawPlaces();
  if (P.szpital) zawPlate(R, P.szpital.bx, P.szpital.by, 'SZPITAL', 'szpital'); if (P.tab) zawPlate(R, P.tab[0], P.tab[1], 'ZŁOMOWISKO', 'zlom'); }
function drawZawHeap(R) {   // R6: on the parts' stretcher (a player's ambulance — zawody.js stepZawPed) the heap of what was picked up
  const { at, vx0, vx1, vy0, vy1, alpha } = R, pos = (p) => { const q = p.pv || [p.x, p.y]; return [lerp(q[0], p.x, alpha), lerp(q[1], p.y, alpha)]; };
  for (const a of W.peds) { if (!a.zaw || a.zawK !== 1 || !(a.heap > 0) || a.x < vx0 || a.x > vx1 || a.y < vy0 || a.y > vy1) continue;
    const b = W.peds.find((q) => q.zaw === a.zaw && q.zawK === 2 && q.zawS === a.zawS); if (!b) continue; const [ax, ay] = pos(a), [bx, by] = pos(b);
    const mx = (ax + bx) / 2, my = (ay + by) / 2, [X, Y, sc] = at(thingZ(mx, my, {})), n = Math.min(9, a.heap + 1);
    for (let k = 0; k < n; k++) { const u = (k % 3 - 1) * 0.07, v = (Math.floor(k / 3) - 1) * 0.06, r = (0.045 - Math.floor(k / 3) * 0.006) * sc;
      g.fillStyle = ZAWLOOK.heap[k % ZAWLOOK.heap.length]; g.beginPath(); g.arc(X(mx + u), Y(my + v) - Math.floor(k / 3) * 0.03 * sc, Math.max(1.5, r), 0, Math.PI * 2); g.fill(); } } }
function miniZaw(pt, r, ok) {   // view_minimap.js, both maps: the hospital (a white box with a red cross) and the scrapyard (a grey box) where the jobs drive
  if (!MAPCAP.jobs || typeof ZAW !== 'object' || !ZAW.on || typeof zawPlaces !== 'function' || !MAPCAP.city) return 0; const P = zawPlaces(), s = r * 1.45; let n = 0;
  for (const [L, kind] of [[P.szpital, 'szpital'], [P.zlom, 'zlom']]) { if (!L) continue; const [x, y] = pt(L.bx, L.by); if (!ok([x, y])) continue; n++;
    zawIcon(g, kind, x, y, s); }
  return n; }
function zawIcon(c, kind, x, y, s) {   // the hospital's white box with a red cross, the scrapyard's grey one with two crushed bars — the map's and the legend's (zmapa)
  c.fillStyle = kind === 'szpital' ? ZAWLOOK.plate : ZAWLOOK.junk; c.fillRect(x - s, y - s, 2 * s, 2 * s); c.strokeStyle = MINICOL.bg; c.lineWidth = Math.max(1.5, s * 0.24);
  c.strokeRect(x - s, y - s, 2 * s, 2 * s); c.fillStyle = kind === 'szpital' ? ZAWLOOK.cross : ZAWLOOK.plate;
  if (kind === 'szpital') { c.fillRect(x - s * 0.7, y - s * 0.22, s * 1.4, s * 0.44); c.fillRect(x - s * 0.22, y - s * 0.7, s * 0.44, s * 1.4); }
  else { c.fillRect(x - s * 0.6, y - s * 0.6, s * 1.2, s * 0.3); c.fillRect(x - s * 0.6, y + s * 0.3, s * 1.2, s * 0.3); } }
function zawHow() {   // review fix (v255, findability): how to get a service vehicle on this board — the key card, the map's legend, JAK GRAĆ (null: no jobs)
  // A fire engine or an ambulance is only ever a town unit on its way to a call (no station on the town boards yet — v256's stations with gates);
  // the police cars patrol; the tow trucks park only where the board's kit has them (zatoka: two in the district Zakłady; miasto: none)
  if (!MAPCAP.jobs || typeof ZAW !== 'object' || !ZAW.on || !MAPCAP.city) return null;
  const T = (typeof KIT !== 'undefined' && KIT && KIT.tow && KIT.tow.parked) || [], q = T[0] && T[0].at;
  const A = q ? (CITY.areas || []).find((Q) => q[0] >= Q.x0 && q[0] < Q.x1 && q[1] >= Q.y0 && q[1] < Q.y1) : null;
  return 'wóz służb: wyciągnij kierowcę jadącego do zgłoszenia (straż, karetka, laweta) · radiowozy patrolują miasto'
    + (T.length ? ` · ${T.length > 1 ? `${T.length} lawety stoją` : 'laweta stoi'} ${A ? 'w dzielnicy ' + A.name : 'na parkingu'}` : ''); }
function zawLegend(cx, y, fs) {   // view_minimap.js, the whole board: the service jobs' lines under the map
  if (!MAPCAP.jobs || typeof ZAW !== 'object' || !ZAW.on) return; g.textAlign = 'center'; g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`;
  const nx = () => (typeof miniLegNext === 'function' ? miniLegNext() : (y += fs * 1.05) - fs * 1.05);   // (zwyp2 D595: the legend's next line)
  g.fillText('✚ szpital · ▬ złomowisko — w wozie strażackim, karetce, lawecie albo radiowozie wciśnij K: zgłoszenie od dyspozytora', cx, nx(), 2 * cx - 8);
  const how = zawHow(); if (how) g.fillText(how, cx, nx(), 2 * cx - 8); }   // (review fix v255: how to get one)
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)`, found by render.js in rank order
function layer_2055_zawHeap(R) { if (W.peds.some((p) => p.zaw && p.heap > 0)) drawZawHeap(R); }   // R6: after the people — the heap on the stretcher
function layer_7050_zawPlates(R) { drawZawPlates(R); }   // after the light: the hospital's and the scrapyard's boards readable at night
