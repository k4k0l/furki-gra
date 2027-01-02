import { PROTOCOL, Replica, HELD, ACTIONS, PEDAL, RATE } from './room.mjs';
import { openLink } from './rtc.mjs'; import { switchState, switchCheck } from './netsw.mjs';
import { watchState, watchSet, watchFrame, watchWelcome } from './trybuna.mjs';   // Z311 (D416, D417): the spectator — a link without a seat

// A connection owns its seat. An input packet cannot select another player's car.
// MP0.5: the seat is taken only once the welcome is really sent (an oversize welcome used to leave a ghost seat); publish after the
// guest left does nothing (it used to throw); the other side's 'Rozłącz' reads as a leave.
// MG1 (Z313, D290): hooks — the chat over `control` (no PROTOCOL change: an old page ignores the kinds): host hooks.say(id, packet) for a
// guest's {kind: 'say'} (the id is this connection's seat, never the packet's), hooks.joined(id, link) once seated; guest hooks.chat(packet).
// Z319 (D374): hooks.odefFor(link) — the host's object definitions this link was not told yet (osiedle/js/objdef.js odefHost; hooks.odefSent marks them told once the link took them), sent on
// `control` before the welcome and before every frame, so a definition reaches a guest before the first frame that shows it (as vdefs in
// D227); guest hooks.odef(packet) — checked again there (odefAccept). No PROTOCOL change: a page without the hooks ignores the kind.
// Z311 (ztrybuna, D416–D418): link.spectate() before the channels open (an answer marked WIDZ:, a lobby answer with widz: 1) makes it a spectator's:
// no room.join, a welcome with id 0 and widz: 1, then the frames of the player he follows (trybuna.mjs watchFrame); from him only 'watch' (whom or
// where he looks) and 'rec?' (the record, hooks.recFor) — keys and chat lines are dropped (D416: read-only). hooks.widzOk(link) false — the stand is
// full; hooks.widz — one came (+1) or left (−1), the host's count; hooks.joined with no seat — he gets the chat's last lines as a guest does.
// zui1 (D934): hooks.seat(tok, link) — the seat for a new link instead of room.join() (it throws as room.join does when the room is full). With it
// the host waits for the guest's {kind: 'hello', tok} (its page's own token: town_demo.mjs, sessionStorage — a reload keeps it) before seating,
// at most hooks.helloMs (HELLO_MS): an older guest page sends none and is seated with tok null when the time is up.
// v285g (D3019, D3020): a spectator's {kind: 'krzyk', k, text} — „głos z trybuny” — goes to hooks.krzyk(link, packet) (the page's limits and the hub,
// osiedle/js/view_trybglos.js); its answer { ok: false, why } is sent back to him alone as {kind: 'krzyk-no', why} (guest hooks.krzykNo). His 'say'
// stays dropped (D416); a host without the hook ignores the kind, as an old host does.
// zmpgracz (D972): the hello carries the guest's nickname too ({kind: 'hello', tok, name}); hooks.named(id, name) once he is seated (before his welcome,
// so its first frame has it), again for a later {kind: 'name', name} (he changed it). At most NAME_MAX characters; the core cleans it (imiona.js).
export function hostPeer(room, iceServers, map, onClose, hooks = {}) {
  let id = null, watch = null, wantWatch = false, recAt = -Infinity;   // recAt (Z311): when this link last got the record
  let tok, up = false, seated = false, gone = false, timer = null, nm = '';   // zui1 review: the guest's token (undefined: no hello yet), the link open, seated; nm — his name
  const link = openLink(iceServers, {
    ready() { up = true;
      if (wantWatch) {
        if (hooks.widzOk && !hooks.widzOk(link)) { link.send('control', { kind: 'widz-no', text: SAYW.full }); link.close(SAYW.full); return; }
        watch = watchState(room); odefs();
        if (!link.send('control', watchWelcome(room, map, watch, PROTOCOL, switchState()))) { watch = null; link.close('Nie udało się wysłać powitania.'); return; }
        if (hooks.joined) hooks.joined(null, link); if (hooks.widz) hooks.widz(link, 1); return; }
      if (!hooks.seat || tok !== undefined) { seatNow(); return; }   // zui1 review: wait for the guest's hello (its token), not for ever
      timer = (hooks.later || setTimeout)(seatNow, hooks.helloMs ?? HELLO_MS);
    },
    message(channel, packet) {
      if (id === null && !seated && !watch && channel === 'control' && packet && packet.kind === 'hello') {   // zui1 review: the guest's page token
        tok = typeof packet.tok === 'string' ? packet.tok.slice(0, 40) : ''; nm = nameOf(packet); if (up && !wantWatch) seatNow(); return; }
      if (id !== null && channel === 'control' && packet && (packet.kind === 'name' || packet.kind === 'hello')) { if (hooks.named) hooks.named(id, nameOf(packet)); return; }   // D972
      if (watch) { if (channel !== 'control' || !packet) return; if (packet.kind === 'watch') watchSet(room, watch, packet);
        else if (packet.kind === 'rec?' && hooks.recFor) recOut();
        else if (packet.kind === 'krzyk' && hooks.krzyk) { const r = hooks.krzyk(link, packet);   // v285g (D3019): „głos z trybuny” — the page's limits; a refusal told to him alone
          if (r && !r.ok && r.why) link.send('control', { kind: 'krzyk-no', why: String(r.why).slice(0, 80) }); } return; }
      if (wantWatch) return;   // (a spectator's link before its welcome: nothing of his counts)
      if (id !== null && channel === 'control' && packet && packet.kind === 'say') { if (hooks.say) hooks.say(id, packet); return; }
      if (id === null || channel !== 'motion' || packet.kind !== 'input' || !Array.isArray(packet.inputs)) return;
      for (const e of packet.inputs.slice(-8)) if (Array.isArray(e)) room.input(id, e[0], e[1]);   // oldest first; repeats are ignored by the room
      if (packet.fa != null && room.ackFrame) room.ackFrame(id, packet.fa);   // Z231c (D454): the newest frame he has (vdelta.mjs)
    },
    closed(reason) {
      gone = true; if (timer != null) { (hooks.unlater || clearTimeout)(timer); timer = null; }
      if (watch) { watch = null; if (hooks.widz) hooks.widz(link, -1); }
      if (id !== null) { room.leave(id); if (hooks.left) hooks.left(id); }   // Z231 (D422): hooks.left — the page's per-guest state (the chat hub's seat)
      id = null; onClose(reason);
    }
  }, 'Gracz wyszedł.');
  function seatNow() {   // the seat, the welcome (Z231: a full room refused with its words)
    if (seated || gone || watch || wantWatch) return; seated = true; if (timer != null) { (hooks.unlater || clearTimeout)(timer); timer = null; }
    try { id = hooks.seat ? hooks.seat(tok || null, link) : room.join(); }   // zui1 (Z457, D934): the page's own choice of the seat (town_demo.mjs: his kept one)
    catch (error) { link.send('control', { kind: 'refuse', text: error.message }); link.close(error.message); return; }   // Z231 (D423): the guest reads why
    // (a full room: 'Pokój jest pełny.' — was the bye alone: 'Gospodarz zakończył grę.' on his page)
    if (room.netSeat) room.netSeat(id);   // znet2 (D1170): his seat came over the network — a jitter buffer before his first input (room.mjs JITTER)
    if (hooks.named) hooks.named(id, nm);   // zmpgracz (D972): his name before his welcome (v275h, D1949: none — '' — too: the page gives a friendly one)
    odefs();
    if (!link.send('control', welcomePacket(room, map, id))) {
      room.leave(id); id = null; link.close('Nie udało się wysłać powitania.'); return; }
    if (hooks.joined) hooks.joined(id, link); }
  function recOut() {   // Z311 (review): a spectator's 'rec?' — at most one copy of the record per REC_GAP ms a link (each is the whole JSON: CPU and the
    // control channel's buffer), and a refusal always answered with its reason (none: 1, why) — never a page waiting for ever
    const now = (hooks.now || Date.now)(); if (now - recAt < REC_GAP) { link.send('control', { kind: 'rec', none: 1, why: 'czesto' }); return; }
    recAt = now; const r = hooks.recFor(); if (!r) { link.send('control', { kind: 'rec', none: 1 }); return; }
    if (!link.send('control', { kind: 'rec', rec: r })) link.send('control', { kind: 'rec', none: 1, why: 'duzy' }); }   // (rtc.mjs: over 64 parts ≈ 768 KB — refused)
  function odefs() { const o = hooks.odefFor ? hooks.odefFor(link) : null; if (o && link.send('control', o) && hooks.odefSent) hooks.odefSent(link, o); }   // (told only once it went)
  return { ...link, get id() { return id; }, get widz() { return wantWatch; }, get watching() { return watch; },
    spectate() { if (id === null && !watch) wantWatch = true; return wantWatch; },
    publish() {
      if (watch) { odefs(); return link.send('motion', { kind: 'frame', frame: watchFrame(room, watch) }); }
      if (id === null || !room.has(id)) return false;
      odefs();
      return link.send('motion', { kind: 'frame', frame: room.frame(id) });
    } };
}

export const HELLO_MS = 1500;
export const NAME_MAX = 40;   // zmpgracz (D972): a name's characters at most on the wire (the core keeps 16 — imiona.js)
const nameOf = (p) => (p && typeof p.name === 'string' ? p.name.slice(0, NAME_MAX) : '');   // zui1 review: how long the host waits for a guest page's token before seating it without one
export function seatKept(room, game, links = [], tok = null, mem = null, now = Date.now(), quiet = RATE * 5) {   // zui1 (Z457 „gracz 3” with two people, D934)
  // a new page's seat. AI-B8's room.rejoin (no page ever called it: a reloaded guest got a new seat and his old one stayed as „gracz 2 [BOT]” in
  // every table, the uncle greeting „gracz 3”) — but only for HIS page (review: any newcomer inherited the newest kept seat and a short Wi-Fi drop
  // plus a join closed a live player). tok: the page's token (its sessionStorage — a reload keeps it); mem { tok: Map seat → token, left: Map seat →
  // ms it was left } the page's (town_demo.mjs). With a token: his old page still seated (reloaded, its link not yet seen closed) and silent for
  // `quiet` steps is closed — only that one — and he takes the seat a bot keeps for his token. Without one (an older page): a kept seat that had
  // no token either, left at most mem.age ms ago (60 s); else a new seat (room.join — it throws when the room is full).
  const M = mem || { tok: new Map(), left: new Map() }, T = M.tok, kept = game && game.idMaps ? game.idMaps().taken : new Set();
  if (tok) { for (const L of links) { const p = L && L.id != null ? room.players.get(L.id) : null;
      if (p && T.get(L.id) === tok && room.tick - p.heard > quiet) L.close('Gracz wrócił z nowej strony.'); }
    for (const k of [...kept].reverse()) if (T.get(k) === tok) { const id = room.rejoin(k); if (id != null) return id; } }
  else { const age = M.age ?? 60000;
    for (const k of [...kept].reverse()) if (!T.get(k) && now - (M.left.get(k) ?? -Infinity) <= age) { const id = room.rejoin(k); if (id != null) return id; } }
  const id = room.join(); if (tok) T.set(id, tok); else T.delete(id); return id; }
// A2 (D356): the welcome carries the host's switches off their default (none: no `sw`, the packet as before); a guest refuses one of another
// version, map or switches — the switches' refusal with this page's address on the host's (netsw.mjs switchCheck: url, text)
const REC_GAP = 5000;   // Z311 (review): ms between two copies of the record for one spectator
const SAYW = { version: 'Niezgodna wersja gry lub mapy.', full: 'Trybuna jest pełna (8 widzów) — spróbuj później.',
  widz: 'Gospodarz ma starszą wersję gry — bez trybuny (Z311): posadził Cię jak gracza, więc rozłączam.' };
export function welcomePacket(room, map, id, sw = switchState()) {
  return { kind: 'welcome', version: PROTOCOL, map, id, ...(Object.keys(sw).length ? { sw } : {}), frame: room.frame(id) }; }
export function welcomeRefusal(packet, map, mine = switchState(), loc = globalThis.location) {   // null: welcome; else { text[, url] }
  if (packet.version !== PROTOCOL || packet.map !== map || !Number.isSafeInteger(packet.id)) return { text: SAYW.version };
  const room = loc && /^#room=[0-9A-Za-z]{5}$/.test(loc.hash || '') ? loc.hash : '';   // (a relay room's code stays on the link; an invitation's #j= is spent)
  return switchCheck(packet.sw, mine, loc, room); }

// The guest sends its keys when one changes (call input with the new state) and again every beat; each packet carries the last
// HISTORY numbered snapshots, so a lost packet costs nothing and a quick tap is never lost.
const HISTORY = 4;
const same = (a, b) => ['throttle', 'brake', 'back', 'steer', ...HELD, ...ACTIONS].every((k) => (a[k] ?? 0) === (b[k] ?? 0)) && a[PEDAL] === b[PEDAL];   // (MP3.2: sprint,
// hop; Z353: an analog pedal)
export function guestPeer(iceServers, map, onWelcome, onClose, hooks = {}) {   // hooks.widz (Z311): this page watches — it sends no keys
  const replica = new Replica(), history = [];
  let id = null, sequence = 0;
  const link = openLink(iceServers, {
    ready() { const name = typeof hooks.name === 'function' ? hooks.name() : hooks.name;   // zmpgracz (D972): his nickname with it
      if ((hooks.tok || name) && !hooks.widz) {   // zui1 review: his page's token
        link.send('control', { kind: 'hello', tok: String(hooks.tok || '').slice(0, 40), ...(name ? { name: String(name).slice(0, NAME_MAX) } : {}) }); } },
    message(channel, packet) {
      if (channel === 'control' && packet.kind === 'welcome' && id === null) {
        const no = welcomeRefusal(packet, map); if (no) { if (hooks.switches && no.url != null) hooks.switches(no); link.close(no.text); return; }
        if (!!hooks.widz !== (packet.widz === 1)) { link.close(hooks.widz ? SAYW.widz : SAYW.version); return; }   // Z311: a host that seated a spectator (older page)
        if (!replica.accept(packet.frame)) { link.close(SAYW.version); return; }
        id = packet.id;
        onWelcome(id);
      }
      if (id === null && channel === 'control' && packet.kind === 'refuse' && typeof packet.text === 'string') { link.close(packet.text.slice(0, 160)); return; }   // Z231
      // (D423): the host's refusal before a seat — its text on this page (shown as text: textContent)
      if (id !== null && channel === 'motion' && packet.kind === 'frame') replica.accept(packet.frame);
      if (id !== null && channel === 'control' && packet && packet.kind === 'chat' && hooks.chat) hooks.chat(packet);
      if (id !== null && channel === 'control' && packet && packet.kind === 'news' && hooks.news) hooks.news(packet);   // zmpgracz (D973): the host's radio news
      if (channel === 'control' && packet && packet.kind === 'odef' && hooks.odef) hooks.odef(packet);   // (before the welcome too: it comes first)
      if (id !== null && channel === 'control' && packet && packet.kind === 'rec' && hooks.rec) hooks.rec(packet);   // Z311: the record he asked for
      if (hooks.widz && channel === 'control' && packet && packet.kind === 'widz-no') link.close(SAYW.full);   // Z311: the stand is full (its own words)
      if (hooks.widz && channel === 'control' && packet && packet.kind === 'krzyk-no' && hooks.krzykNo) hooks.krzykNo(packet);   // v285g (D3019): his shout refused
    },
    closed: onClose
  }, 'Gospodarz zakończył grę.');
  return { ...link, replica, get seq() { return sequence; }, input(controls, fresh = false) {   // fresh (MP3.3): a new number every beat
    if (id === null || hooks.widz) return false;   // (Z311: a spectator sends no keys)
    if (fresh || !history.length || !same(history[history.length - 1][1], controls)) { history.push([++sequence, { ...controls }]); if (history.length > HISTORY) history.shift(); }
    return link.send('motion', { kind: 'input', inputs: history, ...(replica.current ? { fa: replica.current.tick } : {}) });   // Z231c (D454): fa — the newest
    // frame this page has: the host codes the cars and people of the next ones against it (vdelta.mjs; an older host ignores it)
  }, watch(o) { return id !== null && !!hooks.widz && link.send('control', { kind: 'watch', ...o }); },   // Z311: { follow: id } | { at: [x, y] }
  askRec() { return id !== null && !!hooks.widz && link.send('control', { kind: 'rec?' }); },
  shout(text, k) { return id !== null && !!hooks.widz && link.send('control', { kind: 'krzyk', k, text: String(text || '').slice(0, 400) }); },   // v285g (D3019): a line from the stand
  rename(name) { return id !== null && !hooks.widz && link.send('control', { kind: 'name', name: String(name || '').slice(0, NAME_MAX) }); } };   // D972: a new nickname
}
