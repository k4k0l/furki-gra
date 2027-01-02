// @furki rank=1388 core
// @furki export=MGVEH,mgVehKlasa,mgVehDef,mgVehId
// @furki switch=MGVEH url=mgveh default=on z=Z288,Z319 d=D2988 v=v285 — MGVEH=0: the uncle cannot make a new vehicle type in play — „wujku, dawaj
// @furki switch=MGVEH — trójkołowce” is banter, only the board's data defines types (pojazdy_planszy.js, as D2984)
// furki — Z288 („generowanie nowego, unikalnego typu pojazdu … bez edycji JS … dziwaczny trójkołowy pojazd dostawczy”) and Z319 (the game master
// sets what the game can do), the part D2984 left: a type defined DURING PLAY by the game master (branch v285e, D2988, OWN, to his veto). One more
// row of the uncle's registry (mg_reg.js MGREG.rows, its parser, its prompt, the room's rules) — the hand moc.typ:
// - said to him: „wujku, dawaj trójkołowce”, „wymyśl ogórki”, „niech jeżdżą mikrusy” — a ready type of MGVEH.gotowe (its fields fixed here, the
//   trike's the zatoka's own data's: there it is the board's TROJKA, the same row); the model may also give a new one field by field
//   ({"komenda":"typ","nazwa":…,"nadwozie":…,"profil":…,"dlugosc":…,"szerokosc":…,"masa":…,"przysp":…,"vmax":…,"kolor":…}) — its id made from
//   its name (mgVehId), its fields only defineVehType's (pojazdy_planszy.js: the same allowlist and ranges — vehDefWhy; never a sprite, a file nor
//   a URL from him: a ready type's own picture is the repo's);
// - the op's arguments are checked by the tape (tape.js: enums, ints in hundredths, short texts by their pattern) and by the host at the step:
//   the room's rule (regRule — a world-wide thing: in a „swoje” room only the host), his pace (MOC.lim.typ s a player), at most MGVEH.max types
//   a room, a name of the game's own types refused, the same id with other fields refused;
// - run: the type's VT row made (once a page — a row the board or an earlier room made with the same fields is reused), the room's list W.mgVeh
//   (plain data: the tape replays it, a guest gets it — NETF 'vt' — and makes the same rows), one parked by him (as moc.auto's: mg_rece.js
//   receSpot), and the town's traffic takes it: an ordinary car of a spawn becomes one of the room's types now and then (mgVehKlasa — a hash of
//   the seed and the car's uid, no draw: MGVEH.share for MGVEH.czas s after it was asked for, MGVEH.reszta after).
// MGVEH off (build_core.sh MGVEH=0, ?mgveh=0): no row, no op, no field written.
const MGVEH = { on: CITYSW('mgveh', typeof FURKI_MGVEH !== 'undefined' ? FURKI_MGVEH : true) && typeof MGREG === 'object' && MGREG.on && VEHDEF.on && MAPCAP.city,
  max: 4, share: 0.3, reszta: 0.06, czas: 180, lim: 90, z: ['B', 'C', 'D'],
  gotowe: { trojkolowiec: { typ: 'TROJKA', nazwa: 'trójkołowiec dostawczy', profil: 'C', L: 82, W: 38, masa: 70, przysp: 80, vmax: 60, kolor: '#c8a032', nadwozie: 'pickup', r: 'm' },
    ogorek: { typ: 'OGOREK', nazwa: 'ogórek', profil: 'C', L: 190, W: 62, masa: 400, przysp: 60, vmax: 70, kolor: '#d8c27a', nadwozie: 'van', r: 'm' },
    mikrus: { typ: 'MIKRUS', nazwa: 'mikrus', profil: 'C', L: 62, W: 32, masa: 50, przysp: 70, vmax: 65, kolor: '#8c2a22', nadwozie: 'maluch', r: 'm' } },
  spr: { TROJKA: 'img/plansza/trojka.webp' },   // (a ready type's picture: the repo's file, as the board's data has it — never one from the model)
  slowa: { trojkolow: 'trojkolowiec', trojkol: 'trojkolowiec', trojkolk: 'trojkolowiec', trajk: 'trojkolowiec', ogorek: 'ogorek', ogork: 'ogorek', mikrus: 'mikrus' },
  imie: /^[0-9A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż][0-9A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż .-]{0,31}$/ };
Object.assign(RND, { MGVEH: 2988 });   // (rnd.js: each purpose its own stream — here only hashed, never drawn)
const MGVEHF = ['typ', 'nazwa', 'profil', 'L', 'W', 'masa', 'przysp', 'vmax', 'kolor', 'nadwozie', 'r'];   // (the op's fields of a type, in this order)
function mgVehId(nazwa) {   // a name → its type's id: Polish letters folded, A–Z/0–9/_, ≤ 12 (never the game's own — the host refuses those)
  const s = String(nazwa || '').toUpperCase().replace(/[ĄĆĘŁŃÓŚŹŻ]/g, (c) => 'ACELNOSZZ'['ĄĆĘŁŃÓŚŹŻ'.indexOf(c)]).replace(/[^A-Z0-9]+/g, '_').replace(/^[^A-Z]+|_+$/g, '');
  return s.slice(0, 12).replace(/_+$/, '') || 'X'; }
function mgVehDef(a) {   // the op's fields (hundredths) → defineVehType's definition (b, × the profile)
  const d = { nazwa: a.nazwa, profil: a.profil, L: a.L / 100, W: a.W / 100, masa: a.masa / 100, przysp: a.przysp / 100, vmax: a.vmax / 100, kolor: a.kolor, nadwozie: a.nadwozie, rodzaj: a.r };
  if (MGVEH.spr[a.typ] && Object.values(MGVEH.gotowe).some((g) => g.typ === a.typ && MGVEHF.every((k) => g[k] === a[k]))) d.sprite = MGVEH.spr[a.typ]; return d; }
const mgVehSame = (t, d) => !!t && !!t.plansza && t.name === d.nazwa && t.L === Math.round(d.L * 1000) / 1000 && t.W === Math.round(d.W * 1000) / 1000
  && t.m === Math.round(d.masa * 1000) / 1000 && t.plansza.body === d.nadwozie && t.plansza.kolor === d.kolor.toLowerCase();   // (a row made from the same fields)
const mgVehOf = (W) => W.mgVeh || (W.mgVeh = {});
function mgVehRow(a) {   // the VT row of the op's type: the one made already (the board's, an earlier room's) or made now; null — refused
  const d = mgVehDef(a), t = VT[a.typ]; if (t) return mgVehSame(t, d) ? t : null; return defineVehType(a.typ, d); }
function mgVehKlasa(W, m, uid) {   // traffic_spawn.js: an ordinary car of a spawn → now and then one of the room's types (a hash, no draw) — its id, or m
  const M = W.mgVeh; if (!MGVEH.on || !M || !MGVEH.z.includes(m)) return m; const L = Object.keys(M).filter((id) => VT[id]).sort(); if (!L.length) return m;
  const fresh = L.filter((id) => W.cycle - M[id].c < MGVEH.czas * MOC.cps), u = u01(h32(RND.MGVEH, W.seed | 0, uid | 0));
  if (u >= (fresh.length ? MGVEH.share : MGVEH.reszta)) return m; const P = fresh.length ? fresh : L; return P[h32(RND.MGVEH, W.seed | 0, uid | 0, 1) % P.length]; }
if (MGVEH.on && typeof OPS === 'object' && typeof MOCK === 'object') {
  const live = (P) => !!P && !P.dead && !P.busted;
  OPS['moc.typ'] = { args: { typ: ['str', /^[A-Z][A-Z0-9_]{1,11}$/, 12], nazwa: ['str', MGVEH.imie, 32], profil: ['enum', ['A', 'B', 'C']], L: ['int', 50, 200], W: ['int', 25, 70],
    masa: ['int', 30, 500], przysp: ['int', 50, 150], vmax: ['int', 60, 130], kolor: ['str', /^#[0-9a-f]{6}$/, 7], nadwozie: ['enum', VEHDEF.bodies], r: ['enum', ['m', 'f', 'n']],
    dla: ['player', false], od: ['player', true], ...regF }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => `nowy pojazd: ${a.nazwa}`,
    check: (W, a) => { const P = mocP(W, a.dla); if (!live(P)) return 'gracza nie ma'; const M = W.mgVeh || {}, d = mgVehDef(a), t = VT[a.typ];   // (nothing written by a check)
      if (t && !t.plansza) return 'to typ gry'; if (t && !mgVehSame(t, d)) return 'taki typ już jest';
      if (!t) { const why = vehDefWhy(a.typ, d); if (why) return 'zły typ: ' + why; }
      if (!M[a.typ] && Object.keys(M).length >= MGVEH.max) return 'wujek nie wymyśli więcej'; return mocPace(W, a, 'typ'); },
    run: (W, a) => { const t = mgVehRow(a); if (!t) return 'taki typ już jest'; const M = mgVehOf(W), neu = !M[a.typ], P = mocP(W, a.dla);
      M[a.typ] = { d: Object.fromEntries(MGVEHF.map((k) => [k, a[k]])), c: W.cycle };
      const s = typeof receSpot === 'function' && receAuta(W) < RECE.max ? receSpot(W, P, t, W.cycle) : null;   // (one parked by him, the uncle's: as moc.auto's)
      if (s) W.veh.push({ uid: typeof kitUid === 'function' ? kitUid(W) : W.nextUid++, id: a.typ, t, st: kitSt(s[0], s[1], s[2]), dmg: 0, state: 'ok', fireT: 0, mgr: 1 });
      mocNote(W, a, 'typ'); mocSay(W, a, neu ? 'moc_typ' : 'moc_typ_wiecej', { auto: t.name }); return null; } };
  MOCK.typ = (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
    const g = o.rodzaj != null ? mocEnum(o.rodzaj, Object.keys(MGVEH.gotowe), MGVEH.slowa) : null, n = (v, d) => Math.round((v == null || v === '' ? d : +v) * 100);
    const f = g ? { ...MGVEH.gotowe[g] } : typeof o.nazwa === 'string' && o.nazwa.trim() ? { typ: mgVehId(o.nazwa), nazwa: o.nazwa.trim(), profil: o.profil || 'B', L: n(o.dlugosc, 1),
      W: n(o.szerokosc, 0.45), masa: n(o.masa, 1), przysp: n(o.przysp, 1), vmax: n(o.vmax, 1), kolor: String(o.kolor || '#888888').toLowerCase(), nadwozie: o.nadwozie || 'saloon',
      r: ['m', 'f', 'n'].includes(o.plec) ? o.plec : 'm' } : null;
    if (!f) return 'zły typ'; return [{ op: 'moc.typ', a: { ...f, dla: L[0], od: mocOdOf(R), ...mocArgs(o, R, txt) } }]; };
  Object.assign(MOCKOM, { typ_pojazdu: 'typ', nowy_pojazd: 'typ', pojazd_typ: 'typ' });
  Object.assign(MOC.klasy, { typ: 'S' }); MOC.lim.typ = MGVEH.lim; MOC.limK.typ = () => 'typ'; MOC.odDla.push('typ');
  Object.assign(MOC.odmowy, { 'taki typ już jest': 'reg_typ_jest', 'to typ gry': 'reg_typ_jest', 'wujek nie wymyśli więcej': 'reg_typ_max' });
  MG.kinds.push('reg_typ_jest', 'reg_typ_max');   // (mg.js mg.say: appended — a recorded tape plays as before)
  const R = { id: 'typ', komenda: 'typ', op: 'moc.typ', k: 'typ', zasieg: 'swiat', sam: true, prio: 1,
    czas: ['wymysl', 'stworz', 'zrob', 'wypusc', 'pusc', 'wpusc', 'niech', 'jezdza', 'jezdzi', 'beda', 'wprowadz', 'dodaj'],
    slowa: () => MGVEH.slowa, obj: (v, who) => ({ komenda: 'typ', rodzaj: v, gracz: who }),
    pola: () => `"rodzaj": ${regV(Object.keys(MGVEH.gotowe))} — albo nowy: "nazwa" (do 32 liter), "nadwozie": ${regV(VEHDEF.bodies)}, "profil": "A"|"B"|"C", `
      + '"dlugosc": 0.5–2, "szerokosc": 0.25–0.7, "masa": 0.3–5, "przysp": 0.5–1.5, "vmax": 0.6–1.3, "kolor": "#rrggbb"',
    opis: 'nowy typ pojazdu w tym pokoju — jeden stawia obok gracza, potem jeździ nimi ruch uliczny', przyklady: ['dawaj trójkołowce', 'wymyśl ogórki', 'niech jeżdżą mikrusy'] };
  R.jest = () => MGVEH.on && !!OPS['moc.typ'] && typeof MOCK.typ === 'function'; MGREG.rows.push(R);
  const c0 = OPS['moc.typ'].check; OPS['moc.typ'].check = (W, a) => regRule(W, R, a) || c0(W, a);   // (c): the room's rule first, as every row's (mg_reg.js)
  if (typeof MGM === 'object') { MGM.kom.typ = 'moc'; for (const k of ['typ_pojazdu', 'nowy_pojazd', 'pojazd_typ']) MGM.kom[k] = 'moc';
    const k = MGM.sysExt.findIndex((s) => typeof s === 'string' && s.startsWith(' WSZYSTKO, CO UMIESZ')); if (k >= 0) MGM.sysExt[k] = regPrompt(); }   // (b): the catalog with this row
  for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
    moc_typ: ['Masz, {nick}: {auto}. Zenek zespawał to w nocy z dwóch rowerów i lodówki. Zaraz będą jeździć po całym mieście.',   // (v283 D3085: said
      // shorter it kept only „Wujek wymyślił” — 31 %, z341_mowa)
      '{nick}, {auto} stoi obok — nowiutki, nikt takiego nie ma. Za chwilę zobaczysz ich więcej na ulicy, wujek rozdał znajomym.'],
    moc_typ_wiecej: ['Jeszcze {auto}, {nick}? Proszę bardzo, stoi obok. Wujek ma ich pełną stodołę.'],
    reg_typ_jest: ['Taki pojazd już jest, {nick}, i wygląda inaczej. Wymyśl inną nazwę, wujek nie będzie kradł patentów.'],
    reg_typ_max: ['Dość wynalazków, {nick}. Wujek ma już cztery nowe pojazdy na głowie, Zenek nie nadąży spawać.'] });
  NETF.add({ key: 'vt', at: 'shared', on: (W) => !!W.mgVeh, of: (W) => Object.keys(W.mgVeh).sort().map((id) => MGVEHF.map((k) => W.mgVeh[id].d[k])),   // the room's types
    apply: (W, d) => { if (!Array.isArray(d)) return; const M = mgVehOf(W);   // (the guest: the same rows from the same fields — replicate.mjs draws a car of one it has not yet as a B)
      for (const r of d) { if (!Array.isArray(r) || r.length !== MGVEHF.length) continue; const a = Object.fromEntries(MGVEHF.map((k, i) => [k, r[i]]));
        const A = tapeArgs(W, Object.fromEntries(MGVEHF.map((k) => [k, OPS['moc.typ'].args[k]])), a); if (typeof A === 'string') continue;   // (its fields by the op's own schema)
        if (mgVehRow(A[0])) M[a.typ] = M[a.typ] || { d: A[0], c: W.cycle }; } } }); }
