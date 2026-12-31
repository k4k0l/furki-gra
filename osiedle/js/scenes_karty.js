// @furki rank=2022 view
// furki — Z320 (zmg7, D450): „karty” — the zatoka, you in Stocznia beside a rival (Bolek), four orders just delivered (four tokens); on this page
// alone a free card every 4 s (normally 2 min). Rank 2022: before scenes2.js (2030), which reads ?scena= at load.
SCENY.push({ id: 'karty', map: 'zatoka', zg: ['Z320'], night: false, title: 'Żetony, karty, dzielnice (MG7): wachlarz, moneta, flaga, Taśma',
  check: 'Moneta przy liczniku (4 żetony za zlecenia), co 4 s karta wjeżdża do wachlarza (Tab); 5–9 zagrywa kartę — wujek ogłasza ją w czacie, bez żetonów '
    + 'lub tempa „nie da rady: …”; 0 dobiera za żeton; J kupuje Stocznię (spada flaga, na mapie M linia legendy); pożyczka: 3 żetony, za 2 min 4 albo wózek.',
  setup: (W) => { SCENY.kit.drive(W, CITY.X.srod, CITY.Y.mk + 3, 'N'); const P = SCENY.kit.me(W), q = posOf(W, P); if (typeof czatOn === 'function') czatOn(); KARTY.co = 92;
    if (!W.players.some((Q) => Q.id === 1)) Object.assign(newPlayer(W, 1, q.x + 3, q.y), { name: 'Bolek', score: 100 });
    for (let i = 1; i <= 4; i++) jobState(W).list.push({ id: 9e8 + i, def: 'pizza', st: 'done', paid: P.id }); },
  ok: (W) => !!SCENY.kit.me(W) && KARTY.on && MG.on && TAPE.on });
