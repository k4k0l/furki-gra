import { PROTOCOL } from './room.mjs';
import { packCode, unpackCode, codeTag, extractCode, SAY, deriveCreds, setCreds, fingerprintOf, parseSdp, weakV4 } from './sdpcode.mjs';   // Z151, Z259

export const MAX_TEXT = 32 * 1024;     // one message, either channel (Z151: under sdpcode's max-message-size, 256 KB — the test checks)
const PART = 12 * 1024;         // a control message longer than this goes in parts (the welcome with a whole city in it)
const SOFT_LIMIT = 16 * 1024;   // motion: skip a frame while this much is still queued (the next frame is whole anyway)
export const DEFAULT_ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];   // public STUN (MP0)
export const timers = { set: (f, ms) => setTimeout(f, ms), clear: (t) => clearTimeout(t) };   // the tests swap in a fake clock
export const WAIT = { connect: 30000, answer: 600000, gather: 20000 };
// AT4: ?lag=N in the address adds N ms of round trip in this page — every message waits N/2 before it is handled and N/2 before it
// goes out (the same wait for all of them, so the order holds); the tests swap in a fake clock (timers)
export const NET = { lag: typeof location !== 'undefined' && location.search ? Math.max(0, +(new URLSearchParams(location.search).get('lag') || 0) || 0) : 0 };
export const lagged = (f, ms = NET.lag) => (ms > 0 ? (...a) => { timers.set(() => f(...a), ms / 2); } : f);
// Z151: ?codes=json in the address — the old long JSON codes (for a page from before Z151 at the other end); JSON is always read
// Z259: ?codes=long — the codes of format 1 (every useful candidate, the browser's own credentials: a fallback when the short ones fail)
const CODEQ = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('codes') : null;
export const CODES = { json: CODEQ === 'json', long: CODEQ === 'long' };

// Both ends open the same negotiated channels. No ordering dependency between them.
// MP0.5: a frame too big for one message is dropped for that guest only (counted), never thrown — it used to stop the sending to
// every guest; a long control message goes in parts; 'Rozłącz' says bye, so the other side reads a leave, not a channel error;
// the 30 s connection timer starts only once this side holds both descriptions and the other has its answer (the guest waits up
// to 10 min while the host pastes it).
const put = (ch, d) => { if (!(NET.lag > 0)) { ch.send(d); return; } timers.set(() => { try { if (ch.readyState === 'open') ch.send(d); } catch {} }, NET.lag / 2); };   // AT4
// Z259: what to try when a connection does not come up (the short codes carry the fewest addresses; ?codes=long carries them all)
export const RETRY = 'Spróbujcie jeszcze raz: nowe zaproszenie. Gdy znów nie wyjdzie — gospodarz dopisuje ?codes=long do adresu strony'
  + ' (dłuższe kody, więcej dróg połączenia) albo oboje podajecie serwer TURN (Połączenie przez internet).';
export const FAILED = 'Nie udało się połączyć. ' + RETRY;
export function openLink(iceServers, { ready, message, closed }, leftText = 'Druga strona się rozłączyła.') {
  const pc = new RTCPeerConnection({ iceServers });
  const channels = {
    control: pc.createDataChannel('control', { negotiated: true, id: 0 }),
    motion: pc.createDataChannel('motion', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 })
  };
  let ended = false, started = false, connectionTimer = null, partId = 0; const parts = new Map();
  const stats = { oversize: 0, skipped: 0, sent: 0 };
  function close(reason = 'Połączenie zamknięte.', notify = true) {
    if (ended) return;
    if (notify && channels.control.readyState === 'open') { try { channels.control.send(JSON.stringify({ kind: 'bye' })); } catch {} }
    ended = true;
    timers.clear(connectionTimer);
    pc.close();
    closed(reason);
  }
  const deliver = (name, packet) => {
    if (name === 'control' && packet.kind === 'bye') { close(leftText, false); return; }
    if (name === 'control' && packet.kind === 'part') {   // reassemble a long control message
      if (!Number.isSafeInteger(packet.id) || !Number.isSafeInteger(packet.i) || !Number.isSafeInteger(packet.n) || packet.n > 64 || typeof packet.s !== 'string') return;
      const p = parts.get(packet.id) || { n: packet.n, got: [] }; p.got[packet.i] = packet.s; parts.set(packet.id, p);
      if (p.got.filter((x) => x !== undefined).length === p.n) { parts.delete(packet.id); let whole; try { whole = JSON.parse(p.got.join('')); } catch { return; } if (whole && typeof whole === 'object') message(name, whole); }
      return; }
    message(name, packet);
  };
  for (const [name, ch] of Object.entries(channels)) {
    ch.onopen = () => {
      if (!started && Object.values(channels).every(c => c.readyState === 'open')) {
        started = true;
        timers.clear(connectionTimer);
        ready();
      }
    };
    ch.onclose = () => close(leftText, false);
    ch.onerror = () => close('Błąd kanału danych.', false);
    ch.onmessage = lagged(({ data }) => {
      if (ended || typeof data !== 'string' || data.length > MAX_TEXT) return;
      let packet;
      try { packet = JSON.parse(data); } catch { return; }
      if (packet && typeof packet === 'object') deliver(name, packet);
    });
  }
  const arm = (ms, text) => { timers.clear(connectionTimer); connectionTimer = timers.set(() => close(text, false), ms); };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') close(FAILED, false);
    else if (pc.connectionState === 'connecting') {
      const offerer = pc.localDescription?.type === 'offer';   // the host: it has just set the answer — 30 s from now
      if (pc.localDescription && pc.remoteDescription) arm(offerer ? WAIT.connect : WAIT.answer, offerer ? 'Nie udało się połączyć w 30 s. ' + RETRY
        : 'Gospodarz nie przyjął odpowiedzi. Poproś o nowe zaproszenie.'); }
    else if (pc.connectionState === 'disconnected') arm(WAIT.connect, 'Połączenie zerwane.');
    else if (pc.connectionState === 'connected') timers.clear(connectionTimer);
  };
  return {
    pc, close, stats,
    send(name, packet) {
      const ch = channels[name];
      if (ended || ch.readyState !== 'open') return false;
      if (name === 'motion' && ch.bufferedAmount > SOFT_LIMIT) { stats.skipped++; return false; }
      const text = JSON.stringify(packet);
      if (name === 'motion' && text.length > MAX_TEXT) { stats.oversize++; return false; }   // this guest misses this frame; the others do not
      try {
        if (name === 'control' && text.length > PART) { const id = ++partId, n = Math.ceil(text.length / PART);
          if (n > 64) { stats.oversize++; return false; }
          for (let i = 0; i < n; i++) put(ch, JSON.stringify({ kind: 'part', id, i, n, s: text.slice(i * PART, (i + 1) * PART) })); }
        else put(ch, text);
      } catch { close('Przerwano wysyłanie.', false); return false; }
      stats.sent++; return true;
    }
  };
}

// Manual, non-trickle signaling. A room service can transport the same descriptions.
// MP0.5: after 20 s of gathering, give what has been gathered (an error only when there is nothing to connect by).
// Z151 (D111): the code is the short one (sdpcode.mjs) unless ?codes=json, `json` (answering a JSON invite: an older page reads only
// JSON) or a description the format cannot carry — then the old JSON, with the answer's `tag` when there is one. Z259: format 2 (fmt;
// 1 when answering an invite of format 1, or ?codes=long) — this side's ICE credentials set to deriveCreds(its fingerprint) first.
export async function localCode(pc, map, { json = false, fmt = CODES.long ? 1 : 2 } = {}) {
  const short = !CODES.json && !json;
  await describe(pc, short && fmt === 2);
  if (pc.iceGatheringState !== 'complete') {
    await new Promise((resolve) => {
      let timer = null;
      const finish = () => { timers.clear(timer); pc.removeEventListener('icegatheringstatechange', check); resolve(); };
      const check = () => { if (pc.iceGatheringState === 'complete') finish(); };
      timer = timers.set(finish, WAIT.gather);
      pc.addEventListener('icegatheringstatechange', check);
      check();
    });
  }
  if (!/^a=candidate:/m.test(pc.localDescription.sdp))
    throw new Error('Brak adresu do połączenia. Sprawdź serwery STUN lub TURN i ponów próbę.');
  const d = pc.localDescription, tag = d.type === 'answer' && pc.remoteDescription ? codeTag(pc.remoteDescription.sdp) : null;
  const remoteWeak = d.type === 'answer' && pc.remoteDescription ? weakV4(parseSdp(pc.remoteDescription.sdp).cands || []) : false;
  if (short) { const r = packCode(d, { protocol: PROTOCOL, map, tag, fmt, remoteWeak }); if (r.code) return r.code; }
  const code = { version: PROTOCOL, map, description: d.toJSON() };
  if (Number.isInteger(tag)) code.tag = tag;   // (only a real tag: a description without ICE credentials gives none)
  return JSON.stringify(code);
}

// Z151: what a pasted text holds — { type, sdp, tag, json } — or an Error with a Polish message (never the code or an address).
export function readCode(text, map) {
  const x = extractCode(text);
  if (x.json !== undefined) {
    let c; try { c = JSON.parse(x.json); } catch { throw new Error(SAY.damaged); }
    const d = c && c.description;
    if (!d || c.version !== PROTOCOL || c.map !== map || typeof d.sdp !== 'string' || !['offer', 'answer'].includes(d.type)) throw new Error(SAY.json);
    return { type: d.type, sdp: d.sdp, tag: d.type === 'answer' ? (Number.isInteger(c.tag) ? c.tag : null) : codeTag(d.sdp), json: true };
  }
  if (x.code === undefined) throw new Error(x.room ? SAY.room : x.empty ? SAY.empty : SAY[x.bad]);
  const r = unpackCode(x.code, { protocol: PROTOCOL, map });
  if (r.err) throw new Error(SAY[r.err]);
  return { type: r.type, sdp: r.sdp, tag: r.type === 'answer' ? r.tag : codeTag(r.sdp), json: false, fmt: r.fmt };
}
// Z259: this side's description with the credentials format 2 leaves out (the fingerprint gives them). Chrome and Firefox take them
// (z151_codes_browser.html checks it); a browser that refuses, or keeps its own, gets its own — the code then carries them (d = 0).
async function describe(pc, own) {
  if (own && typeof pc.createOffer === 'function') {
    try {
      const d = pc.remoteDescription && pc.signalingState !== 'stable' ? await pc.createAnswer() : await pc.createOffer(), fp = fingerprintOf(d.sdp);
      if (fp) { await pc.setLocalDescription({ type: d.type, sdp: setCreds(d.sdp, deriveCreds(fp)) }); return; }
    } catch { /* refused: the browser's own credentials below */ }
    if (pc.localDescription && pc.signalingState !== 'stable' && pc.signalingState !== 'have-remote-offer') return;   // (set after all)
  }
  await pc.setLocalDescription();
}
// The other side's description into this connection. The browser's own error text never shows: Chrome's quotes the SDP line.
export async function applyCode(pc, c) {
  try { await pc.setRemoteDescription({ type: c.type, sdp: c.sdp }); } catch { throw new Error(SAY.browser); }
}
export async function acceptCode(pc, text, type, map) {
  const c = readCode(text, map);
  if (c.type !== type) throw new Error(type === 'answer' ? SAY.wantAnswer : SAY.wantInvite);
  await applyCode(pc, c);
  return c;
}
export const inviteTag = (pc) => codeTag(pc.localDescription && pc.localDescription.sdp);   // the host's key of a pending invite
