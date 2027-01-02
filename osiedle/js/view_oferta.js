// @furki rank=1948 view
// furki — Z124 (v285a, D2900–D2904): the view of oferta.js and niepokoj.js. Someone at a phone booth's window (p.of at a 'budka', there) holds the
// receiver at his ear (a pale handset with a dark rim and its cord to the booth — v285a: dark, it was lost on a dark coat); at a kiosk's window his buy shows in his
// hand when his time there is nearly up (a paper, a pack, a scratch card, a ticket — small and pale). With ?ai=1 (BOTVIEW.ai) the districts'
// unease: each uneasy square a red wash by how uneasy it is, its number. View layer only: reads W, never writes it.
const VOFERTA = { ear: 0.09, head: 0.02, hand: 0.13, show: 50, recv: '#efe6c8', cols: { gazeta: '#e9e3d0', fajki: '#d8352a', zdrapka: '#f2c84b', bilet: '#8fd0ff' } };
function drawOferta(c) {
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = c; if (!W.peds || typeof OFERTA !== 'object' || !OFERTA.on || typeof ofSpots !== 'function') return; const S = ofSpots();
  for (const p of W.peds) { const o = p.of; if (!o || p.mode !== 'oferta' || !o.at || o.q || p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1) continue; const s = S[o.i]; if (!s) continue;
    const a = (p.h || 0) * D2R;
    if (s.k === 'budka') { const ex = X(p.x + Math.cos(a) * VOFERTA.ear), ey = Y(p.y - Math.sin(a) * VOFERTA.ear) - VOFERTA.head * sc, pw = Math.max(3, 0.045 * sc), ph = pw * 2.2;
      g.strokeStyle = 'rgba(20,16,14,0.9)'; g.lineWidth = Math.max(1, 0.012 * sc); g.beginPath(); g.moveTo(ex, ey + ph / 2); g.lineTo(X(s.x), Y(s.y)); g.stroke();   // (v285a: the cord to the
      // booth's window — the receiver was dark and 0.2 b over his head, lost; now pale with a dark rim, at his ear, with its cord)
      g.fillStyle = VOFERTA.recv; g.fillRect(ex - pw / 2, ey - ph / 2, pw, ph); g.lineWidth = Math.max(1, 0.015 * sc); g.strokeRect(ex - pw / 2, ey - ph / 2, pw, ph); continue; }   // (the receiver)
    if (o.t > VOFERTA.show) continue; const hx = X(p.x + Math.sin(a) * VOFERTA.hand), hy = Y(p.y + Math.cos(a) * VOFERTA.hand) - 0.1 * sc, w = Math.max(3, 0.07 * sc);
    g.fillStyle = VOFERTA.cols[o.co] || '#ddd'; g.fillRect(hx - w / 2, hy - w * 0.35, w, w * 0.7); } }   // (what he bought, in his hand)
function drawNiep(c) {
  if (!(typeof BOTVIEW === 'object' && BOTVIEW.ai) || typeof NIEP !== 'object' || !W.niep) return; const { X, Y, sc } = c, n = NIEP.cell;
  g.save(); g.font = `700 ${Math.max(10, Math.round(0.2 * sc))}px Inter, sans-serif`; g.textAlign = 'center';
  for (const k of Object.keys(W.niep)) { const i = Math.floor(+k / 4096), j = +k - i * 4096, v = niepAt(W, (i + 0.5) * n, (j + 0.5) * n); if (v <= 0) continue;
    g.fillStyle = `rgba(220,40,30,${(0.08 + 0.3 * v).toFixed(2)})`; const x0 = X(i * n), y0 = Y(j * n), x1 = X((i + 1) * n), y1 = Y((j + 1) * n);
    g.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); g.fillStyle = v >= NIEP.hot ? '#ffd0c8' : 'rgba(255,220,210,0.6)';
    g.fillText(`niepokój ${v.toFixed(2)}`, (x0 + x1) / 2, (y0 + y1) / 2); }
  g.restore(); }
function hud_0213_oferta(c) { drawOferta(c); drawNiep(c); }   // Z124 (v285a, D2900–D2904): the receiver at the ear, the kiosk's buy; ?ai=1 the uneasy squares
function jak_2423_oferta() {   // v283 (D3077: 2419–2422 were view_kanal.js', view_pasy.js', view_mewy.js's — mapa_test) a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof OFERTA !== 'object' || !OFERTA.on) return null;
  return { t: 'Przystanki, kiosk, budka', d: 'ludzie czekają na przystanku (dwóch najdłużej czekających siedzi na ławce pod wiatą), a autobus z ruchu podjeżdża i ich '
    + 'zabiera (z ?przystanki=1 na zatoce nowy przystanek Hotelowa tuż obok startu); przechodnie kupują w kiosku na rynku (kolejka do okienka) i dzwonią z budek telefonicznych, '
    + 'ze słuchawką przy uchu; strzał obok — rzucają wszystko i uciekają (scenki „przystanek-lawka”, „kiosk-kolejka”, „budka-telefon”)' }; }
function jak_2424_niepokoj() {   // a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof NIEP !== 'object' || !NIEP.on) return null;
  return { t: 'Niespokojna okolica', d: 'po strzelaninie, wybuchu albo zabójstwie okolica (kwadrat 10 b i sąsiednie) boi się kilka minut: ludzie chodzą szybciej, '
    + 'przerywają rozmowy, nie stają przy kiosku i chowają się do bram i klatek — na ulicy robi się pusto, póki się nie uspokoi (scenka „niepokoj”; z ?ai=1 kwadraty niepokoju)' }; }
function jak_2425_podworze() {   // a row of JAK GRAĆ → CO JEST W GRZE (view_title.js) — v285a (D2908): podworze.js
  if (typeof PODW !== 'object' || !PODW.on) return null;
  return { t: 'Podwórza i przejścia', d: 'przy strzelaninie przechodnie uciekają bramą na podwórze kamienicy albo w przejście między blokami i kucają tam pod ścianą, '
    + 'gdzie z ulicy ich nie widać; po chwili wychodzą (scenka „podworze-schron”; z ?podworze=0 chowają się tylko we wnękach bram i za autami)' }; }
function jak_2426_otocz() {   // a row of JAK GRAĆ → CO JEST W GRZE (view_title.js) — v285a (D2910–D2912): otocz.js
  if (typeof OTOCZ !== 'object' || !OTOCZ.on) return null;
  return { t: 'Kierowcy patrzą i uciekają', d: 'kierowcy zwalniają, żeby popatrzeć na tłum gapiów, bójkę albo ciało przy drodze (ciało na pasie objeżdżają), '
    + 'trąbią w jeździe na kogoś, kto wlazł im na jezdnię poza pasami, a po strzałach odjeżdżają szybciej — jadący prosto na strzelaninę hamuje i zawraca '
    + '(scenka „kierowcy-otoczenie”; z ?otocz=0 jak dawniej)' }; }
