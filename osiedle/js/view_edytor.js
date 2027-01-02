// @furki rank=2050 view
// furki — M1 „Oko”, krok 2: the board's editor on the page (Z368, Michał 22.12: „edytor map: WYSIWYG — położenie, kolejność warstw, wysokość Z,
// opisy elementów i miejsc scenariuszem w języku naturalnym”; zedyt, D723–D725, OWN). In the free camera (F2) E turns it on (solo only — a
// network game's board is the host's): a panel on the right with the palette (latka.js latkaPaleta — every row of the recipe tables, by group),
// what is picked, the buttons; on the board:
//   click — pick what is under the pointer (a thing, a decoration, a station, a flock, a fire escape, a street thing, a parked car, a place);
//   drag what is picked — move it (a green ghost where it may stand, red with the reason where it may not — let go there: refused, nothing moves);
//   a row of the palette, then a click — put it there (on a roof, a wall or the ship's deck when that is what the pointer shows and the row may);
//   Delete — take it off; L — its next layer (ground / roof / deck); [ ] — lower / higher (a wall's decoration: up and down its wall); R — turn
//   it 90°; N or a double click — a note in your words („tu ma stać kiosk”, „ten budynek wyżej”) on the picked thing or the spot; Ctrl+Z / Ctrl+Y —
//   undo / redo; Esc — let go of the row, then of the pick.
// Every change goes into the patch (łatka) — saved in this browser at once (localStorage furki.latka.<board>), shown on the board as you make it;
// „Pobierz łatkę” saves its JSON file, „Wyślij do Claude’a” posts it to the lab's remarks server on this computer as the reports go (uwagi.js's
// address, never another host; not on the public preview — there only the file), „Wczytaj” takes a file. A page opened with ?latka=1 (this
// browser's patch) or ?latka=<file>.json (a file beside the game) starts with it; without that the game is the default game.
const EDYTV = { on: false, sel: null, tool: null, drag: null, hover: null, ui: null, msg: null, open: { dekor: true, miejsce: true }, key: 'furki.latka.',
  GR: { dekor: 'Dekoracje', schody: 'Wejścia na dachy (ROOFNET)', rzecz: 'Rzeczy (PROP)', stacja: 'Reagujące — stanowiska', stado: 'Ptaki',
    prop: 'Rzeczy uliczne (PROP)', pojazd: 'Pojazdy, zaparkowane', miejsce: 'Duże miejsca (MIEJSCE)' } };
const edytStore = () => (typeof okoStore === 'function' ? okoStore() : { getItem: () => null, setItem: () => {} });
const edytBoard = () => (typeof okoBoard === 'function' ? okoBoard() : 'osiedle');
function edytSay(t, bad) { EDYTV.msg = { t, bad: !!bad, at: typeof performance === 'object' ? performance.now() : 0 }; edytPanel(); }
function edytSave() { try { edytStore().setItem(EDYTV.key + edytBoard(), LATKA.patch ? latkaJSON(LATKA.patch) : ''); }
  catch (e) { edytSay('Nie zapisano w przeglądarce (brak miejsca) — pobierz łatkę.', true); } }
// D728: a patch is never lost without a word — the one in this browser that does not pass the check whole, the one a file (?latka=<file>,
// „Wczytaj…”) or „Wyczyść” would overwrite: kept under furki.latka.<board>.zapas (the newest 5, „Pobierz zapas” saves the newest as a file);
// of a stored one the entries that pass are loaded with every note, the refused listed in the panel with why
const edytZapasKey = () => EDYTV.key + edytBoard() + '.zapas';
function edytZapasy() { try { const L = JSON.parse(edytStore().getItem(edytZapasKey()) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
function edytZapas(text, why) { if (!text) return; let L = edytZapasy(); if (L.length && L[0].text === text) return; L = [{ t: new Date().toISOString(), why, text }, ...L].slice(0, 5);
  try { edytStore().setItem(edytZapasKey(), JSON.stringify(L)); } catch (e) { edytSay('Nie zapisano zapasu w przeglądarce (brak miejsca) — pobierz łatkę.', true); } }
function edytToggle(on) {
  if (on === EDYTV.on) return; if (on && typeof okoRole === 'function' && okoRole() !== 'solo') { if (typeof okoSay === 'function') okoSay('Edytor planszy działa tylko w grze solo.'); return; }
  if (on && !lkCity()) { if (typeof okoSay === 'function') okoSay('Edytor planszy działa na planszach miejskich (zatoka, miasto, wieś).'); return; }
  EDYTV.on = on; EDYTV.sel = null; EDYTV.tool = null; EDYTV.drag = null; LATKA.gra = (document.title.match(/v\d+/) || [null])[0];
  if (on) { let p = LATKA.patch, said = null; const s = edytStore().getItem(EDYTV.key + edytBoard());
    if (!p && s) { const R = latkaRatuj(s, W); p = R.p;
      if (R.zly || R.odrz.length || R.head.length) { edytZapas(s, R.zly ? `nie do wczytania: ${R.zly}` : `${R.odrz.length} zmian nie przeszło sprawdzenia`); EDYTV.odrz = R.odrz;
        said = R.zly ? `✗ Zapisana łatka nie do wczytania (${R.zly}) — cała w zapasie („Pobierz zapas”); zaczynam pustą.`
          : `Zapisana łatka: wczytane ${p.zmiany.length} zmian (z notatkami), odrzucone ${R.odrz.length} — lista niżej; cała stara łatka w zapasie („Pobierz zapas”).`; } }
    else if (p && s && LATKA.src && s !== latkaJSON(p)) { edytZapas(s, `łatka z przeglądarki sprzed wczytania ${LATKA.src}`);
      said = `Łatka z pliku ${LATKA.src}: ${p.zmiany.length} zmian. Twoja wcześniejsza łatka z tej przeglądarki jest w zapasie („Pobierz zapas”).`; }
    latkaLoad(p, W); edytSay(said || (p ? `Łatka z tej przeglądarki: ${p.zmiany.length} zmian.` : 'Pusta łatka — wybierz rzecz z palety albo kliknij coś na planszy.'), !!said && !p); }
  edytPanel(); }
function edytLine(role) { return role === 'solo' && lkCity() ? (EDYTV.on ? 'E — EDYTOR WŁĄCZONY (panel z prawej) · E wyłącza' : 'E — edytor planszy: przesuń, dodaj, usuń, warstwa, Z, notatka → łatka')
  : 'edytor planszy (E): tylko w grze solo na planszy miejskiej'; }
// ---- the verbs from the page
function edytDo(verb, a) { EDYTV.hc = null; const r = latkaVerb(W, verb, a); if (!r.ok) { edytSay(`✗ ${r.why}`, true); return r; }
  edytSave(); if (verb === 'usun') EDYTV.sel = null; else if (EDYTV.sel && a.cel) EDYTV.sel = latkaZnajdzId(W, a.cel === EDYTV.sel.id ? a.cel : EDYTV.sel.id);
  if (verb === 'dodaj' && r.wpis) EDYTV.sel = latkaZnajdzId(W, `nowy:${r.wpis.id}`);
  const done = { dodaj: 'dodane', przesun: 'przesunięte', usun: 'usunięte', warstwa: 'warstwa zmieniona', notatka: 'notatka zapisana' }[verb];
  edytSay(`✓ ${done} — łatka: ${LATKA.patch ? LATKA.patch.zmiany.length : 0} zmian`);
  return r; }
function edytAt(sx, sy) { return typeof okoAt === 'function' ? okoAt(sx, sy) : null; }
function edytPlace(row, p) {   // where a new row goes for the picked point: its layer and height from what the pointer shows (a wall's row: a height on it)
  let wa = row.warstwy.includes(p.warstwa) ? p.warstwa : row.warstwy[0], z = wa === 'ziemia' ? 0 : p.z;
  if (wa === 'ściana' && p.warstwa !== 'ściana') { const G = PROP[row.row] && PROP[row.row].gdzie; z = G && G.z ? (G.z[0] + G.z[1]) / 2 : 1.3; }
  return { x: p.x, y: p.y, z, warstwa: wa, h: 0 }; }
function edytMouse(e, sx, sy) {   // view_oko.js okoMouse: true — the editor took it (else the camera pans, zooms)
  if (!EDYTV.on || e.type === 'wheel') return false; const p = edytAt(sx, sy); if (!p) return false;
  if (e.type === 'mousemove') { EDYTV.hover = p; const D = EDYTV.drag; if (!D) return false; if (e.buttons === 0) { EDYTV.drag = null; return false; }
    if (Math.hypot(sx - D.sx, sy - D.sy) > 4) D.moved = true; if (!D.moved) return true; const o = D.o, row = latkaRow(`${o.grupa}:${o.row}`);
    const wa = o.warstwa === 'ziemia' || !row ? 'ziemia' : row.warstwy.includes(p.warstwa) ? p.warstwa : o.warstwa, z = wa === 'ziemia' ? 0 : wa === 'ściana' ? o.z : p.z;
    D.ghost = { x: p.x, y: p.y, z, warstwa: wa, why: o.ro ? 'dane planszy — tego edytor nie rusza' : latkaWolne(row, p.x, p.y, z, wa, o.h || 0, o.own || null) }; return true; }
  if (e.type === 'mousedown' && e.button === 0) {
    if (EDYTV.tool) { const row = latkaRow(EDYTV.tool); if (row) edytDo('dodaj', { wiersz: row.id, ...edytPlace(row, p) }); return true; }
    const o = latkaZnajdz(W, p); EDYTV.sel = o; edytPanel(); if (!o) return false; EDYTV.drag = { o, sx, sy, moved: false, ghost: null }; return true; }
  if (e.type === 'mouseup') { const D = EDYTV.drag; EDYTV.drag = null; if (!D) return false; if (!D.moved || !D.ghost) return true;
    if (D.ghost.why) { edytSay(`✗ ${D.ghost.why} — zostaje na miejscu`, true); return true; }
    edytDo('przesun', { cel: D.o.id, x: D.ghost.x, y: D.ghost.y, z: D.ghost.z, warstwa: D.ghost.warstwa, h: D.o.h || 0 }); return true; }
  if (e.type === 'dblclick') { edytNote(p); return true; }
  return false; }
function edytLayer(o, dir = 1) { const row = latkaRow(`${o.grupa}:${o.row}`); if (!row) return; const L = row.warstwy, i = L.indexOf(o.warstwa), wa = L[(i + dir + L.length) % L.length];
  if (wa === o.warstwa) { edytSay(`${row.nazwa}: tylko ${L.join(' / ')}`, true); return; }
  const z = wa === 'ziemia' ? 0 : wa === 'ściana' ? o.z || 1.2 : (latkaDachUnder(o.x, o.y, wa) ?? -1);
  if (z < 0) { edytSay(`✗ tu nie ma ${wa === 'dach' ? 'dachu' : 'pokładu'} pod tym miejscem — przeciągnij rzecz na dach`, true); return; }
  edytDo('warstwa', { cel: o.id, warstwa: wa, z }); }
function latkaDachUnder(x, y, wa) {   // the height of the roof (or the deck) over the point, or null
  if (wa === 'pokład') { const R = ROOFNET.rects.find((q) => q.ship && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1); return R ? R.h : null; }
  const R = ROOFNET.rects.find((q) => !q.ship && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1); if (R) return R.h;
  const F = fixedNear(x, y, x, y).find((q) => q.kind === 'building' && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1); return F ? F.h || 1 : null; }
function edytZ(o, dz) { if (o.warstwa === 'ziemia') { edytSay('Na ziemi wysokość jest zero — L przenosi na dach, na pokład albo na ścianę.', true); return; }
  edytDo('warstwa', { cel: o.id, warstwa: o.warstwa, z: Math.round((o.z + dz) * 100) / 100 }); }
function edytTurn(o) { if (o.warstwa === 'ściana') { edytSay('Rzecz na ścianie obraca się ze ścianą.', true); return; }
  edytDo('przesun', { cel: o.id, x: o.x, y: o.y, z: o.z, warstwa: o.warstwa, h: ((o.h || 0) + 90) % 360 }); }
function edytNote(p) {   // a note in plain words: on the picked thing (when the spot is it) or the spot itself
  const U = edytUI(); if (!U) return; const o = EDYTV.sel && (!p || Math.hypot(EDYTV.sel.x - p.x, EDYTV.sel.y - p.y) < 1.5) ? EDYTV.sel : null, at = o || p || EDYTV.hover;
  if (!at) return; EDYTV.noteAt = { x: at.x, y: at.y, z: at.z || 0, warstwa: at.warstwa || 'ziemia', cel: o ? o.id : null, nazwa: o ? o.nazwa : null };
  U.nt.hidden = false; U.nl.textContent = o ? `Notatka do: ${o.nazwa} (${o.id})` : `Notatka w miejscu x ${at.x.toFixed(1)} · y ${at.y.toFixed(1)} · ${at.warstwa || 'ziemia'}`;
  U.na.value = ''; U.na.focus(); }
function edytNoteGo() { const U = EDYTV.ui, A = EDYTV.noteAt; if (!U || !A) return; const t = U.na.value.trim(); if (!t) { edytSay('Pusta notatka.', true); return; }
  if (edytDo('notatka', { ...A, tekst: t }).ok) { U.nt.hidden = true; EDYTV.noteAt = null; if (typeof cv === 'object' && cv && cv.focus) cv.focus(); } }
function edytKey(e) {   // view_oko.js okoKey: true — the editor took the key
  if (e.code === 'KeyE' && !e.repeat && !e.ctrlKey && !e.metaKey) { edytToggle(!EDYTV.on); return true; }
  if (!EDYTV.on) return false; const o = EDYTV.sel, mod = e.ctrlKey || e.metaKey;
  if (mod && e.code === 'KeyZ') { if (!(e.shiftKey ? latkaPonow(W) : latkaCofnij(W))) edytSay(e.shiftKey ? 'Nie ma czego ponowić.' : 'Nie ma czego cofnąć.', true);
    else { edytSave(); EDYTV.sel = null; edytSay(e.shiftKey ? 'Ponowione.' : 'Cofnięte.'); } return true; }
  if (mod && e.code === 'KeyY') { if (latkaPonow(W)) { edytSave(); EDYTV.sel = null; edytSay('Ponowione.'); } else edytSay('Nie ma czego ponowić.', true); return true; }
  if (e.code === 'Escape') { if (EDYTV.tool) EDYTV.tool = null; else EDYTV.sel = null; edytPanel(); return true; }
  if (e.code === 'KeyN' || (e.code === 'Enter' && !o)) { edytNote(null); return true; }
  if (!o) return ['Delete', 'Backspace', 'KeyL', 'BracketLeft', 'BracketRight', 'KeyR'].includes(e.code);
  if (e.code === 'Delete' || e.code === 'Backspace') { edytDo('usun', { cel: o.id }); return true; }
  if (e.code === 'KeyL') { edytLayer(o, e.shiftKey ? -1 : 1); return true; }
  if (e.code === 'BracketLeft' || e.code === 'BracketRight') { edytZ(o, e.code === 'BracketRight' ? 0.1 : -0.1); return true; }
  if (e.code === 'KeyR') { edytTurn(o); return true; }
  return false; }
// ---- the patch out and in
function edytFile() { const p = LATKA.patch || latkaNowa(); return { name: `furki-latka-${p.plansza}-r${p.rev | 0}.json`, text: latkaJSON(p) }; }
function edytDownload(f = edytFile()) { const a = document.createElement('a'), href = URL.createObjectURL(new Blob([f.text], { type: 'application/json' }));
  a.href = href; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href), 30000); edytSay(`Pobrane: ${f.name}`); return f.name; }
function edytZapasDl() { const Z = edytZapasy()[0]; if (!Z) { edytSay('Nie ma zapasu.', true); return null; }
  return edytDownload({ name: `furki-latka-${edytBoard()}-zapas-${Z.t.slice(0, 19).replace(/[:T]/g, '-')}.json`, text: Z.text }); }
function edytPayload(p) {   // the remarks server's shape (uwagi_server.mjs validRemark: a text) with the patch inside — the notes' words as the text
  const N = p.zmiany.filter((e) => e.op === 'notatka'), c = (op) => p.zmiany.filter((e) => e.op === op).length;
  const text = `Łatka planszy ${p.plansza} (r${p.rev | 0}): dodane ${c('dodaj')}, przesunięte ${c('przesun')}, usunięte ${c('usun')}, warstwa ${c('warstwa')}, notatki ${N.length}`
    + (N.length ? ' — ' + N.map((e, i) => `${i + 1}. ${e.tekst}`).join(' · ') : '');
  return { scena: 'latka', zg: ['Z368'], text: text.slice(0, 2000), plansza: p.plansza, wersja: p.gra || null, latka: JSON.parse(latkaJSON(p)), t: new Date().toISOString() }; }
function edytSend() { const p = LATKA.patch; if (!p || !p.zmiany.length) { edytSay('Łatka jest pusta.', true); return; }
  if (typeof okoChannel !== 'function' || !okoChannel()) { edytDownload(); return; }   // (the public preview: only the file — never posted)
  edytSay('Wysyłam…'); okoPost(edytPayload(p)).then(() => edytSay('✓ Łatka wysłana do Claude’a (serwer uwag na tym komputerze).'),
    (er) => edytSay(er && er.odrzucone ? `✗ Serwer uwag odrzucił łatkę: ${er.why} — pobierz ją` : '✗ Serwer uwag nie odpowiada — pobierz łatkę i prześlij plik.', true)); }
function edytOpen(text) { let p = null; try { p = JSON.parse(text); } catch (e) { edytSay('✗ To nie jest plik JSON.', true); return; }
  const bad = latkaCheck(p, W); if (bad.length) { edytSay(`✗ Łatka odrzucona: ${bad.slice(0, 2).join('; ')}${bad.length > 2 ? ` (i ${bad.length - 2} więcej)` : ''}`, true); return; }
  const s = edytStore().getItem(EDYTV.key + edytBoard()), kept = !!s && s !== latkaJSON(p); if (kept) edytZapas(s, 'łatka z przeglądarki przed wczytaniem pliku');
  LATKA.hist.push(LATKA.patch ? latkaJSON(LATKA.patch) : null); LATKA.fut = []; latkaLoad(p, W); edytSave(); EDYTV.sel = null; EDYTV.odrz = null;
  edytSay(`✓ Wczytana łatka: ${p.zmiany.length} zmian${kept ? ' (poprzednia w zapasie)' : ''}.`); }
function edytClear() { if (!LATKA.patch || !LATKA.patch.zmiany.length) return; edytZapas(latkaJSON(LATKA.patch), 'przed wyczyszczeniem');
  LATKA.hist.push(latkaJSON(LATKA.patch)); LATKA.fut = []; latkaLoad(latkaNowa(), W); edytSave();
  EDYTV.sel = null; edytSay('Łatka wyczyszczona (Ctrl+Z ją przywraca).'); }
// ---- the panel (DOM, right side)
function edytUI() {
  if (EDYTV.ui || typeof document !== 'object' || !document || !document.body) return EDYTV.ui; const css = document.createElement('style');
  css.textContent = '#edyt{position:fixed;top:8px;right:8px;bottom:8px;width:19rem;overflow:auto;background:rgba(20,15,11,.93);color:#f1e8d8;border:2px solid #ffb347;'
    + 'font:13px system-ui,sans-serif;z-index:55;padding:.5rem .6rem}#edyt[hidden]{display:none}#edyt h3{margin:.1rem 0 .4rem;color:#ffb347;font-size:1rem}'
    + '#edyt h4{margin:.5rem 0 .2rem;font-size:.85rem;color:#ffcf8a;cursor:pointer}#edyt .pal button{font:12px system-ui;margin:1px;padding:.15rem .35rem;background:#2b2118;'
    + 'color:#f1e8d8;border:1px solid #6b5a3e;cursor:pointer}#edyt .pal button.on{background:#ffb347;color:#14100c}#edyt .sel{background:#2b2118;padding:.35rem;margin:.4rem 0;min-height:2.2em}'
    + '#edyt .bt button{font:12px system-ui;margin:2px 2px 2px 0;padding:.2rem .45rem;cursor:pointer}#edyt .st{min-height:2.4em;color:#ffcf8a;margin:.3rem 0}#edyt .st.bad{color:#ff9a7a}'
    + '#edyt textarea{width:100%;height:4rem;background:#211a12;color:#f1e8d8;border:1px solid #6b5a3e;font:13px system-ui}#edyt .nt[hidden]{display:none}#edyt .ls{font-size:12px;color:#d9c7a8}'
    + '#edyt .od{font-size:12px;color:#ff9a7a}#edyt .od:empty{display:none}#edyt button[hidden]{display:none}';
  const m = document.createElement('div'); m.id = 'edyt'; m.hidden = true;
  m.innerHTML = '<h3>Edytor planszy — łatka (E)</h3><div class="st" role="status"></div><div class="sel"></div>'
    + '<div class="bt b1"><button class="del">Usuń (Del)</button><button class="lay">Warstwa (L)</button><button class="zm">Z − ([)</button><button class="zp">Z + (])</button>'
    + '<button class="rot">Obróć (R)</button><button class="note">Notatka (N)</button></div>'
    + '<div class="nt" hidden><div class="nl"></div><textarea maxlength="2000" placeholder="np. tu ma stać kiosk · ten budynek wyżej · tędy ma iść ścieżka — Enter zapisuje, Esc zamyka"></textarea>'
    + '<button class="ngo">Zapisz notatkę</button><button class="nno">Anuluj</button></div>'
    + '<div class="bt"><button class="undo">Cofnij (Ctrl+Z)</button><button class="redo">Ponów (Ctrl+Y)</button></div>'
    + '<div class="bt"><button class="dl">Pobierz łatkę</button><button class="send">Wyślij do Claude’a</button><label><button class="ld">Wczytaj…</button>'
    + '<input type="file" accept=".json,application/json" hidden></label><button class="clr">Wyczyść</button><button class="zap" hidden>Pobierz zapas</button></div>'
    + '<div class="ls"></div><div class="od"></div><div class="pal"></div>';
  document.head.appendChild(css); document.body.appendChild(m); const q = (s) => m.querySelector(s);
  const U = EDYTV.ui = { m, st: q('.st'), sel: q('.sel'), pal: q('.pal'), ls: q('.ls'), od: q('.od'), nt: q('.nt'), nl: q('.nl'), na: q('textarea'), send: q('.send'), file: q('input'),
    zap: q('.zap') };
  const on = (s, f) => q(s).addEventListener('click', (ev) => { ev.preventDefault(); f(); if (typeof cv === 'object' && cv && cv.focus && s !== '.note') cv.focus(); });
  on('.del', () => EDYTV.sel && edytDo('usun', { cel: EDYTV.sel.id })); on('.lay', () => EDYTV.sel && edytLayer(EDYTV.sel));
  on('.zm', () => EDYTV.sel && edytZ(EDYTV.sel, -0.1)); on('.zp', () => EDYTV.sel && edytZ(EDYTV.sel, 0.1)); on('.rot', () => EDYTV.sel && edytTurn(EDYTV.sel));
  on('.note', () => edytNote(null)); on('.ngo', edytNoteGo); on('.nno', () => { U.nt.hidden = true; });
  on('.undo', () => { if (latkaCofnij(W)) { edytSave(); EDYTV.sel = null; edytSay('Cofnięte.'); } });
  on('.redo', () => { if (latkaPonow(W)) { edytSave(); EDYTV.sel = null; edytSay('Ponowione.'); } });
  on('.dl', () => edytDownload()); on('.send', edytSend); on('.clr', edytClear); on('.ld', () => U.file.click()); on('.zap', edytZapasDl);
  U.file.addEventListener('change', () => { const f = U.file.files && U.file.files[0]; if (f) f.text().then(edytOpen); U.file.value = ''; });
  U.na.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (ev.code === 'Escape') { U.nt.hidden = true; cv.focus(); }
    else if (ev.code === 'Enter' && !ev.shiftKey) { ev.preventDefault(); edytNoteGo(); } });
  U.pal.addEventListener('click', (ev) => { const b = ev.target.closest('button'), h = ev.target.closest('h4'); if (h) { EDYTV.open[h.dataset.g] = !EDYTV.open[h.dataset.g]; edytPanel(); return; }
    if (!b) return; EDYTV.tool = EDYTV.tool === b.dataset.id ? null : b.dataset.id; EDYTV.sel = null; edytPanel(); cv.focus(); });
  return U; }
function edytPanel() {   // the panel as things stand: the message, the pick, the patch's counts and notes, the palette
  const U = edytUI(); if (!U) return; U.m.hidden = !EDYTV.on; if (!EDYTV.on) return; const o = EDYTV.sel, p = LATKA.patch, M = EDYTV.msg;
  U.st.textContent = M ? M.t : ''; U.st.className = 'st' + (M && M.bad ? ' bad' : '');
  U.sel.textContent = EDYTV.tool ? `Kładziesz: ${(latkaRow(EDYTV.tool) || {}).nazwa} — klik na planszy (Esc: koniec)`
    : o ? `${o.nazwa} · ${o.warstwa}${o.z ? ' · z ' + o.z.toFixed(2) : ''}${o.ro ? ' · dane planszy (tylko notatka)' : ''} — ${o.id}` : 'Nic nie wybrane — kliknij coś na planszy.';
  const N = p ? p.zmiany.filter((e) => e.op === 'notatka') : []; U.send.hidden = false;
  U.ls.textContent = p ? `Łatka r${p.rev | 0}: ${p.zmiany.length} zmian${N.length ? ' · notatki: ' + N.map((e) => e.tekst).join(' · ') : ''}` : 'Łatka pusta.';
  const O = EDYTV.odrz || [], nz = edytZapasy().length; U.zap.hidden = !nz; U.zap.textContent = `Pobierz zapas (${nz})`;
  U.od.textContent = O.length ? `Odrzucone przy wczytaniu (${O.length}): ${O.slice(0, 6).map((r) => r.why).join(' · ')}${O.length > 6 ? ` … i ${O.length - 6} więcej` : ''}` : '';
  const pal = latkaPaleta(), groups = [...new Set(pal.map((r) => r.grupa))]; U.pal.replaceChildren(...groups.flatMap((gr) => { const h = document.createElement('h4');
    h.dataset.g = gr; h.textContent = `${EDYTV.open[gr] ? '▾' : '▸'} ${EDYTV.GR[gr] || gr}`; if (!EDYTV.open[gr]) return [h];
    const d = document.createElement('div'); d.append(...pal.filter((r) => r.grupa === gr).map((r) => { const b = document.createElement('button'); b.dataset.id = r.id;
      b.textContent = r.nazwa; b.title = `${r.id} · ${r.warstwy.join(' / ')}`; if (EDYTV.tool === r.id) b.className = 'on'; return b; })); return [h, d]; })); }
// ---- on the board: the pick, the ghost while dragging, the row under the pointer, the notes' pins
function edytMark(R) {
  if (!EDYTV.on && !latkaNotatki().length) return; const { proj, sc } = R, ring = (x, y, z, r, col, w = 2) => { const [px, py] = proj(x, y, z || 0);
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(px, py, Math.max(6, r * sc), 0, 6.283); g.stroke(); return [px, py]; };
  const box = (Rc, col, dash) => { const a = proj(Rc[0], Rc[3], 0), b = proj(Rc[1], Rc[2], 0); g.strokeStyle = col; g.lineWidth = 2; g.setLineDash(dash ? [6, 4] : []);
    g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.setLineDash([]); };
  g.save(); latkaNotatki().forEach((e, i) => { if (e.x < R.vx0 - 1 || e.x > R.vx1 + 1 || e.y < R.vy0 - 1 || e.y > R.vy1 + 1) return; const [px, py] = proj(e.x, e.y, e.z), r = Math.max(7, sc * 0.16);
    g.fillStyle = '#b07aff'; g.strokeStyle = '#14100c'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px - r * 0.6, py - r * 1.4);
    g.arc(px, py - r * 1.8, r, Math.PI * 0.8, Math.PI * 2.2);
    g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#14100c'; g.font = `700 ${Math.round(r * 1.1)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(i + 1), px, py - r * 1.8);
    if (EDYTV.on && sc > 18) { const t = e.tekst.length > 48 ? e.tekst.slice(0, 46) + '…' : e.tekst, fs = Math.max(11, Math.round(sc * 0.16)); g.font = `600 ${fs}px Inter, sans-serif`;
      const w = g.measureText(t).width + 8; g.fillStyle = 'rgba(20,15,11,0.85)'; g.fillRect(px + r, py - r * 2.6, w, fs * 1.4); g.fillStyle = '#e8d8ff'; g.textAlign = 'left';
      g.fillText(t, px + r + 4, py - r * 2.6 + fs * 0.7); } });
  if (!EDYTV.on) { g.restore(); return; } const o = EDYTV.sel, D = EDYTV.drag;
  if (o) { if (o.rect) box(o.rect, o.ro ? '#a8a29a' : '#ffb347', !!o.ro); else ring(o.x, o.y, o.z, (o.r || 0.2) + 0.12, '#ffb347', 3); }
  if (D && D.ghost) { const col = D.ghost.why ? '#ff4a3a' : '#7ed37e';
    if (D.o.rect) { const dx = D.ghost.x - D.o.x, dy = D.ghost.y - D.o.y; box([D.o.rect[0] + dx, D.o.rect[1] + dx, D.o.rect[2] + dy, D.o.rect[3] + dy], col, true); }
    else ring(D.ghost.x, D.ghost.y, D.ghost.z, (D.o.r || 0.2) + 0.12, col, 3);
    if (D.ghost.why) { const [px, py] = proj(D.ghost.x, D.ghost.y, D.ghost.z); g.font = '700 13px Inter, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(20,10,8,0.85)';
      const w = g.measureText(D.ghost.why).width + 10; g.fillRect(px - w / 2, py + 12, w, 18); g.fillStyle = '#ffb0a0'; g.fillText(D.ghost.why, px, py + 25); } }
  if (EDYTV.tool && EDYTV.hover) { const row = latkaRow(EDYTV.tool); if (row) { const q = edytPlace(row, EDYTV.hover), key = `${row.id}|${q.x.toFixed(2)}|${q.y.toFixed(2)}|${q.z}|${q.warstwa}`;
    if (!EDYTV.hc || EDYTV.hc.key !== key) EDYTV.hc = { key, why: latkaWolne(row, q.x, q.y, q.z, q.warstwa, 0, null) }; const why = EDYTV.hc.why;   // (checked once per spot, not each frame)
    if (row.grupa === 'miejsce') box(latkaPlaceRect(row.row, q.x, q.y, 0), why ? '#ff4a3a' : '#7ed37e', true); else ring(q.x, q.y, q.z, row.r + 0.1, why ? '#ff4a3a' : '#7ed37e', 2); } }
  g.restore(); }
function edytDodge(c, r, right) {   // D730: the panel ends above the corner map (view_minimap.js MINI.rects — its box on the canvas) when they share the right edge
  const U = EDYTV.ui; if (!U || !r || !r.height || typeof MINI !== 'object' || !MINI || !MINI.rects || typeof innerHeight !== 'number') return;
  const M = Object.values(MINI.rects).find((q) => q && q.h < c.Hd * 0.6 && q.x + q.w > right - 4);
  const v = `${M ? Math.max(8, Math.round(innerHeight - (r.top + M.y * r.height / c.Hd) + 8)) : 8}px`; if (U.m.style.bottom !== v) U.m.style.bottom = v; }
function edytHud(c) {   // the editor's line at the bottom (the keys), the last message for a few seconds
  if (!EDYTV.on) return; if (!OKOV.on) { edytToggle(false); return; } const { Wd, Hd } = c, fs = Math.max(12, Math.round(Wd / 100));
  const r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { left: 0, width: Wd }, P = EDYTV.ui && EDYTV.ui.m.getBoundingClientRect ? EDYTV.ui.m.getBoundingClientRect() : null;
  const right = P && r.width ? Math.min(Wd, (P.left - r.left) * Wd / r.width) : Wd, mid = right / 2, D = EDYTV.drag;   // (the free part left of the panel)
  edytDodge(c, r, right);
  const L = [D && D.ghost && D.ghost.why ? `✗ ${D.ghost.why}` : null, 'klik — wybierz · przeciągnij — przesuń · paleta → klik — dodaj · Del usuń · L warstwa',
    '[ ] wysokość · R obrót · N / dwuklik — notatka · Ctrl+Z cofnij · Ctrl+Y ponów · Esc'].filter(Boolean);
  g.save(); g.font = `600 ${fs}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'center';
  L.forEach((t, i) => { const w = g.measureText(t).width + fs, y = Hd - fs * (2.2 + 1.6 * (L.length - i)); g.fillStyle = 'rgba(14,10,8,0.8)'; g.fillRect(mid - w / 2, y - fs * 1.05, w, fs * 1.5);
    g.fillStyle = i === 0 && L.length === 3 ? '#ff9a7a' : '#ffcf8a'; g.fillText(t, mid, y); }); g.restore(); }
// ---- the page's start: ?latka=1 (this browser's patch for the board) or ?latka=<file>.json (beside the game, the same address — never another host)
function edytStartUrl() {
  const v = decodeURIComponent(((location.search || '').match(/[?&]latka=([^&]*)/) || [])[1] || ''); if (!v || v === '0') return;
  let text = null; if (v === '1' || v === 'edytor') text = edytStore().getItem(EDYTV.key + edytBoard());
  else if (/^[\w./-]+\.json$/.test(v) && !v.includes('..') && !v.startsWith('/')) {
    try { const x = new XMLHttpRequest(); x.open('GET', v, false); x.send(); text = x.status === 200 ? x.responseText : null; }
    catch (e) { text = null; } }
  if (!text) { LATKA.msg = `łatka „${v}” — nie ma jej (pusta przeglądarka albo brak pliku)`; return; }
  if (latkaStart(text)) { if (v !== '1' && v !== 'edytor') LATKA.src = v; if (typeof W === 'object' && W) latkaLoad(LATKA.patch, W); } }   // (D728: a file's — edytToggle keeps the browser's)
if (typeof location === 'object' && location && typeof document === 'object' && document && !/[?&](test|scena)=/.test(location.search || '')) edytStartUrl();
// A1-lite: this module's layer and HUD slot
function layer_8510_edytor(R) { if (EDYTV.on || LATKA.patch) edytMark(R); }   // Z368 (D723): the pick, the ghost, the notes' pins, over the lit picture
function hud_2393_edytor(c) { edytHud(c); if (LATKA.msg && typeof okoSay === 'function') { okoSay(LATKA.msg); LATKA.msg = null; } }   // the editor's line; a patch loaded / refused
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // the key card: the editor's row after the free camera's (as view_oko.js)
  keyCardRows = (o) => { const R = kc0(o), i = R.findIndex((r) => r[0] === 'F2');
    R.splice(i < 0 ? R.length : i + 1, 0, Object.assign(['F2 → E', 'edytor planszy: przesuń, dodaj z palety, usuń, warstwa, Z, notatka → łatka (Z368)'], { id: 'edytor' }));
    return R; }; }
