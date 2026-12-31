// @furki rank=1615 view
// furki — Z477 (zopony, D1245, OWN; view only — reads W, never writes it): what the tyres look like and what the player is told.
// A flat tyre squashed — wider and lower, its black bulging out of the side; a rim — a grey steel disc with the rubber's shreds round it; rubber
// bits thrown on the road when a flat shreds to its rim and now and then while it is driven on (view_debris.js debAdd: 'rubber'); sparks off a
// rim on the move — bright orange streaks drawn after the light, so they show at night; the spike strip a roadblock lays (a dark band with steel
// teeth and a yellow-black end); a traffic driver at his flat — his kick and his line in a bubble; a police car's radio line. Your HUD: a tiny
// car outline next to the speedometer with the bad wheel red (a rim: dark red with a spark) — ONLY while a tyre of your car is bad.
const OPONYV = { rubber: 5, sparkN: 3, sparkT: 9, max: 160, sp: [], prev: new WeakMap(), cyc: -1, bit: 15, scrapeT: 9, hear: [5, 16], last: new WeakMap() };
// v273b (D1632, OWN): a rim on the move scrapes — steel on the road, the sparks' sound (oponyScrapePick: the nearest such car a step, each car
// every scrapeT steps, heard full within hear[0] b, fading to nothing at hear[1]); the view's own, so the host and every guest alike, no frame byte
function oponyLook(V) { const o = typeof carLook === 'function' ? carLook(V) : null, G = o && o.g; return G && G.tyre ? G.tyre : [-0.31 * V.t.L, 0.31 * V.t.L]; }
function oponyLocal(V, i) { const ys = oponyLook(V), y = i < 2 ? ys[0] : ys[1], x = V.t.moto ? 0 : (i % 2 ? 1 : -1) * V.t.W / 2; return [x, y]; }   // (the car's frame:
// x across to the right, y along, the nose at −y — view_actors.js)
function oponyCarDraw(R, o) {   // one car with a bad tyre, in its own frame
  const V = o.V, T = V.opony, [X, Y, sc] = typeof pogCarPose === 'function' ? pogCarPose(R, o) : [R.X(o.x), R.Y(o.y), R.sc]; g.save(); g.translate(X, Y); g.rotate(o.hd * D2R);
  for (const i of V.t.moto ? [0, 2] : [0, 1, 2, 3]) { const k = T.k[i]; if (!k) continue; const [x, y] = oponyLocal(V, i), s = x < 0 ? -1 : 1, w = 0.1 * sc, h = 0.16 * sc;
    if (k === 1) { g.fillStyle = '#0f0c0a'; g.beginPath(); g.ellipse((x + s * 0.03) * sc, y * sc, w * 0.85, h * 0.62, 0, 0, Math.PI * 2); g.fill();   // (squashed: wide and low)
      g.fillStyle = '#2b2622'; g.fillRect((x + s * 0.05) * sc - w * 0.3, y * sc - h * 0.42, w * 0.6, h * 0.84); }
    else { g.fillStyle = '#9aa0a6'; g.beginPath(); g.ellipse((x + s * 0.02) * sc, y * sc, w * 0.5, h * 0.5, 0, 0, Math.PI * 2); g.fill();   // the bare rim, its bolts
      g.fillStyle = '#5d6268'; g.beginPath(); g.arc((x + s * 0.02) * sc, y * sc, w * 0.18, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#1a1512'; g.lineWidth = Math.max(1, 0.012 * sc);
      g.beginPath(); for (let q = 0; q < 4; q++) { const a = q * 1.7 + i; g.moveTo((x + s * 0.02) * sc + Math.cos(a) * w * 0.5, y * sc + Math.sin(a) * h * 0.5);
        g.lineTo((x + s * 0.02) * sc + Math.cos(a) * w * 0.8, y * sc + Math.sin(a + 0.3) * h * 0.75); } g.stroke(); } }   // (the shreds)
  g.restore(); }
function oponyBits(V, o, cyc) {   // the rubber thrown: a flat shredding to its rim (a burst), a flat driven on (one now and then)
  if (typeof debAdd !== 'function' || typeof DEBRIS !== 'object' || !DEBRIS.on || typeof DEBCOL !== 'object') return; const T = V.opony, was = OPONYV.prev.get(V) || [0, 0, 0, 0];
  const a = V.st.heading * D2R, put = (i, n) => { const [lx, ly] = oponyLocal(V, i), wx = V.st.x + Math.cos(a) * lx - Math.sin(a) * ly, wy = V.st.y - Math.sin(a) * lx - Math.cos(a) * ly;
    debSeed(wx, wy, cyc, 31 + i); for (let q = 0; q < n && DEBRIS.spent < DEBRIS.burst; q++) { const an = debR() * 2 * Math.PI, v = 0.01 + 0.03 * debR();
      debAdd('rubber', DEBCOL.rubber, DEBCOL.rubberRim, wx, wy, 0, Math.cos(an) * v - Math.sin(a) * V.st.v * 0.3, Math.sin(an) * v - Math.cos(a) * V.st.v * 0.3,
        0.03 + 0.03 * debR(), (debR() - 0.5) * 0.9, cyc, null); } };
  for (const i of [0, 1, 2, 3]) { if (T.k[i] === 2 && was[i] === 1) put(i, OPONYV.rubber); else if (T.k[i] === 1 && Math.abs(V.st.v) > 0.06 && (cyc + i * 4) % OPONYV.bit === 0) put(i, 1); }
  OPONYV.prev.set(V, T.k.slice()); }
function oponySparks(V, cyc) {   // a rim on the move: sparks off the steel (the view's own, a fixed pool)
  const T = V.opony, v = Math.abs(V.st.v); if (v < 0.04) return; const a = V.st.heading * D2R, L = OPONYV.sp;
  for (const i of [0, 1, 2, 3]) { if (T.k[i] !== 2) continue; const [lx, ly] = oponyLocal(V, i), wx = V.st.x + Math.cos(a) * lx - Math.sin(a) * ly, wy = V.st.y - Math.sin(a) * lx - Math.cos(a) * ly;
    for (let q = 0; q < OPONYV.sparkN; q++) { const u = u01(h32(cyc, i, q, (V.uid | 0) + 17)), w = u01(h32(cyc, i, q, 5));
      L.push({ x: wx, y: wy, vx: -Math.sin(a) * v * (0.5 + u) + (w - 0.5) * 0.05, vy: -Math.cos(a) * v * (0.5 + u) + (u - 0.5) * 0.05, t: 0 }); } }
  while (L.length > OPONYV.max) L.shift(); }
function oponyScrapePick(L, cyc, me) {   // the scrape of this step: { type 'felga', vol, pan, u } of the loudest rim on the move (null: none), its car's time kept
  let best = null; const [a, b] = OPONYV.hear;
  for (const o of L) { const V = o.V; if (o.hid || !V || !V.opony || !V.opony.k.includes(2) || Math.abs(V.st.v) < 0.04) continue;
    const t = OPONYV.last.get(V); if (t != null && cyc >= t && cyc - t < OPONYV.scrapeT) continue;
    const d = me ? Math.hypot(V.st.x - me.x, V.st.y - me.y) : 0; if (d >= b) continue; const vol = d <= a ? 1 : 1 - (d - a) / (b - a);
    if (!best || vol > best.vol) best = { V, vol, pan: me ? Math.max(-1, Math.min(1, (V.st.x - me.x) / 8)) : 0 }; }
  if (!best) return null; OPONYV.last.set(best.V, cyc);
  return { type: 'felga', vol: Math.round(best.vol * 100) / 100, pan: Math.round(best.pan * 100) / 100, u: Math.min(1, Math.round(Math.abs(best.V.st.v) / 0.4 * 100) / 100) }; }
function oponyScrape(S, e) {   // sound.js SND.play 'felga': the grinding hiss (two band-passed noise bursts) and a short falling squeal of steel
  const C = S.ctx; if (!C || !document.getElementById('opt-snd').checked) return; const v = Math.max(0.05, e.vol ?? 1), at = { g: 1, pan: e.pan || 0 }, t = C.currentTime;
  S.burst(0.12 * v, 0.22, 3600, 3, at); S.burst(0.06 * v, 0.12, 6400, 5, at); const o = C.createOscillator(), gn = C.createGain(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(2000 + 700 * (e.u || 0), t); o.frequency.exponentialRampToValueAtTime(1250, t + 0.2); gn.gain.setValueAtTime(0.012 * v, t);
  gn.gain.exponentialRampToValueAtTime(0.0004, t + 0.22); o.connect(gn).connect(S.out); o.start(t); o.stop(t + 0.23); }
function drawOpony(R) {   // layer: the bad tyres over the cars; once a step the rubber bits and the sparks
  const L = R.vpose || [], cyc = W.cycle || 0, step = cyc !== OPONYV.cyc; if (step) { OPONYV.cyc = cyc; for (const s of OPONYV.sp) { s.x += s.vx; s.y += s.vy; s.vx *= 0.8; s.vy *= 0.8; s.t++; }
    OPONYV.sp = OPONYV.sp.filter((s) => s.t < OPONYV.sparkT); }
  for (const o of L) { const V = o.V; if (o.hid || !V.opony || !V.opony.k.some((k) => k > 0) || V.t.boat) continue;
    if (o.x < R.vx0 - 1 || o.x > R.vx1 + 1 || o.y < R.vy0 - 1 || o.y > R.vy1 + 1) continue;
    oponyCarDraw(R, o); if (step) { oponyBits(V, o, cyc); oponySparks(V, cyc); } }
  if (step && typeof SND === 'object' && SND && SND.ctx) { const e = oponyScrapePick(L, cyc, typeof sndMe === 'function' ? sndMe() : null); if (e) SND.play(e); } }
function drawOponySparks(R) {   // after the light: the rims' sparks bright at night
  if (!OPONYV.sp.length) return; g.save(); g.lineCap = 'round'; g.lineWidth = Math.max(1, 0.025 * R.sc);
  for (const s of OPONYV.sp) { const u = s.t / OPONYV.sparkT; g.strokeStyle = `rgba(255,${Math.round(200 - 90 * u)},70,${(1 - u).toFixed(2)})`; g.beginPath();
    g.moveTo(R.X(s.x), R.Y(s.y)); g.lineTo(R.X(s.x - s.vx * 3), R.Y(s.y - s.vy * 3)); g.stroke(); }
  g.restore(); }
function drawKolczatki(R) {   // the spike strips (the host's W.kolczatki, a guest's W.netKolczatki): a dark band, steel teeth, its yellow-black ends
  const K = W.kolczatki || W.netKolczatki; if (!K || typeof OPONY !== 'object') return; const sc = R.sc, len = OPONY.spikeLen, wd = OPONY.spikeW;
  for (const q of K) { const x0 = q.hz ? q.x - wd / 2 : q.x - len / 2, y0 = q.hz ? q.y - len / 2 : q.y - wd / 2, w = q.hz ? wd : len, h = q.hz ? len : wd;
    g.fillStyle = '#1c1916'; g.fillRect(R.X(x0), R.Y(y0 + h), w * sc, h * sc); g.fillStyle = '#c9ced4';
    const n = 14; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, cx = q.hz ? q.x : x0 + t * len, cy = q.hz ? y0 + t * len : q.y;
      g.fillRect(R.X(cx) - 0.02 * sc, R.Y(cy) - 0.02 * sc, 0.04 * sc, 0.04 * sc); }
    g.fillStyle = '#e3b13a'; for (const e of [0, 1]) { const cx = q.hz ? q.x : x0 + e * len, cy = q.hz ? y0 + e * len : q.y;
      g.fillRect(R.X(cx) - 0.05 * sc, R.Y(cy) - 0.05 * sc, 0.1 * sc, 0.1 * sc); } } }
function oponyBubble(c, x, y, txt) { const { X, Y, sc } = c, f = Math.max(10, Math.round(0.15 * sc)); g.font = `700 ${f}px Inter, sans-serif`; const w = g.measureText(txt).width + f;
  const bx = X(x), by = Y(y) - 0.55 * sc; g.fillStyle = 'rgba(245,238,225,0.93)'; g.beginPath(); g.rect(bx - w / 2, by - f, w, f * 1.5); g.moveTo(bx - 4, by + f * 0.5);
  g.lineTo(bx, by + f * 0.5 + 7); g.lineTo(bx + 4, by + f * 0.5); g.fill(); g.fillStyle = '#3a1410'; g.textAlign = 'center'; g.fillText(txt, bx, by + f * 0.15); g.textAlign = 'left'; }
function drawOponyTalk(c) {   // the kicking driver's line over him (the host: his mode; a guest: the car's flag), the police car's radio
  if (typeof OPONYX !== 'object') return; const near = () => true;   // (as drawTalk: every one, off the picture drawn off it)
  for (const p of W.peds) if (p.mode === 'opona' && p.opona && near(p.x, p.y)) oponyBubble(c, p.x, p.y, OPONYX.klnie[p.opona.line % OPONYX.klnie.length]);
  for (const V of W.veh) { const T = V.opony; if (!T || !near(V.st.x, V.st.y)) continue; const i = h32(V.uid | 0, V.nid | 0, 11);
    if (T.netF & 1 && !W.peds.some((p) => p.mode === 'opona' && p.car === V)) oponyBubble(c, V.st.x, V.st.y, OPONYX.klnie[i % OPONYX.klnie.length]);
    if ((V.cop && T.said != null && (W.cycle - T.said) < OPONY.say) || (T.netF & 2)) oponyBubble(c, V.st.x, V.st.y, OPONYX.radio[i % OPONYX.radio.length]); } }
function drawOponyHud(c) {   // your car: a tiny outline next to the speedometer, the bad wheel red — only while one is bad
  const P = typeof VP === 'function' ? VP() : W.players[0]; if (!P || P.foot || !P.car || P.dead) return; const T = P.car.opony; if (!T || !T.k.some((k) => k > 0)) return;
  const Lc = typeof dayCorner === 'function' ? dayCorner(c, typeof CLOCKUI === 'object' && CLOCKUI.on && dayMode() === 'cycle') : { x: c.Wd - 60, sy: 120, rs: 40 };
  const h = Math.max(30, Lc.rs * 1.1), w = h * 0.5, x0 = Lc.x - Lc.rs - w - 14, y0 = Lc.sy - h / 2; g.save();
  g.fillStyle = 'rgba(14,10,8,0.74)'; g.fillRect(x0 - 6, y0 - 6, w + 12, h + 12); g.strokeStyle = '#e9e1c6'; g.lineWidth = 2; g.strokeRect(x0 + w * 0.15, y0, w * 0.7, h);
  g.beginPath(); g.moveTo(x0 + w * 0.15, y0 + h * 0.3); g.lineTo(x0 + w * 0.85, y0 + h * 0.3); g.stroke();   // (the windscreen's line: the nose up)
  for (const i of P.car.t.moto ? [0, 2] : [0, 1, 2, 3]) { const k = T.k[i], x = P.car.t.moto ? x0 + w * 0.4 : i % 2 ? x0 + w * 0.82 : x0, y = i < 2 ? y0 + h * 0.12 : y0 + h * 0.66;
    g.fillStyle = k === 2 ? '#7a0e0e' : k === 1 ? '#ff3b22' : '#5d5a54'; g.fillRect(x, y, w * 0.18, h * 0.22);
    if (k === 2 && (W.cycle >> 2) % 2) { g.fillStyle = '#ffb347'; g.fillRect(x + w * 0.05, y + h * 0.2, 3, 3); } }
  g.restore(); }
function layer_1830_kolczatki(R) { if (typeof OPONY === 'object' && OPONY.on && (W.kolczatki || W.netKolczatki)) drawKolczatki(R); }   // Z477: the spike strips on the road
function layer_2008_opony(R) { if (typeof OPONY === 'object' && OPONY.on) drawOpony(R); }   // Z477: flats, rims, rubber bits, the sparks' motion
function layer_7060_oponySparks(R) { drawOponySparks(R); }   // Z477: the rims' sparks over the lit picture (bright at night)
function hud_1810_oponyTalk(c) { drawOponyTalk(c); }   // Z477: the driver at his flat swearing, the police radio
function hud_2205_opony(c) { if (!(typeof OKOV === 'object' && OKOV && OKOV.on)) drawOponyHud(c); }   // Z477: your car's bad wheel, only while one is bad
function jak_2391_opony() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the tyres
  if (typeof OPONY !== 'object' || !OPONY.on) return null;
  return { t: 'Opony', d: 'strzał w koło, wybuch obok, kolczatka policji przy blokadzie albo szkło na jezdni — przebita opona: auto ściąga, buja tyłem, '
    + 'wolniej jedzie; po chwili jazdy na kapciu zostaje felga (iskry, poślizg). Ikonka auta przy prędkościomierzu pokazuje złe koło; lakiernia daje nowe opony. '
    + 'Kierowca z kapciem zjeżdża, wysiada i kopie oponę. Wujek: „przebij mu opony” (scenki „opony-…”)' }; }
