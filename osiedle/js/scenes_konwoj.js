// @furki rank=2076 view
// furki — the scenes of Z414 „skok na konwój z kasą” (konwoj.js; zkonwoj, D1340–D1344) on „Miasto nad Zatoką”: the convoy setting off by the
// bank with you on the pavement and a rocket launcher, and its doors already blown with the bags on the street. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, stand, arm }) => {
  const pave = (x, y) => pushOutCircle(x, y, 0.12, { veh: [] });   // (a free point for your feet: out of the walls)
  const start = (W) => { const K = konwojStart(W, true); if (!K) return null; const V = konwojVan(W, K); return { K, V }; };
  return [{ id: 'konwoj', map: 'zatoka', zg: ['Z414'], night: false, title: 'Skok na konwój z kasą: furgonetka z eskortą rusza spod kantoru',
    check: 'Przed Tobą rusza opancerzona furgonetka z żółtym pasem KASA, za nią dwa radiowozy eskorty; wujek pisze SMS z cynkiem, na mapie M znaki: '
      + 'konwój, dziupla. Strzel z bazooki w tył furgonetki: stoi, eskorta rusza na Ciebie (gwiazdki), drzwi wyrwane — cztery szare worki „zł” na ulicy.',
    setup: (W) => { const o = start(W); if (!o) return; const a = o.V.st.heading * D2R, [x, y] = pave(o.V.st.x + Math.sin(a) * 7, o.V.st.y + Math.cos(a) * 7);
      stand(W, x, y, o.V.st.heading + 180, { clear: 0.4 }); arm(W, { rocket: 10 }); },
    ok: (W) => { const K = konwojCur(W); return !!K && !!konwojVan(W, K) && konwojEsc(W, K).length === KONWOJ.escort; } },
  { id: 'konwoj-worki', map: 'zatoka', zg: ['Z414'], night: false, title: 'Skok na konwój: worki z kasą na ulicy, do dziupli',
    check: 'Za furgonetką z wyrwanymi drzwiami leżą cztery worki: przejdź po nich — bierzesz je i idziesz wyraźnie wolniej, a strzałka GPS prowadzi do dziupli. '
      + 'Tam każdy worek to +1000 zł i punkty w tabeli; zginiesz po drodze — worki wypadają.',
    setup: (W) => { const o = start(W); if (!o) return; konwojStop(W, o.K, 'scenka', me(W)); konwojDoors(W, o.K); const b = o.K.bags[0];
      const [x, y] = pave(b.x + 1.2, b.y); stand(W, x, y, 270, { clear: 0.3 }); },
    ok: (W) => { const K = konwojCur(W); return !!K && K.st === 'otwarty' && K.bags.length === KONWOJ.bags; } }];
})(SCENY.kit));
