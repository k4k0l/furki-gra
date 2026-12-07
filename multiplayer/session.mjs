import { PROTOCOL, Replica, HELD, ACTIONS } from './room.mjs';
import { openLink } from './rtc.mjs';

// A connection owns its seat. An input packet cannot select another player's car.
// MP0.5: the seat is taken only once the welcome is really sent (an oversize welcome used to leave a ghost seat); publish after the
// guest left does nothing (it used to throw); the other side's 'Rozłącz' reads as a leave.
export function hostPeer(room, iceServers, map, onClose) {
  let id = null;
  const link = openLink(iceServers, {
    ready() {
      try { id = room.join(); }
      catch (error) { link.close(error.message); return; }
      if (!link.send('control', { kind: 'welcome', version: PROTOCOL, map, id, frame: room.frame(id) })) {
        room.leave(id); id = null; link.close('Nie udało się wysłać powitania.'); }
    },
    message(channel, packet) {
      if (id === null || channel !== 'motion' || packet.kind !== 'input' || !Array.isArray(packet.inputs)) return;
      for (const e of packet.inputs.slice(-8)) if (Array.isArray(e)) room.input(id, e[0], e[1]);   // oldest first; repeats are ignored by the room
    },
    closed(reason) {
      if (id !== null) room.leave(id);
      id = null; onClose(reason);
    }
  }, 'Gracz wyszedł.');
  return { ...link, get id() { return id; }, publish() {
    if (id === null || !room.has(id)) return false;
    return link.send('motion', { kind: 'frame', frame: room.frame(id) });
  } };
}

// The guest sends its keys when one changes (call input with the new state) and again every beat; each packet carries the last
// HISTORY numbered snapshots, so a lost packet costs nothing and a quick tap is never lost.
const HISTORY = 4;
const same = (a, b) => ['throttle', 'brake', 'back', 'steer', ...HELD, ...ACTIONS].every((k) => (a[k] ?? 0) === (b[k] ?? 0));   // (MP3.2: sprint, hop)
export function guestPeer(iceServers, map, onWelcome, onClose) {
  const replica = new Replica(), history = [];
  let id = null, sequence = 0;
  const link = openLink(iceServers, {
    ready() {},
    message(channel, packet) {
      if (channel === 'control' && packet.kind === 'welcome' && id === null) {
        if (packet.version !== PROTOCOL || packet.map !== map || !Number.isSafeInteger(packet.id)
          || !replica.accept(packet.frame)) { link.close('Niezgodna wersja gry lub mapy.'); return; }
        id = packet.id;
        onWelcome(id);
      }
      if (id !== null && channel === 'motion' && packet.kind === 'frame') replica.accept(packet.frame);
    },
    closed: onClose
  }, 'Gospodarz zakończył grę.');
  return { ...link, replica, get seq() { return sequence; }, input(controls, fresh = false) {   // fresh (MP3.3): a new number every beat
    if (id === null) return false;
    if (fresh || !history.length || !same(history[history.length - 1][1], controls)) { history.push([++sequence, { ...controls }]); if (history.length > HISTORY) history.shift(); }
    return link.send('motion', { kind: 'input', inputs: history });
  } };
}
