// @furki rank=2028 view
// furki — Z335 „most-korek” (#8 §2; D346, D347; PLAN-RAMY §3 pt 3: a feature's own scenes file): a chase at level 2, you in a bus standing
// across the eastbound lanes of Most Portowy (the harbour bridge of „zatoka”, map_zatoka.js); get out and run — the town queues behind it,
// the uncle says one line about it, the radio (in a car) the same once; the observer's card (view_korek.js) shows what the town did.
SCENY.push(...(({ me, drive, wanted }) => {
  const L = [], spot = { x: 160, y: 114.6 };   // (over the river, mid-span: junctions at x 140 and 186; the bus 1.84 b long covers both eastbound lanes)
  const onBus = (W) => { const P = me(W), B = P.car; return !P.foot && !!B && B.id === 'BUS' && W.veh.includes(B) && Math.abs(B.st.x - spot.x) < 0.01 && Math.abs(B.st.y - spot.y) < 0.01; };
  L.push({ id: 'most-korek', map: 'zatoka', zg: ['Z335'], night: false, title: 'Most-korek: autobus w poprzek Mostu Portowego, pościg, Wujek i radio mówią o tym raz',
    check: 'Pościg (poziom 2), stoisz autobusem w poprzek Mostu Portowego: Enter — wysiądź i uciekaj pieszo na wschód; za autobusem staje kolejka, auta trąbią '
      + 'i mogą zawracać, radiowóz — jeśli nadjedzie tym pasem — utyka, a gdy korek trwa ok. 2 s, Wujek Zdzisiek mówi o nim JEDNĄ linię (radio w innym aucie: też raz). '
      + 'Panel po prawej pokazuje fakt i reakcję miasta; wsiądź i wysiądź znowu — to ten sam korek, linia nie wraca; odjedź autobusem — kolejka się rozładowuje, '
      + 'linia nie wraca (link z &mg=0: bez Wujka, miasto to samo).',
    setup: (W) => { const P = me(W), old = drive(W, spot.x, 116, 'E'), B = { id: 'BUS', t: VT.BUS, st: { v: 0, heading: 0, phi: 0, delta: 0, yaw: 0, spin: 0, x: spot.x, y: spot.y, w: 0 },
      dmg: 0, state: 'ok', fireT: 0, pax: 0 }; W.veh.push(B); P.car = B; vehRemove(W, old, 'scene'); W.drive = W.veh.indexOf(B);   // (v242: through vehRemove — zc1 ratchet)
      wanted(W, 2); if (typeof KOREKV !== 'undefined') KOREKV.on = true; if (typeof czatOn === 'function' && !/[?&]mg=0\b/.test(typeof location === 'object' && location ? location.search : '')) czatOn(); },
    ok: (W) => onBus(W) && me(W).wanted === 2 });
  return L;
})(SCENY.kit));
