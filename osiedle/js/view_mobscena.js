// @furki rank=2070 view
// furki — v275p (D2001; Michał checks the scenes on his phone 30.12): the scene card (scenes2.js #scena-card) on a phone. Its words a phone
// player's — every key a scene's check names → the phone's button (MOBSCENA first, then the game's own mobWords: „F (albo Ctrl)” → STRZAŁ,
// „Wysiądź (Enter)” → (WYJDŹ), „(M, cała)” → (☰ MAPA, cała), „naciśnij 1–4” → stuknij opcję); a scene ABOUT the keyboard (two players at one
// keyboard, the menu's keys, the chat's typing, Oko's flight, the editor, the automatic's P) says so in front („scenka dla klawiatury”) and
// keeps its keys. Its key row (I, R, N, P, Esc — keys a phone has not got) → buttons a thumb taps: OPIS (the description shown / hidden),
// OD NOWA, ◀ (the previous scene), ▶ (the next), LISTA; the card at the top centre under the bar, not over the action buttons bottom right.
// MOBSC.on false: as v275. Only the view.
const MOBSC = { on: true, klaw: new Set(['pvp', 'menu', 'menu-pauza', 'menu-klawisze', 'wujek-czat', 'wujek-czat-mp', 'oko-wolna-kamera', 'edytor-plansza', 'jazda-test']) };
const MOBSCB = '(^|[\\s(„:;,·])', MOBSCA = '(?=$|[\\s).,:;—–!?·”])', mobScRe = (k) => new RegExp(MOBSCB + k + MOBSCA, 'g');   // (a key in a key's place)
const MOBSCENA = [[/\b([Ww])ysiądź \(E\)/g, '$1ysiądź (WYJDŹ)'], [/\b(wciśnij|naciśnij) E\b/g, 'stuknij WSIADAJ'], [/\bklawiszem E\b/g, 'przyciskiem WSIADAJ'],
  [/\bF \(albo Ctrl\)/g, 'STRZAŁ'], [/\(F bez broni\)/g, '(STRZAŁ bez broni)'], [/\bWysiądź \(Enter\)/g, 'Wysiądź (WYJDŹ)'],
  [/\bEnter — wysiądź/g, 'WYJDŹ — wysiądź'], [/\bnaciśnij 1–4/g, 'stuknij opcję'], [/\bnaciśnij 1:/g, 'stuknij 1 TAK:'], [/\b5–9 zagrywa kartę/g, 'stuknięta karta gra'],
  [/; 0 dobiera za żeton/g, '; KUP KARTĘ dobiera za żeton'], [/\bklawiszem K\b/g, 'przyciskiem ☰ ZLECENIE'], [/\b(wciśnij )?KLAKSON \(H\)/g, 'stuknij ☰ KLAKSON'],
  [/\bwciśnij Spację \(hamulec\)/g, 'stuknij RĘCZNY (hamulec)'], [/\bwciśnij Shift\b/g, 'stuknij NITRO'], [/\bsam Shift nic/g, 'samo NITRO nic'],
  [/— spacja: /g, '— SKOK: '], [/\bSpacja na środku dachu/g, 'SKOK na środku dachu'],   // (Z519 v281p's roof jump, D2772)
  [/\bShift w sportowym/g, 'NITRO w sportowym'], [/\bM albo dotknięcie mapy/g, 'Dotknięcie mapy'], [/\bkolejne M\b/g, 'kolejne dotknięcie'],
  [mobScRe('F2'), '$1☰ OKO'], [mobScRe('(?:prawy )?Ctrl'), '$1STRZAŁ'], [mobScRe('Enter'), '$1WSIADAJ'], [mobScRe('Shift'), '$1SPRINT'], [mobScRe('E'), '$1WSIADAJ'],
  [mobScRe('F'), '$1STRZAŁ'], [mobScRe('G'), '$1☰ KRONIKA'], [mobScRe('M'), '$1☰ MAPA'], [mobScRe('J'), '$1DZIELNICA'], [mobScRe('K'), '$1☰ ZLECENIE'],
  [new RegExp(MOBSCB + '(?<!(?:na|skrzyżowanie) )T' + MOBSCA, 'g'), '$1☰ CZAT']];   // (the T-junction „na T”, „skrzyżowanie T” is a shape)
function mobScenaTxt(t, id) {   // pure: a scene's title or check (id: the scene's) in a phone player's words
  if (!MOBSC.on) return String(t); if (MOBSC.klaw.has(id)) return 'scenka dla klawiatury — ' + String(t);
  let s = String(t); for (const [re, to] of MOBSCENA) s = s.replace(re, to); return typeof mobWords === 'function' ? mobWords(s) : s; }
const MOBSCCSS = `body.mob #scena-card { left: 8px; right: 8px !important; bottom: auto !important; margin: 0 auto; top: calc(var(--mob-barh, 40px) + 6px);
  max-width: min(560px, calc(100vw - 16px)); max-height: 40vh; overflow-y: auto; touch-action: pan-y; }
body.mob #scena-card > .k { display: none; } #scena-card .mobk { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; } #scena-card.zwin .opis { display: none; }
#scena-card .mobk button, #scena-card .mobk a { font: 600 13px/1 system-ui, sans-serif; min-height: 38px; min-width: 44px; padding: 0 12px; border-radius: 6px;
  background: #3a2714; color: #ffe1a8; border: 1px solid #8a5a2a; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }`;
function mobScenaCard(card, S) {   // the card in a phone's words with its buttons (once — the card's own remark box, uwagi.js, kept)
  card.mobsc = true; const css = document.createElement('style'); css.id = 'mobsc-css'; css.textContent = MOBSCCSS; document.head.appendChild(css);
  const b = card.querySelector('b'); if (b) b.textContent = mobScenaTxt(b.textContent, S.id);
  const n = b && b.nextSibling; if (n && n.nodeType === 3) { const o = document.createElement('span'); o.className = 'opis'; o.textContent = mobScenaTxt(n.nodeValue, S.id); n.replaceWith(o); }
  const k = document.createElement('div'); k.className = 'mobk';
  const key = (code) => { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { code, key: code.slice(3).toLowerCase(), bubbles: true })); };
  for (const [w, f] of [['OPIS', () => card.classList.toggle('zwin')], ['OD NOWA', () => typeof reset === 'function' && reset()], ['◀', () => key('KeyP')], ['▶', () => key('KeyN')]]) {
    const q = document.createElement('button'); q.type = 'button'; q.textContent = w; q.dataset.k = w; q.addEventListener('click', (e) => { e.stopPropagation(); f(); }); k.appendChild(q); }
  const a = document.createElement('a'); a.href = 'sceny.html'; a.textContent = 'LISTA'; k.appendChild(a); const K = card.querySelector('.k'); card.insertBefore(k, K ? K.nextSibling : null); }
function mobScenaTick() {   // the card once it is up, on a phone
  if (!MOBSC.on || typeof MOB !== 'object' || !MOB || !MOB.on || typeof SCENY !== 'object') return; const card = document.getElementById('scena-card'); if (!card || card.mobsc) return;
  const id = new URLSearchParams(location.search).get('scena'), S = SCENY.find((q) => q.id === id); if (S) mobScenaCard(card, S); }
if (typeof document === 'object' && document && typeof document.getElementById === 'function' && typeof location === 'object' && /[?&]scena=/.test(location.search || '')
  && typeof setInterval === 'function') setInterval(mobScenaTick, 400);
