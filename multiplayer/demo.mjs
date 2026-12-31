import { Room, TICK_MS } from './room.mjs';
import { hostPeer, guestPeer } from './session.mjs';
import { DEFAULT_ICE } from './rtc.mjs';
import { loadCore } from './core.mjs';
import { startClock } from './clock.mjs';
import { wireLobby, turnHere } from './lobby.mjs';   // MP4: the room code through the relay, besides the manual codes
import { turnSource } from './chmura.mjs';   // zcloud (Z463, D954): TURN credentials beside the relay (none: STUN only)
import { wireInvites } from './invite.mjs';   // Z151 (D111): the invitation link and the short answer, several invitations at once

await loadCore();   // pitch.mjs reads sandbox globals when it is evaluated
const { createPitch, pitch, MAP } = await import('./pitch.mjs');
const { pitchBot } = await import('./bots/pitchbot.mjs');   // AI-B0 (D90): a bot is a seat that gives its keys through room.input
const bots = [];

const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const peers = new Set(), keys = new Set();
let room, guest, myId, seq = 0, busy = 0, lastFrame;
const status = text => { $('status').textContent = text; invites?.say(text); };
const TURN = turnSource(turnHere(location));   // (asked only in a room, with the member's key from the relay — lobby.mjs, zcloud fix D952)
const ice = () => { const t = $('ice').value.trim(); return t ? JSON.parse(t) : [...DEFAULT_ICE, ...TURN.ice()]; };   // MP0: public STUN unless set
let lobby = null, invites = null;   // MP4 (wireLobby below): the relay sockets of this page; Z151 (wireInvites): the invitations
function buttons() {
  const lj = !!lobby?.joining, inv = invites ? invites.count : 0;
  $('host').disabled = $('join').disabled = busy || !!room || !!guest || lj;
  $('offer').disabled = busy || !!guest || lj || (!!room && peers.size >= room.capacity - 1);   // Z151: ZAPROŚ GRACZA opens the room itself
  $('bot').disabled = busy || !room || room.players.size >= room.capacity;
  $('room-new').disabled = busy || !!guest || lj || !!lobby?.hosting;
  $('room-join').disabled = busy || !!room || !!guest || lj;
  $('apply').disabled = busy || !inv;
  $('cancel').disabled = busy || !(inv || guest || lj);
  invites?.render();
}
async function guard(run) {   // (Z151: busy is a count — an answer can be taken while an invitation gathers its addresses)
  busy++; buttons();
  try { await run(); } catch (err) { status(err.message); }
  finally { busy--; buttons(); }
}
function action(id, run) { $(id).onclick = () => guard(run); }
function startHost() {
  room = new Room(createPitch());
  myId = room.join();
  status('Prowadzisz mecz. Możesz zaprosić znajomych.');
}
function hostLink() {
  const link = hostPeer(room, ice(), MAP, reason => {
    peers.delete(link);
    invites?.drop(link);
    status(reason); buttons();
  });
  peers.add(link); return link;
}
function guestLink(seated) {
  const link = guestPeer(ice(), MAP, id => {
    myId = id; status('Grasz w pokoju gospodarza.'); if (seated) seated();
  }, reason => {
    guest = null; myId = null; lastFrame = null;
    $('outgoing').value = ''; status(reason); invites?.left(); buttons(); draw();
  });
  guest = link; return link;
}
action('host', startHost);
action('bot', async () => { bots.push(pitchBot(room, pitch, bots.length % 2 ? 'keeper' : 'attack')); status(`Botów na boisku: ${bots.length}.`); });
action('cancel', () => {
  if (lobby?.joining && !guest) status('Anulowano dołączanie.');
  lobby?.cancel(); invites?.cancelAll(); guest?.close();
  $('outgoing').value = '';
});
const roomLink = () => (peers.size >= room.capacity - 1 ? null : hostLink());   // null: the room is full
lobby = wireLobby({ $, status, map: MAP, startHost: () => { if (!room) startHost(); }, hostLink: roomLink, guestLink, refresh: buttons, turn: TURN });
invites = wireInvites({ $, status, map: MAP, startHost, hostLink: roomLink, guestLink, refresh: buttons, hosting: () => !!room, guesting: () => !!guest || !!lobby?.joining,
  run: guard, share: 'Wbijaj na boisko w Furki:' });
buttons();
for (const type of ['keydown', 'keyup']) window.addEventListener(type, event => {
  if (event.target.matches('textarea, input[type=text]') || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(event.code)) return;
  event.preventDefault();
  if (type === 'keydown') keys.add(event.code); else keys.delete(event.code);
  if (guest) guest.input(controlsNow());   // MP0.5: a change goes out at once (and again with every beat), so a quick tap is never lost
});
window.addEventListener('blur', () => keys.clear());
document.addEventListener('focusin', e => { if (e.target.matches('textarea, input[type=text]')) keys.clear(); });
canvas.onclick = () => document.activeElement.blur();
const pressed = key => Number(keys.has(key));
// One beat of the clock (clock.mjs, a Worker, so a hidden host tab keeps the room at 30 steps/s): the host runs the steps it owes
// (at most 5) and sends one frame — the newest — to each guest; a guest sends its keys. Drawing runs separately on animation frames.
function controlsNow() { return { steer: pressed('ArrowRight') - pressed('ArrowLeft'), throttle: pressed('ArrowUp'), back: pressed('ArrowDown'), brake: pressed('Space') }; }
function update(steps) {
  const controls = controlsNow();
  if (room) {
    for (let i = 0; i < steps; i++) { room.input(myId, ++seq, controls); for (const b of bots) b.think(); room.step(); }
    for (const peer of peers) peer.publish();
    lastFrame = room.frame(myId);
  } else if (guest) {
    guest.input(controls);
    lastFrame = guest.replica.current;
  }
}
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / (pitch.x1 - pitch.x0 + 1.2), canvas.height / (pitch.y1 - pitch.y0 + 0.6));
  ctx.setTransform(scale, 0, 0, -scale, canvas.width / 2 - pitch.cx * scale, canvas.height / 2 + pitch.cy * scale);
  ctx.lineWidth = 0.025;
  ctx.strokeStyle = '#dddfcb';
  ctx.strokeRect(pitch.x0, pitch.y0, pitch.x1 - pitch.x0, pitch.y1 - pitch.y0);
  ctx.beginPath(); ctx.moveTo(pitch.cx, pitch.y0); ctx.lineTo(pitch.cx, pitch.y1); ctx.stroke();
  for (const x of [pitch.x0 - 0.4, pitch.x1])
    ctx.strokeRect(x, pitch.goalY[0], 0.4, pitch.goalY[1] - pitch.goalY[0]);
  const world = lastFrame?.world;
  $('score').textContent = world ? world.score.join(' : ') + ' · graczy: ' + world.cars.length : '0 : 0';
  if (!world) return;
  for (const car of world.cars) {
    ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(-car.heading * Math.PI / 180);
    ctx.fillStyle = 'hsl(' + (car.id * 101 % 360) + ' 70% 58%)';
    ctx.fillRect(-0.21, -0.45, 0.42, 0.9);
    if (car.id === myId) ctx.strokeRect(-0.21, -0.45, 0.42, 0.9);
    ctx.fillStyle = '#233940'; ctx.fillRect(-0.16, 0.12, 0.32, 0.12); ctx.restore();
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(world.ball.x, world.ball.y, 0.10, 0, 2 * Math.PI); ctx.fill();
}
startClock(update, TICK_MS);
(function frame() { draw(); requestAnimationFrame(frame); })();
