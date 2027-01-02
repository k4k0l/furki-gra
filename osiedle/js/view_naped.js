// @furki rank=1964 view
// furki — Z476 (naped.js, D1228): the key card's row for the drive — what each one does, and that the feed names it on getting in.
// View layer only: reads nothing of W.
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // (as view_karty.js: before the pause's row)
  keyCardRows = (o) => { const R = kc0(o); if (typeof NAPED !== 'object' || !NAPED.on) return R; const i = R.findIndex((r) => /^P\b/.test(r[0]));
    R.splice(i < 0 ? R.length : i, 0, Object.assign(['napęd · w aucie', 'na tył — na gazie tył ucieka; na przód — na gazie szeroko, poślizg się prostuje; 4×4 — najlepiej w piachu, błocie, '
      + 'na mokrym; gąsienice skręcają w miejscu (pisze przy wsiadaniu)'], { id: 'naped', akcje: [] })); return R; }; }   // (v285f: words only — akcje [])
