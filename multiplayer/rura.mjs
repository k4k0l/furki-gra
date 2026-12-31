// rura.mjs — zinternet (Z462, D942, D945): the network page's side of the session server (tools/graj/graj.mjs) — what /graj.json says
// about this site, and the pipe ("rura"): when WebRTC cannot connect two browsers (a phone's network, a strict router, two machines in one
// house whose router does not loop back), the game's own messages go through the session server instead, as text over one WebSocket
// (rtc.mjs openLink: armPipe, the same framing as over the data channels). No server of the game is hosted anywhere: the session
// server lives on the host's computer only while his command runs; a page from anywhere else (the preview, a file) gets no /graj.json
// and behaves exactly as before. The host's page makes a token a guest (newToken), it goes in the offer through the relay (lobby.mjs).
// ?przez=serwer in the address: this page refuses WebRTC's own paths (ICE policy 'relay' with no TURN) and opens the pipe at once — the
// probe's forced run (experiments/zinternet_probe.mjs). zcloud (Z463, D954): ?przez=turn — ICE policy 'relay' with the cloud TURN, no pipe: the
// forced-TURN run (experiments/zcloud_probe.mjs). No DOM here: the Node tests drive it.
const Q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search) : null;
export const RURA = { force: !!Q && Q.get('przez') === 'serwer', turn: !!Q && Q.get('przez') === 'turn', wait: 5000, keep: 10000, pair: 15000, beat: 1000, grace: 5000,
  WebSocket: globalThis.WebSocket };   // wait: ms after the guest set the offer before the pipe; keep: the host's pipe after WebRTC came up
// (a guest late by a moment still finds it); pair: a guest's pipe waiting for the host's; beat: the pipe's ping (its RTT under the picture);
// grace: the host's RTCPeerConnection kept (silent) after it moved to the pipe, until the guest's first frame there
export const TOKEN = /^[A-Za-z0-9_-]{22}$/;

export function newToken() {   // 128 random bits, base64url (22 signs)
  const b = new Uint8Array(16); crypto.getRandomValues(b); let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function pipeUrl(relay, token, side, gosp = null) {   // the pipe beside the relay (same server): /rura?t=…&s=h|g (the host's with ?gosp=)
  const u = new URL(relay); u.pathname = '/rura'; u.search = ''; u.hash = '';
  u.searchParams.set('t', token); u.searchParams.set('s', side); if (side === 'h' && gosp) u.searchParams.set('gosp', gosp);
  return u.href;
}
export function pipeOf(code) {   // the token in an offer of the lobby (its JSON), or null — an older host sends none
  try { const c = JSON.parse(code); return c && typeof c.pipe === 'string' && TOKEN.test(c.pipe) ? c.pipe : null; } catch { return null; }
}

export const grajMarked = (doc = globalThis.document) => !!(doc && typeof doc.querySelector === 'function' && doc.querySelector('meta[name="furki-graj"]'));   // D1026:
// a page the session server served (tools/graj/serwer.mjs markPage) — only there is /graj.json asked
// What the session server says (same site only): { publiczny, rura, turn, lanTurn[, lan, kod, gospodarz, czeka] } or null — no server (404, a file, another
// site, 1.5 s without an answer). Fields checked: an address only http(s), the code only the relay's alphabet. zlan (Z470, D1055): lanTurn — the
// house's relay on the host's computer { host, port, user, pass } (a home-network IPv4, the user and password of this run), null when not given.
export const lanTurnOf = (t) => (t && typeof t.host === 'string' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)\d{1,3}\.\d{1,3}(\.\d{1,3})?$/.test(t.host)
  && Number.isInteger(t.port) && t.port > 0 && t.port < 65536 && typeof t.user === 'string' && typeof t.pass === 'string' && t.user.length < 64 && t.pass.length < 64
  ? { host: t.host, port: t.port, user: t.user, pass: t.pass } : null);
export async function grajInfo(loc = globalThis.location, get = globalThis.fetch, ms = 1500, gosp = null) {
  if (!loc || !/^https?:$/.test(loc.protocol || '') || typeof get !== 'function') return null;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = setTimeout(() => ctl && ctl.abort(), ms);
  try {
    const u = new URL('/graj.json', loc.href); if (gosp) u.searchParams.set('gosp', gosp);
    const r = await get(u.href, { cache: 'no-store', ...(ctl ? { signal: ctl.signal } : {}) }); if (!r.ok) return null;
    const j = await r.json(); if (!j || j.v !== 1) return null;
    const url = (x, re) => (typeof x === 'string' && re.test(x) && x.length < 200 ? x.replace(/\/+$/, '') : null);
    return { publiczny: url(j.publiczny, /^https:\/\/[^\s/]+$/), lan: url(j.lan, /^http:\/\/[^\s/]+$/), rura: j.rura === true, turn: j.turn === true, lanTurn: lanTurnOf(j.lanTurn),
      kod: typeof j.kod === 'string' && /^[2-9A-HJKMNP-TV-Z]{5}$/.test(j.kod) ? j.kod : null, gospodarz: j.gospodarz === true, czeka: j.czeka === true };
  } catch { return null; } finally { clearTimeout(t); }
}
