// sdpcode.mjs — Z151 (D111, OWN): the short connection code. A WebRTC description (~1–2.5 KB as JSON) packed into one token of
// [0-9A-Za-z]: only what a data channel needs (the ICE credentials, the DTLS fingerprint and role, each candidate's type, transport,
// address and port); the other side rebuilds the rest from fixed values. Two formats, told apart by the top 3 bits (both always read):
// Format 1 (Z151, v167; ~110–170 characters), bytes MSB first:
//   byte 0      fff k ss h r — format 001; kind 0 invite, 1 answer; DTLS setup actpass/active/passive; credentials as hex (Firefox); 0
//   byte 1      FNV-1a(PROTOCOL + '|' + map) & 255 — a code of another game or another version of the page is refused
//   byte 2      ufrag length − 4, pwd length − 22 (4 bits each)
//   bytes 3–4   (an answer only) the tag: FNV-1a(the invite's ufrag + ':' + pwd) & 0xFFFF — which invite the answer is for
//   then        the credentials, 6 bits a character (4 for lowercase hex), padded to a byte; the SHA-256 fingerprint (32 B); the
//               candidates — 1 byte tt aa c 000 (type; IPv4, IPv6 or an mDNS UUID; UDP or TCP passive), the address (4/16/16 B), the port;
//               CRC-16/CCITT-FALSE of everything before it (2 B)
// Format 2 (Z259, v228; the answer ~59 characters, the invite ~82): one bit stream, no byte padding inside —
//   fff k d r   format 010; kind; d: the ICE credentials are deriveCreds(fingerprint) (rtc.mjs sets them so, the browsers take them)
//               and are not sent; r: an answer's setup, active 0 / passive 1 (an invite is actpass, r = 0)
//   vm          an invite: 8 bits as byte 1 above; an answer: its low 4 bits, then the 16-bit tag
//   (d = 0)     h, ufrag length − 4 (4 bits), pwd length − 22 (4), the characters (6 bits, 4 for hex)
//   fp          the 32 bytes; then the candidates, tt aa c (5 bits), the address, the port (16) — read while 53 bits are left
//   end         zero bits to a byte, CRC-16 of the bytes before (2 B)
//   An answer carries only what the host needs to reach the guest (pickAnswer: its srflx IPv4; IPv6 or a host only when that path is
//   weak): the guest's own checks reach the host's candidates first, and the host learns the guest's address from them (peer-reflexive).
// The text is the bytes read as one big-endian number in base 62, canonical only (no leading '0'): no '-', '_' or '~' that chat apps
// break or format, and the same token goes into a link's fragment as it is. Only the REMOTE description is ever rebuilt (never our own).
// No DOM and no imports: the same module in Node (the tests) and in the page. Errors are keys of SAY, never the code or an address.
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ICE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';   // ice-char (RFC 8839), in base64 order
const HEX = '0123456789abcdef';
export const TYPES = ['host', 'srflx', 'relay', 'prflx'], SETUPS = ['actpass', 'active', 'passive'];
export const LIMIT = { soft: 119, hard: 178, min: 40 };   // bytes: 119 → ≤ 160 characters, 178 → ≤ 240; under 40 B nothing is a code
export const MAX_MESSAGE = 262144;   // the rebuilt description's `a=max-message-size`, Chrome's own value (rtc.mjs MAX_TEXT must stay below it)

export const MAX_CODE = 300;   // characters: a code has at most 240 (LIMIT.hard); nothing longer is ever decoded (a 20 KB paste stays cheap)
export const DECODES = { n: 0, longest: 0 };   // how many texts b62dec turned into a number, the longest (the test's check of MAX_CODE)
const DIGIT = Object.fromEntries([...B62].map((c, i) => [c, i])), CHUNK = 62n ** 8n;   // 8 digits at a time: 62^8 < 2^53
export function b62enc(bytes) {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  let n = hex ? BigInt('0x' + hex) : 0n, s = '';
  while (n >= CHUNK) { let r = Number(n % CHUNK), c = ''; n /= CHUNK; for (let k = 0; k < 8; k++) { c = B62[r % 62] + c; r = Math.floor(r / 62); } s = c + s; }
  for (let r = Number(n); r > 0; r = Math.floor(r / 62)) s = B62[r % 62] + s;
  return s;
}
// The bytes, or null unless s is the canonical text of some bytes: nothing outside the alphabet and no leading '0' (then, and only
// then, b62enc(b62dec(s)) === s — the test checks it).
export function b62dec(s) {
  if (typeof s !== 'string' || !/^[1-9A-Za-z][0-9A-Za-z]*$/.test(s)) return null;
  DECODES.n++; DECODES.longest = Math.max(DECODES.longest, s.length);
  let n = 0n;
  for (let i = 0; i < s.length; i += 8) {
    const part = s.slice(i, i + 8); let v = 0; for (const ch of part) v = v * 62 + DIGIT[ch];
    n = n * 62n ** BigInt(part.length) + BigInt(v);
  }
  let h = n.toString(16); if (h.length % 2) h = '0' + h;
  return Uint8Array.from(h.match(/../g), (x) => parseInt(x, 16));
}
export function fnv(s) { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(s)) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return h; }
export function crc16(bytes) {
  let c = 0xffff;
  for (const b of bytes) { c ^= b << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
  return c;
}
export const vmByte = (protocol, map) => fnv(`${protocol}|${map}`) & 255;

class BitWriter {
  constructor() { this.out = []; this.acc = 0; this.n = 0; }
  put(v, bits) {
    for (let i = bits - 1; i >= 0; i--) { this.acc = (this.acc << 1) | ((v >> i) & 1); if (++this.n === 8) { this.out.push(this.acc); this.acc = 0; this.n = 0; } }
  }
  align() { if (this.n) this.put(0, 8 - this.n); }
  bytes(a) { this.align(); for (const x of a) this.out.push(x); }
  octets(a) { for (const x of a) this.put(x, 8); }   // (format 2: bytes at any bit position)
}
class BitReader {
  constructor(b) { this.b = b; this.i = 0; this.bit = 0; }
  get(bits) {
    let v = 0;
    for (let k = 0; k < bits; k++) {
      if (this.i >= this.b.length) throw new Error('short');
      v = (v << 1) | ((this.b[this.i] >> (7 - this.bit)) & 1); if (++this.bit === 8) { this.bit = 0; this.i++; }
    }
    return v;
  }
  align() { if (this.bit) { this.bit = 0; this.i++; } }
  take(n) { this.align(); if (this.i + n > this.b.length) throw new Error('short'); const r = this.b.slice(this.i, this.i + n); this.i += n; return [...r]; }
  octets(n) { return Array.from({ length: n }, () => this.get(8)); }
  left() { return (this.b.length - this.i) * 8 - this.bit; }
}

function v6bytes(s) {   // 16 bytes of a plain IPv6 address, or null (a %zone, the dotted v4-mapped form, anything malformed)
  if (/[%.]/.test(s)) return null;
  const parts = s.split('::'); if (parts.length > 2) return null;
  const head = parts[0] ? parts[0].split(':') : [], tail = parts.length === 2 ? (parts[1] ? parts[1].split(':') : []) : null;
  let g;
  if (tail === null) { if (head.length !== 8) return null; g = head; }
  else { const fill = 8 - head.length - tail.length; if (fill < 1) return null; g = [...head, ...Array(fill).fill('0'), ...tail]; }
  if (!g.every((x) => /^[0-9a-f]{1,4}$/i.test(x))) return null;
  return g.flatMap((x) => { const v = parseInt(x, 16); return [v >> 8, v & 255]; });
}
export function addrOf(a) {   // { k: 0 IPv4 | 1 IPv6 | 2 mDNS UUID, b: bytes } — or null: cannot or must not be sent
  let m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(a);
  if (m) { const b = m.slice(1).map(Number); return b.some((x) => x > 255) || b[0] === 127 || b[0] === 0 ? null : { k: 0, b }; }
  m = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\.local$/.exec(String(a).toLowerCase());
  if (m) return { k: 2, b: m.slice(1).join('').match(/../g).map((x) => parseInt(x, 16)) };
  const b = String(a).includes(':') ? v6bytes(a) : null; if (!b) return null;
  const linkLocal = b[0] === 0xfe && (b[1] & 0xc0) === 0x80, loop = b.every((x, i) => x === (i === 15 ? 1 : 0)), none = b.every((x) => x === 0);
  return linkLocal || loop || none ? null : { k: 1, b };
}
export function addrText(k, b) {
  if (k === 0) return b.join('.');
  if (k === 1) return Array.from({ length: 8 }, (_, i) => ((b[2 * i] << 8) | b[2 * i + 1]).toString(16)).join(':');   // 8 groups, no '::'
  const h = b.map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}.local`;
}

// What a data channel needs from a description, or { why } when it is not one this format can carry (then the JSON code goes).
export function parseSdp(sdp) {
  const L = String(sdp || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const all = (k) => L.filter((l) => l.startsWith('a=' + k + ':')).map((l) => l.slice(k.length + 3).trim());
  const one = (k) => { const v = [...new Set(all(k))]; return v.length === 1 ? v[0] : null; };
  const m = L.filter((l) => l.startsWith('m='));
  if (m.length !== 1 || !/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/.test(m[0])) return { why: 'm-line' };
  if (!L.includes('a=group:BUNDLE 0')) return { why: 'bundle' };   // the rebuilt one has it: the answer must not add a group the offer lacked
  if (L.includes('a=ice-lite')) return { why: 'ice-lite' };
  const ufrag = one('ice-ufrag'), pwd = one('ice-pwd'), setup = one('setup'), mid = one('mid'), sctp = one('sctp-port');
  if (!ufrag || !pwd) return { why: 'ice credentials' };
  if (ufrag.length < 4 || ufrag.length > 19 || pwd.length < 22 || pwd.length > 37 || ![...ufrag + pwd].every((c) => ICE.includes(c))) return { why: 'credentials' };
  const fps = [...new Set(all('fingerprint').map((v) => v.split(/\s+/)).filter(([alg]) => alg.toLowerCase() === 'sha-256').map(([, h]) => h.toUpperCase()))];
  if (fps.length !== 1 || !/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fps[0])) return { why: 'fingerprint' };
  if (!SETUPS.includes(setup)) return { why: 'setup' };
  if (mid !== '0') return { why: 'mid' };
  if (sctp !== '5000') return { why: 'sctp-port' };
  const cands = [];
  for (const l of L) {
    const c = /^a=candidate:(\S+) (\d+) (udp|tcp) (\d+) (\S+) (\d+) typ (host|srflx|prflx|relay)(?: (.*))?$/i.exec(l); if (!c) continue;
    const tcp = c[3].toLowerCase() === 'tcp', tcptype = (/(?:^| )tcptype (\S+)/.exec(c[8] || '') || [])[1];
    cands.push({ comp: +c[2], tcp, tcptype, prio: +c[4], addr: c[5], port: +c[6], type: c[7].toLowerCase() });
  }
  return { ufrag, pwd, setup, fp: fps[0].split(':').map((x) => parseInt(x, 16)), cands };
}

// The candidates that go into the code, in the original priority order. Tier A (up to LIMIT.hard, in this order): UDP relay (2),
// srflx IPv4 (2), the best srflx IPv6 (1: behind IPv4 CGNAT it is the only direct path), plain IPv4 hosts (4: LAN and VPN addresses,
// 7 B each), mDNS hosts (2); then the best host and the best srflx if none is in yet. Tier B (only up to LIMIT.soft): the rest, UDP first.
// A class present in the description (host, srflx, relay) left with nothing → JSON (e.g. hosts named printer.local); no candidate → JSON.
function usable(cands) {   // the candidates a code can carry, best first, no duplicates; present: the classes in the description
  const ok = [], seen = new Set(), present = new Set();
  for (const c of [...cands].sort((a, b) => b.prio - a.prio)) {
    if (c.comp !== 1 || (c.tcp && c.tcptype !== 'passive') || !(c.port >= 1 && c.port <= 65535)) continue;   // TCP active: port 9, never listened on
    if (c.type !== 'prflx') present.add(c.type);
    const a = addrOf(c.addr); if (!a) continue;
    const key = `${c.type}|${+c.tcp}|${a.k}|${a.b.join('.')}|${c.port}`; if (seen.has(key)) continue;   // two STUN servers, one srflx
    seen.add(key); ok.push({ ...c, a, cost: 3 + a.b.length });
  }
  return { ok, present };
}
export function pickCandidates(cands, base) {
  const { ok, present } = usable(cands);
  const rank = (c) => (c.tcp ? -1 : c.type === 'relay' ? 0 : c.type === 'srflx' ? [1, 2, -1][c.a.k] : c.type === 'host' ? [3, -1, 4][c.a.k] : -1);
  const CAP = [2, 2, 1, 4, 2], n = [0, 0, 0, 0, 0], A = [];
  for (let r = 0; r < CAP.length; r++) for (const c of ok) if (rank(c) === r && n[r] < CAP[r]) { n[r]++; A.push(c); }
  for (const t of ['host', 'srflx']) if (!A.some((c) => c.type === t)) {
    const c = ok.find((x) => !x.tcp && x.type === t) || ok.find((x) => x.type === t); if (c) A.push(c);
  }
  const B = ok.filter((c) => !A.includes(c)).sort((x, y) => x.tcp - y.tcp);   // (stable: the priority order within)
  let size = base; const keep = new Set();
  for (const c of A) if (size + c.cost <= LIMIT.hard) { keep.add(c); size += c.cost; }
  for (const c of B) if (size + c.cost <= LIMIT.soft) { keep.add(c); size += c.cost; }
  const list = ok.filter((c) => keep.has(c));
  if (!list.length) return { why: 'no candidate' };
  for (const t of present) if (!list.some((c) => c.type === t)) return { why: 'class ' + t };
  return { list, dropped: ok.length - list.length, size };
}

// Z259: is this side's IPv4 path weak — no UDP srflx IPv4, or two of them with one address and different ports (the two STUN servers
// saw two mappings: a port-dependent NAT, hole punching by that address seldom works)? Then an answer adds its srflx IPv6.
export function weakV4(cands) {
  const s4 = usable(cands).ok.filter((c) => !c.tcp && c.type === 'srflx' && c.a.k === 0);
  return !s4.length || s4.some((c) => s4.some((d) => d.addr === c.addr && d.port !== c.port));
}
// Z259, format 2: an answer's candidates — the fewest that reach the guest. UDP relays (≤ 2, only with the player's own TURN); the best
// srflx IPv4 (both when the NAT is port-dependent); the best srflx IPv6 when either side's IPv4 is weak (remoteWeak: the invite's);
// with no srflx at all, the best host (a LAN without STUN). The host's own host candidates are in the invite: on one LAN the guest's
// checks reach them and the host answers its peer-reflexive address — the guest's mDNS name (18 B) never has to travel.
export function pickAnswer(cands, remoteWeak = false) {
  const { ok } = usable(cands), udp = ok.filter((c) => !c.tcp), of = (t, k) => udp.filter((c) => c.type === t && c.a.k === k);
  const s4 = of('srflx', 0), s6 = of('srflx', 1), weak = weakV4(cands), pick = udp.filter((c) => c.type === 'relay').slice(0, 2);
  const pair = s4.find((c) => s4.some((d) => d.addr === c.addr && d.port !== c.port));   // (port-dependent: both mappings go)
  pick.push(...(pair ? [pair, s4.find((d) => d.addr === pair.addr && d.port !== pair.port)] : s4.slice(0, 1)));
  if (s6.length && (weak || remoteWeak)) pick.push(s6[0]);
  if (!s4.length && !s6.length) { const h = of('host', 0)[0] || udp.find((c) => c.type === 'host'); if (h) pick.push(h); }
  if (!pick.length) return { why: 'no candidate' };
  return { list: ok.filter((c) => pick.includes(c)), dropped: ok.length - pick.length };
}

// Z259: the ICE credentials of format 2 — a 4-character ufrag and a 22-character pwd (RFC 8839's shortest) from the fingerprint, which
// is new for every connection. Not secret beyond the code itself (DTLS and the fingerprint guard the link, as before).
export function deriveCreds(fp) {
  const hex = fp.map((x) => x.toString(16).padStart(2, '0')).join(''); let s = '';
  for (let i = 0; i < 26; i++) s += ICE[(fnv(`furki-ice|${i}|${hex}`) >>> 11) & 63];
  return { ufrag: s.slice(0, 4), pwd: s.slice(4) };
}
export function setCreds(sdp, { ufrag, pwd }) {   // a description with these ICE credentials (rtc.mjs, before setLocalDescription)
  return String(sdp).replace(/^a=ice-ufrag:\S+/gm, 'a=ice-ufrag:' + ufrag).replace(/^a=ice-pwd:\S+/gm, 'a=ice-pwd:' + pwd);
}
export function fingerprintOf(sdp) {   // the SHA-256 fingerprint's bytes, or null
  const m = /^a=fingerprint:sha-256 ((?:[0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2})\s*$/m.exec(String(sdp || ''));
  return m ? m[1].split(':').map((x) => parseInt(x, 16)) : null;
}

// { code, bytes, kept, dropped } — or { code: null, why } (the caller sends JSON). tag: the answer's tag (codeTag of the invite).
// fmt: 2 (Z259, the default) or 1 (an answer to an invite of format 1: that page reads only format 1); remoteWeak: pickAnswer's.
export function packCode(desc, { protocol, map, tag = null, fmt = 2, remoteWeak = false }) {
  if (!desc || typeof desc.sdp !== 'string' || !['offer', 'answer'].includes(desc.type)) return { code: null, why: 'type' };
  const p = parseSdp(desc.sdp); if (p.why) return { code: null, why: p.why };
  const answer = desc.type === 'answer';
  if (answer === (p.setup === 'actpass')) return { code: null, why: 'setup' };   // JSEP: an offer is actpass, an answer never
  if (answer && !(Number.isInteger(tag) && tag >= 0 && tag <= 0xffff)) return { code: null, why: 'tag' };
  const hex = /^[0-9a-f]+$/.test(p.ufrag + p.pwd), credBytes = Math.ceil((p.ufrag.length + p.pwd.length) * (hex ? 4 : 6) / 8);
  const own = deriveCreds(p.fp), derived = fmt === 2 && own.ufrag === p.ufrag && own.pwd === p.pwd;
  const pick = fmt === 2 && answer ? pickAnswer(p.cands, remoteWeak) : pickCandidates(p.cands, 3 + (answer ? 2 : 0) + (derived ? 0 : credBytes) + 32 + 2);
  if (pick.why) return { code: null, why: pick.why };
  const w = new BitWriter(), vm = vmByte(protocol, map), creds = () => { for (const ch of p.ufrag + p.pwd) w.put(hex ? HEX.indexOf(ch) : ICE.indexOf(ch), hex ? 4 : 6); };
  if (fmt === 2) {
    w.put(2, 3); w.put(answer ? 1 : 0, 1); w.put(derived ? 1 : 0, 1); w.put(p.setup === 'passive' ? 1 : 0, 1);
    if (answer) { w.put(vm & 15, 4); w.put(tag, 16); } else w.put(vm, 8);
    if (!derived) { w.put(hex ? 1 : 0, 1); w.put(p.ufrag.length - 4, 4); w.put(p.pwd.length - 22, 4); creds(); }
    w.octets(p.fp);
    for (const c of pick.list) { w.put(TYPES.indexOf(c.type), 2); w.put(c.a.k, 2); w.put(c.tcp ? 1 : 0, 1); w.octets(c.a.b); w.put(c.port, 16); }
    w.align();
  } else {
    w.put(1, 3); w.put(answer ? 1 : 0, 1); w.put(SETUPS.indexOf(p.setup), 2); w.put(hex ? 1 : 0, 1); w.put(0, 1);
    w.put(vm, 8); w.put(p.ufrag.length - 4, 4); w.put(p.pwd.length - 22, 4);
    if (answer) w.put(tag, 16);
    creds(); w.bytes(p.fp);
    for (const c of pick.list) {
      w.put(TYPES.indexOf(c.type), 2); w.put(c.a.k, 2); w.put(c.tcp ? 1 : 0, 1); w.put(0, 3); w.bytes([...c.a.b, c.port >> 8, c.port & 255]);
    }
  }
  const crc = crc16(w.out); w.bytes([crc >> 8, crc & 255]);
  return { code: b62enc(w.out), bytes: w.out.length, kept: pick.list.length, dropped: pick.dropped, fmt, derived };
}

// { type: 'offer' | 'answer', tag, sdp, cands, fmt } — or { err: 'damaged' | 'format' | 'other-game' }.
export function unpackCode(code, { protocol, map }) {
  const b = typeof code === 'string' && code.length <= MAX_CODE ? b62dec(code) : null;
  if (!b || b.length < LIMIT.min) return { err: 'damaged' };
  if (crc16(b.slice(0, -2)) !== ((b[b.length - 2] << 8) | b[b.length - 1])) return { err: 'damaged' };
  try {
    const r = new BitReader(b.slice(0, -2)), fmt = r.get(3);
    if (fmt === 2) return unpack2(r, vmByte(protocol, map));
    if (fmt !== 1) return { err: 'format' };
    const answer = r.get(1), setup = SETUPS[r.get(2)], hex = r.get(1);
    if (r.get(1) || !setup || answer === +(setup === 'actpass')) return { err: 'format' };
    if (r.get(8) !== vmByte(protocol, map)) return { err: 'other-game' };
    const ul = r.get(4) + 4, pl = r.get(4) + 22, tag = answer ? r.get(16) : null;
    let cred = ''; for (let k = 0; k < ul + pl; k++) cred += hex ? HEX[r.get(4)] : ICE[r.get(6)];
    const fp = r.take(32), cands = [];
    while (r.i < r.b.length) {
      const type = TYPES[r.get(2)], k = r.get(2), tcp = r.get(1);
      if (r.get(3) || k === 3) return { err: 'format' };
      const a = r.take(k === 0 ? 4 : 16), pp = r.take(2), port = (pp[0] << 8) | pp[1];
      if (!port) return { err: 'format' };
      cands.push({ type, tcp: !!tcp, addr: addrText(k, a), port });
    }
    if (!cands.length) return { err: 'format' };
    return { type: answer ? 'answer' : 'offer', tag, fmt: 1, cands: cands.length, sdp: buildSdp({ ufrag: cred.slice(0, ul), pwd: cred.slice(ul), fp, setup, cands }) };
  } catch { return { err: 'damaged' }; }
}
function unpack2(r, vm) {   // format 2 after its 3 format bits (unpackCode checked the CRC; a 'short' throw is 'damaged' there)
  const answer = r.get(1), derived = r.get(1), role = r.get(1);
  if (!answer && role) return { err: 'format' };
  if (answer ? r.get(4) !== (vm & 15) : r.get(8) !== vm) return { err: 'other-game' };
  const tag = answer ? r.get(16) : null; let ufrag = null, pwd = null;
  if (!derived) {
    const hex = r.get(1), ul = r.get(4) + 4, pl = r.get(4) + 22; let cred = '';
    for (let k = 0; k < ul + pl; k++) cred += hex ? HEX[r.get(4)] : ICE[r.get(6)];
    ufrag = cred.slice(0, ul); pwd = cred.slice(ul);
  }
  const fp = r.octets(32), cands = [];
  while (r.left() >= 53) {   // (the shortest candidate: 5 + 32 + 16 bits; what is left after the last one is the padding, < 8)
    const type = TYPES[r.get(2)], k = r.get(2), tcp = r.get(1);
    if (k === 3) return { err: 'format' };
    const a = r.octets(k === 0 ? 4 : 16), port = r.get(16);
    if (!port) return { err: 'format' };
    cands.push({ type, tcp: !!tcp, addr: addrText(k, a), port });
  }
  if (!cands.length || r.get(r.left())) return { err: 'format' };   // (the padding is zero bits)
  if (derived) ({ ufrag, pwd } = deriveCreds(fp));
  return { type: answer ? 'answer' : 'offer', tag, fmt: 2, cands: cands.length,
    sdp: buildSdp({ ufrag, pwd, fp, setup: answer ? (role ? 'passive' : 'active') : 'actpass', cands }) };
}

// The rebuilt description: the browsers' own pre-gathering form plus the candidates (priorities keep the original order) and
// end-of-candidates (manual codes are non-trickle; the relay path keeps JSON and trickle, lobby.mjs).
export function buildSdp(f) {
  const fp = f.fp.map((x) => x.toString(16).padStart(2, '0').toUpperCase()).join(':');
  const L = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
    `a=ice-ufrag:${f.ufrag}`, `a=ice-pwd:${f.pwd}`, `a=fingerprint:sha-256 ${fp}`, `a=setup:${f.setup}`, 'a=mid:0', 'a=sctp-port:5000',
    `a=max-message-size:${MAX_MESSAGE}`];
  f.cands.forEach((c, i) => {
    const pref = c.tcp ? 90 : { host: 126, prflx: 110, srflx: 100, relay: 2 }[c.type], prio = pref * 2 ** 24 + (65535 - i) * 256 + 255;
    const raddr = c.type === 'host' ? '' : c.addr.includes(':') ? ' raddr :: rport 0' : ' raddr 0.0.0.0 rport 0';
    L.push(`a=candidate:${i + 1} 1 ${c.tcp ? 'tcp' : 'udp'} ${prio} ${c.addr} ${c.port} typ ${c.type}${raddr}${c.tcp ? ' tcptype passive' : ''}`);
  });
  L.push('a=end-of-candidates');
  return L.join('\r\n') + '\r\n';
}

// The tag of an invite (16 bits of its ICE credentials), from its text by regex — a JSON invite has one too; null without them.
export function codeTag(sdp) {
  const u = /^a=ice-ufrag:(\S+)/m.exec(String(sdp || '')), p = /^a=ice-pwd:(\S+)/m.exec(String(sdp || ''));
  return u && p ? fnv(u[1] + ':' + p[1]) & 0xffff : null;
}

// What a pasted text holds: { json } | { code } | { room } | { empty } | { bad: 'none' | 'two' }. First out: soft hyphens, zero-width
// and bidi marks (chat apps insert them; JS's \s does not match them) and e-mail quoting ('> ' at a line's start). Then: JSON; a link's
// #j= / #join= (also percent-encoded inside a redirector's link) when the code there holds its CRC, its pieces joined across white space;
// a 5-character room code; any code whose CRC holds (pieces apart only by white space are joined); else the most likely code — a link's,
// one token, or long pieces as a messenger wraps them — for the reader to call damaged. Prose is no code. Nothing over MAX_CODE is decoded.
const INVISIBLE = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g;
const ROOM = '23456789ABCDEFGHJKMNPQRSTVWXYZ';   // lobby.mjs ALPHABET (the test compares them)
const LOG62 = Math.log2(62);
// The first byte a code can have: format 1 — an invite 0x20/0x22, an answer 0x34–0x3A (setup active or passive, h); format 2 — an
// invite 0x40–0x43 and 0x48–0x4B (r = 0), an answer 0x50–0x5F.
const LEADS = new Set([0x20, 0x22, 0x34, 0x36, 0x38, 0x3a, 0x40, 0x41, 0x42, 0x43, 0x48, 0x49, 0x4a, 0x4b, ...Array.from({ length: 16 }, (_, i) => 0x50 + i)]);
function plausible(s) {   // that first byte from the number's log2 (a float check, before any BigInt; ±1e-9 for the rounding)
  let lead = 0; const k = Math.min(8, s.length); for (let i = 0; i < k; i++) lead = lead * 62 + DIGIT[s[i]];
  const f = (Math.log2(lead) + (s.length - k) * LOG62) % 8; return LEADS.has(Math.floor(2 ** (f - 1e-9))) || LEADS.has(Math.floor(2 ** (f + 1e-9)));
}
export function crcHolds(s) {   // (54 characters: the shortest 40-byte code; format 2's shortest has 43 B, 58 characters)
  if (s.length < 54 || s.length > MAX_CODE || !plausible(s)) return false;
  const b = b62dec(s); return !!b && b.length >= LIMIT.min && crc16(b.slice(0, -2)) === ((b[b.length - 2] << 8) | b[b.length - 1]);
}
const tokens = (t) => [...t.matchAll(/[0-9A-Za-z]+/g)];
function joined(t, tok, i) {   // the codes with a valid CRC that start at token i: it and the next ones, while only white space parts them
  const out = []; let s = '';
  for (let j = i; j < tok.length && j < i + 12; j++) {
    if (j > i && !/^\s+$/.test(t.slice(tok[j - 1].index + tok[j - 1][0].length, tok[j].index))) break;
    s += tok[j][0]; if (s.length > MAX_CODE) break;
    if (crcHolds(s)) out.push(s);
  }
  return out;
}
function atLink(t) {   // after #j= or #join= (or %23j%3D, as a redirector wraps the link): { json } | { code } | { guess } | null
  const u = t.replace(/%23/gi, '#').replace(/%3D/gi, '='), m = /#j(?:oin)?=/.exec(u); if (!m) return null;
  const rest = u.slice(m.index + m[0].length);
  if (/^(\{|%7B)/i.test(rest)) { let v = rest.split(/[\s#]/)[0]; try { v = decodeURIComponent(v); } catch { /* not encoded */ } return { json: v }; }
  const tok = tokens(rest); if (!tok.length || tok[0].index !== 0) return null;
  const ok = joined(rest, tok, 0); return ok.length ? { code: ok[0] } : { guess: tok[0][0] };
}
export function extractCode(text) {
  const t = String(text ?? '').replace(INVISIBLE, '').replace(/^[ \t]*(?:>[ \t]?)+/gm, '').trim();
  if (!t) return { empty: true };
  const a = t.search(/\{\s*"/), z = t.lastIndexOf('}'); if (a >= 0) return { json: t.slice(a, z > a ? z + 1 : undefined) };   // (cut short: damaged)
  if (t.length > 20000) return { bad: 'none' };
  const link = atLink(t); if (link && (link.json !== undefined || link.code)) return link;
  const flat = t.replace(/\s+/g, ''), room = flat.toUpperCase().replace(/-/g, '');
  if (room.length === 5 && [...room].every((c) => ROOM.includes(c))) return { room };
  const tok = tokens(t), found = [...new Set(tok.flatMap((_, i) => joined(t, tok, i)))];
  if (found.length) return found.length === 1 ? { code: found[0] } : { bad: 'two' };
  if (link && link.guess.length <= MAX_CODE) return { code: link.guess };   // a link whose code fails its CRC: damaged
  const wrapped = t.split(/\s+/).slice(0, -1).every((p) => p.length >= 16);   // a messenger wraps long pieces; prose has short words
  if (wrapped && flat.length >= 50 && flat.length <= MAX_CODE && /^[0-9A-Za-z]+$/.test(flat)) return { code: flat };
  const runs = [...new Set((t.match(/[0-9A-Za-z]{60,}/g) || []).filter((r) => r.length <= MAX_CODE))];
  return runs.length === 1 ? { code: runs[0] } : { bad: runs.length === 2 ? 'two' : 'none' };
}

// The invite as a link: the page's own address, only ?codes=, ?relay= and the map (Z117 slice 9: ?map=, ?port=) kept (never ?test, &bot
// or ?lag), the code in the fragment. The fragment never reaches the game's server; the chat that carries the link and the browser's
// history keep it, as they kept the JSON.
export function keptQuery(search) {
  const kept = String(search || '').replace(/^\?/, '').split('&').filter((p) => /^(codes|relay|map|port)=/.test(p));
  return kept.length ? '?' + kept.join('&') : '';
}
export function inviteLink(code, loc = globalThis.location) {
  const base = String(loc.href).split('#')[0].split('?')[0];
  return base + keptQuery(loc.search) + '#j=' + (String(code).startsWith('{') ? encodeURIComponent(code) : code);
}
export function linkCode(loc = globalThis.location) {   // the code from #j= or #join=, or null
  const m = /^#j(?:oin)?=(.+)$/.exec((loc && loc.hash) || ''); if (!m) return null;
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
}

// Every message the code path shows. None holds a code, an address or a browser's own error text (Chrome's quotes the SDP line).
export const SAY = {
  damaged: 'Kod jest uszkodzony albo niepełny. Skopiuj go jeszcze raz przyciskiem KOPIUJ i wklej w całości.',
  format: 'Kod z nowszej wersji gry — odśwież stronę.',
  'other-game': 'Ten kod jest z innej gry albo innej wersji strony (boisko/miasto). Odświeżcie obie strony i zacznijcie od nowego zaproszenia.',
  json: 'Kod ma inną wersję, mapę lub rodzaj.',
  wantAnswer: 'To jest zaproszenie, nie odpowiedź — tu wklej to, co odeśle gość.',
  wantInvite: 'To jest odpowiedź gościa — wkleja ją gospodarz. Ty potrzebujesz linku zaproszenia.',
  spent: 'Ta odpowiedź jest do zaproszenia, które już wykorzystano albo anulowano. Wyślij gościowi nowy link.',
  expired: 'Zaproszenie wygasło — wyślij nowy link.',
  oldJson: 'Stary format odpowiedzi — anuluj pozostałe zaproszenia albo poproś gościa o odświeżenie strony.',
  browser: 'Przeglądarka nie przyjęła kodu. Poproś o nowe zaproszenie albo użyjcie starego kodu: dopisz ?codes=json do adresu strony.',
  room: 'To kod pokoju — wpisz go w pole obok DOŁĄCZ.',
  none: 'Nie widzę tu kodu. Skopiuj zaproszenie albo odpowiedź przyciskiem KOPIUJ i wklej w całości.',
  two: 'W tekście są dwa różne kody — wklej jeden.',
  empty: 'Najpierw wklej link zaproszenia albo odpowiedź gościa.'
};
