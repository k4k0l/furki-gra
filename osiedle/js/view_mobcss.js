// @furki rank=1968 view
// furki — the phone screen's style (view_mobui.js mobuiBuild puts it in the page). v282 (D2834): split off view_mobui.js, word for word, to keep
// that module under the size limit (CLAUDE.md: ≤ 500 lines, ≤ 64 KB); no behaviour change. A view module: not in the core, no trace changes.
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
#mobc .b.q { display: none; border-radius: 12px; } #mobc.w-aucie .b.q { display: flex; }
#mobc .b.q.dlugo { background: #7cc6e8; color: #10202a; border-color: #bfe3f0; }
#mob-wpn { display: flex; align-items: center; justify-content: center; border-radius: 12px; background: rgba(14,10,8,0.8); color: #ffe2b0; font-size: 13px;
  pointer-events: none !important; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; justify-content: safe center; }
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
