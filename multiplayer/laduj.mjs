// laduj.mjs — Z428 (Michał 26.12 13:42: „Panel multiplayer teraz nic nie robi.. nie da się dołączyć, założyć pokoju... Nie działa.”): the
// network page before its game is in (town_demo.mjs). The page asked for the sandbox's 367 scripts ONE AFTER ANOTHER, each only once the one
// before had run: on the public preview (plain http, a round trip each) a fresh guest waited 59 s (the Nucbox) and 73 s (367 requests in a row
// from Michał's laptop) before any button did anything — and all that time the page showed the whole old panel (UTWÓRZ POKÓJ, DOŁĄCZ, ZAPROŚ
// GRACZA…) whose clicks went nowhere. Here: (1) preloadAll — every script asked for at once (link rel=preload, as index.html's own loader since
// v248, D472); they still RUN one at a time in the page's order (loadTown); (2) holdClicks — a button pressed while the game loads is not lost:
// the page says it waits and how far the loading is (#start-say and the opaque loading screen's line, which covers the page), and presses it
// again once wired; a script that cannot load is said, never silence.
// No DOM of its own: the Node test (z428_siec_test.mjs) gives it a fake document.
export function preloadAll(urls, mods = [], D = document) {   // → how many: one <link rel=preload as=script> a classic script, in the page's
  // order, and one <link rel=modulepreload> a module the page imports later (a module's own request mode — a plain preload would be fetched twice)
  const add = (u, rel) => { const l = D.createElement('link'); l.rel = rel; if (rel === 'preload') l.as = 'script'; l.href = String(u); D.head.appendChild(l); };
  for (const u of urls) add(u, 'preload'); for (const u of mods) add(u, 'modulepreload'); return urls.length + mods.length; }
// zinternet (Z462, D946): preloaded in a window of AHEAD.n ahead of the script running, not all ~390 at once — through the session server's
// tunnel (tools/graj) the browser speaks HTTP/2 and would send every request together, and the quick tunnel takes 200 in flight: two guests
// loading at once got refused. Over HTTP/1.1 (6 a host) the window changes nothing; the run order is the same either way.
export const AHEAD = { n: 48 };
export async function runScripts(urls, { first = 0, later = [], D = document, step = () => {}, now = () => performance.now(),
  turn = () => new Promise((ok) => setTimeout(ok, 0)), slice = 16, ahead = AHEAD.n } = {}) {   // the page's scripts in its order, one at a time (each a classic
  // script: it runs once the one before it ran); the first `first` (the shim, the loading screen's own script) before the rest is preloaded,
  // so the screen is up before the flood of requests; step gets the count after each; every slice ms a turn for the timers (the screen moves)
  let next = first, mods = false;   // (the next script to preload; the later modules go with the first window)
  const pre = (k) => { const to = Math.min(urls.length, k + Math.max(1, ahead)); if (next >= to && mods) return;
    preloadAll(urls.slice(next, Math.max(next, to)), mods ? [] : later, D); mods = true; next = Math.max(next, to); };
  if (!first) pre(0);
  let gap = now();
  for (const [k, url] of urls.entries()) { if (k >= first) pre(k);
    await new Promise((ok, no) => { const s = D.createElement('script'); s.src = String(url); s.onload = ok; s.onerror = () => no(new Error('Nie wczytano ' + url));
      D.head.appendChild(s); });
    step(k + 1); if (now() - gap > slice) { await turn(); gap = now(); } } }
export const WAIT = (what, done, n) => `Chwila — gra jeszcze się wczytuje${n ? ` (${done} / ${n})` : ''}. ${what} zadziała sam, gdy skończę.`;
export const BROKEN = (why) => `Nie udało się wczytać gry: ${why}. Odśwież stronę (F5); jeśli to wraca — połączenie z serwerem gry się rwie.`;
export function holdClicks(ids, D = document, progress = () => [0, 0], sayId = 'start-say', early = null) {   // → { tick, fail, release }: the page's buttons
  // until it is wired — a click is remembered (the last one), said in #start-say, pressed again by release(); a click listener, never .onclick:
  // .onclick stays the page's own (town_demo.mjs assigns it as it wires — the probes read it as „wired”), release() takes the listeners off
  let want = null, broken = null, last = ''; const held = new Map(), say = (t) => { const e = D.getElementById(sayId); if (e) { e.textContent = t; e.hidden = !t; }
    const o = D.querySelector ? D.querySelector('#ladowanie .lad-tekst') : null;   // (and on the loading screen, which covers the page)
    if (o && (t || o.textContent === last)) o.textContent = t; last = t; };   // ('' takes back only its own line: a joke or a tip there stays)
  const name = (b) => String(b.textContent || '').trim() || b.id, tick = () => { if (want && !broken) say(WAIT(name(want), ...progress())); };
  for (const id of ids) { const b = D.getElementById(id); if (!b) continue; const h = () => { if (broken) return say(BROKEN(broken)); want = b; tick(); };
    held.set(b, h); b.addEventListener('click', h); }
  if (early) { if (typeof early.off === 'function') early.off(); const b = early.id && D.getElementById(early.id);   // town.html's own hold from the first
    if (b && held.has(b)) { want = b; tick(); } }   // paint (window.FURKI_KLIK, before this module's imports were in): its click taken over
  return { tick, held: () => (want ? want.id : null),
    fail(why) { broken = String(why || 'nieznany błąd'); say(BROKEN(broken)); },   // (loadTown rejected: the page never gets wired)
    release() { for (const [b, h] of held) b.removeEventListener('click', h); held.clear(); const w = want; want = null; say('');
      if (w && w.disabled) say(`${name(w)} — teraz niedostępne: strona już coś robi (np. dołącza z linku).`); else if (w) w.click();   // (review nit:
      return w ? w.id : null; } };   // a held click on a button grey by then is said, not dropped in silence)
}
