// netmap.mjs — Z117 slice 9 (OWN): which map a room of the network game plays. The host picks it before he opens the room (town.html's
// select, the start screen's GRA PRZEZ SIEĆ); a page plays the map of its own address (?map=miasto, ?map=osiedle — maps.js reads it as the
// scripts load, so another map is another page load). Each map has its own id: in the welcome and in every connection code (sdpcode.mjs,
// byte 1) — a page of the other map, or an older page, cannot read the host's code and never joins a different map. A page of this version
// that is given a code of the other map loads itself again on that map, the code with it (#j=: the invitation; #room=: the relay's code).
// No DOM: the Node tests read it as the page does.
import { PROTOCOL } from './room.mjs'; import { unpackCode, extractCode } from './sdpcode.mjs';

export const NETMAPS = [   // q: the address's map and port; where: said on the page ('Grasz …')
  { id: 'osiedle-town-2', q: [['map', 'osiedle']], key: 'osiedle', stare: true, where: 'na osiedlu' },   // (the estate's id as before slice 9: an older page still joins it)
  { id: 'miasto-1', q: [['map', 'miasto']], key: 'miasto', stare: true, where: 'w mieście' },
  { id: 'miasto-1-bez-portu', q: [['map', 'miasto'], ['port', '0']], key: 'miasto', stare: true, where: 'w mieście bez kanału' },   // (?port=0: the town of v164)
  { id: 'zatoka-1', q: [['map', 'zatoka']], key: 'zatoka', where: 'w Mieście nad Zatoką' },   // Z228 (MAPA-ZATOKA.md): the new board
  { id: 'wies-1', q: [['map', 'wies']], key: 'wies', stare: true, where: 'na wsi' } ];   // Z233 fixture „wieś” (MAPA-WIES.md); stare (Z484, D2311): an old board, hidden without ?stare=1
const portOff = (m) => m.q.some(([k, v]) => k === 'port' && v === '0');   // a board's entry without its canal (?port=0: the old town of v164)
export function netMapId(city, port, id) {   // this page's map (CITY, PORTON, CITY.id — Z228: the map's own id first). Z233 (D164): from the list, no
  // board named in code — the board's own entries (else the first town's, or the estate's), the one without the canal when the port is off
  const key = id && id !== NETMAPS[0].key && NETMAPS.some((m) => m.key === id) ? id : city ? NETMAPS[1].key : NETMAPS[0].key;
  const L = NETMAPS.filter((m) => m.key === key), off = !port && L.some(portOff);
  return (L.find((m) => portOff(m) === off) || L[0]).id;
}
export const netMap = (id) => NETMAPS.find((m) => m.id === id) || null;
export function netPick(reg) {   // v285h (Z233, D2973): the network page's map select (town.html #netmap) from the boards' registry (map_registry.js MAPREG,
  // each board's menu.pick: its label and its place) — its options' HTML, every board that has one (the old ones go after, town_demo.mjs: unless ?stare=1)
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return Object.values(reg || {}).filter((r) => r && r.menu && r.menu.pick).sort((a, b) => a.menu.pick.ord - b.menu.pick.ord)
    .map((r) => `<option value="${esc(r.id)}">${esc(r.menu.pick.t)}</option>`).join('');
}
export const STORE = 'furki.netmap';   // the last map the network page played (kept in the browser by the page itself, never under ?test)

export function codeOf(text) {   // the known map a pasted code (short, JSON, a link) was made for and its kind — { map, type: 'offer' | 'answer' };
  // null: none of ours, damaged, another version
  const x = extractCode(text);
  if (x.json !== undefined) { try { const c = JSON.parse(x.json), d = c && c.description;
    return c && c.version === PROTOCOL && netMap(c.map) && d && ['offer', 'answer'].includes(d.type) ? { map: c.map, type: d.type } : null; } catch { return null; } }
  if (x.code === undefined) return null;
  for (const m of NETMAPS) { const r = unpackCode(x.code, { protocol: PROTOCOL, map: m.id }); if (!r.err) return { map: m.id, type: r.type }; }
  return null;
}
export const codeMap = (text) => { const c = codeOf(text); return c ? c.map : null; };
export function codeHash(text) {   // the code of a pasted text as a link's fragment (#j=…) — '' when there is none
  const x = extractCode(text); return x.code !== undefined ? '#j=' + x.code : x.json !== undefined ? '#j=' + encodeURIComponent(x.json) : '';
}
export function otherMap(text, map, loc = globalThis.location, hash) {   // an invitation (never an answer) of another of our maps → { map, url }: this
  // page's address on it with the code (hash: another fragment — the relay's room code); null: ours, an answer, or no code of ours
  const c = codeOf(text); if (!c || c.map === map || c.type !== 'offer') return null;
  return { map: c.map, url: mapUrl(c.map, loc, hash ?? codeHash(text)) };
}
export function mapUrl(id, loc = globalThis.location, hash = '') {   // this page's address on map id: its ?map= (and ?port=), the rest of the query kept
  const m = netMap(id), u = new URL(String(loc.href).split('#')[0]); if (!m) return null;
  u.searchParams.delete('map'); u.searchParams.delete('port'); for (const [k, v] of m.q) u.searchParams.set(k, v);
  return u.href + hash;
}
export function wantedMap(loc = globalThis.location, kept = null) {   // the page opened with no ?map= and no code in its address: the map it
  // played last (kept), unless that is the estate (the page's default) — the address to load instead, or null (stay); a ?port= of its own
  // address picks the town with or without its canal (maps.js: anything but 0 is on)
  const q = new URLSearchParams(loc.search || ''); if (q.has('map') || q.has('test') || q.has('room') || /^#(j|join|room)=/.test(loc.hash || '')) return null;   // (zcloud:
  // a room's link ?room= — the host's offer picks the map, never the one played last)
  const m = NETMAPS.find((x) => x.id === kept); if (!m || m === NETMAPS[0]) return null;
  return mapUrl(NETMAPS.some((x) => x.key === m.key && portOff(x)) && q.has('port') ? netMapId(true, q.get('port') !== '0', m.key) : m.id, loc);   // (Z233)
}
