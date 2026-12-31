// @furki rank=1835 view
// furki — Z336 (zzycie, D1467–D1468, OWN; the core: zycie.js): what the districts' people wear and what they say while they stand. The clothes
// of the kinds a district's row gives (zycie.js kolory, ZYKOLORY) as MAT.ped colours — a docker's hi-vis, a tourist's loud shirt, a pensioner's
// beige, an estate's tracksuit, an office suit, a reveller's glitter, a drunk's stained coat — drawn as every walker (view_actors.js by p.ubior over p.col;
// a guest gets the colour's name in his frame). Over a walker who stopped for one of his district's behaviours (p.zy: zycie.js zyStep — the
// host's and a lone player's; a guest gets it in NETF 'zy', D1751) a short word: „hik!”, „pstryk!”, „fajka…”; „za Gierka było lepiej” on a bench (D1750).
// View layer only: reads W, never writes it.
if (typeof MAT === 'object' && MAT.ped) Object.assign(MAT.ped, {
  doker: '#e8d02a', doker2: '#ff7a1a', turysta: '#ff4fd0', turysta2: '#3ff0ff', turysta3: '#ffffff', student: '#5ac08a', student2: '#c0e050',
  menel: '#6e5a44', menel2: '#585048', impreza: '#ff2a6a', impreza2: '#e8f040', impreza3: '#b040ff', garnitur: '#3c424c', garnitur2: '#20242c',
  emeryt: '#c8b890', emeryt2: '#9a8a6a', dres: '#2440c0', dres2: '#e8e8f0' });
const ZYVIEW = { on: true, max: 4, far: 0.9 };   // (max: words drawn at once, the nearest; far: its height over the walker, b)
const ZYVIEW2 = { every: 240, say: 110 };   // D1750: a sitter's word — say steps of every (he grumbles, then sits quiet a while)
function zySeated(p, z) {   // he sits on his seat (ludzie.js ludSeat: the host's seatI, a guest's by place) and it is his moment to speak
  const s = typeof ludSeat === 'function' ? ludSeat(W, p) : null; if (!s || Math.hypot(s.x - p.x, s.y - p.y) > 0.02) return false;
  return (W.cycle - z.c) % ZYVIEW2.every < ZYVIEW2.say; }
function hud_0220_zycie(c) {   // Z336: the district's words over the people who stopped for them
  if (!ZYVIEW.on || typeof ZYZACH !== 'object' || !W || !W.peds) return; const { X, Y, sc, vx0, vx1, vy0, vy1, ax, ay } = c; const L = [];
  for (const p of W.peds) { const z = p.zy; if (!z || (p.mode !== 'idle' && p.mode !== 'sit' && p.mode !== 'rezStoi') || W.cycle - z.c > z.t || p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1) continue;
    if (p.mode === 'sit' && !zySeated(p, z)) continue;   // D1750: a pensioner on his bench — the word now and then, once he sits
    const Z = ZYZACH[z.k]; if (Z && Z.napis) L.push([Math.hypot(p.x - ax, p.y - ay), p, Z.napis]); }
  if (!L.length) return; L.sort((a, b) => a[0] - b[0]);
  g.font = `800 ${Math.max(10, Math.round(0.15 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,14,10,0.9)';
  for (const [, p, t] of L.slice(0, ZYVIEW.max)) { const x = X(p.x), y = Y(p.y) - 0.3 * sc - (W.cycle % 46 < 23 ? 0 : 0.02 * sc);
    g.fillStyle = '#ffe8b0'; g.strokeText(t, x, y); g.fillText(t, x, y); }
  g.textAlign = 'left'; }
function jak_2406_zycie() {   // Z336 (rank 2395 was jak_2395_duze's, 2405 v274d's): a row of JAK GRAĆ → CO JEST W GRZE (view_title.js) — what makes a district itself
  if (typeof ZYCIE !== 'object' || !ZYCIE.on || !MAPCAP.city) return null;
  return { t: 'Dzielnice', d: 'każda ma swoich ludzi i swoje auta: w porcie dokerzy w kamizelkach i dostawczaki, w Śródmieściu garnitury, taksówki i limuzyny z szoferem, '
    + 'na Blokowisku emeryci narzekający na ławkach, dresy, maluchy i polonezy, na Starówce turyści z aparatami, na wsi traktory; nocą centrum pustoszeje, a na Starówce '
    + 'i nad morzem zaczyna się impreza — pijani, taksówki, radiowozy, dzieci w domach' }; }
function jak_2431_rez() {   // Z515 (v281n, D2654): a row of JAK GRAĆ → CO JEST W GRZE — the life director (rezyser.js) for a player who stands
  if (typeof REZ !== 'object' || !REZ.on) return null;
  return { t: 'Miasto żyje, gdy stoisz', d: 'postój chwilę w mieście (pieszo albo w stojącym aucie), a co kilkanaście sekund coś wydarzy się samo w kadrze: znajomi się '
    + 'spotykają i gadają, ktoś się kłóci i popycha, drze się do telefonu, ktoś wyprowadza psa, wbiega spóźniony na autobus, żebrak podchodzi po złotówkę, '
    + 'kierowca wychyla się przez okno, auto psuje się na pasie (scenki „rez-stoj”, „rez-klotnia”, „rez-pies”, „rez-zebrak”, „rez-spoznienie”)' }; }
