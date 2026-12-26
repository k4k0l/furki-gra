// Transport-independent authority. A guest supplies controls, never a pose or score.
// MP0.5: inputs are numbered snapshots of the held keys, sent when a key changes and again every beat (the motion channel may lose
// any one packet, so each packet carries the last few). The room queues the new ones and applies one per step in order, so a key
// tapped between two steps still acts for exactly one step. One-off actions (door, fire, horn, weapon switch) are rising counters, never a held
// state: the game is told how many new presses came this step, once, even when the same packet arrives twice.
import { vdState, vdAck, vdEncode, vdDecode } from './vdelta.mjs';   // Z231c (D454, D456): the cars and people in a frame as changes against the guest's acknowledged one
export const RATE = 23, TICK_MS = 1000 / RATE;   // D107 (v160): 23 steps a second, the original's pace, as the sandbox; 30 in v114–v159 (D43/Z131)
// the guest predicts its car as the host moves it and MP3's thresholds hold at 30 on both machines (Node 22 and 25, 11 seeds)
export const PROTOCOL = 4;   // (3: v162 — the room's rate went to 23 in v160; a 30-step page must not share a room with it; 4: Z150/Z159 — the police mode and
// new bubble codes in the frames: an older page drew 'undefined' over a fined player)
export const NEUTRAL = Object.freeze({ throttle: 0, brake: 0, back: 0, steer: 0 });
export const ACTIONS = ['door', 'fire', 'horn', 'next', 'prev', 'tap', 'job'];   // Z110: X and Z switch the weapon (one switch per press); Z149: tap — the fire key's
// key-downs (fire counts on while held; in cuffs only a fresh press counts); Z238: job — K, take or quit an order (jobs.js)
export const HELD = ['drift', 'sprint', 'jump'];   // keys held down (0/1) besides the driving ones (MP3.2: sprint and hop on foot)
const QUEUE = 4, EXPIRE = 10;
export const FULL = 'Pokój jest pełny.';   // Z231 (D423): the 9th page's refusal — the host's link tells the guest this text (session.mjs refuse)

export const PEDAL = 'pedal';   // Z353 (D509): an analog control's depth of the held driving key, 0–1 (the touch stick, a test's foot; automat.js) — optional
function validInput(c) {
  return c && [c.throttle, c.brake, c.back].every(v => v === 0 || v === 1) && [-1, 0, 1].includes(c.steer) && HELD.every(h => [undefined, 0, 1].includes(c[h]))
    && (c[PEDAL] === undefined || (typeof c[PEDAL] === 'number' && c[PEDAL] >= 0 && c[PEDAL] <= 1))
    && ACTIONS.every(a => c[a] === undefined || (Number.isSafeInteger(c[a]) && c[a] >= 0));
}
const pick = (c) => { const o = { throttle: c.throttle, brake: c.brake, back: c.back, steer: c.steer }; for (const h of HELD) if (c[h] !== undefined) o[h] = c[h];
  if (c[PEDAL] !== undefined) o[PEDAL] = c[PEDAL];
  for (const a of ACTIONS) if (c[a] !== undefined) o[a] = c[a]; return o; };

export class Room {
  constructor(game, capacity = 8) {
    this.game = game;
    this.capacity = capacity;
    this.tick = 0;
    this.nextId = 1;
    this.players = new Map();
  }

  join() {
    if (this.players.size >= this.capacity) throw new Error(FULL);
    let id = this.nextId++; while (this.game.has && this.game.has(id)) id = this.nextId++;   // Z231 (D421): never an id the game still has (a bot's)
    this.game.join(id);
    this.players.set(id, { input: NEUTRAL, queue: [], seq: -1, applied: -1, counts: {}, heard: this.tick });
    return id;
  }

  leave(id) {   // Z117 slice 9: the game is told whether he ever sent a key (a page that closed at the welcome — another map — never did)
    const p = this.players.get(id); if (this.players.delete(id)) this.game.leave(id, p.seq >= 0);
  }
  rejoin(id) {   // AI-B8 (D104): a guest back to the seat a bot kept for him (the same id, his player, car and score); null when none is kept
    if (this.players.has(id) || !(this.game.kept && this.game.kept(id)) || this.players.size >= this.capacity) return null;
    this.game.join(id); this.players.set(id, { input: NEUTRAL, queue: [], seq: -1, applied: -1, counts: {}, heard: this.tick }); return id;
  }

  has(id) { return this.players.has(id); }

  // A snapshot numbered seq; older or repeated numbers only prove the player is still there.
  input(id, seq, controls) {
    const p = this.players.get(id);
    if (!p || !Number.isSafeInteger(seq) || !validInput(controls)) return;
    p.heard = this.tick;
    if (seq <= p.seq) return;
    p.seq = seq; p.queue.push({ seq, controls: pick(controls) }); if (p.queue.length > QUEUE) p.queue.shift();
  }

  step() {
    this.tick++;
    const inputs = new Map();
    for (const [id, p] of this.players) {
      if (p.queue.length) { const q = p.queue.shift(); p.input = q.controls; p.applied = q.seq; }
      const live = this.tick - p.heard <= EXPIRE, c = live ? { ...p.input } : { ...NEUTRAL };
      for (const a of ACTIONS) if (p.input[a] !== undefined) {   // new presses since the last step, counted once
        const was = p.counts[a] ?? 0; c[a] = live ? Math.max(0, p.input[a] - was) : 0; if (live) p.counts[a] = Math.max(was, p.input[a]); }
      inputs.set(id, c);
    }
    this.game.step(inputs);
  }

  // Z231c (D454): the guest has the frame of this tick (session.mjs: `fa` in his input packets) — from then on his frames' cars are coded against
  // the newest one he acknowledged, his people too (vdelta.mjs; a game that says vdelta: the town); a seat that never acknowledges gets them as before
  ackFrame(id, tick) { const p = this.players.get(id); if (p && Number.isSafeInteger(tick) && tick <= this.tick) vdAck(p.vd || (p.vd = vdState()), tick); }

  // ack: the number of the input applied in the last step (prediction replays from there); null for a seat that is gone.
  frame(id) {
    const p = this.players.get(id); if (!p) return null;
    const world = this.game.view(id);
    return { tick: this.tick, ack: p.applied, world: p.vd && this.game.vdelta ? vdEncode(p.vd, this.tick, world) : world };
  }
}

export class Replica {
  constructor() { this.current = null; this.heard = []; this.vd = new Map(); }   // heard (Z109): the sounds of every accepted frame, until the page plays them;
  // vd (Z231c, D454): the cars and people of the last frames by tick — a coded frame's base (vdelta.mjs)
  accept(frame) {
    if (!Number.isSafeInteger(frame?.tick) || frame.tick < 0 || !frame.world) return false;
    if (this.current && frame.tick <= this.current.tick) return false;
    const wire = frame.world.vb != null ? JSON.stringify(frame).length : 0;   // (a coded frame: its size as it came — the page's diagnostics, frame.wire)
    if (!vdDecode(this.vd, frame.world, frame.tick)) return false;   // (a base he no longer has: the frame is not used — the next acknowledgement fixes it)
    if (wire) Object.defineProperty(frame, 'wire', { value: wire });
    this.current = frame;
    if (Array.isArray(frame.world.sfx)) { this.heard.push(...frame.world.sfx.filter((e) => e && typeof e.type === 'string'));
      if (this.heard.length > 64) this.heard.splice(0, this.heard.length - 64); }
    return true;
  }
}
