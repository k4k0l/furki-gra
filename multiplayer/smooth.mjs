// Drawing only (CEL-MP MP3.3): what the guest shows between the host's frames — never what it keeps. Other vehicles and people are drawn
// from a buffer 100 ms behind the frames' timeline (by net id, between the two frames around that moment); the own car or walk between
// its last two predicted beats, plus a correction that fades out. Before drawing the copy's places are set, after drawing put back.
import { TICK_MS } from './room.mjs';
const lerp = (a, b, k) => a + (b - a) * k, lerpH = (a, b, k) => a + (((b - a) % 360 + 540) % 360 - 180) * k;   // headings the short way round
export class Smoother {
  constructor(delay = 100, beat = TICK_MS) { this.delay = delay; this.beat = beat; this.frames = []; this.offs = []; this.own = null; this.fix = [0, 0]; this.t = 0; }
  push(f, now) {   // a new host frame: its places by net id, and the timeline (the earliest arrival seen = the shortest trip)
    const w = f.world; this.frames.push({ tick: f.tick, veh: new Map(w.veh.map((v) => [v[0], [v[2], v[3], v[4]]])), peds: new Map(w.peds.map((p) => [p[0], [p[1], p[2], p[3]]])),
      players: new Map(w.players.filter((q) => q[1]).map((q) => [q[0], q[1]])) });   // Z113: the others on foot too
    if (this.frames.length > 12) this.frames.shift(); this.offs.push(now - f.tick * this.beat); if (this.offs.length > 40) this.offs.shift();
  }
  ownAt(pos, now, corr) {   // the own car or walk after this beat's step ([x, y, heading] or null); corr — how far a frame just moved its place
    if (!pos) { this.own = null; return; }
    if (!this.own || (corr && Math.hypot(corr[0], corr[1]) > 1)) { this.own = { a: pos, b: pos, t: now }; this.fix = [0, 0]; return; }   // no teleport smoothing
    const c = corr || [0, 0], a = [this.own.b[0] - c[0], this.own.b[1] - c[1], this.own.b[2]];   // the last place, in the corrected timeline
    this.fix = [this.fix[0] + c[0], this.fix[1] + c[1]]; this.own = { a, b: pos, t: now };
  }
  shown(now) {   // where the own car or walk is drawn now
    if (!this.own) return null; const k = Math.min(1, Math.max(0, (now - this.own.t) / this.beat)), { a, b } = this.own;
    const f = Math.exp(-(now - (this.t || now)) / 80); this.fix = [this.fix[0] * f, this.fix[1] * f]; this.t = now;
    return [lerp(a[0], b[0], k) + this.fix[0], lerp(a[1], b[1], k) + this.fix[1], lerpH(a[2], b[2], k)];
  }
  apply(W, now, mine, me) {   // set the drawn places; returns what puts the copy back. mine — the own vehicle (drawn from shown()) or null, me — the own player
    const saved = [], off = Math.min(...this.offs), t = (now - off - this.delay) / this.beat, F = this.frames;
    let i = F.length - 2; while (i > 0 && F[i].tick > t) i--;
    const A = F[i], B = F[i + 1], k = A && B ? Math.min(1, Math.max(0, (t - A.tick) / (B.tick - A.tick))) : 1;
    if (A && B) {
      for (const V of W.veh) { if (V === mine) continue; const p = A.veh.get(V.nid), q = B.veh.get(V.nid); if (!p || !q) continue;
        saved.push([V.st, V.st.x, V.st.y, V.st.heading]); V.st.x = lerp(p[0], q[0], k); V.st.y = lerp(p[1], q[1], k); V.st.heading = lerpH(p[2], q[2], k); }
      for (const p of W.peds) { const a = A.peds.get(p.nid), b = B.peds.get(p.nid); if (!a || !b) continue;
        saved.push([p, p.x, p.y, p.h, 1]); p.x = lerp(a[0], b[0], k); p.y = lerp(a[1], b[1], k); p.h = lerpH(a[2], b[2], k); }
      for (const Q of W.players) { const f = Q.foot, a = A.players.get(Q.id), b = B.players.get(Q.id); if (Q === me || !f || !a || !b) continue;
        saved.push([f, f.x, f.y, f.heading]); f.x = lerp(a[0], b[0], k); f.y = lerp(a[1], b[1], k); f.heading = lerpH(a[2], b[2], k); } }
    return () => { for (const [o, x, y, h, ped] of saved) { o.x = x; o.y = y; if (ped) o.h = h; else o.heading = h; } };
  }
}
