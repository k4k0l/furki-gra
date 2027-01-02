// @furki rank=2072 view
// furki — zmenu (D982–D984, Z432; PLAN-RAMY §3 pt 7: a feature's own scenes file): the Esc menu over a paused town and its JAK GRAĆ page from
// the one key table. The scene opens the menu itself a moment after the game is in view (the page's menuOpen, view_menu.js).
SCENY.push(...(({ me }) => {
  const later = (f) => { if (typeof setTimeout === 'function') setTimeout(() => { if (typeof menuOpen === 'function') f(); }, 600); };
  return [
    { id: 'menu-pauza', map: 'zatoka', zg: ['Z432'], night: false, title: 'Esc w grze: pauza i menu z „WRÓĆ DO GRY” na górze',
      check: 'Menu jest otwarte nad zatrzymanym miastem (auta i ludzie stoją): WRÓĆ DO GRY, USTAWIENIA, JAK GRAĆ, TRYBY, DWÓCH GRACZY: NIE, WYJŚCIE. '
        + '↑ ↓ wybiera, Enter wybiera, w USTAWIENIACH ← → zmienia wartość; Esc zamyka menu i miasto rusza. Otwórz mapę (M) i wciśnij Esc — zamyka się mapa, '
        + 'menu nie; dopiero następny Esc otwiera menu.',
      setup: () => later(() => menuOpen()), ok: (W) => !!me(W) },
    { id: 'menu-klawisze', map: 'zatoka', zg: ['Z432'], night: false, title: 'JAK GRAĆ w menu: wszystkie klawisze z jednej tabeli',
      check: 'Menu otwarte na JAK GRAĆ: lista klawiszy w dwóch kolumnach (jazda, Spacja, E albo Enter, F albo Ctrl, X / Z, Shift, H · B, K, M, − · =, T, R, '
        + 'P · Esc i wiersze mechanik: ~ konsola, G kronika, F2 Oko, Tab karty). → przechodzi do CO JEST W GRZE, Esc wraca do menu, następny Esc do gry. '
        + 'Ta sama lista jest na ekranie startowym (JAK GRAĆ), a pierwsze 6 jej wierszy na karcie przy pierwszym starcie.',
      setup: () => later(() => { menuOpen(); menuGo('jak'); }), ok: (W) => !!me(W) }];
})(SCENY.kit));
