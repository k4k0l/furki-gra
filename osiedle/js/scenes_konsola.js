// @furki rank=2014 view
// furki — Z352, Z341, Z351 (zuwA, D488, D489): the console's scene and Komputerek's queue. Rank 2017: before scenes2.js (2030), which reads ?scena= at load.
// (the scenes' own checks run in the core alone — scenes_test.js — so they never ask for the view's KON or LEKTOR)
SCENY.push({ id: 'konsola', map: 'zatoka', zg: ['Z352'], night: false, title: 'Konsola pod tyldą (~): wiadomość dnia, logi, ostrzeżenia, polecenia',
  check: 'Konsola otwiera się sama z wiadomością dnia na górze, logiem (ostrzeżenia żółte, błędy czerwone) i listą z /help; spróbuj /status, /gracze, /scen wyscig, '
    + '/filtr retro, /log warn, /xyz, Tab i ↑. Otwarta nie rusza autem, ~ (klawisz przed 1) albo Esc ją zamyka, a ostrzeżenie przy zamkniętej (/karta kup bez żetonu) '
    + 'zostawia notkę w lewym dolnym rogu.',
  setup: () => { if (typeof czatOn === 'function') czatOn();
    if (typeof setTimeout === 'function' && typeof konOpen === 'function') setTimeout(() => { if (!KON.open) { konOpen(); konRun('/help'); konDraw(); } }, 700); },
  ok: (W) => !!SCENY.kit.me(W) });
SCENY.push({ id: 'komputerek-kolejka', map: 'zatoka', zg: ['Z341', 'Z351'], night: false, title: 'Komputerek: jeden głos naraz, krótko',
  check: 'Naciśnij dowolny klawisz (dźwięk), potem pięć razy 0 bez żetonów: na czacie jedna odmowa i Komputerek mówi ją raz, nie pięć naraz. Długie powitanie wujka '
    + 'jest całe na czacie, a głos mówi tylko pierwsze zdania (do 12 słów, komunikaty systemowe do 8).',
  setup: (W) => { if (typeof czatOn === 'function') czatOn(); const P = SCENY.kit.me(W); if (W.eko && W.eko.t && P) W.eko.t[P.id] = 0; },
  ok: (W) => !!SCENY.kit.me(W) });
