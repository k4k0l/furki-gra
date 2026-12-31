// @furki rank=1886 view
// furki — Z460 / Z431 (zmapa, D922–D925): the whole map's words. Labels placed by importance — the chosen place first, then „TU JESTEŚ
// (chyba)” (Z152's wink), the districts, the big places (short names: STADION, KLUB; the full one in the panel) — each tried below, above,
// right and left of its mark and dropped when it would lie on a label already placed, on another place's mark or over the map's edge (U-24 b, c):
// nothing is lost, Tab and the panel still name it. The side panel (view_mapa.js MAPA): the chosen place, then the legend — only the kinds the
// map shows now, in the panel's font (never under 12 px), two columns — then the keys. Drawing only (g, the frame's 2D context).
const MAPAR = { tw: new Map(), bg: 'rgba(14,10,8,0.94)', edge: 'rgba(240,168,72,0.9)', ink: '#fff1dc', muted: '#cdbb9c', head: '#ffb347', gray: '#8c8478', lab: '#ffe9a8' };
function mapaTW(font, t) { const k = font + '|' + t; let w = MAPAR.tw.get(k); if (w == null) { g.font = font; w = g.measureText(t).width; if (MAPAR.tw.size > 4000) MAPAR.tw.clear(); MAPAR.tw.set(k,
  w); } return w; }
function mapaWrap(t, w, font) {   // the words of t in lines no wider than w px
  const out = []; let line = ''; for (const word of String(t).split(/\s+/)) { if (!word) continue; const s = line ? line + ' ' + word : word;
    if (line && mapaTW(font, s) > w) { out.push(line); line = word; } else line = s; }
  if (line) out.push(line); return out; }
const mapaHit = (a, b, m = 2) => a.x0 < b.x0 + b.w + m && b.x0 < a.x0 + a.w + m && a.y0 < b.y0 + b.h + m && b.y0 < a.y0 + a.h + m;
function mapaLabels(v, fs, me) {   // → the labels to draw: [{ t, x, y (the baseline's middle), x0, y0, w, h, font, col, sel }] — none on another, none over the edge
  const lf = Math.max(mapaMin(), Math.min(fs, Math.round(v.w / 40))), pt = (x, y) => miniPt(v, x, y), s = Math.max(5, lf * 0.55), out = [], marks = [], C = [];
  const places = mapaPlaces(), sel = MAPA.sel;
  for (const p of places) { const [x, y] = pt(p.x, p.y); marks.push({ id: p.id, x0: x - s, y0: y - s, w: 2 * s, h: 2 * s }); }
  const at = (x, y, d) => [[x, y + d + lf * 0.8], [x, y - d], [x + d, y + lf * 0.3, 'left'], [x - d, y + lf * 0.3, 'right']];   // below, above, right, left
  if (sel) { const [x, y] = pt(sel.x, sel.y); C.push({ t: sel.short, font: `800 ${Math.round(lf * 1.08)}px Inter, sans-serif`, col: MAPAR.ink, sel: true, own: sel.id, pos: at(x, y, s * 1.9) }); }
  if (me) { const [x, y] = pt(me.x, me.y);
    C.push({ t: 'TU JESTEŚ (chyba)', font: `700 ${Math.max(mapaMin(), Math.round(lf * 0.85))}px Inter, sans-serif`, col: MINICOL.me, pos: at(x, y, s * 2.4) }); }   // Z152
  const areas = (MINI.st ? MINI.st.areas : []).filter((A) => A.label !== false);
  for (const A of areas) { const [x, y] = pt((A.x0 + A.x1) / 2, A.y0 + (A.y1 - A.y0) * 0.7), dx = (A.x1 - A.x0) * v.k * 0.22;
    C.push({ t: A.name.toUpperCase(), font: `800 ${lf}px "Space Grotesk", Inter, sans-serif`, col: MAPAR.ink, area: true,
      pos: [[x, y], [x, y + lf * 1.1], [x, y - lf * 1.1], [x - dx, y], [x + dx, y], [x, y + lf * 2.2], [x, y - lf * 2.2]] }); }
  for (const p of places.filter((q) => mapaKind(q.kind).et && (!sel || q.id !== sel.id)).sort((a, b) => (mapaKind(a.kind).pr || 9) - (mapaKind(b.kind).pr || 9))) {
    const [x, y] = pt(p.x, p.y); C.push({ t: p.short, font: `700 ${Math.max(mapaMin(), Math.round(lf * 0.82))}px Inter, sans-serif`, col: MAPAR.lab, own: p.id, pos: at(x, y, s * 1.3) }); }
  const inMap = (r) => r.x0 >= v.x0 + 2 && r.x0 + r.w <= v.x0 + v.w - 2 && r.y0 >= v.y0 + 2 && r.y0 + r.h <= v.y0 + v.h - 2;
  for (const c of C) { const px = +(/(\d+)px/.exec(c.font) || [0, lf])[1], w = mapaTW(c.font, c.t) + 4, h = px * 1.05;
    for (const pass of c.sel ? [0, 1] : [0]) { let done = false;   // (the chosen place's name off the other marks if it can be, else over them)
      for (const [x, y, al] of c.pos) { const x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2, r = { x0, y0: y - px * 0.85, w, h };
        if (!inMap(r) || out.some((q) => mapaHit(q, r) || (!c.sel && q.t === c.t))) continue;   // (a station named as its district: once)
        if (!pass && marks.some((m) => m.id !== c.own && mapaHit(m, r, 0))) continue;
        out.push({ ...r, t: c.t, x: x0 + w / 2, y, font: c.font, col: c.col, sel: !!c.sel }); done = true; break; }
      if (done) break; } }
  return out; }
function mapaDrawLabels(L) { g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
  for (const q of L) { g.font = q.font; if (q.sel) { g.fillStyle = 'rgba(14,10,8,0.85)'; g.fillRect(q.x0 - 2, q.y0 - 1, q.w + 4, q.h + 2); g.strokeStyle = MAPAR.head; g.lineWidth = 1.5;
      g.strokeRect(q.x0 - 2, q.y0 - 1, q.w + 4, q.h + 2); }
    g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = q.col; g.strokeText(q.t, q.x, q.y); g.fillText(q.t, q.x, q.y); }
  g.restore(); }
function mapaOnMap(v, r, t) {   // over the whole map, after the marks: the places with no mark of their own, the chosen place's ring, the labels
  const pt = (x, y) => miniPt(v, x, y), L = mapaLayout(v.Wd || 0, v.Hd || 0), fs = L.fs;
  for (const p of mapaPlaces()) if (p.kind === 'plaza' || p.kind === 'marina') { const [x, y] = pt(p.x, p.y); mapaKind(p.kind).ik(g, x, y, r * 1.2); }
  const S = MAPA.sel; if (S) { const [x, y] = pt(S.x, S.y), a = 0.55 + 0.45 * Math.sin(t * 0.25); g.save(); g.strokeStyle = `rgba(255,241,220,${a.toFixed(3)})`;
    g.lineWidth = Math.max(2, r * 0.6); g.beginPath(); g.arc(x, y, r * 3, 0, Math.PI * 2); g.stroke(); g.strokeStyle = MAPAR.head; g.lineWidth = Math.max(1.5, r * 0.3);
    g.beginPath(); g.arc(x, y, r * 3.8, 0, Math.PI * 2); g.stroke(); g.restore(); }
  const me = MAPA.meAt || null; MAPA.labels = mapaLabels(v, fs, me); mapaDrawLabels(MAPA.labels); }
function mapaLegendKinds() {   // the kinds the map shows now: the places' (in the order of the rows), then the moving marks'
  const w = mapaW(), P = mapaMe(), seen = new Set(), out = [];
  for (const p of mapaPlaces()) { const k = /^trm_/.test(p.kind) ? 'tryb' : p.kind; if (!seen.has(k)) { seen.add(k); out.push(k); } }   // (the modes' starts: one row)
  for (const k of mapaMarks(w, P)) if (!seen.has(k)) { seen.add(k); out.push(k); }
  const ord = Object.keys(MAPAKIND); return out.sort((a, b) => { const ia = ord.indexOf(a), ib = ord.indexOf(b); return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib); }); }
const mapaMin = () => (typeof ukladPx === 'function' ? ukladPx(12) : 12);   // v274j (D1830): the map's smallest font — 12 px, on a phone 13 CSS px
function mapaFit(t, w, font) {   // t cut with „…” to w px (never squeezed sideways — zmapa review)
  if (mapaTW(font, t) <= w) return t; let s = String(t); while (s.length > 1 && mapaTW(font, s + '…') > w) s = s.slice(0, -1); return s.trimEnd() + '…'; }
function mapaCo(S, R) {   // the place's „what it is” without a first words that repeat its heading („Myjnia: tunel…” under „Myjnia” → „Tunel…”)
  const t = mapaTxt(R.co, S), h = String(S.full || S.name || ''), m = h && t.toLowerCase().startsWith(h.toLowerCase()) && /^\s*(:|—)\s*/.exec(t.slice(h.length));
  if (!m) return t; const r = t.slice(h.length + m[0].length); return r ? r.charAt(0).toUpperCase() + r.slice(1) : t; }
function mapaLegFit(K, w, room, fs, guest) {   // the legend's font, columns and rows in room px: all rows, largest font, fewest columns; else as many as fit
  const name = (k) => (guest && k === 'skrzynka' ? 'skrzynki (gość nie widzi)' : mapaKind(k).nazwa), lo = Math.max(mapaMin(), Math.round(fs * 0.6)), gap = (rf) => rf * 0.8;
  const need = (rf) => Math.max(...K.map((k) => mapaTW(`600 ${rf}px Inter, sans-serif`, name(k)))) + rf * 1.7;
  for (let rf = Math.round(fs * 0.85); rf >= lo; rf--) for (let cols = 1; cols <= 4; cols++) { const cw = (w - gap(rf) * (cols - 1)) / cols;
    if (need(rf) > cw) break; if (Math.ceil(K.length / cols) * rf * 1.5 <= room) return { rf, cols, cw, n: K.length, all: true, name, gap: gap(rf) }; }
  let cols = 1; while (cols < 4 && need(lo) <= (w - gap(lo) * cols) / (cols + 1)) cols++;
  const fit = Math.max(0, Math.floor(room / (lo * 1.5))) * cols; return { rf: lo, cols, cw: (w - gap(lo) * (cols - 1)) / cols, n: K.length > fit ? Math.max(0, fit - 1) : K.length,
    all: K.length <= fit, name, gap: gap(lo) }; }
function mapaPanel(c, L) {   // the side panel: the chosen place, the legend, the keys → its texts' boxes (the test reads them)
  // (zmapa review: the chosen place's words first and never cut — they shrink to 12 px before that; the legend takes what is left, in as
  // many columns as its longest name lets, its font down to 12 px; only then „… i N więcej”; nothing squeezed sideways, a long word cut with „…”)
  const { p, fs } = L, pad = Math.round(fs * 0.7), x = p.x + pad, w = p.w - 2 * pad, T = [], w0 = mapaW(), guest = !!(w0 && w0.byNid);
  const TE = g.getTransform ? g.getTransform() : null, ox = TE ? TE.e : 0;   // (a split screen's half: the clicks come in the canvas's pixels)
  const text = (t, tx, ty, font, col, al = 'left', mw = w) => { g.font = font; g.textAlign = al; g.fillStyle = col; const s = mapaFit(t, mw, font); g.fillText(s, tx, ty);
    const px = +(/(\d+)px/.exec(font) || [0, fs])[1], tw = mapaTW(font, s); T.push({ t: s, x0: al === 'right' ? tx - tw : tx, y0: ty - px * 0.85, w: tw, h: px * 1.05, mw }); };
  g.save(); g.fillStyle = MAPAR.bg; g.fillRect(p.x, p.y, p.w, p.h); g.strokeStyle = MAPAR.edge; g.lineWidth = 2; g.strokeRect(p.x, p.y, p.w, p.h); g.textBaseline = 'alphabetic';
  let y = p.y + pad + fs; const hf = `800 ${Math.round(fs * 1.05)}px "Space Grotesk", Inter, sans-serif`, cf = `700 ${Math.max(mapaMin(), Math.round(fs * 0.8))}px Inter, sans-serif`;
  const tap = typeof ukladTap === 'function' ? ukladTap(0) : 0, cl = tap ? '✕' : 'M / Esc ✕', tw0 = mapaTW(cf, cl), cw = Math.max(tap, tw0 + fs * 0.8);
  const CR = tap ? { x: p.x + p.w - 4 - cw, y: p.y + 4, w: cw, h: Math.max(tap, fs * 1.3) } : { x: p.x + p.w - pad - cw, y: y - fs * 0.95, w: cw, h: fs * 1.3 };
  MAPA.rects.close = { ...CR, x: CR.x + ox }; g.strokeStyle = MAPAR.muted; g.lineWidth = tap ? 2 : 1; g.strokeRect(CR.x, CR.y, cw, CR.h);   // v274j (D1830): a
  if (tap) text(cl, CR.x + (cw + tw0) / 2, CR.y + CR.h / 2 + fs * 0.3, cf, MAPAR.ink, 'right', cw);   // phone's ✕ a thumb's 44 × 44 CSS px in the panel's corner
  else text(cl, p.x + p.w - pad - fs * 0.4, y, cf, MAPAR.ink, 'right', cw);
  { const hw = w - cw - fs * 0.5, h0 = mapaWrap(`MAPA — ${(typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.name : 'plansza').toUpperCase()}`, hw, hf), hl = h0.slice(0, 2);
    if (h0.length > 2) hl[1] = mapaFit(h0.slice(1).join(' '), hw, hf); hl.forEach((s, k) => text(s, x, y + k * fs * 1.15, hf, MAPAR.head, 'left', hw));
    y += (hl.length - 1) * fs * 1.15 + fs * 0.7; if (tap) y = Math.max(y, CR.y + CR.h + 4); }   // (a long board's name in two lines, not cut — „MAPA —
  // MIASTO Z WYSPAMI…”; a phone: the rule under its ✕)
  const rule = () => { g.strokeStyle = 'rgba(240,168,72,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); };
  rule(); y += fs * 1.4;
  const S = MAPA.sel, nf = `800 ${Math.round(fs * 1.2)}px Inter, sans-serif`, mf = `600 ${Math.max(mapaMin(), Math.round(fs * 0.82))}px Inter, sans-serif`;
  const kf = `600 ${Math.max(mapaMin(), Math.round(fs * 0.75))}px Inter, sans-serif`, keys = [`Tab / Shift+Tab — następne / poprzednie miejsce · klik w znaczek — wybierz`,
    `M albo Esc — zamknij · co jeszcze jest w grze: menu (Esc) → JAK GRAĆ → CO JEST W GRZE`];
  if (typeof OKOV === 'object' && OKOV && OKOV.on) keys.push(`Oko: klik w mapę — kamera tam · Enter — do wybranego · Spacja — nade mnie${guest ? ' · gość: bez T' : ''}`);
  const kl = keys.flatMap((k) => mapaWrap(k, w, kf)), keyH = kl.length * fs * 0.95 + fs * 0.6, yEnd = p.y + p.h - pad - keyH, K = mapaLegendKinds(), legHead = fs * 2.0;
  let leg = null;
  if (S) { const R = mapaKind(S.kind), L2 = mapaTabList(), i = L2.findIndex((q) => q.id === S.id), area = mapaArea(S.x, S.y);
    R.ik(g, x + fs * 0.6, y - fs * 0.38, fs * 0.62); const nm = S.full || S.name, nw = w - fs * 1.6 - mapaTW(mf, `${L2.length}/${L2.length}`) - fs * 0.5;
    const nl0 = mapaWrap(nm.charAt(0).toUpperCase() + nm.slice(1), nw, nf), nl = nl0.slice(0, 2); if (nl0.length > 2) nl[1] = mapaFit(nl0.slice(1).join(' '), nw, nf);
    text(`${i + 1}/${L2.length}`, x + w, y, mf, MAPAR.muted, 'right');
    nl.forEach((s, k) => text(s, x + fs * 1.6, y + k * fs * 1.3, nf, MAPAR.ink, 'left', nw)); y += (nl.length - 1) * fs * 1.3 + fs * 1.25;
    const meta = [(S.full || S.name).toLowerCase().startsWith(R.nazwa.toLowerCase()) ? '' : R.nazwa, area ? 'dzielnica ' + area : ''].filter(Boolean).join(' · ') || R.nazwa;
    for (const s of [...mapaWrap(meta, w, mf), ...mapaWrap(mapaDist(S), w, mf)]) { text(s, x, y, mf, MAPAR.muted); y += fs * 1.1; } y += fs * 0.35;
    const co = mapaCo(S, R), jak = mapaTxt(R.jak, S), bf0 = Math.round(fs * 0.92), lines = (bs) => { const f = `500 ${bs}px Inter, sans-serif`;
      const a = mapaWrap(co, w, f), b = mapaWrap(jak, w, f); return { f, a, b, h: (a.length + b.length) * bs * 1.32 + bs * 0.55 }; };
    let B = lines(bf0); leg = mapaLegFit(K, w, yEnd - y - B.h - legHead, fs, guest);   // (the words at their own size, the legend whole in what is left)
    for (let bs = bf0 - 1; !leg.all && bs >= mapaMin(); bs--) { const B2 = lines(bs), L3 = mapaLegFit(K, w, yEnd - y - B2.h - legHead, fs, guest); if (L3.all) { B = B2; leg = L3; } }
    if (!leg.all) for (let bs = bf0; bs >= mapaMin(); bs--) { B = lines(bs); if (y + B.h <= yEnd) break; }   // (the legend cannot be whole: the words at the largest size that fits)
    let rows = [...B.a.map((s) => [s, MAPAR.ink]), null, ...B.b.map((s) => [s, '#e8dcc4'])], bs = +(/(\d+)px/.exec(B.f) || [0, 12])[1];
    const room = Math.floor((yEnd - y) / (bs * 1.32));
    if (rows.length - 1 > room) { rows = rows.filter(Boolean).slice(0, Math.max(1, room)); rows[rows.length - 1] = [mapaFit(rows[rows.length - 1][0] + ' …', w, B.f), rows[rows.length - 1][1]]; }
    for (const r of rows) { if (!r) { y += bs * 0.55; continue; } text(r[0], x, y, B.f, r[1]); y += bs * 1.32; }   // (a silly small screen only: cut, and said so)
    leg = mapaLegFit(K, w, yEnd - y - legHead, fs, guest);
  } else { text('Na tej planszy nie ma miejsc do wybrania.', x, y, mf, MAPAR.muted); y += fs * 1.3; leg = mapaLegFit(K, w, yEnd - y - legHead, fs, guest); }
  y += fs * 0.3; rule(); y += fs * 1.2; text('LEGENDA — co jest teraz na mapie', x, y, cf, MAPAR.head); y += fs * 0.5;
  const { rf, cols, cw: cw2, gap } = leg, lf = `600 ${rf}px Inter, sans-serif`, per = Math.max(1, leg.n), pages = leg.all ? 1 : Math.ceil(K.length / per);
  const pg = ((MAPA.legPage | 0) % pages + pages) % pages, shown = K.slice(pg * per, pg * per + per), rowsN = Math.ceil(Math.max(1, shown.length + !leg.all) / cols);
  MAPA.legPages = pages; MAPA.rects.more = null;   // (a small screen: the legend in pages — a tap on „dalej” or PgDn turns it; nothing hidden for good)
  const cell = (i) => [x + Math.floor(i / rowsN) * (cw2 + gap), y + ((i % rowsN) + 1) * rf * 1.5];   // (down the columns, then across)
  shown.forEach((k, i) => { const R = mapaKind(k), [cx, cy] = cell(i), gray = guest && k === 'skrzynka';
    R.ik(g, cx + rf * 0.6, cy - rf * 0.35, rf * 0.62); text(leg.name(k), cx + rf * 1.5, cy, lf, gray ? MAPAR.gray : MAPAR.ink, 'left', cw2 - rf * 1.6); });
  if (!leg.all) { const [cx, cy] = cell(shown.length); text(`… dalej ${pg + 1}/${pages} · ${tap ? 'stuknij' : 'PgDn'}`, cx + rf * 1.5, cy, lf, MAPAR.head, 'left', cw2 - rf * 1.6);
    const mh = Math.max(rf * 1.5, tap); MAPA.rects.more = { x: cx + ox, y: cy - rf * 0.45 - mh / 2, w: cw2, h: mh }; }   // (a phone: no PgDn; its tap 44 px tall)
  y = yEnd + fs * 0.3; rule(); y += fs * 1.05; for (const s of kl) { text(s, x, y, kf, MAPAR.muted); y += fs * 0.95; }
  g.restore(); MAPA.rects.panel = { x: p.x + ox, y: p.y, w: p.w, h: p.h }; MAPA.texts = T; MAPA.leg = { ...leg, pg, shown }; return T; }
function mapaDraw(c, v, r, t) {   // view_minimap.js drawMinimap, the whole map: its words and the panel (the map's box v came from mapaLayout)
  v.Wd = c.Wd; v.Hd = c.Hd; mapaSel(); mapaOnMap(v, r, t); return mapaPanel(c, mapaLayout(c.Wd, c.Hd)); }
// ---- JAK GRAĆ → CO JEST W GRZE (view_title.js, the page after the keys): the rows the whole map's lines used to announce (D924) —
// each module's jak_RANK_name() (view_mapa.js jakRows) and the map's own row; two columns in a readable font, ↑ ↓ when they run past the screen
function jakAll() { return jakLab([{ t: 'Mapa (M)', d: 'cała plansza na wysokość ekranu; Tab i Shift+Tab albo klik w znaczek wybierają miejsce — z boku jego nazwa, dzielnica, '
  + 'odległość i co tam zrobić, pod spodem legenda tego, co widać. W Oku (F2) klik w mapę przenosi kamerę, Spacja wraca nad Ciebie.' }, ...jakRows()]); }
const jakLab = (R) => (typeof napis === 'function' ? R.map((r) => ({ t: napis(r.t), d: napis(r.d) })) : R);   // zui4 (D1053, U-14): no „(Z320)”, „(?kultura=1)”
function jakDraw(c, CW, CH, top, st) {   // → the rows drawn (the test reads it)
  const R = jakAll(), fs = Math.max(13, Math.min(30, Math.round(CH / 52))), pad = fs, cols = CW > CH * 1.2 ? 2 : 1, cw = (CW - pad * (cols + 1)) / cols;
  const hf = `800 ${Math.round(fs * 1.05)}px Inter, sans-serif`, bf = `500 ${fs}px Inter, sans-serif`, y0 = Math.max(top - fs * 2, CH * 0.3), y1 = CH - fs * 4.5;
  st.top = Math.max(0, Math.min(R.length - 1, st.top | 0)); c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = 'rgba(14,10,8,0.82)'; c.fillRect(pad / 2, y0 - fs * 2.2, CW - pad, y1 - y0 + fs * 3.4);
  c.font = hf; c.fillStyle = '#ffb347'; c.fillText('CO JEST W GRZE — to, co dawniej stało pod mapą', pad, y0 - fs * 0.7);
  let col = 0, y = y0 + fs, n = 0;
  for (const r of R.slice(st.top)) { const L = mapaWrap(r.d, cw, bf), h = fs * 1.35 + L.length * fs * 1.25 + fs * 0.5;
    if (y + h > y1) { if (++col >= cols) break; y = y0 + fs; } const x = pad + col * (cw + pad);
    c.font = hf; c.fillStyle = '#ffd896'; c.fillText(r.t, x, y); c.font = bf; c.fillStyle = '#f3e6cc'; L.forEach((s, i) => c.fillText(s, x, y + fs * 1.35 + i * fs * 1.25)); y += h; n++; }
  st.more = st.top + n < R.length; c.fillStyle = '#ff9a3a'; c.textAlign = 'center';
  const hint = `← KLAWISZE (dotknij z lewej) · ${st.more || st.top ? '↑ ↓ więcej (dotknij z prawej) · ' : ''}ENTER ALBO ESC — WRÓĆ`;
  let hs = fs; for (; hs > mapaMin(); hs--) { c.font = `700 ${hs}px Inter, sans-serif`; if (c.measureText(hint).width <= CW - pad * 2) break; }   // (smaller, never squeezed)
  c.font = `700 ${hs}px Inter, sans-serif`; c.fillText(hint, CW / 2, y1 + fs * 1.6); c.restore(); return n; }
