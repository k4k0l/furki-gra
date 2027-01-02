// The town through the room (CEL-MP MP2): the page. The host runs the town (town.mjs) and draws his own player in it; a guest rebuilds his
// part from the host's frames (replicate.mjs) and draws it with the same Osiedle drawing. Keys go out as numbered snapshots (session.mjs); the
// door, the shot and the horn as rising counters (a held trigger keeps counting). Under the picture: RTT, frame age, bytes a second.
// MP3.3: the guest sends one numbered input a beat and moves its own car or walk at once (predict.mjs); others are drawn 100 ms behind,
// smoothed in drawing only (smooth.mjs). ?test=1 — taps for the probes (window.__MP); &bot=<seed> — random keys instead of the keyboard.
import { Room, TICK_MS, RATE } from './room.mjs'; import { hostPeer, guestPeer, seatKept } from './session.mjs'; import { DEFAULT_ICE } from './rtc.mjs';
import { startClock } from './clock.mjs'; import { SANDBOX } from './core.mjs'; import { GAME, PRESSES, fireHeld, controlsOf } from './keys.mjs';
import { wireLobby, normalCode, lobbyHere, NO_LOBBY, SITE } from './lobby.mjs';   // MP4: the room code through the relay, besides the manual codes
import { wireInvites } from './invite.mjs';   // Z151 (D111): the invitation link and the short answer, several invitations at once
import { NETMAPS, netMap, netPick, otherMap, mapUrl, wantedMap, STORE } from './netmap.mjs';   // Z117 slice 9: the estate or the big town
import { wireTrybuna } from './trybuna_page.mjs';   // Z311 (D416–D420): the stand — a spectator, the bots' scene, a match's record
import { runScripts, holdClicks } from './laduj.mjs';   // Z428: every script asked for at once; a click while the game loads waits, said
import { wireDrawer } from './szuflada.mjs';   // Z433 (D872): the picture full screen, the page's panel a drawer over it (P)
import { wireTryby, wireHint } from './szuflada.mjs';   // zlanC (D885, D886): the modes in the drawer, the keys' line
import { grajInfo, grajMarked } from './rura.mjs'; import { wireGraj } from './graj_page.mjs';   // zinternet (Z462): the session server — the link, the pipe
import { turnSource, wireRoomLink, roomInText, cloudHere, staticHost } from './chmura.mjs'; import { turnHere } from './lobby.mjs'; import { drawQr } from './qr.mjs';   // zcloud (Z463)
const keep = (v) => { try { if (v === undefined) return localStorage.getItem(STORE); localStorage.setItem(STORE, v); } catch { return null; } return v; };
{ const to = wantedMap(location, keep()); if (to) { location.replace(to + (location.hash === '#gospodarz' ? location.hash : '')); await new Promise(() => {}); } }   // a bare
// address: the map played last (zinternet: the host's #gospodarz goes with it — graj.mjs opens his page so)
const GRAJP = staticHost(location) || !grajMarked(document) ? Promise.resolve(null)   // zcloud: kakol.pro (GitHub Pages) is never the session server; D1026: nor a page it did not mark
  : grajInfo(location, globalThis.fetch, 1500, new URLSearchParams(location.search).get('gosp'));   // zinternet: asked while the scripts load
const TURNS = GRAJP.then((g) => (g ? null : turnSource(turnHere(location))));   // zcloud (D954): TURN beside the relay (not from the session server) — asked
// only in a room, with the member's key the relay gave (lobby.mjs, zcloud fix D952)
const SKIP = new Set(['ui.js', 'testapi.js']);   // Z109: sound.js too now (the network game had no sound)
async function loadTown() {   // the shim first (cv, g, W), then the sandbox's scripts in the page's order, drawing included
  const html = await (await fetch(SANDBOX)).text(), urls = [new URL('./town_shim.js', import.meta.url),
    ...[...html.matchAll(/<script\s+src="([^"]+\.js)"\s*><\/script>/g)].map(([, s]) => s).filter((s) => !SKIP.has(s.split('/').pop())).map((s) => new URL(s, SANDBOX))];
  const LD = window.FURKI_LADUJ = { n: urls.length, i: 0, done: false, where: 'GRĘ PRZEZ SIEĆ' };   // Z390 (D543): the loading screen (osiedle/js/view_ladowanie.js)
  await runScripts(urls, { first: urls.findIndex((u) => /\/view_ladowanie\.js$/.test(String(u))) + 1, later: LATER.map((m) => new URL(m, import.meta.url)),
    step: () => { LD.i++; if (LD.on) LD.on(); HOLD.tick(); } });   // Z428: all fetched at once (one after another: 59–73 s from the preview), run in order
}
const MODS = { town: './town.mjs', replicate: './replicate.mjs', predict: './predict.mjs', smooth: './smooth.mjs' }, LATER = Object.values(MODS);   // Z428: the modules
// imported after the scripts — one list: fetched early with them (modulepreload) and imported from it (need), so none is left fetched late
const need = (k) => import(MODS[k]).catch((err) => { HOLD.fail('nie wczytano ' + MODS[k].slice(2)); throw err; });   // (a held click never waits for a module that cannot come)
const HOLD = holdClicks(['start-host', 'start-join', 'start-watch', 'start-go', 'offer', 'host', 'join', 'apply'], document,
  () => { const L = window.FURKI_LADUJ; return L ? [L.i, L.n] : [0, 0]; }, 'start-say', window.FURKI_KLIK);   // Z428: a click before the page is wired — remembered, said, pressed once it is
const ladDone = () => { const LD = window.FURKI_LADUJ; if (LD && !LD.done) { LD.done = true; if (LD.on) LD.on(); } };   // Z390: the page is wired — the screen fades
await loadTown().catch((err) => { HOLD.fail(err.message); throw err; }); CPS = RATE; buildPatterns(); fit(); addEventListener('resize', fit);   // D44: seconds shown at the room's rate (D107: 23)
const { createTown, MAP } = await need('town'), { guestWorld, applyView } = await need('replicate'), HERE = netMap(MAP) || NETMAPS[0];
const { Predictor } = await need('predict'), { Smoother } = await need('smooth'), Q = new URLSearchParams(location.search);
if (!Q.get('test')) keep(MAP);   // (Z117 slice 9: this map is the one a bare address opens next time)
const MP = Q.get('test') ? (window.__MP = { pred: [], auth: {}, lat: [], key: null, drawn: [0, 0], jumps: 0, bot: +Q.get('bot') || 0, heard: {},
  rtts: [], ackLat: [], sentAt: new Map() }) : null;   // (zinternet: RTT a second; ackLat — an input sent until the host's frame that used it)
if (MP) { const play = SND.play.bind(SND); SND.play = (e) => { MP.heard[e.type] = (MP.heard[e.type] || 0) + 1; play(e); }; }   // ?test=1: what was played
for (const t of ['keydown', 'pointerdown']) addEventListener(t, () => SND.init());   // Z109: the sound starts on a key or a click (the browser's rule)
function sounds(list, car, c) {   // Z109: this beat's sounds and the own engine, as the sandbox plays them (sound.js)
  for (const e of list) SND.play(e); if (SND.gear) SND.gear(car ? car.at : null, car ? car.t : null);   // Z353 (D510): its automatic's rpm (the prediction steps it)
  SND.update(car ? car.st.v : 0, c.throttle, car ? wrap(car.st.heading - car.st.phi) : 0, !!car,
    car && car.eng < 1 ? ENGINE.from + (1 - car.eng) / (1 - ENGINE.min) * (1 - ENGINE.from) : 0); }   // Z129: the damage back from its engine
const $ = (id) => document.getElementById(id), peers = new Set(), keys = new Set(), status = (t) => { $('status').textContent = t; invites?.say(t);
  const ss = $('start-say'); if (ss) { ss.textContent = t; ss.hidden = false; }   // (zcloud: by Dołącz — a wrong code or an ended room said where the
  // stranger typed it, not only in #status at the drawer's bottom; the start panel, and so this line, shows only before a room or a seat)
  const p = $('pasek-say'); if (p) { p.textContent = t; p.classList.add('swiezy'); clearTimeout(p.tm); p.tm = setTimeout(() => p.classList.remove('swiezy'), 6000); } };
// (Z433: with the drawer shut the status line comes over the picture for 6 s, under the ☰ button, then goes — the game's own HUD stays clear)
let room, town, guest, myId, seq = 0, busy = 0, shown = -1, counts = { door: 0, fire: 0, horn: 0, next: 0, prev: 0, tap: 0, job: 0 }, rx = [], pred = null, smooth = null;
const tapped = new Set(), seen = {};   // keys pressed since the last beat (a short tap still counts once); host: the last input seen per guest
const lanIce = () => { const t = GRAJ && GRAJ.lanTurn;   // LAN (27.12): browsers hide their own home-network address (mDNS) and home routers rarely loop
  // back to their public one, so two machines in one house never met until a TURN relay ran on the host's computer (zv269); zlan (Z470, D1055):
  // tools/graj/graj.mjs runs it and hands its address, user and password — this run's, random — in /graj.json (rura.mjs lanTurnOf) only to a
  // page opened from this computer or the house; none in the repo, the public preview untouched
  if (!t || !t.user || !t.pass) return [];
  return [{ urls: [`turn:${t.host}:${t.port | 0 || 3478}?transport=udp`], username: String(t.user), credential: String(t.pass) }]; };
const ice = () => { const t = $('ice').value.trim(); return t ? JSON.parse(t) : [...DEFAULT_ICE, ...(TURN ? TURN.ice() : []), ...(GRAJ && !GRAJ.turn ? [] : lanIce())]; };   // (zinternet: from the
// session server no TURN of its own — its pipe instead; a TURN entry with nothing behind it made every invitation wait the whole 20 s)
const GRAJ = await GRAJP; SITE.graj = !!GRAJ;   // zinternet: /graj.json — this site has rooms (lobbyHere: over plain http too) and the pipe
const TURN = await TURNS, CLOUD = !GRAJ && cloudHere(location) && !Q.get('relay');   // zcloud: the credentials (or none); a public page on the cloud relay
if (TURN) TURN.onFresh((list) => { if ($('ice').value.trim()) return;   // (a hand-set ICE list in „Połączenie przez internet” wins — kept)
  for (const p of [...peers, guest].filter(Boolean)) { try { const c = p.pc.getConfiguration();   // (fresh credentials to the live links: an ICE restart
  p.pc.setConfiguration({ ...c, iceServers: [...DEFAULT_ICE, ...list, ...lanIce()] }); } catch { /* closed, or a browser that refuses it */ } } });   // or a TURN refresh uses them)
let lobby = null, invites = null, DRAWER = null;   // MP4 (wireLobby below): the relay sockets of this page; Z151 (wireInvites): the invitations; Z433
const TB = wireTrybuna({ $, status, Q, MAP, createTown, guestWorld, applyView, Smoother, mapUrl });   // Z311: before the invitations (a #j= link joins at once)
const players = () => [...peers].filter((p) => !p.widz).length;   // Z311: the links that take a seat (a spectator's never does)
function buttons() { const lj = !!lobby?.joining, inv = invites ? invites.count : 0; $('host').disabled = $('join').disabled = busy || !!room || !!guest || lj;
  $('offer').disabled = busy || !!guest || lj || (!!room && players() >= room.capacity - 1);   // Z151: ZAPROŚ GRACZA opens the room itself
  $('offer').title = room && players() >= room.capacity - 1 ? 'Pokój jest pełny (8 graczy).' : '';   // Z231 (D423): why it is grey (Z311: seats by players, spectators aside)
  $('room-new').disabled = busy || !!guest || lj || !!lobby?.hosting;
  $('police').disabled = !!guest || lj || !!TB.want || !!TB.mode || (!!room && peers.size > 0);   // zlan (Z471): the host's until somebody comes
  { const ps = $('police-say'); if (ps) ps.textContent = guest || lj ? 'wybiera gospodarz' : room && peers.size ? 'ustawiona do końca tej gry' : 'gospodarz włącza ją tu, zanim ktoś dołączy'; }
  $('room-join').disabled = busy || !!room || !!guest || lj; $('apply').disabled = busy || !inv; $('cancel').disabled = busy || !(inv || guest || lj);
  document.body.classList.toggle('prestart', !room && !guest && !lj && !inv && !lobby?.hosting && !TB.mode);   // Z260: the start panel until a room or an invitation
  $('addbot').disabled = busy || !room; $('netmap').disabled = busy || !!room || !!guest || lj; invites?.render(); DRAWER?.refresh(); }   // AI-B8: the host adds the
  // room's bots; Z117 slice 9: the map is chosen before the room opens
async function guard(run) { busy++; buttons(); try { await run(); } catch (err) { status(err.message); } finally { busy--; buttons(); } }   // (Z151: a count)
function action(id, run) { $(id).onclick = () => guard(run); }
const POLSAY = { mild: 'Policja: łagodna (wybrał gospodarz) — mandaty zamiast kajdanek.', full: 'Policja: pełna (wybrał gospodarz) — jak w grze solo.',
  off: 'Policja: wyłączona (wybrał gospodarz) — w mieście tylko radiowozy na pączki.' }; let polSaid = null;   // Z150: a guest is told the host's police mode once
const POLHOST = { off: 'Policja wyłączona — włączysz ją w ☰ Pokój (P), zanim ktoś dołączy.', mild: 'Policja łagodna — mandaty zamiast kajdanek.',
  full: 'Policja pełna — jak w grze solo.' };   // zlan (Z471, D1056): the host's own line says the mode too (the network game's default: off)
const polHost = () => (town ? POLHOST[town.world.police] || '' : '');
function polPick() { const m = $('police').value; if (!room || !town || guest) return;   // (before a room: startHost reads the select)
  if (peers.size) { $('police').value = town.world.police; buttons(); return; }   // (somebody came meanwhile: the mode stays, shown as it is)
  if (town.police(m)) status(`${POLHOST[m]}`); buttons(); }
function startHost() { town = createTown(7, { match: $('match').value || null, takeover: true, konwoj: true, police: $('police').value,
  pogSeed: (Math.random() * 2147483647) | 0 });   // Z393 (D762): own weather; Z414 (zkonwoj, D1340): konwoj — the cash convoy on its clock
  room = new Room(town, 8);   // MP5; Z150
  TB.host(town, { seed: 7, map: MAP, opts: town.opts });   // Z311 (D419): the match's record from its first step (the host's own seat too)
  $('match').disabled = true;   // (the match is chosen before the room starts; zlan: the police until somebody comes — buttons(), polPick)
  // AI-B8 (D104): a guest who drops keeps his seat — a bot drives it (the courier match: the estate only, town.mjs)
  myId = room.join(); W = town.world; status(`Prowadzisz grę ${HERE.where}. ${polHost()} Możesz zaprosić znajomych.`); NAMES.set(myId);   // zmpgracz (D972): his name
  if (typeof NEWS === 'object' && NEWS) { NEWS.remote = false;   // D973: the news his feed queues go to every seated guest
    NEWS.onFact = (f) => { for (const p of peers) if (!p.widz && p.id != null) p.send('control', { kind: 'news', f: { kind: f.kind, key: f.key, text: f.text } }); }; }
  if (CHAT) czatNet('host', { me: () => myId, broadcast: (L) => { for (const p of peers) p.send('control', L); } }); }   // MG1 (Z313): the host's hub
const STAND = () => typeof czatZTrybuny === 'function' && typeof TGLOS === 'object' && TGLOS.on;   // v285g (D3019): a spectator's line reaches the MG (the stand's voice)
const CHAT = typeof czatNet === 'function';   // MG1 (Z313, D290): the chat and the uncle (osiedle/js/view_czat.js) — the host relays every line
const ODEF = typeof odefHost === 'function' ? odefHost() : null;   // Z319 (D374): the object definitions over `control` (objdef.js; session.mjs)
const chatHooks = () => ({ ...(CHAT ? { say: (id, p) => czatFromGuest(id, p), joined: (id, link) => czatJoined(link), chat: (p) => czatHear(p),
  ...(typeof czatLeft === 'function' ? { left: (id) => czatLeft(id) } : {}),   // Z231 (D422): his chat seat goes with him
  ...(STAND() ? { krzyk: (l, p) => czatZTrybuny(l, p), krzykNo: (p) => czatTrybNie(p && p.why) } : {}) } : {}),   // v285g (D3019): „głos z trybuny” (view_trybglos.js)
  ...(ODEF ? { odefFor: (link) => ODEF.packet(town && town.world, link), odefSent: (link, p) => ODEF.sent(link, p), odef: (p) => odefAccept(p) } : {}) });
const NAMES = {   // zmpgracz (D972): this page's nickname — the field „imię” in the panel, kept as the title screen's PSEUDONIM (view_scores.js nickSave)
  get() { const I = $('net-nick'), v = I ? I.value : ''; return typeof nickClean === 'function' ? nickClean(v) : String(v || '').slice(0, 16); },
  set(id) { if (room && W && typeof imieSet === 'function' && !imieSet(W, id, NAMES.get()) && typeof imieDomysl === 'function') imieDomysl(W, id); },   // the host's
  // own (the core's P.name); v275h (D1949): none typed — a friendly one (imiona.js)
  init() { const I = $('net-nick'); if (!I) return; I.value = typeof nickLoad === 'function' ? nickLoad() : ''; I.addEventListener('change', () => {
    const n = NAMES.get(); I.value = n; if (typeof nickSave === 'function') nickSave(n); if (room) NAMES.set(myId); else if (guest && myId != null) guest.rename(n); }); } };
const SEATS = { tok: new Map(), left: new Map() };   // zui1 review (D934): the host's seats' page tokens and when each was left (session.mjs seatKept)
function pageTok() {   // this tab's own token: a reload keeps it (sessionStorage), another tab or browser has its own — the host gives his seat back to it only
  try { let t = sessionStorage.getItem('furki.mp.tok'); if (!t) { t = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem('furki.mp.tok', t); } return t; }
  catch (e) { return null; } }   // (no storage: an older page's way — no token)
function hostLink() { const C = chatHooks(), link = hostPeer(room, ice(), MAP, (reason) => { peers.delete(link); invites?.drop(link); status(reason); buttons(); }, { ...C, ...TB.hostHooks(),
  left: (id) => { SEATS.left.set(id, Date.now()); if (C.left) C.left(id); },
  named: (id, n) => { if (town && typeof imieSet === 'function' && !imieSet(town.world, id, n) && typeof imieDomysl === 'function') imieDomysl(town.world, id); },   // D972:
  // the guest's nickname from his hello; v275h (D1949): none — a friendly one („Młody”, „Szwagier”…), imiona.js
  seat: (tok) => seatKept(room, town, [...peers], tok, SEATS) });   // zui1 (Z457, D934): his page back to the seat a bot keeps for him (session.mjs)
  peers.add(link); buttons(); return link; }   // (zlan: buttons() — the police choice locks once somebody comes)
const LAD = () => (typeof LADOWANIE === 'object' ? LADOWANIE : null);   // Z390 (D543): the joining guest's picture over the game until the host's first frame
function guestLink(seated) { W = null; myId = null; $('police').disabled = true; if (!TB.want) LAD()?.dolacz($('world'));   // (Z150: the host's mode, not
  // his; Z390: a spectator's picture comes by the stand's own way, trybuna_page.mjs — no joining picture for him)
  if (typeof NEWS === 'object' && NEWS) NEWS.remote = true;   // D976: from the link's start — his copy never scans its own world for news (the host's come)
  const link = guestPeer(ice(), MAP, (id) => { myId = id; if (MP) MP.id = id; if (TB.want) TB.seated(link); else status(`Grasz ${HERE.where} u gospodarza.`); if (seated) seated(); },
    (reason) => { guest = null; $('outgoing').value = ''; LAD()?.dolaczony(); const G = W && W.game; if (G && G.to && myId != null) {   // MP5: the host left — the match ends,
      G.over = G.over || { winner: null, why: 'host' }; status(`${reason} Koniec meczu — wynik na obrazie.`); }   // its last table stays on the picture
    else { myId = null; W = null; status(reason); } if (TB.mode === 'widz') TB.mode = null; invites?.left(); buttons(); },
    { ...chatHooks(), ...(TB.want ? TB.guestHooks() : { tok: pageTok(), name: () => NAMES.get(),   // zui1 review: his page's token (session.mjs hello); zmpgracz: his name
      news: (p) => { if (typeof NEWS === 'object' && NEWS && p) { NEWS.remote = true; NEWS.hear(p.f, W ? W.cycle : 0); } } }) }); guest = link;   // D973: the host's news
  if (CHAT) czatNet('guest', { me: () => myId, send: (p) => (TB.want ? (STAND() ? link.shout(p.text, p.k) : (TB.readOnly(), false)) : link.send('control', p)) }); return link; }   // (Z311, D3019: a spectator
  // shouts from the stand — the host's limits; TRYBGLOS=0 reads only)
action('host', startHost);
const botLvlEl = $('botlvl'), botLvlKey = 'furki.botLvl';   // Z125 (v285b, D2923): the room's bot level — the game's own POZIOM BOTÓW (view_title.js), kept the same
try { const v = JSON.parse(localStorage.getItem(botLvlKey)); if (botLvlEl && v >= 1 && v <= 5) botLvlEl.value = String(v); } catch { if (botLvlEl) botLvlEl.value = '3'; }   // (no storage: 3)
botLvlEl?.addEventListener('change', () => { try { localStorage.setItem(botLvlKey, JSON.stringify(+botLvlEl.value)); } catch { return; } });   // (no storage: this page only)
action('addbot', () => { const lv = Math.max(1, Math.min(5, +(botLvlEl?.value || 3))), id = town.addBot(lv), Q = town.world.players.find((P) => P.id === id);   // Z231 (D421):
  // null — no free seat
  status(id == null ? 'Pokój jest pełny (8 graczy) — bot się nie zmieści.' : `W grze: ${Q ? Q.name : 'bot'} (poziom ${lv}).`); });
action('cancel', () => { if (lobby?.joining && !guest) status('Anulowano dołączanie.'); lobby?.cancel(); invites?.cancelAll(); guest?.close(); $('outgoing').value = ''; });
const roomLink = () => (players() >= room.capacity - 1 ? null : hostLink());   // null: the room is full (Z311: spectators aside)
function elsewhere(text, hash) {   // Z117 slice 9: an invitation to the other map — this page loads itself on it, the code (or the room code) with it
  const o = !room && !guest && otherMap(text, MAP, location, hash); if (!o) return false;
  status(`To zaproszenie do gry ${netMap(o.map).where} — przestawiam mapę…`); keep(o.map); globalThis.wyjIdz?.(); location.href = o.url; return true; }   // (zui4, D1054: no „leave?”)
const grajSay = (t) => status(room && /^Pokój otwarty/.test(t) ? `${t} ${polHost()}` : t);   // zlan (Z471): the host's room line says the police mode too
const GP = GRAJ ? wireGraj({ $, info: GRAJ, status: grajSay }) : null;   // zinternet: the room's link for the host, his room opened by itself (below)
const RL = CLOUD ? wireRoomLink({ $, status, drawQr, map: HERE.key }) : null;   // zcloud (D953): a public page's room link (?room=), KOPIUJ, QR — in the session server's row
const ONCODE = GP ? GP.onCode : RL;   // (the room code to the link row: the session server's or the cloud page's)
lobby = wireLobby({ $, status, map: MAP, startHost: () => { if (!room) startHost(); }, hostLink: roomLink, guestLink, refresh: buttons, widz: () => TB.want, pipe: !!(GRAJ && GRAJ.rura), onCode: ONCODE, again: GP ? GP.again : null, turn: TURN, elsewhere });
// (zinternet: pipe, the link row, the room reopened by itself; the call kept on one line — z117_net_page_test reads it)
invites = wireInvites({ $, status, map: MAP, startHost, hostLink: roomLink, guestLink, refresh: buttons, hosting: () => !!room, guesting: () => !!guest || !!lobby?.joining, run: guard,
  elsewhere: (text) => elsewhere(text), share: CITY ? 'Wbijaj do miasta w Furki:' : undefined, widz: () => TB.want });   // (the system share sheet's line: the town's own)
$('police').onchange = polPick;   // zlan (Z471, D1056): the host alone in his room turns the police on (graj.mjs opens his room at once)
if ($('netmap') && typeof MAPREG === 'object') $('netmap').innerHTML = netPick(MAPREG);   // v285h (Z233, D2973): the select's boards from the registry (the core's scripts are in)
{ const st = new URLSearchParams(location.search || '').get('stare'), S = $('netmap');   // Z484 (D2305, Michał 30.12: „Stare plansze … powinniśmy ukryć”): the
  if ((st == null || st === '0') && S && S.options) for (const o of [...S.options]) if (o.value !== HERE.key && NETMAPS.some((m) => m.key === o.value && m.stare)) o.remove(); }   // bay alone (and
// this page's own board, so a page opened on an old board by its address still says it and can go to the bay); ?stare=1: every board as v278
$('netmap').value = HERE.key; $('netmap').onchange = () => {   // Z117 slice 9: the map — another page load (maps.js reads it as the scripts load)
  if (room || guest) { $('netmap').value = HERE.key; return; } const id = $('netmap').value === HERE.key ? MAP : NETMAPS.find((m) => m.key === $('netmap').value).id;
  keep(id); globalThis.wyjIdz?.(); location.href = mapUrl(id, location); };   // (zui4, D1054: his own choice — no „leave?”)
if (CITY) { $('match').disabled = true; $('match').value = ''; $('match').title = MAPCAP.courier ? 'Na tej planszy mecz kuriera zaczyna się przy budce kuriera obok startu (E).'
  : 'Na tej planszy nie ma gry w kuriera.'; }   // (MP5: the estate's select; zkurier2 D1155: a town board with KIT.courier starts it at the courier's booth, E — courier.js)
DRAWER = wireDrawer({ always: () => document.body.classList.contains('prestart'),   // Z433: open while something waits for the player there
  want: () => !!(invites && invites.count) || (!!guest && myId == null) || !!lobby?.joining || (!!lobby?.hosting && !players()) });
setInterval(() => DRAWER.refresh(), 300);   // (a guest seated, an answer taken: the drawer shuts by itself)
if (typeof escAdd === 'function') escAdd('szuflada', () => !!DRAWER.open() && !document.body.classList.contains('prestart'), () => $('szuflada-x').click(),
  (t) => !!t && $('szuflada').contains(t));   // zmenu (D984): Esc shuts the drawer (also from its fields) before the menu opens (osiedle/js/view_menu.js)
if (typeof menuStrona === 'function') menuStrona({ rola: () => (room ? 'host' : 'guest'), can: () => !document.body.classList.contains('prestart'),
  pokoj: () => { if (!DRAWER.open()) DRAWER.toggle(); }, wyjdz: () => { location.href = new URL('../osiedle/index.html', location.href).href; } });   // zmenu: the Esc menu
const opHere = () => !room && !!guest && myId != null && !!W && typeof opMay === 'function' && opMay(W, myId);   // zv269 (Z451, D905): a guest the host made an operator
const TRYBV = (id) => TRYB.defs[id], PANTRYB = wireTryby({ role: () => (TB.mode ? null : room || opHere() ? 'host' : guest && myId != null ? 'guest' : null),   // zlanC (D885): the modes
  modes: () => (typeof TRYB === 'object' && TRYB.on && typeof MAPCAP === 'object' && MAPCAP.city   // (only this board's: trybGo opens another page for the others)
    ? TRYB.ids.filter((id) => trybHere(TRYBV(id))).map((id) => ({ id, nazwa: TRYBV(id).nazwa, opis: TRYBV(id).opis })) : []),
  go: (id) => (room ? trybGo(id) : opSend('/tryb ' + id)), again: () => (room ? trybTape('tryb.again', {}) : opSend('/tryb jeszcze')),   // Z451: an operator's
  said: (why, m) => { if (why) { status(`Tryb: ${why}${m ? '' : ' — kliknij przycisk trybu'}.`); return; }
    status(m ? `Rusza: ${m.nazwa} — wszyscy na start.` : 'Jeszcze raz — ten sam mecz od startu.');
    $('szuflada-x').click(); } });   // (a start: the drawer shuts, the picture whole)
const KEYLINE = wireHint({ seated: () => !TB.mode && !!W && myId != null && W.players.some((Q) => Q.id === myId)
  && !document.body.classList.contains('szuflada') });   // lanrc: its 20 s from the drawer shut (the host's stood under the invite's drawer)   // zlanC (D886): the keys' line, ~20 s
const STAG = { on: true, ms: 5000, at: null };   // v275h (D1949, the newcomer's audit D1920 item 9: the guest's first 5 s had five boxes — the uncle, the tutorial's line, the
// easy question, the line of keys, the status): the first STAG.ms in the game only the uncle and the tutorial's line; then the status (a guest's) and the
// line of keys (its 20 s from then; the easy question after it — view_latwe.js latweNetWait). STAG.on false: as v275.
function stagNow() { const now = performance.now(), inG = !!W && myId != null && W.players.some((Q) => Q.id === myId); if (!inG) { STAG.at = null; return false; }
  if (STAG.at == null) STAG.at = now; const early = STAG.on && now - STAG.at < STAG.ms; document.body.classList.toggle('nowy5', early && !room); return early; }
setInterval(() => { PANTRYB.refresh(); if (!stagNow()) KEYLINE.refresh(); }, 300);
{ let said = null; setInterval(() => { const r = room ? 'host' : guest && myId != null ? 'guest' : null, el = $('pasek-klawisze');   // zmenu (D980): the line of keys
  if (r && r !== said && el && typeof klawLinia === 'function') { said = r; el.textContent = klawLinia(r); } }, 300); }   // from the one key table, by role
buttons(); startPanel(); NAMES.init();
if (!lobbyHere()) { $('room-new').closest('p').style.display = 'none';   // Z269: no room service here — no UTWÓRZ POKÓJ / DOŁĄCZ that can only fail
  status('Załóż pokój (u góry) da link dla znajomego — on go otwiera, odsyła krótki kod, Ty go wklejasz (Ctrl+V).'); }
for (const type of ['keydown', 'keyup']) addEventListener(type, (e) => { if (e.target.matches('textarea, input[type=text]') || !GAME.includes(e.code)) return; e.preventDefault();
  if (type === 'keydown') { if (!e.repeat && PRESSES[e.code]) counts[PRESSES[e.code]]++; keys.add(e.code); tapped.add(e.code);   // Z110: keys.mjs
    if (MP && !e.repeat && /^Arrow/.test(e.code) && smooth) MP.key = { t: performance.now(), at: smooth.shown(performance.now()) }; } else keys.delete(e.code); });
addEventListener('blur', () => keys.clear());
addEventListener('keydown', (e) => { if (e.code !== 'KeyB' || e.repeat || e.target.matches('textarea, input, select') || typeof RADIO !== 'object' || TB.mode) return;   // zmpgracz
  if (e.shiftKey) RADIO.liveNext(); else RADIO.next(); e.preventDefault(); });   // (D973): B — the next station, Shift+B — the next live one (as the sandbox's ui.js)
const has = (c) => keys.has(c) || tapped.has(c);   // a key tapped since the last beat counts as held for one beat
let botR = 0, botC = null, botHold = 0;   // &bot: a seeded random walker or driver, as in mp3_predict_test
function botKeys() { const r = () => ((botR = (botR * 1103515245 + 12345) >>> 0) / 4294967296); if (!botR) botR = MP.bot;
  if (--botHold <= 0) { botHold = 10 + Math.floor(r() * 40); const u = r(); botC = { throttle: u < 0.7 ? 1 : 0, back: u > 0.92 ? 1 : 0, brake: 0,
    steer: r() < 0.45 ? (r() < 0.5 ? -1 : 1) : 0, sprint: r() < 0.3 ? 1 : 0, jump: r() < 0.05 ? 1 : 0 }; } return botC; }
function controlsNow() { if (fireHeld(has)) counts.fire++;   // a held trigger keeps counting: the machine gun fires every step
  const me = W && W.players.find((Q) => Q.id === myId);
  if (MP && MP.bot) return { ...botKeys(), ...counts };
  const P = (guest && pred) || me, c = controlsOf(has, !!(P && P.foot), counts);   // Z464 (zpad, D1057): the pads and the easy mode (view_pad.js, view_latwe.js);
  return typeof padHook === 'function' ? padHook(c, 0, P, true, TICK_MS / 1000) : c; }   // the guest walks and drives as his prediction shows him (one step)
const ownPos = () => (pred && pred.car ? [pred.car.st.x, pred.car.st.y, pred.car.st.heading] : pred && pred.foot ? [pred.foot.x, pred.foot.y, pred.foot.heading] : null);
function update(steps) {
  if (TB.mode) { TB.update(steps, guest); return; }   // Z311: the stand draws and steps its own way (a spectator, the bots' scene, a record)
  if (room) { const c = controlsNow(), heard = []; tapped.clear();
    for (let i = 0; i < steps; i++) { prevPose = pose(); keepPose(W); room.input(myId, ++seq, c); room.step(); if (MP) tapHost();
      if (typeof sladyKrok === 'function') sladyKrok(W);   // zv269 (Z453, D902): the host's tyre marks, every player's car (slady.js)
      heard.push(...(town.lastSfx || []).filter((e) => e.to == null || e.to === myId)); }
    stepAt = performance.now(); for (const p of peers) if (!p.widz) p.publish(); for (const p of peers) if (p.widz) p.publish();   // (Z311: the players first)
    const me = W.players.find((X) => X.id === myId); sounds(heard, me && !me.foot ? me.car : null, c); }
  else if (guest && myId != null) { const now = performance.now(), c = controlsNow(), f = guest.replica.current; let corr = null; tapped.clear();
    if (f && LAD()?.join) LAD().dolaczony();   // Z390 (D543): the host's first frame — the joining picture goes
    if (f && f.tick !== shown) { shown = f.tick; if (!W || W.seed !== f.world.s) { W = guestWorld(f.world.s); W.seed = f.world.s; pred = new Predictor(W); smooth = new Smoother(); }
      const me = applyView(W, f.world, myId), was = ownPos(); rx.push([now, f.wire || JSON.stringify(f).length]); smooth.push(f, now); pred.rebase(me, f.world, f.ack);
      if (typeof sladyKrok === 'function') sladyKrok(W);   // zv269 (Z453, D902): the tyre marks from what the frame shows (slady.js)
      if (W.police !== polSaid) { polSaid = W.police; $('police').value = W.police; status(`Grasz ${HERE.where} u gospodarza. ${POLSAY[W.police]}`); }   // Z150: the host's
      // police mode, told once (zlan: and shown in his own select, greyed)
      // beside the seat's line (the browser probe: it replaced "Grasz…" — the guest could not tell he was in)
      const is = ownPos(); if (was && is) { corr = [was[0] - is[0], was[1] - is[1]]; if (MP && Math.hypot(...corr) > 1) MP.jumps++; } }
    if (MP && f && f.ack != null && MP.sentAt.has(f.ack)) { if (MP.ackLat.length < 30000) MP.ackLat.push(now - MP.sentAt.get(f.ack));
      for (const k of MP.sentAt.keys()) if (k <= f.ack) MP.sentAt.delete(k); }   // (zinternet: input → host → frame, the whole way)
    const sent = guest.input(c, true); if (sent && MP && MP.sentAt.size < 2000) MP.sentAt.set(guest.seq, now);
    if (sent && pred) { pred.input(guest.seq, c); const p = ownPos(); smooth.ownAt(p, now, corr);
      if (MP && p && MP.pred.length < 30000) MP.pred.push([guest.seq, p[0], p[1]]); }
    sounds(guest.replica.heard.splice(0), pred && pred.car ? pred.car : null, c); }
}
function tapHost() {   // ?test=1 on the host: where each guest is after the input it just used (the probe compares the guest's prediction)
  for (const [id, p] of room.players) { if (id !== myId && p.applied >= 1 && p.applied === seen[id]) (MP.old || (MP.old = {}))[id] = (MP.old[id] || 0) + 1;   // (znet2: a step
    // on his old keys after his start — no new input of his in the queue)
    if (id === myId || p.applied === seen[id]) continue; seen[id] = p.applied; const P = W.players.find((X) => X.id === id); if (!P) continue;
    const at = posOf(W, P), a = MP.auth[id] || (MP.auth[id] = []); if (a.length < 30000) a.push([p.applied, at.x, at.y]); }
}
let fps = [], rtt = null, via = '';   // RTT: WebRTC's own measure on the live candidate pair, once a second (the slowest guest for the host)
setInterval(async () => { const ls = guest ? [guest] : [...peers], rs = [];   // zinternet: a link on the pipe — the pipe's own ping (rtc.mjs net.rtt)
  for (const l of ls) { if (l.net && l.net.via === 'serwer') { if (l.net.rtt != null) rs.push(l.net.rtt); continue; }
    try { (await l.pc.getStats()).forEach((s) => { if (s.type === 'candidate-pair' && s.state === 'succeeded' && s.currentRoundTripTime != null)
      rs.push(s.currentRoundTripTime * 1000); }); } catch (e) { /* closed */ } }
  rtt = rs.length ? Math.round(Math.max(...rs)) : null; via = ls.some((l) => l.net && l.net.via === 'serwer') ? ' · przez serwer' : '';
  if (MP) { MP.via = ls.map((l) => (l.net ? l.net.via : 'p2p')); MP.rtt = rtt; if (rtt != null && MP.rtts.length < 30000) MP.rtts.push(rtt); } }, 1000);   // (?test=1: the probe's)
function startPanel() {   // Z260: the start panel's two buttons — Załóż pokój opens the room with an invitation (ZAPROŚ GRACZA: Z151, Z259's short code);
  // Dołącz takes a link or an invitation's code (Dołącz z zaproszenia) or a room code of the relay (DOŁĄCZ: MP4)
  const go = () => { let v = $('start-code').value.trim(); if (!v) { $('start-code').focus(); return; }
    if (normalCode(v) && !lobbyHere()) { status(NO_LOBBY); return; }   // Z269: no room service on this page — say so, do not wait for one
    const rc = !normalCode(v) && lobbyHere() ? roomInText(v) : null; if (rc) v = rc;   // zcloud (D953): a room's link pasted (?room=, #room=, /k/) — its code
    if (normalCode(v)) { $('room-code').value = v; $('room-join').click(); } else { $('incoming').value = v; $('join').click(); } };
  $('start-host').onclick = () => $('offer').click();
  if ((GP && GRAJ.gospodarz) || CLOUD) $('start-host').onclick = () => $('room-new').click();   // (zinternet: from the session server the room, not an invitation;
  // zcloud, D953: a public page too — the cloud relay's room with its link; ZAPROŚ GRACZA stays below as the fallback)
  $('start-join').onclick = () => { $('start-join-row').hidden = false; $('start-code').focus(); };
  $('start-watch').onclick = () => { TB.want = true; $('start-join-row').hidden = false; $('start-go').textContent = 'Oglądaj';   // Z311: the stand
    $('start-code').placeholder = 'Link zaproszenia albo kod pokoju — oglądasz bez auta'; $('start-code').focus(); };
  $('start-go').onclick = go; $('start-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); }
function frame(now) { requestAnimationFrame(frame); fps.push(now); fps = fps.filter((t) => now - t < 1000);
  if (TB.mode) { try { TB.paint(now); } catch (err) { status('Błąd rysowania: ' + err.message); } $('diag').textContent = `widz · klatek/s ${fps.length} · RTT ${rtt ?? '–'} ms`; return; }
  if (!W || myId == null) return; const me = W.players.find((Q) => Q.id === myId); if (!me) return;
  try { if (guest && smooth) paint(now, me); else hostPaint(now, me); } catch (err) { status('Błąd rysowania: ' + err.message); }
  if (typeof RADIO === 'object') RADIO.frame(W, me); if (typeof NEWS === 'object') NEWS.frame(W, me);   // zmpgracz (D973, D129 lifted): his car's radio, its news
  rx = rx.filter((r) => now - r[0] < 1000); const age = guest && guest.replica.current ? Math.max(0, Math.round(now - (rx.at(-1)?.[0] ?? now))) : 0;   // (the beat may stamp after the frame began)
  const kbs = (rx.reduce((a, r) => a + r[1], 0) / 1024).toFixed(1), who = room ? 'gospodarz' : 'gość';
  $('diag').textContent = `${who} · klatek/s ${fps.length} · RTT ${rtt ?? '–'} ms${via} · `
    + (guest ? `wiek klatki ${age} ms · ${kbs} KB/s` : `graczy ${room ? room.players.size : 0} · widzów ${TB.n}`)
    + (typeof pixGpuStatus === 'function' ? ` · filtr ${pixGpuStatus(true)}` : '');   // (zgpu: the A/B of ?gpu=0 read off this line)
  if (now - pdAt > 500) { pdAt = now; const p = $('pasek-diag'); if (p) p.textContent = `${fps.length} kl/s · RTT ${rtt ?? '–'} ms`; } }   // (Z433: its copy in play, 2× a second)
let pdAt = 0;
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
document.body.classList.add('gotowe'); HOLD.release();   // Z428: wired — the page's own panel (town.html: body.gotowe), a click made while loading pressed now
if (GP && GP.auto && !room && !guest) $('room-new').click();   // zinternet: graj.mjs opened the host's page — his room opens by itself
