// chmura.mjs — zcloud (Z463, D951–D954; Michał 27.12 „B!”): the network game for strangers from a public page (kakol.pro): the room-code
// relay and the TURN credentials come from the free Cloudflare Worker furki-relay (cloud/: relay.js, turn.js). CHMURA.relay is the one
// place its address lives (no secret in it: the TURN key stays in the Worker). A page from a public address uses it by default; a page
// from this computer or the home network (localhost, 10.x, 192.168.x, 172.16–31.x, *.local, *.lan, *.home(.arpa), *.internal; a private VPN's 100.64/10, *.ts.net), from a file, from the session server
// (/graj.json — its own relay and pipe) or with ?relay= keeps its old way (lobby.mjs relayUrl). TURN: /turn beside the relay answers
// short-lived iceServers (15 min) only to a member of a live room — the key k the relay gave him (lobby.mjs: the host when his first guest
// comes, a guest when he joined; no k — no TURN key in the Worker — nothing is asked), then refreshed by the answer's ticket before they age
// out (live links get them by setConfiguration); no answer (403, 429, offline, 3 s): STUN only, as before. The room's link: this page with
// ?room=CODE and ?map= (always: a guest who played another map last is not sent there first), which joins at once. No DOM here but
// wireRoomLink (its ids in town.html: #graj-row); the Node tests drive the rest.
import { NETMAPS } from './netmap.mjs';   // (D1027: the room link's board — z233's registry, not the address read past it)
export const CHMURA = { relay: 'wss://furki-relay.kakol.workers.dev/relay', wait: 3000, retry: 10 * 60e3, again: 0.5, old: 0.9 };
// wait: ms for /turn; retry: after a failed /turn, not asked again for so long (the Worker's 10 a minute); again: the credentials are
// fetched anew at this share of their ttl; old: past this share they are no longer handed to a new link
export const CODE = /^[2-9A-HJKMNP-TV-Z]{5}$/;   // the relay's alphabet (cloud/src/rules.js ALPHABET; lobby.mjs normalCode)

export const staticHost = (loc) => !!loc && /^(www\.)?kakol\.pro$/i.test(loc.hostname || '');   // GitHub Pages: never the session server (no /graj.json asked)
const LOCAL = new RegExp('^(localhost|127(\\.\\d{1,3}){3}|\\[?::1\\]?|0\\.0\\.0\\.0|10(\\.\\d{1,3}){3}|100\\.(6[4-9]|[7-9]\\d|1[01]\\d|12[0-7])(\\.\\d{1,3}){2}'
  + '|192\\.168(\\.\\d{1,3}){2}|172\\.(1[6-9]|2\\d|3[01])(\\.\\d{1,3}){2}|[^.]+|.+\\.local|.+\\.localhost|.+\\.ts\\.net'
  + '|.+\\.lan|.+\\.home|.+\\.home\\.arpa|.+\\.internal)$', 'i');   // (v269: the home router's names too — *.lan, *.home, *.home.arpa, *.internal)
export const localHost = (h) => !h || LOCAL.test(String(h));   // (a bare name without a dot: a home machine)
export function cloudHere(loc) {   // a public page (http or https, a name or address outside the home) — the cloud relay is its default
  return !!CHMURA.relay && !!loc && /^https?:$/.test(loc.protocol || '') && !localHost(loc.hostname);
}
export function turnUrlOf(relay) {   // /turn beside a relay address (wss → https, ws → http); null for anything else
  try { const u = new URL(relay); if (!/^wss?:$/.test(u.protocol)) return null; u.protocol = u.protocol === 'wss:' ? 'https:' : 'http:';
    u.pathname = '/turn'; u.search = ''; u.hash = ''; return u.href; } catch { return null; }
}

export function iceOf(j) {   // the Worker's answer checked again: turn:/turns:/stun: entries with known fields only, a TURN entry with its credentials
  const out = [];
  for (const s of Array.isArray(j && j.iceServers) ? j.iceServers.slice(0, 8) : []) {
    if (!s || typeof s !== 'object') continue;
    const urls = [].concat(s.urls || []).filter((u) => typeof u === 'string' && u.length < 200 && /^(stun|turns?):\S+$/i.test(u)).slice(0, 12);
    if (!urls.length) continue;
    if (!urls.some((u) => /^turns?:/i.test(u))) { out.push({ urls }); continue; }
    if (typeof s.username === 'string' && typeof s.credential === 'string' && s.username.length < 200 && s.credential.length < 200)
      out.push({ urls, username: s.username, credential: s.credential });
  }
  return out.some((e) => e.username) ? out : null;
}
export async function fetchTurn(url, get = globalThis.fetch, ms = CHMURA.wait) {   // { iceServers, ttl, t } or null — never throws (t: the refresh ticket)
  if (!url || typeof get !== 'function') return null;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = setTimeout(() => ctl && ctl.abort(), ms);
  try {
    const r = await get(url, { cache: 'no-store', credentials: 'omit', ...(ctl ? { signal: ctl.signal } : {}) }); if (!r || !r.ok) return null;
    const j = await r.json(), ice = iceOf(j); if (!ice) return null;
    const ttl = Number.isFinite(j.ttl) ? Math.max(60, Math.min(3600, j.ttl)) : 900;
    return { iceServers: ice, ttl, t: typeof j.t === 'string' && /^[0-9a-f.]{1,200}$/.test(j.t) ? j.t : null };
  } catch { return null; } finally { clearTimeout(t); }
}

// The page's TURN. join(code, k): the first credentials for a member of a room (k from the relay, none: nothing asked) as a promise of
// the list or null, never longer than CHMURA.wait. ice: the current credentials for a new link, an empty list when none. onFresh(f): f gets
// the list each time new ones come (the page hands them to its live links). Refreshed by the ticket at CHMURA.again of their ttl. url null: never asked.
export function turnSource(url, { get = globalThis.fetch, now = () => Date.now(), set = (f, ms) => setTimeout(f, ms) } = {}) {
  let cur = null, at = 0, ttl = 0, ticket = null, failed = -Infinity, busy = null, next = null; const fresh = [];
  const copy = () => (cur ? cur.map((e) => ({ ...e })) : []);
  const usable = () => { if (cur && now() - at > ttl * 1000 * CHMURA.old) cur = null; return cur; };   // (too old for a new link: none rather than a stale one)
  const ask = (q) => {
    if (!url) return Promise.resolve(null); if (busy) return busy;
    busy = fetchTurn(`${url}${url.includes('?') ? '&' : '?'}${new URLSearchParams(q)}`, get).then((r) => {
      busy = null;
      if (!r) { failed = now(); return null; }
      cur = r.iceServers; ttl = r.ttl; at = now(); if (r.t) ticket = r.t;
      if (next == null && ticket) next = set(() => { next = null; refresh(); }, ttl * 1000 * CHMURA.again);   // (the next ones before these age out)
      for (const f of fresh) { try { f(copy()); } catch { /* a link that closed meanwhile */ } }
      return cur;
    });
    return busy;
  };
  const refresh = () => (ticket && now() - failed >= CHMURA.retry ? ask({ t: ticket }) : busy);
  return {
    join(code, k) {
      if (!url || typeof k !== 'string' || !k) return Promise.resolve(null);
      if (usable()) return Promise.resolve(copy());
      return ask({ room: String(code || ''), k }).then((l) => (l ? copy() : null));
    },
    ice() { if (cur && now() - at > ttl * 1000 * CHMURA.again) refresh(); usable(); return copy(); },
    onFresh(f) { fresh.push(f); },
    get has() { return !!usable(); }
  };
}

// The room's link: this page's address with ?room=CODE; ?map= (its own, else the page's map — always in the link), ?port= and ?relay= kept
// (never ?test, &bot, ?gosp, a hash) — '' for a page no friend can open (a file, localhost)
export function roomLink(loc, code, map = null) {
  if (!loc || !CODE.test(String(code || '')) || !/^https?:$/.test(loc.protocol || '') || /^(localhost|127\.|\[::1\])/.test(loc.hostname || '')) return '';
  const q = new URLSearchParams(loc.search || ''), out = new URLSearchParams();
  const on = NETMAPS.filter((m) => m.q.every(([k, v]) => q.get(k) === v)).sort((a, b) => b.q.length - a.q.length)[0];   // D1027: the board through the
  const B = on || NETMAPS.find((m) => m.key === map); if (B) for (const [k, v] of B.q) out.set(k, v);   // registry (netmap.mjs): the address's own entry, else the page's
  for (const k of ['port', 'relay']) if (q.get(k)) out.set(k, q.get(k));
  out.set('room', code);
  return `${loc.origin || `${loc.protocol}//${loc.host}`}${loc.pathname || '/'}?${out}`;
}
export function roomOf(loc) {   // the room code in this page's address (?room=, or #room= — back from another map, the session server's /k/)
  const q = new URLSearchParams((loc && loc.search) || '').get('room'), h = /^#room=([0-9A-Za-z]{5})$/.exec((loc && loc.hash) || '');
  const c = String(q || (h && h[1]) || '').toUpperCase(); return CODE.test(c) ? c : null;
}
export function roomInText(text) {   // a room code in a pasted link (?room=, #room=, /k/CODE) — null when it is something else (an invitation)
  const m = /[?&#]room=([0-9A-Za-z]{5})(?![0-9A-Za-z])/.exec(String(text || '')) || /\/k\/([0-9A-Za-z]{5})(?![0-9A-Za-z])/.exec(String(text || ''));
  const c = m ? m[1].toUpperCase() : ''; return CODE.test(c) ? c : null;
}
export function dropRoomParam(loc, hist = globalThis.history) {   // ?room= out of the address once used (a reload does not knock on an ended room)
  const q = new URLSearchParams(loc.search || ''); if (!q.has('room')) return;
  q.delete('room'); const s = q.toString();
  try { hist.replaceState(null, '', loc.pathname + (s ? '?' + s : '')); } catch { /* a page from a file */ }
}

export const SAY = {
  link: (c) => `Pokój otwarty, kod ${c}. Wyślij znajomym link (KOPIUJ) albo podaj kod — wpisują go w Dołącz.`,
  ile: 'Link i kod działają, póki pokój jest otwarty: pierwszy gość musi wejść w 5 min, potem do 15 min po ostatnim dołączeniu, najdłużej 3 h. '
    + 'Później: Załóż pokój jeszcze raz (nowy kod).',
  copied: 'Skopiowane — wklej znajomym w czacie.', noCopy: 'Nie udało się skopiować — przytrzymaj link i wybierz Kopiuj (na komputerze: Ctrl+C).'
};
// The room's link row on a public page (the session server's row, town.html #graj-row, without its house link): the code large, the link,
// KOPIUJ (the clipboard; on plain http, where there is none, the old copy command), a QR code (drawQr from qr.mjs, passed in), how long they
// last. Returns onCode(code or null) for wireLobby.
export function wireRoomLink({ $, status, loc = location, map = null, drawQr = null, clip = () => navigator.clipboard, doc = globalThis.document }) {
  let link = '';
  const row = $('graj-row'), copy = $('graj-copy'), lan = $('graj-lan'); if (lan) lan.hidden = true;
  const old = (i) => { try { i.focus(); i.select(); return !!(doc && typeof doc.execCommand === 'function' && doc.execCommand('copy')); } catch { return false; } };
  if (copy) copy.onclick = async () => { const i = $('graj-link'); if (!link) return;
    try { await clip().writeText(link); status(SAY.copied); } catch { status(i && old(i) ? SAY.copied : SAY.noCopy); } };
  return (code) => {
    link = code ? roomLink(loc, code, map) : '';
    const i = $('graj-link'); if (i) i.value = link;
    const k = $('graj-kod'); if (k) { k.textContent = link ? code : ''; k.hidden = !link; }
    const ile = $('graj-ile'); if (ile) { ile.textContent = link ? SAY.ile : ''; ile.hidden = !link; }
    if (copy) copy.disabled = !link;
    const qr = $('graj-qr'); if (qr) qr.hidden = !link || !drawQr || !drawQr(qr, link, 200);
    if (row) row.hidden = !link;
    if (link) status(SAY.link(code));
  };
}
