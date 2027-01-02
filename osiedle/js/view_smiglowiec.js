// @furki rank=1374 view
// furki — Z490 (v281g, D2520–D2523): the view of the helicopter you fly (smiglowiec.js) — its shadow on the ground offset by its height and its
// rotor's dust low down (view_base2.js drawHeliShadow, the base's own), the machine over the buildings (view_base2.js drawHeli — the same
// sprite as the clock's: skids, cabin, boom, the star, the main rotor a blur at speed), drawn at most HELIV.zmax storeys up (the camera's eye
// is 7.4 levels high: a true 7 storeys would draw it six times its size — its shadow tells the height), the blast up there and the burning
// wreck falling, the fuel bar and its keys in the HUD; JAK GRAĆ's row. The car drawing never draws it (view_actors.js skips V.t.heli).
const HELIV = { zmax: 2.2, boom: 22, low: '#ff3a2a', bar: '#e8c35a' };
function heliPose(V, alpha) {   // its mast at its height (the network guest: up at the cruise while its frame says „in the air”)
  const H = V.heli, b = V.pv || { x: V.st.x, y: V.st.y, h: V.st.heading }, x = lerp(b.x, V.st.x, alpha || 0), y = lerp(b.y, V.st.y, alpha || 0), h = V.st.heading;
  const a = h * D2R, z = H ? H.z : V.netAir ? HELIL.cruise : 0, rpm = H ? H.rpm : V.netAir || V.driver ? 1 : 0;
  return { x: x + Math.sin(a) * HELIL.mast, y: y + Math.cos(a) * HELIL.mast, z, h, rpm, rot: H ? H.rot : (W.cycle || 0) * HELI.rot * rpm, H }; }
const heliVehs = () => (W && W.veh ? W.veh.filter((V) => V.t && V.t.heli && !(V.sinkT >= SINK)) : []);
function layer_1610_heliShadow(R) {   // after the sky's shadows: each helicopter's shadow and dust
  if (typeof drawHeliShadow !== 'function') return; for (const V of heliVehs()) { const a = heliPose(V, R.alpha);
    if (V.state === 'wreck' && !(a.H && a.H.ph === 'fall')) continue; if (R.vis({ x0: a.x - 9, x1: a.x + 9, y0: a.y - 9, y1: a.y + 9 })) drawHeliShadow(R, a); } }
function layer_3610_heliHigh(R) {   // after the base's high things: the helicopters at their (drawn) height, a blast up there, a falling wreck's fire
  if (typeof drawHeli !== 'function') return;
  for (const V of heliVehs()) { const a = heliPose(V, R.alpha); if (!R.vis({ x0: a.x - 4, x1: a.x + 4, y0: a.y - 4, y1: a.y + 4 })) continue;
    const zv = Math.min(a.z, HELIV.zmax), wreck = V.state === 'wreck' || V.state === 'smoke', sink = V.sinkT != null;
    g.save(); if (sink) g.globalAlpha = Math.max(0.15, 1 - V.sinkT / SINK); if (wreck) g.filter = 'brightness(0.32) saturate(0.2)';
    drawHeli(R, { ...a, z: zv, rpm: wreck && !(a.H && a.H.ph === 'fall') ? 0 : a.rpm }); g.restore();
    if (wreck || V.flameT > 0 || V.burnT > 0) heliFire(R, a, zv, V);
    if (a.H && a.H.boom != null && W.cycle - a.H.boom < HELIV.boom) heliBlast(R, a, zv, (W.cycle - a.H.boom) / HELIV.boom); } }
function heliFire(R, a, zv, V) {   // flames licking off the wreck (falling: a trail of smoke up behind it)
  const [Xz, Yz, s] = R.at(zv + 0.4), c = W.cycle || 0, n = a.H && a.H.ph === 'fall' ? 9 : V.flameT > 0 || V.burnT > 0 ? 6 : 0;
  for (let i = 0; i < n; i++) { const u = ((c * 0.11 + i * 0.37) % 1), ang = i * 2.1 + c * 0.2, r = (0.15 + 0.5 * u) * s;
    g.fillStyle = `rgba(255,${Math.round(120 + 100 * (1 - u))},40,${(0.7 * (1 - u)).toFixed(2)})`; g.beginPath();
    g.arc(Xz(a.x) + Math.cos(ang) * r, Yz(a.y) + Math.sin(ang) * r - u * 0.5 * s, (0.18 + 0.2 * (1 - u)) * s, 0, Math.PI * 2); g.fill(); }
  if (!(a.H && a.H.ph === 'fall')) return;
  for (let i = 1; i < 8; i++) { g.fillStyle = `rgba(40,36,32,${(0.32 * (1 - i / 8)).toFixed(2)})`; g.beginPath(); g.arc(Xz(a.x), Yz(a.y) - i * 0.35 * s, (0.3 + i * 0.12) * s, 0, Math.PI * 2); g.fill(); } }
function heliBlast(R, a, zv, u) {   // the blast up in the air: a fireball swelling and going dark, a ring of debris
  const [Xz, Yz, s] = R.at(zv + 0.5), x = Xz(a.x), y = Yz(a.y), r = (0.8 + 3.2 * Math.sqrt(u)) * s;
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,250,210,${(1 - u).toFixed(2)})`); gr.addColorStop(0.35, `rgba(255,160,40,${(0.9 * (1 - u)).toFixed(2)})`);
  gr.addColorStop(1, 'rgba(90,30,10,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = `rgba(30,26,22,${(0.8 * (1 - u)).toFixed(2)})`; for (let i = 0; i < 12; i++) { const t = i * 0.5236 + 0.3, d = r * (0.7 + 0.5 * u);
    g.fillRect(x + Math.cos(t) * d - 2, y + Math.sin(t) * d - 2, 4, 4); } }
function hud_1660_heliFuel(c) {   // in the helicopter: the fuel bar over the weapon label, its keys under it on the ground
  const P = VP(), V = P && !P.foot && P.car; if (!V || !V.heli || P.dead) return; const H = V.heli, f = Math.max(0, H.fuel / MILBASE.D.heli.lot.fuel), { Wd, Hd } = c;
  const w = Wd / 5, x = 12, y = Hd - 20 - Wd / 15 - 44 - (typeof dolUp === 'function' ? dolUp(Wd, Hd) : 0), low = f < HELIL.low, blink = low && Math.floor((W.cycle || 0) / 8) % 2;
  g.save(); g.fillStyle = 'rgba(14,10,8,0.7)'; g.fillRect(x - 4, y - 18, w + 8, 30); g.fillStyle = blink ? HELIV.low : low ? '#ff8a5a' : HELIV.bar; g.fillRect(x, y, w * f, 7);
  g.strokeStyle = 'rgba(240,230,210,0.6)'; g.lineWidth = 1; g.strokeRect(x, y, w, 7);
  g.font = '800 12px Inter, sans-serif'; g.textAlign = 'left'; g.fillStyle = low ? '#ffb08a' : '#f3e6cc';
  g.fillText(low ? `PALIWO ${Math.round(100 * f)}% — wracaj na lądowisko!` : `PALIWO ${Math.round(100 * f)}%`, x, y - 5);
  if (H.z <= HELIL.clear && H.ph === 'ground') { g.font = '600 12px Inter, sans-serif'; g.fillStyle = '#f3e6cc';
    g.fillText(H.rpm < 0.95 ? 'wirnik się rozkręca…' : '↑ start · ↓ wstecz · ←→ obrót · spacja w dół · E wysiadasz (na ziemi)', x, y + 22); }
  g.restore(); }
function jak_2412_smiglowiec() {   // JAK GRAĆ → CO JEST W GRZE: the helicopter's row
  if (typeof HELIL !== 'object' || !HELIL.on) return null;
  return { t: 'Śmigłowiec w jednostce wojskowej', d: 'na lądowisku za murem stoi śmigłowiec — podejdź i wciśnij E. ↑ start i lot naprzód, ↓ wstecz, ←→ obrót, '
    + 'spacja w dół (na dachu nie usiądziesz). Paliwa starcza na ok. minutę lotu — pasek w rogu; na swoim lądowisku tankuje się sam. Gdy paliwo się skończy nad '
    + 'lądowiskiem, śmigłowiec sam siada; gdzie indziej wybucha w powietrzu (scenki „smiglowiec-start”, „smiglowiec-ladowisko”, „smiglowiec-wybuch”)' }; }
