// The town through the room (CEL-MP MP2): the page. The host runs the town (town.mjs) and draws his own player in it; a guest rebuilds his
// part from the host's frames (replicate.mjs) and draws it with the same Osiedle drawing. Keys go out as numbered snapshots (session.mjs); the
// door, the shot and the horn as rising counters (a held trigger keeps counting). Under the picture: RTT, frame age, bytes a second.
// MP3.3: the guest sends one numbered input a beat and moves its own car or walk at once (predict.mjs); others are drawn 100 ms behind,
// smoothed in drawing only (smooth.mjs). ?test=1 — taps for the probes (window.__MP); &bot=<seed> — random keys instead of the keyboard.
import { Room, TICK_MS, RATE } from './room.mjs'; import { hostPeer, guestPeer } from './session.mjs'; import { DEFAULT_ICE } from './rtc.mjs';
import { startClock } from './clock.mjs'; import { SANDBOX } from './core.mjs'; import { GAME, PRESSES, fireHeld, controlsOf } from './keys.mjs';
import { wireLobby, normalCode, lobbyHere, NO_LOBBY } from './lobby.mjs';   // MP4: the room code through the relay, besides the manual codes
import { wireInvites } from './invite.mjs';   // Z151 (D111): the invitation link and the short answer, several invitations at once
import { NETMAPS, netMap, otherMap, mapUrl, wantedMap, STORE } from './netmap.mjs';   // Z117 slice 9: the estate or the big town
import { wireTrybuna } from './trybuna_page.mjs';   // Z311 (D416–D420): the stand — a spectator, the bots' scene, a match's record
const keep = (v) => { try { if (v === undefined) return localStorage.getItem(STORE); localStorage.setItem(STORE, v); } catch { return null; } return v; };
{ const to = wantedMap(location, keep()); if (to) { location.replace(to); await new Promise(() => {}); } }   // a bare address: the map played last
const SKIP = new Set(['ui.js', 'testapi.js']);   // Z109: sound.js too now (the network game had no sound)
async function loadTown() {   // the shim first (cv, g, W), then the sandbox's scripts in the page's order, drawing included
  const html = await (await fetch(SANDBOX)).text(), urls = [new URL('./town_shim.js', import.meta.url),
    ...[...html.matchAll(/<script\s+src="([^"]+\.js)"\s*><\/script>/g)].map(([, s]) => s).filter((s) => !SKIP.has(s.split('/').pop())).map((s) => new URL(s, SANDBOX))];
  const LD = window.FURKI_LADUJ = { n: urls.length, i: 0, done: false, where: 'GRĘ PRZEZ SIEĆ' };   // Z390 (D543): the loading screen (osiedle/js/view_ladowanie.js)
  for (const url of urls) { await new Promise((ok, no) => { const s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = () => no(new Error('Nie wczytano ' + url));
    document.head.appendChild(s); }); LD.i++; if (LD.on) LD.on(); }
}
const ladDone = () => { const LD = window.FURKI_LADUJ; if (LD && !LD.done) { LD.done = true; if (LD.on) LD.on(); } };   // Z390: the page is wired — the screen fades
await loadTown(); CPS = RATE; buildPatterns(); fit(); addEventListener('resize', fit);   // D44: seconds shown at the room's rate (D107: 23)
const { createTown, MAP } = await import('./town.mjs'), { guestWorld, applyView } = await import('./replicate.mjs'), HERE = netMap(MAP) || NETMAPS[0];
const { Predictor } = await import('./predict.mjs'), { Smoother } = await import('./smooth.mjs'), Q = new URLSearchParams(location.search);
if (!Q.get('test')) keep(MAP);   // (Z117 slice 9: this map is the one a bare address opens next time)
const MP = Q.get('test') ? (window.__MP = { pred: [], auth: {}, lat: [], key: null, drawn: [0, 0], jumps: 0, bot: +Q.get('bot') || 0, heard: {} }) : null;
if (MP) { const play = SND.play.bind(SND); SND.play = (e) => { MP.heard[e.type] = (MP.heard[e.type] || 0) + 1; play(e); }; }   // ?test=1: what was played
for (const t of ['keydown', 'pointerdown']) addEventListener(t, () => SND.init());   // Z109: the sound starts on a key or a click (the browser's rule)
function sounds(list, car, c) {   // Z109: this beat's sounds and the own engine, as the sandbox plays them (sound.js)
  for (const e of list) SND.play(e); if (SND.gear) SND.gear(car ? car.at : null, car ? car.t : null);   // Z353 (D510): its automatic's rpm (the prediction steps it)
  SND.update(car ? car.st.v : 0, c.throttle, car ? wrap(car.st.heading - car.st.phi) : 0, !!car,
    car && car.eng < 1 ? ENGINE.from + (1 - car.eng) / (1 - ENGINE.min) * (1 - ENGINE.from) : 0); }   // Z129: the damage back from its engine
const $ = (id) => document.getElementById(id), peers = new Set(), keys = new Set(), status = (t) => { $('status').textContent = t; invites?.say(t); };
let room, town, guest, myId, seq = 0, busy = 0, shown = -1, counts = { door: 0, fire: 0, horn: 0, next: 0, prev: 0, tap: 0, job: 0 }, rx = [], pred = null, smooth = null;
const tapped = new Set(), seen = {};   // keys pressed since the last beat (a short tap still counts once); host: the last input seen per guest
const ice = () => { const t = $('ice').value.trim(); return t ? JSON.parse(t) : DEFAULT_ICE; };
let lobby = null, invites = null;   // MP4 (wireLobby below): the relay sockets of this page; Z151 (wireInvites): the invitations
const TB = wireTrybuna({ $, status, Q, MAP, createTown, guestWorld, applyView, Smoother, mapUrl });   // Z311: before the invitations (a #j= link joins at once)
const players = () => [...peers].filter((p) => !p.widz).length;   // Z311: the links that take a seat (a spectator's never does)
function buttons() { const lj = !!lobby?.joining, inv = invites ? invites.count : 0; $('host').disabled = $('join').disabled = busy || !!room || !!guest || lj;
  $('offer').disabled = busy || !!guest || lj || (!!room && players() >= room.capacity - 1);   // Z151: ZAPROŚ GRACZA opens the room itself
  $('offer').title = room && players() >= room.capacity - 1 ? 'Pokój jest pełny (8 graczy).' : '';   // Z231 (D423): why it is grey (Z311: seats by players, spectators aside)
  $('room-new').disabled = busy || !!guest || lj || !!lobby?.hosting;
  $('room-join').disabled = busy || !!room || !!guest || lj; $('apply').disabled = busy || !inv; $('cancel').disabled = busy || !(inv || guest || lj);
  document.body.classList.toggle('prestart', !room && !guest && !lj && !inv && !lobby?.hosting && !TB.mode);   // Z260: the start panel until a room or an invitation
  $('addbot').disabled = busy || !room; $('netmap').disabled = busy || !!room || !!guest || lj; invites?.render(); }   // AI-B8: the host adds the
  // room's bots; Z117 slice 9: the map is chosen before the room opens
async function guard(run) { busy++; buttons(); try { await run(); } catch (err) { status(err.message); } finally { busy--; buttons(); } }   // (Z151: a count)
function action(id, run) { $(id).onclick = () => guard(run); }
const POLSAY = { mild: 'Policja: łagodna (wybrał gospodarz) — mandaty zamiast kajdanek.', full: 'Policja: pełna (wybrał gospodarz) — jak w grze solo.',
  off: 'Policja: wyłączona (wybrał gospodarz) — w mieście tylko radiowozy na pączki.' }; let polSaid = null;   // Z150: a guest is told the host's police mode once
function startHost() { town = createTown(7, { match: $('match').value || null, takeover: true, police: $('police').value, pogSeed: (Math.random() * 2147483647) | 0 });   // Z393 (D762): own weather
  room = new Room(town, 8);   // MP5; Z150
  TB.host(town, { seed: 7, map: MAP, opts: town.opts });   // Z311 (D419): the match's record from its first step (the host's own seat too)
  $('match').disabled = true; $('police').disabled = true;   // (the match and the police mode are chosen before the room starts)
  // AI-B8 (D104): a guest who drops keeps his seat — a bot drives it (the courier match: the estate only, town.mjs)
  myId = room.join(); W = town.world; status(`Prowadzisz grę ${HERE.where}. Możesz zaprosić znajomych.`);
  if (CHAT) czatNet('host', { me: () => myId, broadcast: (L) => { for (const p of peers) p.send('control', L); } }); }   // MG1 (Z313): the host's hub
const CHAT = typeof czatNet === 'function';   // MG1 (Z313, D290): the chat and the uncle (osiedle/js/view_czat.js) — the host relays every line
const ODEF = typeof odefHost === 'function' ? odefHost() : null;   // Z319 (D374): the object definitions over `control` (objdef.js; session.mjs)
const chatHooks = () => ({ ...(CHAT ? { say: (id, p) => czatFromGuest(id, p), joined: (id, link) => czatJoined(link), chat: (p) => czatHear(p),
  ...(typeof czatLeft === 'function' ? { left: (id) => czatLeft(id) } : {}) } : {}),   // Z231 (D422): his chat seat goes with him
  ...(ODEF ? { odefFor: (link) => ODEF.packet(town && town.world, link), odefSent: (link, p) => ODEF.sent(link, p), odef: (p) => odefAccept(p) } : {}) });
function hostLink() { const link = hostPeer(room, ice(), MAP, (reason) => { peers.delete(link); invites?.drop(link); status(reason); buttons(); }, { ...chatHooks(), ...TB.hostHooks() });
  peers.add(link); return link; }
const LAD = () => (typeof LADOWANIE === 'object' ? LADOWANIE : null);   // Z390 (D543): the joining guest's picture over the game until the host's first frame
function guestLink(seated) { W = null; myId = null; $('police').disabled = true; if (!TB.want) LAD()?.dolacz($('world'));   // (Z150: the host's mode, not
  // his; Z390: a spectator's picture comes by the stand's own way, trybuna_page.mjs — no joining picture for him)
  const link = guestPeer(ice(), MAP, (id) => { myId = id; if (MP) MP.id = id; if (TB.want) TB.seated(link); else status(`Grasz ${HERE.where} u gospodarza.`); if (seated) seated(); },
    (reason) => { guest = null; $('outgoing').value = ''; LAD()?.dolaczony(); const G = W && W.game; if (G && G.to && myId != null) {   // MP5: the host left — the match ends,
      G.over = G.over || { winner: null, why: 'host' }; status(`${reason} Koniec meczu — wynik na obrazie.`); }   // its last table stays on the picture
    else { myId = null; W = null; status(reason); } if (TB.mode === 'widz') TB.mode = null; invites?.left(); buttons(); }, { ...chatHooks(), ...(TB.want ? TB.guestHooks() : {}) }); guest = link;
  if (CHAT) czatNet('guest', { me: () => myId, send: (p) => (TB.want ? (TB.readOnly(), false) : link.send('control', p)) }); return link; }   // (Z311: a spectator reads only)
action('host', startHost);
action('addbot', () => { const id = town.addBot(), Q = town.world.players.find((P) => P.id === id);   // Z231 (D421): null — no free seat
  status(id == null ? 'Pokój jest pełny (8 graczy) — bot się nie zmieści.' : `W grze: ${Q ? Q.name : 'bot'}.`); });
action('cancel', () => { if (lobby?.joining && !guest) status('Anulowano dołączanie.'); lobby?.cancel(); invites?.cancelAll(); guest?.close(); $('outgoing').value = ''; });
const roomLink = () => (players() >= room.capacity - 1 ? null : hostLink());   // null: the room is full (Z311: spectators aside)
function elsewhere(text, hash) {   // Z117 slice 9: an invitation to the other map — this page loads itself on it, the code (or the room code) with it
  const o = !room && !guest && otherMap(text, MAP, location, hash); if (!o) return false;
  status(`To zaproszenie do gry ${netMap(o.map).where} — przestawiam mapę…`); keep(o.map); location.href = o.url; return true; }
lobby = wireLobby({ $, status, map: MAP, startHost: () => { if (!room) startHost(); }, hostLink: roomLink, guestLink, refresh: buttons, widz: () => TB.want, elsewhere });
invites = wireInvites({ $, status, map: MAP, startHost, hostLink: roomLink, guestLink, refresh: buttons, hosting: () => !!room, guesting: () => !!guest || !!lobby?.joining, run: guard,
  elsewhere: (text) => elsewhere(text), share: CITY ? 'Wbijaj do miasta w Furki:' : undefined, widz: () => TB.want });   // (the system share sheet's line: the town's own)
$('netmap').value = HERE.key; $('netmap').onchange = () => {   // Z117 slice 9: the map — another page load (maps.js reads it as the scripts load)
  if (room || guest) { $('netmap').value = HERE.key; return; } const id = $('netmap').value === HERE.key ? MAP : NETMAPS.find((m) => m.key === $('netmap').value).id;
  keep(id); location.href = mapUrl(id, location); };
if (CITY) { $('match').disabled = true; $('match').value = ''; $('match').title = 'Mecz kuriera jest tylko na osiedlu.'; }   // (MP5: the estate's courier)
buttons(); startPanel();
if (!lobbyHere()) { $('room-new').closest('p').style.display = 'none';   // Z269: no room service here — no UTWÓRZ POKÓJ / DOŁĄCZ that can only fail
  status('Załóż pokój (u góry) da link dla znajomego — on go otwiera, odsyła krótki kod, Ty go wklejasz (Ctrl+V).'); }
for (const type of ['keydown', 'keyup']) addEventListener(type, (e) => { if (e.target.matches('textarea, input[type=text]') || !GAME.includes(e.code)) return; e.preventDefault();
  if (type === 'keydown') { if (!e.repeat && PRESSES[e.code]) counts[PRESSES[e.code]]++; keys.add(e.code); tapped.add(e.code);   // Z110: keys.mjs
    if (MP && !e.repeat && /^Arrow/.test(e.code) && smooth) MP.key = { t: performance.now(), at: smooth.shown(performance.now()) }; } else keys.delete(e.code); });
addEventListener('blur', () => keys.clear());
const has = (c) => keys.has(c) || tapped.has(c);   // a key tapped since the last beat counts as held for one beat
let botR = 0, botC = null, botHold = 0;   // &bot: a seeded random walker or driver, as in mp3_predict_test
function botKeys() { const r = () => ((botR = (botR * 1103515245 + 12345) >>> 0) / 4294967296); if (!botR) botR = MP.bot;
  if (--botHold <= 0) { botHold = 10 + Math.floor(r() * 40); const u = r(); botC = { throttle: u < 0.7 ? 1 : 0, back: u > 0.92 ? 1 : 0, brake: 0,
    steer: r() < 0.45 ? (r() < 0.5 ? -1 : 1) : 0, sprint: r() < 0.3 ? 1 : 0, jump: r() < 0.05 ? 1 : 0 }; } return botC; }
function controlsNow() { if (fireHeld(has)) counts.fire++;   // a held trigger keeps counting: the machine gun fires every step
  const me = W && W.players.find((Q) => Q.id === myId);
  if (MP && MP.bot) return { ...botKeys(), ...counts };
  return controlsOf(has, !!(me && me.foot), counts); }
const ownPos = () => (pred && pred.car ? [pred.car.st.x, pred.car.st.y, pred.car.st.heading] : pred && pred.foot ? [pred.foot.x, pred.foot.y, pred.foot.heading] : null);
function update(steps) {
  if (TB.mode) { TB.update(steps, guest); return; }   // Z311: the stand draws and steps its own way (a spectator, the bots' scene, a record)
  if (room) { const c = controlsNow(), heard = []; tapped.clear();
    for (let i = 0; i < steps; i++) { prevPose = pose(); keepPose(W); room.input(myId, ++seq, c); room.step(); if (MP) tapHost();
      heard.push(...(town.lastSfx || []).filter((e) => e.to == null || e.to === myId)); }
    stepAt = performance.now(); for (const p of peers) if (!p.widz) p.publish(); for (const p of peers) if (p.widz) p.publish();   // (Z311: the players first)
    const me = W.players.find((X) => X.id === myId); sounds(heard, me && !me.foot ? me.car : null, c); }
  else if (guest && myId != null) { const now = performance.now(), c = controlsNow(), f = guest.replica.current; let corr = null; tapped.clear();
    if (f && LAD()?.join) LAD().dolaczony();   // Z390 (D543): the host's first frame — the joining picture goes
    if (f && f.tick !== shown) { shown = f.tick; if (!W || W.seed !== f.world.s) { W = guestWorld(f.world.s); W.seed = f.world.s; pred = new Predictor(W); smooth = new Smoother(); }
      const me = applyView(W, f.world, myId), was = ownPos(); rx.push([now, f.wire || JSON.stringify(f).length]); smooth.push(f, now); pred.rebase(me, f.world, f.ack);
      if (W.police !== polSaid) { polSaid = W.police; status(`Grasz ${HERE.where} u gospodarza. ${POLSAY[W.police]}`); }   // Z150: the host's police mode, told once
      // beside the seat's line (the browser probe: it replaced "Grasz…" — the guest could not tell he was in)
      const is = ownPos(); if (was && is) { corr = [was[0] - is[0], was[1] - is[1]]; if (MP && Math.hypot(...corr) > 1) MP.jumps++; } }
    if (guest.input(c, true) && pred) { pred.input(guest.seq, c); const p = ownPos(); smooth.ownAt(p, now, corr);
      if (MP && p && MP.pred.length < 30000) MP.pred.push([guest.seq, p[0], p[1]]); }
    sounds(guest.replica.heard.splice(0), pred && pred.car ? pred.car : null, c); }
}
function tapHost() {   // ?test=1 on the host: where each guest is after the input it just used (the probe compares the guest's prediction)
  for (const [id, p] of room.players) { if (id === myId || p.applied === seen[id]) continue; seen[id] = p.applied; const P = W.players.find((X) => X.id === id); if (!P) continue;
    const at = posOf(W, P), a = MP.auth[id] || (MP.auth[id] = []); if (a.length < 30000) a.push([p.applied, at.x, at.y]); }
}
let fps = [], rtt = null;   // RTT: WebRTC's own measure on the live candidate pair, once a second (the slowest guest for the host)
setInterval(async () => { const pcs = guest ? [guest.pc] : [...peers].map((p) => p.pc), rs = [];
  for (const pc of pcs) { try { (await pc.getStats()).forEach((s) => { if (s.type === 'candidate-pair' && s.state === 'succeeded' && s.currentRoundTripTime != null)
    rs.push(s.currentRoundTripTime * 1000); }); } catch (e) { /* closed */ } }
  rtt = rs.length ? Math.round(Math.max(...rs)) : null; }, 1000);
function startPanel() {   // Z260: the start panel's two buttons — Załóż pokój opens the room with an invitation (ZAPROŚ GRACZA: Z151, Z259's short code);
  // Dołącz takes a link or an invitation's code (Dołącz z zaproszenia) or a room code of the relay (DOŁĄCZ: MP4)
  const go = () => { const v = $('start-code').value.trim(); if (!v) { $('start-code').focus(); return; }
    if (normalCode(v) && !lobbyHere()) { status(NO_LOBBY); return; }   // Z269: no room service on this page — say so, do not wait for one
    if (normalCode(v)) { $('room-code').value = v; $('room-join').click(); } else { $('incoming').value = v; $('join').click(); } };
  $('start-host').onclick = () => $('offer').click();
  $('start-join').onclick = () => { $('start-join-row').hidden = false; $('start-code').focus(); };
  $('start-watch').onclick = () => { TB.want = true; $('start-join-row').hidden = false; $('start-go').textContent = 'Oglądaj';   // Z311: the stand
    $('start-code').placeholder = 'Link zaproszenia albo kod pokoju — oglądasz bez auta'; $('start-code').focus(); };
  $('start-go').onclick = go; $('start-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); }
function frame(now) { requestAnimationFrame(frame); fps.push(now); fps = fps.filter((t) => now - t < 1000);
  if (TB.mode) { try { TB.paint(now); } catch (err) { status('Błąd rysowania: ' + err.message); } $('diag').textContent = `widz · klatek/s ${fps.length} · RTT ${rtt ?? '–'} ms`; return; }
  if (!W || myId == null) return; const me = W.players.find((Q) => Q.id === myId); if (!me) return;
  try { if (guest && smooth) paint(now, me); else hostPaint(now, me); } catch (err) { status('Błąd rysowania: ' + err.message); }
  rx = rx.filter((r) => now - r[0] < 1000); const age = guest && guest.replica.current ? Math.max(0, Math.round(now - (rx.at(-1)?.[0] ?? now))) : 0;   // (the beat may stamp after the frame began)
  const kbs = (rx.reduce((a, r) => a + r[1], 0) / 1024).toFixed(1), who = room ? 'gospodarz' : 'gość';
  $('diag').textContent = `${who} · klatek/s ${fps.length} · RTT ${rtt ?? '–'} ms · `
    + (guest ? `wiek klatki ${age} ms · ${kbs} KB/s` : `graczy ${room ? room.players.size : 0} · widzów ${TB.n}`); }
let last = null, stepAt = 0;   // (?test=1: the other vehicles' drawn places one frame ago — does the picture move every frame)
function hostPaint(now, me) {   // Z113: the host draws between his last two steps (as the sandbox), not the same picture three frames running
  window.RUMBLE_T = null;   // (the rumble on the steps' own clock — a page that was a guest kept the guest's frozen one: v164 review)
  const a = Math.min(1, Math.max(0, (now - stepAt) / TICK_MS));
  if (MP) { const d = new Map(W.veh.filter((V) => V !== me.car && V.st.v > 0.02 && V.pv).map((V) => [V,
    (V.pv.x + (V.st.x - V.pv.x) * a).toFixed(4) + ',' + (V.pv.y + (V.st.y - V.pv.y) * a).toFixed(4)]));   // (as view_actors draws them)
    if (last) for (const [k, v] of d) if (last.has(k)) { MP.drawn[1]++; if (last.get(k) !== v) MP.drawn[0]++; } last = d; }
  draw(a, me);
}
function paint(now, me) {   // MP3.3: the guest's picture — others 100 ms behind, the own car or walk where the prediction shows it; then put back
  const mine = me.car && !me.foot ? me.car : null, put = smooth.apply(W, now, mine, me), s = pred && (pred.car || pred.foot) ? smooth.shown(now) : null;
  const o = s && (mine ? mine.st : me.foot), back = o && [o.x, o.y, o.heading]; if (o) { o.x = s[0]; o.y = s[1]; o.heading = s[2]; }
  if (MP) { const d = new Map(W.veh.filter((V) => V !== mine && V.st.v > 0.02).map((V) => [V.nid, V.st.x + ',' + V.st.y]));
    if (last) for (const [k, v] of d) if (last.has(k)) { MP.drawn[1]++; if (last.get(k) !== v) MP.drawn[0]++; } last = d;
    const k = MP.key; if (k && s && k.at && (Math.hypot(s[0] - k.at[0], s[1] - k.at[1]) > 1e-3 || Math.abs(s[2] - k.at[2]) > 0.1)) { MP.lat.push(now - k.t); MP.key = null; } }
  window.RUMBLE_T = () => now / TICK_MS;   // (Z146: the guest's rumble on its own clock — W.cycle moves only with the host's frames)
  try { draw(1, me); } finally { if (o) [o.x, o.y, o.heading] = back; put(); }
}
startClock(update, TICK_MS); requestAnimationFrame(frame); ladDone();
