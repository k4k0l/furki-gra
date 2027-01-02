// @furki rank=1916 view
// furki — Z461 (zmgmoc round 2, D964): what the uncle's new hands look like on ONE player's screen (mg_czar.js czarOf — the host's live state, a
// guest's from NETF 'mz'): 'trip' — the colours turning round (a 'hue' blend), the picture cut in strips that wave sideways, a pulsing
// colour glow; 'pijany' — the picture blurred (a quarter-size copy drawn back) and tilting slowly, a second copy drifting beside it, the edges dark. Both
// fade in and out over 2 s. Drawn over the lit picture, under the HUD (the uncle's window, the chat, the map stay readable); in a split screen
// each half its own viewer. A line over the stamina bar says what is on and for how long („TRIP 0:25”, „PIJANY 0:40 · auto 350 ms za tobą”,
// „WSZYSCY NA CIEBIE 0:30”, „WSZYSCY PRZED TOBĄ UCIEKAJĄ 0:30”). Nothing here is read by the simulation.
const CZARV = { tmp: null, sm: null, fade: 46, on: true, q: 4 };   // (q: the drunk copy's shrink — its blur for free, no canvas filter)
const czarCv = (k, w, h) => { const c = CZARV[k] || (CZARV[k] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); return [c, x]; };
function czarFxDraw(R, F) {   // the effect over this viewer's picture (its part of the canvas, whatever the transform) — plain copies and blends only:
  // a canvas filter (blur, hue-rotate) on the whole picture cost a software-drawn page seconds a frame (Nucbox probe 27.12: the guest's page stalled)
  const now = typeof W === 'object' && W ? W.cycle : 0, amp = Math.max(0, Math.min(1, (F.end - now) / CZARV.fade)); if (amp <= 0 || typeof document === 'undefined') return;
  const T = g.getTransform(), sx = Math.round(T.e), sy = Math.round(T.f), sw = Math.round(R.Wd * T.a), sh = Math.round(R.Hd * T.d); if (!(sw > 1 && sh > 1)) return;
  const k = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, Wd = R.Wd, Hd = R.Hd; g.save();
  if (F.e === 'trip') {
    const [tmp, t] = czarCv('tmp', sw, sh); t.drawImage(g.canvas, sx, sy, sw, sh, 0, 0, sw, sh); const N = 30, h = Hd / N, A = Wd * 0.022 * amp;
    for (let i = 0; i < N; i++) { const dx = Math.sin(k * 2.7 + i * 0.42) * A + Math.sin(k * 1.1 + i * 0.13) * A * 0.5;
      g.drawImage(tmp, 0, i * sh / N, sw, sh / N + 1, dx, i * h, Wd, h + 1); }
    g.globalCompositeOperation = 'hue'; g.globalAlpha = 0.6 * amp; g.fillStyle = `hsl(${Math.round(k * 80) % 360},95%,55%)`; g.fillRect(0, 0, Wd, Hd);
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.35 * amp;
    const gr = g.createRadialGradient(Wd / 2, Hd / 2, Hd * 0.1, Wd / 2, Hd / 2, Math.max(Wd, Hd) * 0.7);
    gr.addColorStop(0, `hsl(${Math.round(k * 120) % 360},90%,60%)`); gr.addColorStop(0.5, `hsl(${Math.round(k * 120 + 140) % 360},90%,50%)`);
    gr.addColorStop(1, `hsl(${Math.round(k * 120 + 260) % 360},90%,40%)`); g.fillStyle = gr; g.fillRect(0, 0, Wd, Hd); }
  else {
    const q = CZARV.q, w4 = Math.max(2, Math.round(sw / q)), h4 = Math.max(2, Math.round(sh / q)), [sm, t] = czarCv('sm', w4, h4); t.drawImage(g.canvas, sx, sy, sw, sh, 0, 0, w4, h4);
    const a = Math.sin(k * 1.2) * 0.025 * amp, ox = (0.012 + 0.009 * Math.sin(k * 0.8)) * Wd * amp, oy = Math.sin(k * 1.7) * 0.006 * Hd * amp; g.imageSmoothingEnabled = true;
    g.translate(Wd / 2, Hd / 2); g.rotate(a); g.translate(-Wd / 2, -Hd / 2); g.globalAlpha = 0.55 + 0.45 * (1 - amp); g.drawImage(sm, 0, 0, w4, h4, 0, 0, Wd, Hd);
    g.globalAlpha = 0.45 * amp; g.drawImage(sm, 0, 0, w4, h4, ox, oy, Wd, Hd); g.setTransform(T); g.globalAlpha = 0.55 * amp;
    const v = g.createRadialGradient(Wd / 2, Hd / 2, Math.min(Wd, Hd) * 0.3, Wd / 2, Hd / 2, Math.max(Wd, Hd) * 0.72);
    v.addColorStop(0, 'rgba(20,10,0,0)'); v.addColorStop(1, 'rgba(20,10,0,0.85)'); g.fillStyle = v; g.fillRect(0, 0, Wd, Hd); }
  g.restore(); }
function czarLines() {   // [[colour, text]] of this viewer's lines (none: [])
  const Q = typeof VP === 'function' ? VP() : null, F = Q && typeof czarOf === 'function' ? czarOf(W, Q.id) : null; if (!F || Q.dead) return [];
  const mm = (n) => { const s = Math.max(0, Math.ceil(n / 23)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, out = [];
  if (F.e === 'trip' && F.end > W.cycle) out.push(['#e59cff', `TRIP ${mm(F.end - W.cycle)}`]);
  if (F.e === 'pijany' && F.end > W.cycle) out.push(['#ffd27a', `PIJANY ${mm(F.end - W.cycle)}${F.ms ? ` · auto ${F.ms} ms za tobą` : ''}`]);
  if (F.nk && F.nend > W.cycle) out.push(F.nk === 'wrog' ? ['#ff8a7a', `WSZYSCY NA CIEBIE ${mm(F.nend - W.cycle)}`] : ['#9fd3ff', `WSZYSCY PRZED TOBĄ UCIEKAJĄ ${mm(F.nend - W.cycle)}`]);
  return out; }
const czarY00 = (c) => c.Hd - 20 - c.Wd / 15 - 26 - (typeof dolUp === 'function' ? dolUp(c.Wd, c.Hd) : 0)
  - ((typeof VP === 'function' && VP() || {}).form ? 24 : 0) - 24;   // (the lowest line's baseline)
function czarY0(c) {   // v275f (D1927): over the order's bar when that stands there (the probe: „WSZYSCY NA CIEBIE 0:11” under „SMS od wujka: paczka…”)
  const y = czarY00(c), fs = Math.max(11, Math.round(c.Wd / 70)), b = typeof ukladBox === 'function' ? ukladBox('zlecenie') : null;
  return b && y + 6 > b.y && y - fs - 1 < b.y + b.h ? b.y - 8 : y; }
function czarBox(c) {   // view_msgs.js hintY (zmgmoc round 3): the message strip goes over these lines — „PIJANY 0:25” sat under „Policja przestała…”
  const n = czarLines().length; if (!n) return null; const fs = Math.max(11, Math.round(c.Wd / 70)), y = czarY0(c) - (n - 1) * (fs + 10) - fs - 1;
  return { x: 10, y: y - 4, w: c.Wd / 3, h: czarY0(c) + 6 - y + 4 }; }
function czarHud(c) {   // the line over the stamina bar: what the uncle did to this viewer, and for how long
  const out = czarLines(); if (!out.length) return; const fs = Math.max(11, Math.round(c.Wd / 70)); g.font = `800 ${fs}px Inter, sans-serif`;
  let y = czarY0(c);
  for (const [col, txt] of out) { const w = g.measureText(txt).width; g.fillStyle = 'rgba(14,10,8,0.62)'; g.fillRect(10, y - fs - 1, w + 10, fs + 7);
    g.fillStyle = col; g.fillText(txt, 14, y); y -= fs + 10; } }
// A1-lite (v238): this module's layers
function layer_8980_czarFx(R) { const Q = CZARV.on && typeof VP === 'function' ? VP() : null, F = Q && typeof czarOf === 'function' ? czarOf(W, Q.id) : null;
  if (F && F.e && F.end > W.cycle && !Q.dead) czarFxDraw(R, F); }   // Z461: the trip, the drink — over the lit picture, under the HUD
function hud_1655_czar(c) { czarHud(c); }   // Z461: what the uncle did to you, how long
