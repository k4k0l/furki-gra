// @furki rank=1997 view
// furki sandbox — Z328 (D318): USTAWIENIA → GRAFIKA, under ODDALENIE — the pixel filter's preset (view_pix.js PIXSETS in PIXORD's order: BEZ FILTRA,
// LEKKO, ŚREDNIO (Z339, the default), RETRO, MOCNO, CRT, CRT · CAŁY EKRAN), kept in 'furki.pix', at once;
// the address (?pix=…) wins on the next load. Its own file: the title's list (view_title.js, rank 1990) exists
// only after the filter's module (1955), which must come before ui.js's first frame.
if (typeof TITLE === 'object' && TITLE && Array.isArray(TITLE.set) && !TITLE.set.some((r) => r.t === 'GRAFIKA')) {   // USTAWIENIA → GRAFIKA, under ODDALENIE
  const at = TITLE.set.findIndex((r) => r.t === 'ODDALENIE');
  TITLE.set.splice(at >= 0 ? at + 1 : TITLE.set.length - 1, 0, { t: 'GRAFIKA', val: () => PIXSETS[PIX.at].n, flip: () => pixNext(),
    d: 'ŚREDNIO (DOMYŚLNE): MIĘDZY LEKKO A RETRO · CRT: STARY MONITOR, HUD TEŻ · CAŁY EKRAN: + KINESKOP' }); }   // Z339: the default named
