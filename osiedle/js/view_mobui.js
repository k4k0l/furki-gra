// @furki rank=2066 view
// furki — Z469 (Michał 27.12 20:30: „komunikaty zajmują za dużą część interfejsu i powinno je się dać swipenąć do góry by chować je pod belkę
// górną na telefonie - przemyśl jak zorganizować UI dla mobile i zrób to”; audyt UI 26.12 U-32, U-50; zmobile, D1074–D1079, OWN, to his veto):
// the screen of the touch mode (view_mobile.js: when it is on, the stick, the keys). The picture is the whole screen in both orientations;
// over it, laid out by one pure function (mobLayout — the tests lay it out at 390×844, 844×390 and 820×1180 without a page):
//   THE TOP BAR, slim: the score, the wanted stars, the ✉ handle with the count of unread messages, the clock, ☰ więcej. It covers the canvas's
//     wanted heads (as tall as they are), so they are not shown twice; the clock on the canvas is off (CLOCKUI), the speedometer goes under it.
//   THE MESSAGE DRAWER under the bar, beside the corner map: the uncle's window (his lines, his SMS — view_czat.js's own element, moved in),
//     the strip's lines (view_msgs.js), the badges (view_kronika.js), the chat's lines and on the network page its status line — one list,
//     at most `n` lines for `life` ms. A swipe up hides it under the bar (the ✉ handle keeps the count), a swipe down or a tap on ✉ shows it;
//     in a chase (wanted > 0) it hides by itself `chaseT` ms after the last message (mobSzuf: the state machine, pure). T opens the chat
//     over the whole screen (WYŚLIJ, ✕).
//   THE CORNER MAP top left under the bar, smaller (`mini` of the shorter side) — away from the stick; the whole map (M) is the canvas's own
//     (view_mapa.js: a tap chooses a place, the panel under the map on a tall screen) with a wider tap (`pick` CSS px) and no controls over it.
//   THE STICK'S ZONE — the left part under the map and the drawer; THE BUTTONS bottom right for the thumb: STRZAŁ, WSIADAJ, SKOK / RĘCZNY,
//     SPRINT / NITRO, ◀ broń ▶; the screen's other layouts (the score table, the radio's box, the edge arrows) keep off them as off the old
//     corner map (hudMini answers with their box). ☰ więcej: ZLECENIE (K), KRONIKA (G), CZAT (T), KARTY (Tab), PAUZA (P) / POKÓJ (P) on the
//     network page, MAPA (M), MENU (Esc), KLAKSON, ŁATWE STEROWANIE, OKO and ZGŁOŚ (view_oko_dotyk.js's buttons: over ☰ in the first probe —
//     now under the bar only while the free camera is on). On the canvas, the weapon's box and the cards' counter bottom left (under the stick)
//     are cut out — the pill over the buttons and the bar say them; the score table sits left of the buttons when it does not fit over them.
// Safe-area insets (the notch, the home bar) and text at least 13 px. The solo page and the network page (host and guest) alike.
// View only: reads W and the page, never writes W.
const MOBUI = { on: false, built: false, el: {}, lay: null, items: [], net: false, more: false, czatT: 0, bubAt: 0, say: '', tick: null, k: 1,
  S: { open: true, user: false, auto: false, unread: 0, at: 0 }, life: 9000, keep: 12, pick: 22, fit: '', poll: '', kHint: null, karty: '', spd: false };
// (life: a line's ms on the screen — counted from when the open drawer first shows it, never while it is hidden (the review: hidden lines ran out
// and ✉ still counted them); keep: the lines kept at most — on the screen as many of the newest as fit)
const MOBSZ = { chaseT: 3500 };   // ms: in a chase the drawer hides this long after its last message
const MOBL = { celW: 0.3, bar: 36, barK: 0.047, mini: 0.26, miniMin: 84, miniMax: 136, gap: 8, R: 58, Rmin: 40, fire: 80, big: 70, small: 46, wpn: 24, edge: 14,
  drawP: 0.3, drawL: 0.3, drawMaxW: 460, drawMaxWL: 400, drawCtr: 30, drawMinW: 220, more: 44, zoneL: 0.45 };   // (big 70: „WSIADAJ” and „RĘCZNY” ran past 64 px circles — the review;
// drawL, drawMaxWL: the landscape drawer smaller — with the uncle's window it covered half the screen)   // px (CSS) and shares of the screen; barK: the canvas's wanted heads (r = Wd/95, 4.4 r)
// ---- the layout (pure)
function mobLayout(o) {   // o: { w, h, safe: { t, r, b, l }, mini: bool } (CSS px) → the boxes { bar, more, mini, drawer, zone, touch, R, btn, cluster, land }
  const s = { t: 0, r: 0, b: 0, l: 0, ...(o.safe || {}) }, w = o.w, h = o.h, g = MOBL.gap, land = w > h;
  const barH = Math.round(s.t + Math.max(MOBL.bar, w * MOBL.barK + 2)), bar = { x: 0, y: 0, w, h: barH };
  const more = { x: w - s.r - 4 - MOBL.more, y: Math.round(s.t + (barH - s.t - MOBL.bar) / 2), w: MOBL.more, h: MOBL.bar };
  const ms = o.mini ? Math.max(MOBL.miniMin, Math.min(MOBL.miniMax, Math.round(Math.min(w, h) * MOBL.mini))) : 0;
  const mini = o.mini ? { x: s.l + g, y: barH + g, w: ms, h: ms } : null, dx = mini ? mini.x + ms + g : s.l + g;
  const dw = Math.min(land ? MOBL.drawMaxWL : MOBL.drawMaxW, w - s.r - g - dx, land ? Math.max(MOBL.drawMinW, Math.floor(w / 2 - MOBL.drawCtr - dx)) : w);
  const drawer = { x: dx, y: barH + 4, w: dw, h: Math.round(h * (land ? MOBL.drawL : MOBL.drawP)) };   // v274j (D1831): in landscape it ends drawCtr px before
  // the screen's centre (the player stands there: the uncle's window and a poll reached past it at 844×390, D1816 item 2) — the rest scrolls in it
  const R0 = w - s.r - MOBL.edge, B0 = h - s.b - MOBL.edge, F = MOBL.fire, Bg = MOBL.big, Sm = MOBL.small;
  const fire = { x: R0 - F, y: B0 - F, w: F, h: F }, jump = { x: fire.x - g - Bg, y: B0 - Bg, w: Bg, h: Bg };
  const door = { x: R0 - Bg - (F - Bg) / 2, y: fire.y - g - Bg, w: Bg, h: Bg }, nitro = { x: jump.x, y: door.y, w: Bg, h: Bg };
  const wy = door.y - g - Sm, prev = { x: jump.x, y: wy, w: Sm, h: Sm }, next = { x: R0 - Sm, y: wy, w: Sm, h: Sm };
  const wpn = { x: jump.x, y: wy - 4 - MOBL.wpn, w: R0 - jump.x, h: MOBL.wpn }, btn = { fire, jump, door, nitro, prev, next, wpn };
  const cluster = { x: jump.x, y: wpn.y, w: R0 - jump.x, h: B0 - wpn.y };
  const zy = Math.max(mini ? mini.y + ms : barH, drawer.y + drawer.h) + g, zw = land ? Math.min(Math.round(w * MOBL.zoneL), cluster.x - g - s.l) : cluster.x - g - s.l;
  const zone = { x: s.l, y: zy, w: zw, h: h - s.b - zy }, R = Math.max(MOBL.Rmin, Math.min(MOBL.R, Math.floor(zone.h / 2) - 4, Math.floor(zw / 2) - 4));
  const touch = { x: zone.x, y: zone.y + R, w: Math.max(0, zone.w - R), h: Math.max(0, zone.h - R) };   // (a centre here: the ring stays in the zone)
  return { bar, more, mini, drawer, zone, touch, R, btn, cluster, land, safe: s, rest: { x: zone.x + Math.round(zone.w * 0.45), y: zone.y + zone.h - R - 18 } }; }
const mobOver = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;   // pure: two boxes overlap
function mobBoxes(L) {   // pure: the boxes that must never overlap → [[name, box]] (the more button sits in the bar: mobLayout's tests check it apart)
  const out = [['bar', L.bar], ['mini', L.mini], ['drawer', L.drawer], ['zone', L.zone]]; for (const k of Object.keys(L.btn)) out.push([k, L.btn[k]]);
  return out.filter((e) => e[1]); }
// ---- the drawer's state (pure)
function mobSzuf(S, ev, now, chase) {   // S { open, user, auto, unread, at } after ev: 'msg' (a new message), 'up', 'down', 'tap' (✉), 'tick'
  const s = { ...S };
  if (ev === 'tap') return mobSzuf(S, S.open ? 'up' : 'down', now, chase);
  if (ev === 'msg') { if (s.open) s.at = now; else { s.unread++; if (!s.user && !(s.auto && chase)) Object.assign(s, { open: true, at: now, unread: 0, auto: false }); } }
  else if (ev === 'up') Object.assign(s, { open: false, user: true, auto: false });   // (swiped away: shut till he asks — the count grows)
  else if (ev === 'down') Object.assign(s, { open: true, user: false, auto: false, unread: 0, at: now });
  else if (ev === 'tick') { if (s.open && chase && now - s.at > MOBSZ.chaseT) Object.assign(s, { open: false, auto: true });
    else if (!chase && s.auto) Object.assign(s, s.unread ? { open: true, auto: false, unread: 0, at: now } : { auto: false }); }   // (the chase over: what came back)
  return s; }
function mobItem(list, text, kind, now, life = MOBUI.life, n = MOBUI.keep) {   // pure-ish: a line into the drawer's list (the same again within its life: ×n,
  // shown afresh) → true: new; at most n lines kept (the oldest go)
  const L = list[list.length - 1]; if (L && L.text === text && now - L.t < life) { L.n++; L.t = now; L.shown = null; return false; }
  list.push({ text, kind, n: 1, t: now, shown: null }); if (list.length > n) list.splice(0, list.length - n); return true; }
function mobLife(list, now, vis, life = MOBUI.life) {   // pure-ish: the lines still to show — a line's life runs from when the open drawer first shows it
  // (vis: the drawer is on the screen now); a hidden one waits (the review: swiped away, three lines ran out in 9 s while ✉ said 3)
  if (vis) for (const m of list) if (m.shown == null) m.shown = now; return list.filter((m) => m.shown == null || now - m.shown < life); }
// the keyboard's words in a message → the phone's (the review: „trzymaj F”, „Shift odpala”, „piszcie na czacie, T”, „K — zlecenie”, „(Ctrl+V)”,
// the chronicle's „G albo Esc — zamknij” — keys a phone player has not got); [pattern, the phone's words]
const MOBWORDS = [[/Tab \/ Shift\+Tab — następne \/ poprzednie miejsce · klik w znaczek/g, 'stuknij znaczek'], [/\bM albo Esc — zamknij/g, '✕ — zamknij'],
  [/\bM \/ Esc ✕/g, '✕'], [/menu \(Esc\)/g, '☰ MENU'], [/\(Esc → PSEUDONIM\)/g, '(☰ MENU → PSEUDONIM)'], [/\bG albo Esc — zamknij/g, '☰ KRONIKA — zamknij'],
  [/\bG albo Esc zamyka/g, '☰ KRONIKA zamyka'], [/pod G\b/g, 'w ☰ KRONIKA'], [/\btrzymaj F\b/g, 'trzymaj STRZAŁ'], [/(^|[\s(])F — /g, '$1STRZAŁ — '],
  [/NITRO · (Shift|prawy Alt)/g, 'NITRO'], [/\bShift odpala/g, 'NITRO odpala'], [/na czacie, T\b/g, 'na czacie (☰ CZAT)'], [/^K — zlecenie/, 'zlecenie (☰ ZLECENIE)'],
  [/\b(naciśnij|wciśnij) K\b/g, 'stuknij ☰ ZLECENIE'], [/\s*\(Ctrl\+V\)/g, ''], [/ \(Tab\)/g, ''], [/^J — kup dzielnicę/, 'KUP DZIELNICĘ'],
  [/\(([T▼]) na mapie, M\)/g, '($1 na mapie, ☰ MAPA)'], [/\b(naciśnij|wciśnij) E\b/g, 'stuknij WSIADAJ'], [/\bK: (przyjmij|rezygnacja)/g, '☰ ZLECENIE: $1'],
  [/zlecenie: K\b/g, 'zlecenie: ☰ ZLECENIE']];   // v274h (D1811): the key card's nudge, the order's bar — their K, E, M
// v275b (D1896): the rest of the keys a phone player met in the SMS, the feed, the uncle's lines and JAK GRAĆ → CO JEST W GRZE (the courier's SMS
// „Wsiadaj w cokolwiek z kołami i K.”, „K w aucie.”; the services' offers „przyjmij zgłoszenie: K”; „Znacznik na mapie (M)”, „mapa M”;
// „napisz na czacie (T)”; „Wsiadaj (E)”, „klawiszem E”, „E przy kabinie”; „oddaj (F)”; „Shift w aucie”; H; „Esc”, „F2”; the token's 0 / 5–9 / J);
// each key → its phone button (MOBBTN) or its ☰ row (MOBMORE). A lone K, H, Tab, Esc is never a Polish word; E, F, M, T, G only in a key's places
MOBWORDS.push([/\b([Ww])ysiądź (\(E\)|klawiszem E)/g, '$1ysiądź (WYJDŹ)'], [/\bklawiszem E\b/g, 'przyciskiem WSIADAJ'], [/\(E( przy [^)]*)?\)/g, '(WSIADAJ$1)'],
  [/(^|[\s;.,—–·])E(?= (przy|na wodzie)\b)/g, '$1WSIADAJ'], [/(^|[\s(—–·])E: /g, '$1WSIADAJ: '], [/— E, żeby/g, '— WSIADAJ, żeby'], [/(^|\s)E(?= — )/g, '$1WSIADAJ'],
  [/\bSpacja wraca/g, 'SKOK wraca'], [/\(F\)/g, '(STRZAŁ)'],
  [/\bShift w aucie/g, 'NITRO w aucie'], [/ · Shift\+B: stacje na żywo/g, ''], [/ \(F10\)/g, ''], [/\bmapa M\b/g, '☰ MAPA'], [/\bna mapie M\b/g, 'na mapie (☰ MAPA)'],
  [/\(M\)/g, '(☰ MAPA)'], [/\(mapa ☰ MAPA\)/g, '(☰ MAPA)'], [/\bCzat \(T, Enter wysyła\)/g, 'Czat (☰ CZAT)'], [/\(T\)/g, '(☰ CZAT)'], [/— T pisze/g, '— ☰ CZAT pisze'],
  [/ — G$/g, ' — ☰ KRONIKA'], [/\(w grze: G\)/g, '(w grze: ☰ KRONIKA)'], [/\(Oko, F2\)|\(F2\)/g, '(☰ OKO)'], [/\bmenu Esc\b|Esc → menu\b/g, '☰ MENU'],
  [/wydasz: 0 dobiera kartę \(1 żet\.\), 5–9 gra kartą, J kupuje dzielnicę/g, 'wydasz w ☰ KARTY: KUP KARTĘ (1 żet.), stuknięta karta gra, DZIELNICA kupuje dzielnicę'],
  [/Zero to karta, J to dzielnica\./g, 'KUP KARTĘ to karta, DZIELNICA to dzielnica.'],
  [/(^|[\s(„:;,·])K(?=$|[\s).,:;—–!?·])/g, '$1☰ ZLECENIE'], [/(^|[\s(„:;,·])H(?=$|[\s).,:;—–!?·])/g, '$1☰ KLAKSON'],
  [/(^|[\s(„:;,·])Tab(?=$|[\s).,:;—–!?·])/g, '$1☰ KARTY'], [/(^|[\s(„:;,·])Esc(?=$|[\s).,:;—–!?·])/g, '$1☰ MENU']);
function mobWords(t) { let s = String(t); for (const [re, to] of MOBWORDS) s = s.replace(re, to); return s; }   // pure
// v275p (D2000): the mode's end table (view_tryb.js trybFoot: Y and P / Esc a phone has not got — ☰ PAUZA / ☰ MENU reach the modes), the second
// player's line (ui.js: his keys are a keyboard's), first — before Esc's rules. (D2002: the start screen's canvas touch-action none in MOBUICSS —
// the browser took a finger's drag on the list as a pan, pointercancel, and the list never scrolled: ztel_dotyk_probe A)
MOBWORDS.unshift([/^Y — jeszcze raz · (koniec tabeli za \d+ s) · P → tryby$/, 'jeszcze raz: ☰ PAUZA → tryby · $1'],
  [/^Y — jeszcze raz · (koniec tabeli za \d+ s) · Esc → menu → TRYBY$/, 'jeszcze raz: ☰ MENU → TRYBY · $1'],
  [/^drugi gracz dołącza \(WASD, E, F, spacja\)$/, 'drugi gracz dołącza (na podłączonej klawiaturze)']);
function mobTxt(t) { return typeof MOB === 'object' && MOB && MOB.on ? mobWords(t) : t; }   // a canvas line in the phone's words on a phone (view_tryb.js)
// ---- the page
const MOBUICSS = `
#mobc { display: none; }
body.mob #mobc { display: block; position: fixed; inset: 0; z-index: 44; pointer-events: none; font: 600 14px/1.25 system-ui, sans-serif; color: #f3e6cc; }
body.mob #mobc > * { position: fixed; pointer-events: auto; box-sizing: border-box; }
body.mob.clean .view { position: fixed; inset: 0; width: auto; height: auto; margin: 0; aspect-ratio: auto; }
body.mob > #world { inset: 0; width: 100vw; height: 100vh; height: 100dvh; margin: 0; }
body.mob .view .score, body.mob .view .badge, body.mob #pasek, body.mob #czat-in-x { display: none !important; }
body.mob, body.mob #mobc, body.mob .view { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
body.mob { overscroll-behavior: none; touch-action: manipulation; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
#mobc, #mobc * { touch-action: none; } #mobc #mob-szuf, #mobc #mob-szuf * { touch-action: pan-y; }
body.mob #title canvas { touch-action: none; }
#mob-bar { display: flex; align-items: center; gap: 10px; padding: 0 6px; background: rgba(11,8,6,0.94); border-bottom: 1px solid #5a3b1c; z-index: 3;
  white-space: nowrap; overflow: hidden; }
#mob-bar span { font-size: 15px; } #mob-pkt { color: #ffd896; } #mob-kart { color: #ffd84a; font-size: 14px; display: none; } #mob-kart.on { display: inline; }
#mob-kart i { display: inline-block; vertical-align: -1px; margin: 0 3px 0 0; width: 11px; height: 11px; border-radius: 50%; background: #ffd84a; }
#mob-kart i.k { width: 8px; height: 11px; border-radius: 2px; margin-left: 6px; background: #f3e6cc; } #mob-gw { flex: 1; text-align: center; color: #9fc0ff; letter-spacing: .08em; font-size: 16px; }
#mob-gw.hot { color: #ff7a5c; } #mob-zeg { color: #e8d8b8; font-variant-numeric: tabular-nums; }
#mob-list { min-width: 52px; height: 30px; padding: 0 8px; border-radius: 15px; border: 1px solid #c98a4a; background: #241a10; color: #ffd896; font: 700 14px system-ui; }
#mob-list.nowe { background: #ffb347; color: #1a110a; }
#mob-wiecej { z-index: 4; border-radius: 8px; border: 1px solid #c98a4a; background: #241a10; color: #ffd896; font: 700 20px/1 system-ui; display: flex; align-items: center;
  justify-content: center; }
#mob-szuf { z-index: 2; display: flex; flex-direction: column; gap: 4px; max-height: var(--mob-szh);
  overflow: hidden auto; overscroll-behavior: contain; transition: transform .22s ease-out, opacity .22s; }
#mob-szuf.pusty { visibility: hidden; } #mob-szuf.zamk { transform: translateY(calc(-100% - 50px)); opacity: 0; pointer-events: none; }
body.mob #mob-szuf #wujek b, body.mob #mob-szuf #wujek i, body.mob.mob-czat #czat i { font-size: 13px !important; }
body.mob #oko-dotyk { top: calc(var(--mob-barh, 40px) + 6px) !important; right: calc(env(safe-area-inset-right, 0px) + 8px) !important; }
body.mob #oko-dotyk:not(.on), body.mob.mob-oko #mob-szuf { display: none !important; }
body.mob-smscaly #mob-szuf #wujek { max-height: none !important; overflow: visible !important; }
#mob-szuf #wujek { position: static !important; max-width: none !important; min-width: 0 !important; transform: none !important; box-shadow: none !important; font-size: 15px !important; }
#mob-lista div { background: rgba(14,10,8,0.86); padding: 3px 8px; border-radius: 4px; font-size: 14px; overflow-wrap: anywhere; width: fit-content; max-width: 100%; }
#mob-lista div.kill { color: #ffb08a; } #mob-lista div.wanted { color: #9fc0ff; } #mob-lista div.pick { color: #c8f0a0; } #mob-lista div.odznaka { color: #ffd24a; }
#mob-lista div.czat { color: #ffcf8a; } #mob-lista div.status { color: #d9c7a8; } #mob-lista div.hit { color: #ffcf9a; } #mob-lista div.wujek { color: #bfe3f0; }
#mob-szuf #ankieta { position: static !important; transform: none !important; min-width: 0 !important; max-width: none !important; box-shadow: none !important;
  padding: 5px 8px !important; flex: none; } #mob-szuf #ankieta b { font-size: 13px !important; }
#mob-szuf #ankieta button { display: inline-block !important; width: auto !important; min-height: 44px; margin: 3px 6px 0 0 !important; font-size: 14px !important; }
#mob-szuf #wujek { flex: none; }
body.mob #opt-mg[style*="fixed"], body.mob #konsola-note { display: none !important; }
body.mob #mg-panel { z-index: 62 !important; top: calc(var(--mob-barh, 40px) + 6px) !important; left: 8px !important; right: 8px !important; width: auto !important;
  max-height: calc(100vh - var(--mob-barh, 40px) - 16px); overflow-y: auto; font-size: 14px !important; touch-action: pan-y; }
#mob-karty { display: none; z-index: 5; grid-template-columns: 1fr 1fr 1fr; gap: 6px; padding: 8px; background: rgba(14,10,8,0.96); border: 1px solid #ffd84a; border-radius: 8px; }
#mob-karty.on { display: grid; } #mob-karty b { grid-column: 1 / -1; color: #ffd84a; font-size: 14px; }
#mob-karty div { min-height: 48px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; border-radius: 6px;
  border: 1px solid #c98a4a; background: #f3e6cc; color: #1a1208; font: 700 13px/1.15 system-ui; padding: 3px 4px; }
#mob-karty div.kup { background: #241a10; color: #ffd896; } #mob-karty div.held { background: #ffb347; }
#mob-zone { background: transparent; }
#mob-ring { pointer-events: none !important; border-radius: 50%; border: 3px solid rgba(201,138,74,0.35); background: radial-gradient(circle, rgba(60,34,14,0.25) 0 35%,
  rgba(0,0,0,0) 35% 85%, rgba(255,179,71,0.12) 85%); opacity: .55; }
#mob-ring.held { opacity: 1; border-color: #c98a4a; } #mob-ring[data-grade=obrot] { border-color: #7cc6e8; } #mob-ring[data-grade=bieg] { border-color: #ffe1a8; }
#mob-ring .k { position: absolute; left: 32%; top: 32%; width: 36%; height: 36%; border-radius: 50%; background: #c98a4a; box-shadow: 0 0 0 3px #1a110a inset; }
#mob-ring.held .k { background: #ffb347; }
#mobc .b { display: flex; align-items: center; justify-content: center; text-align: center; border-radius: 50%; border: 2px solid #c98a4a;
  background: rgba(40,22,10,0.72); color: #ffd896; font: 800 13px/1.05 system-ui, sans-serif; letter-spacing: 0; white-space: nowrap; overflow: hidden; }
#mobc .b span { display: inline-block; transform-origin: 50% 50%; }
#mobc .b.held { background: #ffb347; color: #1a110a; border-color: #ffe1a8; } #mob-fire { border-color: #ff7a5c; background: rgba(70,18,10,0.75); font-size: 15px; }
#mob-wpn { display: flex; align-items: center; justify-content: center; border-radius: 12px; background: rgba(14,10,8,0.8); color: #ffe2b0; font-size: 13px;
  pointer-events: none !important; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
#mob-more { display: none; z-index: 5; grid-template-columns: 1fr 1fr 1fr; gap: 6px; padding: 8px; background: rgba(14,10,8,0.96); border: 1px solid #ffb347; border-radius: 8px; }
#mob-more.on { display: grid; } #mob-more div { min-height: 44px; display: flex; align-items: center; justify-content: center; text-align: center; border-radius: 6px;
  border: 1px solid #c98a4a; background: #241a10; color: #ffd896; font: 700 13px/1.1 system-ui; padding: 2px 4px; } #mob-more div.held { background: #ffb347; color: #1a110a; }
body.mob-tytul #mobc, body.prestart #mobc, body.mob-net:not(.gotowe) #mobc, body.mob-mapa #mobc, body.szuflada #mobc { display: none !important; }
body.mob:not(.clean):not(.mob-net) #mobc, body.mob-czat #mobc .c, body.mob-more #mob-szuf, body.mob-more #mob-karty { display: none !important; }
body.mob.mob-czat #czat { position: fixed !important; inset: 0 !important; max-width: none !important; z-index: 60; background: rgba(14,10,8,0.96);
  padding: calc(env(safe-area-inset-top, 0px) + 56px) 12px 12px; font-size: 16px !important; display: flex; flex-direction: column-reverse; justify-content: flex-end;
  pointer-events: auto !important; overflow-y: auto; }
body.mob.mob-czat #czat-in { width: 100% !important; font-size: 16px !important; padding: 10px !important; }
body.mob:not(.mob-czat) #czat { display: none !important; }
#mob-czatb { display: none; position: fixed; z-index: 61; top: calc(env(safe-area-inset-top, 0px) + 8px); right: 10px; gap: 8px; }
body.mob.mob-czat #mob-czatb { display: flex; } #mob-czatb div { padding: 10px 14px; border-radius: 6px; border: 1px solid #ffb347; background: #241a10; color: #ffd896; font: 700 15px system-ui; }
#mob-czatb div.go { background: #ffb347; color: #1a110a; }
@media (orientation: landscape) { #mobc .b { opacity: .9; } }
body.mob.mob-karta #mobc, body.mob.mob-karta > #wujek { opacity: .2; transition: opacity .3s; }`;   // (zmenu, mobCard: the start card under the controls and the
// uncle's window — its keys were hidden behind the buttons and his greeting; both back when the card goes, by a tap or after 30 s)
const mobuiPx = (b) => (b ? { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` } : { display: 'none' });
function mobuiSafe() {   // the safe-area insets in CSS px (an element padded by env(); 0 where the browser has none)
  const p = MOBUI.el.safe; if (!p || typeof getComputedStyle !== 'function') return { t: 0, r: 0, b: 0, l: 0 }; const q = getComputedStyle(p), n = (v) => parseFloat(v) || 0;
  return { t: n(q.paddingTop), r: n(q.paddingRight), b: n(q.paddingBottom), l: n(q.paddingLeft) }; }
const mobuiMiniOn = () => typeof miniMode !== 'function' || miniMode() !== 'off';
function mobuiPlace() {   // the layout for this screen onto the elements (a resize, the orientation, the corner map on or off)
  if (!MOBUI.built) return; const E = MOBUI.el, L = (MOBUI.lay = mobLayout({ w: innerWidth, h: innerHeight, safe: mobuiSafe(), mini: mobuiMiniOn() }));
  Object.assign(E.bar.style, mobuiPx(L.bar), { paddingTop: `${L.safe.t}px`, paddingLeft: `${L.safe.l + 6}px`, paddingRight: `${L.bar.w - L.more.x + 6}px` });
  Object.assign(E.more.style, mobuiPx(L.more)); Object.assign(E.zone.style, mobuiPx(L.touch)); document.body.style.setProperty('--mob-barh', `${L.bar.h}px`);
  Object.assign(E.szuf.style, { left: `${L.drawer.x}px`, top: `${L.drawer.y}px`, width: `${L.drawer.w}px` }); E.szuf.style.setProperty('--mob-szh', `${L.drawer.h}px`);
  for (const k of Object.keys(L.btn)) if (E[k]) Object.assign(E[k].style, mobuiPx(L.btn[k]));
  const pw = Math.min(330, innerWidth - 16), pp = { left: `${innerWidth - pw - 8 - (L.bar.w - L.more.x - L.more.w)}px`, top: `${L.bar.h + 4}px`, width: `${pw}px` };
  Object.assign(E.panel.style, pp); Object.assign(E.karty.style, pp); for (const [id] of MOBBTN) mobuiFit(E[id]); MOBUI.fit = '';
  if (typeof MOB === 'object') { MOB.ui = { ring: E.ring, knob: E.knob, R: L.R, rest: L.rest }; MOB.lay = L; MOB.stick.r = L.R; if (typeof mobRing === 'function') mobRing(MOB.stick.on); }
  if (typeof MAPA === 'object' && MAPA) MAPA.pick = Math.round(MOBUI.pick * mobuiK()); }
// v275f (D1924; the newcomer's probe on a phone in landscape, 844×390: with the uncle's drawer open the tutorial's line went UNDER it — the centre
// column's place — which at 390 px of height is the middle of the picture: it lay on the player's own car): in landscape the line stands BESIDE
// the drawer, between it and the clock's column, at the centre column's own height, when MOBL.celW of the width is free there; upright as before
function mobCel(Wd, L, dr, land) {   // pure: the layout before the drawer's shift, the drawer's box (canvas px) → the tutorial line's slot { x, w, y } or null
  if (!land || !L || !dr || !(dr.h > 0)) return null; const x = dr.x + dr.w + UKLAD.gap, w = L.prawa - UKLAD.gap - x;
  return w >= Wd * MOBL.celW ? { x, w, y: L.srodek.y } : null; }
// v280f (D2351; the newcomer's audit 31.12 P1-1): upright the tutorial's line had the centre column — 44 % of a 390 px screen, its words ~7 px; now
// its slot is the width right of the corner map (top left), under the open drawer (else at the centre column's height), the font floored in CSS px
// (view_padhint.js CELPX) and wrapped. MOBCELP.on false: as v280
const MOBCELP = { on: true };
function mobCelPion(Wd, L, dr, mini, k = 1) {   // pure: upright — the layout, the open drawer's box (null: shut), the corner map's (canvas px) → the line's slot { x, w, y }
  const m = Math.round(MOBL.gap * k), x = Math.max(m, mini && mini.x < Wd / 2 ? mini.x + mini.w + m : m, dr ? dr.x : 0);
  return { x, w: Math.max(Math.round(Wd * MOBL.celW), Wd - m - x), y: dr ? dr.y + dr.h + UKLAD.gap : L.srodek.y }; }
function mobuiK() { const cv = typeof document === 'object' ? document.getElementById('world') : null; if (!cv || !cv.getBoundingClientRect) return 1;
  const r = cv.getBoundingClientRect(); return r.width > 0 ? cv.width / r.width : 1; }   // canvas px per CSS px
function mobuiCv(b) {   // a CSS box → the canvas's pixels
  const cv = document.getElementById('world'), r = cv && cv.getBoundingClientRect ? cv.getBoundingClientRect() : { left: 0, top: 0 }, k = mobuiK();
  return { x: Math.round((b.x - r.left) * k), y: Math.round((b.y - r.top) * k), w: Math.round(b.w * k), h: Math.round(b.h * k) }; }
const MOBBTN = [['fire', 'STRZAŁ', 'btn', 'KeyF'], ['door', 'WSIADAJ', 'tap', 'KeyE', 'WYJDŹ'], ['jump', 'SKOK', 'btn', 'Space', 'RĘCZNY'],
  ['nitro', 'SPRINT', 'btn', 'ShiftLeft', 'NITRO'], ['prev', '◀', 'tap', 'KeyZ'], ['next', '▶', 'tap', 'KeyX']];   // [id, word, kind (btn: held, tap: a press), key,
// the word in a car (mobuiBar; the key card's mobRows names the button by both)]
const MOBMORE = [['KeyK', 'ZLECENIE', 'K'], ['KeyG', 'KRONIKA', 'G'], ['KeyT', 'CZAT', 'T'], ['Tab', 'KARTY', 'Tab'], ['KeyP', 'PAUZA', 'P'], ['KeyM', 'MAPA', 'M'],
  ['Escape', 'MENU', 'Esc'], ['KeyH', 'KLAKSON', 'H'], ['latwe', 'ŁATWE', ''], ['oko', 'OKO', 'F2'], ['zg', 'ZGŁOŚ', ''], ['mg', 'MISTRZ GRY', '']];   // [key, word,
// the keyboard's key] — MISTRZ GRY: view_mgmodel.js's own button clicked (its panel over the touch layer; the review: under the buttons' corner)
// (OKO, ZGŁOŚ: view_oko_dotyk.js's own buttons clicked — on a phone they sat over ☰; shown under the bar only while the free camera is on;
// the console's note „~ konsola: 2 ostrzeżenia” (view_konsola.js) not shown — a phone has no ~ key, and it lay in the stick's zone)
function mobuiMoreList() {   // „więcej”'s items on this page: OKO, ZGŁOŚ with view_oko_dotyk.js, MISTRZ GRY with view_mgmodel.js's button (the build, the key card)
  const oko = typeof okoDotykTick === 'function', mg = typeof document === 'object' && !!document && typeof document.getElementById === 'function' && !!document.getElementById('opt-mg');
  return MOBMORE.filter(([k]) => (oko || (k !== 'oko' && k !== 'zg')) && (mg || k !== 'mg')); }
function mobuiBuild() {   // the elements, their style, the phone's viewport (no pinch, no double-tap zoom over the game)
  if (MOBUI.built || typeof document !== 'object' || !document.body || typeof document.createElement !== 'function') return; MOBUI.built = true;
  const css = document.createElement('style'); css.id = 'mob-css'; css.textContent = MOBUICSS; document.head.appendChild(css);
  let vm = document.querySelector('meta[name="viewport"]'); if (!vm) { vm = document.createElement('meta'); vm.name = 'viewport'; document.head.appendChild(vm); }
  vm.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  MOBUI.net = !document.querySelector('.view'); document.body.classList.toggle('mob-net', MOBUI.net);
  const root = document.createElement('div'); root.id = 'mobc'; root.setAttribute('aria-label', 'Sterowanie dotykowe');
  const btn = MOBBTN.map(([id, t, kind, k]) => `<div class="b c" id="mob-${id}" data-mob="${kind}" data-k="${k}"><span>${t}</span></div>`).join('');
  const more = mobuiMoreList().map(([k, t]) => (k === 'latwe'   // (v274j, D1834: the word alone — a phone has no K, G, Tab, Esc, F2 to show under it)
    ? `<div data-mob="latwe" id="mob-m-latwe">${t}</div>` : k === 'mg' ? `<div data-mob="el" data-sel="#opt-mg" id="mob-m-mg">${t}</div>`
    : k === 'oko' || k === 'zg' ? `<div data-mob="el" data-sel="#oko-dotyk b[data-k=${k}]" id="mob-m-${k}">${t}</div>`
    : `<div data-mob="${k === 'KeyH' ? 'tap' : 'now'}" data-k="${k}"${k === 'KeyH' ? ' data-ms="450"' : ''} id="mob-m-${k}">${k === 'KeyP' && MOBUI.net ? 'POKÓJ' : t}</div>`)).join('');
  root.innerHTML = `<div id="mob-bar"><span id="mob-pkt">0 pkt</span><span id="mob-kart" data-mob="tap1" data-k="Tab"></span>`
    + `<span id="mob-gw"></span><button type="button" id="mob-list">✉</button><span id="mob-zeg"></span></div>`
    + `<div id="mob-wiecej" data-mob="more" aria-label="więcej">☰</div><div id="mob-szuf"><div id="mob-lista"></div></div>`
    + `<div id="mob-zone" class="c" data-mob="zone"></div><div id="mob-ring" class="c"><div class="k"></div></div>${btn}<div id="mob-wpn" class="c">pięści</div>`
    + `<div id="mob-more">${more}</div><div id="mob-karty"></div><div id="mob-safe" style="position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) `
    + `env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)"></div>`;
  document.body.appendChild(root); const q = (id) => root.querySelector('#' + id);
  const cz = document.createElement('div'); cz.id = 'mob-czatb'; cz.innerHTML = '<div class="go" id="mob-czat-go">WYŚLIJ</div><div id="mob-czat-x">✕</div>'; document.body.appendChild(cz);
  Object.assign(MOBUI.el, { root, bar: q('mob-bar'), pkt: q('mob-pkt'), kart: q('mob-kart'), gw: q('mob-gw'), list: q('mob-list'), zeg: q('mob-zeg'), more: q('mob-wiecej'), szuf: q('mob-szuf'),
    lista: q('mob-lista'), zone: q('mob-zone'), ring: q('mob-ring'), knob: q('mob-ring').querySelector('.k'), wpn: q('mob-wpn'), panel: q('mob-more'), safe: q('mob-safe'),
    karty: q('mob-karty') });
  for (const [id] of MOBBTN) MOBUI.el[id] = q('mob-' + id);
  if (typeof mobWire === 'function') mobWire(root);
  mobuiSwipe(MOBUI.el.bar); mobuiSwipe(MOBUI.el.szuf); mobuiCzatButtons(cz);
  addEventListener('resize', mobuiPlace); addEventListener('orientationchange', () => setTimeout(mobuiPlace, 250));
  const cv = document.getElementById('world');   // the canvas's box changes with the orientation and the toolbar: its pixels again (ui.js / render.js fit)
  if (cv && typeof ResizeObserver === 'function') new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = typeof resDpr === 'function' ? resDpr() : Math.min(devicePixelRatio || 1, 2);
    if ((Math.abs(r.height * d - cv.height) > 1 || Math.abs(r.width * d - cv.width) > 1) && typeof fit === 'function') fit(); mobuiPlace(); }).observe(cv);
  MOBUI.czatT = performance.now(); mobuiPlace(); MOBUI.tick = setInterval(mobuiTick, 250); }
function mobuiSwipe(el) {   // a swipe up on the bar or the drawer hides the messages under the bar, a swipe down shows them; a tap on ✉ either
  let y0 = null, x0 = 0, onList = false, onBtn = false;
  let sc = null;   // v274j (D1831): the drawer scrolls when its words are taller than it — a swipe inside it scrolls; up hides it only from its bottom
  el.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; if (!t) return; y0 = t.clientY; x0 = t.clientX; const c = (q) => !!(t.target && t.target.closest && t.target.closest(q));
    onList = c('#mob-list'); onBtn = !onList && c('button'); const d = c('#mob-szuf') ? MOBUI.el.szuf : null;
    sc = d && d.scrollHeight > d.clientHeight + 1 ? { top: d.scrollTop <= 1, end: d.scrollTop + d.clientHeight >= d.scrollHeight - 2 } : null; }, { passive: true });
  el.addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (!t || y0 == null) return; const dy = t.clientY - y0, dx = t.clientX - x0; y0 = null;
    if (sc && Math.abs(dy) > 12 && !(dy < 0 ? sc.end : false)) return;   // (a scroll in the drawer, not a swipe)
    if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) mobuiEv(dy < 0 ? 'up' : 'down'); else if (onList && Math.abs(dy) < 12) mobuiEv('tap');
    else if (onBtn) return;   // (a tap on the poll's vote: its click — the review: the drawer took it)
    e.preventDefault(); }, { passive: false });
  el.addEventListener('click', (e) => { if (e.target && e.target.closest && e.target.closest('#mob-list') && !('ontouchstart' in window)) mobuiEv('tap'); }); }   // (a mouse)
function mobuiEv(ev) { const now = performance.now(); MOBUI.S = mobSzuf(MOBUI.S, ev, now, mobuiChase()); mobuiDraw(now); }
const mobuiMe = () => (typeof VP === 'function' && typeof W === 'object' && W && W.players ? VP() : null);
const mobuiChase = () => { const P = mobuiMe(); return !!(P && P.wanted > 0); };
function mobuiSay(text, kind) { if (!text) return; const now = performance.now(); if (mobItem(MOBUI.items, mobWords(text), kind || 'door', now)) mobuiEv('msg'); }   // a line in
function mobuiMore(open, key) {   // ☰: the „więcej” drawer open / shut (open undefined: toggled); key: the press that shut it (T: the chat over the screen)
  MOBUI.more = open == null ? !MOBUI.more : !!open; if (!MOBUI.built) return; MOBUI.el.panel.classList.toggle('on', MOBUI.more); document.body.classList.toggle('mob-more', MOBUI.more);
  if (key === 'KeyT') document.body.classList.add('mob-czat');
  const L = MOBUI.el.panel.querySelector('#mob-m-latwe'); if (L && typeof latweOn === 'function') L.textContent = `ŁATWE: ${latweOn() ? 'TAK' : 'NIE'}`; }
function mobuiCzatButtons(cz) {   // the chat over the screen: WYŚLIJ (the phone's Enter may not be a key the page sees), ✕
  cz.addEventListener('touchstart', (e) => { const id = e.target && e.target.id; if (id !== 'mob-czat-go' && id !== 'mob-czat-x') return; e.preventDefault();   // (the input keeps the focus)
    const I = typeof CZATV === 'object' && CZATV ? CZATV.inp : null, v = I ? I.value : ''; if (I) I.value = '';
    if (typeof czatClose === 'function') czatClose(); if (id === 'mob-czat-go' && v.trim() && typeof czatSend === 'function') czatSend(v); document.body.classList.remove('mob-czat'); },
  { passive: false }); }
// ---- every 250 ms: the bar, the messages, the page's state
function mobuiTick() {
  if (!MOBUI.on || !MOBUI.built) return; const now = performance.now(), B = document.body;
  B.classList.toggle('mob-tytul', typeof TITLE === 'object' && !!TITLE && !!TITLE.shown);
  B.classList.toggle('mob-mapa', typeof mapaIsOpen === 'function' && !!mapaIsOpen()); B.classList.toggle('mob-oko', typeof OKOV === 'object' && !!OKOV && !!OKOV.on);
  if (!(typeof CZATV === 'object' && CZATV && CZATV.open)) B.classList.remove('mob-czat'); mobCard();
  try { mobuiBar(); mobuiKarty(now); } catch (e) { /* (a guest's world before its first state) */ } mobuiFeeds(now); MOBUI.S = mobSzuf(MOBUI.S, 'tick', now, mobuiChase());
  mobuiDraw(now); }
function mobuiKarty(now) {   // the cards on a phone (the review: Tab opened the fan, but 5–9, 0 and J are keys; its text ~7 px): while the fan is open a panel —
  // a tap on a card plays it (its key 5–9), KUP KARTĘ (0), DZIELNICA (J), ✕ (Tab); the canvas's fan is not drawn (mobuiWrap), J's hint goes to the drawer
  const E = MOBUI.el, K = typeof KARTYV === 'object' && KARTYV, w = typeof kvW === 'function' ? kvW() : null, me = w && typeof kvMe === 'function' ? kvMe() : null;
  const ek = K && w && w.eko && typeof KARTY === 'object' && KARTY.on && me ? w.eko : null;
  if (K && K.hint && K.hint !== MOBUI.kHint) { MOBUI.kHint = K.hint; mobuiSay(K.hint.s, 'status'); }
  const show = !!ek && (K.fan || now < K.open) && !(typeof OKOV === 'object' && OKOV && OKOV.on); E.karty.classList.toggle('on', show); if (!show) return;
  const h = ek.h[me.id] || [], n = ek.t[me.id] | 0, c = typeof kCena === 'function' && typeof kDzOf === 'function' ? kCena(w, kDzOf(w, me)) : 0;
  const key = [h.join(), n, c, K.fan].join('|'); if (key === MOBUI.karty) return; MOBUI.karty = key;
  const it = (k, cls, html) => `<div data-mob="tap1" data-k="${k}"${cls ? ` class="${cls}"` : ''}>${html}</div>`, esc = (t) => String(t).replace(/[&<>"]/g, (q) => `&#${q.charCodeAt(0)};`);
  const cards = h.slice(0, 5).map((k, i) => { const D = (KARTY.talia || {})[k] || { n: String(k), z: 0 };
    return it(`Digit${i + 5}`, '', `${esc(D.n)}<br>${esc(D.z)} żet.${D.r ? ' · ' + esc(D.r) : ''}`); }).join('');
  E.karty.innerHTML = `<b>KARTY · żetony ${n}/9</b>${cards}${it('Digit0', 'kup', 'KUP KARTĘ')}${it('KeyJ', 'kup', c ? `DZIELNICA<br>${c} żet.` : 'DZIELNICA')}`
    + (K.fan ? it('Tab', 'kup', '✕') : ''); }   // (✕ is Tab: only for the fan he opened — the one a new card opened shuts by itself)
function mobuiBar() {   // the score, the stars, the clock; the buttons' words for the car or the walk; the weapon in hand
  const E = MOBUI.el, P = mobuiMe(); if (!P) return; const pts = `${P.score | 0} pkt`; if (E.pkt.textContent !== pts) E.pkt.textContent = pts;
  const max = typeof polOf === 'function' ? polOf(W).max : 5, n = Math.min(max, P.wanted | 0), gw = max > 0 ? '★'.repeat(n) + '☆'.repeat(max - n) : 'bez policji';
  if (E.gw.textContent !== gw) E.gw.textContent = gw; E.gw.classList.toggle('hot', n >= 4);
  let z = ''; try { if (typeof dayMode === 'function' && dayMode() === 'cycle' && typeof dayHour === 'function') { const h = ((dayHour(W) % 24) + 24) % 24;
    z = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; } } catch (e) { z = ''; }
  if (E.zeg.textContent !== z) E.zeg.textContent = z;
  const ek = typeof KARTY === 'object' && KARTY && KARTY.on && W.eko, kn = ek ? `${ek.t[P.id] | 0}/9 ${(ek.h[P.id] || []).length}` : '';   // the cards' counter (Z320; the canvas's is cut out)
  if (E.kart.dataset.v !== kn) { E.kart.dataset.v = kn; const [a, b] = kn.split(' '); E.kart.innerHTML = kn ? `<i></i>${a}<i class="k"></i>${b}` : ''; E.kart.classList.toggle('on', !!kn); }
  const foot = !!P.foot, set = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const lab = (el, t) => { const sp = el && el.firstElementChild; if (!sp) return; if (sp.textContent !== t) { sp.textContent = t; sp.dataset.w = ''; }   // (fitted again
    if (sp.dataset.w !== String(el.clientWidth)) { mobuiFit(el); sp.dataset.w = String(el.clientWidth); } };   // when its circle gets its size: the network page
  // builds the layer hidden till the game starts — the fifth run's „WSIADAJ” 64 px in a 66 px circle)
  for (const [id, t, , , car] of MOBBTN) if (car) lab(E[id], foot ? t : car);   // (WSIADAJ / WYJDŹ, SKOK / RĘCZNY, SPRINT / NITRO)
  let w = 'pięści'; try { const g0 = foot ? P.weapon : typeof carGun === 'function' ? carGun(P) : null;
    if (g0 && typeof WEAPON === 'object' && WEAPON[g0]) w = WEAPON[g0].name + (typeof counter === 'function' ? ` ${counter(P, g0)}` : ''); else if (!foot) w = 'w aucie'; } catch (e) { w = '—'; }
  set(E.wpn, w); }
function mobuiFit(el) {   // a button's word inside its circle: as it is, else squeezed sideways (never below 13 px — the review: „WYSIADAJ” ran past the edge)
  const sp = el && el.firstElementChild; if (!sp || !sp.getBoundingClientRect || !el.clientWidth) return; sp.style.transform = '';
  const room = el.clientWidth * 0.84, w = sp.getBoundingClientRect().width; if (w > room) sp.style.transform = `scaleX(${(room / w).toFixed(3)})`; }
function mobuiVis() { const E = MOBUI.el, B = document.body;   // the drawer on the screen now (open, not under „więcej” or Oko, the layer shown)
  return !!E.szuf && MOBUI.S.open && !B.classList.contains('mob-more') && !B.classList.contains('mob-oko') && E.szuf.getClientRects().length > 0; }
function mobuiWordsIn(el) {   // the keyboard's words in another module's element (the uncle's window) → the phone's, its text nodes only
  if (!el || typeof document.createTreeWalker !== 'function') return; const tw = document.createTreeWalker(el, 4);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const t = mobWords(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; } }
function mobuiFeeds(now) {   // the messages the other modules made since the last look: the uncle's window, the poll, the chat, the network page's status
  const C = typeof CZATV === 'object' && CZATV ? CZATV : null, E = MOBUI.el, PV = typeof POLLV === 'object' && POLLV ? POLLV.el : null;
  if (C && C.bub) { if (C.bub.parentNode !== E.szuf) E.szuf.insertBefore(C.bub, E.lista);   // (his window into the drawer)
    if (!C.bub.hidden && C.bubAt !== MOBUI.bubAt) { MOBUI.bubAt = C.bubAt; mobuiWordsIn(C.bub);
      if (!mobuiVis()) { mobItem(MOBUI.items, 'Wujek: ' + mobWords(C.bub.textContent || ''), 'wujek', now); MOBUI.items.at(-1).bub = C.bubAt; }   // (the drawer shut:
      mobuiEv('msg'); } }   // his line kept as a line — his window goes by its own clock)
  if (PV) { if (PV.parentNode !== E.szuf) E.szuf.insertBefore(PV, E.lista);   // the game master's poll into the drawer (the review: under the bar, under the drawer)
    const k = PV.hidden ? '' : PV.textContent.slice(0, 40); if (k && k !== MOBUI.poll) mobuiEv('down'); MOBUI.poll = k; }   // (a vote asked: the drawer shown)
  if (C && Array.isArray(C.mine)) for (const x of C.mine) { if (!(x.t > MOBUI.czatT)) continue; MOBUI.czatT = x.t;
    if ((typeof czatListed === 'function' && !czatListed(x)) || /^\//.test(x.text || '')) continue;   // (a card's „/karta 1”, „/kup”: commands, not talk —
    mobuiSay(`${x.name ? x.name + ': ' : ''}${x.text}`, 'czat'); }   // the sixth run's drawer showed them as lines)
  const say = document.getElementById('pasek-say'), ready = !MOBUI.net || document.body.classList.contains('gotowe');   // (the room's setup lines stay out: the review
  if (say && !ready) MOBUI.say = say.textContent;   // found „Przygotowuję zaproszenie…”, „Ctrl+V” in the game's drawer)
  else if (say && say.classList.contains('swiezy') && say.textContent && say.textContent !== MOBUI.say) { MOBUI.say = say.textContent; mobuiSay(say.textContent, 'status'); } }
function mobuiDraw(now) {   // the drawer as its state and its lines say; ✉ with the unread count
  if (!MOBUI.built) return; const E = MOBUI.el, S = MOBUI.S, vis = mobuiVis(), C = typeof CZATV === 'object' && CZATV ? CZATV : null;
  const bub = !!(C && C.bub && !C.bub.hidden), PV = typeof POLLV === 'object' && POLLV && POLLV.el && !POLLV.el.hidden ? POLLV.el : null;
  if (vis && bub) MOBUI.items = MOBUI.items.filter((m) => m.bub !== C.bubAt);   // (his line kept while shut: his window shows it itself)
  MOBUI.items = mobLife(MOBUI.items, now, false); const L = MOBUI.lay, h0 = L ? L.drawer.h : 0;
  const key = MOBUI.items.map((m) => m.t + ':' + m.n).join(',') + `|${bub ? C.bub.offsetHeight : 0}|${PV ? PV.offsetHeight : 0}|${h0}`;
  if (vis && MOBUI.fit !== key) { E.szuf.style.setProperty('--mob-szh', `${h0}px`);   // every change of the lines, the uncle's window, the poll or the drawer's size:
    E.lista.replaceChildren(...MOBUI.items.map((m) => { const d = document.createElement('div'); d.className = m.kind; d.textContent = m.n > 1 ? `${m.text} ×${m.n}` : m.text;
      d.mob = m; return d; }));   // (built afresh, then the oldest lines go while it is too tall — the newest stays whole; the review: the uncle's window grew over
    const K = E.lista.children, over = () => E.szuf.scrollHeight > E.szuf.clientHeight + 1;   // a status line and cut it in half, the trimming ran only on new lines)
    while (K.length && over()) { MOBUI.items = MOBUI.items.filter((m) => m !== K[0].mob); K[0].remove(); }
    if (over()) E.szuf.style.setProperty('--mob-szh', `${Math.min(E.szuf.scrollHeight, Math.round(innerHeight * 0.55))}px`);   // (his window or the poll alone taller:
    MOBUI.fit = MOBUI.items.map((m) => m.t + ':' + m.n).join(',') + `|${bub ? C.bub.offsetHeight : 0}|${PV ? PV.offsetHeight : 0}|${h0}`; }   // the drawer grows)
  if (vis) MOBUI.items = mobLife(MOBUI.items, now, true);   // (what is shown now starts its life)
  const empty = !MOBUI.items.length && !bub && !PV;
  E.szuf.classList.toggle('zamk', !S.open); E.szuf.classList.toggle('pusty', empty);
  const t = S.open ? '✉ ▴' : S.unread ? `✉ ${S.unread}` : '✉ ▾'; if (E.list.textContent !== t) E.list.textContent = t; E.list.classList.toggle('nowe', !S.open && S.unread > 0); }
// ---- what the other modules draw, on a phone
function mobuiWrap() {   // once, at load: the strip and the badge's card into the drawer, the corner map's place, the boxes the layouts keep off
  const has = (n) => typeof globalThis[n] === 'function', on = () => MOBUI.on && MOBUI.built;
  if (has('hud_2100_msgs') && has('msgFeed') && has('msgState')) { const f0 = hud_2100_msgs;   // the strip: its lines into the drawer, the swimmer's pinned line stays
    hud_2100_msgs = function (c) { if (!on() || typeof W !== 'object' || !W || !W.events) return f0(c);
      const mute = !!((typeof TITLE === 'object' && TITLE && TITLE.shown) || (typeof window !== 'undefined' && window.ATTRACT)); if (mute) return f0(c);
      const S = msgFeed(W, VP(), performance.now(), false); for (const m of S.list) mobuiSay(m.n > 1 ? `${m.text} ×${m.n}` : m.text, m.kind); S.list = []; return f0(c); }; }
  if (has('hud_2391_kronKarta') && has('kronFrame')) { const f0 = hud_2391_kronKarta;   // a badge: a line in the drawer, not the card (the observer still looks)
    hud_2391_kronKarta = function (c) { if (!on()) return f0(c); if (!kronFrame()) return;
      for (const q of KRONV.toast.splice(0)) mobuiSay(`ODZNAKA: ${q.napis}${q.opis ? ' — ' + q.opis : ''}`, 'odznaka'); }; }
  if (has('miniView')) { const f0 = miniView;   // the corner map top left under the bar (the layout's box), the whole map as it was
    miniView = function (Wd, Hd, mode, ax, ay, lift) { const L = MOBUI.lay; if (!on() || mode !== 'corner' || !L || !L.mini) return f0(Wd, Hd, mode, ax, ay, lift);
      const b = mobuiCv(L.mini), s = b.w;
      if (typeof MAPCAP !== 'object' || !MAPCAP || !MAPCAP.city) { const k = s / Math.max(WW, WH); return { x0: b.x, y0: b.y, w: WW * k, h: WH * k, k, wx0: 0, wy1: WH }; }
      const k = s / MINI.win, sx = Math.round((ax - MINI.win / 2) * k), sy = Math.round((WH - ay - MINI.win / 2) * k);
      return { x0: b.x, y0: b.y, w: s, h: s, k, wx0: sx / k, wy1: WH - sy / k }; }; }
  if (has('hudMini')) { const f0 = hudMini;   // what the layouts kept off as „the corner map”: on a phone the buttons' corner (the map is top left now)
    hudMini = function (c) { const L = MOBUI.lay; if (!on() || !L || document.body.classList.contains('mob-mapa')) return f0(c); return mobuiCv(L.cluster); }; }
  if (has('hudAvoid')) { const f0 = hudAvoid;   // the edge arrows keep off the real corner map too
    hudAvoid = function (c) { const out = f0(c), L = MOBUI.lay; if (on() && L && L.mini && mobuiMiniOn()) out.push(mobuiCv(L.mini)); return out; }; }
  if (has('clockTop')) { const f0 = clockTop;   // the speedometer under the bar
    clockTop = function (Wd) { const L = MOBUI.lay; return on() && L ? Math.round(L.bar.h * mobuiK()) + 6 : f0(Wd); }; }
  if (has('dayCorner')) { const f0 = dayCorner;   // the speedometer and NITRO under the corner map when the drawer lies on their place (portrait — the review:
    dayCorner = function (c, clk) { const L0 = f0(c, clk), M = MOBUI.lay; if (!on() || !MOBUI.spd || !M || !M.mini) return L0;   // the drawer covered „NITRO · Shift”);
      const k = mobuiK(), nb = (rs) => rs + 6 + 2 * Math.max(8, Math.round(rs * 0.2)) + 3, x0 = M.mini.x * k, y0 = (M.mini.y + M.mini.h + MOBL.gap) * k;   // (only for
      const sp = { x: (L0.x - L0.rs) / k, y: (L0.sy - L0.rs) / k, w: (2 * L0.rs) / k, h: (L0.rs + nb(L0.rs)) / k };   // their own layers: the right column stays)
      if (!mobOver(sp, M.drawer)) return L0; let rs = Math.min(L0.rs, Math.floor((M.mini.w * k) / 2)); const y1 = (M.zone.y - MOBL.gap) * k;
      while (rs > 16 && y0 + rs + nb(rs) > y1) rs--; if (y0 + rs + nb(rs) > y1) return L0;
      return { ...L0, x: Math.round(x0 + (M.mini.w * k) / 2), sy: Math.round(y0 + rs), rs, cy: Math.round(y0 + rs), rc: 0, top: Math.round(y0) }; };
    for (const n of ['hud_2200_dayhud', 'hud_2210_nitro']) if (has(n)) { const f1 = globalThis[n];
      globalThis[n] = function (c) { MOBUI.spd = true; try { return f1(c); } finally { MOBUI.spd = false; } }; } }
  const cut = (f0, box, keep = []) => function (c) { const b = on() && typeof g === 'object' && g && g.clip ? [].concat(box(c)) : null; if (!b) return f0(c);   // parts of a
    const was = keep.map((n) => globalThis[n]), q = []; keep.forEach((n, i) => { globalThis[n] = (...a) => { q.push([i, a]); }; });   // layer not drawn (boxes apart
    g.save(); g.beginPath(); g.rect(0, 0, c.Wd, c.Hd); for (const r of b) g.rect(r.x, r.y, r.w, r.h); g.clip('evenodd');   // from each other); keep: the functions it
    try { return f0(c); } finally { g.restore(); keep.forEach((n, i) => { globalThis[n] = was[i]; }); for (const [i, a] of q) was[i](...a); } };   // calls drawn after, uncut
  const words = (f0) => function (c) { if (!on() || typeof g !== 'object' || !g || !g.fillText) return f0(c);   // a layer's canvas text in the phone's words (mobWords)
    const own = ['fillText', 'strokeText'].map((k) => [k, Object.getOwnPropertyDescriptor(g, k)]);
    for (const [k] of own) { const f = g[k]; g[k] = function (t, ...a) { return f.call(this, mobWords(t), ...a); }; }
    try { return f0(c); } finally { for (const [k, d] of own) { if (d) Object.defineProperty(g, k, d); else delete g[k]; } } };
  for (const n of ['hud_2392_kronika', 'hud_2210_nitro', 'hud_2450_minimapOver']) if (has(n)) globalThis[n] = words(globalThis[n]);
  if (has('hud_0800_world')) { const f0 = hud_0800_world, T = { k: null, v: '' };   // v275p (D2000): the tip line (view_hud.js; rail.js „wysiądź klawiszem E”,
    hud_0800_world = function (c) { const P = on() && typeof VP === 'function' ? VP() : null, m = P && P.tipMsg; if (!m) return f0(c);   // „wciśnij E”) in the phone's
      if (T.k !== m.text) { T.k = m.text; T.v = mobWords(m.text); } P.tipMsg = { ...m, text: T.v }; try { return f0(c); } finally { P.tipMsg = m; } }; }   // words — a copy
  // for the frame's draw only, put back at once (the world's own line untouched: rail.js compares it)   // (the chronicle's, NITRO's, the map's)
  if (has('hud_1400_player')) hud_1400_player = cut(hud_1400_player, (c) => [{ x: 0, y: c.Hd - 16 - c.Wd / 30, w: c.Wd, h: c.Wd / 30 + 16 },   // the weapon's
    { x: c.Wd * 0.3, y: 0, w: c.Wd * 0.4, h: (c.Wd / 95) * 6.4 }], ['drawPunch']);   // box bottom left (view_hud.js; the pill over the buttons says it) — under the stick;
  // the wanted heads and „POLICJA ŁAGODNA” under them, top centre (the bar's stars say it; the label peeked out under the bar in landscape); the punches
  // (view_crane.js drawPunch) drawn after it, uncut — a fist in those strips no longer vanished (the review's nit); the strip the whole width — in a car
  // the weapon's long name („… (z auta tylko pistolet, karabin)”) ran on under the buttons (the fifth run's picture)
  if (has('hud_2380_karty')) { const f1 = cut(hud_2380_karty, (c) => { const cw = Math.round(Math.max(44, Math.min(c.Wd / 16, 90)));   // the cards' counter
    return { x: 0, y: c.Hd - cw * 1.05, w: c.Wd / 2 - cw * 2.7 + 4, h: cw * 1.05 }; });   // (view_karty.js: right-aligned at the centre − 2.7 cw; the bar says it)
    hud_2380_karty = function (c) { const K = typeof KARTYV === 'object' && KARTYV; if (!on() || !K) return f1(c);   // the fan and J's hint: the panel and the drawer
      const was = [K.fan, K.open, K.hint]; K.fan = false; K.open = 0; K.hint = null;   // (mobuiKarty) — not the canvas's 7 px cards
      try { return f1(c); } finally { K.fan = was[0]; if (K.open === 0) K.open = was[1]; if (K.hint === null) K.hint = was[2]; } }; }
  if (has('ukladGora')) { const f0 = ukladGora;   // the score table: over the buttons if it fits, else left of them at the bottom; the mode's box under the drawer
    ukladGora = function (o) { const L = f0(o), M = MOBUI.lay; if (!on() || !M || !o.mini) return L; const T = L.tabela.orig || L.tabela, k = mobuiK();   // (D1781: the column, not its fallback)
      if (T.y1 - T.y < o.Hd * 0.16) L.tabela = { ...T, x1: o.mini.x - Math.round(MOBL.gap * k), y: Math.round(o.Hd * 0.4), y1: o.Hd - Math.round((MOBL.edge + (M.safe.b || 0)) * k) };
      const d = MOBUI.el.szuf, r = d && MOBUI.S.open && !d.classList.contains('pusty') ? d.getBoundingClientRect() : null;
      const q = r && r.height > 0 ? mobuiCv({ x: r.left, y: r.top, w: r.width, h: r.height }) : null;
      if (!M.land && MOBCELP.on) L.cel = mobCelPion(o.Wd, L, q, o.mini, k);   // (v280f, D2351: upright — the whole width right of the corner map)
      if (q) { const cel = mobCel(o.Wd, L, q, !!M.land); if (cel) L.cel = cel; L.srodek = { ...L.srodek, y: Math.max(L.srodek.y, q.y + q.h + UKLAD.gap) }; }
      return L; }; }
  if (has('mapaLayout')) { const f0 = mapaLayout;   // the whole map on a tall phone: half the height for the panel (at 42 % the third probe's legend ran
    mapaLayout = function (Wd, Hd) { const L = f0(Wd, Hd); if (!on() || !L || !L.tall) return L;   // into the keys' lines at 390×844 — view_mapa_rys.js)
      const pad = L.m.y0, aw = Wd - 2 * pad, ah = Hd - Math.round(Hd * 0.5) - 3 * pad, k = Math.min(aw / WW, ah / WH); if (!(k > 0) || k >= L.m.k) return L;
      const w = WW * k, h = WH * k, x0 = Math.round(pad + (aw - w) / 2), py = Math.round(pad + h + pad);
      return { ...L, m: { ...L.m, x0, w, h, k }, p: { x: pad, y: py, w: Wd - 2 * pad, h: Hd - py - pad } }; }; }
  if (has('dolBox')) { const f0 = dolBox;   // v274h (D1810): the bottom bar's weapon and cards compartments not drawn — the pill over the buttons and the
    dolBox = function (c, k) { return on() && (k === 'bron' || k === 'karty') ? null : f0(c, k); }; }   // bar say them; they lay under the stick, 8 px upright
  if (has('jobBar')) { const f0 = jobBar; jobBar = function (c, txt) { if (!on()) return f0(c, txt); const t = mobJobTxt(txt, mobuiSmsUp());   // v274h (D1811): in the
    return t ? f0(c, mobWords(t)) : { fs: 13, lines: [], w: 0 }; }; }   // phone's words; v275h (D1950): the parcel's offer not twice
  if (has('keyCardNudges')) { const f0 = keyCardNudges; keyCardNudges = function (o) { const N = f0(o); return on() ? N.map(mobWords) : N; }; }   // (the card's line)
  if (has('mapaWrap')) { const f0 = mapaWrap; mapaWrap = function (t, ...a) { return f0(on() ? mobWords(t) : t, ...a); }; }   // v274h (D1812): the map's lines in the
  // phone's words BEFORE they are wrapped — upright the wrapped line no longer matched („Tab / Shift+Tab …” on a 390 px phone)
  if (typeof HUDSLOT === 'object' && HUDSLOT && HUDSLOT.reset) HUDSLOT.reset(); }   // (the HUD's list found again: the wrapped layers, not the ones it held)
// v275h (D1950, D1951; D1920 item 10, ph/22, ph3/24): the order's bar on a phone at the top of the stick's zone — under the drawer and under the tutorial's
// line where it lies over the zone — not bottom left where the thumb holds the stick; the uncle's parcel offer short while its SMS is not on the screen,
// none while it is (the same words twice). The uncle's window in the drawer never cut at the desktop's height (czatPlace's max-height, view_czat.js —
// the SMS ended mid-line at the drawer's bottom): the drawer grows for it (mobuiDraw). MOBJOB.on / MOBSMS.on false: as v275
const MOBJOB = { on: true, zoneK: 0.5 }, MOBSMS = { on: true };   // (zoneK: the bar only in the zone's upper part — the stick rests at its bottom)
function mobJobTxt(txt, sms) {   // pure: the bar's words on a phone (sms: the uncle's SMS is in the open drawer now) → '' (no bar) or the words
  const m = MOBJOB.on && /^SMS od wujka: paczka .*?, (\d+) zł — /.exec(String(txt || '')); if (!m) return txt; return sms ? '' : `Paczka od wujka: ${m[1]} zł — ☰ ZLECENIE: przyjmij`; }
function mobJobAt(Z, boxes, h, gap = 8) {   // pure: the bar's top left (canvas px) in the stick's zone Z under the boxes over it (the tutorial's line…) → { x, y } or null
  if (!MOBJOB.on || !Z) return null; let y = Z.y; for (const b of boxes) if (b && b.x < Z.x + Z.w && Z.x < b.x + b.w) y = Math.max(y, b.y + b.h + gap);
  return y + h <= Z.y + Z.h * MOBJOB.zoneK ? { x: Z.x, y } : null; }
function jobBarAt(c, h) {   // view_jobs.js drawJobs: the bar's place on a phone (null: elsewhere — its own place)
  const L = MOBUI.lay; if (!MOBUI.on || !MOBUI.built || !L || !L.zone) return null; const B = typeof ukladBox === 'function' ? ['cel', 'tryb', 'karta'].map(ukladBox) : [];
  return mobJobAt(mobuiCv(L.zone), B, h, typeof UKLAD === 'object' ? UKLAD.gap : 8); }
const mobuiSmsUp = () => { const C = typeof CZATV === 'object' && CZATV ? CZATV : null; return !!(C && C.bub && !C.bub.hidden && C.bubK === 'sms' && mobuiVis()); };
function mobuiSet(on) {   // view_mobile.js mobileSet: the screen built (once) and shown, or hidden (off: the uncle's window and the poll back on the page)
  MOBUI.on = !!on; if (MOBUI.on) mobuiBuild(); if (typeof document === 'object' && document.body) document.body.classList.toggle('mob-smscaly', MOBUI.on && MOBSMS.on);
  if (!MOBUI.on && MOBUI.built) for (const e of [typeof CZATV === 'object' && CZATV && CZATV.bub, typeof POLLV === 'object' && POLLV && POLLV.el]) {
    if (e && e.parentNode === MOBUI.el.szuf) document.body.appendChild(e); } if (typeof CLOCKUI === 'object' && CLOCKUI) { if (MOBUI.on) { MOBUI.clk = MOBUI.clk ?? CLOCKUI.on; CLOCKUI.on = false; }
    else if (MOBUI.clk != null) CLOCKUI.on = MOBUI.clk; }
  if (MOBUI.built) mobuiPlace(); }
// ---- the key card on a phone (view_keycard.js; zmenu D981, U-43, kept on zmobile's screen): the phone's buttons by the key each presses, each
// worded by the one key table's row of that key (KLAWISZE: its `dotyk` where the button does less than the key — KLAKSON only hoots; in the
// phone's words, mobWords). The buttons are MOBBTN's and „więcej”'s (mobuiMoreList: a row found by its key code, its id or the key's name among
// the row's keys — a module's own row, G's chronicle, Tab's cards, F2's Oko); two buttons of one row are one line (◀ ▶, PAUZA · MENU). The start
// card (keyCardShort) is the 6 a newcomer needs — the stick, WSIADAJ, STRZAŁ, SKOK · RĘCZNY, the weapons, MENU (zmenu's skeptic: the card had
// lost DRZWI and MENU); the keys no button has on one line, „tylko klawiatura”, each key once with its row's first words
const MOBKARTA = { stick: 1, KeyE: 2, KeyF: 3, Space: 4, KeyX: 5, KeyZ: 5, Escape: 6 };   // the start card's places on a phone (by the key a button presses)
const MOBNIE = new Set(['jazda', 'automat', 'dwaj']);   // the table's rows the stick has (the arrows, the automatic's) or a phone never needs (two at one keyboard)
const MOBNAZWA = { bron: '◀ broń ▶' };   // a row's name on a phone where its buttons are signs (by the row's id)
const mobKeys = (r) => String(r[0]).split(' · ').map((x) => x.trim()).filter(Boolean);   // a row's keys („ · ” apart; „E  albo  Enter” one)
function mobRest(R, seen, keys) {   // pure: „tylko klawiatura” — the table's own rows (a module's and a several-rows' left out: MENU reaches their screens) no button has
  const out = [];
  for (const r of R) { if (!r.id || !Array.isArray(r.kody) || seen.has(r) || MOBNIE.has(r.id)) continue;
    const k = mobKeys(r).filter((x) => !keys.has(x)); if (!k.length) continue; k.forEach((x) => keys.add(x));
    out.push(`${k.join(' / ')} ${r.krotko || String(r[1]).split(/\s*[:(·—]\s*/)[0].trim()}`); }
  return out.join(' · '); }
function mobRows(R, more = mobuiMoreList()) {   // pure (but the page's „więcej”): the phone's list from the keyboard's (R: keyCardRows rows — id, key codes, touch words)
  const kodem = (c) => R.find((r) => (r.kody || []).includes(c)), seen = new Set(), keys = new Set(), loose = [], G = new Map();
  const find = (c, key) => kodem(c) || R.find((r) => r.id && r.id === c) || (key ? R.find((r) => mobKeys(r).some((x) => x.split(/\s+/)[0] === key)) : null);
  const add = (w, c, r, m) => { const id = r || w; if (!G.has(id)) G.set(id, { w: [], karta: 0, r, m }); const g = G.get(id); g.w.push(w); g.karta = Math.max(g.karta, MOBKARTA[c] || 0); };
  for (const [, t, , c, car] of MOBBTN) add(car ? `${t} · ${car}` : t, c, kodem(c), false);
  for (const [c, t, key] of more) { const r = find(c, key), w = c === 'KeyP' && MOBUI.net ? 'POKÓJ' : t; if (r) add(w, c, r, true); else loose.push(w); }
  const rows = [...G.values()].map((g) => { if (g.r) { seen.add(g.r); for (const k of mobKeys(g.r)) { keys.add(k); keys.add(k.split(/\s+/)[0]); } }
    return Object.assign([MOBNAZWA[g.r && g.r.id] || (g.m ? '☰ ' : '') + g.w.join(' · '), g.r ? mobWords(g.r.dotyk || g.r[1]) : g.w[0].toLowerCase()], { karta: g.karta }); });
  const all = [Object.assign(['gałka (lewy kciuk)', 'kierunek na ekranie — lekko: obrót w miejscu, dalej: chód, do końca: bieg'], { karta: MOBKARTA.stick }), ...rows];
  const rest = mobRest(R, seen, keys);
  return [['Tryb mobilny', '(eksperymentalny) · włącza się sam na telefonie · ?mobile=0 wyłącza'], ...all.filter((r) => r.karta > 0).sort((a, b) => a.karta - b.karta),
    ['gałka w aucie', 'w bok skręt, w górę gaz, w dół hamulec i wstecz (zawsze; ŁATWE w ☰ — kierownica sama się prostuje)'], ...all.filter((r) => !(r.karta > 0)),
    ['☰ więcej', `dotknij ☰ w belce${loose.length ? ` — też ${loose.join(', ')}` : ''}`], ['✉ wiadomości', 'przesuń w górę — chowa, w dół — pokazuje'],
    ...(rest ? [['tylko klawiatura', rest]] : [])]; }
function mobCard() {   // zmenu (the re-shoot of its fix round): while the start card is up (view_keycard.js) the controls fade, the card's names show through
  // (v276g, D2156: not with KEYDOL — the card lies between the stick and the buttons, they stay as they are)
  const on = !(typeof KEYDOL === 'object' && KEYDOL.on) && typeof keyCardOpen === 'function' && !!keyCardOpen(), B = typeof document === 'object' && document ? document.body : null;
  if (B && B.classList && B.classList.contains('mob-karta') !== on) B.classList.toggle('mob-karta', on); }
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // (at this rank: after every module's row — the chronicle's, the cards', Oko's — a pad in hand: its own)
  keyCardRows = (o) => (typeof MOB === 'object' && MOB.on && !(typeof padhPad === 'function' && padhPad()) ? mobRows(kc0(o)) : kc0(o)); }
mobuiWrap();
if (typeof MOB === 'object' && MOB.on && typeof document === 'object' && document.body) mobuiSet(true);
