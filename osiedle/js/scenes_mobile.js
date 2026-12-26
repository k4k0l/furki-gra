// @furki rank=2026 view
// furki — Z337 (Michał 20.12 01:17, D360): the experimental touch mode (view_mobile.js) on a laptop — the scene turns it on (on a phone it is on
// by itself, ?mobile=0 turns it off); the mouse works the stick and the buttons as a finger does.
SCENY.push({ id: 'tryb-mobilny', map: 'zatoka', zg: ['Z337'], night: false, title: 'Tryb mobilny (eksperymentalny): gałka i przyciski pod obrazem',
  check: 'Obraz gry zaczyna się od górnej krawędzi, pod nim panel: po lewej KLAKSON, SKOK, UDERZENIE, RĘCZNY, suwak ◀ broń ▶, DRZWI i MENU, po prawej gałka — '
    + 'przytrzymaj ją na ↖ (myszą albo palcem): auto jedzie i skręca w lewo naraz, aż puścisz. '
    + 'Na iPhonie otwórz grę zwykłym adresem — tryb włącza się sam (?mobile=0 wyłącza, ?mobile=1 wymusza).',
  setup: () => { if (typeof mobileSet === 'function') mobileSet(true); } });
