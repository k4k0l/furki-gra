// @furki rank=1893 view
// furki — Z414 „skok na konwój z kasą” drawn (konwoj.js; zkonwoj, D1340–D1344; view only: reads W — the host's or the guest's copy — never writes it).
//   the cars: VT.KASA the armoured van (dark steel, a yellow „KASA” band on its roof), VT.OCHRONA the guards' car (charcoal, an orange stripe)
//   layer_1967_konwojWorki — the cash bags lying on the street (a fat grey sack, its neck tied, „zł” on it; a slow glint so you find them)
//   layer_2009_konwojNoszone — the bags a player carries, on his back (in a car: one on the roof's edge), and the van's band
//   konwojMarks — the corner map and the whole map M (view_events.js miniEvPlaces): the van while it drives, the bags lying, the hideout while it is on
//     (MAPAKIND rows: what it is, what to do — the one list of places, view_mapa_dane.js)
//   NAVSRC — the GPS arrow and thread: carrying a bag — the hideout; bags lying — the nearest; else the van (view_gps.js)
//   the uncle's SMS (view_czat.js czatSms) once a convoy sets off — the town's tip, in his one window; the feed's lines are the core's own (event)
//   jak_2392_konwoj — the row of JAK GRAĆ → CO JEST W GRZE (view_title.js): what it is and how, findable from the start screen
const KONV = { sms: 0, glint: 46, look: { van: '#3a4048', band: '#f2c230', guard: '#2c2c30', stripe: '#ff8a2a', sack: '#8f8a80', tie: '#5d5248', ink: '#2a2116' } };
if (typeof MAT === 'object' && MAT && MAT.car) { MAT.car.kasa = KONV.look.van; MAT.car.ochrona = KONV.look.guard; }   // (view_actors.js draws a type without a sprite by its colour)
const konvCur = () => (typeof W === 'object' && W && typeof konwojCur === 'function' ? konwojCur(W) : null);
const konvVan = () => (typeof W === 'object' && W ? W.veh.find((V) => V.id === 'KASA' && V.state !== 'wreck') || null : null);
function konvSack(R, x, y, s) {   // one bag at canvas (x, y), s its size in pixels
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + s * 0.15, y + s * 0.35, s * 0.55, s * 0.22, 0, 0, 6.283); g.fill();
  g.fillStyle = KONV.look.sack; g.beginPath(); g.ellipse(x, y, s * 0.5, s * 0.42, 0, 0, 6.283); g.fill();
  g.fillStyle = KONV.look.tie; g.fillRect(x - s * 0.12, y - s * 0.62, s * 0.24, s * 0.22);
  g.fillStyle = KONV.look.ink; g.font = `800 ${Math.max(6, Math.round(s * 0.42))}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('zł', x, y + s * 0.05); g.textBaseline = 'alphabetic'; }
function layer_1967_konwojWorki(R) {   // the bags on the street
  const K = konvCur(); if (!K || !K.bags.length) return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = R;
  for (const b of K.bags) { if (b.done || b.h != null || b.x < vx0 - 1 || b.x > vx1 + 1 || b.y < vy0 - 1 || b.y > vy1 + 1) continue;
    const s = Math.max(5, sc * 0.3), px = X(b.x), py = Y(b.y); konvSack(R, px, py, s);
    if ((W.cycle + b.k * 11) % KONV.glint < 5) { g.fillStyle = 'rgba(255,240,170,0.85)'; g.beginPath(); g.arc(px - s * 0.2, py - s * 0.15, Math.max(1, s * 0.12), 0, 6.283); g.fill(); } } }
function layer_2009_konwojNoszone(R) {   // the bags on their holders' backs; the van's yellow band
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, V = konvVan();
  if (V && V.st.x > vx0 - 2 && V.st.x < vx1 + 2 && V.st.y > vy0 - 2 && V.st.y < vy1 + 2) { const a = V.st.heading * D2R, px = X(V.st.x), py = Y(V.st.y);
    g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = KONV.look.band; g.fillRect(-V.t.W * sc * 0.42, -V.t.L * sc * 0.12, V.t.W * sc * 0.84, V.t.L * sc * 0.22);
    g.fillStyle = KONV.look.ink; g.font = `900 ${Math.max(6, Math.round(sc * 0.17))}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.rotate(Math.PI / 2);
    g.fillText('KASA', 0, 0); g.restore(); g.textBaseline = 'alphabetic'; }
  const K = konvCur(); if (!K) return;
  for (const Q of W.players) { const n = K.bags.filter((b) => !b.done && b.h === Q.id).length; if (!n) continue; const q = Q.foot || (Q.car && Q.car.st); if (!q) continue;
    if (q.x < vx0 - 1 || q.x > vx1 + 1 || q.y < vy0 - 1 || q.y > vy1 + 1) continue; const a = (q.heading || 0) * D2R, back = Q.foot ? 0.16 : (Q.car.t.L / 2) * 0.6, s = Math.max(4, sc * 0.22);
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 0.12; konvSack(R, X(q.x - Math.sin(a) * back + Math.cos(a) * off), Y(q.y - Math.cos(a) * back - Math.sin(a) * off), s); } } }
function konwojMarks() {   // view_events.js miniEvPlaces: [{ kind, x, y }] — the van driving, the bags lying, the hideout while a convoy is on
  const K = konvCur(); if (!K || K.st === 'koniec') return []; const out = [], V = konvVan(), PL = typeof konwojPlaces === 'function' ? konwojPlaces() : null;
  if (V && K.st === 'jedzie') out.push({ kind: 'konwoj', x: V.st.x, y: V.st.y });
  for (const b of K.bags) if (!b.done && b.h == null) out.push({ kind: 'worek', x: b.x, y: b.y });
  if (PL) out.push({ kind: 'dziupla', x: PL.dziupla.x, y: PL.dziupla.y }); return out; }
if (typeof MINIEV === 'object' && MINIEV) { Object.assign(MINIEV.kinds, { konwoj: ['#f2c230', 'konwój z kasą'], worek: ['#c8c0b0', 'worek z kasą'], dziupla: ['#ff8a2a', 'dziupla'] });
  MINIEV.icons.konwoj = (c, x, y, s) => { c.fillStyle = KONV.look.van; c.fillRect(x - s * 0.55, y - s * 0.32, s * 1.1, s * 0.64); c.fillStyle = KONV.look.band;
    c.fillRect(x - s * 0.55, y - s * 0.1, s * 1.1, s * 0.2); };
  MINIEV.icons.worek = (c, x, y, s) => { c.fillStyle = KONV.look.sack; c.beginPath(); c.ellipse(x, y + s * 0.08, s * 0.48, s * 0.4, 0, 0, 6.283); c.fill(); c.fillStyle = KONV.look.tie;
    c.fillRect(x - s * 0.1, y - s * 0.5, s * 0.2, s * 0.2); };
  MINIEV.icons.dziupla = (c, x, y, s) => { c.beginPath(); c.moveTo(x - s * 0.55, y - s * 0.05); c.lineTo(x, y - s * 0.55); c.lineTo(x + s * 0.55, y - s * 0.05); c.closePath(); c.fill();
    c.fillStyle = '#1a1208'; c.fillRect(x - s * 0.4, y - s * 0.05, s * 0.8, s * 0.5); c.fillStyle = '#ffd24a'; c.fillRect(x - s * 0.18, y + s * 0.05, s * 0.36, s * 0.4); }; }
if (typeof MAPAKIND === 'object' && MAPAKIND && typeof MAPAIK === 'object') Object.assign(MAPAKIND, {
  konwoj: { nazwa: 'konwój z kasą', ik: MAPAIK.ev('konwoj'), tab: true,
    co: 'Opancerzona furgonetka z kasą jedzie spod kantoru do zajezdni, za nią eskorta (policja; w grze sieciowej bez policji — ochrona).',
    jak: 'Zatrzymaj ją: taran, strzały, opony albo zablokuj drogę. Potem wysadź tylne drzwi — rakieta, granat albo ołów — i zbierz worki.' },
  worek: { nazwa: 'worek z kasą', ik: MAPAIK.ev('worek'), tab: true, co: 'Worek z kasą leży na ulicy — z konwoju albo z ręki kogoś, kto padł.',
    jak: 'Przejdź po nim pieszo, żeby go wziąć. Z workami idziesz wolniej; gdy zginiesz albo ktoś cię przewróci, wypadają.' },
  dziupla: { nazwa: 'dziupla', ik: MAPAIK.ev('dziupla'), tab: true, co: 'Dziupla — tu oddajesz worki z konwoju, każdy po 1000 zł.',
    jak: 'Dowieź worki (pieszo albo autem, stań). Kto stoi obok, dostaje równą część — albo pozbądź się wspólnika wcześniej.' } });
if (typeof NAVSRC === 'object') NAVSRC.unshift((Wd, P) => {   // GPS: the hideout with a bag on you; else the nearest bag lying; else the van
  const K = Wd && typeof konwojCur === 'function' ? konwojCur(Wd) : null; if (!K || K.st === 'koniec' || !P) return null; const PL = konwojPlaces(); if (!PL) return null;
  if (K.bags.some((b) => !b.done && b.h === P.id)) return { x: PL.dziupla.x, y: PL.dziupla.y, col: '#ff8a2a', lab: 'dziupla', key: 'konwoj-dziupla' };
  const me = posOf(Wd, P), L = K.bags.filter((b) => !b.done && b.h == null).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
  if (L[0]) return { x: L[0].x, y: L[0].y, col: '#e9e0c8', lab: 'worek', key: 'konwoj-worek' };
  return null; });   // (the van itself: on the map, not on the arrow — no mission until you go for it)
function konvWatch() {   // the uncle's SMS once a convoy sets off (host and guest alike, from the copy's W.konwoj)
  const K = konvCur(); if (!K || K.id === KONV.sms || K.st !== 'jedzie' || typeof czatSms !== 'function') return;
  if (typeof nowyCisza === 'function' && nowyCisza()) return;   // v275h (D1945): a newcomer's first goals first — the tip waits, sent then if the van still drives
  KONV.sms = K.id; const PL = konwojPlaces();
  czatSms(`Cynk: konwój z kasą właśnie rusza spod ${PL ? PL.bank.short.toLowerCase() : 'kantoru'} (${PL ? PL.bank.name : 'miasto'}). Eskorta, pancerz, ale tylne drzwi słabe. `
    + 'Worki do dziupli — mapa M. Podzielisz się albo nie, twoja sprawa.'); }
function hud_2357_konwoj(c) { konvWatch(); }   // (no text of its own on the screen: the SMS window and the feed's lines carry it)
function jak_2392_konwoj() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the convoy's row
  if (typeof KONWOJ !== 'object' || !KONWOJ.on || typeof konwojPlaces !== 'function' || !konwojPlaces()) return null;
  return { t: 'Skok na konwój z kasą', d: 'co kilka minut wujek pisze SMS: opancerzona furgonetka z eskortą jedzie spod kantoru do zajezdni (znak na mapie M). '
    + 'Zatrzymaj ją, wysadź tylne drzwi, zbierz worki (wolniej z nimi idziesz) i dowieź do dziupli — 1000 zł za worek, dzielone na tych, co stoją obok. '
    + 'W sieci: współpraca albo zdrada — worki wypadają, gdy ktoś zginie (scenka „konwoj”)' }; }
