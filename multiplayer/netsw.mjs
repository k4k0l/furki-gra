// netsw.mjs — A2 (PLAN-RAMY §3 „Przełączniki a MP”, D356, OWN): the switches in the network game. A page reads each switch from its own address
// as its scripts load (maps.js CITYSW, which now remembers what it read: CITYSW.seen) — a constant for the page's life. Before, nothing carried
// them to a guest: a host with ?poslizg=0 and a guest without it each stepped and predicted the guest's car its own way (mp_switch_test: p99
// 0.61 b off, the same switches 0.000). Now the welcome (session.mjs) carries the host's switches that are not at their default, and a guest
// whose differ is refused at the welcome, told this page's address with the host's switches (the rest of its query kept). Only the switches
// the simulation reads count: one a view_*.js module reads (CITYSW's kind 'view': the page's look — gps, wincut, …) is each player's own, one that
// only shapes what the host sends (kind 'net': netgore) is the host's alone. No DOM: the Node tests read it.
export function switchState(sw = globalThis.CITYSW) {   // → { name: 0 | 1 } of this page's simulation switches off their default (sorted; {} — none)
  const seen = (sw && sw.seen) || {}, o = {};
  for (const k of Object.keys(seen).sort()) { const s = seen[k]; if (s.kind === 'sim' && s.v !== s.d) o[k] = s.v ? 1 : 0; }
  return o;
}
export function switchCheck(host, mine, loc = globalThis.location, hash = '') {   // null — the same; else { keys, url, text }: url — this page's
  // address with the host's switches (one he has at its default: out of the query), hash after it (e.g. a relay room's #room=)
  const H = host || {}, M = mine || {}, keys = [...new Set([...Object.keys(H), ...Object.keys(M)])].filter((k) => H[k] !== M[k]).sort();
  if (!keys.length) return null;
  let url = ''; if (loc && loc.href) { const u = new URL(String(loc.href).split('#')[0]);
    for (const k of keys) { if (k in H) u.searchParams.set(k, String(H[k])); else u.searchParams.delete(k); } url = u.href + hash; }
  const list = keys.map((k) => `${k}: u gospodarza ${k in H ? (H[k] ? 'włączony' : 'wyłączony') : 'domyślny'}`).join(', ');
  return { keys, url, text: `Gospodarz gra z innymi przełącznikami (${list}). Przełącznik działa od wczytania strony, więc ta strona nie dołączy`
    + (url ? `. Otwórz grę z ustawieniami gospodarza: ${url}` : '.') };
}
