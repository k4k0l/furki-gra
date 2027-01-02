// @furki rank=1947 view
// furki — v285c (Z170, D2940–D2945; view only — reads W, never writes it, no frame byte): the game's sounds from FILES, the synth as the
// fallback. Till v281 every sound was synthesised (sound.js); now a sound event with a file behind it plays the file and every other event,
// or one whose file has not arrived yet, failed or is switched off, plays the synth exactly as before. The files' data (duration, loop points,
// measured loudness) is view_probki_dane.js's PROBKID, made by experiments/probki_build.mjs; this module maps the game's events to them.
// Loading is lazy and in the background: nothing is fetched before the sound starts (SND.init: the player's first key or touch), then one
// file at a time (fetch + decodeAudioData), the loops first; an event whose file is still on its way jumps the queue and is heard from the
// synth this once. Distance and side as the synth's: sound.js sndFar (horns, bells), SND.at (shots, blasts: the stimulus bus), e.vol / e.pan.
// The switch: ?probki=0 (the page) or the options' „dźwięki z plików” box — off, every sound is the synth's (v281's to the last node).
function probkiBase() { const c = typeof document !== 'undefined' && document.currentScript; return c && c.src ? new URL('../audio/', c.src).href : 'audio/'; }   // D3164: the
// files beside this script's folder (js/../audio/), whatever page loaded it — the network page (multiplayer/) fetched multiplayer/audio/: 404
const PROBKI = { on: typeof CITYSW === 'function' ? CITYSW('probki', true, 'view') : true, live: true, base: probkiBase(), buf: {}, bad: {}, wait: {}, q: [], busy: false,
  vol: 1, n: { file: 0, synth: 0 }, beds: {}, bedT: 0,
  // event → { ids (a file id or a family: id_1, id_2, …), g gain, at (SND.at kind: side and distance), u (scaled by e.u, the impact), dur (cut
  // to s; seq: each event from where the last one of the file stopped, a wail heard whole), pitch (± playback-rate spread), far ([full, none] b from the listener, for an event sound.js gives no distance), when (only these events)
  ev: {
    boom: { ids: ['wybuch'], g: 0.9, at: 'boom', pitch: 0.08 },
    shot: { ids: ['strzal'], g: 0.55, at: 'shot', pitch: 0.06, when: (e) => !e.w || e.w === 'pistol' || e.w === 'mg' || e.w === 'shotgun' },
    bark: { ids: ['pies'], g: 0.6, pitch: 0.1 },
    horn: { ids: ['klakson'], g: 0.45, dur: 0.5 },
    wall: { ids: ['zderzenie'], g: 0.7, u: 1, pitch: 0.1, when: (e) => (e.u || 0) > 0.08 }, veh: { ids: ['zderzenie'], g: 0.8, u: 1, pitch: 0.1, when: (e) => (e.u || 0) > 0.08 },
    // (a light knock, u ≤ 0.08, stays the synth's thud: a crash's file for every brush of a kerb would be too much)
    siren: { ids: ['syrena'], g: 0.35, dur: 1.05, seq: 1 },   // (a siren event every 24 steps ≈ 1.04 s while it wails: each plays on from where the last stopped)
    flap: { ids: ['golebie'], g: 0.45, far: [5, 20], pitch: 0.08 },   // (ptaki.js: a flock taking off — the synth had no sound for it: silent without the file)
  },
  // loops: the engine of your car (pitched by sound.js sndPitch as the synth's), the tyres' squeal, and the beds under the camera
  silnik: 'silnik', pisk: 'pisk',
  bed: { day: 'tlo_dzien', night: 'tlo_noc', rain: { deszcz: 'deszcz', ulewa: 'ulewa' }, area: { zaklady: 'zaklady', stocznia: 'zaklady', cement: 'zaklady', depot: 'zaklady',
    ogrody: 'park', las: 'park', pole: 'park', gospodarstwo: 'park', port: 'port', nadmorze: 'port' }, g: 0.55, rainG: 0.7, dayOnly: ['park'] },
  // loops from the world's state near the listener (every 0.5 s): the nearest such thing's distance → its gain (full within far[0] b, none at far[1])
  near: [{ id: 'ogien', of: (W) => (W.veh || []).filter((V) => V.onFire > 0).map((V) => V.st), far: [3, 16], g: 0.8 },   // a burning car (firetruck.js onFire)
    { id: 'tlum', of: (W) => probkiCrowd(W), far: [2, 9], g: 0.5 }] };   // a crowd: five people or more within 6 b of the listener, by day
if (typeof location !== 'undefined' && location.search) { const v = +new URLSearchParams(location.search).get('probkivol'); if (v > 0) PROBKI.vol = Math.min(3, v); }   // (a level
// for the whole set against the synth, ?probkivol=0.5)
const probkiData = () => (typeof PROBKID === 'object' && PROBKID) || {};
const probkiSndOn = () => typeof document === 'undefined' || !document.getElementById('opt-snd') || document.getElementById('opt-snd').checked;
function probkiIds(name) { const D = probkiData(); return Object.keys(D).filter((k) => k === name || (k.startsWith(name + '_') && /^\d+$/.test(k.slice(name.length + 1)))); }
function probkiReady(name) { return probkiIds(name).filter((k) => PROBKI.buf[k]); }
const probkiActive = () => PROBKI.on && PROBKI.live;
function probkiWant(S, name, first) {   // queue a family's files (first: at the queue's head); the pump fetches one at a time
  for (const k of probkiIds(name)) { if (PROBKI.buf[k] || PROBKI.bad[k]) continue; const i = PROBKI.q.indexOf(k);
    if (PROBKI.wait[k]) { if (first && i > 0) { PROBKI.q.splice(i, 1); PROBKI.q.unshift(k); } continue; }   // (queued already: to the head; on its way: as is)
    PROBKI.wait[k] = 1; if (first) PROBKI.q.unshift(k); else PROBKI.q.push(k); }
  probkiPump(S); }
function probkiDecode(C, ab) { return new Promise((ok, no) => { const p = C.decodeAudioData(ab, ok, no); if (p && typeof p.then === 'function') p.then(ok, no); }); }   // (old Safari:
// callbacks only)
function probkiPump(S) {
  if (PROBKI.busy || !PROBKI.q.length || !S.ctx || typeof fetch !== 'function') return; const k = PROBKI.q.shift(), R = probkiData()[k]; PROBKI.busy = true;
  fetch(PROBKI.base + R.f).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer(); }).then((ab) => probkiDecode(S.ctx, ab))
    .then((b) => { PROBKI.buf[k] = b; }, () => { PROBKI.bad[k] = 1; })   // (a failed file: its events keep the synth for good)
    .then(() => { delete PROBKI.wait[k]; PROBKI.busy = false; probkiPump(S); }); }
function probkiInit(S) {   // after SND.init: the synth's engine and squeal through a mute of their own (shut while the file's loop plays), then the queue
  if (S.probki) return; const C = S.ctx; S.probki = {};
  for (const [k, n] of [['eng', 'gn'], ['sq', null]]) { const node = n ? S[k] && S[k][n] : S[k]; if (!node) continue; const m = C.createGain(); m.gain.value = 1;
    try { node.disconnect(); } catch (e) { /* (never connected) */ } node.connect(m).connect(S.out); S.probki[k] = m; }
  if (typeof document !== 'undefined' && document.getElementById('opt-snd') && !document.getElementById('opt-probki')) {   // the options' box, beside „dźwięk”
    const lab = document.createElement('label'), b = document.createElement('input'); lab.className = 'check'; b.type = 'checkbox'; b.id = 'opt-probki'; b.checked = PROBKI.live;
    b.addEventListener('change', () => { PROBKI.live = b.checked; }); lab.append(b, ' dźwięki z plików'); const at = document.getElementById('opt-snd').closest('label');
    if (at && at.parentNode) at.parentNode.insertBefore(lab, at.nextSibling); }
  const B = PROBKI.bed; probkiWant(S, PROBKI.silnik); probkiWant(S, PROBKI.pisk); probkiWant(S, B.day); probkiWant(S, B.night);
  for (const n of [...Object.values(B.rain), ...new Set(Object.values(B.area)), ...PROBKI.near.map((Q) => Q.id)]) probkiWant(S, n);
  for (const R of Object.values(PROBKI.ev)) for (const n of R.ids) probkiWant(S, n); }
function probkiPlay(S, e, g) {   // → true: the event was heard from a file (g: sound.js sndFar's loudness by distance)
  const R = PROBKI.ev[e.type]; if (!R || (R.when && !R.when(e))) return false; const C = S.ctx, have = R.ids.flatMap(probkiReady);
  if (!have.length) { for (const n of R.ids) probkiWant(S, n, true); PROBKI.n.synth++; return false; }
  if (!probkiSndOn()) return true;
  const b = PROBKI.buf[have[Math.floor(Math.random() * have.length)]], A = R.at ? S.at(R.at) : null, t = C.currentTime;
  const me = R.far && e.x != null && typeof sndMe === 'function' ? sndMe() : null, d = me ? Math.hypot(e.x - me.x, e.y - me.y) : 0;
  const fg = me ? (d <= R.far[0] ? 1 : d >= R.far[1] ? 0 : 1 - (d - R.far[0]) / (R.far[1] - R.far[0])) : 1; if (fg <= 0) return true;
  const v = R.g * PROBKI.vol * g * fg * (A ? A.g : 1) * (e.vol ?? 1) * (R.u ? Math.min(1, 0.25 + 3 * (e.u || 0)) : 1);
  const src = C.createBufferSource(), gn = C.createGain(); src.buffer = b; if (R.pitch) src.playbackRate.value = 1 + (Math.random() * 2 - 1) * R.pitch;
  gn.gain.setValueAtTime(v, t); let out = gn; const pan = A ? A.pan : e.pan; if (pan && C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = pan; gn.connect(p); out = p; }
  src.connect(gn); out.connect(S.out);
  const D = probkiData()[have[0]] || {}, lp = D.loop || [0, b.duration], hd = PROBKI.head || (PROBKI.head = {});
  let off = 0; if (R.seq) { off = hd[e.type] >= lp[0] && hd[e.type] + R.dur <= lp[1] ? hd[e.type] : lp[0]; hd[e.type] = off + R.dur; }
  src.start(t, off); if (R.dur) { if (R.seq) { gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(v, t + 0.03); }
    gn.gain.setValueAtTime(v, t + R.dur - 0.05); gn.gain.linearRampToValueAtTime(0.0001, t + R.dur); src.stop(t + R.dur + 0.02); }
  PROBKI.n.file++; return true; }
function probkiLoop(S, id) {   // a looping file's player (made once, on its first need): { src, gn } at gain 0 — or null while it is not here
  const L = S.probki.loops || (S.probki.loops = {}); if (L[id]) return L[id]; const b = PROBKI.buf[id], D = probkiData()[id]; if (!b || !D) return null; const C = S.ctx;
  const src = C.createBufferSource(), gn = C.createGain(); src.buffer = b; src.loop = true; if (D.loop) { src.loopStart = D.loop[0]; src.loopEnd = Math.min(b.duration, D.loop[1]); }
  gn.gain.value = 0; src.connect(gn).connect(S.out); src.start(C.currentTime, D.loop ? D.loop[0] + Math.random() * (D.loop[1] - D.loop[0]) * 0.9 : 0); return (L[id] = { src, gn }); }
const probkiGain = (S, P, v, tc) => { if (P) P.gn.gain.setTargetAtTime(v, S.ctx.currentTime, tc); };
function probkiUpdate(S, v, thr, slip, driving, dmg = 0) {   // every frame after sound.js SND.update: the engine's and the squeal's loops, the beds (every 0.5 s)
  if (!S.probki) return; const on = probkiActive() && probkiSndOn(), t = S.ctx.currentTime;
  const E = on && probkiLoop(S, PROBKI.silnik), Q = on && probkiLoop(S, PROBKI.pisk);
  S.probki.eng.gain.setTargetAtTime(E ? 0 : 1, t, 0.05); if (S.probki.sq) S.probki.sq.gain.setTargetAtTime(Q ? 0 : 1, t, 0.05);
  if (E) { const f0 = sndPitch(v, thr, S.gearAt, S.T); E.src.playbackRate.setTargetAtTime(Math.max(0.8, Math.min(2.4, 0.95 * Math.sqrt(f0 / 34))), t, 0.06);   // (idle 1×, the red line ≈ 2.2×)
    probkiGain(S, E, driving ? (0.32 + (thr ? 0.18 : 0)) * PROBKI.vol : 0, 0.1);
    if (driving && dmg > 0.25 && Math.random() < (dmg - 0.25) * (thr ? 0.5 : 0.25)) E.gn.gain.setValueAtTime(0.01, t); }   // Z129: a wreck's misfire drops the file's engine too
  if (Q) probkiGain(S, Q, driving && v > 0.08 ? Math.min(0.5, Math.max(0, (Math.abs(slip) - 8) / 60)) * PROBKI.vol : 0, 0.05);
  if (!on) { for (const P of Object.values(S.probki.loops || {})) probkiGain(S, P, 0, 0.3); return; }
  if (t - PROBKI.bedT < 0.5) return; PROBKI.bedT = t; const want = probkiBeds(typeof W === 'object' ? W : null);
  for (const [id, g] of Object.entries(want)) { if (!PROBKI.buf[id]) continue; probkiGain(S, probkiLoop(S, id), g * PROBKI.vol, 1.2); }
  for (const [id, P] of Object.entries(S.probki.loops || {})) if (id !== PROBKI.silnik && id !== PROBKI.pisk && !(id in want)) probkiGain(S, P, 0, 1.2); }
function probkiBeds(W) {   // → { file id: gain } the beds this moment wants: the area's under the camera (else the town's by day or night), the rain over it
  const B = PROBKI.bed, out = {}; if (!W) return out; const me = typeof sndMe === 'function' ? sndMe() : null;
  const h = typeof hourOf === 'function' ? hourOf(Math.max(0, W.cycle || 0) + (W.dayOff || 0)) : 12, night = h >= 21 || h < 5;
  const A = me && typeof MAPCAP === 'object' && MAPCAP && MAPCAP.city && (CITY.areas || []).find((Q) => me.x >= Q.x0 && me.x < Q.x1 && me.y >= Q.y0 && me.y < Q.y1);
  const ar = A && B.area[A.kind] && !(night && B.dayOnly.includes(B.area[A.kind])) ? B.area[A.kind] : null;
  const pick = ar && probkiReady(ar).length ? ar : night ? B.night : B.day; out[pick] = B.g * (night && pick !== B.night ? 0.6 : 1);
  const N = typeof pogNow === 'function' ? pogNow(W) : null, r = N && B.rain[N.id]; if (r) out[r] = B.rainG * Math.max(0.3, Math.min(1, N.s || 1));
  if (me) for (const Q of PROBKI.near) { if (!probkiReady(Q.id).length) continue; let d = Infinity; for (const p of Q.of(W, night) || []) d = Math.min(d, Math.hypot(p.x - me.x, p.y - me.y));
    const g = d <= Q.far[0] ? 1 : d >= Q.far[1] ? 0 : 1 - (d - Q.far[0]) / (Q.far[1] - Q.far[0]); if (g > 0) out[Q.id] = Q.g * g; }
  return out; }
function probkiCrowd(W) {   // → [the listener's spot] when five people or more stand or walk within 6 b of it by day (a stop, a square, a market), else []
  const me = typeof sndMe === 'function' ? sndMe() : null, h = typeof hourOf === 'function' ? hourOf(Math.max(0, W.cycle || 0) + (W.dayOff || 0)) : 12;
  if (!me || h >= 21 || h < 6) return []; let n = 0; for (const p of W.peds || []) if (!p.dead && Math.abs(p.x - me.x) < 6 && Math.abs(p.y - me.y) < 6 && ++n >= 5) return [me];
  return []; }
PROBKI.stat = () => ({ on: probkiActive(), files: Object.keys(probkiData()).length, loaded: Object.keys(PROBKI.buf).length, failed: Object.keys(PROBKI.bad).length,
  queued: PROBKI.q.length, heard: { ...PROBKI.n } });
if (typeof SND === 'object' && SND && !SND.probkiWrapped) {   // the hook: sound.js's three methods, each the synth's when the switch is off
  const init0 = SND.init, play0 = SND.play, upd0 = SND.update; SND.probkiWrapped = true;
  SND.init = function () { init0.call(this); if (this.ctx && PROBKI.on) probkiInit(this); };
  SND.play = function (e) { if (probkiActive() && this.ctx && this.probki && PROBKI.ev[e.type]) { const g = sndFar(e, sndMe()); if (g <= 0) return; if (probkiPlay(this, e, g)) return; }
    return play0.call(this, e); };
  SND.update = function (...a) { upd0.apply(this, a); if (PROBKI.on && this.ctx) probkiUpdate(this, ...a); }; }
