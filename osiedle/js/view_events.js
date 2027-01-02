// @furki rank=1580 view
// furki sandbox — Z236 C2 (D197, OWN): how the town's new events look and sound (drawing and sound only — nothing here is read by the step;
// a network guest draws the same from his copy: events_town.js townEvApply, the cars' type, the people's colour). The festival's stage: a
// plank platform 2.4 × 1.2 b on the lot by the closed street, a dark back wall with red-and-white bunting, two speaker boxes, a sign
// „FESTYN”; the wedding's cars: the first dark with two white ribbons in a V over its bonnet, a bow, and balloons tied behind; the guests'
// cars with a white bow on the bonnet (view_actors.js, in the car's own frame: its front is −y); the runners' tracksuits (view_crews.js
// drawEvKit). The band's own sound, 'brass' (sound.js play): a march — the tuba's oom on the beat, the horns' chord off it, a trumpet's tune
// phrase by phrase (one phrase a sound, the bar's number from the step) — and the festival's polka, quicker, on a reed's two detuned voices;
// quieter far away and to its side (the event's vol and pan).
if (typeof MAT === 'object' && MAT.car && !MAT.car.wed) Object.assign(MAT.car, { wed: '#24222a', wedg: '#7a2a2e' });   // (a dark limousine, a guest's maroon)
if (typeof CARTYPES === 'object' && !CARTYPES.WED) Object.assign(CARTYPES, { WED: ['saloon'], WEDG: ['saloon', 'kombi', 'fastback'] });
if (typeof MAT === 'object' && MAT.ped) Object.assign(MAT.ped, { run1: '#c0392b', run2: '#2c6fb0' });   // (the run: shell suits, red and blue)
const EVLOOK2 = { plank: '#9a6b3f', plankDark: '#7a5230', wall: '#2c2420', flag: ['#d8433a', '#f2ede0'], box: '#1d1a18', sign: '#f4e2a8' };
function drawStages(R) {   // view_actors.js drawActors, before the people: every festival's stage in view (the host's and the guest's copy alike)
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, L = W.cityEvents ? W.cityEvents.list : [];
  for (const e of L) { if (!e.stage || e.x < vx0 - 3 || e.x > vx1 + 3 || e.y < vy0 - 3 || e.y > vy1 + 3) continue;
    const al = e.ax ? [1, 0] : [0, 1], n = e.ax ? [0, e.sd] : [e.sd, 0], P = (u, v) => [X(e.x + al[0] * u + n[0] * v), Y(e.y + al[1] * u + n[1] * v)];
    const quad = (u0, u1, v0, v1, col) => { g.fillStyle = col; g.beginPath(); for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) g.lineTo(...P(u, v)); g.closePath(); g.fill(); };
    quad(-1.25, 1.25, -0.66, 0.6, 'rgba(8,5,3,0.4)');   // (its shadow)
    quad(-1.2, 1.2, -0.6, 0.6, EVLOOK2.plank); g.strokeStyle = EVLOOK2.plankDark; g.lineWidth = Math.max(1, 0.015 * sc); g.beginPath();
    for (let k = -1; k <= 1; k += 0.4) { g.moveTo(...P(k, -0.6)); g.lineTo(...P(k, 0.6)); } g.stroke();   // (the planks)
    quad(-1.2, 1.2, 0.42, 0.6, EVLOOK2.wall);   // the back wall (away from the street: n points from it to the stage)
    for (let k = 0; k < 8; k++) quad(-1.2 + k * 0.3, -0.9 + k * 0.3, 0.34, 0.42, EVLOOK2.flag[k % 2]);   // the bunting
    for (const s of [-1, 1]) quad(s * 1.2 - 0.14, s * 1.2 + 0.14, -0.56, -0.3, EVLOOK2.box);   // the speakers at its front corners
    const [tx, ty] = P(0, 0.2); g.fillStyle = EVLOOK2.sign; g.font = `800 ${Math.max(7, Math.round(0.16 * sc))}px Inter, sans-serif`; g.textAlign = 'center';
    g.fillText('FESTYN', tx, ty + 0.05 * sc); g.textAlign = 'left'; } }
function drawWedDeco(g, V, Wv, L, sc) {   // view_actors.js, in the car's own frame: the ribbons, the bow, the balloons (none on a wreck)
  if (!V.t.wed || V.state === 'wreck') return; const y0 = -L / 2 + L * 0.06, y1 = -L / 2 + L * 0.3;
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, y1 * sc, 0.045 * sc, 0, Math.PI * 2); g.fill();   // the bow
  if (V.t.wed !== 1) return; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath();
  for (const s of [-1, 1]) { g.moveTo(s * Wv * 0.42 * sc, y0 * sc); g.lineTo(0, y1 * sc); } g.stroke();   // two ribbons in a V
  const t = typeof W === 'object' && W ? W.cycle : 0;
  [['#e8506a', -0.12], ['#f2d04a', 0.02], ['#7ab0e8', 0.15]].forEach(([col, dx], k) => { const bx = (dx + 0.03 * Math.sin(t / 7 + k)) * sc, by = (L / 2 + 0.22 + 0.04 * k) * sc;
    g.strokeStyle = 'rgba(240,240,240,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, L / 2 * sc); g.lineTo(bx, by); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(bx, by, 0.07 * sc, 0, Math.PI * 2); g.fill(); }); }   // the balloons behind it
const BRASS = { scale: [233.1, 261.6, 293.7, 311.1, 349.2, 392, 440, 466.2, 523.3, 587.3],   // B♭ major, from B♭3
  marsz: { dt: 0.25, bars: [[4, 4, 5, 4, 2, 0], [1, 2, 3, 4, 4, null], [5, 5, 6, 7, 6, 4], [3, 2, 1, 2, 0, null], [7, 7, 8, 7, 5, 4], [6, 5, 4, 5, 4, null],
    [4, 6, 8, 7, 6, 5], [4, 2, 1, 0, 0, null]], chord: ['I', 'I', 'IV', 'V', 'I', 'V', 'IV', 'I'] },
  polka: { dt: 0.19, bars: [[0, 2, 4, 7, 4, 2, 4, 2], [1, 3, 5, 8, 5, 3, 1, null], [4, 5, 6, 7, 8, 7, 6, 5], [4, 2, 0, 2, 4, 0, 0, null]], chord: ['I', 'V', 'IV', 'I'] },
  disco: { dt: 0.16, bars: [[4, 4, 5, 4, 2, 2, 4, null], [3, 3, 4, 3, 1, 1, 3, null], [5, 5, 6, 5, 4, 3, 2, 1], [2, 2, 4, 2, 0, null, 0, null]],
    chord: ['I', 'V', 'IV', 'V'] },   // (v275r D2011: the uncle's festival — disco polo: quicker, the keyboard's square lead; mg_wladza2.js)
  chords: { I: [116.5, [233.1, 293.7, 349.2]], IV: [155.6, [311.1, 392, 466.2]], V: [87.3, [174.6, 220, 261.6]] } };
function brassPlay(S, e) {   // sound.js play: one phrase of the band's tune (e.tune: 'marsz' | 'polka', e.bar, e.vol, e.pan)
  const C = S.ctx; if (!C || !document.getElementById('opt-snd').checked) return; const T = BRASS[e.tune] || BRASS.marsz, k = (e.bar || 0) % T.bars.length;
  const t0 = C.currentTime + 0.02, v = 0.05 * (e.vol ?? 1), pn = C.createStereoPanner ? C.createStereoPanner() : null, out = pn || S.out; if (pn) { pn.pan.value = e.pan || 0; pn.connect(S.out); }
  const note = (f, t, dur, type, g, cut, det = 0) => { const o = C.createOscillator(), a = C.createGain(), lp = C.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = det;
    lp.type = 'lowpass'; lp.frequency.value = cut; a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(Math.max(0.0001, g), t + 0.02);   // (a far band's
    a.gain.exponentialRampToValueAtTime(0.0001, t + dur);   // vol 0 on a guest threw in the ramp — as sound.js's fix in lanrc; zmgmoc e2e 27.12)
    o.connect(lp).connect(a).connect(out); o.start(t); o.stop(t + dur + 0.02); };
  const [bass, chord] = BRASS.chords[T.chord[k]], reed = e.tune === 'polka' || e.tune === 'disco';
  T.bars[k].forEach((m, i) => { const t = t0 + i * T.dt;
    if (i % 2 === 0) note(i % 4 === 0 ? bass : bass * 1.5, t, T.dt * 0.9, 'triangle', v * 1.4, 500);   // oom: the tuba (the root, then the fifth)
    else for (const f of chord) note(f, t, T.dt * 0.6, reed ? 'square' : 'sawtooth', v * 0.35, reed ? 1800 : 1400);   // pah: the horns' (the reed's) chord
    if (m != null) { const f = BRASS.scale[m] * 2, dur = T.dt * (T.bars[k][i + 1] === null ? 1.9 : 0.95);   // the tune an octave up (held before a rest)
      if (reed) { note(f, t, dur, 'square', v * 0.45, 2600, -8); note(f, t, dur, 'square', v * 0.45, 2600, 8); } else note(f, t, dur, 'sawtooth', v * 0.8, 2200); } }); }
// Z266 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „Town events (kiermasz, orkiestra) cannot be found by a watcher”, D207):
// the town's live events on both maps (view_minimap.js drawMinimap) — a small round badge per event in its kind's colour with its sign: the
// melon market a striped melon, the band a note, the festival a stage's tent, the wedding a heart, the run a double chevron. Where: a stall,
// a stage — their place; a march — where its head is now (events_town.js evAnchor; a network guest: where it set off, he has no way); the
// wedding — its first car when it is round a player, else the church it drives to (MAPVENUES). The corner map holds one off its window at
// the edge (a way to it); the whole board's legend names the live ones and their districts (the radio's own names, radio_news.js areaAt).
// From W.cityEvents only (the host's and the guest's copy alike) — drawing only, nothing read by the step. MINIEV.on false: v232's maps.
const MINIEV = { on: true, kinds: { kiermasz: ['#6fbf4a', 'kiermasz'], orkiestra: ['#f2c14a', 'orkiestra'], festyn: ['#e8634a', 'festyn'],
  wesele: ['#f4a6c0', 'wesele'], bieg: ['#7fc8ff', 'bieg uliczny'] }, bg: 'rgba(22,14,8,0.92)', drawn: 0, icons: {} };   // (icons: a kind's own badge, zd)
function miniEvPlaces() {   // [{ kind, x, y }] of the town's live events now (none: no calendar on this board, or nothing on)
  const E = typeof W === 'object' && W && W.cityEvents, out = typeof venueMarks === 'function' ? venueMarks() : [];   // (zd: the live places — view_venue.js)
  if (typeof konwojMarks === 'function') out.push(...konwojMarks());   // (below: v285g — the game master's marks, view_scen5.js)
  if (typeof mgMarks === 'function') out.push(...mgMarks());   // Z414 (zkonwoj, D1343): the cash convoy, its bags, the hideout (view_konwoj.js)
  if (!MINIEV.on || !E || !E.list) return out;
  for (const e of E.list) { if (e.st !== 'on' || !MINIEV.kinds[e.def]) continue; let x = e.x, y = e.y;
    if (e.pts && typeof evAnchor === 'function') { const a = evAnchor(W, e); if (a) { x = a[0]; y = a[1]; } }   // (a march: its head now)
    else if (e.def === 'wesele') { const V = W.veh.find((U) => U.t && U.t.wed === 1 && U.state !== 'wreck'), Vn = typeof MAPVENUES === 'object' && MAPVENUES ? MAPVENUES[0] : null;
      if (V) { x = V.st.x; y = V.st.y; } else if (Vn) { x = Vn.x; y = Vn.y; } }
    if (Number.isFinite(x) && Number.isFinite(y)) out.push({ kind: e.def, x, y }); }
  return out; }
function miniEvIcon(c, kind, x, y, s) {   // one badge on the 2D context c, centred at (x, y), s: its radius
  const col = (MINIEV.kinds[kind] || ['#ffffff'])[0], P = (ps) => { c.beginPath(); ps.forEach(([a, b], i) => (i ? c.lineTo(x + a * s, y + b * s) : c.moveTo(x + a * s, y + b * s))); };
  c.fillStyle = MINIEV.bg; c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill(); c.strokeStyle = col; c.lineWidth = Math.max(1.5, s * 0.18); c.stroke();
  c.fillStyle = col; c.strokeStyle = col; if (MINIEV.icons[kind]) { MINIEV.icons[kind](c, x, y, s, P); return; }   // (zd: a place's own badge — view_venue.js)
  if (kind === 'kiermasz') { const yc = y - s * 0.12, R = s * 0.6; c.fillStyle = '#e0483a'; c.beginPath(); c.arc(x, yc, R, 0, Math.PI); c.closePath(); c.fill();   // a melon's slice
    c.strokeStyle = col; c.lineWidth = Math.max(1.2, s * 0.16); c.beginPath(); c.arc(x, yc, R, 0.05, Math.PI - 0.05); c.stroke();   // (its green rind)
    c.fillStyle = '#1a1208'; for (const k of [-0.25, 0, 0.25]) c.fillRect(x + k * s - s * 0.05, yc + s * (k ? 0.14 : 0.26), s * 0.1, s * 0.12); }   // (seeds)
  else if (kind === 'orkiestra') { c.beginPath(); c.ellipse(x - s * 0.18, y + s * 0.32, s * 0.24, s * 0.18, -0.4, 0, Math.PI * 2); c.fill();   // a note
    c.lineWidth = Math.max(1, s * 0.13); P([[0.04, 0.3], [0.04, -0.55]]); c.stroke(); P([[0.04, -0.55], [0.38, -0.3], [0.38, -0.1]]); c.stroke(); }
  else if (kind === 'festyn') { P([[-0.58, -0.02], [0, -0.6], [0.58, -0.02]]); c.closePath(); c.fill(); c.fillStyle = '#f2ede0';   // a stage's tent
    c.fillRect(x - s * 0.45, y + s * 0.02, s * 0.9, s * 0.42); }
  else if (kind === 'wesele') { c.beginPath(); c.moveTo(x, y + s * 0.5); c.bezierCurveTo(x - s * 0.8, y - s * 0.05, x - s * 0.35, y - s * 0.65, x, y - s * 0.2);   // a heart
    c.bezierCurveTo(x + s * 0.35, y - s * 0.65, x + s * 0.8, y - s * 0.05, x, y + s * 0.5); c.fill(); }
  else { c.lineWidth = Math.max(1.2, s * 0.17); for (const d of [-0.28, 0.12]) { P([[d, -0.4], [d + 0.3, 0], [d, 0.4]]); c.stroke(); } } }   // the run: »
function miniEvents(pt, r, ok, held, big) {   // drawMinimap: the live events' badges (held(p, rr): the corner keeps one off its window at its edge) → how many
  if (!MINIEV.on) return (MINIEV.drawn = 0); let n = 0; const s = r * (big ? 2.1 : 1.5), t = typeof W === 'object' && W ? W.cycle || 0 : 0;
  for (const q of [...miniEvPlaces(), ...(big && typeof kitMarks === 'function' ? kitMarks() : []), ...(big && typeof trybMarks === 'function' ? trybMarks() : [])]) {   // (Z379: the kit's
    let p = pt(q.x, q.y);   // places — view_zport.js; M6: where the modes start — view_tryb.js)
    if (!ok(p)) { if (!held) continue; p = held(p, s); } n++;
    if (big) { const a = 0.25 + 0.25 * Math.sin(t * 0.15); g.strokeStyle = `rgba(255,236,190,${a.toFixed(3)})`; g.lineWidth = Math.max(1, s * 0.15);   // (a slow pulse: find it)
      g.beginPath(); g.arc(p[0], p[1], s * 1.45, 0, Math.PI * 2); g.stroke(); }
    miniEvIcon(g, q.kind, p[0], p[1], s); }
  return (MINIEV.drawn = n); }
function miniEvLegend(cx, y, fs) {   // drawMinimap, the whole board: a line under the legend — each live event's badge, its name, its district
  const L = miniEvPlaces(); if (!L.length) return false; const area = (q) => (typeof NEWS === 'object' && NEWS && NEWS.areaAt ? NEWS.areaAt(q.x, q.y) : '');
  const parts = L.map((q) => { const a = area(q); return { kind: q.kind, s: MINIEV.kinds[q.kind][1] + (a ? ` (${a})` : '') }; }), head = 'teraz w mieście:', gap = fs * 1.6;
  const w = g.measureText(head).width + parts.reduce((m, p) => m + gap + g.measureText(p.s).width + fs * 0.6, 0); let x = cx - w / 2; g.textAlign = 'left';
  g.strokeText(head, x, y); g.fillText(head, x, y); x += g.measureText(head).width;
  for (const p of parts) { x += gap * 0.75; miniEvIcon(g, p.kind, x, y - fs * 0.32, fs * 0.55); x += gap * 0.5;   // (its badge, then its name)
    g.fillStyle = MINICOL.ink; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.lineWidth = 3; g.strokeText(p.s, x, y); g.fillText(p.s, x, y);
    x += g.measureText(p.s).width; }
  g.textAlign = 'center'; return true; }
