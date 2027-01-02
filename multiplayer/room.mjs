// Transport-independent authority. A guest supplies controls, never a pose or score.
// MP0.5: inputs are numbered snapshots of the held keys, sent when a key changes and again every beat (the motion channel may lose
// any one packet, so each packet carries the last few). The room queues the new ones and applies one per step in order, so a key
// tapped between two steps still acts for exactly one step. One-off actions (door, fire, horn, weapon switch) are rising counters, never a held
// state: the game is told how many new presses came this step, once, even when the same packet arrives twice.
import { vdState, vdAck, vdEncode, vdDecode } from './vdelta.mjs';   // Z231c (D454, D456): the cars and people in a frame as changes against the guest's acknowledged one
export const RATE = 23, TICK_MS = 1000 / RATE;   // D107 (v160): 23 steps a second, the original's pace, as the sandbox; 30 in v114–v159 (D43/Z131)
// the guest predicts its car as the host moves it and MP3's thresholds hold at 30 on both machines (Node 22 and 25, 11 seeds)
export const PROTOCOL = 5;   // (3: v162 — the room's rate went to 23 in v160; a 30-step page must not share a room with it; 4: Z150/Z159 — the police mode and
// new bubble codes in the frames: an older page drew 'undefined' over a fined player; 5: Z464 (zpad, D1058) — the analog steer in steps of 1/32: an older
// host's validInput dropped every one of them without a word, a pad's guest stood still — now the „older version” refusal says so)
export const NEUTRAL = Object.freeze({ throttle: 0, brake: 0, back: 0, steer: 0 });
export const ACTIONS = ['door', 'fire', 'horn', 'next', 'prev', 'tap', 'job'];   // Z110: X and Z switch the weapon (one switch per press); Z149: tap — the fire key's
// key-downs (fire counts on while held; in cuffs only a fresh press counts); Z238: job — K, take or quit an order (jobs.js)
export const HELD = ['drift', 'sprint', 'jump'];   // keys held down (0/1) besides the driving ones (MP3.2: sprint and hop on foot)
const QUEUE = 4, EXPIRE = 10;
// znet2 (D1170, Michał's option 1 of D1117): a jitter buffer for a seat that came over the network (session.mjs hostPeer: WebRTC or the relay's
// pipe) — his first input waits on the host until JITTER more are queued behind it (at most JWAIT steps), so his queue is one input deep from his
// first step on instead of empty. It began empty and grew by an input only at a beat his packet came late: that step ran on his old keys (a step
// of motion more than his inputs say) and his prediction was a step off for 3–5 inputs. The wait is taken while he stands at his seat with no keys.
// A seat taken by room.join() alone (the host's own player, a bot, every in-process seat of the node tests that drive a guest in step with the
// host) never waits. Nothing is guessed (D1035, D1039): every input applied once, in order; the frame's ack is the input applied.
export const JITTER = 1, JWAIT = 2;   // (JWAIT: a page that numbers only key changes — demo.mjs — sends no second input until a key changes)
export const FULL = 'Pokój jest pełny.';   // Z231 (D423): the 9th page's refusal — the host's link tells the guest this text (session.mjs refuse)

export const STEERQ = 32;   // Z464 (zpad, D1058): a pad's analog steer — −1…1 in steps of 1/32 (the keys still send −1, 0, 1)
const steerOk = (v) => typeof v === 'number' && v >= -1 && v <= 1 && Number.isInteger(v * STEERQ);
export const PEDAL = 'pedal';   // Z353 (D509): an analog control's depth of the held driving key, 0–1 (the touch stick, a test's foot; automat.js) — optional
function validInput(c) {
  return c && [c.throttle, c.brake, c.back].every(v => v === 0 || v === 1) && steerOk(c.steer) && HELD.every(h => [undefined, 0, 1].includes(c[h]))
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
  netSeat(id) { const p = this.players.get(id); if (p && p.applied < 0) { p.buf = JITTER; p.bufT = JWAIT; } }   // znet2 (D1170): session.mjs, a seat over the network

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
      const wait = p.buf && p.queue.length && p.queue.length <= p.buf && p.bufT-- > 0;   // (znet2, D1170: his first input waits for one behind it)
      if (!wait && p.queue.length) { const q = p.queue.shift(); p.input = q.controls; p.applied = q.seq; p.buf = 0; }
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
    const world = this.game.view(id, undefined, p.vd ? { tick: this.tick, ack: p.vd.ack } : undefined);   // (znet, D1116: what he acknowledged — town.mjs's log)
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
    if (Array.isArray(frame.world.sfx)) { for (const e of frame.world.sfx) { if (!e || typeof e.type !== 'string') continue;   // lanrc: n — the host folded
        const k = Number.isInteger(e.n) && e.n > 1 ? Math.min(64, e.n) : 1, o = k > 1 || 'n' in e ? { ...e } : e; delete o.n;   // that many of one sound (town.mjs sfxPack)
        for (let j = 0; j < k; j++) this.heard.push(o); }
      if (this.heard.length > 64) this.heard.splice(0, this.heard.length - 64); }
    return true;
  }
}
