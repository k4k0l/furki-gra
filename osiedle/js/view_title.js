// @furki rank=1990 view
// furki — the start screen (Z114, Z120; Michał 2.12: „osiedle.html powinno otwierać całą grę … z ekranem startowym … Wow!”; pivot 23.11:
// a title like a cracked DOS game of the 90s, „Cracked by Cl4ud3”). All OWN, all drawn here from primitives: a 5×7 pixel font, the
// FURKI logo in amber copper bars, a sine scroller, a chiptune in WebAudio, and beside the chosen option our own car rolling about the
// axis that points at the label (the original's menu idea, own model and drawing). Behind it the live town runs (attract mode: the camera rides
// along with a car of the traffic). Keys and the mouse belong to the menu while it is up; Esc in the game brings it back.
// It does nothing on a page without #title (the network page loads every view_*.js).
// Z474 (D1200, Michał 28.12 „Ekran pauzy ma inną czcionkę!”): the start screen's 5×7 pixel font as its own object above the start screen, so
// the Esc menu (view_menu.js) draws in it too — also on the network page, which loads this file but has no start screen (TITLE null there)
// the 5×7 pixel font of the start screen, shared (Z483: the intro film, view_kino.js, writes its captions and its 3D title with it)
const PIXF = (() => {
  // 5×7 pixel font: each glyph is 7 rows of 5 bits; Polish marks as an extra row above (acute, dot) or below (ogonek)
  const F = { A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
    E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31], Ł: [16, 16, 18, 20, 24, 16, 31],
    0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2],
    5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
    ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4],
    '-': [0, 0, 0, 31, 0, 0, 0], ':': [0, 12, 12, 0, 12, 12, 0], '/': [1, 1, 2, 4, 8, 16, 16], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8],
    '+': [0, 4, 4, 31, 4, 4, 0], '~': [0, 0, 8, 21, 2, 0, 0], '…': [0, 0, 0, 0, 0, 0, 21],   // (Z352: ~ for the console; Z344's „ZET…”)
    '·': [0, 0, 0, 4, 0, 0, 0], "'": [4, 4, 8, 0, 0, 0, 0], '*': [0, 21, 14, 31, 14, 21, 0], '>': [8, 4, 2, 1, 2, 4, 8],
    '<': [2, 4, 8, 16, 8, 4, 2], '=': [0, 0, 31, 0, 31, 0, 0], '—': [0, 0, 0, 31, 0, 0, 0], _: [0, 0, 0, 0, 0, 0, 31],   // (_: Z235, a nickname's)
    '↑': [4, 14, 21, 4, 4, 4, 4], '↓': [4, 4, 4, 4, 21, 14, 4], '←': [0, 4, 8, 31, 8, 4, 0], '→': [0, 4, 2, 31, 2, 4, 0], '–': [0, 0, 0, 14, 0, 0, 0],
    '„': [0, 0, 0, 0, 27, 9, 18], '”': [27, 9, 18, 0, 0, 0, 0], '"': [10, 10, 0, 0, 0, 0, 0], ';': [0, 12, 12, 0, 12, 4, 8], '%': [24, 25, 2, 4, 8, 19, 3] };
  // (Z474: the Esc menu's keys — ↑ ↓ wybierz, ← → zmienia — its quotes and the rest of its lines)
  // the Polish letters: [base, above (4 acute, 2 dot), below (ogonek)]
  const MARK = { Ą: ['A', 0, 2], Ć: ['C', 4, 0], Ę: ['E', 0, 2], Ń: ['N', 4, 0], Ó: ['O', 4, 0], Ś: ['S', 4, 0], Ź: ['Z', 4, 0], Ż: ['Z', 2, 0] };
  function glyph(ch) { const m = MARK[ch]; return m ? { rows: F[m[0]], up: m[1], down: m[2] } : { rows: F[ch] || F['?'], up: 0, down: 0 }; }
  function text(g, s, x, y, px, fill) {   // draws a string of the pixel font — the fill callback gives a colour (or none) per letter, column and row — and returns its width
    let cx = x; [...s.toUpperCase()].forEach((ch, i) => { const G = glyph(ch);
      const q = px - (px > 3 ? 1 : 0);   // a gap between the pixels when they are big
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (G.rows[r] >> (4 - c) & 1) { const col = fill(i, c, r); if (col) { g.fillStyle = col; g.fillRect(cx + c * px, y + r * px, q, q); } }
      if (G.up) { g.fillStyle = fill(i, 2, -1) || '#ffcf6a'; if (G.up === 4) g.fillRect(cx + 2 * px, y - 2 * px, px * 2 - 1, px - 1); else g.fillRect(cx + 2 * px, y - 2 * px, px - 1, px - 1); }
      if (G.down) { g.fillStyle = fill(i, 3, 7) || '#ffcf6a'; g.fillRect(cx + 3 * px, y + 7 * px, px - 1, px - 1); g.fillRect(cx + 4 * px, y + 8 * px, px - 1, px - 1); }
      cx += 6 * px; }); return cx - x; }
  const width = (s, px) => [...s].length * 6 * px;
  const has = (ch) => !!(F[ch.toUpperCase()] || MARK[ch.toUpperCase()]);   // a glyph for it (the rest: dropped before drawing — view_tryb.js, view_menu.js)
  return { F, MARK, glyph, text, width, has }; })();
// v274j (D1832, D1816 item 4): ON A PHONE the menu's lines a thumb's TITLEMOB.tap CSS px apart, as many as fit between the logo and the description, the
// rest scrolled (a drag scrolls, a tap runs a line); the description wrapped inside the screen at the lines' size; the scroller and the prompt say „DOTKNIJ”
const TITLEMOB = { tap: 44, top: 0.3, edge: 13 };
function titleMob() { return typeof MOB === 'object' && !!MOB && !!MOB.on; }
// v275h (D1954; D1690 item 7: „NACIŚNIJ KLAWISZ” while the arrows and Enter drive it; a touch screen without the phone's mode said it too): the prompt
// says the hands — the keys' „STRZAŁKI I ENTER”, a touch screen's „DOTKNIJ EKRANU”. TZACH.on false: as v275
const TZACH = { on: true };
const titleTouch = () => TZACH.on && typeof matchMedia === 'function' && !!matchMedia('(pointer: coarse)').matches;
function titleZacheta(touch) { return touch ? 'DOTKNIJ EKRANU' : TZACH.on ? 'STRZAŁKI I ENTER' : 'NACIŚNIJ KLAWISZ'; }   // pure: the start screen's prompt
function titleMobRows(CW, CH, L, n, sel, first, r, dl = 2, keep = true) {   // pure: a phone's list → { gap, top, first, vis, below } (canvas px; r: px a CSS px)
  const gap = Math.max(L.gap, Math.round(TITLEMOB.tap * r)), top = Math.min(L.top, Math.round(CH * TITLEMOB.top)), descH = dl * L.u * 10 + L.u * 4;
  const vis = Math.max(1, Math.min(n, Math.floor((CH - L.sp * 14 - descH - top) / gap)));
  let f = Math.max(0, Math.min(n - vis, Math.round(first) || 0)); if (keep && sel < f) f = sel; else if (keep && sel >= f + vis) f = sel - vis + 1;
  return { gap, top, first: f, vis, below: top + vis * gap + L.u * 2 }; }
function titleWrap(t, px, maxW, width) {   // pure: words in lines no wider than maxW in the pixel font at px (width: PIXF.width)
  const out = []; let cur = ''; for (const s of String(t).split(' ')) { const q = cur ? cur + ' ' + s : s; if (cur && width(q, px) > maxW) { out.push(cur); cur = s; } else cur = q; }
  if (cur) out.push(cur); return out; }
// v278c (D2270; question 22, Michał 30.12: „Stała mała linia na ekranie tytułowym; nie zatrzymuje gracza”): the 18+ line, small and fixed above the logo,
// in the start screen's pixel font, on every list of it (the menu, the settings, the keys); the scroller no longer starts with it (D2271). T18.on false: as v277
const T18 = { on: true, s: 'TYLKO DLA DOROSŁYCH · 18+ · KREW, PRZEMOC, WULGARYZMY', col: 'rgba(255,205,140,0.82)', old: ' TYLKO DLA DOROSŁYCH (18+): KREW, PRZEMOC, WULGARYZMY ***' };
function title18(CW, CH, L, r = 0) {   // pure: the 18+ line → { px, rows: [{ s, x, y, w }], top, bottom } (canvas px; r: a phone's px a CSS px, 0: not a phone)
  const side = r ? (CW > CH ? 60 : TITLEMOB.edge) * r : L.u * 6, maxW = CW - 2 * side, band = L.ly - L.u;   // (a phone on its side: the notch)
  const wrap = (px) => { const out = []; let cur = '';   // the line's parts kept whole: a row breaks at a „·”, never inside „18+”
    for (const p of T18.s.split(' · ')) { const q = cur ? cur + ' · ' + p : p; if (cur && PIXF.width(q, px) > maxW) { out.push(cur); cur = p; } else cur = q; }
    if (cur) out.push(cur); return out; };
  const hOf = (n, px) => (2 + (n - 1) * 10 + 9) * px;   // (an acute above the first row, an ogonek below the last)
  let px = Math.max(2, L.u - 1, r ? Math.round(1.5 * r) : 0), rows = wrap(px);
  while (px > 2 && hOf(rows.length, px) > band) { px--; rows = wrap(px); }
  const H = hOf(rows.length, px), y0 = Math.max(0, Math.round((band - H) / 2)) + 2 * px;
  return { px, top: y0 - 2 * px, bottom: y0 - 2 * px + H, rows: rows.map((s, i) => { const w = PIXF.width(s, px); return { s, w, x: Math.round((CW - w) / 2), y: y0 + i * 10 * px }; }) }; }
// v280f (D2355; the newcomer's audit 31.12 item 5: USTAWIENIA → DO SPRAWDZENIA opened sceny.html, the owner's internal journal of reports, to any
// stranger): the line only in the Lab — the public export flips TITLELAB.sprawdz to false (experiments/release_official.mjs T10-sprawdz-off); there
// ?lab=1 or a local page still shows it
const TITLELAB = { sprawdz: false };
function titleSprawdz() {   // the settings' DO SPRAWDZENIA line shown on this page
  if (TITLELAB.sprawdz) return true; const L = typeof location === 'object' && location ? location : {};
  return /[?&]lab=1(?:&|$)/.test(L.search || '') || /^(?:localhost|127\.0\.0\.1)$/.test(L.hostname || ''); }
const TITLE = (() => {
  const root = typeof document !== 'undefined' && document.getElementById('title');
  if (!root || typeof root.querySelector !== 'function') return null;   // (a page without it, or a headless stub: nothing to do)
  const { F, MARK, text, width } = PIXF;   // (Z474: the font is PIXF's now; Z483 the film shares it)
  // the car for the menu: boxes in the car's own frame (x forward, y left, z up), as the sandbox draws it from above — our own shape
  const box = (x0, x1, y0, y1, z0, z1, col) => ({ v: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col });
  const QUADS = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]];
  const CAR = [box(-0.45, 0.45, -0.21, 0.21, 0.07, 0.24, [214, 92, 38]), box(-0.25, 0.16, -0.18, 0.18, 0.24, 0.37, [58, 52, 60]),
    box(0.16, 0.2, -0.17, 0.17, 0.24, 0.33, [120, 150, 170]), box(0.38, 0.45, -0.19, 0.19, 0.13, 0.2, [255, 226, 150]),
    ...[[0.28, 0.2], [0.28, -0.2], [-0.28, 0.2], [-0.28, -0.2]].map(([x, y]) => box(x - 0.09, x + 0.09, y - 0.05, y + 0.05, 0, 0.16, [26, 22, 20]))];
  function drawCar(g, cx, cy, size, roll) {   // the car's nose points right, at the label; it rolls about that axis, seen a little from above and in front
    const cr = Math.cos(roll), sr = Math.sin(roll), yaw = -0.5, cyw = Math.cos(yaw), syw = Math.sin(yaw), pit = 0.35, cp = Math.cos(pit), sp = Math.sin(pit), L = [0.4, -0.5, 0.77];
    const tf = ([x, y, z]) => { z -= 0.18; const y1 = y * cr - z * sr, z1 = y * sr + z * cr;   // roll about x (the axis at the label)
      const x2 = x * cyw - y1 * syw, y2 = x * syw + y1 * cyw; const y3 = y2 * cp - z1 * sp, z3 = y2 * sp + z1 * cp; return [x2, y3, z3]; };   // the view: a turn, then a tilt
    const faces = [];
    for (const B of CAR) { const P = B.v.map(tf);
      for (const q of QUADS) { const [a, b, c] = [P[q[0]], P[q[1]], P[q[2]]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(...n) || 1;
        if (n[1] / nl > 0.02) continue;   // facing away (the eye looks along +y)
        const lit = Math.max(0, -(n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / nl), k = 0.32 + 0.68 * lit;
        faces.push({ d: q.reduce((s, i) => s + P[i][1], 0) / 4, pts: q.map((i) => [cx + P[i][0] * size, cy - P[i][2] * size]), col: B.col.map((c) => Math.round(c * k)) }); } }
    faces.sort((p, q) => q.d - p.d);
    for (const f of faces) { g.fillStyle = `rgb(${f.col})`; g.beginPath(); f.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
  }
  // the chiptune: a lead in square waves, a bass in triangles, 8 bars at 132 bpm, our own tune
  const LEAD = 'E5 G5 A5 G5 E5 D5 E5 . C5 D5 E5 G5 A5 . G5 . E5 G5 A5 B5 C6 B5 A5 G5 E5 . D5 . E5 . . .', BASS = 'A2 . A2 . C3 . C3 . G2 . G2 . E2 . E2 . A2 . A2 . F2 . F2 . G2 . G2 . E2 . B2 .';
  const hz = (n) => { const m = /^([A-G])(\d)$/.exec(n); if (!m) return 0; const k = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] - 4) * 12; return 440 * 2 ** (k / 12); };
  let ac = null, music = null;
  function tune(on) { if (!on) { if (music) { clearInterval(music.t); music.g.gain.value = 0; music = null; } return; }
    if (music) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const g = ac.createGain(); g.gain.value = 0.05; g.connect(ac.destination); const lead = LEAD.split(' '), bass = BASS.split(' '), step = 60 / 132 / 2; let i = 0, next = ac.currentTime + 0.05;
    const note = (f, t, type, vol, len) => { if (!f) return; const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.value = f; e.gain.setValueAtTime(vol, t);
      e.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(e); e.connect(g); o.start(t); o.stop(t + len + 0.02); };
    music = { g, t: setInterval(() => { while (next < ac.currentTime + 0.25) { note(hz(lead[i % lead.length]), next, 'square', 0.5, step * 0.9);
      note(hz(bass[i % bass.length]), next, 'triangle', 0.9, step * 1.6); i++; next += step; } }, 60) }; }
  // the menu
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), Q = new URLSearchParams(location.search);
  const titleIdz = (href) => { if (typeof wyjIdz === 'function') wyjIdz(); location.href = href; };   // zui4 (D1054): the menu's own page change — no „leave?”
  const go = (q) => { const u = new URL(location.href); u.search = q; titleIdz(u.href); };
  const titleVer = () => { const m = /\bv\d+\b/.exec(String(document.title || '')); return m ? ` · ${m[0]}` : ''; };   // („FURKI — v274”: the page's version)
  const board = () => { hide(); if (typeof introGo === 'function') introGo(); };   // Z251: the board on this page — its start's flight (view_intro.js)
// Z484 (D2300, Michał 30.12: „Stare plansze jak stare miasto, wieś, blokowisko powinniśmy ukryć — przyzwyczaiłem się do nowego miasta-zatoki”):
// the old boards' lines (old: OSIEDLE, STARE MIASTO; the network game's W STARYM MIEŚCIE, NA OSIEDLU) only with ?stare=1 — their addresses
// (?map=miasto, ?map=wies, ?play=1 on the estate) still play them (the tests, the scenes, the probes); STARE.on false: no old board in any list
  const STARE = { on: typeof CITYSW === 'function' ? CITYSW('stare', false, 'view') : Q.has('stare') && Q.get('stare') !== '0' };
// v285h (Z233, D2972–D2974): the boards' lines from the registry (map_registry.js MAPREG: each board's menu — title, net, pick, each with
// its ord — and its flag stare), none listed here; this page's board the core's (MAPNOW: map_zatoka.js MAPID read the address — no or an
// unknown ?map= is the registry's first, the estate, which ?play=1 alone opens)
  const REG = typeof MAPREG === 'object' && MAPREG ? Object.values(MAPREG) : [], HEREID = ((typeof MAPNOW === 'object' && MAPNOW) || REG[0] || {}).id;
  const regLines = (k) => REG.filter((r) => r.menu && r.menu[k]).sort((a, b) => a.menu[k].ord - b.menu[k].ord);
  const BOARDS = regLines('title').map((r) => ({ t: r.menu.title.t, d: r.menu.title.d, id: r.id, town: !r.legacy, old: !!r.menu.stare,
    run: () => (r.id === HEREID ? board() : go(r === REG[0] ? '?play=1' : `?map=${r.id}&play=1`)) }));   // (its own page: its start; else its address)
  const BMAIN = (BOARDS.find((i) => i.id === HEREID && i.town && (STARE.on || !i.old)) || BOARDS.find((i) => STARE.on || !i.old) || {}).t;   // the
  // menu's board line: this town's own (D153: the old town's page with ?stare=1 on STARE MIASTO), else the first shown (MIASTO)
  const ITEMS0 = [
    ...BOARDS,   // Z228 (v222) MIASTO, Z268: the village in it; OSIEDLE (v229: from the village too); D153 STARE MIASTO — v285h: from the registry
    { t: 'JAK GRAĆ', d: 'klawisze · karta z nimi pokaże się znowu w grze', run: () => { sub = 'keys'; if (typeof keyCardAgain === 'function') keyCardAgain(); } },   // Z260: up here
    ...(typeof TRYB === 'object' && TRYB.on ? [{ t: 'TRYBY', d: 'mecze z botami: gorący ziemniak, król mostu, obława na kwartale, kurier', run: () => { sub = 'tryby'; sel = 0; } }]
      : []),   // M6 (ztryb, D621): view_tryb.js — none with ?tryby=0
    ...(typeof KRONIKA === 'object' && KRONIKA.on && typeof kronOpen === 'function' ? [{ t: 'KRONIKA', d: 'co się dziś stało w mieście, Twoje odznaki, SMS-y od Wujka (w grze: G)',
      run: () => { board(); kronOpen(false); } }] : []),   // M9 (zkron, D685): view_kronika.js
    { t: 'BOTY', val: () => bots().n, d: 'przeciwnicy komputerowi: 0, 1, 2 albo 3 (enter zmienia)', run: () => bots(1) },   // Z125 (D87): in both maps
    { t: 'DWÓCH GRACZY', d: 'jeden ekran, dwie połówki · enter: TAK / NIE', get: () => !!(document.getElementById('opt-split') || {}).checked,   // zmenu (U-51, D983):
      flip: () => { const o = document.getElementById('opt-split'); if (o) o.click(); } },   // on and off here and in the Esc menu (it could only be turned on)
    { t: 'GRA PRZEZ SIEĆ', d: STARE.on ? 'w mieście albo na osiedlu: pokój, kod, link' : 'w mieście nad zatoką: pokój, kod, link', run: () => { sub = 'net';   // Z117 slice 9:
      sel = Math.max(0, NET.findIndex((i) => i.here && i.here())); } },   // the map first (this page's map chosen; Z484: else W MIEŚCIE; v279 D2310: NET's own here, no board id)
    { t: 'PSEUDONIM', val: () => nickNow() || 'WPISZ', d: 'twoje imię w grze · tu też dziesiątka twoich najlepszych wyników', run: () => nickOpen() },   // Z235 B1
    { t: 'USTAWIENIA', d: 'dźwięk, radio na żywo, kamera, tempo, noc, pogoda, panel', run: () => { sub = 'set'; sel = 0; } },
    { t: 'INTRO', d: 'film jak z lat 90: noc, drab i furka · klawisz — dalej, esc — menu', run: () => kino('intro') },   // Z483 (view_kino.js)
    { t: 'CREDITS', d: `kto zrobił furki, muzyka, licencja${titleVer()} · esc — menu`, run: () => kino('credits') },   // v275m (D1976): the version too
  ].filter((i) => STARE.on || !i.old);   // Z484 (D2300): the old boards' lines only with ?stare=1
  // v275h (D1954; D1920 item 10, D1690 item 7 — the start screen had 13 lines): SEVEN — the town (on the old town's page: the old town), how to play,
  // the modes, two players, the network game, the settings, WIĘCEJ (the rest: the other boards, the chronicle, the bots, the nickname, the film, the credits,
  // WRÓĆ). ITEMS keeps every line, the seven first (their indexes hold; OSIEDLE, second before, moved under WIĘCEJ — title_probe goes by the names
  // since D2065); ?menu7=0 or TITLE7.on false: the 13 as v275
// Z484 (D2301, Michał 30.12: „Intro powinno być na najwyższym miejscu”): INTRO the first line, then the town; still seven — DWÓCH GRACZY moved under
// WIĘCEJ (D2302: one screen, two halves, the second player on WASD — the least used, useless on a phone, and the Esc menu has it in the game)
  const TITLE7 = { on: Q.get('menu7') !== '0', main: ['INTRO', BMAIN, 'JAK GRAĆ', 'TRYBY', 'GRA PRZEZ SIEĆ', 'USTAWIENIA'] };
  const MAIN0 = TITLE7.main.map((t) => ITEMS0.find((i) => i.t === t)).filter(Boolean), REST = ITEMS0.filter((i) => !MAIN0.includes(i));
  const WIECEJ = { t: 'WIĘCEJ', d: `${STARE.on ? 'inne plansze, ' : ''}dwóch graczy, kronika, boty, pseudonim, credits`, run: () => { sub = 'more'; sel = 0; } };
  const ITEMS = TITLE7.on ? [...MAIN0, WIECEJ, ...REST] : ITEMS0, MAIN = TITLE7.on ? ITEMS.slice(0, MAIN0.length + 1) : ITEMS;
  const MORE = [...REST, { t: 'WRÓĆ', run: () => { sub = null; sel = MAIN.indexOf(WIECEJ); } }];
  function titleAt(t) { const i = MAIN.findIndex((x) => x.t === t); if (i >= 0 || !TITLE7.on) { sub = null; sel = Math.max(0, i); return; }   // a line's own list: sub, sel
    sub = 'more'; sel = Math.max(0, MORE.findIndex((x) => x.t === t)); }
  function kino(m) {   // Z483: the intro film or the credits over the menu (view_kino.js); the menu's tune waits, its keys go to the film
    if (typeof kinoGo === 'function') kinoGo(m, { pause: () => tune(false), done: () => { if (shown && started && store('sound') !== false) tune(true); } }); }
  const SETI = () => ITEMS.findIndex((i) => i.t === 'USTAWIENIA'), NICKI = () => ITEMS.findIndex((i) => i.t === 'PSEUDONIM');   // (the settings' line: BOTY
  // came in above it, then PSEUDONIM)
  // Z235 B1: the nickname's panel (index.html #title-nick, DOM over the canvas; view_scores.js keeps the nickname and the top 10 in the browser)
  const NK = (id) => (typeof document.getElementById === 'function' && document.getElementById(id)) || null, SC = () => typeof nickClean === 'function';
  const nickNow = () => (SC() ? nickLoad() : '');
  function nickOpen() { const P = NK('title-nick'), I = NK('nick-in'), L = NK('top10'); if (!P || !I || !SC()) return; sub = 'nick';
    if (typeof runRecord === 'function') runRecord();   // (the run so far is in the ten: ui.js)
    I.value = nickLoad(); nickShow(); if (L) topFill(L, topLoad()); P.hidden = false; try { I.focus(); I.select(); } catch (e) { /* (no focus: typed by click) */ } }
  function nickShow() { const I = NK('nick-in'), S = NK('nick-show'); if (I && S) S.textContent = nickClean(I.value) || 'bez pseudonimu'; }
  function nickClose(save) { const P = NK('title-nick'), I = NK('nick-in'); if (save && I && SC()) { nickSave(I.value); if (typeof nickApply === 'function') nickApply(); }
    if (I) try { I.blur(); } catch (e) { /* (nothing focused) */ }
    if (P) P.hidden = true; if (sub === 'nick') titleAt('PSEUDONIM'); }
  { const I = NK('nick-in'), B = NK('nick-ok');   // Enter saves, Esc leaves it as it was; the button saves too
    if (I && I.addEventListener) { I.addEventListener('input', nickShow);
      I.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); nickClose(true); }
        else if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); nickClose(false); } }); }
    if (B && B.addEventListener) B.addEventListener('click', () => nickClose(true)); }
  const NETI = () => ITEMS.findIndex((i) => i.t === 'GRA PRZEZ SIEĆ'), net = (m) => { titleIdz(new URL(`../multiplayer/town.html?map=${m}`, location.href).href); };
  const NETL = regLines('net'), NETHERE = (NETL.find((r) => r.id === HEREID) || NETL.find((r) => !r.menu.stare) || {}).id;   // (a board with no network line
  // of its own — the village, Z268 — chooses the first shown: W MIEŚCIE)
  const NET = [   // Z117 slice 9 (the owner's direction: a network deathmatch in a living city): the network game's map, chosen here — v285h: the registry's
    ...NETL.map((r) => ({ t: r.menu.net.t, here: () => r.id === NETHERE, old: !!r.menu.stare, d: r.menu.net.d, run: () => net(r.id) })),   // Z228 (v222) W MIEŚCIE, D153
    { t: 'WRÓĆ', run: () => { sub = null; sel = NETI(); } } ].filter((i) => STARE.on || !i.old);   // (Z484, D2300: the old boards' only with ?stare=1)
  const TRYI = () => ITEMS.findIndex((i) => i.t === 'TRYBY'), TRYM = () => (typeof trybMenu === 'function' ? trybMenu(() => { sub = null; sel = TRYI(); }, hide)
    : [{ t: 'WRÓĆ', run: () => { sub = null; sel = TRYI(); } }]);   // M6: the modes' lines (view_tryb.js trybMenu: each mode, the bots, back)
  const listOf = () => (sub === 'set' ? SET : sub === 'net' ? NET : sub === 'tryby' ? TRYM() : sub === 'more' ? MORE : MAIN);   // (the menu, the settings, the
  // network game's map, the modes, WIĘCEJ's — D1954)   // (the menu, the settings, the network game's map, the modes)
  const bots = (dn = 0, dl = 0) => {   // Z125: the bots' number and level — kept here, honoured by the game (ui.js botsSet) at once
    const q = typeof BOTQ === 'object' ? BOTQ : { n: store('bots') | 0, lvl: store('botLvl') || 3 }; if (!dn && !dl) return q;
    const n = (q.n + dn) % 4, l = dl > 0 ? (q.lvl % 5) + 1 : dl < 0 ? ((q.lvl + 3) % 5) + 1 : q.lvl;
    store('bots', n); store('botLvl', l); if (typeof botsSet === 'function') botsSet(n, l); else { q.n = n; q.lvl = l; }
    return q; };
  const pol = (d) => {   // Z150: the police mode — PEŁNA → ŁAGODNA → WYŁĄCZONA → … (kept here, honoured by the game at once: ui.js polSwitch)
    const L = ['full', 'mild', 'off'], cur = typeof W === 'object' && W && L.includes(W.police) ? W.police : typeof POLQ === 'object' ? POLQ.now
      : L.includes(store('police')) ? store('police') : 'full'; if (!d) return cur;   // (the world's own mode first: a scene sets it — the verifier)
    const m = L[(L.indexOf(cur) + L.length + (d < 0 ? -1 : 1)) % L.length];
    store('police', m); if (typeof polSwitch === 'function') polSwitch(m); else if (typeof POLQ === 'object') POLQ.now = m; return m; };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('furki.' + k)); localStorage.setItem('furki.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const radio = (k, d) => {   // Z165: RADIO and RADIO NA ŻYWO — kept here, honoured by the radio at once (radio.js RADIO.opt)
    if (typeof RADIO === 'object' && RADIO) return RADIO.opt(k, d); const key = k === 'live' ? 'radioLive' : 'radio';
    const v = k === 'live' ? store(key) === true : store(key) !== false; if (d) store(key, !v); return d ? !v : v; };
  const sn = typeof SNIEG !== 'object' || SNIEG.on;   // (D2190, v277c: SNIEG off — no ŚNIEG among the choices, no plough in the line under them)
  const WEATHERNAME = { cycle: 'ZMIENNA', rain: 'DESZCZ', sun: 'SŁOŃCE', ulewa: 'ULEWA', ...(sn ? { snieg: 'ŚNIEG' } : {}), mgla: 'MGŁA' };   // (M10, zpog — view_pogoda.js)
  const weather = (d) => {   // Z266: POGODA — ZMIENNA → DESZCZ → SŁOŃCE (kept here, honoured by the game at once: view_weather.js weatherApply)
    const L = typeof WEATHERSET === 'object' ? WEATHERSET.modes : ['cycle', 'rain', 'sun'], cur = L.includes(store('weather')) ? store('weather') : 'cycle'; if (!d) return cur;
    const m = L[(L.indexOf(cur) + L.length + (d < 0 ? -1 : 1)) % L.length]; store('weather', m); if (typeof weatherApply === 'function') weatherApply(m); return m; };
  const dayNow = () => (typeof dayMode === 'function' ? dayMode() : (document.getElementById('opt-night') || {}).checked ? 'night' : 'day');   // ZEGAR → DZIEŃ → NOC
  const zoomName = () => (typeof VIEWF === 'object' ? ['JAK ORYGINAŁ', 'TROCHĘ DALEJ', 'DALEJ'][VIEWF.opts.indexOf(VIEWF.f)] : null) || 'JAK ORYGINAŁ';   // Z162
  const SET = [
    { t: 'DŹWIĘK', get: () => store('sound') !== false, flip: () => { store('sound', !(store('sound') !== false)); tune(store('sound') !== false); } },
    { t: 'ODDALENIE', val: () => zoomName(), flip: (d = 1) => {   // Z162: the drawn zoom (model.js viewH; no line under the list: 9 lines fill the screen)
      const o = VIEWF.opts; VIEWF.f = o[(o.indexOf(VIEWF.f) + o.length + d) % o.length]; store('zoom', VIEWF.f); }, prev: () => SET.find((i) => i.t === 'ODDALENIE').flip(-1) },
    { t: 'KAMERA POCHYLONA', get: () => typeof TILT === 'object' && TILT.deg > 0, flip: () => { TILT.deg = TILT.deg > 0 ? 0 : TILT.on; store('tilt', TILT.deg); } },   // Z118
    { t: 'PRZELOT NA STARCIE', get: () => store('intro') !== false, flip: () => store('intro', store('intro') === false) },   // Z251: the flight over the town (view_intro.js)
    { t: 'PORA DNIA', val: () => ({ cycle: 'ZEGAR', day: 'DZIEŃ', night: 'NOC' })[dayNow()], flip: () => {   // Z216: the light from the clock, or day, or night
      const m = dayNow(), c = document.getElementById('opt-cycle'), o = document.getElementById('opt-night'), cyc = m === 'night' && typeof DAYCYCLE === 'object';
      if (c) c.checked = cyc; else if (typeof DAYCYCLE === 'object') DAYCYCLE.auto = cyc; if (o) o.checked = m === 'day'; },
      prev: () => { const L = SET.find((i) => i.t === 'PORA DNIA'); L.flip(); L.flip(); } },   // (zmenu, U-48: ← — the three back by one)
    { t: 'POGODA', val: () => WEATHERNAME[weather()], flip: () => weather(1), prev: () => weather(-1),   // Z266 (D207): the weather, view_weather.js
      d: typeof POG === 'object' && POG.on ? (sn ? 'ULEWA ZALEWA · ŚNIEG: PŁUG' : 'ULEWA ZALEWA · MGŁA O ŚWICIE') + ' · W SIECI: POGODA GOSPODARZA'
        : 'DESZCZ: BŁOTO I KAŁUŻE · W SIECI: POGODA GOSPODARZA' },
    { t: 'SZYBKIE TEMPO 30/S', get: () => typeof CPS === 'number' && CPS === 30,   // D107: off = 23/s, the original's pace
      flip: () => { const b = document.getElementById(CPS === 30 ? 'rate-23' : 'rate-30'); if (b) b.click(); } },
    { t: 'PANEL PIASKOWNICY', get: () => store('panel') === true, flip: () => { store('panel', store('panel') !== true); clean(); } },
    { t: 'POZIOM BOTÓW', val: () => bots().lvl, flip: () => bots(0, 1), prev: () => bots(0, -1),   // Z125: 1 (słaby) … 5 (jak Quake 3)
      d: '1 SŁABY · 3 NA START · 5 JAK QUAKE 3: ODCINA CI DROGĘ' },   // (v285b, D2923: the ladder measured, v285b_drabina_test; v283 D3078: shorter — 864 px
      // did not fit 800×600, z162_camera)
    { t: 'POLICJA', val: () => ({ full: 'PEŁNA', mild: 'ŁAGODNA', off: 'WYŁĄCZONA' })[pol()], flip: () => pol(1), prev: () => pol(-1) },   // Z150 (D122): cycles, at once
    { t: 'MAPKA W ROGU', val: () => (typeof miniRest === 'function' && miniRest() === 'corner' ? 'TAK' : 'NIE'),   // Z144; zmapa (D3): M opens the whole map, here the corner
      flip: () => { if (typeof miniCorner === 'function') miniCorner(); } },
    { t: 'RADIO', get: () => radio('on'), flip: () => radio('on', 1), d: 'KAŻDE AUTO MA SWOJĄ STACJĘ, B PRZEŁĄCZA, SYRENA ŚCISZA' },   // Z165
    { t: 'RADIO NA ŻYWO', get: () => radio('live'), flip: () => radio('live', 1), d: 'STACJE Z SIECI · SHIFT+B · PRYWATNIE: PUBLICZNA GRA WYMAGA PRAW' },   // (Z258: on by default)
    { t: 'DO SPRAWDZENIA', d: 'scenki dla sprawdzających: najpierw to, co wróciło', run: () => { titleIdz(new URL('sceny.html', location.href).href); } },   // Z138; Z260: here
    { t: 'WRÓĆ', get: null, flip: () => { sub = null; sel = SETI(); } } ].filter((i) => i.t !== 'DO SPRAWDZENIA' || titleSprawdz());   // (v280f: the Lab's only)
  if (typeof window !== 'undefined') window.TITLEMENU = () => ({ items: ITEMS.map((i) => i.t), main: MAIN.map((i) => i.t), more: MORE.map((i) => i.t),   // (D1954: main, more)
    set: SET.map((i) => i.t), net: NET.map((i) => i.t) });   // (the probes find
  // a line by its name)
  // zmenu (D980, U-43): JAK GRAĆ's keys are the one key table's (view_keycard.js klawDraw) — the 13 lines that lived here disagreed with the card
  const JAKS = { top: 0 }, KEYST = { top: 0 };   // zmapa: the first row of CO JEST W GRZE shown (view_mapa_rys.js jakDraw); zmenu: of the keys (klawDraw)
  // (Z352, D489: the scroller says the chat and the console — the key left of 1)
  const SCROLL = '*** FURKI *** TYLKO DLA DOROSŁYCH (18+): KREW, PRZEMOC, WULGARYZMY *** '   // v276e (D2133): the README's 18+ on the game's own first screen
    + 'OBSERWACJA ZAMIAST DEKOMPILACJI *** WSZYSTKO Z PRYMITYWÓW, ZERO DANYCH GRY *** CRACKED BY CL4UD3 W GRUDNIU 2026 *** '
    + 'POZDROWIENIA DLA WSZYSTKICH, KTÓRZY GONILI SIĘ PO MIEŚCIE PRZEZ LAN *** STRZAŁKI I ENTER — I JEDZIEMY *** '
    + 'T — CZAT *** ~ (KLAWISZ PRZED 1) — KONSOLA: LOGI, OSTRZEŻENIA, POLECENIA, /HELP ***     ';
  const SCROLLMOB = SCROLL.replace('STRZAŁKI I ENTER — I JEDZIEMY', 'DOTKNIJ LINII — I JEDZIEMY')   // (v274j: a phone's words)
    .replace(/T — CZAT \*\*\* .*$/, 'CZAT, MAPA I MENU — PRZYCISK W PRAWYM GÓRNYM ROGU ***     ');
  const SCROLL18 = SCROLL.replace(T18.old, ''), SCROLLMOB18 = SCROLLMOB.replace(T18.old, '');   // (D2271: the 18+ is the fixed line now)
  const scrollNow = () => (titleMob() ? (T18.on ? SCROLLMOB18 : SCROLLMOB) : T18.on ? SCROLL18 : SCROLL);   // the scroller's words this frame
  let mfirst = 0, mlast = -1, drag = null;   // v274j: a phone's first line shown, the line chosen last frame, a finger dragging the list
  const SEL0 = Math.max(0, MAIN.findIndex((i) => i.t === BMAIN));   // Z484 (D2303): the cursor starts on the town, under
  // INTRO (one Enter still plays — the newcomer's first key); D153: the old town's page (with ?stare=1) on STARE MIASTO
  let shown = !Q.has('play'), sel = SEL0, sub = null, t0 = performance.now(), roll = 0, last = t0, started = false;   // (D153: the old town's page on STARE MIASTO)
  const auto = Q.has('test') || Q.has('panel');   // the browser tests (and ?panel) keep the sandbox's page as it was
  const clean = () => document.body.classList.toggle('clean', store('panel') !== true && !auto);   // the game full screen; the sandbox's panel on request
  function hide() { if (sub === 'nick') nickClose(false); shown = false; root.hidden = true; document.body.classList.remove('titled'); tune(false); window.ATTRACT = null; clean();
    const c = document.getElementById('world'); if (c) c.focus(); }
  const layout = (CW, CH) => { let u = Math.max(2, Math.floor(Math.min(CW / 170, CH / 175))); const lp = Math.max(4, Math.floor(Math.min(CW / 37, CH / 35)));
    const n = SET.length, low = (v, k = 10) => { const g = v * k, sp = Math.max(3, v), top = CH * 0.4;   // (the settings' list, its line under it, above the scroller —
      return Math.max(top + (n - 1) * g + 7 * (v + 1) + 3 * v, top + n * g + 2 * v + 7 * Math.max(2, v - 1)) < CH - sp * 12.5; };   // 12 rows since Z150 + Z162 + Z165)
    while (u > 2 && !low(u)) u--;   // a smaller font when the rows would run into the scroller (2560×1600 with 10 settings)
    const k = [12, 11, 10].find((q) => low(u, q)) || 9;   // Z260: the rows wider apart where they fit (the chosen line's box clear of the next)
    // Z312: 9 rows of the font's pixels apart when even 10 runs into the scroller at the smallest font (16 settings with LEKTOR at 800×600)
    const lpm = titleMob() ? Math.max(4, Math.floor((CH * TITLEMOB.top - u * 3 - CH * 0.06) / 10)) : lp;   // (v274j: a phone's logo above its list's top)
    return { u, lp: Math.min(lp, lpm), ly: CH * 0.06, top: CH * 0.4, gap: u * k, sp: Math.max(3, u) }; };   // u: one pixel of the menu's font, lp: of the logo (Z138: 7 lines)
  // Z260 (the newcomer's play-through, finding 7): the chosen line's box covered the next line (13 rows of the font's pixels in a 10-row gap); now
  // it stays in its own row — its letters a pixel bigger only where the row has room for them (Z266: the next line's acute and the line above's ogonek
  // too — 10 rows of the font's pixels plus 7: with POGODA's 15th row, 1920×1080's 36-px gap on u 3 let the box cover JAK GRAĆ's accent by a pixel)
  const pick = (u, gap) => (gap >= 7 * (u + 1) + 3 * u ? u + 1 : u), rowBox = (y, px, u, gap) => { const h = gap - u;   // Z312: on a 9-row gap the box
    const y0 = Math.max(y - (h - 7 * px) / 2, y - gap + 9 * u - 1), y1 = Math.min(y0 + h, y + gap - 2 * u);   // stops above the next line's acute and below
    return { y: y0, h: y1 - y0 }; };   // the line above's ogonek (on 10 and more rows the clamps never bite: the same box as before)
  let lastPick = -1e9;
  function attract(now) {   // the camera behind the menu rides along with a car of the traffic, a new one every 12 s or when it stops
    const A = window.ATTRACT, V = A && A.V, ok = V && W.veh.includes(V) && V.state === 'ok' && Math.abs(V.st.v) > 0.02;
    if (ok && now - lastPick < 12000) return; const cars = W.veh.filter((U) => U.ai && U.state === 'ok' && !U.t.boat && Math.abs(U.st.v) > 0.03);
    if (cars.length) { window.ATTRACT = { V: cars[Math.floor(Math.random() * cars.length)] }; lastPick = now; } }
  function show() { if (typeof runRecord === 'function') runRecord();   // Z235: Esc in the game puts the run so far in the ten
    shown = true; root.hidden = false; document.body.classList.add('titled'); sub = null; if (started && store('sound') !== false) tune(true); requestAnimationFrame(frame); }
  function fit() { const r = devicePixelRatio || 1; cv.width = Math.round(innerWidth * r); cv.height = Math.round(innerHeight * r); }
  function frame(now) {
    if (!shown) return; requestAnimationFrame(frame); if (typeof KINO === 'object' && KINO && KINO.st) return;   // (Z483: the film covers the menu)
    attract(now); const dt = Math.min(0.1, (now - last) / 1000); last = now; roll += dt * 2.6;
    if (cv.width !== Math.round(innerWidth * (devicePixelRatio || 1))) fit();
    const CW = cv.width, CH = cv.height, t = (now - t0) / 1000, L = layout(CW, CH), u = L.u;
    g.clearRect(0, 0, CW, CH);
    // copper bars behind the logo
    for (let k = 0; k < 6; k++) { const y = CH * 0.17 + Math.sin(t * 1.3 + k * 0.55) * CH * 0.06, gr = g.createLinearGradient(0, y - 3 * u, 0, y + 3 * u);
      gr.addColorStop(0, 'rgba(255,140,30,0)'); gr.addColorStop(0.5, `rgba(255,${150 + k * 15},${40 + k * 10},0.35)`); gr.addColorStop(1, 'rgba(255,140,30,0)');
      g.fillStyle = gr; g.fillRect(0, y - 3 * u, CW, 6 * u); }
    // the logo
    const lp = L.lp, logo = 'FURKI', lw = width(logo, lp), lx = (CW - lw) / 2, ly = L.ly;
    text(g, logo, lx + lp * 0.6, ly + lp * 0.6, lp, () => 'rgba(30,10,4,0.8)');
    text(g, logo, lx, ly, lp, (i, c, r) => { const k = (r + Math.sin(t * 3 + i + c * 0.3) * 1.2) / 7; return `rgb(255,${Math.round(230 - 130 * k)},${Math.round(120 - 100 * k)})`; });
    const sub2 = 'CRACKED BY CL4UD3', sp2 = Math.max(2, Math.round(lp / 4.5));
    if (Math.floor(t * 2) % 4) text(g, sub2, (CW - width(sub2, sp2)) / 2, ly + lp * 8.4, sp2, () => '#ffcf6a');
    if (T18.on) { const A = title18(CW, CH, L, titleMob() ? CW / Math.max(1, innerWidth) : 0); T18.last = A;   // D2270: the 18+ line above the logo, never blinking
      for (const q of A.rows) text(g, q.s, q.x, q.y, A.px, () => T18.col); }
    // the menu (or a sub-screen), the car beside the chosen line
    const list = listOf(), top = L.top, gap = L.gap, below = top + list.length * gap + u * 2;
    if (sub === 'keys') { const bk = typeof jakDraw === 'function' ? '→ CO JEST W GRZE (TEŻ DOTKNIJ Z PRAWEJ) · ENTER ALBO ESC — WRÓĆ' : 'ENTER ALBO ESC — WRÓĆ';
      if (typeof klawDraw === 'function') klawDraw(g, CW, CH, top, KEYST, undefined, bk); }   // zmapa (D924): the map's old lines, next page
    else if (sub === 'jak') jakDraw(g, CW, CH, top, JAKS);
    else if (sub !== 'nick' && titleMob()) mobList(list, CW, CH, L, t);   // v274j (D1832): a phone's list
    else if (sub !== 'nick') list.forEach((it, i) => { const on = i === sel, s = it.val ? `${it.t}: ${it.val()}` : it.get ? `${it.t}: ${it.get() ? 'TAK' : 'NIE'}` : it.t;
      const px = on ? pick(u, gap) : u, w = width(s, px), x = (CW - w) / 2 + u * 6, y = top + i * gap, b = on && rowBox(y, px, u, gap);
      if (on) { g.fillStyle = 'rgba(255,150,40,0.16)'; g.fillRect(x - u * 24, b.y, w + u * 30, b.h); drawCar(g, x - u * 13, y + px * 3.5, u * 16, roll); }
      text(g, s, x, y, px, (k, c, r) => (on ? `rgb(255,${200 + Math.round(40 * Math.sin(t * 6 + k))},120)` : '#c98a4a'));
      if (on && it.d) text(g, it.d, (CW - width(it.d, Math.max(2, u - 1))) / 2, below, Math.max(2, u - 1), () => 'rgba(255,210,150,0.8)'); });   // under the list
    // the sine scroller
    const sp = L.sp, SC = scrollNow(), sw = width(SC, sp), off = (t * 90 * sp / 3) % sw, by = CH - sp * 10;
    for (let rep = 0; rep < 2; rep++) [...SC].forEach((ch, i) => { const x = CW - off + rep * sw + i * 6 * sp; if (x < -6 * sp || x > CW) return;
      text(g, ch, x, by + Math.sin(t * 3 + x / (40 * sp)) * sp * 2.5, sp, () => (i % 7 < 3 ? '#ffb347' : '#ffe1a8')); });
    if (!started) { const s = titleZacheta(titleMob() || titleTouch());
      if (Math.floor(t * 1.5) % 2) text(g, s, (CW - width(s, u)) / 2, titleMob() && !sub && MOBY.y ? MOBY.y : below + u * 11, u, () => '#ffffff'); }
  }
  const MOBY = { y: 0, M: null };   // (a phone: where the prompt goes — under the wrapped description; the list's rows for the taps)
  function mobRows(list, CW, CH, L) {   // a phone's rows this frame (scrolled to the chosen line when it changed — the keys, a pad)
    const r = cv.width / Math.max(1, innerWidth), maxW = CW - 2 * TITLEMOB.edge * r, dl = Math.max(1, ...list.map((it) => (it.d ? titleWrap(it.d, L.u, maxW, width).length : 1)));
    const M = titleMobRows(CW, CH, L, list.length, sel, mfirst, r, dl, sel !== mlast); mfirst = M.first; mlast = sel; return { ...M, maxW, dl }; }
  function mobList(list, CW, CH, L, t) {   // v274j (D1832): the lines TITLEMOB.tap CSS px apart, ▲ ▼ where more lie above / below, the description wrapped
    const u = L.u, M = mobRows(list, CW, CH, L); MOBY.M = M;
    for (let i = M.first; i < M.first + M.vis; i++) { const it = list[i], on = i === sel, s = it.val ? `${it.t}: ${it.val()}` : it.get ? `${it.t}: ${it.get() ? 'TAK' : 'NIE'}` : it.t;
      const px = on ? pick(u, M.gap) : u, w = width(s, px), x = (CW - w) / 2 + u * 6, cy = M.top + (i - M.first + 0.5) * M.gap;   // (cy: the band's middle)
      if (on) { g.fillStyle = 'rgba(255,150,40,0.16)'; g.fillRect(x - u * 24, cy - M.gap / 2 + u, w + u * 30, M.gap - 2 * u); drawCar(g, x - u * 13, cy, u * 16, roll); }
      text(g, s, x, cy - 3.5 * px, px, (k) => (on ? `rgb(255,${200 + Math.round(40 * Math.sin(t * 6 + k))},120)` : '#c98a4a')); }
    const tri = (cy, up) => { const cx = CW - u * 7, d = up ? -1 : 1; g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(cx - u * 3, cy - d * u * 2);
      g.lineTo(cx + u * 3, cy - d * u * 2); g.lineTo(cx, cy + d * u * 2); g.closePath(); g.fill(); };
    if (M.first > 0) tri(M.top + M.gap * 0.5, true); if (M.first + M.vis < list.length) tri(M.top + (M.vis - 0.5) * M.gap, false);
    let y = M.below; const it = list[sel]; if (it && it.d) for (const q of titleWrap(it.d, u, M.maxW, width)) { text(g, q, (CW - width(q, u)) / 2, y, u, () => 'rgba(255,210,150,0.85)'); y += u * 10; }
    MOBY.y = M.below + M.dl * u * 10 + u * 3; }
  const PASS = new Set();   // Z138: keys the start screen lets through to the page (a scene's I, R and N — js/scenes.js adds them)
  function key(e) {
    const code = e.code === 'NumpadEnter' ? 'Enter' : e.code;   // Z269: the keypad's Enter is Enter too (v234: it did nothing here)
    const q = e.target || {}; if (q.tagName === 'TEXTAREA' || (q.tagName === 'INPUT' && !/checkbox|radio|button|range/.test(q.type || 'text'))) return;   // Z172: typing
    if (shown && typeof kinoKey === 'function' && kinoKey(e)) return;   // Z483: the film playing has every key (any: next part, Esc: back)
    if (!shown) { if (code === 'Escape' && !e.repeat) { e.preventDefault(); show(); } return; }
    if (PASS.has(code)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && (code === 'Enter' || code === 'Space')) return;
    if (!started) { started = true; if (store('sound') !== false) tune(true); }
    if (sub === 'keys') { if (code === 'Enter' || code === 'Escape' || code === 'Space') sub = null; else if (code === 'ArrowRight' && typeof jakDraw === 'function') { sub = 'jak'; JAKS.top = 0; }
      else if (code === 'ArrowDown' || code === 'ArrowUp') KEYST.top += code === 'ArrowDown' ? (KEYST.more ? 1 : 0) : -1; return; }   // (zmenu: ↑ ↓ the list past the screen)
    if (sub === 'jak') { if (code === 'ArrowLeft') sub = 'keys'; else if (code === 'ArrowDown' || code === 'ArrowUp') JAKS.top += code === 'ArrowDown' ? 1 : -1;
      else if (code === 'Enter' || code === 'Escape' || code === 'Space') sub = null; return; }   // (zmapa: CO JEST W GRZE — ↑ ↓ when it runs past the screen)
    if (sub === 'nick') { if (code === 'Enter' || code === 'Space') nickClose(true); else if (code === 'Escape') nickClose(false); return; }   // (typing: the input)
    const list = listOf();
    if (code === 'ArrowDown' || code === 'KeyS') sel = (sel + 1) % list.length;
    else if (code === 'ArrowUp' || code === 'KeyW') sel = (sel - 1 + list.length) % list.length;
    else if (code === 'Enter' || code === 'Space') list[sel].run ? list[sel].run() : list[sel].flip();
    else if ((code === 'ArrowRight' || code === 'ArrowLeft') && list[sel].flip && (list[sel].get || list[sel].val)) {   // zmenu (U-48): ← → change a value, both ways
      if (code === 'ArrowLeft' && list[sel].prev) list[sel].prev(); else list[sel].flip(); }
    else if (code === 'Escape') { if (sub === 'more') titleAt('WIĘCEJ'); else if (sub) { sel = sub === 'net' ? NETI() : sub === 'tryby' ? TRYI() : SETI(); sub = null; } else hide(); }
  }
  addEventListener('keydown', key, true); addEventListener('keyup', (e) => { if (shown) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  const lineAt = (e) => { if (sub === 'keys' || sub === 'nick' || sub === 'jak') return -1; const r = devicePixelRatio || 1, L = layout(cv.width, cv.height);
    if (titleMob()) { const M = mobRows(listOf(), cv.width, cv.height, L), k = Math.floor((e.clientY * r - M.top) / M.gap);   // (v274j: a phone's whole band)
      return k >= 0 && k < M.vis ? M.first + k : -1; }
    const i = Math.floor((e.clientY * r - L.top + L.u * 3) / L.gap); return i >= 0 && i < listOf().length ? i : -1; };   // the line under the pointer, -1: none
  cv.addEventListener('pointermove', (e) => { if (titleMob()) { if (drag && e.buttons !== 0) { const r = devicePixelRatio || 1, dy = e.clientY - drag.y;   // v274j: a
      if (Math.abs(dy) > 12) drag.moved = true; if (drag.moved) mfirst = drag.first - (dy * r) / drag.gap; } return; }   // phone's drag scrolls the list
    const i = lineAt(e); if (i >= 0) sel = i; });
  cv.addEventListener('pointerup', (e) => { const d = drag; drag = null; if (!d || d.moved || !titleMob()) return; tapAt(e); });   // (a tap, not a drag: the line runs)
  cv.addEventListener('pointerdown', (e) => { if (titleMob() && (sub === null || sub === 'set' || sub === 'net' || sub === 'tryby' || sub === 'more')) {
    const M = MOBY.M; drag = { y: e.clientY, first: mfirst, gap: M ? M.gap : 88, moved: false }; return; } tapAt(e); });
  function tapAt(e) { const i = lineAt(e), first = !started; if (i >= 0) sel = i;   // (a touch has no move before it)
    if (first) { started = true; if (store('sound') !== false) tune(true); if (i < 0) return; }   // Z269: the first click on a line runs it (v234 only woke
    // the screen — GRA PRZEZ SIEĆ took two clicks, the first seemed dead); a first click beside the lines still only wakes it
    const side = (e.clientX * (devicePixelRatio || 1)) / (cv.width || 1);   // zmapa review: a phone reaches CO JEST W GRZE — the keys' right half opens it,
    if (sub === 'keys' && side > 0.5 && typeof jakDraw === 'function') { sub = 'jak'; JAKS.top = 0; return; }   // on it the left third goes back to the keys,
    if (sub === 'jak' && side < 1 / 3) { sub = 'keys'; return; } if (sub === 'jak' && side > 2 / 3) { JAKS.top = JAKS.more ? JAKS.top + 1 : 0; return; }   // the right third: more
    key({ code: 'Enter', repeat: false, preventDefault() {}, stopImmediatePropagation() {} }); }
  { const tl = store('tilt'); if (typeof tl === 'number' && typeof TILT === 'object' && !auto) TILT.deg = tl > 0 ? TILT.on : 0; }   // Z118: the chosen tilt stays
  // (Z162: any tilt kept before — v100–v171 kept 28 — is today's; the drawn zoom is read by render.js on both pages)
  clean(); const direct = Q.has('play') || Q.has('test') || Q.has('scena');   // Z138: a scene (?scena=…) starts straight in the game too
  if (direct) { root.hidden = true; shown = false; } else { root.hidden = false; document.body.classList.add('titled'); fit(); requestAnimationFrame(frame); }
  return { show, hide, get shown() { return shown; }, drawCar, text, frame, items: ITEMS, main: MAIN, more: MORE, pass: PASS, has: PIXF.has,
    set: SET, net: NET, key, get sub() { return sub; }, get sel() { return sel; },
    get mob() { return MOBY.M; }, layout, width, pick, rowBox, get scroll() { return scrollNow(); } };   // (D2271: scroll for v278c_18_test)   // (Z162: the settings and the layout for z162_camera_test)
})();
