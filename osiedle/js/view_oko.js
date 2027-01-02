// @furki rank=2041 view
// furki — M1 „Oko” (docs/plan-mechaniki.md §3 M1; D552–D555, OWN), the page's side. Z356 (Michał 22.12: „Tryb podglądu »free look« lub
// »free view« bym mógł sprawdzać i inspektować miasto”): F2 takes the camera off you — the arrows or WASD fly it over the whole board (Shift
// faster, the mouse drags it), − and = (or the wheel) zoom through the whole ladder of view_zoomout.js; F2 again gives the camera back. Solo and
// on the host its eye wakes the town where it looks (oko.js, decision 6); on a network guest it is a view only, and the legend says so.
// Z367 (Michał 22.12: kliknięcie w obszar → współrzędne + zrzut ekranu + komentarz → trafia do mnie, „jak modal F2 ze starego projektu”): in
// the free camera a click says what is under the pointer (oko.js okoPick: the roof, the platform, the ship's deck, the flyover, a wall — not only
// the ground), a double click opens the report: the picture with the spot marked, the point (x, y, z, the layer, what lies there) and one
// comment; „＋ Dodaj ujęcie” goes back to the camera for the next spot — up to 8 in one report. WYŚLIJ goes, as uwagi.js's remarks (Z172), to the
// lab's remarks server on this computer (experiments/uwagi_server.mjs; the address is uwagi.js's uwagiUrl, none here); with none it waits in this
// browser and goes the next time the page opens (never to any other host); one the server refuses (400, 413) is shown refused with its reason and
// never sent again (D558). „wysłane / czeka: N” in the legend and the window, and how many waiting shots lost their pictures to a full browser
// store (D559). „Pobierz zgłoszenie” saves ONE file — the JSON with the pictures inside — which the session splits: uwagi_server.mjs --split (D557).
// D556: with uwagi.js's channel off (UWAGI.on false — the public preview, publish_preview.mjs T4) nothing is ever posted or flushed: the window
// offers only „Pobierz”. D560: the corner map and the district's name follow the camera (view_minimap.js miniAt); F2 is refused on the split
// screen. D561: while a ride is recorded (?rec=1) the legend warns it will not play back the same; the wheel's steps are rate-limited.
// Own (plan's pins): your earlier reports are pins with their number on the board in the free camera — green sent, amber waiting, grey refused.
// T (solo only, as in the old project): you are moved under the crosshair. View only, apart from okoSet (the eye) and T.
const OKOV = { on: false, x: 0, y: 0, keys: new Set(), t: 0, pxs: 620, fast: 3, drag: null, pick: null, draft: null, ui: null, flushed: false,
  st: { czeka: 'furki.oko.czeka', pins: 'furki.oko.pinezki', sent: 'furki.oko.wyslane' }, keepShots: 3, shotW: 960, shotQ: 0.72,
  wheel: { acc: 0, at: -1e9, last: -1e9, step: 100, gap: 150, idle: 400 }, fold: 6000, since: 0, full: false };   // (fold: U-29)   // D561: a zoom step per 100 px of wheel, at most one per 150 ms
const OKOKEYS = { pan: { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] },
  eat: new Set(['Space', 'KeyE', 'Enter', 'KeyF', 'ControlLeft', 'ControlRight', 'KeyX', 'KeyZ', 'KeyH', 'KeyQ', 'KeyK', 'KeyR', 'ShiftLeft', 'ShiftRight',
    'AltRight', 'Slash', 'Period', 'Comma', 'KeyT', 'KeyU']) };   // (B stays the radio's: z165)
function okoRole() {   // 'gosc' — a network guest's picture of the host's town; 'solo' — the sandbox's own page (ui.js); else the host of a room
  return typeof W === 'object' && W && W.byNid ? 'gosc' : typeof simTick === 'function' ? 'solo' : 'gospodarz'; }
const okoChannel = () => typeof UWAGI === 'object' && !!UWAGI && UWAGI.on === true;   // D556: uwagi.js's channel (off in the preview: only „Pobierz”)
const okoSplit = () => typeof SPLIT === 'object' && !!SPLIT && !!SPLIT.on;   // D560: ui.js's split screen — no free camera there
const okoBoard = () => (typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.id : 'osiedle');   // the board's id (map_registry.js; z233: no CITY test here)
const okoRec = () => typeof RECR !== 'undefined' && !!RECR;   // D561: ui.js's recording (?rec=1)
function okoTell(t) { if (typeof event === 'function' && typeof W === 'object' && W && W.players) event(W, 'door', t, W.players[0].id); }   // (the game's strip: Oko is off)
function okoToggle(on) {
  if (on === OKOV.on) return; if (on && okoSplit()) { okoTell('Oko (F2) nie działa na podzielonym ekranie — wyłączasz drugiego gracza i wciskasz F2 jeszcze raz.'); return; }
  OKOV.on = on; OKOV.keys.clear(); OKOV.drag = null; OKOV.pick = null; OKOV.t = 0; OKOV.since = okoNow(); OKOV.full = false;
  if (on) { const v = typeof lastView === 'object' && lastView ? lastView : null, q = typeof W === 'object' && W ? posOf(W) : { x: 0, y: 0 };
    OKOV.x = v ? v.cx : q.x; OKOV.y = v ? v.cy : q.y; if (typeof keys === 'object' && keys && keys.clear) keys.clear();   // (ui.js: the keys held stop the player)
    if (!OKOV.flushed) okoFlushNow(); if (okoRec() && OKO.on && okoRole() !== 'gosc') okoSay('Nagrywasz przejazd: z Okiem nie odtworzy się tak samo.'); }
  else if (typeof W === 'object' && W) okoOff(W); }
// ---- the reports' queue: pure on a storage and a sender (mech_oko_test runs it on its own)
function okoQ(st, k, d) { try { const v = st.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function okoQPut(st, k, v) { try { st.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
function okoKeep(st, L) {   // the waiting reports, the pictures of the oldest dropped first while the browser's store is too small (each marked bez) → { ok, bez }
  let bez = 0; for (let i = 0; i <= L.length; i++) { if (okoQPut(st, OKOV.st.czeka, L)) return { ok: true, bez }; const q = L[i];
    if (q) for (const u of q.ujecia || []) if (u.jpeg) { u.jpeg = null; u.bez = 1; bez++; } }
  return { ok: false, bez }; }
function okoPin(st, p, state) {   // the report's pins (its first shot's place; the board)
  const P = okoQ(st, OKOV.st.pins, []), u = (p.ujecia || [])[0]; if (!u) return P; const i = P.findIndex((q) => q.t === p.t);
  if (i >= 0) P[i].st = state; else P.push({ n: P.length + 1, t: p.t, x: u.x, y: u.y, z: u.z, plansza: p.plansza, st: state });
  okoQPut(st, OKOV.st.pins, P.slice(-60)); return P; }
function okoSend(p, post, st) {   // → Promise of { st: 'wysłane' | 'czeka' | 'odrzucone' (why) | 'przepadło' | 'wyłączone', bez, mine }
  if (!okoChannel()) return Promise.resolve({ st: 'wyłączone', bez: 0, mine: false });   // D556: the preview — never posted, never queued
  return post(p).then(() => { okoQPut(st, OKOV.st.sent, okoQ(st, OKOV.st.sent, 0) + 1); okoPin(st, p, 'wysłane'); return { st: 'wysłane', bez: 0, mine: false }; },
    (e) => { if (e && e.odrzucone) { okoPin(st, p, 'odrzucone'); return { st: 'odrzucone', why: e.why, bez: 0, mine: false }; }   // D558: not queued
      const L = okoQ(st, OKOV.st.czeka, []); L.push(p); const k = okoKeep(st, L), mine = (p.ujecia || []).some((u) => u.bez);
      if (!k.ok) return { st: 'przepadło', bez: k.bez, mine: true }; okoPin(st, p, 'czeka'); return { st: 'czeka', bez: k.bez, mine }; }); }
function okoFlush(post, st) {   // the waiting ones, once more (the page's start, the camera's first F2): → Promise of { went, odrz: [the server's reasons] }
  const L = okoQ(st, OKOV.st.czeka, []); if (!L.length || !okoChannel()) return Promise.resolve({ went: 0, odrz: [] });
  return Promise.allSettled(L.map((p) => post(p))).then((R) => { const no = (j) => R[j].status === 'rejected' && !!R[j].reason && !!R[j].reason.odrzucone;
    const left = L.filter((_, j) => R[j].status !== 'fulfilled' && !no(j)), went = R.filter((r) => r.status === 'fulfilled').length, odrz = [];
    const now = okoQ(st, OKOV.st.czeka, []), added = now.filter((q) => !L.some((p) => p.t === q.t));   // (one queued meanwhile — a WYŚLIJ during the flush — stays)
    okoKeep(st, left.concat(added)); okoQPut(st, OKOV.st.sent, okoQ(st, OKOV.st.sent, 0) + went);
    L.forEach((p, j) => { if (R[j].status === 'fulfilled') okoPin(st, p, 'wysłane'); else if (no(j)) { okoPin(st, p, 'odrzucone'); odrz.push(R[j].reason.why); } });
    return { went, odrz }; }); }
const okoCounts = (st) => { const L = okoQ(st, OKOV.st.czeka, []);   // bez: the waiting shots whose pictures the full store took (D559)
  return { sent: okoQ(st, OKOV.st.sent, 0), czeka: L.length, bez: L.reduce((n, p) => n + (p.ujecia || []).filter((u) => u.bez).length, 0) }; };
function okoPost(p) {   // uwagi.js's way (uwagiUrl: the remarks server on this computer — nothing to any other host); 400 / 413: refused — { odrzucone, why }
  return fetch(uwagiUrl(location), { method: 'POST', body: JSON.stringify(p), headers: { 'Content-Type': 'text/plain' } }).then((r) => { if (r.ok) return r.json();
    if (r.status !== 400 && r.status !== 413) return Promise.reject(new Error('HTTP ' + r.status));   // (no remarks server there: 404, 501 — it waits)
    return Promise.resolve(r.json()).catch(() => null).then((j) => Promise.reject(Object.assign(new Error('HTTP ' + r.status),
      { odrzucone: true, status: r.status, why: (j && j.why) || (r.status === 413 ? 'za duże' : 'zła treść') }))); }); }
const okoStore = () => (typeof localStorage === 'object' && localStorage ? localStorage : { getItem: () => null, setItem: () => { throw new Error('none'); } });
function okoFlushNow() { OKOV.flushed = true; if (!okoChannel() || typeof fetch !== 'function') return;   // D556: the preview never flushes
  okoFlush(okoPost, okoStore()).then((r) => { const t = [r.went ? `✓ Wysłane zaległe zgłoszenia: ${r.went}.` : '',
    r.odrz.length ? `✗ Serwer uwag odrzucił zaległe: ${r.odrz.length} (${[...new Set(r.odrz)].join(', ')}) — nie będą ponawiane.` : ''].filter(Boolean).join(' ');
    if (t) okoSay(t); }); }
// ---- a report: the shots and one comment
function okoPora() {   // (Z461: with the uncle's jump of the clock, W.dayOff)
  const h = typeof hourOf === 'function' && typeof W === 'object' && W ? hourOf(W.cycle + (W.dayOff || 0)) : 12; return h >= 21 || h < 5 ? 'noc' : h >= 17 ? 'zmierzch' : h < 8 ? 'świt' : 'dzień'; }
function okoPayload(d, text, o = {}) {   // the plan's shape (M1 „Wiersz”), plus text/scena for the remarks server
  const ver = o.ver || (typeof document === 'object' && document && (document.title.match(/v\d+/) || [null])[0]) || null, t = o.t || new Date().toISOString();
  return { scena: 'oko', zg: ['Z367', 'Z356'], text: String(text).slice(0, OKOZG.text), tekst: String(text).slice(0, OKOZG.text), plansza: okoBoard(),
    wersja: ver, pora: o.pora || okoPora(), rola: o.rola || okoRole(), cycle: typeof W === 'object' && W ? W.cycle : null, t,
    ujecia: d.slice(0, OKOZG.max).map((u) => ({ x: u.x, y: u.y, z: u.z, warstwa: u.warstwa, nazwa: u.nazwa, pod: u.pod, kamera: u.kamera, jpeg: u.jpeg || null })) }; }
function okoShot(sx, sy) {   // the picture now with the spot ringed, a JPEG no wider than shotW
  try { const s = Math.min(1, OKOV.shotW / (cv.width || 1)), o = document.createElement('canvas'); o.width = Math.round(cv.width * s); o.height = Math.round(cv.height * s);
    const c = o.getContext('2d'), src = typeof pixShotSource === 'function' ? pixShotSource() || cv : cv;   // (Z467: the GPU's picture too)
    c.drawImage(src, 0, 0, o.width, o.height); c.strokeStyle = '#ff3b30'; c.lineWidth = 3; c.beginPath(); c.arc(sx * s, sy * s, 18, 0, 2 * Math.PI); c.stroke();
    return o.toDataURL('image/jpeg', OKOV.shotQ); } catch (e) { return null; } }
function okoAt(sx, sy) {   // the screen point → the world's point and what lies there
  const V = lastView; if (!V) return null; const p = okoPick(V, sx, sy); p.pod = okoUnder(W, p); return p; }
function okoAdd(sx, sy) {   // a double click: one more shot in the report (a new one if none), then its window
  const p = okoAt(sx, sy); if (!p) return; if (!OKOV.draft) OKOV.draft = { shots: [], text: '' };
  if (OKOV.draft.shots.length >= OKOZG.max) { okoOpen(); okoSay(`Już ${OKOZG.max} ujęć — wyślij to zgłoszenie albo pobierz je.`); return; }
  OKOV.draft.shots.push({ ...p, kamera: { x: Math.round(OKOV.x * 100) / 100, y: Math.round(OKOV.y * 100) / 100, zoom: typeof zoomName === 'function' ? zoomName() : null },
    jpeg: okoShot(sx, sy) }); okoOpen(); }
// ---- the window
function okoUI() {
  if (OKOV.ui || typeof document !== 'object' || !document || !document.body) return OKOV.ui; const css = document.createElement('style');
  css.textContent = '#oko-m{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,7,5,.55);z-index:60}#oko-m[hidden]{display:none}'
    + '#oko-m .b{background:#1d1610;color:#f1e8d8;border:2px solid #ffb347;max-width:46rem;width:94vw;padding:.8rem 1rem;font:15px system-ui,sans-serif;box-shadow:0 6px 24px #000c}'
    + '#oko-m h3{margin:.1rem 0 .5rem;color:#ffb347;font-size:1.1rem}#oko-m .s{display:flex;flex-wrap:wrap;gap:.4rem;max-height:40vh;overflow:auto}'
    + '#oko-m figure{margin:0;width:10.5rem;font-size:11px;color:#d9c7a8}#oko-m img{width:100%;display:block;border:1px solid #6b5a3e}'
    + '#oko-m textarea{width:100%;height:4.5rem;margin:.5rem 0;font:14px system-ui,sans-serif;background:#211a12;color:#f1e8d8;border:1px solid #6b5a3e}'
    + '#oko-m button{font:inherit;padding:.35rem .7rem;margin:.15rem .3rem .15rem 0;cursor:pointer}#oko-m .go{background:#ffb347;color:#14100c;border:0;font-weight:700}'
    + '#oko-m .st{font-size:13px;color:#ffcf8a;min-height:1.2em}';
  const m = document.createElement('div'); m.id = 'oko-m'; m.hidden = true;
  m.innerHTML = '<div class="b" role="dialog" aria-label="Zgłoszenie z Oka"><h3>Zgłoszenie dla Claude’a (Oko, F2)</h3><div class="s"></div>'
    + '<textarea maxlength="2000" placeholder="Co jest nie tak w tych miejscach? Jeden komentarz do wszystkich ujęć — Enter wysyła, Shift+Enter nowa linia, Esc zamyka okno"></textarea>'
    + '<div><button type="button" class="add">＋ Dodaj ujęcie</button><button type="button" class="go">WYŚLIJ</button><button type="button" class="dl">Pobierz zgłoszenie</button>'
    + '<button type="button" class="no">Odrzuć</button></div><div class="st" role="status"></div></div>';
  document.head.appendChild(css); document.body.appendChild(m); const q = (s) => m.querySelector(s), ta = q('textarea');
  OKOV.ui = { m, shots: q('.s'), ta, st: q('.st'), add: q('.add'), go: q('.go'), h: q('h3') };
  ta.addEventListener('input', () => { if (OKOV.draft) OKOV.draft.text = ta.value; });
  ta.addEventListener('keydown', (e) => { if (e.code === 'Escape') { okoClose(); e.preventDefault(); }
    else if (e.code === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); okoGo(); } });
  q('.add').addEventListener('click', () => { okoClose(); okoSay('Dwuklik w następne miejsce dokłada ujęcie do tego zgłoszenia.'); });
  q('.go').addEventListener('click', okoGo); q('.dl').addEventListener('click', () => { if (OKOV.draft) okoDownload(okoPayload(OKOV.draft.shots, ta.value.trim() || '(bez komentarza)')); });
  q('.no').addEventListener('click', () => { OKOV.draft = null; okoClose(); });
  return OKOV.ui; }
function okoOpen() { const U = okoUI(); if (!U || !OKOV.draft) return; const D = OKOV.draft; U.shots.replaceChildren(...D.shots.map((u, i) => { const f = document.createElement('figure');
    const im = document.createElement('img'); if (u.jpeg) im.src = u.jpeg; im.alt = `ujęcie ${i + 1}`; const c = document.createElement('figcaption');
    c.textContent = `${i + 1}. x ${u.x} · y ${u.y} · z ${u.z} · ${u.warstwa}${u.nazwa ? ' (' + u.nazwa + ')' : ''} · pod: ${u.pod.rodzaj} ${u.pod.id}`; f.append(im, c); return f; }));
  const ch = okoChannel(); U.h.textContent = ch ? 'Zgłoszenie dla Claude’a (Oko, F2)' : 'Zgłoszenie z Oka (F2) — do pobrania'; U.go.hidden = !ch; U.go.disabled = !!D.done;
  U.ta.value = D.text || ''; U.add.disabled = !!D.done || D.shots.length >= OKOZG.max; U.add.textContent = `＋ Dodaj ujęcie (${D.shots.length}/${OKOZG.max})`;
  U.ta.placeholder = 'Co jest nie tak w tych miejscach? Jeden komentarz do wszystkich ujęć — Enter ' + (ch ? 'wysyła' : 'pobiera plik') + ', Shift+Enter nowa linia, Esc zamyka okno';
  okoStatus(D.done || null); U.m.hidden = false; U.ta.focus(); }
function okoClose() { const U = OKOV.ui; if (U) { U.m.hidden = true; U.ta.blur(); } if (OKOV.draft && OKOV.draft.done) OKOV.draft = null;   // (a report already queued or refused)
  if (typeof cv === 'object' && cv && cv.focus) cv.focus(); }
function okoStatus(t) { const U = OKOV.ui; if (!U) return; const n = okoCounts(okoStore());
  U.st.textContent = (t ? t + ' · ' : '') + (okoChannel() ? `wysłane: ${n.sent} · czeka: ${n.czeka}` + (n.bez ? ` · ${n.bez} czekających ujęć bez zrzutu (zabrakło miejsca w przeglądarce)` : '')
    : 'na tej stronie zgłoszenie nie wysyła się nigdzie — „Pobierz zgłoszenie” zapisuje jeden plik (komentarz, punkty i zrzuty), który możesz przesłać dowolną drogą'); }
function okoGo() { const U = OKOV.ui, D = OKOV.draft; if (!U || !D || D.done) return; const text = U.ta.value.trim();
  if (!okoChannel()) { okoDownload(okoPayload(D.shots, text || '(bez komentarza)')); return; }   // D556: the preview — Enter saves the file
  if (!text) { okoStatus('Pusto — wpisz komentarz'); return; }
  const p = okoPayload(D.shots, text); U.go.disabled = true; okoStatus('Wysyłam…');
  okoSend(p, okoPost, okoStore()).then((r) => { U.go.disabled = false; const lost = r.bez ? ` Magazyn przeglądarki jest pełny: ${r.bez} ujęć czekających zgłoszeń straciło zrzuty`
      + (r.mine ? ', także to — pobierz je, by mieć zrzuty.' : ' (zostały punkty i komentarz).') : '';
    if (r.st === 'wysłane') { OKOV.draft = null; okoClose(); okoSay('✓ Zgłoszenie wysłane — dzięki!'); return; }
    if (r.st === 'czeka' && !r.mine) { OKOV.draft = null; okoClose(); okoSay('✗ Serwer uwag nie odpowiada — zgłoszenie czeka w przeglądarce (wyśle się przy następnym otwarciu); możesz je też pobrać.' + lost); return; }
    D.done = r.st === 'odrzucone' ? `✗ Serwer uwag odrzucił zgłoszenie: ${r.why} — nie wyślę go ponownie; „Pobierz zgłoszenie” zapisze je w pliku`
      : r.st === 'przepadło' ? '✗ Nie wysłane i nie zapisane (brak miejsca w przeglądarce) — pobierz je'
      : '✗ Serwer uwag nie odpowiada — zgłoszenie czeka w przeglądarce, ale bez zrzutów:' + lost;
    okoOpen(); okoSay(D.done); }); }
function okoFile(p) {   // D557: „Pobierz” — ONE file, the report's JSON with each shot's JPEG inside (base64); node experiments/uwagi_server.mjs --split <file> splits it
  const stamp = String(p.t).replace(/[-:]/g, '').replace(/\..*$/, ''); return { name: `furki-zgloszenie-${p.plansza}-${stamp}.json`, text: JSON.stringify(p) }; }
function okoDownload(p) { const f = okoFile(p), a = document.createElement('a'), href = URL.createObjectURL(new Blob([f.text], { type: 'application/json' }));
  a.href = href; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  if (typeof setTimeout === 'function' && URL.revokeObjectURL) setTimeout(() => URL.revokeObjectURL(href), 30000);
  okoStatus('Pobrane: ' + f.name + ' (jeden plik, zrzuty w środku)'); return f.name; }
function okoSay(t) { OKOV.say = { t, at: typeof performance === 'object' ? performance.now() : 0 }; okoStatus(t); }
// ---- the keys and the mouse
function okoTeleport() {   // T, solo only: you (and your car, when you are in it and the spot is on the ground) under the crosshair
  const V = lastView; if (!V || okoRole() !== 'solo') return; const p = okoPick(V, V.Wd / 2, V.Hd / 2), P = W.players[0];
  if (P.foot) { const f = P.foot; f.x = p.x; f.y = p.y; f.stair = null; f.swim = null; f.climb = null; f.fall = null; f.z = 0;
    f.roof = ['dach', 'peron', 'pokład'].includes(p.warstwa) && onRoofAt(p.x, p.y, 0) ? ROOFNET : null; }
  else if (p.z === 0 && p.warstwa !== 'woda') Object.assign(P.car.st, { x: p.x, y: p.y, v: 0 });
  else { okoSay('Autem tylko na ziemię — wysiądź (wyłącz Oko, E) albo wskaż ulicę.'); return; }
  event(W, 'door', `Oko: przeniesiony pod celownik (${p.x}, ${p.y}, ${p.warstwa})`); prevPose = null; okoToggle(false); }
function okoKey(e) {
  const t = e.target || {}; if (/INPUT|SELECT|TEXTAREA/.test(t.tagName || '') && t.type !== 'checkbox') return;
  if (typeof TITLE === 'object' && TITLE && TITLE.shown) return;
  if (e.code === 'F2') { if (!e.repeat) okoToggle(!OKOV.on); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (!OKOV.on) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (typeof edytKey === 'function' && edytKey(e)) { stop(); return; }   // Z368 (zedyt, D723): the board's editor inside Oko (view_edytor.js) — its keys first
  if (OKOKEYS.pan[e.code]) { OKOV.keys.add(e.code); stop(); return; }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { OKOV.keys.add('Shift'); stop(); return; }
  if (e.code === 'KeyT' && !e.repeat && okoRole() === 'solo') { okoTeleport(); stop(); return; }
  if (e.code === 'Enter' && OKOV.draft && !e.repeat) { okoOpen(); stop(); return; }
  if (e.code === 'KeyH' && !e.repeat) { OKOV.full = !OKOV.full; OKOV.since = okoNow(); stop(); return; }   // U-29: the whole frame again (it folds after 6 s)
  if (OKOKEYS.eat.has(e.code)) stop(); }
function okoKeyUp(e) { if (OKOKEYS.pan[e.code]) OKOV.keys.delete(e.code); if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') OKOV.keys.delete('Shift'); }
function okoXY(e) { const r = cv.getBoundingClientRect(), k = cv.width / (r.width || 1); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
function okoMouse(e) {
  if (!OKOV.on || okoUIOpen()) return; const [sx, sy] = okoXY(e), V = lastView; e.stopPropagation();
  if (e.type !== 'mousemove' && e.type !== 'wheel' && typeof mapaAte === 'function' && mapaAte(performance.now())) { OKOV.drag = null; return; }   // (zmapa: a press on a map moved the camera — U-20)
  if (typeof edytMouse === 'function' && edytMouse(e, sx, sy)) { e.preventDefault(); return; }   // Z368 (D723): the editor picks, drags, puts (else the camera's)
  if (e.type === 'mousedown' && e.button === 0) OKOV.drag = { sx, sy, x: OKOV.x, y: OKOV.y, moved: false };
  else if (e.type === 'mousemove' && OKOV.drag && e.buttons === 0) OKOV.drag = null;   // (the button let go outside the window)
  else if (e.type === 'mousemove' && OKOV.drag && V) { const D = OKOV.drag; if (Math.hypot(sx - D.sx, sy - D.sy) > 4) D.moved = true;
    if (D.moved) { OKOV.x = D.x - (sx - D.sx) / V.sc; OKOV.y = D.y + (sy - D.sy) / V.sc; okoClamp(); } }
  else if (e.type === 'mouseup') { const D = OKOV.drag; OKOV.drag = null; if (D && !D.moved) { const p = okoAt(sx, sy); if (p) OKOV.pick = p; } }
  else if (e.type === 'dblclick') { okoAdd(sx, sy); e.preventDefault(); }
  else if (e.type === 'wheel') { const k = okoWheel(e.deltaY, e.deltaMode, typeof performance === 'object' ? performance.now() : 0);
    if (k && typeof zoomStep === 'function') zoomStep(k); e.preventDefault(); } }
function okoWheel(dy, mode, now) {   // D561: → the zoom step (−1, 0, 1); 100 px of wheel a step, at most one per 150 ms — a trackpad's swipe no longer runs the whole ladder
  const H = OKOV.wheel, d = dy * (mode === 1 ? 33 : mode === 2 ? 800 : 1); if (now - H.last > H.idle || Math.sign(d) !== Math.sign(H.acc)) H.acc = 0; H.last = now; H.acc += d;
  if (Math.abs(H.acc) < H.step || now - H.at < H.gap) return 0; const k = H.acc > 0 ? 1 : -1; H.acc = 0; H.at = now; return k; }
function okoDragEnd() { OKOV.drag = null; }   // a mouseup outside the canvas (the canvas's own stops at the canvas)
const okoUIOpen = () => !!OKOV.ui && !OKOV.ui.m.hidden;
const okoNow = () => (typeof performance === 'object' ? performance.now() : 0);
function okoClamp() { OKOV.x = Math.max(0, Math.min(WW, OKOV.x)); OKOV.y = Math.max(0, Math.min(WH, OKOV.y)); }
if (typeof window === 'object' && window && typeof window.addEventListener === 'function') { window.addEventListener('keydown', okoKey, true); window.addEventListener('keyup', okoKeyUp, true);
  window.addEventListener('blur', () => { OKOV.keys.clear(); okoDragEnd(); }); window.addEventListener('mouseup', okoDragEnd); }
if (typeof cv === 'object' && cv && typeof cv.addEventListener === 'function') for (const t of ['mousedown', 'mousemove', 'mouseup', 'dblclick', 'wheel']) cv.addEventListener(t, okoMouse,
  { capture: true, passive: false });
if (typeof document === 'object' && document && typeof location === 'object' && !/[?&](test|scena)=/.test(location.search || '')) setTimeout(okoFlushNow, 1500);   // the waiting ones
// ---- each frame: the flight, the eye, the legend, the crosshair, the pins
function okoFrame(c) {   // the flight by the keys held (pixels a second, so the same on the screen at every zoom), then the eye
  const now = typeof performance === 'object' ? performance.now() : 0, dt = OKOV.t ? Math.min(0.1, (now - OKOV.t) / 1000) : 0; OKOV.t = now; let dx = 0, dy = 0;
  for (const k of OKOV.keys) { const d = OKOKEYS.pan[k]; if (d) { dx += d[0]; dy += d[1]; } }
  if ((dx || dy) && c.sc) { const v = OKOV.pxs * (OKOV.keys.has('Shift') ? OKOV.fast : 1) * dt / c.sc, n = Math.hypot(dx, dy); OKOV.x += dx / n * v; OKOV.y += dy / n * v; okoClamp(); }
  if (okoRole() !== 'gosc' && typeof W === 'object' && W) okoSet(W, OKOV.x, OKOV.y); }
function okoLines() {   // the legend's lines: the keys, what the camera does to the town here, a recording's warning, the reports' state (mech_oko_test reads them)
  const n = okoCounts(okoStore()), role = okoRole(), D = OKOV.draft, ch = okoChannel(), live = role !== 'gosc' && OKO.on;
  const now = D ? ` · w toku ${D.shots.length}/${OKOZG.max} (Enter — okno)` : '';
  return ['OKO — WOLNA KAMERA · F2 ALBO ESC WRACA DO GRY', 'strzałki / WASD — lot · Shift szybciej · przeciągnij myszą', '− / = albo kółko — oddalenie · klik — co tu jest',
    'klik w mapę (róg albo M) — kamera tam · Spacja — nade mnie',   // zmapa (U-20, U-21, D4)
    ch ? 'dwuklik — zgłoszenie dla Claude’a (zrzut + punkt, do 8 ujęć)' : 'dwuklik — zgłoszenie do pobrania (zrzut + punkt, do 8 ujęć)',
    ...(role === 'solo' ? ['T — przenieś się pod celownik'] : []),
    ...(typeof edytLine === 'function' ? [edytLine(role)] : []),   // Z368 (D723): the editor's key (view_edytor.js)
    role === 'gosc' ? 'GOŚĆ: TYLKO WIDOK — DALEKO OD GRACZY MIASTO BYWA PUSTE' : OKO.on ? 'tam, gdzie patrzysz, miasto żyje (oko liczy się jak gracz)' : 'sam widok (?oko=0)',
    ...(okoRec() && live ? ['NAGRYWASZ PRZEJAZD (?rec=1): Z OKIEM NIE ODTWORZY SIĘ TAK SAMO'] : []),
    ch ? `zgłoszenia: wysłane ${n.sent} · czeka ${n.czeka}` + (n.bez ? ` · ${n.bez} ujęć bez zrzutu (brak miejsca w przeglądarce)` : '') + now
      : 'zgłoszenia: tylko do pobrania (okno → Pobierz)' + now]; }
function okoLegend(c) {   // the legend: the keys, what the camera does to the town here, the reports' state, the point under the pointer
  const L0 = okoLines(), fold = !OKOV.full && okoNow() - (OKOV.since || 0) > OKOV.fold;   // U-29: after 6 s one line (H: all of it again)
  const L1 = fold ? [L0[0] + ' · H — pomoc', ...L0.filter((s) => /^(GOŚĆ|NAGRYWASZ)/.test(s))] : L0, L = typeof napis === 'function' ? L1.map(napis) : L1;   // zui4 (U-14)
  const { Wd } = c, fs = Math.max(12, Math.round(Wd / 80)), pad = fs * 0.6; g.save(); g.font = `600 ${fs}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top';
  const w = Math.max(...L.map((s) => g.measureText(s).width)) + 2 * pad, h = L.length * fs * 1.3 + 2 * pad;
  g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(pad, pad, w, h); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.strokeRect(pad, pad, w, h);
  L.forEach((s, i) => { g.fillStyle = i === 0 ? '#ffb347' : /^(GOŚĆ|NAGRYWASZ)|bez zrzutu/.test(s) ? '#ff9a7a' : MAT.ink; g.fillText(s, 2 * pad, 2 * pad + i * fs * 1.3); });
  const S = OKOV.say && (typeof performance === 'object' ? performance.now() : 0) - OKOV.say.at < 5000 ? OKOV.say.t : null, p = OKOV.pick;
  const B = [S, p ? `x ${p.x} · y ${p.y} · z ${p.z} · ${p.warstwa}${p.nazwa ? ' (' + p.nazwa + ')' : ''} · pod: ${p.pod.rodzaj} ${p.pod.id}` : null].filter(Boolean);
  B.forEach((s, i) => { const tw = g.measureText(s).width, y = c.Hd - pad - (B.length - i) * fs * 1.5; g.fillStyle = 'rgba(14,10,8,0.78)';
    g.fillRect(Wd / 2 - tw / 2 - pad, y - 2, tw + 2 * pad, fs * 1.35);
    g.fillStyle = i === 0 && S ? '#ffcf8a' : MAT.ink; g.textAlign = 'center'; g.fillText(s, Wd / 2, y); g.textAlign = 'left'; });
  g.restore(); }
function okoCross(c) { const { Wd, Hd } = c, r = Math.max(10, Wd / 90); g.save(); g.strokeStyle = 'rgba(255,179,71,0.95)'; g.lineWidth = 2; g.beginPath();
  g.moveTo(Wd / 2 - 2 * r, Hd / 2); g.lineTo(Wd / 2 - r / 2, Hd / 2); g.moveTo(Wd / 2 + r / 2, Hd / 2); g.lineTo(Wd / 2 + 2 * r, Hd / 2);
  g.moveTo(Wd / 2, Hd / 2 - 2 * r); g.lineTo(Wd / 2, Hd / 2 - r / 2); g.moveTo(Wd / 2, Hd / 2 + r / 2); g.lineTo(Wd / 2, Hd / 2 + 2 * r); g.stroke(); g.restore(); }
function okoPins(R) {   // the earlier reports' pins on this board, the open report's shots, the last click
  const here = okoBoard(), P = okoQ(okoStore(), OKOV.st.pins, []).filter((q) => q.plansza === here), sc = R.sc;
  const pin = (x, y, z, col, label) => { const [px, py] = R.proj(x, y, z || 0), r = Math.max(7, sc * 0.16); g.fillStyle = col; g.strokeStyle = '#14100c'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(px, py); g.lineTo(px - r * 0.6, py - r * 1.4); g.arc(px, py - r * 1.8, r, Math.PI * 0.8, Math.PI * 2.2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#14100c'; g.font = `700 ${Math.round(r * 1.1)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, px, py - r * 1.8); };
  g.save(); for (const q of P) pin(q.x, q.y, q.z, q.st === 'wysłane' ? '#7ed37e' : q.st === 'odrzucone' ? '#a8a29a' : '#ffb347', String(q.n));
  if (OKOV.draft) OKOV.draft.shots.forEach((u, i) => pin(u.x, u.y, u.z, '#ff7a5a', String(i + 1)));
  if (OKOV.pick) { const [px, py] = R.proj(OKOV.pick.x, OKOV.pick.y, OKOV.pick.z); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.beginPath();
    g.arc(px, py, Math.max(8, sc * 0.2), 0, 2 * Math.PI); g.stroke(); }
  g.restore(); }
// A1-lite (v238): this module's layer and HUD slot — found by render.js in rank order
function cam_0100_oko(C) { if (OKOV.on && !C.port) { C.cx = OKOV.x; C.cy = OKOV.y; } }   // Z356 (D555): the free camera's centre (render.js CAMSLOT; a split half: its own)
function layer_8500_okoPins(R) { if (OKOV.on) okoPins(R); }   // Z367 (D554): the reports' pins and the open report's shots, over the lit picture
function hud_2395_oko(c) { if (!OKOV.on) return; if (okoSplit()) { okoToggle(false); okoTell('Oko (F2) wyłączone — na podzielonym ekranie nie działa; wyłączasz drugiego gracza i wciskasz F2.');
  return; } okoFrame(c); okoCross(c); okoLegend(c); }   // Z356 (D552): the flight, the eye, the crosshair, the legend; D560: never on the split screen
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // the key card: the free camera's row, before the pause's (as view_karty.js)
  keyCardRows = (o) => { const R = kc0(o), i = R.findIndex((r) => /^P\b/.test(r[0]));
    R.splice(i < 0 ? R.length : i, 0, Object.assign(['F2', 'Oko: wolna kamera nad całą planszą · dwuklik — zgłoszenie dla Claude’a (Z356, Z367)'], { id: 'oko' })); return R; }; }
