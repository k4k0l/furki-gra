// trybuna.mjs — Z311 „Trybuna” (ztrybuna, D416–D420; docs/AGENTOWE-FURKI.md §15 MG8): the spectator of a network room and the match's
// recording. No DOM: the host's session (session.mjs), the page (trybuna_page.mjs) and the Node tests read it alike.
// A spectator is a connection without a seat: no room.join, no player, no car, nothing in W — so not in the spawn budget, the scores, NEAR or
// LIFE. He gets the frames a guest gets, of the player he follows (or of a point: the free camera), built from his own memory of what he was
// told (town.mjs view(id, { st, at })) — a player's frames stay byte for byte as without him. He sends no keys and no chat (D416: the chat is
// read-only for him — the host's budget and the uncle's ears stay the players'); only where he looks ('watch') and a request for the record.
// The record (D419): the room's every step as the town took it — who came and went, the keys that changed, the tape's commands — beside the
// chat's lines; it plays in a fresh town with no network and ends on the same recHash (rec.js), as the solo recording (AI-B5a) does.
import { switchState, switchCheck } from './netsw.mjs';   // (review: the record carries the host's simulation switches)
export const WIDZ = { max: 8, every: 23, tape: 8, mark: 'WIDZ:' };   // spectators a room takes; the board's full row once a second; tape lines repeated
// (the motion channel loses frames, never repeats them); the mark before a spectator's answer code (the host's paste: invite.mjs)
export const isWidz = (text) => /(^|[^0-9A-Za-z])WIDZ:/.test(String(text || '')) || /"widz"\s*:\s*1\b/.test(String(text || ''));   // an answer from a spectator's page
const r1 = (v) => Math.round(v * 10) / 10;

export function watchState(room) {   // the host's memory of one spectator: whom he follows, his free camera, what he was told
  const W = room.game.world; return { st: room.game.watcher(), follow: W.players.length ? W.players[0].id : null, at: null, tp: 0, tpC: -1e9, plC: -1e9, plSig: '' };
}
export function watchSet(room, w, p) {   // a spectator's 'watch' packet: { follow: a player's id } or { at: [x, y] } — anything else is ignored
  if (!p || typeof p !== 'object') return false; const W = room.game.world;
  if (Number.isSafeInteger(p.follow) && W.players.some((Q) => Q.id === p.follow)) { w.follow = p.follow; w.at = null; return true; }
  if (Array.isArray(p.at) && p.at.length === 2 && p.at.every(Number.isFinite)) {
    w.at = [Math.min(WW, Math.max(0, r1(p.at[0]))), Math.min(WH, Math.max(0, r1(p.at[1])))]; return true; }
  return false;
}
export function tbFor(W, w) {   // the stand's panel: the board (points, kills, cash, health, stars, the dead, bots, the weapons) and the tape's new lines
  const o = {}, rows = W.players.map((Q) => [Q.id, Q.name || null, Q.score | 0, Q.kills | 0, Q.money | 0, Math.max(0, Math.round(Q.hp || 0)), Q.wanted | 0,
    (Q.dead ? 1 : 0) | (Q.busted ? 2 : 0) | (Q.bot ? 4 : 0), Q.inv ? [Q.inv.pistol | 0, Q.inv.mg | 0, Q.inv.rocket | 0, Q.inv.flame | 0] : [0, 0, 0, 0]]);
  const sig = JSON.stringify(rows), c = W.cycle | 0;
  if (sig !== w.plSig || c - w.plC >= WIDZ.every || c < w.plC) { o.pl = rows; w.plSig = sig; w.plC = c; }
  const oz = {}; if (typeof odzLista === 'function') for (const Q of W.players) { const L = odzLista(W, Q.id); if (L.length) oz[Q.id] = L.map((b) => ODZNAKA[b].napis); }
  const ozSig = JSON.stringify(oz); if (ozSig !== (w.ozSig || '{}') || (o.pl && ozSig !== '{}')) { o.oz = oz; w.ozSig = ozSig; }   // Z416 (zpamiec, D1398): the badges
  // on the stand (trybuna_odznak.js) — beside the board's rows, never in them (a row is 9 fields); none earned: never sent
  const T = W.tape || [], all = c - w.tpC >= WIDZ.every || c < w.tpC, fresh = T.filter((e) => e.seq > w.tp);
  const L = all ? T.slice(-WIDZ.tape) : fresh.slice(-WIDZ.tape);
  if (L.length) { o.tp = L.map((e) => [e.seq, e.c, e.by, e.op, e.ok ? 1 : 0, String(e.why || '').slice(0, 40), JSON.stringify(e.a || {}).slice(0, 80)]);
    w.tp = Math.max(w.tp, ...L.map((e) => e.seq)); }
  if (all) w.tpC = c; return o;
}
export function watchFrame(room, w) {   // the frame a spectator gets now: the followed player's view (or the free camera's), the panel beside it
  const W = room.game.world; if (!w.at && !W.players.some((Q) => Q.id === w.follow)) w.follow = W.players.length ? W.players[0].id : null;
  const at = w.at || (w.follow == null ? [WW / 2, WH / 2] : null), world = room.game.view(at ? -1 : w.follow, { st: w.st, at });
  return { tick: room.tick, ack: -1, widz: at ? -1 : w.follow, world, tb: tbFor(W, w) };
}
export function watchWelcome(room, map, w, version, sw) {   // id 0: no seat (welcomeRefusal still reads a whole number); widz: 1 — the page is told
  return { kind: 'welcome', version, map, id: 0, widz: 1, ...(sw && Object.keys(sw).length ? { sw } : {}), frame: watchFrame(room, w) };
}

// ---- the record (D419)
export const RECK = ['throttle', 'brake', 'back', 'steer', 'fire', 'horn', 'next', 'prev', 'tap', 'job', 'door', 'drift', 'sprint', 'jump', 'pedal'];   // (zpad: `pedal`
// last — the touch stick's, a pad's trigger, the easy mode's lighter foot; an older record has none: replayed at full pedal)
const enc = (c) => RECK.map((k) => (c[k] === undefined ? null : c[k]));
const dec = (a) => { const o = {}; RECK.forEach((k, j) => { if (a[j] !== null && a[j] !== undefined) o[k] = a[j]; }); return o; };
const topSeq = (W) => (W.tape || []).reduce((m, e) => Math.max(m, e.seq), 0);
export function recordMatch(town, meta = {}) {   // wraps the town's join / leave / addBot / removeBot / step; R is v1 of rec.js with `mp` (the room)
  const W = town.world, R = { v: 1, mp: 1, seed: meta.seed ?? town.seed, map: meta.map ?? null, opts: meta.opts || {}, sw: meta.sw || switchState(), c0: W.cycle,
    n: 0, ev: [], in: [], cmds: [], czat: [], hash: null, pog: recPog(W), ...recWeather() };   // (M10, zpog D707: the host page's own weather — the settings' choice)
  // Z393 (zspawn, D762, review must-fix): `pog` — the game's weather seed (rec.js recPog: the host's opts.pogSeed, or the one the page draws now — the stand's demo)
  const last = new Map(); let tseq = topSeq(W), czatN = 0;
  const wrap = (name, f) => { const g = town[name].bind(town); town[name] = (...a) => f(g, ...a); };
  wrap('join', (g, id) => { R.ev.push([R.n, 'j', id]); return g(id); });
  wrap('leave', (g, id, played = true) => { R.ev.push([R.n, 'l', id, played ? 1 : 0]); return g(id, played); });
  wrap('addBot', (g, lvl) => { const id = g(lvl); R.ev.push([R.n, 'b', lvl ?? null, id]); return id; });
  wrap('removeBot', (g, id) => { R.ev.push([R.n, 'r', id]); return g(id); });
  if (typeof town.police === 'function') wrap('police', (g, m) => { const ch = g(m); if (ch) R.ev.push([R.n, 'p', m]); return ch; });   // zlan (Z471): the host's switch
  wrap('step', (g, inputs) => {
    for (const [id, c] of inputs) { const a = enc(c), s = JSON.stringify(a); if (last.get(id) !== s) { R.in.push([R.n, id, a]); last.set(id, s); } }
    for (const id of [...last.keys()]) if (!inputs.has(id)) { R.in.push([R.n, id, null]); last.delete(id); }
    const out = g(inputs);
    for (const e of W.tape || []) if (e.seq > tseq) R.cmds.push([R.n, { seq: e.seq, by: e.by, op: e.op, a: JSON.parse(JSON.stringify(e.a ?? null)),
      ...(e.why === 'spóźniona' ? { late: 1 } : {}) }]);
    tseq = Math.max(tseq, topSeq(W));
    const hub = typeof CZATV === 'object' && CZATV && CZATV.hub;   // the chat beside it (the view's data: never in W, never replayed into it)
    if (hub && hub.lines) for (const L of hub.lines) if (L.n > czatN) { R.czat.push([R.n, L.who, L.name, L.text]); czatN = L.n; }
    R.n++; return out; });
  return { R, done() { R.hash = recHash(W); R.c1 = W.cycle; return JSON.parse(JSON.stringify(R)); } };
}
export function readRecord(text) {   // a file's text → the record, or throws in Polish
  let R; try { R = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { throw new Error('To nie jest plik zapisu meczu (JSON).'); }
  if (!R || R.v !== 1 || R.mp !== 1 || !Number.isSafeInteger(R.n) || !Array.isArray(R.ev) || !Array.isArray(R.in) || !Array.isArray(R.cmds))
    throw new Error('To nie jest zapis meczu z trybuny (Z311) — zwykły przejazd (F9) gra się w grze solo.');
  return R;
}
export function recordSwitches(R, loc = globalThis.location) {   // null: this page steps as the recording host did; else { keys, url, text } — url: loc with his switches
  const c = switchCheck(R.sw || {}, switchState(), loc); if (!c) return null;   // (a sim switch is read as the page loads: the replay needs the page of his)
  const list = c.keys.map((k) => `${k}: ${k in (R.sw || {}) ? (R.sw[k] ? 'włączony' : 'wyłączony') : 'domyślny'}`).join(', ');
  return { ...c, text: `Mecz nagrano z innymi przełącznikami symulacji (${list}) — odtworzony tutaj byłby innym meczem`
    + (c.url ? `. Otwórz go na stronie z przełącznikami gospodarza: ${c.url}` : '.') };
}
const recWeather = () => (typeof RAINS === 'object' && RAINS.force != null) || (typeof POG === 'object' && POG.force) ? { wx: [RAINS.force ?? null, POG.force || null] } : {};
export function replayMatch(R, createTown) {   // a fresh town played from the record, step by step, no network and no model; run() → recHash
  const sw = recordSwitches(R, null); if (sw) throw new Error(sw.text);   // (review: never a false „NIEZGODNY (inna wersja gry?)”)
  if (typeof RAINS === 'object') { const [rf, pf] = R.wx || [null, null]; RAINS.force = rf; if (typeof pogSet === 'function') { pogSet(pf); RAINS.force = rf; } }   // M10 (zpog,
  // D707): the page's weather as the host's was (a record without it: his clock's) — the rain or the snow steps the town's traffic now
  const T = createTown(R.seed, R.opts), W = T.world, cur = new Map(); let e = 0, i = 0, m = 0;
  W.pogSeed = (R.pog != null ? R.pog : Number.isFinite(R.opts && R.opts.pogSeed) ? R.opts.pogSeed : W.seed) | 0;   // Z393: the host's weather seed, never this page's draw
  // (a record from before zspawn: the world seed's clock, as it was then)
  const evTo = (k) => { while (e < R.ev.length && R.ev[e][0] <= k) { const [, kind, a, b] = R.ev[e++];
    if (kind === 'j') T.join(a); else if (kind === 'l') T.leave(a, !!b); else if (kind === 'b') T.addBot(a ?? undefined); else if (kind === 'r') T.removeBot(a);
    else if (kind === 'p' && T.police) T.police(a); } };   // (zlan, Z471: the host's police switch while alone)
  const P = { T, W, k: 0, n: R.n, czat: (k) => R.czat.filter((L) => L[0] === k),
    step() { if (P.k >= R.n) return false; const k = P.k; evTo(k);
      while (i < R.in.length && R.in[i][0] <= k) { const [, id, a] = R.in[i++]; if (a) cur.set(id, dec(a)); else cur.delete(id); }
      while (m < R.cmds.length && R.cmds[m][0] <= k) { const [, c] = R.cmds[m++]; if (typeof tapeQueue === 'function') tapeQueue(W, { ...c, c: W.cycle + (c.late ? 0 : 1) }); }
      T.step(new Map(cur)); P.k++; if (P.k === R.n) evTo(R.n); return true; },
    run() { if (!R.n) evTo(0); while (P.step()); return recHash(W); } };
  return P;
}
