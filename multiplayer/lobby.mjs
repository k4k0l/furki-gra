// lobby.mjs — joining by a room code (CEL-MP MP4, D54). Instead of pasting connection codes, the host gets a 5-character room code from
// the relay (cloud/src/relay.js) and each guest types it in. The relay carries one offer and one answer per guest, in the manual codes'
// format (rtc.mjs acceptCode reads them), sent at once, and then the candidates one by one as the browser finds them (trickle ICE: no
// waiting for the whole gathering, which took the 20 s limit on the Nucbox). It is needed only to connect: the game runs over WebRTC, a
// seated guest closes its relay socket, and the host's game goes on when the relay closes (a new code: UTWÓRZ POKÓJ again).
// Where the relay is: ?relay=<wss:// or https:// address> in the page's address, else /relay on the same site (on Cloudflare Pages
// cloud/pages/functions/relay.js hands it to the relay Worker). Errors are shown in Polish; codes and addresses are never logged.
import { acceptCode } from './rtc.mjs'; import { PROTOCOL } from './room.mjs'; import { isWidz } from './trybuna.mjs';   // Z311 (D418): a spectator's answer
import { newToken, pipeUrl, pipeOf } from './rura.mjs';   // zinternet (Z462, D942): the session server's pipe — its token rides in the offer
import { CHMURA, cloudHere, turnUrlOf, roomOf, dropRoomParam } from './chmura.mjs';   // zcloud (Z463, D953): a public page's relay is the cloud one

export const ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';   // the relay's (no 0/O, 1/I/L, U)
export const normalCode = (s) => { const c = String(s ?? '').toUpperCase().replace(/[\s-]/g, '');
  return c.length === 5 && [...c].every((ch) => ALPHABET.includes(ch)) ? c : null; };
export function relayUrl(loc = location) {   // ?relay= wins; http(s) becomes ws(s)
  const q = new URLSearchParams(loc.search).get('relay');   // zcloud (D953): then the session server's own (/graj.json), then a public page's cloud
  const u = new URL(q || (!SITE.graj && cloudHere(loc) ? CHMURA.relay : '/relay'), loc.href);   // relay (chmura.mjs), else this site's /relay
  if (u.protocol === 'https:') u.protocol = 'wss:'; else if (u.protocol === 'http:') u.protocol = 'ws:';
  if (u.protocol !== 'wss:' && u.protocol !== 'ws:') throw new Error(q ? 'Zły adres usługi pokoi w ?relay=.'
    : 'Strona otwarta z pliku nie ma usługi pokoi: podaj ?relay= albo zaproś linkiem (ZAPROŚ GRACZA).');
  return u.href;
}
export const NO_SERVICE = 'Nie ma połączenia z usługą pokoi (5-znakowe kody). Zaproś znajomego linkiem: ZAPROŚ GRACZA — działa bez niej.';   // Z269
// Z269: is there a room service to offer here — ?relay= in the address, or a page over https (a deployment with its own /relay). A page over
// plain http (http.server, the public copy, the remarks server) has none: its UTWÓRZ POKÓJ / DOŁĄCZ only waited and failed (v234), so it hides them
export const SITE = { graj: false };   // zinternet (Z462): true when this site's /graj.json answered — the session server has rooms over plain http too
export const lobbyHere = (loc = location) => SITE.graj || !!new URLSearchParams(loc.search || '').get('relay') || loc.protocol === 'https:' || cloudHere(loc);
export const turnHere = (loc = location) => { try { return SITE.graj ? null : turnUrlOf(relayUrl(loc)); } catch { return null; } };   // zcloud (D954): /turn
// beside this page's relay — none from the session server (its pipe instead); a relay without /turn (wrangler dev, an old deployment) answers 404
export const NO_LOBBY = 'To wygląda na kod pokoju (5 znaków), a tu nie ma usługi pokoi. Poproś gospodarza o link zaproszenia (Załóż pokój u niego).';
export const WHY = {   // the relay's reasons (its error message, or the close code when the message got lost)
  'no-room': 'Nie ma pokoju o tym kodzie. Sprawdź kod u gospodarza.', full: 'Pokój jest pełny (8 graczy).',
  'host-left': 'Gospodarz zamknął pokój.', idle: 'Pokój wygasł po 15 min bez nowych graczy.', life: 'Pokój wygasł po 3 godzinach.',
  empty: 'Pokój wygasł: przez 5 min nikt się nie połączył.',   // (zcloud D951: rules.js LIMITS.empty)
  slow: 'Łączenie z gospodarzem trwało za długo. Dołącz jeszcze raz.', rate: 'Za dużo wiadomości naraz. Spróbuj za chwilę.',
  busy: 'Za dużo dołączeń do tego pokoju. Gospodarz może utworzyć nowy.', 'too-big': 'Za dużo danych dla usługi pokoi.',
  rejected: 'Gospodarz nie przyjął połączenia.', bad: 'Usługa pokoi nie zrozumiała wiadomości.' };
const CLOSE = { 4404: 'no-room', 4409: 'full', 4410: 'host-left', 4408: 'idle', 4429: 'rate', 4413: 'too-big', 4403: 'rejected', 4400: 'bad' };
export const net = { WebSocket: globalThis.WebSocket, ping: 25000, open: 10000 };   // the Node test swaps the socket class

// One relay socket: `on.msg` gets every message but errors and pongs; `on.end(text)` once, when it closes (never after `close()`).
function connect(url, on) {
  let ws, open = false, done = false, why = null, beat = null, wait = null;
  const stop = (text) => { if (done) return; done = true; clearInterval(beat); clearTimeout(wait);
    try { ws.close(1000); } catch { /* not open yet */ } if (text) on.end(text); };
  const put = (m) => { if (!done && ws.readyState === 1) ws.send(JSON.stringify(m)); };
  try { ws = new net.WebSocket(url); } catch { done = true; queueMicrotask(() => on.end(NO_SERVICE)); return { put() {}, close() {} }; }
  beat = setInterval(() => put({ t: 'ping' }), net.ping);   // keeps the socket open; the relay does not count it as signalling
  wait = setTimeout(() => { if (!open) stop(NO_SERVICE); }, net.open);
  ws.onopen = () => { open = true; };
  ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; }
    if (!m || typeof m !== 'object' || done) return; if (m.t === 'error') why = m.e; else if (m.t !== 'pong') on.msg(m); };
  ws.onclose = (e) => stop(open ? WHY[why || CLOSE[e.code]] || 'Usługa pokoi zamknęła połączenie.' : NO_SERVICE);
  return { put, close: () => stop(null) };
}

// Trickle ICE on one link: its own candidates go out by `put`; the other side's wait until its description is set (`ready()`).
function trickle(pc, put) {
  const wait = [], add = (c) => pc.addIceCandidate(c).catch(() => { /* a stale or foreign candidate: the others still connect */ });
  pc.addEventListener('icecandidate', (e) => { if (e.candidate) put(e.candidate.toJSON ? e.candidate.toJSON() : e.candidate); });
  return { take(c) { if (!c || typeof c.candidate !== 'string') return; if (pc.remoteDescription) add(c); else wait.push(c); },
    ready() { for (const c of wait.splice(0)) add(c); } };
}
async function describe(pc, map, widz = false, pipe = null) {   // this side's description now, in the manual codes' format (its candidates follow by trickle)
  await pc.setLocalDescription(); return JSON.stringify({ version: PROTOCOL, map, ...(widz ? { widz: 1 } : {}), ...(pipe ? { pipe } : {}),   // (Z311: widz;
    description: pc.localDescription.toJSON() });   // zinternet: pipe — readCode ignores it, an older guest too)
}

// The host: `code(c)` when the room is open; for every guest `makeLink()` gives a hostPeer link (null: the room is full), the lobby sends
// its offer and applies the guest's answer; a guest who leaves the relay before the game connects has his link closed. `ended(text)`: the
// relay closed (the game goes on); then, and on `close()`, every link not seated yet is closed too (it would keep a seat for nobody).
export function hostRoom(url, { map, makeLink, code, ended, pipe = false, gosp = null, turn = null }) {   // pipe, gosp (zinternet): /graj.json's rura; the host token
  // turn (zcloud fix, D952): chmura.mjs turnSource — the room's TURN key (k in 'room') asked for credentials when the first guest comes, before his link
  const links = new Map(), early = new Set(); let mine = null, over = false;   // the relay's guest id → that guest's link and its trickle; mine: this room's code and TURN key
  const half = (g) => g.link.id === null && !g.link.watching;   // not seated yet (Z311: a spectator has no seat, ever — once welcomed he is no half-made link)
  const cut = (text) => { for (const [id, g] of [...links]) { links.delete(id); if (half(g)) g.link.close(text); } };
  const hu = new URL(url); if (gosp) hu.searchParams.set('gosp', gosp);   // (zinternet: a host's page over the public address shows its token)
  const sock = connect(hu.href, { end: (text) => { over = true; cut('Usługa pokoi zamknęła się przed połączeniem gościa.'); ended(text); }, msg: async (m) => {
    const g = links.get(m.t === 'left' ? m.id : m.from);
    if (m.t === 'room' && normalCode(m.code)) { mine = { code: m.code, k: typeof m.k === 'string' ? m.k : null }; code(m.code); }
    else if (m.t === 'guest' && Number.isSafeInteger(m.id)) {
      if (turn && mine && mine.k) { await turn.join(mine.code, mine.k);   // (≤ CHMURA.wait; none: STUN only — the guest's answer waits meanwhile)
        if (over || early.delete(m.id)) return; }   // (the room closed, or this guest left, while it was asked)
      const link = makeLink(); if (!link) { sock.put({ t: 'reject', to: m.id, e: 'full' }); return; }
      const ice = trickle(link.pc, (c) => sock.put({ t: 'candidate', to: m.id, c })), token = pipe && link.armPipe ? newToken() : null;
      links.set(m.id, { link, ice, token });
      try { sock.put({ t: 'offer', to: m.id, code: await describe(link.pc, map, false, token) }); }
      catch (err) { links.delete(m.id); link.close(err.message); sock.put({ t: 'reject', to: m.id }); } }
    else if (m.t === 'answer' && g && typeof m.code === 'string') {
      if (isWidz(m.code) && g.link.spectate) g.link.spectate();   // Z311: a spectator's answer — his link gets no seat
      try { await acceptCode(g.link.pc, m.code, 'answer', map); g.ice.ready(); if (g.token) g.link.armPipe({ url: pipeUrl(url, g.token, 'h', gosp), side: 'h' }); }
      catch (err) { g.link.close(err.message); } }
    else if (m.t === 'candidate' && g) g.ice.take(m.c);
    else if (m.t === 'left' && !g && turn) { early.add(m.id); if (early.size > 64) early.clear(); }
    else if (m.t === 'left' && g) { links.delete(m.id); if (half(g)) g.link.close('Gość zrezygnował przed połączeniem.'); } } });
  return { close: () => { over = true; sock.close(); cut('Pokój zamknięty przed połączeniem gościa.'); } };
}

// A guest: `joined()` once the relay found the room; `makeLink()` gives a guestPeer link when the host's offer comes, the lobby answers;
// the page closes the lobby once seated. `ended(text)`: the relay closed before that (the link, if any, is closed too).
export function joinRoom(url, room, { map, makeLink, joined, ended, elsewhere = null, widz = false, turn = null }) {   // turn (zcloud fix): as hostRoom's   // widz (Z311): a spectator's answer   // elsewhere(code) (Z117 slice 9): the host's offer is
  // of the other map — true when the page goes there (this socket closes: the host drops the half-made link; the page joins again there)
  const u = new URL(url); u.searchParams.set('room', room); let link = null, ice = null, offered = false, tp = null, over = false; const early = [];   // (candidates before the offer)
  const sock = connect(u.href, { end: (text) => { over = true; if (link) link.close(text); ended(text); }, msg: async (m) => {
    if (m.t === 'joined') { if (turn && typeof m.k === 'string') tp = turn.join(room, m.k); joined(); }   // (zcloud fix: TURN asked at once, awaited at the offer)
    else if (m.t === 'candidate') { if (ice) ice.take(m.c); else early.push(m.c); }
    else if (m.t === 'offer' && !offered && typeof m.code === 'string') { if (elsewhere && elsewhere(m.code)) { sock.close(); return; }
      offered = true; if (tp) { await tp; if (over) return; }
      link = makeLink(); ice = trickle(link.pc, (c) => sock.put({ t: 'candidate', c }));
      for (const c of early.splice(0)) ice.take(c);
      try { await acceptCode(link.pc, m.code, 'offer', map); ice.ready(); const tok = pipeOf(m.code);
        if (tok && link.armPipe) link.armPipe({ url: pipeUrl(url, tok, 'g'), side: 'g' });   // zinternet: the pipe if WebRTC does not come up
        sock.put({ t: 'answer', code: await describe(link.pc, map, widz) }); }
      catch (err) { sock.close(); link.close(err.message); } } } });
  return { close: () => { over = true; sock.close(); } };
}

// The page's buttons: UTWÓRZ POKÓJ (#room-new, the code in #room-show) and DOŁĄCZ (#room-join with #room-code). `startHost()` starts the
// page's own game if it is not running; `hostLink()` and `guestLink(seated)` make the page's links; `refresh()` redraws its buttons.
export function wireLobby({ $, status, map, startHost, hostLink, guestLink, refresh, elsewhere = null, loc = location, widz = () => false,
  pipe = false, onCode = null, again = null, turn = null }) {   // turn (zcloud fix, D952): chmura.mjs turnSource   // zinternet (Z462): pipe — /graj.json's rura; onCode(code or null) — the page's link row (graj_page.mjs),
  // again(text) → ms or null: the room ended (the relay's 10 min / 15 min / 3 h, D54's cost limits) — open it again after ms (the session's code
  // comes back: the link sent stays good), quietly   // widz (Z311)   // elsewhere(code, hash):
  // Z117 slice 9 — the host plays the other map: the page loads itself there, the room code in #room= (joined again from there)
  const S = { host: null, join: null }, show = (c) => { $('room-show').textContent = c || ''; };
  const where = () => { try { return relayUrl(loc); } catch (err) { status(err.message); return null; } };
  $('room-new').onclick = () => { const url = where(); if (!url || S.host) return; startHost(); if (!$('room-show').textContent) status('Łączę z usługą pokoi…');
    S.host = hostRoom(url, { map, makeLink: hostLink, pipe, turn, gosp: new URLSearchParams(loc.search || '').get('gosp'),
      code: (c) => { const was = $('room-show').textContent; show(c); if (was !== c) status(`Kod pokoju: ${c}. Podaj go znajomym: wpisują go i wybierają DOŁĄCZ.`);
        if (onCode) onCode(c); },   // (reopened with the same code: nothing said)
      ended: (text) => { S.host = null; const ms = again ? again(text) : null;
        if (ms != null) { setTimeout(() => { if (!S.host) $('room-new').onclick(); }, ms); refresh(); return; }   // (zinternet: the code and the link stay shown)
        show(''); if (onCode) onCode(null); status(`${text} Twoja gra trwa; nowy kod: Załóż pokój jeszcze raz (UTWÓRZ POKÓJ).`); refresh(); } });
    refresh(); };
  const join = () => { if (S.join || $('room-join').disabled) return; const code = normalCode($('room-code').value);
    if (!code) { status('Kod pokoju to 5 znaków: litery i cyfry (bez O, I, L, U, 0 i 1).'); return; }
    const url = where(); if (!url) return; $('room-code').value = code; status(`Szukam pokoju ${code}…`);
    S.join = joinRoom(url, code, { map, widz: widz(), turn, elsewhere: elsewhere && ((c) => elsewhere(c, '#room=' + code)),
      makeLink: () => guestLink(() => { S.join?.close(); S.join = null; refresh(); }),
      joined: () => status('Pokój znaleziony. Łączę z gospodarzem…'), ended: (text) => { S.join = null; status(text); refresh(); } });
    refresh(); };
  $('room-join').onclick = join;
  $('room-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') join(); });
  const back = roomOf(loc);   // Z117 slice 9: back from another map with the room code (#room=) — join at once; zcloud (D953): a room's link (?room=) too
  if (back) { if (/^#room=/.test(loc.hash || '')) { try { history.replaceState(null, '', loc.pathname + loc.search); } catch { /* a page from a file */ } }
    dropRoomParam(loc); $('room-code').value = back; setTimeout(join, 0); }
  return { get hosting() { return !!S.host; }, get joining() { return !!S.join; },
    cancel() { if (S.join) { S.join.close(); S.join = null; } } };
}
