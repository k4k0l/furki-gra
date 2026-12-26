// @furki rank=1958 view
// furki — Z317 „Mistrz gry: automat / model” (MG4; zmg34, D394–D397, OWN): the host's settings for his own model (mg_model.js). A button
// under the picture (on the network page: bottom right) opens a panel — automat (the default: the uncle alone, no network) or model: the
// kind (his own address speaking Chat Completions, a Cloudflare Worker's, a local Ollama or LM Studio), the address, the model's name, an
// optional key, „Zapisz”, „Test” (one call on made-up facts — the game untouched), „Usuń klucz”. The key lives ONLY in this browser's
// localStorage (furki.mg.klucz) and in mg_model.js's closure: the field is emptied on saving and never filled back, nothing prints it.
// A guest's page never calls (the automat does not run there; a page that turns guest drops the model). With the whole map open (M) the
// legend's line says who is the game master now. Never on a ?test page; a ?scena page only through its scene (the mock, no network).
const MGMV = { el: null, btn: null, st: null, f: {}, on: false, mock: false, t: 0, keyS: 'furki.mg.klucz', cfgS: 'furki.mg.cfg', trybS: 'furki.mg.tryb',
  presets: { wlasny: ['własny adres zgodny z OpenAI (Chat Completions)', 'https://twoj-serwer/v1', ''], cloudflare: ['Cloudflare Worker (adres Twojego Workera)',
    'https://nazwa.konto.workers.dev/v1', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'], ollama: ['lokalny: Ollama na tym komputerze', 'http://localhost:11434/v1', 'qwen2.5:7b'],
    lmstudio: ['lokalny: LM Studio na tym komputerze', 'http://localhost:1234/v1', 'bielik-4.5b-v3.0-instruct'] } };
const mgmvPage = () => typeof location === 'object' && location ? location.search || '' : '';
const mgmvPlain = () => typeof location === 'object' && !!location && location.protocol === 'http:' && !mgmLocal(location.hostname || '');   // (a page on plain http:// elsewhere)
const MGMV_HTTP = 'UWAGA: ta strona nie jest na https:// — klucz w pamięci tej przeglądarki może podejrzeć ktoś w sieci po drodze. '
  + 'Bez klucza (lokalny model) albo grę z https:// lub localhost.';
const mgmvGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const mgmvSet = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* (no storage: this session only) */ } };
function mgmvCfg() { try { const o = JSON.parse(mgmvGet(MGMV.cfgS) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function mgmvApply() {   // the stored settings → mg_model.js (on a guest's page, a test page: none) → '' or why not
  if (MGMV.mock) return ''; const guest = typeof CZATV === 'object' && CZATV.role === 'guest';
  if (guest || /[?&](test|scena)\b/.test(mgmvPage()) || mgmvGet(MGMV.trybS) !== 'model') { mgmConfig(null); return guest ? 'model woła tylko gospodarz' : ''; }
  const c = mgmvCfg(); return mgmConfig({ url: c.url || '', model: c.model || '', preset: c.preset || '', klucz: mgmvGet(MGMV.keyS) }); }
function mgmvLabel() { const S = mgmStatus(); return MGMV.mock ? 'Mistrz gry: model (makieta)' : S.tryb === 'model' ? `Mistrz gry: model ${S.model}` : 'Mistrz gry: automat'; }
function mgmvStatus(extra) {   // the panel's status: the mode, the calls, the last answers — no key, no address but its host
  if (!MGMV.st) return; const S = mgmStatus();
  const L = S.log.map((l) => `#${l.q} ${l.kind}: ${l.wynik}${l.why ? ' (' + l.why + ')' : ''}${l.op ? ' ' + l.op : ''}${l.ms != null ? ' ' + l.ms + ' ms' : ''}`);
  MGMV.st.textContent = [MGMV.mock ? 'tryb: MAKIETA modelu w przeglądarce (scena), zero sieci' : S.tryb === 'model' ? `tryb: model „${S.model}” na ${S.host}${S.klucz ? ', klucz zapisany' : ''}`
    : 'tryb: automat — wujek sam, zero wywołań sieci',
    `wywołania: ${S.godz}/${MGM.lim.godz} na godzinę, ${S.wieczor}/${MGM.lim.wieczor} na wieczór${S.limit ? ' — ' + S.limit : ''}${S.czeka ? ', model myśli…' : ''}`,
    ...(extra ? [extra] : []), ...(mgmvPlain() && !MGMV.mock ? [MGMV_HTTP] : []), ...(L.length ? ['ostatnio:', ...L] : [])].join('\n');
  if (MGMV.btn) MGMV.btn.textContent = mgmvLabel(); if (MGMV.mock && MGMV.f.model && !MGMV.f.model.checked) MGMV.f.model.checked = true; }   // (the scene's mock: „model”)
function mgmvSave() {   // the fields → storage → mg_model.js; the key field emptied, never filled back
  const F = MGMV.f, tryb = F.model.checked ? 'model' : 'automat', key = F.key.value.trim(); mgmvSet(MGMV.trybS, tryb);
  mgmvSet(MGMV.cfgS, JSON.stringify({ preset: F.preset.value, url: F.url.value.trim().slice(0, 300), model: F.name.value.trim().slice(0, 100) }));
  if (key) mgmvSet(MGMV.keyS, key); F.key.value = ''; F.key.placeholder = mgmvGet(MGMV.keyS) ? 'zapisany w tej przeglądarce (••••)' : 'klucz (opcjonalny)';
  const why = mgmvApply(); mgmvStatus(why ? 'NIE zapisano jako model: ' + why : tryb === 'model' ? 'zapisano — model gotowy (Test sprawdzi połączenie)' : 'zapisano — automat');
  return why; }
function mgmvBuild() {   // the button and the panel (once; a test's stand-in DOM: none)
  if (MGMV.el || typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return; const mk = (t, css, txt) => {
    const e = document.createElement(t); if (!e || !e.style) return null; if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const btn = mk('button', 'margin-left:6px;font:12px system-ui,sans-serif', 'Mistrz gry: automat');
  if (!btn || typeof btn.addEventListener !== 'function' || typeof btn.append !== 'function') return;   // (a test's page stub: no panel)
  btn.type = 'button'; btn.id = 'opt-mg'; btn.title = 'Z317: kto jest mistrzem gry — automat (domyślnie, bez sieci) albo Twój model (adres zgodny z OpenAI, Cloudflare, Ollama, LM Studio)';
  const bar = document.getElementById('opt-snd'), host = bar && bar.closest ? bar.closest('.toolbar') : null;
  const lab = !host && bar && bar.closest ? bar.closest('label') : null;   // (the network page: the sound switch's label, no toolbar — beside it, not over the game)
  if (host) host.appendChild(btn); else if (lab && lab.insertAdjacentElement) lab.insertAdjacentElement('afterend', btn);
  else { btn.style.cssText += ';position:fixed;right:8px;bottom:8px;z-index:31'; document.body.appendChild(btn); }
  const el = mk('div', 'position:fixed;right:12px;top:60px;z-index:40;width:min(460px,92vw);padding:10px 12px;background:rgba(20,16,10,.95);color:#f3e6cc;'
    + 'font:13px/1.4 system-ui,sans-serif;border:1px solid #ffb347;border-radius:6px;box-shadow:0 4px 14px #000a'); el.id = 'mg-panel'; el.hidden = true;
  const row = (label, input) => { const d = mk('label', 'display:block;margin:5px 0'), s = mk('span', 'display:inline-block;width:70px', label); d.append(s, input); return d; };
  const inp = (type, ph) => { const i = mk('input', 'width:calc(100% - 80px);font:12px monospace;background:#1c150e;color:#f3e6cc;border:1px solid #8a6a3a;padding:3px');
    i.type = type; i.placeholder = ph; i.autocomplete = 'off'; i.spellcheck = false; for (const ev of ['keydown', 'keyup']) i.addEventListener(ev, (e) => e.stopPropagation()); return i; };
  const radio = (v, txt) => { const l = mk('label', 'display:block'), r = mk('input'); r.type = 'radio'; r.name = 'mg-tryb'; r.value = v;
    l.append(r, document.createTextNode(' ' + txt)); return [l, r]; };
  const [la, ra] = radio('automat', 'automat — wujek sam: kwestie, ankiety, scenariusze, zero sieci (domyślnie)');
  const [lm, rm] = radio('model', 'model — mój własny (woła go tylko ta strona gospodarza)');
  const preset = mk('select', 'width:calc(100% - 80px);font:12px system-ui'); for (const [k, [t]] of Object.entries(MGMV.presets)) { const o = mk('option', '', t); o.value = k; preset.append(o); }
  const url = inp('text', ''), name = inp('text', ''), key = inp('password', 'klucz (opcjonalny)'), st = mk('pre', 'margin:6px 0;white-space:pre-wrap;font:11px/1.35 monospace;color:#bfe6ff');
  const help = mk('div', 'font-size:11px;color:#b8a88c;margin-top:4px', 'Klucz zostaje tylko w tej przeglądarce (localStorage gospodarza): nie trafia do Taśmy, zapisu, zaproszenia, '
    + 'czatu ani do gości. Model dostaje fakty, tempo i czat jako dane i odpowiada jedną komendą z listy — gospodarz sprawdza ją jak każdą komendę Taśmy. '
    + 'Lokalny model (Ollama, LM Studio) działa, gdy gra jest otwarta z localhost. Klucz idzie tylko przez https:// (http:// tylko do localhost). '
    + 'Wybierz model bez „myślenia” (np. llama, qwen2.5) — model myślący nie zmieści odpowiedzi w limicie słów. '
    + 'Płatnego dostawcy nie ma domyślnie: bez ustawienia gra wujek-automat.');
  const btns = mk('div', 'margin-top:6px'), b = (t, f) => { const x = mk('button', 'margin:2px 4px 2px 0;font:12px system-ui', t); x.type = 'button'; x.addEventListener('click', f); btns.append(x); };
  const fill = () => { const p = MGMV.presets[preset.value] || MGMV.presets.wlasny; url.placeholder = p[1]; name.placeholder = p[2] || 'nazwa modelu'; };
  preset.addEventListener('change', () => { fill(); const p = MGMV.presets[preset.value][1];   // (a local one's address filled in; another's left to type)
    if (!url.value || Object.values(MGMV.presets).some((q) => q[1] === url.value)) url.value = /localhost/.test(p) ? p : ''; });
  b('Zapisz', () => mgmvSave()); b('Test', () => { const why = mgmvSave(); if (why || !MGM.on) { mgmvStatus(why ? 'test: ' + why : 'test: wybierz „model” i zapisz'); return; }
    mgmvStatus('test: czekam na model…'); mgmTest().then((r) => mgmvStatus(r.ok ? `test OK (${r.ms} ms): ${r.komenda}${r.tekst ? ' — „' + r.tekst + '”' : ''}`
      : `test NIE (${r.why}${r.ms != null ? ', ' + r.ms + ' ms' : ''})`)); });
  b('Usuń klucz', () => { mgmvSet(MGMV.keyS, ''); key.placeholder = 'klucz (opcjonalny)'; mgmvApply(); mgmvStatus('klucz usunięty z tej przeglądarki'); });
  b('Zamknij', () => { el.hidden = true; });
  el.append(mk('b', 'display:block;margin-bottom:4px;color:#ffcf8a', 'Mistrz gry: automat / model'), la, lm, row('rodzaj', preset), row('adres', url), row('model', name),
    row('klucz', key), btns, st, help);
  document.body.append(el); Object.assign(MGMV, { el, btn, st, f: { auto: ra, model: rm, preset, url, name, key } });
  const c = mgmvCfg(); (mgmvGet(MGMV.trybS) === 'model' ? rm : ra).checked = true; preset.value = MGMV.presets[c.preset] ? c.preset : 'wlasny'; fill();
  url.value = c.url || ''; name.value = c.model || ''; if (mgmvGet(MGMV.keyS)) key.placeholder = 'zapisany w tej przeglądarce (••••)';
  btn.addEventListener('click', () => { el.hidden = !el.hidden; mgmvStatus(); }); mgmvStatus(); }
function mgmvTick() {   // twice a second: a page that turned guest drops the model; the button's words
  if (typeof CZATV === 'object' && CZATV.role === 'guest' && MGM.on && !MGMV.mock) mgmConfig(null); if (MGMV.btn) MGMV.btn.textContent = mgmvLabel();
  if (MGMV.el && !MGMV.el.hidden && ++MGMV.t % 2 === 0) mgmvStatus(); }
function hud_2350_mgm(c) {   // Z317: the legend's line with the whole map open — who is the game master now
  if (typeof miniMode !== 'function' || miniMode() !== 'big' || typeof MG !== 'object' || !MG.on) return; const S = mgmStatus();
  const t = MGMV.mock ? 'Mistrz gry: model (makieta w przeglądarce, bez sieci) — wujek mówi jego słowami' : S.tryb === 'model'
    ? `Mistrz gry: model „${S.model}” (${S.godz}/${MGM.lim.godz} na godzinę) — przycisk „Mistrz gry” pod obrazem`
    : 'Mistrz gry: automat (wujek sam, bez sieci) — własny model: przycisk „Mistrz gry” pod obrazem';
  const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48)), y = miniLegNext();   // (zwyp2: the legend's next line)
  g.save(); g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3;
  g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#8fd6ff'; g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
if (typeof addEventListener === 'function' && typeof document !== 'undefined' && !/[?&]test\b/.test(mgmvPage())) {
  mgmvApply(); mgmvBuild(); setInterval(mgmvTick, 500); }
