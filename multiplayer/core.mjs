// The simulation core = the Osiedle page's classic scripts minus its presentation layer, in the page's order.
// Derived from publish/osiedle/index.html instead of copied, so a module added to the sandbox reaches the room
// without editing this folder. The headless core (experiments/build_core.sh) is the same list; the node test checks it.
export const SANDBOX = new URL('../osiedle/index.html', import.meta.url);
export const VIEW_ONLY = new Set(['materials.js', 'render.js', 'sound.js', 'ui.js', 'testapi.js', 'scenes.js', 'scenes2.js', 'scenes3.js', 'uwagi.js', 'radio.js',
  'radio_news.js']);   // touch the DOM or only
// paint (v61: the test API too; v124: the scenes; Z172: the remarks; Z165: the car radio; Z237: its news)
const isView = (name) => VIEW_ONLY.has(name) || name.startsWith('view_') || /^scenes\w*\.js$/.test(name);   // view_*.js: drawing split out of render.js;
// A1-lite (v238): a feature's own scenes_<feature>.js (PLAN-RAMY §3 pt 3) — experiments/gen_lists.mjs isViewName splits the same way

export function coreScripts(html, base = SANDBOX) {
  return [...html.matchAll(/<script\s+src="([^"]+\.js)"\s*><\/script>/g)]
    .map(([, src]) => src)
    .filter(src => !isView(src.split('/').pop()))
    .map(src => new URL(src, base));
}

// Browser: append each script in turn (classic scripts share one global scope, so their consts see each other).
export async function loadCore() {
  const html = await (await fetch(SANDBOX)).text();
  for (const url of coreScripts(html)) {
    // v56: a script that fails to load is tried again (up to 3 times, 200 ms apart) — one lost request used to leave a guest's page
    // without the game (probe mp-2guests, 1 in ~3 runs on the laptop)
    for (let k = 0; ; k++) {
      const ok = await new Promise((done) => {
        const script = document.createElement('script');
        script.src = k ? `${url}?retry=${k}` : url;
        script.onload = () => done(true);
        script.onerror = () => { script.remove(); done(false); };
        document.head.appendChild(script);
      });
      if (ok) break;
      if (k >= 2) throw new Error('Nie wczytano ' + url);
      await new Promise((r) => setTimeout(r, 200));
    }
  }
}
