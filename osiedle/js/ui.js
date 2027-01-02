// @furki rank=1960 view
// furki sandbox — page wiring: input, readouts, the fixed-step loop.
// ---- page
const cv = document.getElementById('world'), g = cv.getContext('2d');
let W = pierwszeStart(gadgetKit(newWorld())), prevPose = null, rate = CPS, paused = false, T = {};
// Z125 (AI-B4, D87): bots — ?bots=N (0–3) and ?skill=1–5 in the address, else the start menu's BOTY and POZIOM BOTÓW (kept in the browser);
// a ?test page takes only the address (the probes see the page as it was)
const BOTQ = (() => { const q = new URLSearchParams(location.search), st = (k) => { try { return JSON.parse(localStorage.getItem('furki.' + k)); } catch (e) { return null; } };
  const n = q.has('bots') ? +q.get('bots') : q.has('test') ? 0 : st('bots'), l = q.has('skill') ? +q.get('skill') : q.has('test') ? 0 : st('botLvl');
  return { n: Math.max(0, Math.min(BOTSEAT.max, n | 0)), lvl: Math.max(1, Math.min(5, (l | 0) || BOTSEAT.lvl)) }; })();
const POLQ = { now: polFromQuery(location.search, (() => { try { return JSON.parse(localStorage.getItem('furki.police')); } catch (e) { return null; } })()) };   // Z150
W.police = POLQ.now;   // (the police mode: ?police=…, the settings' POLICJA kept in the browser; a ?test page and a scene: full)
const POLSAY1 = { full: 'policja: PEŁNA — jak w oryginale, trzymaj się', mild: 'policja: ŁAGODNA — mandaty zamiast kajdanek na dożywocie',
  off: 'policja: WYŁĄCZONA — wszyscy na pączkach' };
function polSwitch(m) { POLQ.now = m; polSet(W, m); event(W, 'wanted', POLSAY1[m]); }   // (USTAWIENIA → POLICJA, view_title.js: at once)
function botsSet(n, lvl) { BOTQ.n = Math.max(0, Math.min(BOTSEAT.max, n | 0)); if (lvl) BOTQ.lvl = lvl; botsTo(W, 0); botsTo(W, BOTQ.n, BOTQ.lvl); prevPose = null; }   // (the menu)
if (BOTQ.n) botsTo(W, BOTQ.n, BOTQ.lvl);
// Z235 B1: your nickname (start screen → PSEUDONIM, view_scores.js) is your name in the game — the frag and arrest messages, the bots' table;
// a run's points go into the local top 10 at its end: R, leaving the page, the start screen. Not on a test or scene page (the probes).
const SCOREQ = { on: !/[?&](test|scena)\b/.test(location.search), map: typeof MAPID === 'string' ? MAPID : 'osiedle' };   // (map_zatoka.js MAPID)
if (SCOREQ.on && typeof konwojArm === 'function') konwojArm(W);   // Z414 (zkonwoj, D1340): the town's cash convoy on its clock — not on a test or scene page
function nickApply() { const P = W && W.players && W.players[0], n = typeof nickLoad === 'function' ? nickLoad() : ''; if (!P || P.bot || !SCOREQ.on) return;
  if (n) P.name = n; else delete P.name; }
function runRecord() { return SCOREQ.on && typeof runSave === 'function' ? runSave(W, SCOREQ.map) : 0; }   // (the place in the ten, 0: none)
if (typeof runNew === 'function') runNew(); nickApply();
addEventListener('pagehide', () => { runRecord(); });
const split2 = () => W.players.find((Q) => Q.id === 1);   // S8b: the second player at this keyboard (bots have their own ids)
const keys = new Set(), pad = { left: false, right: false, gas: false, brake: false, back: false, fire: false };
// MP1 S8b: two people at one keyboard (the switch "2 graczy na jednym ekranie"): you — the arrows, right Ctrl fire, right Shift brake/jump,
// right Alt sprint, Enter door, / horn, . and , weapons; the second — WASD, F fire, Space brake/jump, left Shift sprint, E door, H horn, Q and Z
let jobK = 0;   // Z238: the job key K as a counter in your control (jobs.js jobPresses)
const doorK = [0, 0], SPLIT = { on: false }, KEYS2 = [{ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', fire: 'ControlRight', brake: 'ShiftRight',
  sprint: 'AltRight', horn: 'Slash', next: 'Period', prev: 'Comma' }, { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', fire: 'KeyF', brake: 'Space',
  sprint: 'ShiftLeft', horn: 'KeyH', next: 'KeyQ', prev: 'KeyZ' }];
const ctlSplit = (k, P) => { const K = KEYS2[k], h = (c) => (keys.has(c) ? 1 : 0), L = h(K.left), R = h(K.right);
  return padIn(k, P, { throttle: h(K.up), back: h(K.down), steer: L === R ? 0 : L ? -1 : 1, fire: h(K.fire), brake: P && P.foot ? 0 : h(K.brake),
    jump: P && P.foot ? h(K.brake) : 0, sprint: h(K.sprint), horn: h(K.horn), next: h(K.next), prev: h(K.prev),
    drift: document.getElementById('opt-drift').checked ? 1 : 0, door: doorK[k] }); };
const padIn = (k, P, c) => (typeof padHook === 'function' ? padHook(c, k, P, false, 1 / rate) : c);   // Z464 (zpad, D1057): the pads, the easy mode (view_pad.js, view_latwe.js)
const ctlKeys = () => {
  const L = keys.has('ArrowLeft') || keys.has('KeyA') || pad.left, R = keys.has('ArrowRight') || keys.has('KeyD') || pad.right;
  return { throttle: keys.has('ArrowUp') || keys.has('KeyW') || pad.gas ? 1 : 0, brake: keys.has('Space') || pad.brake ? 1 : 0,
    back: keys.has('ArrowDown') || keys.has('KeyS') || pad.back ? 1 : 0, steer: L === R ? 0 : L ? -1 : 1,
    // Z78: the option travels with your controls
    fire: keys.has('ControlLeft') || keys.has('ControlRight') || keys.has('KeyF') || pad.fire ? 1 : 0, next: keys.has('KeyX') ? 1 : 0, prev: keys.has('KeyZ') ? 1 : 0, horn: keys.has('KeyH') ? 1 : 0,
      drift: document.getElementById('opt-drift').checked ? 1 : 0,
      sprint: keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1 : 0, jump: W && W.foot && keys.has('Space') ? 1 : 0, door: doorK[0], job: jobK,   // Z91: Shift sprint, space on foot jump
    ...(typeof mobPedal === 'function' && mobPedal()) };   // Z353 (D501): the touch stick's depth — an analog pedal in a car (view_mobile.js, automat.js)
};
const ctlNow = () => padIn(0, W && W.players[0], ctlKeys());
let lastCtl = { throttle: 0, brake: 0, steer: 0, back: 0 };
const AI2Q = /[?&]ai2=1/.test(location.search); if (AI2Q) W.ai2 = true;   // AI-F3b (D101): on the estate the modes' arbiter only with ?ai2=1
const RECQ = /[?&]rec=1/.test(location.search); let RECR = RECQ ? recNew(W) : null;   // AI-B5a (D92): ?rec=1 records your keys, F9 saves them (rec.js)
function recSave() { if (!RECR) return; RECR.hash = recHash(W); const a = document.createElement('a'); a.download = `furki-przejazd-${RECR.map}-${W.cycle}.json`;
  a.href = URL.createObjectURL(new Blob([JSON.stringify(RECR)], { type: 'application/json' })); a.click(); event(W, 'door', `zapisano przejazd: ${RECR.keys.length} kroków`); }
const pose = () => ({ veh: W.veh.map((V) => ({ x: V.st.x, y: V.st.y, h: V.st.heading })), foot: W.foot && { ...W.foot },
  peds: W.peds.map((p) => [p.x, p.y]), cam: { ...W.cam },
  players: Object.fromEntries(W.players.map((Q) => [Q.id, { foot: Q.foot && { ...Q.foot }, cam: { ...Q.cam } }])) });   // S8: every player's
function simTick() {
  prevPose = pose(); keepPose(W);   // Z113: people too, each from its own place
  const c = SPLIT.on ? ctlSplit(0, W.players[0]) : ctlNow(); lastCtl = c;
  const me = W.foot ? null : W.veh[W.drive], two = SPLIT.on && split2(), both = two ? { [W.players[0].id]: c, [two.id]: ctlSplit(1, two) } : null;   // S8b: both at one keyboard
  if (RECR && !W.bots && !both) recPush(RECR, c);   // AI-B5a: one player, no bots — a run that plays back exactly
  tick(W, W.bots ? { players: { ...(both || { [W.players[0].id]: c }), ...botControls(W) } } : both ? { players: both } : c);   // Z125: the bots' keys (one step late)
  if (W.bots) botsThink(W);   // Z125: they look and listen after the step (its sounds too) and decide their keys for the next one
  for (const e of W.sfx) if (e.to == null || W.players.some((Q) => Q.id === e.to && !Q.bot)) SND.play(e); W.sfx.length = 0;   // S5.5, S8b: what the players here hear (no bot's)
  { const V = W.veh[W.drive]; SND.gear(W.foot ? null : V.at, V.t);   // Z353 (D510): its automatic's rpm
    SND.update(W.foot ? 0 : V.st.v, c.throttle, W.foot ? 0 : V.burn > 0 ? 60 : wrap(V.st.heading - V.st.phi), !W.foot, W.foot ? 0 : damageOf(V)); }   // Z129: its damage
  if (typeof SLADY !== 'undefined' && SLADY.on) sladyKrok(W);   // zv269 (Z453, D902): every player's car, by what it does — the network page the same (slady.js)
  else if (me && !W.foot) {   // tyre marks for the driven vehicle (SLADY=0: v268's, from the keys)
    const st = me.st, slip = wrap(st.heading - st.phi);
    const dry = !inWater(st.x, st.y) && me.sinkT == null && !me.air;   // (Z134: no tyre marks on water, nor in the air)
    if (dry && (me.burn > 0 || (st.v > 0.02 && ((Math.abs(slip) > 7 && Math.abs(slip) < 170) || st.spin || ((c.brake || c.back) && st.v > 0.08 && Math.abs(slip) < 90))))) {
      const hd = st.heading * D2R, bk = (me.burn > 0 && me.t.drive !== 'rwd' ? 0.38 : -0.38) * me.t.L;   // Z130: a burnout marks under the driven wheels
      for (const s of [-1, 1]) W.skids.push([st.x + bk * Math.sin(hd) + s * 0.4 * me.t.W * Math.cos(hd), st.y + bk * Math.cos(hd) - s * 0.4 * me.t.W * Math.sin(hd), s]);
      if (W.skids.length > 5000) W.skids.splice(0, W.skids.length - 5000);
    } else if (W.skids.length && W.skids[W.skids.length - 1] !== null) W.skids.push(null);   // Z56: one break between strokes, not a null every cycle
  }
}
const vehChip = (n) => (String(n).replace(/^[A-D](?: · | \(jak [A-D]\)|$)/, '') || 'auto').split(' ')[0].toUpperCase();   // 'A · sportowe' → SPORTOWE, 'B' → AUTO
function readouts() {
  const V = W.veh[W.drive], st = V.st;
  document.getElementById('r-veh').textContent = W.foot ? 'pieszo' : V.t.name;
  document.getElementById('c-veh').textContent = W.foot ? 'PIESZO' : vehChip(V.t.name);   // Z260: no bare class letter („A”, „C”) on the chip
  document.getElementById('r-v').textContent = W.foot ? fmt(lastCtl.throttle ? WALK : lastCtl.back ? -WALK_BACK : 0, 3) + ' bl/cykl' : fmt(signedV(st), 3) + ' bl/cykl'
    + (V.at ? ` · ${autoLabel(V.at)} · ${Math.round(V.at.rpm / 100) * 100} obr/min` : '');   // Z353 (D510): the automatic's gear and rpm
  document.getElementById('r-h').textContent = Math.round((((W.foot ? W.foot.heading : st.heading) % 360) + 360) % 360) + '°';
  document.getElementById('r-slip').textContent = W.foot ? '—' : fmt(st.v > 0.01 ? wrap(st.heading - st.phi) : 0, 1) + '°';
  document.getElementById('r-cam').textContent = fmt(W.cam.h, 2);
  document.getElementById('r-peds').textContent = W.peds.filter((p) => p.mode !== 'dead').length + ' / ' + W.kills;
  document.getElementById('r-c').textContent = W.cycle;
  document.getElementById('score').textContent = W.score;
  document.getElementById('r-wanted').textContent = (W.wanted || 0) + (W.busted ? ' · aresztowany' : '');
  document.getElementById('r-wpn').textContent = W.weapon ? `${WEAPON[W.weapon].name} · ${counter(W, W.weapon)}` : '— (cios)';
  for (const [id, on] of [['c-thr', lastCtl.throttle], ['c-brk', lastCtl.brake && !W.foot], ['c-back', lastCtl.back]]) document.getElementById(id).classList.toggle('on', !!on);
  const top = W.events[0] ? W.events[0].c * 100 + W.events.length + W.events[0].text : 0;   // (v160 review: a second message in a paused step — same c, same length)
  if (top !== shownEv) { shownEv = top;
    logFill(document.getElementById('log'), eventsFor(W, W.players[0].id)); }   // Z235: DOM nodes and textContent (view_hud.js), names are no markup
  document.getElementById('door').textContent = W.foot ? 'Wsiądź (E)' : 'Wysiądź (E)';
}
// MP1 S6: the door key is a counter in your control — the next step settles it (its message comes as an event)
function doDoor() { doorK[0]++; }   // (S8b: one counter for you, with or without the split)
const isTyping = (e) => /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'checkbox';
// (Z91: Shift sprints)
const GAME = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ControlLeft', 'ControlRight', 'KeyF', 'KeyX', 'KeyZ', 'KeyH', 'ShiftLeft', 'ShiftRight',
  'AltRight', 'Slash', 'Period', 'Comma', 'KeyQ'];
addEventListener('keydown', (e) => {
  if (isTyping(e)) return;
  SND.init();
  if (GAME.includes(e.code)) { keys.add(e.code); e.preventDefault(); }
  if (e.code === 'KeyR' && !(typeof WYJ === 'object' && WYJ.on)) reset();   // zui4 (D1054, D5): R only held ~1 s (view_wyjscie.js); WYJ.on false: at once, as v269
  if (e.code === 'KeyB' && !e.repeat && typeof RADIO === 'object' && e.shiftKey) RADIO.liveNext(), e.preventDefault();   // Z344 (D486): Shift+B — the next live one
  else if (e.code === 'KeyB' && !e.repeat && typeof RADIO === 'object') { RADIO.next(); e.preventDefault(); }   // Z165: the car radio's next
  // station, then off (radio.js); Z344: Shift+B — the next live one (turns RADIO NA ŻYWO on)
  if (e.code === 'F9' && RECR) { recSave(); e.preventDefault(); }
  if (SPLIT.on && !e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) { doorK[e.code === 'Enter' ? 0 : 1]++; e.preventDefault(); }   // S8b
  else if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat) { doDoor(); e.preventDefault(); }
  if (e.code === 'KeyP') paused = !paused;
  if (e.code === 'KeyK' && !e.repeat) { jobK++; e.preventDefault(); }   // Z238: take or quit an order (jobs.js)
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
for (const [id, k] of [['b-left', 'left'], ['b-right', 'right'], ['b-gas', 'gas'], ['b-brake', 'brake'], ['b-back', 'back'], ['b-fire', 'fire']]) {
  const b = document.getElementById(id);
  const on = (e) => { e.preventDefault(); pad[k] = true; b.classList.add('held'); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
  const off = () => { pad[k] = false; b.classList.remove('held'); };
  b.addEventListener('pointerdown', (e) => { SND.init(); on(e); }); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
function splitTo(on) {   // S8b: the second player joins on the pavement next to you, or leaves
  SPLIT.on = on; prevPose = null;
  if (on && !split2()) { const q = posOf(W), p = W.peds.filter((x) => x.mode === 'walk').sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
    gadgetKit(W, newPlayer(W, 1, p ? p.x : q.x + 1, p ? p.y : q.y, p ? Math.atan2(p.tx - p.x, p.ty - p.y) / D2R : 0)); event(W, 'door', 'drugi gracz dołącza (WASD, E, F, spacja)');
      }   // (facing along the pavement)
  if (!on && split2()) { removePlayer(W, 1); event(W, 'door', 'drugi gracz wychodzi'); }
  for (const Q of [W.players[0], split2()]) if (Q) Q.split = on; }   // Z162 review: their halves are 8.85·h tall — nothing appears in them (traffic.js viewTall)
function reset() { const pts = W && W.score, at = runRecord();   // Z235: the run that ends goes into the ten
  W = pierwszeStart(gadgetKit(newWorld())); W.police = POLQ.now; prevPose = null;   // Z189: the kit (gadgets.js); Z508 (D2504): the first car ordinary (pierwsze.js)
  if (SCOREQ.on && typeof konwojArm === 'function') konwojArm(W);   // Z414: the new run's convoy clock (konwoj.js)
  if (typeof runNew === 'function') runNew(); nickApply(); if (at) event(W, 'door', `wynik zapisany: ${pts} pkt — ${at}. miejsce w twojej dziesiątce (Esc → PSEUDONIM)`);
  shownEv = -1; SPLIT.on = false; if (BOTQ.n) botsTo(W, BOTQ.n, BOTQ.lvl); if (RECQ) RECR = recNew(W); if (AI2Q) W.ai2 = true; }
function choose(val) { [10, 20, 23, 30].forEach((v) => document.getElementById('rate-' + v).setAttribute('aria-pressed', String(v === val))); }
const RATE_SAY = { 10: 'tempo 10/s — tryb niedzielnego kierowcy', 20: 'tempo 20/s — jak w listopadzie', 23: 'tempo 23/s — jak w oryginale, babcie zdążą przejść',
  30: 'tempo 30/s — jak po trzech kawach z automatu' };   // Z152: a word when you change the pace
for (const r of [10, 20, 23, 30]) document.getElementById('rate-' + r).addEventListener('click', () => { rate = r; CPS = r; choose(r); event(W, 'door', RATE_SAY[r]); cv.focus(); });
document.getElementById('reset').addEventListener('click', () => { reset(); cv.focus(); });
document.getElementById('door').addEventListener('click', () => { doDoor(); cv.focus(); });
document.getElementById('b-door').addEventListener('click', (e) => { e.preventDefault(); doDoor(); });
let acc = 0, last = performance.now();
function frame(now) { requestAnimationFrame(frame);   // first: an error below must never stop the game (v52: one froze it)
  // Z89 (D18)   // M5: commuters over the drawbridge (OWN demand)
  TRIPS.commute = document.getElementById('opt-commute').checked ? { share: 0.5 } : null; DODGE.big = document.getElementById('opt-dodge').checked;
  // K1 (D3: both win rules)
  { const on = !!document.getElementById('opt-split').checked; if (on !== SPLIT.on && W) splitTo(on); }   // S8b: the second player comes or goes
  COURIER.mode = document.getElementById('opt-hold').checked ? 'hold' : 'deliver'; { const on = document.getElementById('opt-courier').checked; if (on && W && !W.game && !MAPCAP.city) startCourier(W);
    else if (!on && W && W.game) stopCourier(W); }

  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  try { if (!paused) { acc += dt; const step = 1 / rate; while (acc >= step) { simTick(); acc -= step; } }
    const al = paused ? 1 : acc * rate;
    if (SPLIT.on && split2()) { const hw = cv.width >> 1; draw(al, W.players[0], { x: 0, w: hw }); draw(al, split2(), { x: hw, w: cv.width - hw }); }   // S8b
    else draw(al);
    readouts(); if (typeof RADIO === 'object') RADIO.frame(W, W.players[0]);   // Z165: the radio — your car's station, quieter by a siren (radio.js)
    if (typeof NEWS === 'object') NEWS.frame(W, W.players[0]); }   // Z237: the town's news from the world's real state, between the loops (radio_news.js)
  catch (e) { if (!T.err) { T.err = 1; console.error('Osiedle:', e); } }   // reported once; the probes fail on it
}
addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(() => { const r = cv.getBoundingClientRect();
  const d = typeof resDpr === 'function' ? resDpr() : Math.min(window.devicePixelRatio || 1, 2); if (Math.abs(r.width * d - cv.width) > 1) fit(); }).observe(cv);
// (the canvas gets its size when the page is laid out: a 0-wide start froze the tab; Z435: at the canvas's own resolution, view_res.js)
function start() { buildPatterns(); fit(); requestAnimationFrame((t) => { last = t; frame(t); }); }
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
