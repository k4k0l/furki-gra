// @furki rank=1032 core
// @furki export=ODR,ODRODZ,odrOn,odrPoints,odrPick,odrRespawn,odrJoin,odrDies,odrShield,odrShieldStart,odrLeft,stepOdrodz
// @furki switch=ODR url=odrodzenie default=on z=Z392 d=D760,D761 v=v266 — ODR=0: a network guest joins at D351's walker, a player comes back
// @furki switch=ODR — on the pavement next to where he died (Z34), with no protection (v265)
// @furki phase=stepOdrodz | F0 po sterowaniu | oba | Z392 (zspawn, D761): ochrona po odrodzeniu — mija z czasem, kończy ją strzał albo jazda
// furki — Z392 (Michał 25.12 18:32, on D351: „Koło gospodarza? Trzeba robić jakiś przechodni spawn point, bo jeśli ktoś zabije kogoś na starcie
// i tam zostanie - może go zabijać w nieskończoność.”; zspawn, D760–D761, OWN). Safe spawning for the network game:
//   ODRODZ[id] — a SPAWN POINT of a board (data): plansza, dzielnica (its district's name), at (an anchor in the district). The point itself is
//                the nearest pavement spot to the anchor (odrPoints: on a lot's walking ring, ≥ ODR.corner from its corners — never in a junction,
//                on a pavement, out of every building, tree and post, ≥ ODR.water from the water, never on a ramp), facing along the pavement
//                the way with more room. Worked out once a board from its data, nothing random.
//   odrPick — where a player is born: of the points free now (no car standing there, room to walk off) the first by: out of every other living
//                player's sight (the widest frame a player sees, ODR.sight), no death within ODR.deathR in the last ODR.recent steps, not used
//                in the last ODR.rot steps (the rotation; never his own last point while another is free), ≥ ODR.near b from everyone, then
//                the nearest such to the others — out of their sight and reach, not exiled to the board's far end (the play stays in the town).
//                The host decides it (a pure function of the world): the guests are told where he is, as ever.
//   Protection (D761): ODR.chron steps after he is born (a guest joining, every comeback after death) no death reaches him (collide.js
//                playerDies asks odrDies), no player's shot, fist nor weapon's effect hurts him (weapons.js pvpHit, the fist; skutki.js),
//                his health stays full and a knock-down does not keep him down; it ends early the step he fires or gets into a car. The
//                guests are told who is protected (NETF och) — everyone sees him blink (view_odrodzenie.js).
// When: in a network room (W.netRoom) or with two or more people in one world (not bots); the solo game — alone or with its bots — comes back
// as Z34 and keeps its traces. A guest joining an empty room (the host himself) is born as before (town.mjs spawnAt: the start).
const ODR = { on: CITYSW('odrodzenie', typeof FURKI_ODR !== 'undefined' ? FURKI_ODR : true), chron: 69, sight: [9.1, 7.6], deathR: 8, recent: 1400,
  rot: 1600, near: 14, apart: 0.8, corner: 1.4, clear: 0.28, water: 2.5, room: 3, carR: 1.6, step: 0.25 };   // (chron 69 steps: 3 s at 23/s; sight: town.mjs VIEW — 12.1 × 9.13 b
// at the highest camera — halves plus its 3 b margin; room: a player born there walks this far along the pavement before he meets anything)
const ODRODZ = {   // the boards' spawn points — one to three a district, spread over the board (anchors: near the district's middle, by a street)
  osiedle_pn_zach: { plansza: 'osiedle', dzielnica: 'Osiedle — północny zachód', at: [8, 32] },
  osiedle_pn_wsch: { plansza: 'osiedle', dzielnica: 'Osiedle — północny wschód', at: [40, 32] },
  osiedle_pd_zach: { plansza: 'osiedle', dzielnica: 'Osiedle — południowy zachód', at: [8, 4] },
  osiedle_pd_wsch: { plansza: 'osiedle', dzielnica: 'Osiedle — południowy wschód', at: [40, 4] },
  zatoka_nadmorze: { plansza: 'zatoka', dzielnica: 'Nadmorze', at: [216, 160] },
  zatoka_srodmiescie: { plansza: 'zatoka', dzielnica: 'Śródmieście', at: [240, 250] },
  zatoka_starowka: { plansza: 'zatoka', dzielnica: 'Starówka', at: [142, 246] },
  zatoka_blokowisko: { plansza: 'zatoka', dzielnica: 'Blokowisko', at: [98, 156] },
  zatoka_ogrody: { plansza: 'zatoka', dzielnica: 'Ogrody', at: [60, 250] },
  zatoka_zaklady: { plansza: 'zatoka', dzielnica: 'Zakłady', at: [70, 60] },
  zatoka_port: { plansza: 'zatoka', dzielnica: 'Stary Port', at: [220, 60] },
  zatoka_wies: { plansza: 'zatoka', dzielnica: 'Wieś Kościelna', at: [110, 352] },
  zatoka_nadmorze_2: { plansza: 'zatoka', dzielnica: 'Nadmorze', at: [190, 137] }, zatoka_nadmorze_3: { plansza: 'zatoka', dzielnica: 'Nadmorze', at: [230, 182] },
  zatoka_srodmiescie_2: { plansza: 'zatoka', dzielnica: 'Śródmieście', at: [275, 272] }, zatoka_srodmiescie_3: { plansza: 'zatoka', dzielnica: 'Śródmieście', at: [205, 277] },
  zatoka_starowka_2: { plansza: 'zatoka', dzielnica: 'Starówka', at: [170, 217] }, zatoka_starowka_3: { plansza: 'zatoka', dzielnica: 'Starówka', at: [145, 282] },
  zatoka_blokowisko_2: { plansza: 'zatoka', dzielnica: 'Blokowisko', at: [35, 157] }, zatoka_blokowisko_3: { plansza: 'zatoka', dzielnica: 'Blokowisko', at: [120, 137] },
  zatoka_ogrody_2: { plansza: 'zatoka', dzielnica: 'Ogrody', at: [25, 232] }, zatoka_ogrody_3: { plansza: 'zatoka', dzielnica: 'Ogrody', at: [20, 272] },
  zatoka_zaklady_2: { plansza: 'zatoka', dzielnica: 'Zakłady', at: [110, 87] }, zatoka_zaklady_3: { plansza: 'zatoka', dzielnica: 'Zakłady', at: [10, 97] },
  zatoka_port_2: { plansza: 'zatoka', dzielnica: 'Stary Port', at: [215, 97] }, zatoka_port_3: { plansza: 'zatoka', dzielnica: 'Stary Port', at: [175, 72] },
  zatoka_wies_2: { plansza: 'zatoka', dzielnica: 'Wieś Kościelna', at: [200, 357] }, zatoka_wies_3: { plansza: 'zatoka', dzielnica: 'Wieś Kościelna', at: [15, 422] },
  miasto_blokowisko: { plansza: 'miasto', dzielnica: 'Blokowisko', at: [64, 136] },
  miasto_srodmiescie: { plansza: 'miasto', dzielnica: 'Śródmieście', at: [200, 192] },
  miasto_ogrody: { plansza: 'miasto', dzielnica: 'Ogrody', at: [64, 216] },
  miasto_zaklady: { plansza: 'miasto', dzielnica: 'Zakłady', at: [64, 48] },
  miasto_port: { plansza: 'miasto', dzielnica: 'Stary Port', at: [200, 64] },
  wies_wies: { plansza: 'wies', dzielnica: 'Wieś', at: [68, 64] },
  wies_plac: { plansza: 'wies', dzielnica: 'Plac Kościelny', at: [98, 64] },
  wies_gospodarstwo: { plansza: 'wies', dzielnica: 'Gospodarstwo', at: [68, 32] } };
let ODRC = null;   // this board's points, worked out once: [{ id, row, x, y, h }]
let ODRF = null;   // (the buildings, trees and posts near the anchor being resolved — odrSpot; else all of FIXED)
const odrFree = (x, y) => !(ODRF || FIXED).some((F) => x > F.x0 - ODR.clear && x < F.x1 + ODR.clear && y > F.y0 - ODR.clear && y < F.y1 + ODR.clear);
function odrDry(x, y) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (inWater(x + Math.sin(a) * ODR.water, y + Math.cos(a) * ODR.water)) return false; }
  return !inWater(x, y) && !(typeof rampUp === 'function' && rampUp(x, y)) && !(typeof inViaSquare === 'function' && MAPCAP.city && inViaSquare(x, y)); }
function odrRoom(x, y, ux, uy) { for (let d = ODR.step; d <= ODR.room; d += ODR.step) { const px = x + ux * d, py = y + uy * d; if (!odrFree(px, py) || !odrDry(px, py)) return d; }
  return ODR.room + 1; }
function odrSpot(ax, ay) {   // the nearest good pavement spot to an anchor: { x, y, h } or null — looked for within 30 b, then 90 b, then anywhere
  // (only the lots and FIXED that near: the nearest within R is the nearest of all; the whole board at once took 0.8–3.8 s)
  for (const R of [30, 90, 1e9]) { let best = null; ODRF = R < 1e8 ? FIXED.filter((F) => F.x1 > ax - R - 4 && F.x0 < ax + R + 4 && F.y1 > ay - R - 4 && F.y0 < ay + R + 4) : null;
    for (const l of LOTS) { if (l.x1 < ax - R - 1 || l.x0 > ax + R + 1 || l.y1 < ay - R - 1 || l.y0 > ay + R + 1) continue; const rg = ringOf(l);
      for (let e = 0; e < 4; e++) { const a = rg[e], b = rg[(e + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2 * ODR.corner + 0.5) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        for (let s = ODR.corner; s <= L - ODR.corner; s += ODR.step) { const x = a[0] + ux * s, y = a[1] + uy * s, d = Math.hypot(x - ax, y - ay); if (d > R || (best && d >= best.d)) continue;
          if (!odrFree(x, y) || !odrDry(x, y) || (typeof onPavement === 'function' && MAPCAP.city && !onPavement(x, y))) continue;
          const f = odrRoom(x, y, ux, uy), r = odrRoom(x, y, -ux, -uy); if (Math.max(f, r) <= ODR.room) continue;
          const fw = f >= r, hx = fw ? ux : -ux, hy = fw ? uy : -uy; best = { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, h: Math.round(Math.atan2(hx, hy) / D2R), d }; } } }
    ODRF = null; if (best) return best; }
  return null; }
function odrPoints() {   // this board's spawn points (ODRODZ rows of this board resolved to their spots; a row with no good spot near it — none)
  const id = MAPNOW ? MAPNOW.id : 'osiedle'; if (ODRC && ODRC.id === id) return ODRC.list; const list = [];
  for (const [k, row] of Object.entries(ODRODZ)) { if (row.plansza !== id) continue; const s = odrSpot(row.at[0], row.at[1]); if (s) list.push({ id: k, row, x: s.x, y: s.y, h: s.h }); }
  ODRC = { id, list }; return list; }
const odrOn = (W) => !!(ODR.on && W && (W.netRoom || W.players.filter((Q) => !Q.bot).length > 1));
const odrState = (W) => W.odr || (W.odr = { deaths: [], used: {}, last: {} });
function odrSeen(W, x, y, P) { for (const Q of W.players) { if (Q === P || Q.dead) continue; const q = posOf(W, Q); if (!q) continue;
  const cx = q.x + ((Q.cam && Q.cam.LE) || 0), cy = q.y + ((Q.cam && Q.cam.LN) || 0); if (Math.abs(x - cx) < ODR.sight[0] && Math.abs(y - cy) < ODR.sight[1]) return true; }
  return false; }
function odrWalks(W, x, y, h) {   // room to walk off now (the game's own push: buildings, posts, the cars standing there — sim.js pushOutCircle)
  const sx = Math.sin(h * D2R) * WALK, sy = Math.cos(h * D2R) * WALK; let px = x, py = y;
  for (let i = 0; i < 40; i++) { const [nx, ny] = pushOutCircle(px + sx, py + sy, 0.1, W); if (Math.hypot(nx - px, ny - py) < 0.9 * WALK || inWater(nx, ny)) return false; px = nx; py = ny; }
  return true; }
function odrPick(W, P) {   // the spawn point for player P (null: none fits — the caller keeps its old way) → { x, y, h, id }
  const L = odrPoints(); if (!L.length) return null; const S = odrState(W), c = W.cycle || 0, mine = P ? S.last[P.id] : null;
  const others = W.players.filter((Q) => Q !== P && !Q.dead).map((Q) => posOf(W, Q)).filter(Boolean), K = [];
  for (const q of L) { const seen = odrSeen(W, q.x, q.y, P) ? 1 : 0, dead = S.deaths.some((e) => c - e.c < ODR.recent && Math.hypot(e.x - q.x, e.y - q.y) < ODR.deathR) ? 1 : 0;
    const used = (S.used[q.id] != null && c - S.used[q.id] < ODR.rot) || q.id === mine ? 1 : 0, far = others.length ? Math.min(...others.map((o) => Math.hypot(o.x - q.x, o.y - q.y))) : 0;
    K.push({ key: [others.length && far < ODR.apart ? 1 : 0, seen, dead, used, others.length && far < ODR.near ? 1 : 0, far], q }); }
  K.sort((a, b) => (odrLess(a.key, b.key) ? -1 : odrLess(b.key, a.key) ? 1 : 0)); let best = null;   // (the best first; the costly checks only until one fits)
  for (const o of K) { const q = o.q; if (W.veh.some((V) => V.sinkT == null && Math.hypot(V.st.x - q.x, V.st.y - q.y) < (V.t.L || 1) / 2 + ODR.carR)) continue;
    const h = odrWalks(W, q.x, q.y, q.h) ? q.h : odrWalks(W, q.x, q.y, q.h + 180) ? (q.h + 180) % 360 : null; if (h != null) { best = { key: o.key, q, h }; break; } }
  if (!best) return null; S.used[best.q.id] = c; if (P) S.last[P.id] = best.q.id; let { x, y } = best.q;
  if (best.key[0]) for (let d = 0.8; d <= 4; d += 0.8) { const nx = best.q.x + Math.sin(best.h * D2R) * d, ny = best.q.y + Math.cos(best.h * D2R) * d;   // (every point taken —
    if (odrFree(nx, ny) && odrDry(nx, ny) && others.every((o) => Math.hypot(o.x - nx, o.y - ny) >= ODR.apart)) { x = nx; y = ny; break; } }   // a step along it, never on him)
  return { x, y, h: best.h, id: best.q.id, seen: !!best.key[1] }; }
function odrLess(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; }
function odrShieldStart(W, P) { P.ochr = (W.cycle || 0) + ODR.chron; }
const odrShield = (W, P) => !!(P && P.ochr > (W.cycle || 0));
const odrLeft = (W, P) => (odrShield(W, P) ? P.ochr - (W.cycle || 0) : 0);   // steps of protection left
function odrJoin(W) {   // town.mjs join: a guest's spawn point (null: nobody else living in the room — the host himself, born as before)
  if (!ODR.on || !W.players.some((Q) => !Q.dead)) return null; const o = odrPick(W, null); return o ? [o.x, o.y, o.h] : null; }
function odrRespawn(W, P, at) {   // sim.js playerOut: his comeback after death — { x, y, h } on a spawn point, protected; null: as Z34 (solo, nothing fits)
  if (!odrOn(W)) return null; const o = odrPick(W, P); if (!o) return null; odrShieldStart(W, P);
  event(W, 'door', `wracasz na punkcie odrodzenia (${ODRODZ[o.id].dzielnica}) — przez 3 s nic Ci nie zrobią, strzał albo auto kończą ochronę`, P.id); return o; }
function odrDies(W, P) {   // collide.js playerDies: true — protected, he does not die; else his death is remembered by the spawn points (where, when)
  if (!P) return false; if (odrShield(W, P)) return true; if (!odrOn(W)) return false; const q = posOf(W, P), S = odrState(W);
  if (q) S.deaths.push({ x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10, c: W.cycle || 0 }); while (S.deaths.length > 16) S.deaths.shift(); return false; }
function stepOdrodz(W, cs) {   // sim.js tick, after the controls: protection runs out, a shot or a car ends it; while it lasts health full, never down
  for (const P of W.players) { if (!(P.ochr > 0)) continue; const c = cs && cs[P.id];
    if (!odrShield(W, P)) { P.ochr = 0; continue; }
    if ((c && (c.fire || c.tap)) || (P.car && !P.foot) || P.entering) { P.ochr = 0; event(W, 'door', 'ochrona po odrodzeniu się skończyła', P.id); continue; }
    P.hp = 100; if (P.foot && P.foot.down > 0) P.foot.down = 0; } }
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { if (W.odr && W.odr.last) delete W.odr.last[id]; });   // (Z231: his last spawn point goes with him — z231_soak)
if (typeof NETF === 'object') NETF.add({ key: 'och', at: 'shared', on: () => ODR.on, of: (W) => { const L = W.players.filter((P) => odrShield(W, P)).map((P) => [P.id, P.ochr]);
  return L.length ? L : null; }, send: (o) => o || [], apply: (W, d) => { const M = new Map(Array.isArray(d) ? d : []); for (const Q of W.players) Q.ochr = M.get(Q.id) || 0; } });
// (the protected players and the step it ends — the guest's copy blinks them; [] once when nobody is left protected)
