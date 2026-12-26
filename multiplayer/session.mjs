import { PROTOCOL, Replica, HELD, ACTIONS, PEDAL } from './room.mjs';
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
export function hostPeer(room, iceServers, map, onClose, hooks = {}) {
  let id = null, watch = null, wantWatch = false, recAt = -Infinity;   // recAt (Z311): when this link last got the record
  const link = openLink(iceServers, {
    ready() {
      if (wantWatch) {
        if (hooks.widzOk && !hooks.widzOk(link)) { link.send('control', { kind: 'widz-no', text: SAYW.full }); link.close(SAYW.full); return; }
        watch = watchState(room); odefs();
        if (!link.send('control', watchWelcome(room, map, watch, PROTOCOL, switchState()))) { watch = null; link.close('Nie udało się wysłać powitania.'); return; }
        if (hooks.joined) hooks.joined(null, link); if (hooks.widz) hooks.widz(link, 1); return; }
      try { id = room.join(); }
      catch (error) { link.send('control', { kind: 'refuse', text: error.message }); link.close(error.message); return; }   // Z231 (D423): the guest reads why
      // (a full room: 'Pokój jest pełny.' — was the bye alone: 'Gospodarz zakończył grę.' on his page)
      odefs();
      if (!link.send('control', welcomePacket(room, map, id))) {
        room.leave(id); id = null; link.close('Nie udało się wysłać powitania.'); return; }
      if (hooks.joined) hooks.joined(id, link);
    },
    message(channel, packet) {
      if (watch) { if (channel !== 'control' || !packet) return; if (packet.kind === 'watch') watchSet(room, watch, packet);
        else if (packet.kind === 'rec?' && hooks.recFor) recOut(); return; }
      if (wantWatch) return;   // (a spectator's link before its welcome: nothing of his counts)
      if (id !== null && channel === 'control' && packet && packet.kind === 'say') { if (hooks.say) hooks.say(id, packet); return; }
      if (id === null || channel !== 'motion' || packet.kind !== 'input' || !Array.isArray(packet.inputs)) return;
      for (const e of packet.inputs.slice(-8)) if (Array.isArray(e)) room.input(id, e[0], e[1]);   // oldest first; repeats are ignored by the room
      if (packet.fa != null && room.ackFrame) room.ackFrame(id, packet.fa);   // Z231c (D454): the newest frame he has (vdelta.mjs)
    },
    closed(reason) {
      if (watch) { watch = null; if (hooks.widz) hooks.widz(link, -1); }
      if (id !== null) { room.leave(id); if (hooks.left) hooks.left(id); }   // Z231 (D422): hooks.left — the page's per-guest state (the chat hub's seat)
      id = null; onClose(reason);
    }
  }, 'Gracz wyszedł.');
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
    ready() {},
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
      if (channel === 'control' && packet && packet.kind === 'odef' && hooks.odef) hooks.odef(packet);   // (before the welcome too: it comes first)
      if (id !== null && channel === 'control' && packet && packet.kind === 'rec' && hooks.rec) hooks.rec(packet);   // Z311: the record he asked for
      if (hooks.widz && channel === 'control' && packet && packet.kind === 'widz-no') link.close(SAYW.full);   // Z311: the stand is full (its own words)
    },
    closed: onClose
  }, 'Gospodarz zakończył grę.');
  return { ...link, replica, get seq() { return sequence; }, input(controls, fresh = false) {   // fresh (MP3.3): a new number every beat
    if (id === null || hooks.widz) return false;   // (Z311: a spectator sends no keys)
    if (fresh || !history.length || !same(history[history.length - 1][1], controls)) { history.push([++sequence, { ...controls }]); if (history.length > HISTORY) history.shift(); }
    return link.send('motion', { kind: 'input', inputs: history, ...(replica.current ? { fa: replica.current.tick } : {}) });   // Z231c (D454): fa — the newest
    // frame this page has: the host codes the cars and people of the next ones against it (vdelta.mjs; an older host ignores it)
  }, watch(o) { return id !== null && !!hooks.widz && link.send('control', { kind: 'watch', ...o }); },   // Z311: { follow: id } | { at: [x, y] }
  askRec() { return id !== null && !!hooks.widz && link.send('control', { kind: 'rec?' }); } };
}
