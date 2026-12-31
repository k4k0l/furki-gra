// @furki rank=1961 view
// furki — Z464 (Michał 27.12 18:16: the players did not know how to play it on a keyboard and asked for a game pad —
// PS5 DualSense and Xbox controllers; zpad, D1057, D1058, D992–D994, OWN, to his veto): game pads through the
// browser's Gamepad API, on the sandbox's page (ui.js ctlNow, ctlSplit) and the network page (town_demo.mjs controlsNow), host and guest the same.
// The pad is one more source of the same controls the keys make (padHook): nothing new reaches the world, the host or the guest's prediction —
// only the stick's steer is analog (D1058: k/32, room.mjs validInput takes it; the wheel already follows a target, automat.js wheelOf) and the
// triggers set the analog pedal the touch stick has had since Z353 (c.pedal, room.mjs PEDAL). The buttons (the standard mapping — DualSense and
// Xbox both give it in Chrome, Edge and Safari; PADRAW: the DualSense's raw order where a browser gives none):
//   left stick — the steer (dead zone PAD.dz, curve PAD.curve) · on foot the direction to walk (the screen's, not the figure's: D992)
//   RT / R2 — the gas (analog) · on foot sprint;  LT / L2 — the brake, at a stop reverse (analog)
//   A / ✕ — get in / out (E);  X / □ — fire (held: the gun keeps firing);  B / ○ — handbrake · on foot the hop
//   Y / △ — horn · on foot the next weapon;  LB / RB (L1 / R1) — previous / next weapon;  L3 — nitro · sprint;  R3 — the order (K; Z481, D1297 — before: a second L3)
//   START / OPTIONS — menu (Esc);  SELECT / VIEW / CREATE — map (M);  the d-pad — quick chat lines (PADCHAT; only with another person in the game)
//   or, in a menu, its arrows. Any pad input ends the start's flight (view_intro.js), in which the pad drives nothing (padFlight)
// In a menu (the start screen, the Esc menu, the whole map) the pad presses the menu's keys instead (the d-pad and the stick ↑ ↓ ← →, A Enter,
// B and START Esc). A pad that rumbles (vibrationActuator) shakes when your car hits something, when you are knocked down or shot (padFeel);
// one that cannot — nothing. The second pad drives the second player of DWÓCH GRACZY (ui.js ctlSplit), its START brings him in or out.
// Which hints show (view_pad.js): the pad's once it was used, the keys' again at the first real key (PAD.src).
// View layer only: reads W and the page, never writes W.
const PAD = { dz: 0.16, curve: 1.5, trig: 0.06, q: 32, aim: 75, up: 0.55, cone: 60, slow: 0.15, rumbleGap: 250, src: 'keys', fam: 'xbox', since: 0, slots: [], polled: -1,
  nav: { rep: 0.42, rep2: 0.12 }, splitStart: null };   // dead zone (radial on foot, along x in a car); the steer curve's exponent; the triggers' dead zone;
// the network's steps (D1058); deg: on foot the walk starts when the figure faces within this of the stick; the stick's reach for a pedal in the easy mode
// (view_latwe.js), the cone round ↑ (gas) and ↓ (brake) in deg, the speed below which sideways keeps a light gas (b/step ≈ 45 km/h);
// ms between two rumbles; s: a held menu arrow repeats after rep, then every rep2
const PADB = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, SELECT: 8, START: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };   // the
// standard mapping (w3c Gamepad §standard gamepad)
const PADRAW = { ps: { b: { A: 1, B: 2, X: 0, Y: 3, LB: 4, RB: 5, SELECT: 8, START: 9, L3: 10, R3: 11 }, lt: 3, rt: 4 } };   // the DualSense without a mapping
// (Firefox on a Mac: the buttons in the pad's own order, L2 and R2 as axes −1…1) — from the pad's HID order, not tried on a real pad (D1057)
// The table of what each button does — one row per action; `id` the key table's row (zmenu: view_keycard.js KLAWISZE) whose hint a pad shows instead
const PADKLAW = [   // (gas and brake: zmenu's `jazda` row too — the arrows; nitro and sprint its two rows; `latwe` the L key's, LATWEKLAW)
  { id: 'jazda', b: ['LS'], co: 'skręt · pieszo: kierunek chodu' },
  { id: 'jazda', b: ['RT'], co: 'gaz — im mocniej, tym szybciej · pieszo: sprint' },
  { id: 'jazda', b: ['LT'], co: 'hamulec, na postoju wsteczny' },
  { id: 'drzwi', b: ['A'], co: 'wsiądź / wysiądź — podejdź do auta' },
  { id: 'strzal', b: ['X'], co: 'strzał (trzymaj) · bez broni: cios' },
  { id: 'reczny', b: ['B'], co: 'ręczny · pieszo: skok' },
  { id: 'klakson', b: ['Y'], co: 'klakson · pieszo: następna broń' },
  { id: 'bron', b: ['LB', 'RB'], co: 'poprzednia / następna broń' },
  { id: 'nitro', b: ['L3'], co: 'w aucie: nitro (wciśnij gałkę)' },
  { id: 'sprint', b: ['L3'], co: 'pieszo: sprint (też RT)' },
  { id: 'zlecenie', b: ['R3'], co: 'zlecenie (K): w taksówce, aucie pizzy, wozie służb (wciśnij prawą gałkę)' },   // Z481 (zstart, D1297)
  { id: 'mapa', b: ['SELECT'], co: 'mapa: w rogu, cała, wyłączona' },
  { id: 'menu', b: ['START'], co: 'menu (pauza, ustawienia, jak grać)' },
  { id: 'czat', b: ['DPAD'], co: 'szybki czat, gdy gra ktoś jeszcze (↑ jedź za mną, → tutaj!…)' },
  { id: 'latwe', b: ['DPAD'], co: 'łatwe sterowanie: ← → przy pytaniu na starcie' }];
const LATWEKLAW = { id: 'latwe', k: 'L', co: 'łatwe sterowanie: włącz / wyłącz (wolniejszy skręt w pędzie, auto samo się prostuje)' };   // the L key's row (zmenu
// KLAWISZE: the integrator adds it; until then view_padhint.js puts it into keyCardRows before the menu's)
const PADGLYPH = {   // what a button is called on each family's pad (view_padhint.js draws A B X Y in their colours)
  xbox: { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', LT: 'LT', RT: 'RT', SELECT: 'VIEW', START: 'MENU', L3: 'L3', R3: 'R3', LS: 'lewa gałka', DPAD: 'krzyżak' },
  ps: { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', SELECT: 'CREATE', START: 'OPTIONS', L3: 'L3', R3: 'R3', LS: 'lewa gałka', DPAD: 'krzyżak' } };
const PADCOL = { xbox: { A: '#4fbf4a', B: '#e2483c', X: '#3f8be0', Y: '#f0c419' }, ps: { A: '#7fa7ff', B: '#ff6b6b', X: '#ff8fd0', Y: '#4fd6a0' } };
const PADCHAT = { UP: 'Jedź za mną!', RIGHT: 'Tutaj!', DOWN: 'Czekaj!', LEFT: 'Pomocy!' };   // the d-pad's quick lines (view_czat.js czatSend)
const padGlyph = (b, fam = PAD.fam) => (PADGLYPH[fam] || PADGLYPH.xbox)[b] || b;
function padFam(id) {   // pure: the pad's family from its id — the glyphs it shows (a pad of another make: Xbox's names, the standard's)
  const s = String(id || ''); if (/045e|xbox|xinput/i.test(s)) return 'xbox'; return /054c|dualsense|dualshock|playstation|wireless controller/i.test(s) ? 'ps' : 'xbox'; }
const padClamp = (v, a, b) => Math.max(a, Math.min(b, v)), padQ = (v) => Math.round(v * PAD.q) / PAD.q;
function padBtn(gp, i) { const b = gp && gp.buttons ? gp.buttons[i] : null; if (b == null) return 0;
  return typeof b === 'object' ? (typeof b.value === 'number' && b.value > 0 ? b.value : b.pressed ? 1 : 0) : +b || 0; }   // (a stub may give numbers)
function padRead(gp, seen = {}) {   // pure but for `seen`: a Gamepad (or a stub with id, mapping, axes, buttons) → its state, the same for every family
  const fam = padFam(gp.id), raw = gp.mapping !== 'standard' && PADRAW[fam], ax = (i) => (gp.axes && typeof gp.axes[i] === 'number' ? gp.axes[i] : 0);
  const B = {}, map = raw ? raw.b : PADB; for (const k of Object.keys(PADB)) B[k] = map[k] != null ? padBtn(gp, map[k]) : 0;
  if (raw) for (const [k, i] of [['LT', raw.lt], ['RT', raw.rt]]) { if (ax(i) < -0.9) seen[k] = true; B[k] = seen[k] ? (ax(i) + 1) / 2 : 0; }   // (a raw
  // trigger rests at −1, but reads 0 until first touched — half a pedal: 0 till it was seen at rest; seen: the slot's memory)
  return { fam, lx: padClamp(ax(0), -1, 1), ly: padClamp(ax(1), -1, 1), b: B }; }
function padSteer(lx) {   // pure: the stick's x → the steer, −1…1 in PAD.q steps (the dead zone along x; the curve: fine near the middle)
  const a = Math.abs(lx); if (a <= PAD.dz) return 0; return padQ(Math.sign(lx) * Math.pow(Math.min(1, (a - PAD.dz) / (1 - PAD.dz)), PAD.curve)); }
function padTrig(v) { return v <= PAD.trig ? 0 : padQ(Math.min(1, (v - PAD.trig) / (1 - PAD.trig))); }   // pure: a trigger → its depth 0–1 (k/32)
function padStick(lx, ly) {   // pure: the stick → m (0–1 past the radial dead zone) and h (the screen's direction in degrees, 0 up, 90 right — the world's heading)
  const m = Math.hypot(lx, ly); if (m <= PAD.dz) return { m: 0, h: 0 };
  return { m: Math.min(1, (m - PAD.dz) / (1 - PAD.dz)), h: Math.atan2(lx, -ly) / (Math.PI / 180) }; }   // (screen y down; the world's +y is up, view: render.js Y)
const padWrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
function padCtl(s, x = {}) {   // pure: a pad's state s → { c: the held controls it gives, act: whether it does anything } — x.foot: walking (x.heading: the
  // figure's), x.easy: the easy mode's stick as the pedals (view_latwe.js; x.v the car's speed, b/step); the presses (door, weapons, menu…) are padEdges'
  const b = s.b, c = {}; let act = false;
  if (x.foot) { const k = padStick(s.lx, s.ly);
    if (k.m > 0) { const d = padWrap(k.h - (x.heading || 0)); c.steer = padQ(padClamp(d / 16, -1, 1)); c.throttle = Math.abs(d) < PAD.aim ? 1 : 0; act = true; }   // (sim.js
    // walkStep: steer·min(16°, 4°·held steps) — never past the stick's direction; D992)
    c.sprint = b.RT > 0.5 || b.L3 > 0.5 ? 1 : 0; c.jump = b.B > 0.5 ? 1 : 0; }
  else { const st = padSteer(s.lx); let gas = padTrig(b.RT), brk = padTrig(b.LT);
    if (x.easy && !gas && !brk) { const e = padEasy(s.lx, s.ly, x.v || 0); gas = e.gas; brk = e.brk; }   // D993: the stick ↑ drives, ↓ brakes (easy only)
    if (st) c.steer = st; if (gas) c.throttle = 1; if (brk) c.back = 1; if (gas || brk) c.pedal = Math.max(gas, brk);
    c.brake = b.B > 0.5 ? 1 : 0; c.sprint = b.L3 > 0.5 ? 1 : 0; c.horn = b.Y > 0.5 ? 1 : 0; act = !!(st || gas || brk); }
  c.fire = b.X > 0.5 ? 1 : 0; c.next = b.RB > 0.5 || (x.foot && b.Y > 0.5) ? 1 : 0; c.prev = b.LB > 0.5 ? 1 : 0;
  for (const k of Object.keys(b)) if (b[k] > 0.5) act = true; return { c, act }; }
function padEasy(lx, ly, v) {   // pure: the easy mode's stick → { gas, brk } by its angle (D993): within PAD.cone of ↑ the gas (deeper further out),
  // of ↓ the brake; sideways the gas stays light below PAD.slow b/step (a slow U-turn on the stick alone: review — it coasted to a stop at |x| ≥ 0.75)
  const m = Math.hypot(lx, ly), h = Math.abs(Math.atan2(lx, -ly) / (Math.PI / 180)), z = { gas: 0, brk: 0 }; if (m < PAD.up) return z;
  const d = padQ(Math.min(1, (Math.min(1, m) - PAD.up) / (1 - PAD.up) * 0.6 + 0.4));
  if (h <= PAD.cone) z.gas = d; else if (h >= 180 - PAD.cone) z.brk = d; else if (h < 115 && v < PAD.slow) z.gas = 0.4;
  return z; }
function padEdges(s, was) {   // pure: the buttons pressed now and not the time before → their names (was: the last state's b, or null)
  const out = []; for (const k of Object.keys(s.b)) if (s.b[k] > 0.5 && !(was && was[k] > 0.5)) out.push(k); return out; }
function padMenuOpen() {   // a menu is up: the start screen, the Esc menu (zmenu), the whole map, the chat's line — the pad presses its keys
  try { if (typeof TITLE === 'object' && TITLE && TITLE.shown) return true; if (typeof MENU === 'object' && MENU && MENU.open) return true;
    if (typeof mapaIsOpen === 'function' && mapaIsOpen()) return true; } catch (e) { return false; } return false; }
function padKey(type, code) {   // one synthetic key event, as the keyboard sends it (view_mobile.js mobKey; the pages listen on window)
  if (typeof document !== 'object' || typeof KeyboardEvent !== 'function') return;
  const key = { Escape: 'Escape', Enter: 'Enter', KeyM: 'm', KeyE: 'e' }[code] || code;
  (document.body || document).dispatchEvent(new KeyboardEvent(type, { code, key, bubbles: true, cancelable: true })); }
const padTap = (code) => { padKey('keydown', code); padKey('keyup', code); };
function padSlot(k) { return PAD.slots[k] || (PAD.slots[k] = { gp: null, s: null, was: null, cnt: { door: 0, fire: 0, horn: 0, next: 0, prev: 0, tap: 0, job: 0 },
  nav: null, feel: null, rumbleT: 0 }); }
function padList() {   // the connected pads, in their index's order (a stub in the tests: navigator.getGamepads replaced)
  let L = []; try { L = typeof navigator === 'object' && navigator.getGamepads ? Array.from(navigator.getGamepads() || []) : []; } catch (e) { L = []; }
  return L.filter((gp) => gp && gp.connected !== false && gp.buttons && gp.axes); }
function padPoll() {   // once per call: each slot's pad and state (slot 0 the first pad, slot 1 the second)
  const L = padList(); for (let k = 0; k < Math.max(L.length, PAD.slots.length); k++) { const S = padSlot(k); S.gp = L[k] || null;
    S.was = S.s ? S.s.b : null; S.s = S.gp ? padRead(S.gp, S.raw || (S.raw = {})) : null; if (!S.gp) S.raw = null; }
  return L.length; }
function padNav(S, s, now) {   // a menu: the d-pad and the stick press the menu's keys (held: repeated), A Enter, B and START Esc
  const dir = s.b.UP > 0.5 || s.ly < -0.6 ? 'ArrowUp' : s.b.DOWN > 0.5 || s.ly > 0.6 ? 'ArrowDown' : s.b.LEFT > 0.5 || s.lx < -0.6 ? 'ArrowLeft'
    : s.b.RIGHT > 0.5 || s.lx > 0.6 ? 'ArrowRight' : null;
  if (!dir) S.nav = null; else if (!S.nav || S.nav.k !== dir) { S.nav = { k: dir, t: now + PAD.nav.rep * 1000 }; padTap(dir); }
  else if (now >= S.nav.t) { S.nav.t = now + PAD.nav.rep2 * 1000; padTap(dir); }
  for (const e of padEdges(s, S.was)) { if (e === 'A') padTap('Enter'); else if (e === 'B' || e === 'START') padTap('Escape'); } }
function padCnt(c, S, net) {   // the controls c with the pad's counters on them — ALWAYS, a pad or none, a menu or the game (review must-fix: the door's count
  // fell back when the pad went or a menu opened and rose again after — sim.js doorPresses took both as presses; the room keeps the highest seen)
  const o = { ...c }; if (S.cnt.door || c.door != null) o.door = (c.door || 0) + S.cnt.door;
  if (net) for (const a of ['fire', 'horn', 'next', 'prev', 'tap']) if (S.cnt[a]) o[a] = (c[a] || 0) + S.cnt[a];
  return o; }
function padFlight(S, s, ed) {   // the start's flight (view_intro.js) is up → true; a button, a trigger or the stick past its dead zone ends it (Z426's
  // driving key: here every pad input — DOWOLNY KLAWISZ — POMIŃ), never before its guard; meanwhile the pad drives nothing (review: blind at 148 km/h)
  const I = typeof INTRO === 'object' && INTRO ? INTRO.st : null; if (!I) return false;
  const now = typeof performance === 'object' ? performance.now() : 0, move = Math.hypot(s.lx, s.ly) > PAD.dz || padTrig(s.b.RT) > 0 || padTrig(s.b.LT) > 0;
  if ((ed.length || move) && now - I.at >= (INTRO.guard || 0) && typeof introStop === 'function') introStop('pominięty'); return true; }
const padHumans = () => typeof W === 'object' && !!W && !!W.players && W.players.filter((Q) => !Q.bot).length >= 2;   // someone to read a quick line
// (a network room or DWÓCH GRACZY — solo nobody reads it, and the uncle's feed is no place for a kid's d-pad: review)
function padMix(c, k = 0, P = null, net = false) {   // the pad of slot k over the keys' controls c (P: the player — his car or his walk) → the controls
  // (net: the network page — door, fire, horn and the weapons are rising counters there, room.mjs ACTIONS; solo held keys)
  const S = padSlot(k); S.an = false; if (!S.s) return padCnt(c, S, net);
  const s = S.s, now = typeof performance === 'object' ? performance.now() : 0, ed = padEdges(s, S.was);
  if (padMenuOpen()) { if (k === 0) { padNav(S, s, now); if (ed.length || s.b.UP > 0.5 || s.b.DOWN > 0.5) padSeen(s.fam); } return padCnt(c, S, net); }   // (a menu:
  // the first pad presses its keys, no pad drives behind it)
  S.nav = null; const stk = Math.hypot(s.lx, s.ly) > PAD.dz;   // (the stick past its dead zone is pad use too: a kid who only pushes it up — recheck)
  if (k === 0 && padFlight(S, s, ed)) { if (ed.length || stk) padSeen(s.fam); return padCnt(c, S, net); }
  const foot = !!(P && P.foot), heading = foot ? P.foot.heading : 0, v = !foot && P && P.car && P.car.st ? Math.abs(P.car.st.v) : 0;
  const { c: p, act } = padCtl(s, { foot, heading, v, easy: typeof latweOn === 'function' && latweOn() }); S.an = !foot && !!p.steer;   // (an: the stick steers — view_latwe.js)
  if (act || ed.length || stk) padSeen(s.fam);
  if (k === 0) { if (ed.includes('START')) padTap('Escape'); if (ed.includes('SELECT')) padTap('KeyM'); if (ed.includes('R3')) padTap('KeyK');   // (Z481, D1297: K)
    for (const d of ['UP', 'RIGHT', 'DOWN', 'LEFT']) { if (!ed.includes(d) || (typeof latweModal === 'function' && latweModal(d))) continue;
      if (padHumans() && typeof czatSend === 'function') czatSend(PADCHAT[d]); } }
  // (the easy mode's question takes the d-pad first: view_latwe.js)
  if (ed.includes('A')) S.cnt.door++; if (ed.includes('X')) S.cnt.tap++;
  if (net) { if (p.fire) S.cnt.fire++; for (const [e, q] of [['RB', 'next'], ['LB', 'prev']]) if (ed.includes(e)) S.cnt[q]++;
    if (ed.includes('Y')) S.cnt[foot ? 'next' : 'horn']++; }
  const o = padCnt(c, S, net), keyDrive = !!(c.throttle || c.back);
  if (p.steer) o.steer = p.steer;
  if (foot) { if (p.throttle != null) { o.throttle = Math.max(c.throttle || 0, p.throttle); if (p.steer == null) o.steer = c.steer; } }
  else { if (p.throttle) o.throttle = 1; if (p.back) o.back = 1; if (p.pedal != null && !keyDrive) o.pedal = p.pedal; }
  for (const h of ['brake', 'sprint', 'jump']) if (p[h]) o[h] = 1;
  if (!net) for (const h of ['fire', 'horn', 'next', 'prev']) if (p[h]) o[h] = 1;
  padFeel(S, P, now); return o; }
function padSeen(fam) { if (PAD.src !== 'pad') { PAD.since = typeof performance === 'object' ? performance.now() : 0; padKeyLine(true); } PAD.src = 'pad'; PAD.fam = fam; }
function padKeyLine(pad) {   // the network page's line of keys (town.html #pasek-klawisze) — the keyboard's words: hidden while the hands are on a pad (review)
  const el = typeof document === 'object' && document.getElementById ? document.getElementById('pasek-klawisze') : null; if (el && el.style) el.style.display = pad ? 'none' : ''; }
function padFeel(S, P, now) {   // a rumble when your car hits something, when you are knocked down or shot — where the pad can (vibrationActuator)
  const V = P && P.car && P.car.st && !P.foot ? P.car : null, f = P && P.foot, cur = { v: V ? Math.abs(V.st.v) : 0, dmg: V ? V.dmg || 0 : 0, down: f && f.down > 0 ? 1 : 0,
    hp: P && typeof P.hp === 'number' ? P.hp : 100, dead: P && P.dead ? 1 : 0, car: V };
  const was = S.feel; S.feel = cur; if (!was || was.car !== cur.car) return;
  const hit = Math.max(was.v - cur.v > 0.06 ? Math.min(1, (was.v - cur.v) * 4) : 0, cur.dmg - was.dmg > 0.01 ? 0.6 : 0, cur.down > was.down ? 0.8 : 0,
    cur.hp < was.hp ? 0.5 : 0, cur.dead > was.dead ? 1 : 0);
  if (hit > 0) padRumble(S, hit, now); }
function padRumble(S, k, now) {   // → whether the pad was asked to (none can: false)
  const A = S.gp && S.gp.vibrationActuator; if (!A || typeof A.playEffect !== 'function' || now - S.rumbleT < PAD.rumbleGap) return false; S.rumbleT = now;
  try { const r = A.playEffect('dual-rumble', { duration: Math.round(120 + 220 * k), strongMagnitude: padClamp(k, 0.2, 1), weakMagnitude: padClamp(k * 0.8, 0.15, 1) });
    if (r && typeof r.catch === 'function') r.catch(() => {}); } catch (e) { return false; }   // (a pad that says it can and then cannot: quiet)
  return true; }
function padHook(c, k = 0, P = null, net = false, dt) {   // ui.js ctlNow / ctlSplit, town_demo.mjs controlsNow: the pads, then the easy mode (view_latwe.js)
  if (k === 0) { padPoll(); if (!net) padSplitKey(); } c = padMix(c, k, P, net); return typeof latweCtl === 'function' ? latweCtl(c, k, P, dt) : c; }
function padSplitKey() {   // the second pad's START: DWÓCH GRACZY in or out (ui.js frame reads the box), split or not
  const S = PAD.slots[1]; if (!S || !S.s || !padEdges(S.s, S.was).includes('START') || typeof document !== 'object') return false;
  const o = document.getElementById('opt-split'); if (o) o.checked = !o.checked; return !!o; }
if (typeof addEventListener === 'function' && typeof document === 'object') {   // the keys' hints again at the first real key (not one this module made)
  addEventListener('keydown', (e) => { if (e.isTrusted && PAD.src !== 'keys') { PAD.src = 'keys'; PAD.since = performance.now(); padKeyLine(false); } }, true);
  addEventListener('gamepadconnected', (e) => { if (e.gamepad) PAD.fam = padFam(e.gamepad.id); }); }
