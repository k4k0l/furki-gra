// @furki rank=1920 view
// ---- sound: procedural WebAudio (engine = filtered sawtooth tuned by speed; impacts = filtered noise bursts; tyre squeal = band-passed noise)
// Z353 (D510): with a person's automatic (automat.js V.at) the engine's pitch follows its rpm — rising in a gear, dropping at each up-shift,
// jumping at a kickdown; idle ~34 Hz as before, the red line ~190 Hz (v247's top: 34 + 0.62 · 230 ≈ 176); without it (on foot, GAZ=0) by speed
function sndPitch(v, thr, at, T) { if (!at || !at.rpm || typeof gearsOf !== 'function' || !T) return 34 + v * 230 + (thr ? 14 : 0);
  const G = gearsOf(T); return 34 + 156 * Math.max(0, Math.min(1, (at.rpm - G.idle) / (G.red - G.idle))) + (thr ? 6 : 0); }
// zobserw (Z336, D1442, OWN; docs/obserwacja-2912.md): a sound with its place (x, y) is heard by its distance from the listener — full loudness within
// SNDFAR[kind][0] b, fading to nothing at [1]. Till v271 ui.js played every sound of the world at one loudness: the ferry's horn (every ≈ 19 s) and the
// drawbridge's bell rang at full volume in every district of the board, a car honking 60 b away as loud as one beside you. No place (your own horn,
// your scooter's bell, a pickup): full loudness, as before.
const SNDFAR = { horn: [10, 26], bell: [8, 30], ship: [24, 80] };
function sndFar(e, me) { const R = SNDFAR[e && e.ship ? 'ship' : e && e.type]; if (!R || e.x == null || !me) return 1;
  const d = Math.hypot(e.x - me.x, e.y - me.y); return d <= R[0] ? 1 : d >= R[1] ? 0 : 1 - (d - R[0]) / (R[1] - R[0]); }
const sndMe = () => (typeof W === 'object' && W && typeof VP === 'function' && typeof posOf === 'function' ? posOf(W, VP()) : null);   // (the listener)
const SND = { ctx: null, gearAt: null, T: null,
  gear(at, T) { this.gearAt = at || null; this.T = T || null; },   // Z353 (D510): the automatic driving the engine's tone (before update; null: by speed)
  // (zkron, D687: its own field — till v259 it overwrote SND.at, the stimulus bus's method below, and the next blast threw in every frame)
  init() { if (this.ctx || !document.getElementById('opt-snd').checked) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const C = new AC(); this.ctx = C; const master = C.createGain(); master.gain.value = 0.7; master.connect(C.destination); this.out = master;
    const o = C.createOscillator(), o2 = C.createOscillator(); o.type = 'sawtooth'; o2.type = 'square'; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300;
    const gn = C.createGain(); gn.gain.value = 0; o.connect(f); o2.connect(f); f.connect(gn).connect(master); o.start(); o2.start(); this.eng = { o, o2, f, gn };
    const b = C.createBuffer(1, C.sampleRate, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
    const s = C.createBufferSource(); s.buffer = b; s.loop = true; const sf = C.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = 2400; sf.Q.value = 6;
    const sg = C.createGain(); sg.gain.value = 0; s.connect(sf).connect(sg).connect(master); s.start(); this.sq = sg; },
  update(v, thr, slip, driving, dmg = 0) { const at = this.gearAt, T = this.T; if (!this.ctx) return; const t = this.ctx.currentTime, on = document.getElementById('opt-snd').checked;
    // Z129 (Michał 2.12: „im bardziej uszkodzone auto tym bardziej terkoczący dźwięk psującego się silnika”): misfires — the engine drops out for a
    // moment and pops, more often and louder the more the car is wrecked; the pitch stumbles
    const rattle = on && driving && dmg > 0.25 && Math.random() < (dmg - 0.25) * (thr ? 0.5 : 0.25);
    if (rattle) { this.burst(0.1 + 0.25 * dmg, 0.035 + 0.03 * Math.random(), 110 + Math.random() * 260, 1.4); this.eng.gn.gain.setValueAtTime(0.004, t); }
    const f0 = sndPitch(v, thr, at, T) * (1 - (dmg > 0.25 ? 0.18 * dmg * Math.random() : 0));   // Z353 (D510): the automatic's rpm, its shifts
    this.eng.o.frequency.setTargetAtTime(f0, t, 0.06); this.eng.o2.frequency.setTargetAtTime(f0 * 0.5, t, 0.06);
    this.eng.f.frequency.setTargetAtTime(220 + (at && T ? (f0 - 34) * 6.5 : v * 1500) + (thr ? 300 : 0), t, 0.06);
    this.eng.gn.gain.setTargetAtTime(on && driving ? 0.045 + (thr ? 0.035 : 0) : 0, t, rattle ? 0.03 : 0.1);
    this.sq.gain.setTargetAtTime(on && driving && v > 0.08 ? Math.min(0.12, Math.max(0, (Math.abs(slip) - 8) / 120)) : 0, t, 0.05); },
  burst(gain, dur, freq, q, at) { const C = this.ctx; if (!C || !document.getElementById('opt-snd').checked) return; const s = C.createBufferSource(); s.buffer = this.noise;
    const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const gn = C.createGain(), t = C.currentTime;
    gn.gain.setValueAtTime(gain * (at ? at.g : 1), t); gn.gain.exponentialRampToValueAtTime(0.0008, t + dur); const o = at && C.createStereoPanner ? C.createStereoPanner() : null;
    if (o) { o.pan.value = at.pan; o.connect(this.out); } s.connect(f).connect(gn).connect(o || this.out); s.start(t, Math.random() * 0.5); s.stop(t + dur); },
  at(k) {   // AI-F2b (D99): where this step's sound of kind k came from — the stimulus bus: stereo by its side, quieter with distance
    if (typeof stimLive !== 'function') return null; const me = posOf(W, VP()); let b = null, bd = Infinity;
    for (const q of stimLive(W)) { if (q.k !== k || q.c < W.cycle - 1) continue; const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < bd) { bd = d; b = q; } }
    return b ? { pan: Math.max(-1, Math.min(1, (b.x - me.x) / 8)), g: Math.max(0.25, Math.min(1, 1.2 - bd / 12)) } : null; },
  play(e) { const g = sndFar(e, sndMe()); if (g <= 0) return;   // (zobserw, D1442: too far to hear — horns and bells; the rest as before)
    if (e.type === 'wall' || e.type === 'veh') this.burst(Math.min(0.7, 0.12 + e.u * 2.2), 0.18 + e.u * 0.8, e.type === 'veh' ? 650 : 380, 0.8);
    else if (e.type === 'kill') this.burst(0.5, 0.35, 900, 0.6);
    else if (e.type === 'zap') { this.burst(0.45, 0.6, 3200, 0.3); this.burst(0.3, 0.6, 120, 4); }   // Z211: the third rail's buzz and crackle
    else if (e.type === 'glass') { this.burst(0.35, 0.3, 4200, 0.4); setTimeout(() => this.burst(0.15, 0.4, 6000, 0.5), 60); }   // K7: breaking glass
    else if (e.type === 'shot') { const A = this.at('shot'); if (e.w === 'rocket') this.burst(0.35, 0.5, 400, 0.6, A); else if (e.w === 'flame') this.burst(0.12, 0.12, 1200, 0.5, A);
      else this.burst(e.w === 'mg' ? 0.25 : 0.4, 0.09, 2600, 0.9, A); }   // AI-F2b: from where it was fired
    else if (e.type === 'pickup') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const o = C.createOscillator(), gn = C.createGain(), t = C.currentTime; o.type = 'square'; o.frequency.setValueAtTime(520, t); o.frequency.setValueAtTime(780, t + 0.07); gn.gain.setValueAtTime(0.08, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(gn).connect(this.out); o.start(t); o.stop(t + 0.2); } }
    else if (e.type === 'mewa') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const t = C.currentTime;   // v281l (Z514, D2619): a gull's cry — three falling squawks (mewy.js)
      for (let k = 0; k < 3; k++) { const o = C.createOscillator(), gn = C.createGain(), t0 = t + k * 0.16; o.type = 'square'; o.frequency.setValueAtTime(1500 - k * 120, t0);
        o.frequency.exponentialRampToValueAtTime(900, t0 + 0.13); gn.gain.setValueAtTime(0.025, t0); gn.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14); o.connect(gn).connect(this.out); o.start(t0); o.stop(t0 + 0.15); } } }
    else if (e.type === 'scream') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const o = C.createOscillator(), gn = C.createGain(), t = C.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(700 + Math.random() * 300, t); o.frequency.exponentialRampToValueAtTime(380, t + 0.5); gn.gain.setValueAtTime(0.05, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.55); o.connect(gn).connect(this.out); o.start(t); o.stop(t + 0.6); } }
    else if (e.type === 'siren') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const o = C.createOscillator(), gn = C.createGain(), t = C.currentTime;   // two-tone siren
      o.type = 'square'; o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(880, t + 0.3); gn.gain.setValueAtTime(0.035, t); gn.gain.setValueAtTime(0.0001, t + 0.6); o.connect(gn).connect(this.out); o.start(t); o.stop(t + 0.62); } }
    else if (e.type === 'alarm') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const o = C.createOscillator(), gn = C.createGain(), t = C.currentTime, v = 0.05 * Math.max(0.15, 1 - e.d / 10);   // K23: whoop
      o.type = 'square'; o.frequency.setValueAtTime(820, t); o.frequency.linearRampToValueAtTime(1350, t + 0.22); o.frequency.setValueAtTime(820, t + 0.25); o.frequency.linearRampToValueAtTime(1350, t + 0.47);
      gn.gain.setValueAtTime(v, t); gn.gain.setValueAtTime(0.0001, t + 0.5); o.connect(gn).connect(this.out); o.start(t); o.stop(t + 0.5); } }
    else if (e.type === 'horn') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const t = C.currentTime, gn = C.createGain();
      gn.gain.setValueAtTime(0.05 * g, t); gn.gain.setValueAtTime(0.0001, t + 0.42);   // K8: two-note horn
      for (const fq of [370, 466]) { const o = C.createOscillator(); o.type = 'square'; o.frequency.value = fq; o.connect(gn); o.start(t); o.stop(t + 0.43); } gn.connect(this.out); } }
    else if (e.type === 'whine') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const o = C.createOscillator(), a = C.createGain(), t = C.currentTime;   // Z115
      o.type = 'triangle'; o.frequency.setValueAtTime(1150, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.5); a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(Math.max(0.0001, 0.08 * (e.vol ?? 1)), t + 0.06);   // lanrc: vol 0 (the guest's 0.01 rounding) threw
      a.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); o.connect(a).connect(this.out); o.start(t); o.stop(t + 0.6); } }
    else if (e.type === 'bark') { const v = e.vol ?? 1; this.burst(0.3 * v, 0.08, 780, 2.5); setTimeout(() => this.burst(0.25 * v, 0.07, 700, 2.5), 120); }   // K15: woof woof (quieter far away)
    else if (e.type === 'busk' || e.type === 'coin' || e.type === 'ding') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const t = C.currentTime, pn = C.createStereoPanner ? C.createStereoPanner() : null; if (pn) { pn.pan.value = e.pan || 0; pn.connect(this.out); }   // K16: the busker (quieter far away, panned to his side), a coin
      const notes = e.type === 'ding' ? [2349, 2349] : e.type === 'coin' ? [1568, 2093] : [196, 233, 262, 294, 349, 392].sort(() => Math.random() - 0.5).slice(0, 3); notes.forEach((f, k) => { const o = C.createOscillator(), gn = C.createGain(), dt = e.type === 'coin' ? 0.05 : 0.22;
        o.type = e.type === 'coin' ? 'sine' : 'triangle'; o.frequency.value = f; gn.gain.setValueAtTime(0.06 * (e.vol ?? 1), t + k * dt); gn.gain.exponentialRampToValueAtTime(0.0004, t + k * dt + (e.type === 'coin' ? 0.12 : 0.5)); o.connect(gn).connect(pn || this.out); o.start(t + k * dt); o.stop(t + k * dt + 0.55); }); } }
    else if (e.type === 'tune') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const t = C.currentTime; [523, 659, 784, 1047, 784, 659].forEach((f, k) => { const o = C.createOscillator(), gn = C.createGain(); o.type = 'triangle'; o.frequency.value = f; gn.gain.setValueAtTime(0.045, t + k * 0.16); gn.gain.exponentialRampToValueAtTime(0.0005, t + k * 0.16 + 0.15); o.connect(gn).connect(this.out); o.start(t + k * 0.16); o.stop(t + k * 0.16 + 0.16); }); } }   // K18: the ice-cream tune
    else if (e.type === 'phone') { const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const t = C.currentTime, o = C.createOscillator(), gn = C.createGain(), pn = C.createStereoPanner ? C.createStereoPanner() : null; if (pn) { pn.pan.value = e.pan || 0; pn.connect(this.out); }   // K3: an old phone's trill, quieter far away
      o.type = 'square'; for (let k = 0; k < 24; k++) o.frequency.setValueAtTime(k % 2 ? 470 : 410, t + k * 0.04); gn.gain.setValueAtTime(0.03 * (e.vol ?? 1), t); gn.gain.setValueAtTime(0.03 * (e.vol ?? 1), t + 0.9); gn.gain.exponentialRampToValueAtTime(0.0004, t + 1.0); o.connect(gn).connect(pn || this.out); o.start(t); o.stop(t + 1.0); } }
    else if (e.type === 'bell') { const C = this.ctx;
      if (C && document.getElementById('opt-snd').checked) { const o = C.createOscillator(), gn = C.createGain(), t = C.currentTime; o.type = 'triangle';
      o.frequency.value = 1180; gn.gain.setValueAtTime(0.06 * g, t); gn.gain.exponentialRampToValueAtTime(0.0005, t + 0.5); o.connect(gn).connect(this.out); o.start(t);
      o.stop(t + 0.5); } }   // M3: drawbridge bells
    else if (typeof ZOOSND === 'object' && ZOOSND.includes(e.type)) zooPlay(this, e);   // Z299: the farm animals' voices (view_animals.js)
    else if (typeof BRONSND === 'object' && BRONSND[e.type]) BRONSND[e.type](this, e);   // M2 (D564): the chainsaw, the ray gun (view_bron.js)
    else if (e.type === 'brass' && typeof brassPlay === 'function') brassPlay(this, e);   // Z236 C2: the band's march, the festival's polka (view_events.js)
    else if (e.type === 'hiss') this.burst(0.06 * (e.vol ?? 1), 0.6, 5200, 0.7);   // K22: the water jet
    else if (e.type === 'splash') { this.burst(0.5, 0.7, 520, 0.5); this.burst(0.25, 1.2, 1400, 0.4); }
    else if (e.type === 'scrape') this.burst(0.09, 0.12, 3200, 2.5);
    else if (e.type === 'felga' && typeof oponyScrape === 'function') oponyScrape(this, e);   // v273b (D1632): a rim on the move (view_opony.js)
    else if (e.type === 'hop') this.burst(0.07, 0.14, 1700, 1.4);   // Z91: a jump
    else if (e.type === 'crush') { this.burst(0.32, 0.22, 170, 1.1); this.burst(0.16, 0.34, 900 + 400 * (e.u || 0), 5);   // Z84: a crunch — a thud, grinding, a falling squeal of sheet metal
      const C = this.ctx; if (C && document.getElementById('opt-snd').checked) { const o = C.createOscillator(), gn = C.createGain(), t = C.currentTime; o.type = 'sawtooth';
        o.frequency.setValueAtTime(1400 - 500 * (e.u || 0), t); o.frequency.exponentialRampToValueAtTime(380, t + 0.3); gn.gain.setValueAtTime(0.025, t); gn.gain.exponentialRampToValueAtTime(0.0005,
          t + 0.32);
        o.connect(gn).connect(this.out); o.start(t); o.stop(t + 0.33); } }
    else if (e.type === 'boom') { const A = this.at('boom'); this.burst(0.9, 1.6, 90, 0.5, A); this.burst(0.6, 0.5, 700, 0.4, A); }
    else if (e.type === 'carry' || e.type === 'knock') this.burst(0.3, 0.14, 220, 1.4); },
};
let shownEv = -1;
