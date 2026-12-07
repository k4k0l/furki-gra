// furki — the start screen (Z114, Z120; Michał 2.12: „osiedle.html powinno otwierać całą grę … z ekranem startowym … Wow!”; pivot 23.11:
// a title like a cracked DOS game of the 90s, „Cracked by Cl4ud3”). All OWN, all drawn here from primitives: a 5×7 pixel font, the
// FURKI logo in amber copper bars, a sine scroller, a chiptune in WebAudio, and beside the chosen option our own car rolling about the
// axis that points at the label (the original's menu idea, own model and drawing). Behind it the live town runs (attract mode: the camera rides
// along with a car of the traffic). Keys and the mouse belong to the menu while it is up; Esc in the game brings it back.
// It does nothing on a page without #title (the network page loads every view_*.js).
const TITLE = (() => {
  const root = typeof document !== 'undefined' && document.getElementById('title');
  if (!root || typeof root.querySelector !== 'function') return null;   // (a page without it, or a headless stub: nothing to do)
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
    '+': [0, 4, 4, 31, 4, 4, 0], '·': [0, 0, 0, 4, 0, 0, 0], "'": [4, 4, 8, 0, 0, 0, 0], '*': [0, 21, 14, 31, 14, 21, 0], '>': [8, 4, 2, 1, 2, 4, 8],
    '<': [2, 4, 8, 16, 8, 4, 2], '=': [0, 0, 31, 0, 31, 0, 0], '—': [0, 0, 0, 31, 0, 0, 0] };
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
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), Q = new URLSearchParams(location.search), city = Q.get('map') === 'miasto', bay = Q.get('map') === 'zatoka';
  const go = (q) => { const u = new URL(location.href); u.search = q; location.href = u.href; };
  const ITEMS = [
    { t: 'MIASTO', d: 'duże miasto: mosty, prom, wyspa', run: () => (city ? hide() : go('?map=miasto&play=1')) },
    { t: 'OSIEDLE', d: 'piaskownica: wszystkie mechaniki', run: () => (city || bay ? go('?play=1') : hide()) },
    { t: 'ZATOKA', d: 'nowa plansza w budowie: miasto nad zatoką, rzeka, plaża', run: () => (bay ? hide() : go('?map=zatoka&play=1')) },   // Z228 (not the default)
    { t: 'BOTY', val: () => bots().n, d: 'przeciwnicy komputerowi: 0, 1, 2 albo 3 (enter zmienia)', run: () => bots(1) },   // Z125 (D87): in both maps
    { t: 'DWÓCH GRACZY', d: 'jeden ekran, dwie połówki', run: () => { const o = document.getElementById('opt-split'); if (o && !o.checked) o.click(); hide(); } },
    { t: 'GRA PRZEZ SIEĆ', d: 'w mieście albo na osiedlu: pokój, kod, link', run: () => { sub = 'net'; sel = city ? 0 : 1; } },   // Z117 slice 9: the map first
    { t: 'USTAWIENIA', d: 'dźwięk, kamera, tempo, noc, panel', run: () => { sub = 'set'; sel = 0; } },
    { t: 'JAK GRAĆ', d: 'klawisze', run: () => { sub = 'keys'; } },
    { t: 'DO SPRAWDZENIA', d: 'scenki: najpierw to, co wróciło', run: () => { location.href = new URL('sceny.html', location.href).href; } } ];   // Z138
  const SETI = () => ITEMS.findIndex((i) => i.t === 'USTAWIENIA');   // (the settings' line: BOTY came in above it)
  const NETI = () => ITEMS.findIndex((i) => i.t === 'GRA PRZEZ SIEĆ'), net = (m) => { location.href = new URL(`../multiplayer/town.html?map=${m}`, location.href).href; };
  const NET = [   // Z117 slice 9 (the owner's direction: a network deathmatch in a living city): the network game's map, chosen here
    { t: 'W MIEŚCIE', d: 'duże miasto: mosty, prom, kolejka, kanał', run: () => net('miasto') },
    { t: 'NA OSIEDLU', d: 'osiedle: wszystkie mechaniki, mecz kuriera', run: () => net('osiedle') },
    { t: 'WRÓĆ', run: () => { sub = null; sel = NETI(); } } ];
  const listOf = () => (sub === 'set' ? SET : sub === 'net' ? NET : ITEMS);   // (the menu, the settings or the network game's map)
  const bots = (dn = 0, dl = 0) => {   // Z125: the bots' number and level — kept here, honoured by the game (ui.js botsSet) at once
    const q = typeof BOTQ === 'object' ? BOTQ : { n: store('bots') | 0, lvl: store('botLvl') || 3 }; if (!dn && !dl) return q;
    const n = (q.n + dn) % 4, l = dl ? (q.lvl % 5) + 1 : q.lvl; store('bots', n); store('botLvl', l); if (typeof botsSet === 'function') botsSet(n, l); else { q.n = n; q.lvl = l; }
    return q; };
  const pol = (d) => {   // Z150: the police mode — PEŁNA → ŁAGODNA → WYŁĄCZONA → … (kept here, honoured by the game at once: ui.js polSwitch)
    const L = ['full', 'mild', 'off'], cur = typeof W === 'object' && W && L.includes(W.police) ? W.police : typeof POLQ === 'object' ? POLQ.now
      : L.includes(store('police')) ? store('police') : 'full'; if (!d) return cur;   // (the world's own mode first: a scene sets it — the verifier)
    const m = L[(L.indexOf(cur) + 1) % 3]; store('police', m); if (typeof polSwitch === 'function') polSwitch(m); else if (typeof POLQ === 'object') POLQ.now = m; return m; };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('furki.' + k)); localStorage.setItem('furki.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const radio = (k, d) => {   // Z165: RADIO and RADIO NA ŻYWO — kept here, honoured by the radio at once (radio.js RADIO.opt)
    if (typeof RADIO === 'object' && RADIO) return RADIO.opt(k, d); const key = k === 'live' ? 'radioLive' : 'radio';
    const v = k === 'live' ? store(key) === true : store(key) !== false; if (d) store(key, !v); return d ? !v : v; };
  const dayNow = () => (typeof dayMode === 'function' ? dayMode() : (document.getElementById('opt-night') || {}).checked ? 'night' : 'day');   // ZEGAR → DZIEŃ → NOC
  const zoomName = () => (typeof VIEWF === 'object' ? ['JAK ORYGINAŁ', 'TROCHĘ DALEJ', 'DALEJ'][VIEWF.opts.indexOf(VIEWF.f)] : null) || 'JAK ORYGINAŁ';   // Z162
  const SET = [
    { t: 'DŹWIĘK', get: () => store('sound') !== false, flip: () => { store('sound', !(store('sound') !== false)); tune(store('sound') !== false); } },
    { t: 'ODDALENIE', val: () => zoomName(), flip: () => {   // Z162: the drawn zoom (model.js viewH; no line under the list: 9 lines fill the screen)
      const o = VIEWF.opts; VIEWF.f = o[(o.indexOf(VIEWF.f) + 1) % o.length]; store('zoom', VIEWF.f); } },
    { t: 'KAMERA POCHYLONA', get: () => typeof TILT === 'object' && TILT.deg > 0, flip: () => { TILT.deg = TILT.deg > 0 ? 0 : TILT.on; store('tilt', TILT.deg); } },   // Z118
    { t: 'PORA DNIA', val: () => ({ cycle: 'ZEGAR', day: 'DZIEŃ', night: 'NOC' })[dayNow()], flip: () => {   // Z216: the light from the clock, or day, or night
      const m = dayNow(), c = document.getElementById('opt-cycle'), o = document.getElementById('opt-night'), cyc = m === 'night' && typeof DAYCYCLE === 'object';
      if (c) c.checked = cyc; else if (typeof DAYCYCLE === 'object') DAYCYCLE.auto = cyc; if (o) o.checked = m === 'day'; } },
    { t: 'SZYBKIE TEMPO 30/S', get: () => typeof CPS === 'number' && CPS === 30,   // D107: off = 23/s, the original's pace
      flip: () => { const b = document.getElementById(CPS === 30 ? 'rate-23' : 'rate-30'); if (b) b.click(); } },
    { t: 'PANEL PIASKOWNICY', get: () => store('panel') === true, flip: () => { store('panel', store('panel') !== true); clean(); } },
    { t: 'POZIOM BOTÓW', val: () => bots().lvl, flip: () => bots(0, 1) },   // Z125: 1 (słaby) … 5 (jak Quake 3)
    { t: 'POLICJA', val: () => ({ full: 'PEŁNA', mild: 'ŁAGODNA', off: 'WYŁĄCZONA' })[pol()], flip: () => pol(1) },   // Z150 (D122): cycles, at once
    { t: 'MAPA', val: () => ({ corner: 'W ROGU', big: 'CAŁA', off: 'NIE' })[typeof miniMode === 'function' ? miniMode() : 'off'],   // Z144
      flip: () => { if (typeof miniNext === 'function') miniNext(); } },
    { t: 'RADIO', get: () => radio('on'), flip: () => radio('on', 1), d: 'KAŻDE AUTO MA SWOJĄ STACJĘ, B PRZEŁĄCZA, SYRENA ŚCISZA' },   // Z165
    { t: 'RADIO NA ŻYWO', get: () => radio('live'), flip: () => radio('live', 1), d: 'POLSKIE STACJE Z SIECI · PRYWATNIE: PUBLICZNA GRA WYMAGA PRAW' },   // (off by default)
    { t: 'WRÓĆ', get: null, flip: () => { sub = null; sel = SETI(); } } ];
  if (typeof window !== 'undefined') window.TITLEMENU = () => ({ items: ITEMS.map((i) => i.t), set: SET.map((i) => i.t), net: NET.map((i) => i.t) });   // (the probes find
  // a line by its name)
  const KEYS = ['STRZAŁKI / WASD  JAZDA I CHÓD', 'SPACJA  RĘCZNY, PIESZO SKOK', 'SHIFT  SPRINT', 'F ALBO CTRL  STRZAŁ, BEZ BRONI CIOS', 'X / Z  ZMIANA BRONI',
    'E  WSIADANIE I WYSIADANIE', 'H  KLAKSON, SYRENA · B  RADIO', 'M  MAPA · ESC  TEN EKRAN'];
  const SCROLL = '*** FURKI *** OBSERWACJA ZAMIAST DEKOMPILACJI *** WSZYSTKO Z PRYMITYWÓW, ZERO DANYCH GRY *** CRACKED BY CL4UD3 W GRUDNIU 2026 *** '
    + 'POZDROWIENIA DLA WSZYSTKICH, KTÓRZY GONILI SIĘ PO MIEŚCIE PRZEZ LAN *** STRZAŁKI I ENTER — I JEDZIEMY ***     ';
  let shown = !Q.has('play'), sel = 0, sub = null, t0 = performance.now(), roll = 0, last = t0, started = false;
  const auto = Q.has('test') || Q.has('panel');   // the browser tests (and ?panel) keep the sandbox's page as it was
  const clean = () => document.body.classList.toggle('clean', store('panel') !== true && !auto);   // the game full screen; the sandbox's panel on request
  function hide() { shown = false; root.hidden = true; document.body.classList.remove('titled'); tune(false); window.ATTRACT = null; clean();
    const c = document.getElementById('world'); if (c) c.focus(); }
  const layout = (CW, CH) => { let u = Math.max(2, Math.floor(Math.min(CW / 170, CH / 175))); const lp = Math.max(4, Math.floor(Math.min(CW / 37, CH / 35)));
    const n = SET.length, low = (v) => { const g = v * 10, sp = Math.max(3, v), top = CH * 0.4;   // (the settings' list, its line under it, above the scroller —
      return Math.max(top + (n - 1) * g + 7 * (v + 1) + 3 * v, top + n * g + 2 * v + 7 * Math.max(2, v - 1)) < CH - sp * 12.5; };   // 12 rows since Z150 + Z162 + Z165)
    while (u > 2 && !low(u)) u--;   // a smaller font when the rows would run into the scroller (2560×1600 with 10 settings)
    return { u, lp, ly: CH * 0.06, top: CH * 0.4, gap: u * 10, sp: Math.max(3, u) }; };   // u: one pixel of the menu's font, lp: of the logo (Z138: 7 lines)
  let lastPick = -1e9;
  function attract(now) {   // the camera behind the menu rides along with a car of the traffic, a new one every 12 s or when it stops
    const A = window.ATTRACT, V = A && A.V, ok = V && W.veh.includes(V) && V.state === 'ok' && Math.abs(V.st.v) > 0.02;
    if (ok && now - lastPick < 12000) return; const cars = W.veh.filter((U) => U.ai && U.state === 'ok' && !U.t.boat && Math.abs(U.st.v) > 0.03);
    if (cars.length) { window.ATTRACT = { V: cars[Math.floor(Math.random() * cars.length)] }; lastPick = now; } }
  function show() { shown = true; root.hidden = false; document.body.classList.add('titled'); sub = null; if (started && store('sound') !== false) tune(true); requestAnimationFrame(frame); }
  function fit() { const r = devicePixelRatio || 1; cv.width = Math.round(innerWidth * r); cv.height = Math.round(innerHeight * r); }
  function frame(now) {
    if (!shown) return; requestAnimationFrame(frame); attract(now); const dt = Math.min(0.1, (now - last) / 1000); last = now; roll += dt * 2.6;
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
    // the menu (or a sub-screen), the car beside the chosen line
    const list = listOf(), top = L.top, gap = L.gap, below = top + list.length * gap + u * 2;
    if (sub === 'keys') { KEYS.forEach((s, i) => text(g, s, (CW - width(KEYS[0], u)) / 2, top + i * u * 10, u, () => '#ffd896'));
      text(g, 'ENTER ALBO ESC — WRÓĆ', (CW - width('ENTER ALBO ESC — WRÓĆ', u)) / 2, top + KEYS.length * u * 10 + u * 6, u, () => '#ff9a3a'); }
    else list.forEach((it, i) => { const on = i === sel, s = it.val ? `${it.t}: ${it.val()}` : it.get ? `${it.t}: ${it.get() ? 'TAK' : 'NIE'}` : it.t;
      const px = on ? u + 1 : u, w = width(s, px), x = (CW - w) / 2 + u * 6, y = top + i * gap;
      if (on) { g.fillStyle = 'rgba(255,150,40,0.14)'; g.fillRect(x - u * 26, y - u * 3, w + u * 32, px * 7 + u * 6); drawCar(g, x - u * 14, y + px * 3.5, u * 20, roll); }
      text(g, s, x, y, px, (k, c, r) => (on ? `rgb(255,${200 + Math.round(40 * Math.sin(t * 6 + k))},120)` : '#c98a4a'));
      if (on && it.d) text(g, it.d, (CW - width(it.d, Math.max(2, u - 1))) / 2, below, Math.max(2, u - 1), () => 'rgba(255,210,150,0.8)'); });   // under the list
    // the sine scroller
    const sp = L.sp, sw = width(SCROLL, sp), off = (t * 90 * sp / 3) % sw, by = CH - sp * 10;
    for (let rep = 0; rep < 2; rep++) [...SCROLL].forEach((ch, i) => { const x = CW - off + rep * sw + i * 6 * sp; if (x < -6 * sp || x > CW) return;
      text(g, ch, x, by + Math.sin(t * 3 + x / (40 * sp)) * sp * 2.5, sp, () => (i % 7 < 3 ? '#ffb347' : '#ffe1a8')); });
    if (!started) { const s = 'NACIŚNIJ KLAWISZ'; if (Math.floor(t * 1.5) % 2) text(g, s, (CW - width(s, u)) / 2, below + u * 11, u, () => '#ffffff'); }
  }
  const PASS = new Set();   // Z138: keys the start screen lets through to the page (a scene's I, R and N — js/scenes.js adds them)
  function key(e) {
    const q = e.target || {}; if (q.tagName === 'TEXTAREA' || (q.tagName === 'INPUT' && !/checkbox|radio|button|range/.test(q.type || 'text'))) return;   // Z172: typing
    if (!shown) { if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); show(); } return; }
    if (PASS.has(e.code)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) return;
    if (!started) { started = true; if (store('sound') !== false) tune(true); }
    if (sub === 'keys') { if (e.code === 'Enter' || e.code === 'Escape' || e.code === 'Space') sub = null; return; }
    const list = listOf();
    if (e.code === 'ArrowDown' || e.code === 'KeyS') sel = (sel + 1) % list.length;
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') sel = (sel - 1 + list.length) % list.length;
    else if (e.code === 'Enter' || e.code === 'Space') list[sel].run ? list[sel].run() : list[sel].flip();
    else if (e.code === 'Escape') { if (sub) { sel = sub === 'net' ? NETI() : SETI(); sub = null; } else hide(); }
  }
  addEventListener('keydown', key, true); addEventListener('keyup', (e) => { if (shown) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  cv.addEventListener('pointermove', (e) => { if (sub === 'keys') return; const r = devicePixelRatio || 1, L = layout(cv.width, cv.height),
    i = Math.floor((e.clientY * r - L.top + L.u * 3) / L.gap), list = listOf(); if (i >= 0 && i < list.length) sel = i; });
  cv.addEventListener('pointerdown', () => { if (!started) { started = true; if (store('sound') !== false) tune(true); return; }
    key({ code: 'Enter', repeat: false, preventDefault() {}, stopImmediatePropagation() {} }); });
  { const tl = store('tilt'); if (typeof tl === 'number' && typeof TILT === 'object' && !auto) TILT.deg = tl > 0 ? TILT.on : 0; }   // Z118: the chosen tilt stays
  // (Z162: any tilt kept before — v100–v171 kept 28 — is today's; the drawn zoom is read by render.js on both pages)
  clean(); const direct = Q.has('play') || Q.has('test') || Q.has('scena');   // Z138: a scene (?scena=…) starts straight in the game too
  if (direct) { root.hidden = true; shown = false; } else { root.hidden = false; document.body.classList.add('titled'); fit(); requestAnimationFrame(frame); }
  return { show, hide, get shown() { return shown; }, drawCar, text, frame, items: ITEMS, pass: PASS, has: (ch) => !!(F[ch.toUpperCase()] || MARK[ch.toUpperCase()]),
    set: SET, net: NET, key, get sub() { return sub; }, layout, width };   // (Z162: the settings and the layout for z162_camera_test)
})();
