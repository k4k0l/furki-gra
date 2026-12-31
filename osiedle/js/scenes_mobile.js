// @furki rank=2026 view
// furki — Z337 (Michał 20.12 01:17, D360), Z468 / Z469 (27.12 20:30, zmobile, D1070–D1081): the touch mode (view_mobile.js, view_mobui.js) on a
// laptop — the scene turns it on (on a phone it is on by itself, ?mobile=0 turns it off); the mouse works the stick and the buttons as a finger does.
SCENY.push({ id: 'tryb-mobilny', map: 'zatoka', zg: ['Z337', 'Z468', 'Z469'], night: false, title: 'Tryb mobilny: gałka jak pad, belka, szuflada komunikatów, przyciski',
  check: 'U góry belka (punkty, licznik kart, gwiazdki, ✉, zegar, ☰), pod nią mapka i szuflada komunikatów — przeciągnij ją w górę, chowa się pod belkę, '
    + 'a ✉ liczy nowe, które czekają, aż ją pokażesz. Gałka (przytrzymaj myszą w lewej dolnej części): lekko w bok obraca postać w miejscu, '
    + 'dalej idzie w tę stronę ekranu, do końca biegnie.',
  setup: () => { if (typeof mobileSet === 'function') mobileSet(true);
    if (typeof msgSay === 'function' && typeof VP === 'function') setTimeout(() => { try { msgSay(VP(), 'Tak wygląda szuflada komunikatów — przesuń ją w górę', 'door'); }
      catch (e) { /* (the scene's world not up yet) */ } }, 1500); } });
