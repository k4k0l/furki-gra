// @furki rank=1978 view
// furki — v285g (Z310, D3011–D3016; view only — reads W, never writes it): what the five new scenarios (scen5.js), the generic verbs
// (mg_tasma.js) and the personas (mg_persony.js) look like on the page: the people's colours (pilgrims in white, sweepers in orange vests,
// traffic officers in navy, butchers in bloody aprons); the badges on the corner map and the whole board (a cross, a broom, a speed gun, a pig,
// a crescent; the game master's own mark „MG”); the marks of area.mark as a pulsing dashed ring on the ground; mud, ice and foam stains
// (view_olej.js OLEJV.pal); the persona's row in the game master's panel (view_mgmodel.js — saved in this browser: furki.mg.persona; the
// page's ?persona= wins) and its line in JAK GRAĆ.
const SCEN5V = { dash: [0.3, 0.22], key: 'furki.mg.persona', row: null, names: { wujek: 'Wujek Zdzisiek', soltys: 'Sołtys Kazimierz', zbyszek: 'Redaktor Zbyszek',
  kuzyn: 'Kuzyn Losowy', losowy: 'losowy — inny co mecz' } };
if (typeof MAT === 'object' && MAT.ped) Object.assign(MAT.ped, { pielg: '#efe9dc', czyn: '#e8782a', drog: '#24386a', rzez: '#a8242c' });
if (typeof OLEJV === 'object') OLEJV.pal = { bloto: ['#4a3220', '#6e4c2c', 0], lod: ['#bfe3f6', '#eef8ff', 1], piana: ['#ecebe4', '#ffffff', 0] };
if (typeof MINIEV === 'object') {
  MINIEV.kinds.mgmark = ['#ff4fd8', 'znacznik mistrza gry'];
  Object.assign(MINIEV.icons, {
    procesja: (c, x, y, s) => { c.fillRect(x - s * 0.1, y - s * 0.62, s * 0.2, s * 1.24); c.fillRect(x - s * 0.42, y - s * 0.3, s * 0.84, s * 0.2); },   // a cross
    czyn: (c, x, y, s) => { c.lineWidth = Math.max(1.2, s * 0.14); c.beginPath(); c.moveTo(x - s * 0.45, y - s * 0.55); c.lineTo(x + s * 0.1, y + s * 0.1); c.stroke();   // a broom
      c.beginPath(); c.moveTo(x + s * 0.02, y + s * 0.02); c.lineTo(x + s * 0.55, y + s * 0.3); c.lineTo(x + s * 0.3, y + s * 0.58); c.closePath(); c.fill(); },
    drogowka: (c, x, y, s) => { c.fillRect(x - s * 0.5, y - s * 0.32, s * 0.7, s * 0.36); c.fillRect(x - s * 0.2, y, s * 0.18, s * 0.5);   // a speed gun
      c.beginPath(); c.arc(x + s * 0.32, y - s * 0.14, s * 0.18, 0, Math.PI * 2); c.fill(); },
    swinie: (c, x, y, s) => { c.beginPath(); c.ellipse(x, y + s * 0.05, s * 0.55, s * 0.38, 0, 0, Math.PI * 2); c.fill();   // a pig: its body, snout and ears
      c.fillStyle = '#7a2a3a'; c.beginPath(); c.ellipse(x + s * 0.5, y + s * 0.05, s * 0.14, s * 0.12, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x - s * 0.1, y - s * 0.42, s * 0.14, s * 0.14); },
    zacmienie: (c, x, y, s) => { c.beginPath(); c.arc(x, y, s * 0.55, 0, Math.PI * 2); c.fill(); c.fillStyle = MINIEV.bg; c.beginPath(); c.arc(x + s * 0.22, y - s * 0.12, s * 0.48, 0, Math.PI * 2); c.fill(); },
    mgmark: (c, x, y, s) => { c.font = `bold ${Math.round(s * 0.95)}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MG', x, y + s * 0.04);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; } }); }
const mini5k = () => (typeof MINI === 'object' && MINI && MINI.v && MINI.v.k > 0 ? MINI.v.k : 4);   // (the map being drawn: its px per block — view_minimap.js MINI.v)
function mgMarks() {   // view_events.js miniEvPlaces: the game master's marks (mg_tasma.js area.mark) — the host's W.mgmarks, a guest's from the frame ('mk') —
  // and Z320's houses: a little house in its owner's colour on every district somebody bought (karty.js W.eko.dz, the board's areas by name)
  if (typeof W !== 'object' || !W) return []; const out = typeof mgMarksLive === 'function' ? mgMarksLive(W).map((q) => ({ kind: 'mgmark', x: q.x, y: q.y + Math.max(q.r, 16 / mini5k()) })) : [];   // (its
  // badge on the ring's top edge, ≥ 16 px over its middle — a mark at a player sat under his arrow; the ring itself: miniMgRing)
  const E = W.eko, D = typeof kartyDz === 'function' && E && E.dz ? kartyDz() : null;
  if (D) for (const d in E.dz) { const A = D[d], who = E.dz[d]; if (!A || who == null) continue; const r = A.r.slice().sort((a, b) => (b[1] - b[0]) * (b[3] - b[2]) - (a[1] - a[0]) * (a[3] - a[2]))[0];
    out.push({ kind: 'domek' + (who & 3), x: (r[0] + r[1]) / 2, y: (r[2] + r[3]) / 2 }); }
  return out; }
if (typeof MINIEV === 'object') ['#ffb347', '#7cc6e8', '#ff7ae0', '#9be06a'].forEach((col, i) => {   // (the owners' colours of view_karty.js's flag)
  MINIEV.kinds['domek' + i] = [col, 'dzielnica kupiona'];
  MINIEV.icons['domek' + i] = (c, x, y, s) => { c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.02); c.lineTo(x, y - s * 0.55); c.lineTo(x + s * 0.5, y - s * 0.02); c.closePath(); c.fill();
    c.fillRect(x - s * 0.36, y - s * 0.02, s * 0.72, s * 0.5); c.fillStyle = MINIEV.bg; c.fillRect(x - s * 0.1, y + s * 0.16, s * 0.2, s * 0.32); }; });
// Z320's extras (AGENTOWE §12 „animacje: moneta, wachlarz, flaga”; the review D2887: „dźwięk monety, lot karty na minimapę”): a coin's clink when your
// tokens grow (sound.js SND.play 'coin'), and a played card flying from the fan's place into the corner map, shrinking (0.8 s) — drawing only
const KV5 = { seen: null, fly: [], ms: 800 };
function hud_2381_kartyfx(c) {
  const w = typeof W === 'object' && W && W.players ? W : null, E = w && w.eko, me = w && (typeof czatMe === 'function' ? czatMe() : w.players[0]); if (!E || !me) return;
  const t = typeof performance === 'object' ? performance.now() : 0, n = E.t[me.id] | 0, h = (E.h[me.id] || []).slice(), id = (E.guest ? 'g' : 'h') + ':' + w.seed, S = KV5.seen;
  if (S && S.id === id) { if (n > S.n && typeof SND === 'object' && SND && SND.ctx) SND.play({ type: 'coin' });
    if (h.length < S.h.length) { const gone = S.h.find((k, i) => h[i] !== k); KV5.fly.push({ t, k: gone }); } }
  KV5.seen = { id, n, h }; KV5.fly = KV5.fly.filter((f) => t - f.t < KV5.ms); if (!KV5.fly.length) return;
  const B = typeof hudMini === 'function' ? hudMini(c) : null, tx = B ? B.x + B.w / 2 : c.Wd - 60, ty = B ? B.y + B.h / 2 : 60, cw = Math.round(Math.max(44, Math.min(c.Wd / 16, 90)));
  for (const f of KV5.fly) { const u = Math.min(1, (t - f.t) / KV5.ms), e = u * u * (3 - 2 * u), x = c.Wd / 2 + (tx - c.Wd / 2) * e, y = c.Hd - cw + (ty - c.Hd + cw) * e - Math.sin(u * Math.PI) * cw;
    g.save(); g.globalAlpha = 1 - u * 0.6; g.translate(x, y); g.rotate(u * 5); const sc = 1 - u * 0.75; g.scale(sc, sc);
    g.fillStyle = '#f3e6cc'; g.strokeStyle = '#1a1208'; g.lineWidth = 3; g.fillRect(-cw * 0.35, -cw * 0.5, cw * 0.7, cw); g.strokeRect(-cw * 0.35, -cw * 0.5, cw * 0.7, cw);
    g.fillStyle = '#c0392b'; g.fillRect(-cw * 0.35, -cw * 0.5, cw * 0.7, cw * 0.22); g.restore(); } }
function layer_1051_mgmarks(R) {   // the ground: each live mark's dashed ring, pulsing in the game master's pink (its own colour by its icon)
  if (!W.mgmarks || typeof mgMarksLive !== 'function') return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, t = W.cycle || 0;
  for (const q of mgMarksLive(W)) { if (q.x + q.r < vx0 || q.x - q.r > vx1 || q.y + q.r < vy0 || q.y - q.r > vy1) continue; g.save();
    g.globalAlpha = 0.4 + 0.3 * Math.sin(t * 0.15); g.strokeStyle = (typeof TASMA === 'object' && TASMA.kol[q.ik]) || '#ff4fd8'; g.lineWidth = Math.max(2, 0.1 * sc);
    g.setLineDash(SCEN5V.dash.map((v) => v * sc)); g.beginPath(); g.arc(X(q.x), Y(q.y), q.r * sc, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 0.08 + 0.04 * Math.sin(t * 0.15); g.fillStyle = g.strokeStyle; g.fill(); g.restore(); } }   // (its inside faintly pink: a big area is seen from within too)
function miniMgRing(pt, r, ok, big) {   // view_minimap.js: each live mark's dashed ring on the corner map and the whole board, at the map's scale (clipped to its window)
  if (typeof W !== 'object' || !W || !W.mgmarks || typeof mgMarksLive !== 'function') return; const t = W.cycle || 0;
  for (const q of mgMarksLive(W)) { const c = pt(q.x, q.y), rr = Math.abs(pt(q.x + q.r, q.y)[0] - c[0]); if (rr < 2) continue; g.save();
    g.strokeStyle = (typeof TASMA === 'object' && TASMA.kol[q.ik]) || '#ff4fd8'; g.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.15); g.lineWidth = Math.max(1.5, r * (big ? 0.5 : 0.4));
    g.setLineDash([Math.max(3, r), Math.max(2, r * 0.7)]); g.beginPath(); g.arc(c[0], c[1], rr, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 0.12; g.fillStyle = g.strokeStyle; g.fill(); g.restore(); } }
function scen5vWant() {   // the persona chosen in this browser (the page's ?persona= wins — mg_persony.js read it)
  const q = typeof location === 'object' && location && location.search ? new URLSearchParams(location.search).get('persona') : null; if (q || typeof PERSONA !== 'object') return;
  try { const v = localStorage.getItem(SCEN5V.key); if (v && PERSONA.all.includes(v)) PERSONA.want = v; } catch (e) { }   // (no storage: the uncle)
}
function scen5vRow() {   // the panel's row „persona” (once the game master's panel is built)
  if (SCEN5V.row || typeof MGMV !== 'object' || !MGMV.el || typeof PERSONA !== 'object' || !PERSONA.on) return; const d = document.createElement('label'), s = document.createElement('span');
  d.style.cssText = 'display:block;margin:5px 0'; s.style.cssText = 'display:inline-block;width:70px'; s.textContent = 'persona'; const sel = document.createElement('select');
  sel.style.cssText = 'width:calc(100% - 80px);font:12px system-ui'; for (const k of PERSONA.all) { const o = document.createElement('option'); o.value = k; o.textContent = SCEN5V.names[k]; sel.append(o); }
  sel.value = PERSONA.want; sel.addEventListener('change', () => { PERSONA.want = sel.value; try { localStorage.setItem(SCEN5V.key, sel.value); } catch (e) { } });
  for (const ev of ['keydown', 'keyup']) sel.addEventListener(ev, (e) => e.stopPropagation()); d.append(s, sel);
  const b = MGMV.el.querySelector ? MGMV.el.querySelector('b') : null; if (b && b.after) b.after(d); else MGMV.el.prepend(d); SCEN5V.row = sel; }
function jak_2353_persona() {   // v283 (D3077: 2351 was view_mgmodel.js's too — mapa_test) JAK GRAĆ → CO JEST W GRZE: who talks, how to change him, the catalog's new rows and the generic verbs
  if (typeof PERSONA !== 'object' || !PERSONA.on || typeof MG !== 'object' || !MG.on) return null;
  return { t: 'Persona mistrza gry', d: `teraz: ${(PERSONY[MG.persona] || PERSONY.wujek).imie} — do wyboru Wujek Zdzisiek, Sołtys Kazimierz, Redaktor Zbyszek, Kuzyn Losowy `
    + 'albo „losowy” (inny co mecz): panel „Mistrz gry” albo ?persona=; zwracaj się „wujku…”, „sołtysie…”, „redaktorze…”, „kuzynie…”' }; }
function jak_2352_scen5() {
  if (typeof SCEN5 !== 'object' || !SCEN5.on) return null;
  return { t: 'Nowe scenariusze MG', d: 'Procesja, Czyn społeczny, Drogówka z suszarką, Świniobicie, Zaćmienie — poproś na czacie („wujku, zrób procesję”) albo zagłosuj w ankiecie; znacznik na mapie (M)' }; }
if (typeof addEventListener === 'function' && typeof document !== 'undefined' && typeof setInterval === 'function') { scen5vWant(); setInterval(scen5vRow, 1000); }
