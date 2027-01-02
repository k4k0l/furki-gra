// @furki rank=1216 core
// @furki export=TASMA,mgMarksLive,tasmaKroki
// @furki switch=TASMA url=tasma default=on z=Z310 d=D3015 v=v285g — TASMA=0: no generic verbs — area.mark, crowd.place and surface.set refused on the tape
// @furki switch=TASMA — (the model and the panel do not see them; the catalog, the uncle's powers and the oil stay)
// furki — v285g (Z310 review D2887: „ogólne czasowniki Taśmy z planu (area.mark, crowd.place do 120 w szykach, surface.set błoto/lód/piana) — są
// węższe moc.*”; docs/AGENTOWE-FURKI.md v2 §4; D3015–D3016, OWN — to Michał's veto). The plan's three generic hands of the game master as ops
// of the tape (checked by the host, run at the step, recorded — a replay needs no model), each over a mechanism already in the game:
//   area.mark   {x, y, r 2–24, sek 10–600, ikona, dla?} — a mark of an area changed by the AI on the corner map, the whole board and the
//               ground (view_scen5.js: a pulsing dashed ring, its badge, „MG: …” in the legend), seen by everyone (NETF 'mk'); dla: at
//               that player instead of x, y; gone after sek (the list keeps ≤ TASMA.keep live, the stale ones dropped at the next mark);
//   crowd.place {n 1–120, uklad rzedy|tlum|krag|kolumna, anim, skad, s 30–300} — a crowd of people in a formation at a place of the board
//               (out of everyone's frame), doing one of the plan's six things (stoi, kopie, zamiata, tanczy, maszeruje, modli): a scenario
//               of the generated kind (gen.js — the same steps as „/wymyśl”, its digest the id, a guest takes it by its steps) started at
//               once; its people tidied by the frame of places after s; kolumna — the pilgrims' column on the pavements (≤ 20, scen5.js);
//   surface.set {dla, mat olej|bloto|lod|piana, sek 0–180, most 0|1} — a stain of that material on the street before the player or on the
//               nearest bridge (mg_olej.js: its place, its list W.olej, the frame's 'ol' row, the grip of framework B — mats.js rows,
//               pogoda.js pogGrip); sek 0 — cleaned now.
const TASMA = { on: CITYSW('tasma', typeof FURKI_TASMA !== 'undefined' ? FURKI_TASMA : true), cps: 23, keep: 8,
  ikony: ['mg', 'czaszka', 'kartofel', 'nuta', 'rakieta', 'olej', 'krzyz', 'kolo'], uklad: ['rzedy', 'tlum', 'krag', 'kolumna'],
  anim: ['stoi', 'kopie', 'zamiata', 'tanczy', 'maszeruje', 'modli'], skad: ['pola', 'parki', 'trawniki', 'targ', 'ulice'], maty: ['olej', 'bloto', 'lod', 'piana'],
  kol: { mg: '#ff4fd8', czaszka: '#e8e8e8', kartofel: '#d9b23a', nuta: '#7ae0ff', rakieta: '#ff7040', olej: '#9a8cff', krzyz: '#f4efe2', kolo: '#7cc6e8' } };
const tasmaOff = () => (!TASMA.on ? 'wyłączone' : null);
if (TASMA.on) {   // the frame's and the generator's lists grow at their ends — a recorded tape's numbers stay what they were
  VENUE.put.krag = (W, R, P, o, kontekst) => {   // a ring: o.n people on a circle round the place (two rings when they do not fit), each facing its middle
    const C = kontekst.at || P, out = [], r0 = Math.max(1.2, o.n * 0.42 / (2 * Math.PI)); for (let ring = 0; ring < 3 && out.length < o.n; ring++) { const r = r0 + ring * 0.7, k = Math.max(4, Math.floor(2 * Math.PI * r / 0.42));
      for (let i = 0; i < k && out.length < o.n; i++) { const a = (i + ring * 0.5) / k * 2 * Math.PI, x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r;
        if (venueFree(W, x, y, 0.12)) out.push([x, y, Math.atan2(C.x - x, C.y - y) / D2R]); } }
    return out; };
  GEN.uklad.push('krag'); GEN.wolno.pieszy.push('krag'); GEN.anim.push('zamiata', 'tanczy', 'maszeruje', 'modli');
  if (typeof OBJDEF === 'object' && OBJDEF.CAT.pielgrzym) { GEN.obiekt.push('pielgrzym'); }   // (scen5.js's column of pilgrims)
  for (const z of ['krzyz', 'miotla', 'suszarka', 'swinia', 'ksiezyc']) GEN.znak.push(z);
  Object.assign(GEN.kol, { krzyz: '#f4efe2', miotla: '#e0742a', suszarka: '#5b8cff', swinia: '#f19bb0', ksiezyc: '#9aa6ff' });
  Object.assign(GEN.ikona, { krzyz: 'procesja', miotla: 'czyn', suszarka: 'drogowka', swinia: 'swinie', ksiezyc: 'zacmienie' });
  if (typeof matDef === 'function') { matDef('lod', { grip: { slide: 0.8, drag: 0, brake: 0.18, spin: 0.15 } }); matDef('piana', { grip: { slide: 0.5, drag: 0.05, brake: 0.45, spin: 0.3 } }); }
  if (typeof POGMAT === 'object') POGMAT.push('lod', 'piana', 'bloto'); }   // (a car's code in the frame: the oil's after it)
function tasmaKroki(a) {   // crowd.place's arguments → the generator's readable steps (gen.js genMake)
  const kol = a.uklad === 'kolumna', ob = kol ? 'pielgrzym' : 'pieszy', n = kol ? Math.min(20, a.n) : a.n;
  return [{ krok: 'grupa', obiekt: ob, n, uklad: kol ? 'kolumna' : a.uklad, anim: kol ? 'stoi' : a.anim },
    { krok: 'miejsce', skad: kol ? 'parki' : a.skad, znak: 'kolo', co: 'Wiec', czyj: 'Wujka Zdziśka' }, { krok: 'czas', s: a.s }]; }
const mgMarksLive = (W) => (W.mgmarks ? W.mgmarks.list.filter((q) => q.end > (W.cycle || 0)) : []);
Object.assign(OPS, {
  'area.mark': { args: { x: ['int', 0, () => WW | 0], y: ['int', 0, () => WH | 0], r: ['int', 2, 24], sek: ['int', 10, 600], ikona: ['enum', TASMA.ikony], dla: ['player', true] },
    role: MOC.who, cost: 0, cool: 0, show: (W, a) => `znacznik MG: ${a.ikona} (${a.r} b, ${a.sek} s)`,
    check: (W, a) => { const no = tasmaOff(); if (no) return no; if (a.dla != null) { const P = W.players.find((Q) => Q.id === a.dla); if (!P || P.dead) return 'gracza nie ma'; } return null; },
    run: (W, a) => { const S = W.mgmarks || (W.mgmarks = { n: 0, list: [] }), q = a.dla != null ? posOf(W, W.players.find((Q) => Q.id === a.dla)) : { x: a.x, y: a.y };
      S.list = mgMarksLive(W).slice(-(TASMA.keep - 1)); S.list.push({ n: ++S.n, x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10, r: a.r, end: W.cycle + a.sek * TASMA.cps, ik: a.ikona });
      event(W, 'door', `Mistrz gry zaznaczył obszar na mapie (M) — ${a.r} kratek, ${a.sek} s.`); return null; } },
  'crowd.place': { args: { n: ['int', 1, 120], uklad: ['enum', TASMA.uklad], anim: ['enum', TASMA.anim], skad: ['enum', TASMA.skad], s: ['int', 30, 300] },
    role: MOC.who, cost: 1, cool: 0, show: (W, a) => `tłum MG: ${a.n} (${a.uklad}, ${a.anim})`,
    check: (W, a) => { const no = tasmaOff() || (!GEN.on ? 'wyłączone' : null); if (no) return no; const g = genMake(tasmaKroki(a)); if (g.why) return g.why;
      const d = genDefine(g.e); if (W.gen && !W.gen.ids.includes(d.id) && W.gen.ids.length >= GEN.mecz) return `za dużo scenariuszy w meczu (${GEN.mecz})`; return venueCheck(W, d.id); },
    run: (W, a, m) => { const d = genDefine(genMake(tasmaKroki(a)).e), G = W.gen || (W.gen = { ids: [], ok: {} }); if (!G.ids.includes(d.id)) G.ids.push(d.id);
      const r = venueStart(W, d.id, { seed: h32(RND.VENUE, W.seed | 0, (m && m.seq) | 0), by: m && m.by }); return typeof r === 'string' ? r : null; } },
  'surface.set': { args: { dla: ['player', false], mat: ['enum', TASMA.maty], sek: ['int', 0, 180], most: ['int', 0, 1] }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => (a.sek ? `nawierzchnia: ${a.mat} ${a.sek} s` : 'nawierzchnia sprzątnięta'),
    check: (W, a) => { const no = tasmaOff() || (!OLEJ.on ? 'wyłączone' : null); if (no) return no; if (!MAPCAP.city || !POG.on) return 'tu nie ma ulic';
      const on = !!(W.olej && W.olej.list.length); if (!a.sek) return on ? null : 'nie ma plamy'; if (a.sek < 30) return 'za krótko'; if (on) return 'już leży';
      const P = W.players.find((Q) => Q.id === a.dla); if (!P || P.dead) return 'gracza nie ma'; return olejMiejsce(W, P, a.most) ? null : 'nie ma gdzie'; },
    run: (W, a, m) => { if (!a.sek) { if (W.olej) { olejKoniec(W, W.olej.list, true); W.olej.list = []; } return null; }
      const P = W.players.find((Q) => Q.id === a.dla), T = olejMiejsce(W, P, a.most), S = W.olej || (W.olej = { list: [], n: 0 });
      S.list.push({ id: ++S.n, ...T, t1: W.cycle + a.sek * TASMA.cps, seq: (m && m.seq) | 0, mat: a.mat === 'olej' ? undefined : a.mat });
      event(W, 'hit', `${{ olej: 'OLEJ', bloto: 'BŁOTO', lod: 'LÓD', piana: 'PIANA' }[a.mat]} na jezdni od mistrza gry — ${T.name || (T.most ? 'na moście' : 'ulica przy tobie')}. Ślisko!`); return null; } } });
if (TASMA.on && typeof NETF === 'object') NETF.add({ key: 'mk', name: 'znaczniki MG', at: 'shared', on: (W) => !!W.mgmarks, always: true,   // the marks for every guest
  of: (W) => mgMarksLive(W).map((q) => [q.n, q.x, q.y, q.r, q.end, TASMA.ikony.indexOf(q.ik)]), sig: (out) => JSON.stringify(out.map((r) => r[0])),
  apply: (W, d) => { if (Array.isArray(d)) W.mgmarks = { n: 0, guest: true, list: d.filter(Array.isArray).map((r) => ({ n: r[0], x: +r[1], y: +r[2], r: r[3] | 0, end: r[4] | 0, ik: TASMA.ikony[r[5]] || 'mg' })) }; } });
