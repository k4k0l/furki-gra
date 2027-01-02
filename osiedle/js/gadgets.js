// @furki rank=920 core
// @furki export=GADGETS,GADGET,gadgetKit,launchGadget,gadgetIn,gadgetEnd,stepNades,wtypes,DRONEFAR
// furki sandbox — Z189 (Michał 5.12: „Specjalna broń — dron FPV! Którym lata się nad planszą i dron zrzuca granaty! Analogicznie mały zdalnie
// sterowany samochodzik z bombą — przejeżdża pod samochodami i można go zdetonować!”, OWN): two special weapons in the weapon cycle (the
// weapon keys). The FPV drone: fire launches it from your hand; your move keys fly it — fast and high over everything (no car, no wall stops
// it; its shadow on the ground; the camera on it); fire drops a grenade that falls `fuse` steps and bursts where it lands (a roof — on the
// roof); a battery and a range from you; the weapon key or a flat battery gives control back (the drone comes down and is gone). The RC car:
// fire sets it down at your feet; your keys drive it — low enough to pass under every car (none stops it), the walls and the map's edge do,
// the water drowns it; fire detonates it (a car bomb's blast); a battery and a range. While either is out your body stands where you left it
// and can be hit, knocked down, arrested — that ends it. A spent gadget comes back after `back` steps. The kit is the page's and the
// room's (ui.js, town.mjs: gadgetKit) — a bare newWorld has none, so the golden traces and every headless test press the weapon keys as
// before; GADGETS.on false: no kit, the weapon cycle as before.
const GADGETS = { on: true };
// Z247 (Michał 8.12: „dron FPV ma zdecydowanie za mały zasięg”, OWN): DRONEFAR — the drone reaches 40 b from the body, 2.5 times the 16 b of v206.
// The view at the default zoom is about 8 b wide, so 16 b was two screens — one block of the town (320 × 320 b); 40 b is five screens, two or
// three blocks. At full speed (0.18 b a step) the edge is 222 steps out, under half of the 460 steps of battery, so the battery still ends a
// long flight. The signal's edge stays: the drone is held at the range, the bar says so, the picture breaks up over its last 20%
// (view_gadgets.js). The traffic and the people never appear in, nor vanish from, the drone's camera (traffic_spawn.js outOfSight).
const DRONEFAR = { range: 40, weak: 0.8 };
const GADGET = { types: ['drone', 'rc'], kit: { drone: 1, rc: 1 }, back: 690,   // one of each; a spent one is back after 30 s (690 steps at 23/s)
  drone: { bat: 460, range: DRONEFAR.range, vmax: 0.18, acc: 0.02, drag: 0.93, turn: 7, nades: 3, fuse: 14, splash: 1.2, alt: 3, rise: 12 },   // 20 s of battery
  rc: { bat: 690, range: 18, vmax: 0.14, acc: 0.012, drag: 0.9, turn: 6, r: 0.07, splash: 1.8, L: 0.22, W: 0.13 } };   // 30 s; the blast as a car bomb
Object.assign(WEAPON, { drone: { name: 'dron FPV', every: 0, perCount: 1, kind: 'gadget', own: true },
  rc: { name: 'samochodzik RC z bombą', every: 0, perCount: 1, kind: 'gadget', own: true } });
const GNOCTL = { throttle: 0, brake: 0, steer: 0, back: 0, fire: 0, next: 0, prev: 0, gad: 1 };   // the body's keys while a gadget is out
const wtypes = (P) => { const b = BRON.on && !(P && P.bot) ? BRON.types : [];   // the weapon cycle (bots keep theirs: bot_map); M2 (D564): the new rows after the old
  return GADGETS.on && !(P && P.bot) ? CRATE.types.concat(b, GADGET.types) : b.length ? CRATE.types.concat(b) : CRATE.types; };
function gadgetKit(W, P) {   // the page's and the room's players get one of each (no bot); returns W
  if (!GADGETS.on) return W;
  for (const Q of P ? [P] : W.players || []) if (Q && Q.inv && !Q.bot) for (const k of GADGET.types) Q.inv[k] = Math.max(Q.inv[k] || 0, GADGET.kit[k]);
  return W; }
function launchGadget(W, P) {   // weapons.js fire: the drone up from your hand, the RC car down at your feet
  const k = P.weapon, f = P.foot, G = GADGET[k];
  if (!GADGETS.on || !G || !f || P.gadget || !(P.inv[k] > 0) || f.ride || f.swim || f.stair || f.climb || f.fall || f.hop || (k === 'rc' && f.roof)) return false;
  const a = f.heading * D2R; let x = f.x, y = f.y;
  if (k === 'rc') { [x, y] = pushOutFixed(x + Math.sin(a) * 0.2, y + Math.cos(a) * 0.2, G.r); if (inWater(x, y)) return false; }
  const g = { pid: P.id, k, x, y, px: x, py: y, h: f.heading, v: 0, t: 0, bat: G.bat, nades: k === 'drone' ? G.nades : 0, alt: 0, lay: f.lay };
  (W.gad || (W.gad = [])).push(g); P.gadget = g; P.inv[k] -= 1; P.gEdge = true; P.fireLock = true; f.walking = false;
  W.sfx.push({ type: 'hop' });
  event(W, 'pick', k === 'drone' ? `dron w powietrzu: klawisze ruchu sterują, ogień zrzuca granat (${G.nades}), klawisz broni — wracasz do siebie`
    : 'samochodzik RC jedzie: klawisze ruchu sterują, ogień — DETONACJA, klawisz broni — wracasz do siebie', P.id);
  return true; }
function gadgetEnd(W, P, why) {   // control back to the body; the gadget is spent (it comes back after GADGET.back)
  const g = P.gadget; P.gadget = null; if (!g) return; W.gad = (W.gad || []).filter((q) => q !== g); P.fireLock = true;
  (P.gadBack || (P.gadBack = {}))[g.k] = W.cycle + GADGET.back; if (why) event(W, 'door', why, P.id);
  if (P.weapon === g.k && !(P.inv[g.k] > 0)) switchWeapon(W, 1, P); }
function gadgetIn(W, c, P) {   // sim.js playerIn: the keys fly the drone or drive the RC car; the body gets none
  const g = P.gadget; if (!g || !W.gad || !W.gad.includes(g)) { P.gadget = null; return c; }
  const drone = g.k === 'drone', G = GADGET[g.k], f = P.foot;
  if (!f || P.dead || P.busted || P.entering || P.cuff || f.down > 0 || f.swim) {
    gadgetEnd(W, P, drone ? 'dron spada — pilot nie trzyma drążków' : 'samochodzik staje — pilot nie trzyma drążków'); return GNOCTL; }
  const press = !!c.fire && !P.gEdge, sw = !!(c.next || c.prev) && !P.lastSwitch; P.gEdge = !!c.fire; P.lastSwitch = c.next || c.prev ? 1 : 0;
  g.px = g.x; g.py = g.y; g.t++; g.bat--; if (drone) g.alt = Math.min(G.alt, (g.t / G.rise) * G.alt);
  const mv = (c.throttle ? 1 : 0) - (c.back ? 1 : 0), st = c.steer || 0;
  g.h = (g.h + st * G.turn * (drone ? 1 : Math.min(1, Math.abs(g.v) / 0.04) * (g.v < 0 ? -1 : 1)) + 360) % 360;   // (the car turns only rolling)
  g.v = clamp(g.v * (mv ? 1 : G.drag) + mv * G.acc, -G.vmax / 2, G.vmax); if (Math.abs(g.v) < 1e-4) g.v = 0;
  const a = g.h * D2R; let x = g.x + Math.sin(a) * g.v, y = g.y + Math.cos(a) * g.v;
  const d = Math.hypot(x - f.x, y - f.y);
  if (d > G.range) { x = f.x + (x - f.x) * G.range / d; y = f.y + (y - f.y) * G.range / d; g.v *= 0.5;   // the signal's edge
    if (!g.edge) event(W, 'door', `${drone ? 'dron' : 'samochodzik'} na granicy zasięgu (${G.range} b od Ciebie)`, P.id); g.edge = true; } else if (d < G.range - 1) g.edge = false;
  x = clamp(x, 0.1, WW - 0.1); y = clamp(y, 0.1, WH - 0.1);
  if (!drone) { const [qx, qy] = pushOutFixed(x, y, G.r); if (Math.abs(qx - x) + Math.abs(qy - y) > 1e-6) { g.v *= 0.4; if (Math.abs(g.v) > 0.02) W.sfx.push({ type: 'scrape' }); }
    x = qx; y = qy; }   // walls stop it; cars never do — it passes under them
  g.x = x; g.y = y;
  if (!drone && inWater(x, y)) { W.sfx.push({ type: 'splash' }); gadgetEnd(W, P, 'samochodzik wpadł do wody — po bombie'); return GNOCTL; }
  if (press && drone && g.nades > 0) { g.nades--; (W.nades || (W.nades = [])).push({ x, y, vx: Math.sin(a) * g.v * 0.5, vy: Math.cos(a) * g.v * 0.5, t: G.fuse, pid: P.id, z0: g.alt });
    W.sfx.push({ type: 'scrape' }); event(W, 'pick', g.nades ? `granat leci — zostały ${g.nades}` : 'ostatni granat — klawisz broni sprowadza drona', P.id); }
  else if (press && !drone) { blast(W, x, y, G.splash, P, levelOf(x, y, g.lay), G); gadgetEnd(W, P, 'BUM — samochodzik zdetonowany'); return GNOCTL; }
  if (g.bat <= 0) { W.sfx.push({ type: 'knock' }); if (drone) W.flashes.push({ x, y, r: 0.3, a: 0.4, t: 4 });
    gadgetEnd(W, P, drone ? 'bateria drona padła — dron spada' : 'bateria samochodzika padła — staje'); return GNOCTL; }
  if (sw) gadgetEnd(W, P, drone ? 'dron ląduje — sterujesz znowu sobą' : 'zostawiasz samochodzik — sterujesz znowu sobą');
  return GNOCTL; }
function gadgetWeapons(W, c, P) {   // weapons.js stepWeapons: a spent gadget comes back; while one is out (or ended this step) the trigger was its
  if (P.gadBack) for (const k of GADGET.types) if (P.gadBack[k] != null && W.cycle >= P.gadBack[k]) { delete P.gadBack[k];
    if (P.inv[k] != null && P.inv[k] < GADGET.kit[k]) { P.inv[k]++; event(W, 'pick', `${WEAPON[k].name} znowu gotowy`, P.id); } }   // (after an arrest: taken)
  if (!c || !c.gad) return false; if (P.cool > 0) P.cool--; return true; }
const nadeZ = (x, y) => (FIXED.some((F) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) ? Math.max(1, roofH(x, y)) : groundZ(x, y));   // on a roof: up there
function stepNades(W) {   // weapons.js stepShots: the drone's grenades fall and burst; a gadget whose pilot left is gone
  if (W.gad && W.gad.length) W.gad = W.gad.filter((g) => { const P = W.players.find((Q) => Q.id === g.pid); return P && P.gadget === g; });
  if (!W.nades || !W.nades.length) return;
  for (const n of W.nades) { n.x = clamp(n.x + n.vx, 0.1, WW - 0.1); n.y = clamp(n.y + n.vy, 0.1, WH - 0.1); n.vx *= 0.8; n.vy *= 0.8;
    if (--n.t <= 0) blast(W, n.x, n.y, GADGET.drone.splash, W.players.find((Q) => Q.id === n.pid) || null, nadeZ(n.x, n.y), GADGET.drone); }
  W.nades = W.nades.filter((n) => n.t > 0); }
