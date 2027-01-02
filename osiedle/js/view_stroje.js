// @furki rank=1405 view
// furki — Z507 (Michał 31.12 01:49: „Ekipa remontowa dalej wygląda zupełnie, jakby pochodziła z epoki sprzed ragdoll. Na dożynkach wszyscy na polu
// wyglądają jak ekipa remontowa, ale jak się ich przejedzie, ich ragdoll nie ma już kamizelki.”; v281i, D2560–D2562, OWN, to his veto). ONE outfit
// table for the figure from above (view_ludzie.js ludFig), the knocked-down rag doll (view_ragdoll.js drawRag), the body on the ground and the
// dead man's puppet (view_ragsim.js drawPups): a row by the outfit's key — the body's colour the core gives the dead (collide.js vestCol: 'vest'
// for a crewman, the harvest's own 'zn1'–'zn6', scen.js SCENSTROJ) — so the man wears the same clothes standing, knocked down and dead:
//   torso — the vest or shirt over the shoulders (from above the torso is the shoulders' line); arms — the sleeves; pasy — the reflective straps
//   over each shoulder (f: the strap's place across the shoulders, ±); glowa — over the head: kask (a hard hat), kapelusz (a straw hat, its brim
//   wider than the head; knocked off beside the head on the ground), chusta (a kerchief tied at the back); narzedzie — grabie: a rake in his hand.
// Before: the crew's look was the old blob's kit (view_crews.js drawCrewKit: an orange ellipse and a yellow ball over the new figure), the
// harvest's people the same crew, and the rag doll of a man knocked down drew his shirt (p1–p6) — no vest, no helmet. ?stroje=0: as v280.
const STROJE = { on: typeof CITYSW === 'function' ? CITYSW('stroje', true, 'view') : true, band: '#f4f1c8', edge: 'rgba(20,14,8,0.55)',
  kit: {
    vest: { torso: '#ff7a1a', arms: '#4d5a68', pasy: [0.55], glowa: { k: 'kask', col: '#ffd23a', rim: '#b8901a' } },
    zn1: { torso: '#f0ebdc', arms: '#f0ebdc', glowa: { k: 'kapelusz', col: '#e3c56a', rim: '#a8893a' }, narzedzie: 'grabie' },
    zn2: { torso: '#b8302a', arms: '#f0ebdc', glowa: { k: 'chusta', col: '#e9d24a', rim: '#a8922a' } },
    zn3: { torso: '#4f6fa0', arms: '#4f6fa0', glowa: { k: 'kapelusz', col: '#d9b95e', rim: '#9a7d34' } },
    zn4: { torso: '#2f5a32', arms: '#f0ebdc', glowa: { k: 'chusta', col: '#c0302a', rim: '#7a1a16' } },
    zn5: { torso: '#f0ebdc', arms: '#f0ebdc', glowa: { k: 'chusta', col: '#d8508a', rim: '#8a2a52' } },
    zn6: { torso: '#7a4a2a', arms: '#f0ebdc', glowa: { k: 'kapelusz', col: '#e3c56a', rim: '#a8893a' }, narzedzie: 'grabie' },
    marynarz: { torso: '#f6f5f0', arms: '#f6f5f0', kolnierz: '#1f2f5a', glowa: { k: 'czapka', col: '#ffffff', rim: '#1a2238' } } } };   // Z510 (D2563): a sailor in white

if (typeof MAT === 'object' && MAT.ped) for (const [k, S] of Object.entries(STROJE.kit)) if (!MAT.ped[k]) MAT.ped[k] = S.torso;   // (a body's colour by its key: the torso)
function strojKey(p) {   // the outfit's key of one alive or knocked down — the body's colour the core will give him dead (collide.js vestCol), else his clothes
  if (!p) return null; const k = typeof vestCol === 'function' ? vestCol(p) : p.col; return k; }
function strojOf(k) { return STROJE.on && k && STROJE.kit[k] ? STROJE.kit[k] : null; }   // the row, or null (an ordinary man: as before)
const strojPed = (p) => (p && p.mode !== 'dead' ? strojOf(strojKey(p)) : null);   // view_ludzie.js, view_actors.js: a living or knocked-down man's row
function strojPasy(g, S, px, py, sh) {   // the figure from above: the reflective straps over the shoulders (px, py: the figure's frame — ludPx, ludPy; sh: the shoulders' half width)
  if (S.kolnierz) { g.strokeStyle = S.kolnierz; g.lineWidth = Math.max(1, FIGW.torso * 0.5 * LUDV.f.S); g.beginPath();   // (Z510: a sailor's navy collar on his back)
    g.moveTo(px(-FIGW.torso * 0.35, -sh * 0.55), py(-FIGW.torso * 0.35, -sh * 0.55)); g.lineTo(px(-FIGW.torso * 0.35, sh * 0.55), py(-FIGW.torso * 0.35, sh * 0.55)); g.stroke(); }
  if (!S.pasy) return; const w = FIGW.torso * 0.6; g.strokeStyle = STROJE.band; g.lineWidth = Math.max(1, 0.016 * LUDV.f.S); g.beginPath();
  for (const f of S.pasy) for (const s of [-1, 1]) { g.moveTo(px(-w, s * sh * f), py(-w, s * sh * f)); g.lineTo(px(w, s * sh * f), py(w, s * sh * f)); } g.stroke(); }
function strojGlowa(g, S, hx, hy, r, bx, by, fine) {   // over the head (centre hx, hy; r its radius; bx, by: the back of the head) — the hat, the helmet, the kerchief
  const G = S.glowa; if (!G) return false; g.lineWidth = Math.max(1, r * 0.16);
  if (G.k === 'kapelusz') { g.fillStyle = G.col; g.strokeStyle = G.rim; g.beginPath(); g.arc(hx, hy, r * 1.75, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = G.rim; g.beginPath(); g.arc(hx, hy, r * 0.95, 0, Math.PI * 2); g.fill(); if (fine) { g.fillStyle = G.col; g.beginPath(); g.arc(hx, hy, r * 0.7, 0, Math.PI * 2); g.fill(); }
    return true; }
  if (G.k === 'kask') { g.fillStyle = G.col; g.strokeStyle = G.rim; g.beginPath(); g.arc(hx, hy, r * 1.12, 0, Math.PI * 2); g.fill(); g.stroke();
    if (fine) { g.beginPath(); g.moveTo(hx + (hx - bx) * 1.1, hy + (hy - by) * 1.1); g.lineTo(hx - (hx - bx) * 1.1, hy - (hy - by) * 1.1); g.stroke(); } return true; }   // (its ridge)
  if (G.k === 'czapka') { g.fillStyle = G.col; g.strokeStyle = G.rim; g.lineWidth = Math.max(1, r * 0.28); g.beginPath(); g.arc(hx, hy, r * 1.08, 0, Math.PI * 2); g.fill(); g.stroke();
    return true; }   // (Z510: a sailor's white cap, its dark band round it)
  if (G.k === 'chusta') { g.fillStyle = G.col; g.beginPath(); g.arc(bx, by, r * 0.92, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(hx + (bx - hx) * 2.1, hy + (by - hy) * 2.1, r * 0.32, 0, Math.PI * 2); g.fill(); return true; }   // (the knot at the back)
  return false; }
function strojNarz(g, S, hx, hy, ux, uy, sc) {   // a tool in the right hand (hx, hy), its head ux, uy the way ahead — a rake
  if (S.narzedzie !== 'grabie') return; const L = 0.3 * sc, ex = hx + ux * L, ey = hy + uy * L; g.strokeStyle = '#8a6a3a'; g.lineWidth = Math.max(1, 0.014 * sc); g.lineCap = 'round';
  g.beginPath(); g.moveTo(hx - ux * 0.08 * sc, hy - uy * 0.08 * sc); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#5a4a3a'; g.beginPath();
  g.moveTo(ex - uy * 0.07 * sc, ey + ux * 0.07 * sc); g.lineTo(ex + uy * 0.07 * sc, ey - ux * 0.07 * sc); g.stroke(); }
// the rag doll (view_ragdoll.js drawRag, the body's own frame, −y ahead, s the scale): the straps across the torso, the head's cover; a hat knocked off
function strojRag(g, S, s) {
  if (S.pasy) { g.strokeStyle = STROJE.band; g.lineWidth = Math.max(1, 0.016 * s); g.beginPath();
    for (const f of S.pasy) for (const q of [-1, 1]) { g.moveTo(q * FIGW.torso / 2 * f * s, -0.1 * s); g.lineTo(q * FIGW.torso / 2 * f * s, 0.1 * s); } g.stroke(); }
  const G = S.glowa; if (!G) return; const r = FIGW.head * s;
  if (G.k === 'kapelusz') { g.fillStyle = G.col; g.strokeStyle = G.rim; g.lineWidth = Math.max(1, r * 0.16); g.beginPath(); g.arc(0.13 * s, -0.22 * s, r * 1.6, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = G.rim; g.beginPath(); g.arc(0.13 * s, -0.22 * s, r * 0.85, 0, Math.PI * 2); g.fill(); return; }   // (knocked off: beside his head)
  g.fillStyle = G.col; g.beginPath(); g.arc(0, -0.14 * s, r * (G.k === 'kask' ? 1.1 : 0.98), 0, Math.PI * 2); g.fill(); }
// the puppet (view_ragsim.js drawPups): the straps over its torso stroke a→b; over its head point (hx, hy), the neck at nx, ny — the same cover
function strojPupPasy(g, S, ax, ay, bx, by, s2) {
  if (S.pasy) { const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, w = FIGW.torso * 0.5 * s2; g.strokeStyle = STROJE.band; g.lineWidth = Math.max(1, 0.016 * s2); g.beginPath();
    for (const f of S.pasy) for (const q of [-1, 1]) { const ox = -uy * w * f * q, oy = ux * w * f * q; g.moveTo(ax + ox, ay + oy); g.lineTo(bx + ox, by + oy); } g.stroke(); } }
function strojPupGlowa(g, S, hx, hy, nx, ny, s2) {   // → true: the head's cover drawn over the hair (a hat knocked off: false — the hair as ever)
  const G = S.glowa; if (!G) return false; const r = FIGW.head * s2;
  if (G.k === 'kapelusz') { g.fillStyle = G.col; g.strokeStyle = G.rim; g.lineWidth = Math.max(1, r * 0.16); const kx = hx + (hx - nx) * 1.6 + 0.08 * s2, ky = hy + (hy - ny) * 1.6;
    g.beginPath(); g.arc(kx, ky, r * 1.6, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = G.rim; g.beginPath(); g.arc(kx, ky, r * 0.85, 0, Math.PI * 2); g.fill(); return false; }
  g.fillStyle = G.col; g.beginPath(); g.arc(hx + (hx - nx) * (G.k === 'kask' ? 0 : 0.25), hy + (hy - ny) * (G.k === 'kask' ? 0 : 0.25), r * (G.k === 'kask' ? 1.1 : 0.9), 0, Math.PI * 2); g.fill();
  return true; }
