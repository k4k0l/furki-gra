// @furki rank=1930 view
// furki — Z165 (the owner 4.12: a radio in the car — every car has its station, a key switches it, quieter near a siren). View and
// sound only: never in the simulation core (multiplayer/core.mjs VIEW_ONLY), the simulation never reads it. Our OWN stations, generated here
// in WebAudio from a few oscillators and the noise buffer of sound.js — no files, no data of any game; each station a fixed loop of steps
// built once from its own seeded generator (the same music every time), all stations running on one clock (switching back finds a station
// where it would have been). One scheduler: the game's frame (ui.js) tops the next 0.2 s up, no timer of its own. Polish stations from the
// Radio Browser directory only with USTAWIENIA → RADIO NA ŻYWO (off by default, private: rebroadcasting them in a public game needs rights) —
// one request a page load, the lowest bitrates, MP3/AAC, an <audio> element; a stream that fails falls back to our station, silently.
const RADIO = (() => {
  const LIVEURL = 'https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/PL?order=clickcount&reverse=true&limit=20&hidebroken=true';
  // Z234 step 2: the car's speaker for OUR stations, every number of it here — highpass hp Hz, lowpass lp Hz, a gentle bump at peak Hz (peakDb
  // dB, width q), a soft clip of drive clip (0: none; tanh, unity for quiet sounds), mono: the bus summed to one channel (both kept, none dropped).
  // on false (?radiospk=0, or `RADIO.SPK.on = false` in the console, live) = the old single 4.2 kHz lowpass, to compare by ear. The live streams
  // stay on their <audio> element, outside Web Audio, for now: routing them in (createMediaElementSource) needs CORS from each station, a later step
  const RADIOSPK = { on: true, mono: true, hp: 200, lp: 4000, peak: 1700, peakDb: 3, q: 0.9, clip: 0.8 };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // (mulberry32: the station's own numbers, never the game's)
  const TRI = { m: [0, 3, 7], M: [0, 4, 7], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], M7: [0, 4, 7, 11] };
  // a step's events: ['k', vol] a kick; ['z', vol, seconds, band Hz, Q, offset in the step] noise; ['n', Hz, wave, vol, steps, glide, cents, offset] a tone
  function build(N, fill) { const ev = Array.from({ length: N }, () => []), put = (i, e) => ev[((i % N) + N) % N].push(e); fill(put); return ev; }
  const motif = (rnd, rest) => Array.from({ length: 8 }, (_, k) => (k && rnd() < rest ? null : Math.floor(rnd() * 5)));   // degrees over a chord, two octaves
  const deg = (T, d) => T[d % T.length] + 12 * Math.floor(d / T.length);
  // 1. disco polo: four on the floor, the hi-hat between, the bass jumping its octave, keyboard stabs off the beat, a square lead whose shape repeats
  function disco(rnd) { const prog = [[45, 'm'], [41, 'M'], [48, 'M'], [43, 'M'], [45, 'm'], [41, 'M'], [43, 'M'], [40, 'M']], shapes = [0, 1, 2].map(() => motif(rnd, 0.22));
    return build(128, (put) => prog.forEach(([r, q], b) => { const T = TRI[q], o = b * 16, sh = shapes[b === 7 ? 2 : b % 2];
      for (let s = 0; s < 16; s += 4) { put(o + s, ['k', 0.9]); put(o + s + 2, ['z', 0.16, 0.04, 8000, 1.2, 0]); }
      for (const s of [4, 12]) put(o + s, ['z', 0.2, 0.11, 1800, 0.8, 0]);   // the clap
      for (let s = 0; s < 16; s += 2) put(o + s, ['n', hz(r + (s % 4 ? 12 : 0)), 'sawtooth', 0.05, 1.6, 1, 0, 0]);
      for (const s of [2, 6, 10, 14]) for (const d of T) put(o + s, ['n', hz(r + 24 + d), 'square', 0.016, 0.9, 1, 0, 0]);
      sh.forEach((d, k) => { if (d != null) put(o + k * 2, ['n', hz(r + 36 + deg(T, d)), 'square', 0.032, 1.7, 1, 0, 0]); }); })); }
  // 2. synth pop: a pad, a pulsing bass, an arpeggio in the first half, a lead in the second
  function synth(rnd) { const prog = [[48, 'M'], [45, 'm'], [41, 'M'], [43, 'M'], [48, 'M'], [45, 'm'], [50, 'm'], [43, 'M']], shapes = [0, 1].map(() => motif(rnd, 0.3));
    return build(128, (put) => prog.forEach(([r, q], b) => { const T = TRI[q], o = b * 16;
      for (const s of [0, 8, 10]) put(o + s, ['k', 0.8]); for (const s of [4, 12]) put(o + s, ['z', 0.22, 0.14, 1500, 0.7, 0]);
      for (let s = 0; s < 16; s += 2) { put(o + s, ['z', 0.07, 0.03, 9000, 1, 0]); put(o + s, ['n', hz(r + (s === 14 ? 12 : 0)), 'sawtooth', 0.045, 1.8, 1, 0, 0]); }
      for (const d of T) put(o, ['n', hz(r + 24 + d), 'triangle', 0.028, 15.5, 1, Math.round((rnd() - 0.5) * 10), 0]);
      if (b < 4) for (let s = 0; s < 16; s++) put(o + s, ['n', hz(r + 36 + deg(T, s % 6)), 'square', 0.012, 0.7, 1, 0, 0]);
      else shapes[b % 2].forEach((d, k) => { if (d != null) put(o + k * 2, ['n', hz(r + 36 + deg(T, d)), 'square', 0.03, 1.8, 1, 0, 0]); }); })); }
  // 3. jazz with grime: a walking bass, a swung ride, an out-of-tune piano on the Charleston, vibes in the second half, and the crackle of an old record
  function jazz(rnd) { const prog = [[50, 'm7'], [43, '7'], [48, 'M7'], [45, '7'], [50, 'm7'], [43, '7'], [48, 'M7'], [48, 'M7']], shapes = [0, 1].map(() => motif(rnd, 0.35));
    return build(128, (put) => { prog.forEach(([r, q], b) => { const T = TRI[q], o = b * 16, nx = prog[(b + 1) % 8][0];
      [r, r + T[1 + Math.floor(rnd() * 2)], r + T[2], nx + (rnd() < 0.5 ? -1 : 1)].forEach((m, k) => put(o + k * 4, ['n', hz(m), 'triangle', 0.13, 3.6, 1, 0, 0]));
      for (const [s, v] of [[0, 0.07], [4, 0.07], [6, 0.05], [8, 0.07], [12, 0.07], [14, 0.05]]) put(o + s, ['z', v, 0.25, 6500, 2.5, 0]);
      for (const s of [4, 12]) { put(o + s, ['z', 0.05, 0.03, 9000, 1, 0]); put(o + s, ['z', 0.03, 0.2, 3000, 0.5, 0]); }
      for (const s of [0, 6].concat(rnd() < 0.5 ? [rnd() < 0.5 ? 10 : 14] : [])) for (const m of [T[1], T[3], T[0] + 12, T[2] + 12])
        put(o + s, ['n', hz(r + 12 + m), 'triangle', 0.022, 2, 1, Math.round((rnd() - 0.5) * 24), 0]);   // (the piano's out of tune: syf)
      if (b >= 4) shapes[b % 2].forEach((d, k) => { if (d != null) put(o + k * 2, ['n', hz(r + 24 + deg(T, d)), 'sine', 0.05, 1.8, 1, 0, 0]); }); });
    for (let i = 0; i < 128; i++) { const n = rnd() < 0.55 ? 1 + Math.floor(rnd() * 2) : 0;
      for (let k = 0; k < n; k++) put(i, ['z', 0.03 + 0.07 * rnd(), 0.004, 2500 + 4000 * rnd(), 0.7, rnd()]);
      if (rnd() < 0.04) put(i, ['z', 0.18, 0.012, 700, 0.5, rnd()]); } }); }   // (a pop now and then)
  // 4. the talk station: a jingle, then two hosts beeping at each other in sentences — questions go up, statements down — and laughing now and then
  function talk(rnd) { return build(256, (put) => {
    [[0, 79], [3, 76], [6, 84]].forEach(([s, m]) => put(s, ['n', hz(m), 'triangle', 0.05, 6, 1, 0, 0]));
    for (const s of [12, 14]) put(s, ['n', hz(48), 'square', 0.05, 1.5, 0.7, 0, 0]); for (const s of [20, 22]) put(s, ['n', 1760, 'square', 0.022, 0.6, 1, 0, 0]);
    const host = [{ f: 130, w: 'sawtooth' }, { f: 215, w: 'square' }]; let i = 32, h = 0;
    while (i < 248) { const L = 5 + Math.floor(rnd() * 10), ask = rnd() < 0.3, H = host[h];
      for (let k = 0; k < L && i < 250; k++) { const n = rnd() < 0.3 ? 2 : 1, last = k === L - 1;
        put(i, ['n', H.f * (1 + 0.3 * (rnd() - 0.5)) * (1 - 0.15 * k / L), H.w, 0.04, n * 0.75, last ? (ask ? 1.45 : 0.75) : 0.92 + 0.16 * rnd(), 0, 0]); i += n; }
      i += 2 + Math.floor(rnd() * 4); if (rnd() < 0.12) { for (let k = 0; k < 3; k++) put(i + k, ['z', 0.08, 0.06, 1100, 2, 0]); i += 4; }
      if (rnd() < 0.6) h = 1 - h; } }); }
  const STATIONS = [
    { name: 'Radio Blokowisko 87,6 — disco polo', bpm: 126, sw: 0.5, seed: 876, make: disco },
    { name: 'Złote Przeboje Malucha 91,2 — synth pop', bpm: 112, sw: 0.5, seed: 912, make: synth },
    { name: 'Radio Dworzec 99,9 — jazz z syfem', bpm: 92, sw: 0.64, seed: 999, make: jazz },
    { name: 'Gadu-Gadu FM 104,5 — samo gadanie', bpm: 120, sw: 0.5, seed: 1045, make: talk } ];
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('furki.' + k)); localStorage.setItem('furki.' + k, JSON.stringify(v)); }
    catch (e) { return null; } return v; };
  const q = typeof location === 'object' && location && location.search ? new URLSearchParams(location.search) : null;
  if (q && q.get('radiospk') === '0') RADIOSPK.on = false;   // (the A/B switch: the old speaker)
  const R = { STATIONS, LIVEURL, on: q && q.has('test') && !q.has('radio') ? false : store('radio') !== false, live: store('radioLive') === true,   // (a ?test page: off; Z258: the live ones ON by default — under B with ours — off in USTAWIENIA)
    SPK: RADIOSPK, spkOn: null, pick: new WeakMap(), car: null, cur: null, liveList: [], liveState: null, fetches: 0, say: '', sayT: -1e9, duck: 1, nodes: 0, audio: null, bus: null, voice: null,
    newsDuck: 1, epoch: null, i: 0, pats: new Map(), stale: [], req: 0, blocked: null, ok: false, playT: 0, stallT: null };
  R.key = 'KeyB';   // v281b (Z486, D2421): the radio's key — B the next station, Shift+B the next live one (ui.js, town_demo.mjs); the phone's RADIO button presses it
  R.pattern = (s) => { if (!R.pats.has(s)) R.pats.set(s, s.make(seeded(s.seed))); return R.pats.get(s); };
  R.stationOf = (V) => { const k = String(V && V.uid != null ? 'u' + V.uid : V && V.id); let h = 2166136261;   // the car's own station: by its id (FNV-1a)
    for (let j = 0; j < k.length; j++) h = Math.imul(h ^ k.charCodeAt(j), 16777619); return (h >>> 0) % STATIONS.length; };
  R.list = () => STATIONS.concat(R.live ? R.liveList.filter((s) => !s.bad && !(s.off > R.now())) : []);   // (Z234: a stalled stream rests ~60 s)
  R.now = () => (typeof performance === 'object' && performance ? performance.now() : Date.now());
  R.tell = (s) => { R.say = s; R.sayT = R.now(); };
  R.opt = (k, flip) => {   // USTAWIENIA → RADIO (k 'on') and RADIO NA ŻYWO (k 'live'): read, or flip and keep
    if (!flip) return !!R[k]; R[k] = !R[k]; store(k === 'live' ? 'radioLive' : 'radio', R[k]); if (k === 'live' && R.live) R.fetchLive();
    if (k === 'live' && !R.live && R.cur && R.cur.live) R.back(); return R[k]; };
  R.back = () => { const k = R.car ? R.stationOf(R.car) : -1; if (R.car) R.pick.set(R.car, k); R.cur = null; R.tune(k >= 0 ? STATIONS[k] : null, true); };   // (the car's own)
  // the live stations: one request a page load, nothing about the player in it (no cookies, no referrer); only Polish, working, MP3/AAC, the lowest bitrates
  R.keepLive = (rows) => { const https = typeof location === 'object' && location && location.protocol === 'https:';
    return (Array.isArray(rows) ? rows : []).filter((s) => s && s.countrycode === 'PL' && +s.bitrate > 0 && /^(MP3|AAC\+?)$/i.test(s.codec || '') && !+s.hls
      && s.lastcheckok !== 0 && /^https?:\/\//.test(s.url_resolved || '') && (!https || /^https:/.test(s.url_resolved)))
      .sort((a, b) => a.bitrate - b.bitrate).filter((s) => +s.bitrate <= 128).slice(0, 6)
      .map((s) => ({ name: 'na żywo: ' + String(s.name || 'stacja').trim().slice(0, 40), url: s.url_resolved, kbps: +s.bitrate, live: true })); };
  R.fetchLive = () => { if (R.liveState || !R.live || typeof fetch !== 'function') return null; R.liveState = 'loading'; R.fetches++;
    return fetch(LIVEURL, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then((r) => (r.ok ? r.json() : [])).then((rows) => {
      R.liveList = R.keepLive(rows); R.liveState = 'ok'; if (R.wantLive) { R.wantLive = false; R.liveNext(); } })
      .catch(() => { R.liveList = []; R.liveState = 'fail'; if (R.wantLive) { R.wantLive = false; R.tell('radio na żywo: brak połączenia z katalogiem stacji'); } }); };
  R.liveNext = () => {   // Z344 (D486; Michał 21.12: „Zniknęło radio na żywo — nie mogę włączyć rmf maxxx”): Shift+B — the next live station; off (the
    // preview's default, D341) — one press turns RADIO NA ŻYWO on (kept, as in USTAWIENIA) and plays the first once the directory answers
    if (!R.on) { R.tell('radio wyłączone w ustawieniach'); return null; }
    if (!R.live) R.opt('live', 1); if (R.liveState === 'fail') { R.liveState = null; R.fetchLive(); }   // (a failed directory: asked again)
    if (!R.car) { R.tell('radio na żywo włączone — gra w aucie'); return null; }
    const L = R.list().filter((x) => x.live); if (!L.length) { R.wantLive = R.liveState === 'loading'; R.tell(R.wantLive ? 'radio na żywo: szukam stacji…' : 'radio na żywo: brak stacji');
      return null; }
    const s = L[((R.cur && R.cur.live ? L.indexOf(R.cur) : -1) + 1) % L.length]; R.pick.set(R.car, R.list().indexOf(s)); R.tune(s); return s; };
  R.next = () => {   // B: the next station, after the last one off, then the first again (in a car only; your choice stays with that car)
    if (!R.car || !R.on) { R.tell(R.on ? 'radio gra tylko w aucie' : 'radio wyłączone w ustawieniach'); return null; }
    const L = R.list(), at = R.cur ? L.indexOf(R.cur) : L.length, k = (at + 1) % (L.length + 1);
    R.pick.set(R.car, k === L.length ? -1 : k); R.tune(k === L.length ? null : L[k]); if (!R.cur && !R.live) R.tell('radio wyłączone · Shift+B: stacje na żywo');   // (Z344)
    return R.cur; };
  // ducking: quieter the nearer a siren is (a police car chasing, a service vehicle on a call, a player's own siren — stim.js stimSirens' sources)
  R.duckOf = (W, P) => { const me = P && P.car ? P.car.st : P && P.foot; if (!W || !me) return 1; let d = Infinity;
    for (const V of W.veh || []) if ((V.cop && V.cop.mode === 'chase') || (V.svc && V.svc.phase !== 'back')) d = Math.min(d, Math.hypot(V.st.x - me.x, V.st.y - me.y));
    for (const Q of W.players || []) if (Q.sirenOn && !Q.foot && Q.car) d = Math.min(d, Math.hypot(Q.car.st.x - me.x, Q.car.st.y - me.y));
    return d <= 2 ? 0.2 : d >= 10 ? 1 : 0.2 + 0.8 * (d - 2) / 8; };
  const ctxOf = () => (typeof SND === 'object' && SND && SND.ctx) || null;
  const sndOn = () => { const o = typeof document === 'object' && document && document.getElementById ? document.getElementById('opt-snd') : null; return !o || !!o.checked; };
  const SPK = new WeakMap();   // per AudioContext: its speaker chain ('on') and the old single lowpass ('off'), each built once on first use, then reused
  function speaker(C, on) { let k = SPK.get(C); if (!k) SPK.set(C, k = {}); const key = on ? 'on' : 'off'; if (k[key]) return k[key];
    const P = RADIOSPK, L = [], f = (type, hz, q) => { const b = C.createBiquadFilter(); b.type = type; b.frequency.value = hz; b.Q.value = q; return b; };
    if (!on) L.push(f('lowpass', 4200, 0.7));   // (before Z234: nothing above 4.2 kHz, that is all)
    else { if (P.mono) { const m = C.createGain(); m.channelCount = 1; m.channelCountMode = 'explicit'; m.channelInterpretation = 'speakers'; L.push(m); }
      const pk = f('peaking', P.peak, P.q); pk.gain.value = P.peakDb; L.push(f('highpass', P.hp, 0.7), f('lowpass', P.lp, 0.7), pk);
      if (P.clip > 0 && typeof C.createWaveShaper === 'function') { const w = C.createWaveShaper(), n = 1025, c = new Float32Array(n);
        for (let i = 0; i < n; i++) c[i] = Math.tanh(P.clip * (i / (n - 1) * 2 - 1)) / P.clip;
        w.curve = c; w.oversample = 'none'; L.push(w); } }
    L.reduce((a, b) => { a.connect(b); return b; }).connect((typeof SND === 'object' && SND.out) || C.destination); return (k[key] = L[0]); }
  function wire(C) {   // our stations' bus (its gain: the volume, the duck) → the speaker → the master; called every frame, rebuilt only for a new context
    if (R.bus && R.bus.context === C && R.spkOn === RADIOSPK.on) return;
    if (!R.bus || R.bus.context !== C) { R.bus = C.createGain(); R.bus.gain.value = 0; R.gv = 0; R.epoch = C.currentTime; } else R.bus.disconnect();
    R.spkOn = RADIOSPK.on; R.bus.connect(speaker(C, R.spkOn)); }
  R.spk = (C) => speaker(C, RADIOSPK.on);   // Z312: the car's speaker for the news reader too (view_lektor.js) — the same chain, after the music's bus
  const stepT = (s, i) => { const d = 60 / s.bpm / 4; return R.epoch + i * d + (i % 4 === 2 ? (s.sw * 4 - 2) * d : 0); };   // (swing on the off-beat eighths)
  R.tune = (s, quiet) => {   // play station s (ours or live), or nothing; its name on the screen unless quiet (getting out, a fallback)
    const C = ctxOf(), was = R.cur; R.cur = s; R.req++; R.blocked = null; if (s !== was && !quiet) R.tell(s ? s.name : 'radio wyłączone');
    if (R.voice && C) { const v = R.voice; v.gain.setTargetAtTime(0, C.currentTime, 0.03); R.stale.push([v, C.currentTime + 0.6]); } R.voice = null;
    if (R.audio && !(s && s.live)) { R.audio.pause(); R.audio.removeAttribute('src'); if (R.audio.load) R.audio.load(); }
    if (!s) return; if (s.live) { R.play(s); return; }
    if (C) { wire(C); R.i = Math.floor((C.currentTime - R.epoch) / (60 / s.bpm / 4)) + 1; } };
  // Z234: a stream request is the token R.req (each tune bumps it); only a real error of the CURRENT request drops the station — an AbortError
  // (our own pause, a quick B B B, P while connecting) or a superseded request never does; autoplay refused waits for the player's next key or click
  function start(a, s, tok) { R.playT = R.now(); R.stallT = null; const p = a.play(); if (!p || !p.catch) return;
    p.catch((e) => { const n = e && e.name; if (tok !== R.req || R.cur !== s || n === 'AbortError') return;
      if (n !== 'NotAllowedError') { R.failLive(s); return; } R.blocked = s;
      if (typeof addEventListener === 'function') for (const t of ['keydown', 'pointerdown']) addEventListener(t, R.gesture, { once: true, capture: true }); }); }
  R.gesture = () => { const s = R.blocked; R.blocked = null; if (s && R.cur === s && R.audio && R.audio.src) start(R.audio, s, R.req); };
  R.play = (s) => {   // a live stream through an <audio> element; a failure: back to the car's own station, nothing said
    const tok = R.req; R.ok = false;
    try { const a = R.audio || (R.audio = typeof Audio === 'function' ? new Audio() : document.createElement('audio')), mine = () => tok === R.req && R.cur === s;
      a.onerror = () => { if (mine()) R.failLive(s); };
      a.onplaying = () => { if (mine()) { R.ok = true; R.stallT = null; } };
      a.onstalled = () => { if (mine() && R.stallT == null) R.stallT = R.now(); };
      a.onprogress = a.ontimeupdate = () => { if (mine()) R.stallT = null; };
      a.preload = 'none'; a.src = s.url; a.volume = 0; start(a, s, tok); } catch (e) { R.failLive(s); } };
  R.failLive = (s) => { s.bad = true; if (R.cur === s) R.back(); };
  R.stall = (s) => { s.off = R.now() + 60000; if (R.cur === s) R.back(); };   // (no sound for too long: ours for now, the stream again in ~60 s)
  function voice(C) { if (!R.voice) { R.voice = C.createGain(); R.voice.gain.value = 1; R.voice.connect(R.bus); } return R.voice; }
  function fire(C, out, e, t, d, i) {   // one event of a step at time t (d: the step's length)
    if (e[0] === 'k') { const o = C.createOscillator(), a = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      a.gain.setValueAtTime(e[1] * 0.5, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(a); a.connect(out); o.start(t); o.stop(t + 0.22); R.nodes++; return; }
    if (e[0] === 'z') { const b = typeof SND === 'object' && SND.noise; if (!b) return; const s = C.createBufferSource(), f = C.createBiquadFilter(), a = C.createGain(), t0 = t + e[5] * d;
      s.buffer = b; f.type = 'bandpass'; f.frequency.value = e[3]; f.Q.value = e[4]; a.gain.setValueAtTime(e[1], t0); a.gain.exponentialRampToValueAtTime(0.0008, t0 + e[2]);
      s.connect(f); f.connect(a); a.connect(out); s.start(t0, (i * 0.137) % 0.8); s.stop(t0 + e[2] + 0.01); R.nodes++; return; }
    const o = C.createOscillator(), a = C.createGain(), len = e[4] * d, t0 = t + e[7] * d; o.type = e[2]; o.frequency.setValueAtTime(e[1], t0);
    if (e[5] !== 1) o.frequency.exponentialRampToValueAtTime(e[1] * e[5], t0 + len); if (e[6] && o.detune) o.detune.value = e[6];
    a.gain.setValueAtTime(0.0001, t0); a.gain.exponentialRampToValueAtTime(e[3], t0 + Math.min(0.01, len / 4)); a.gain.exponentialRampToValueAtTime(0.0008, t0 + len);
    o.connect(a); a.connect(out); o.start(t0); o.stop(t0 + len + 0.02); R.nodes++; }
  R.pump = (C, ahead = 0.2) => {   // the scheduler: the station's steps up to `ahead` seconds from now, the loop seamless (step N follows N − 1)
    const s = R.cur; if (!s || s.live || !R.bus) return 0; const P = R.pattern(s), d = 60 / s.bpm / 4, out = voice(C); let n = 0;
    if (stepT(s, R.i) < C.currentTime) R.i = Math.floor((C.currentTime - R.epoch) / d) + 1;   // (after a stall — a hidden tab — no burst of old notes)
    while (stepT(s, R.i) < C.currentTime + ahead) { const t = stepT(s, R.i); for (const e of P[R.i % P.length]) fire(C, out, e, t, d, R.i); R.i++; n++; }
    return n; };
  R.frame = (W, P) => {   // every frame of the game (ui.js): which station (in a car — yours, at the start of the game, not paused, the radio on), then the scheduler, the volume
    R.who = P || null;   // zmpgracz (D973): whose radio it is — the network page's own player (town_demo.mjs), solo the first; its name and news shown only in his picture
    try { const title = typeof TITLE === 'object' && TITLE && TITLE.shown, stop = (typeof paused !== 'undefined' && paused) || title;
      const car = R.on && !title && P && !P.foot && !P.dead && P.car && P.car.state !== 'wreck' ? P.car : null;   // (the start screen: the game has not begun)
      if (car !== R.car) { R.car = car; if (car && R.live) R.fetchLive();
        if (car && !R.pick.has(car)) R.pick.set(car, R.stationOf(car)); const k = car ? R.pick.get(car) : -1;
        R.tune(k >= 0 ? R.list()[k] || STATIONS[R.stationOf(car)] : null, !car); }
      R.duck = R.duckOf(W, P); const C = ctxOf(), on = sndOn() && !stop, vol = on ? R.duck * R.newsDuck : 0;   // (Z237: the music dips under the news, radio_news.js)
      if (C) { if (R.cur && !R.cur.live && on) { wire(C); R.pump(C); } const gv = R.cur && !R.cur.live ? Math.round(vol * 50) / 50 : 0;   // (paused, sound off: no notes)
        if (R.bus && gv !== R.gv) { R.gv = gv; R.bus.gain.setTargetAtTime(gv, C.currentTime, 0.15); }   // (only when it changes)
        R.stale = R.stale.filter(([v, t]) => { if (t > C.currentTime) return true; try { v.disconnect(); } catch (e) { } return false; }); }
      if (R.audio && R.cur && R.cur.live) { R.audio.volume = Math.max(0, Math.min(1, 0.4 * vol));   // (paused or sound off: the stream waits, no download)
        if (!on && !R.audio.paused) R.audio.pause(); else if (on && R.audio.paused && R.audio.src && !R.blocked) start(R.audio, R.cur, R.req);
        const t = R.now();   // (Z234: no sound 8 s after the start, or stalled 6 s while playing: ours, the stream rests)
        if (on && !R.blocked && (R.ok ? R.stallT != null && t - R.stallT > 6000 : t - R.playT > 8000)) R.stall(R.cur); } }
    catch (e) { if (!R.err) { R.err = e; if (typeof console === 'object') console.error('radio:', e); } } };   // (the radio never stops the game)
  return R; })();
function drawRadio(c) {   // view_hud.js: the station's name for 2 s after a switch or getting in, bottom centre (only your own radio)
  const age = RADIO.now() - RADIO.sayT; if (!(age >= 0 && age < 2200) || !RADIO.say || typeof W !== 'object' || !W || VP() !== (RADIO.who || W.players[0])) return;   // (D973: whose radio)
  if (typeof dolBox === 'function' && dolBox(c, 'radio')) {   // zui4 (D1050, U-06/U-07): in the bar's radio compartment — unless the bulletin has it (radio_news.js)
    if (!(typeof NEWS === 'object' && NEWS && NEWS.cur)) dolText(c, 'radio', '♪ ' + RADIO.say, { col: '#ffd896', a: Math.min(1, (2200 - age) / 300) }); return; }
  const { Wd, Hd } = c, txt = '♪ ' + RADIO.say, h = Wd / 30; g.save(); g.globalAlpha = Math.min(1, (2200 - age) / 300);
  g.font = `700 ${Math.max(13, Wd / 48)}px "Space Grotesk", Inter, sans-serif`; const tw = g.measureText(txt).width, y = Hd - 12 - h - (W.game ? h + 8 : 0);
  g.fillStyle = 'rgba(14,10,8,0.72)'; g.fillRect(Wd / 2 - tw / 2 - 10, y, tw + 20, h); g.fillStyle = '#ffd896'; g.textAlign = 'center';
  g.fillText(txt, Wd / 2, y + h * 0.7); g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_1900_radio(c) { drawRadio(c); }   // Z165: the station's name for a moment
