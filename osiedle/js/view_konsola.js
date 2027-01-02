// @furki rank=2002 view
// furki — Z352 „konsola” (zuwA, D489). Michał 21.12 12:38: „Nie widzę konsoli pod tyldą! Jest tylko czat pod T - to jakiś kompromis, ale konsola
// także powinna być i nie może umknąć” and 12:55: „konsola ma być z prawdziwego zdarzenia: Message Of The Day, logi, warningi i KOMENDY! Także
// parser komend! /help pwinno dawać znać, jakie komendy są dostępne!”. The key left of 1 (~, code Backquote; „§” on a Mac's ISO keyboard) opens
// and closes it — apart from the chat (T); Esc closes too. Open: the message of the day on top (the version, the board, the players, the host,
// a tip of the day, „wpisz /help”), under it the log — info, warnings, errors in their colours — fed by the game's messages (W.events), the
// chat and the game master's lines, the tape's commands and refusals, the model's answers (a timeout: „model nie odpowiada”), the network
// (seat, guests, the town page's status), the page's script errors and console warnings, the voice's failure; a refused card („brak żetonów”)
// is a warning. The input: a parser (a name and arguments, „…” / "…" / '…' quoted, numbers as numbers, a leading / optional), Tab completes
// the name and the arguments, ↑ ↓ the history (kept, 50), clear errors („nieznane polecenie — wpisz /help”, with the nearest name). /help lists
// the commands of the caller's role with one line each, /help <polecenie> its details; the host's commands (scen, mg, ankieta) are refused
// on a guest's page with a word why. Commands that need the host go through what is there: the chat (/karta, /kup, /dzielnica, /ankieta — the
// host's automat hears them, karty.js, poll.js) and the tape (scen.start, scen.stop as the host). Closed, it takes no key but its own; open,
// its input holds the keyboard (the game's keys let go when it opens — the window's blur, as the chat). Not missed: a warning or an error
// while it is closed shows a small note in the corner („~ konsola: 1 ostrzeżenie”), the key card has its row, the start screen's scroller and
// the sandbox's legend say it. View only: never W (the tape's commands are the host's, as from the tape's panel).
// D506 (repair): the log is drawn at most once a tick (konLog marks it, konTick draws; a key — Enter, Tab, opening — draws at once, once); a
// guest's MOTD has no host-only tip; a host-only name typed short by a guest („/sc”) says it is the host's, not „nieznane”; /scen <name>: the
// whole name starts it, a unique start of one („/scen wy”) asks first — „wy” = wyscig, the input filled with /scen wyscig, Enter confirms —
// and a start of several lists them.
const KON = { open: false, el: null, out: null, inp: null, motd: null, note: null, lines: [], keep: 600, filt: { lvl: 'info', q: '' }, hist: [], hi: -1, draft: '',
  seen: new WeakSet(), role: null, np: -1, status: '', es: null, unread: { warn: 0, error: 0 }, noteT: 0, cmds: new Map(), fr: [], W: null, tickN: 0,
  dirty: false, draws: 0, fill: '' };
const KONLVL = { info: 0, warn: 1, error: 2 }, KONCOL = { info: '#e8dcc4', warn: '#ffcc55', error: '#ff6b5b', ty: '#8fd6ff', motd: '#ffb347', mg: '#8fd6ff', konsola: '#c8f0b0' };
const konNow = () => (typeof performance === 'object' && performance ? performance.now() : Date.now());
const konFold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l');
const konW = () => (typeof W === 'object' && W && W.players ? W : null);
const konRole = () => (typeof CZATV === 'object' && CZATV && (CZATV.role === 'guest' || CZATV.role === 'host') ? CZATV.role : 'solo');
const konHost = () => konRole() !== 'guest' || (typeof opJa === 'function' && opJa());   // zv269 (Z451, D905): a guest the host made an operator (view_op.js)
const konMe = () => { const w = konW(); return w && (typeof czatMe === 'function' ? czatMe() : w.players[0]); };
const konNick = (w, id) => (typeof mgNick === 'function' ? mgNick(w, id) : 'gracz ' + id);
function konLog(lvl, src, text) {   // a line into the log (any module may call it: konLog('warn', 'radio', 'strumień milczy'))
  const L = { t: konNow(), lvl: KONLVL[lvl] != null ? lvl : 'info', src: String(src || ''), text: String(text == null ? '' : text) };
  KON.lines.push(L); if (KON.lines.length > KON.keep) KON.lines.splice(0, KON.lines.length - KON.keep);
  if (L.lvl !== 'info' && !KON.open) { KON.unread[L.lvl]++; KON.noteT = L.t; } if (KON.open) KON.dirty = true; return L; }   // (D506: drawn by the tick)
const konSay = (lvl, T) => (Array.isArray(T) ? T : [T]).filter((x) => x != null).map((t) => konLog(lvl, 'konsola', t));
// ---- the parser
const KONQ = { '"': ['"'], "'": ["'"], '„': ['”', '"', '“'], '“': ['”', '"'], '«': ['»'] };
function konParse(line) {   // „/name arg "two words" 12” → { name, args, raw } | { err } | null (nothing typed)
  const s = String(line == null ? '' : line).trim(); if (!s) return null; const out = []; let cur = '', q = null, any = false;
  for (const ch of s) {
    if (q) { if (q.includes(ch)) { q = null; out.push({ v: cur, q: true }); cur = ''; any = false; } else cur += ch; continue; }
    if (KONQ[ch] && !any) { q = KONQ[ch]; continue; }   // (a quote opens a word, only at its start)
    if (/\s/.test(ch)) { if (any) { out.push({ v: cur }); cur = ''; any = false; } continue; }
    cur += ch; any = true; }
  if (q) return { err: `niezamknięty cudzysłów — zamknij go znakiem ${q[0]}` }; if (any) out.push({ v: cur });
  const head = out.shift(), name = konFold(head.v.replace(/^[/!]+/, ''));
  if (!name || head.q) return { err: 'najpierw nazwa polecenia — wpisz /help' };
  return { name, args: out.map((a) => (!a.q && /^-?\d+(?:[.,]\d+)?$/.test(a.v) ? Number(a.v.replace(',', '.')) : a.v)), raw: s }; }
// ---- the commands: konCmd(name, { role 'all' | 'host', use, desc, more: [lines], opts: (k) => [candidates of argument k], run(args) → lines })
const KONALIAS = { pomoc: 'help', '?': 'help', h: 'help', czysc: 'czysc', clear: 'czysc', cls: 'czysc', players: 'gracze', gracz: 'gracze', stan: 'status',
  karty: 'karta', scena: 'scen', scenariusz: 'scen', filter: 'filtr', logi: 'log' };
function konCmd(name, d) { KON.cmds.set(name, { name, role: 'all', use: '/' + name, desc: '', more: [], opts: null, ...d }); }
const konOk = (C) => C.role === 'all' || konHost();
const konFind = (n) => KON.cmds.get(n) || KON.cmds.get(KONALIAS[n]) || null;
function konNear(n) {   // the nearest name the caller may use: a prefix, else at most two letters off
  const L = [...KON.cmds.values()].filter(konOk).map((C) => C.name), p = L.filter((x) => x.startsWith(n)); if (p.length) return p[0];
  const ed = (a, b) => { const D = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) D[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return D[a.length][b.length]; };
  let best = null, bd = 3; for (const x of L) { const d = ed(n, x); if (d < bd) { bd = d; best = x; } } return best; }
function konRun(line) {   // a typed line: echoed, parsed, run → the lines it wrote
  const p = konParse(line); if (!p) return []; const n0 = KON.lines.length; konLog('info', 'ty', String(line).trim());
  if (p.err) { konSay('error', p.err); return KON.lines.slice(n0); }
  const C = konFind(p.name);
  const H = C ? null : [...KON.cmds.values()].filter((x) => !konOk(x) && x.name.startsWith(p.name));   // D506: a guest's „/sc” — the host's /scen
  if (H && H.length) { konSay('warn', `${H.map((x) => '/' + x.name).join(', ')} — tylko dla gospodarza, a Ty jesteś gościem. Poproś go na czacie (T).`); return KON.lines.slice(n0); }
  if (!C) { const s = konNear(p.name); konSay('error', `nieznane polecenie „${p.name}” — wpisz /help${s ? ` (może /${s}?)` : ''}`); return KON.lines.slice(n0); }
  if (!konOk(C)) { konSay('warn', `/${C.name} — tylko dla gospodarza, a Ty jesteś gościem. Poproś go na czacie (T).`); return KON.lines.slice(n0); }
  if (konRole() === 'guest' && C.role === 'host') { const r = konChat(String(line).trim());   // Z451 (D905): an operator's — the host runs it (view_op.js opZGosc)
    if (typeof r === 'object') konLog(r.lvl, 'konsola', r.text); else konLog('info', 'konsola', r); return KON.lines.slice(n0); }
  try { const r = C.run(p.args, p); if (r != null) for (const x of Array.isArray(r) ? r : [r]) if (x != null) {
    if (typeof x === 'object') konLog(x.lvl, 'konsola', x.text); else konLog('info', 'konsola', x); } }
  catch (e) { konSay('error', `/${C.name}: błąd — ${(e && e.message) || e}`); }
  return KON.lines.slice(n0); }
const konWarn = (text) => ({ lvl: 'warn', text }), konErr = (text) => ({ lvl: 'error', text });
const konChat = (t) => { if (typeof czatSend !== 'function') return konErr('czat niedostępny na tej stronie'); const r = czatSend(t) || {};
  return r.ok === false ? konErr(`nie wysłano: ${r.why || 'czat'}`) : `wysłano na czat: ${t}${konRole() === 'guest' ? ' (gospodarz to rozpatrzy)' : ''}`; };
function konTape(op, a) {   // the host's command onto the tape (as the tape's panel and the scenes) → its refusal, or ''
  const w = konW(); if (!w || typeof tapeSend !== 'function') return 'taśma niedostępna'; const m = tapeSend(w, op, a, 'host');
  if (!m || !m.seq) return (m && m.why) || 'odmowa'; if (typeof RECR !== 'undefined' && RECR && typeof recCmd === 'function') recCmd(RECR, RECR.keys.length, m); return ''; }
konCmd('help', { use: '/help [polecenie]', desc: 'lista poleceń dla Ciebie; /help <polecenie> — szczegóły', opts: () => [...KON.cmds.values()].filter(konOk).map((C) => C.name),
  run: (a) => { if (a.length) { const C = konFind(konFold(String(a[0]).replace(/^\//, ''))); if (!C) return konErr(`nie ma polecenia „${a[0]}” — wpisz /help`);
      return [C.use + ' — ' + C.desc, ...C.more, C.role === 'host'
        ? (konRole() === 'guest' && konHost() ? 'polecenie gospodarza — jako operator wysyłasz je, wykonuje je gospodarz' : konHost() ? 'tylko gospodarz (Ty nim jesteś)'
          : 'tylko gospodarz — Ty jesteś gościem, więc nie dla Ciebie') : 'dla każdego']; }   // (zv269: an operator guest's own line)
    const role = konRole(), mine = [...KON.cmds.values()].filter(konOk), rest = [...KON.cmds.values()].filter((C) => !konOk(C));
    return [`Polecenia (${role === 'guest' ? 'jesteś gościem' : role === 'host' ? 'jesteś gospodarzem' : 'grasz sam — jesteś też gospodarzem'}):`,
      ...mine.map((C) => `  ${C.use} — ${C.desc}`), ...(rest.length ? [`  (gospodarz ma też: ${rest.map((C) => '/' + C.name).join(', ')})`] : []),
      '/help <polecenie> — szczegóły · Tab dopełnia · ↑ ↓ historia · ~ albo Esc zamyka · bez ukośnika też działa']; } });
konCmd('status', { use: '/status', desc: 'wersja, plansza, gra, mistrz gry, głos, filtr, radio', run: () => konStatus() });
konCmd('gracze', { use: '/gracze', desc: 'kto gra: numer, nick, auto albo pieszo, punkty', run: () => { const w = konW(); if (!w) return konWarn('jeszcze nie ma świata');
  const me = konMe(); return w.players.map((P, i) => `  #${P.id} ${konNick(w, P.id)}${me && P.id === me.id ? ' (ty)' : ''}${i === 0 ? ' (gospodarz)' : ''}${P.bot ? ' [bot]' : ''} — `
    + `${P.dead ? 'nie żyje' : P.car && !P.foot ? 'w aucie' : 'pieszo'} · ${P.score | 0} pkt`).concat([`razem: ${w.players.length}`]); } });
konCmd('ankieta', { role: 'host', use: '/ankieta [co…]', desc: 'ankieta mistrza gry dla wszystkich (bez nazw — wybierze sam)', opts: () => (typeof SCEN === 'object' ? SCEN.ids : []),
  more: ['np. /ankieta żniwa wyścig — przez czat, jak „/ankieta” wpisana w T; głosuje się 1–4'], run: (a) => konChat(['/ankieta', ...a].join(' ')) });
konCmd('karta', { use: '/karta [1–5 [nick] | kup | dzielnica [cena]]', desc: 'Twoje karty i żetony; zagraj, dobierz za żeton, kup dzielnicę',
  opts: () => ['1', '2', '3', '4', '5', 'kup', 'dzielnica'], more: ['przez czat do gospodarza (jak klawisze 5–9, 0, J) — bez żetonu odmowa jest ostrzeżeniem w logu'],
  run: (a) => { const w = konW(), me = konMe(), E = w && w.eko; const k = a.length ? konFold(String(a[0])) : '';
    if (!k) { if (!E || !me) return konWarn('karty nie działają na tej planszy (albo jeszcze nie rozdane)'); const h = E.h[me.id] || [];
      return [`żetony: ${E.t[me.id] | 0} · karty: ${h.length ? h.map((c, i) => `${i + 1} ${KARTY.talia[c].n} (${KARTY.talia[c].z} żet.)`).join(' · ') : 'brak'}`]; }
    if (k === 'kup') return konChat('/kup'); if (k === 'dzielnica') return konChat(['/dzielnica', ...a.slice(1)].join(' '));
    if (Number.isInteger(a[0]) && a[0] >= 1 && a[0] <= 5) return konChat(['/karta', a[0], ...a.slice(1)].join(' '));
    return konErr('która karta? /karta 1–5 [nick], /karta kup, /karta dzielnica — /help karta'); } });
konCmd('scen', { role: 'host', use: '/scen [lista | <nazwa> | stop [nr]]', desc: 'scenariusz mistrza gry: start, lista, koniec (Taśma)',
  opts: () => ['lista', 'stop', ...(typeof SCEN === 'object' ? SCEN.ids : [])], more: ['np. /scen wyscig — „Wyścig o Złotą Felgę” w pobliżu; /scen stop — kończy trwający'],
  run: (a) => { if (typeof SCEN !== 'object' || typeof VENUE !== 'object') return konWarn('brak katalogu scenariuszy na tej stronie'); const w = konW(), k = a.length ? konFold(String(a[0])) : 'lista';
    const live = w && w.venues ? w.venues.list.filter((I) => I.st === 'on') : [];
    if (k === 'lista') return [...SCEN.ids.map((id) => `  ${id} — ${VENUE.defs[id].show.legenda}`), live.length ? 'trwa: ' + live.map((I) => `#${I.n} ${I.def}`).join(', ') : 'nic nie trwa'];
    if (k === 'stop') { const I = Number.isInteger(a[1]) ? live.find((x) => x.n === a[1]) : live[live.length - 1]; if (!I) return konWarn('żaden scenariusz nie trwa');
      const why = konTape('scen.stop', { n: I.n }); return why ? konErr(`nie zakończono: ${why}`) : `koniec scenariusza #${I.n} (${I.def}) — na Taśmie`; }
    const id = SCEN.ids.find((x) => x === k), M = id ? [id] : SCEN.ids.filter((x) => x.startsWith(k));   // D506: the whole name, or ask
    if (!M.length) return konErr(`nie ma scenariusza „${a[0]}” — /scen lista`);
    if (M.length > 1) return konErr(`„${a[0]}” pasuje do: ${M.join(', ')} — dopisz więcej liter`);
    if (!id) { KON.fill = '/scen ' + M[0]; return konWarn(`„${a[0]}” = ${M[0]} (${VENUE.defs[M[0]].show.legenda})? Enter potwierdza — wpisane: /scen ${M[0]}`); }
    const why = konTape('scen.start', { id, pod: 0 }); return why ? konErr(`nie rusza: ${why}`) : `rusza: ${VENUE.defs[id].show.legenda} — znacznik na mapie (M)`; } });
konCmd('mg', { role: 'host', use: '/mg [on | off | automat | model]', desc: 'mistrz gry: włącz, wyłącz, automat albo Twój model',
  opts: () => ['on', 'off', 'automat', 'model'], more: ['model: adres i klucz ustawiasz w panelu „Mistrz gry”; bez nich — ostrzeżenie i panel się otwiera'],
  run: (a) => { if (typeof MG !== 'object') return konWarn('brak mistrza gry na tej stronie'); const k = a.length ? konFold(String(a[0])) : '';
    const tryb = () => (typeof mgmStatus === 'function' ? mgmStatus() : { tryb: 'automat', model: '' }), say = () => { const S = tryb();
      return `mistrz gry: ${MG.on ? 'włączony' : 'wyłączony'} · ${S.tryb === 'model' ? 'model ' + S.model + (S.czeka ? ' (myśli)' : '') : 'automat'}`; };
    if (!k) return say(); if (k === 'on' || k === 'wl') { MG.on = true; return say(); } if (k === 'off' || k === 'wyl') { MG.on = false; return say(); }
    const V = typeof MGMV === 'object' && typeof mgmvApply === 'function' ? MGMV : null;
    if (k === 'automat') { if (V) { mgmvSet(V.trybS, 'automat'); mgmvApply(); } else if (typeof mgmConfig === 'function') mgmConfig(null); return say(); }
    if (k === 'model') { if (!V) return konWarn('panelu modelu nie ma na tej stronie'); mgmvSet(V.trybS, 'model'); const why = mgmvApply();
      if (why || tryb().tryb !== 'model') { if (V.btn && typeof V.btn.click === 'function') V.btn.click();
        return konWarn(`model nie ruszył${why ? ': ' + why : ''} — ustaw adres w panelu „Mistrz gry”`); }
      return say(); }
    return konErr('/mg on, off, automat albo model — /help mg'); } });
konCmd('radio', { use: '/radio [nast | na-zywo | wyl | lista]', desc: 'radio w aucie: następna stacja, na żywo, wyłącz, lista', opts: () => ['nast', 'na-zywo', 'wyl', 'lista'],
  run: (a) => { if (typeof RADIO !== 'object') return konWarn('radia nie ma na tej stronie'); const R = RADIO, k = a.length ? konFold(String(a[0])) : '';
    const now = () => (R.cur ? `gra: ${R.cur.name}${R.cur.live ? ' (na żywo)' : ''}` : R.car ? 'radio cicho' : 'radio gra tylko w aucie');
    if (!k) return now(); if (k === 'lista') return R.list().map((s, i) => `  ${i + 1} ${s.name}${s.live ? ' (na żywo)' : ''}`);
    if (k === 'nast' || k === 'next') { R.next(); return R.say || now(); } if (k === 'na-zywo' || k === 'nazywo' || k === 'live') { R.liveNext(); return R.say || now(); }
    if (k === 'wyl' || k === 'off') { if (R.car) R.pick.set(R.car, -1); R.tune(null); return 'radio wyłączone'; } return konErr('/radio nast, na-zywo, wyl albo lista'); } });
const KONPIX = ['bez', 'lekko', 'retro', 'mocno', 'crt', 'crt-caly', 'srednio'];   // (PIXSETS' numbers; Z339: srednio the default, shown in PIXORD's order)
const konPixList = () => (typeof PIXORD === 'object' ? PIXORD.map((i) => KONPIX[i]) : KONPIX);
konCmd('filtr', { use: '/filtr [bez | lekko | srednio | retro | mocno | crt | crt-caly]', desc: 'filtr obrazu (jak USTAWIENIA → GRAFIKA), zapamiętany', opts: () => konPixList(),
  run: (a) => { if (typeof PIXSETS === 'undefined' || typeof pixSet !== 'function') return konWarn('filtra nie ma na tej stronie');
    if (!a.length) return `filtr: ${PIXSETS[PIX.at].n} · do wyboru: ${konPixList().join(', ')}`; const k = konFold(String(a.join('-'))).replace(/\s+/g, '-');
    const i = Number.isInteger(a[0]) ? a[0] : KONPIX.indexOf(k) >= 0 ? KONPIX.indexOf(k) : KONPIX.findIndex((x) => x.startsWith(k));
    if (!(i >= 0 && i < PIXSETS.length)) return konErr(`nie ma filtra „${a.join(' ')}” — ${konPixList().join(', ')}`); pixSet(i); if (typeof pixKeep === 'function') pixKeep('pix', i);
    return `filtr: ${PIXSETS[PIX.at].n}`; } });
konCmd('log', { use: '/log [info | warn | error] [szukany tekst]', desc: 'co pokazuje log: od poziomu, z tekstem; samo /log — liczby', opts: () => ['info', 'warn', 'error', 'wszystko'],
  run: (a) => { if (!a.length) { const c = (l) => KON.lines.filter((L) => L.lvl === l).length; return `log: od „${KON.filt.lvl}”${KON.filt.q ? `, z „${KON.filt.q}”` : ''} · `
      + `info ${c('info')}, ostrzeżenia ${c('warn')}, błędy ${c('error')}`; }
    const k = konFold(String(a[0])), lv = { info: 'info', wszystko: 'info', all: 'info', warn: 'warn', ostrzezenia: 'warn', error: 'error', bledy: 'error', blad: 'error' }[k];
    KON.filt = lv ? { lvl: lv, q: a.slice(1).join(' ') } : { lvl: 'info', q: a.join(' ') }; KON.dirty = true;
    return `log: od „${KON.filt.lvl}”${KON.filt.q ? `, z „${KON.filt.q}”` : ''}`; } });
konCmd('czysc', { use: '/czysc', desc: 'czyści log', run: () => { KON.lines.length = 0; KON.unread = { warn: 0, error: 0 }; KON.dirty = true; return null; } });
// ---- what it says
function konStatus() {
  const w = konW(), role = konRole(), fps = KON.fr.length > 1 ? Math.round((KON.fr.length - 1) * 1000 / (KON.fr[KON.fr.length - 1] - KON.fr[0])) : null;
  const ver = typeof document === 'object' && document && (String(document.title || '').match(/v\d+/) || [])[0], map = typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.name : '?';
  const S = typeof mgmStatus === 'function' ? mgmStatus() : null, R = typeof RADIO === 'object' ? RADIO : null;
  return [`FURKI ${ver || ''} · plansza: ${map}${w ? ` · cykl ${w.cycle}` : ''}${fps ? ` · ${fps} klatek/s` : ''}`,
    `gra: ${role === 'guest' ? 'gość u gospodarza' : role === 'host' ? 'gospodarz w sieci' : 'sam'} · graczy ${w ? w.players.length : 0}`,
    typeof MG === 'object' ? `mistrz gry: ${MG.on ? 'włączony' : 'wyłączony'}${S ? ' · ' + (S.tryb === 'model' ? 'model ' + S.model : 'automat') : ''}` : null,
    typeof LEKTOR === 'object' ? `głos: ${LEKTOR.NAMES[LEKTOR.which()]}${LEKTOR.mowa ? ` · czeka ${LEKTOR.mowa.q.length}` : ''}`
      + `${LEKTOR.es && LEKTOR.es.err ? ' · BŁĄD: ' + LEKTOR.es.err : ''}` : null,
    typeof PIXSETS !== 'undefined' && typeof PIX === 'object' ? `filtr: ${PIXSETS[PIX.at].n}`
      + (typeof pixGpuStatus === 'function' && pixOn() ? ' · ' + pixGpuStatus() : '') : null,   // (zgpu: on the GPU or 2D, and why)
    R ? `radio: ${R.cur ? R.cur.name : R.car ? 'cicho' : 'poza autem'}` : null].filter(Boolean); }
const KONTIP = ['Shift+B w aucie — radio na żywo', 'M — mapa: w rogu, cała, wyłączona', 'T — czat z wujkiem: „wujek, dowcip”', 'Tab — wachlarz kart, 5–9 zagrywa',
  'gospodarz: /scen wyscig — Wyścig o Złotą Felgę', '/filtr srednio — piksele domyślne, /filtr retro — mocniejsze',
  'E przy prędkości — wyskok z auta', '/log warn — same ostrzeżenia i błędy'];
function konMotd() {   // the message of the day (top of the open console)
  const w = konW(), role = konRole(), ver = typeof document === 'object' && document && (String(document.title || '').match(/v\d+/) || [])[0];
  const map = typeof MAPNOW === 'object' && MAPNOW ? MAPNOW.name : '?', me = konMe(), host = w && w.players[0], d = new Date();
  const day = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), n = (l) => KON.lines.filter((L) => L.lvl === l).length;
  const tips = role === 'guest' ? KONTIP.filter((t) => !/^gospodarz:/.test(t)) : KONTIP;   // D506: a guest's tip of the day is his
  return [`FURKI ${ver || ''} — konsola · ${d.toLocaleDateString ? d.toLocaleDateString('pl-PL') : ''}`,
    `plansza: ${map} · graczy: ${w ? w.players.length : 0}${w && w.players.length ? ` (${w.players.slice(0, 6).map((P) => konNick(w, P.id)).join(', ')}${w.players.length > 6 ? '…' : ''})` : ''}`
      + ` · gospodarz: ${host ? konNick(w, host.id) : '—'}${role !== 'guest' && me && host && me.id === host.id ? ' (ty)' : ''}${role === 'guest' ? ' · Ty: gość' : ''}`,
    `dziś: ${tips[day % tips.length]}${n('warn') + n('error') ? ` · w logu: ostrzeżenia ${n('warn')}, błędy ${n('error')} (/log warn)` : ''}`,
    'wpisz /help — lista poleceń · Tab dopełnia · ↑ ↓ historia · ~ albo Esc zamyka']; }
// ---- the feeds (4 × a second, and the page's own errors at once)
function konFeed() {
  const w = konW(), me = konMe(); if (w !== KON.W) { KON.W = w; KON.np = -1; } if (!w) return;
  if (w.players.length !== KON.np) { if (KON.np >= 0) konLog('info', 'sieć', `graczy: ${KON.np} → ${w.players.length}`); KON.np = w.players.length; }
  const r = konRole();
  if (r !== KON.role) { if (KON.role) konLog('info', 'sieć', r === 'guest' ? 'grasz u gospodarza (gość)' : r === 'host' ? 'prowadzisz grę w sieci (gospodarz)' : 'gra sama'); KON.role = r; }
  for (const e of (typeof eventsFor === 'function' && me ? eventsFor(w, me.id) : w.events || []).slice().reverse()) if (e && !KON.seen.has(e)) {
    KON.seen.add(e); if (e.text) konLog('info', 'gra', e.text); }
  if (typeof CZATV === 'object' && CZATV.mine) for (const L of CZATV.mine) if (!KON.seen.has(L)) { KON.seen.add(L); if (L.k === 'pauza') continue;
    konLog(L.k === 'nie' || L.kara ? 'warn' : 'info', L.who === 'mg' ? 'mg' : L.who === 'gracz' ? L.name || 'czat' : 'czat', L.text); }
  for (const e of w.tape || []) if (!KON.seen.has(e)) { KON.seen.add(e); const O = typeof OPS === 'object' && OPS[e.op];
    let s = e.op; try { if (e.ok && O && O.show) s = O.show(w, e.a); } catch (x) { s = e.op; }
    konLog(e.ok ? 'info' : 'warn', 'taśma', `#${e.seq} ${s} (${e.by})${e.ok ? '' : ' — odmowa: ' + e.why}`); }
  if (typeof MGM === 'object' && MGM.log) for (const e of MGM.log) if (!KON.seen.has(e)) { KON.seen.add(e);
    konLog(e.wynik === 'ok' ? 'info' : 'warn', 'model', e.wynik === 'ok' ? `model: ${e.op || 'ok'}${e.ms != null ? ` (${Math.round(e.ms)} ms)` : ''}`
      : `model ${e.wynik === 'spóźniona' || e.wynik === 'awaria' ? 'nie odpowiada' : e.wynik}${e.why ? ': ' + e.why : ''}`); }
  const es = typeof LEKTOR === 'object' && LEKTOR.es ? LEKTOR.es.err : null; if (es && es !== KON.es) konLog('warn', 'głos', `Komputerek milczy (${es}) — sam napis`); KON.es = es;
  const st = typeof document === 'object' && document && document.getElementById ? document.getElementById('status') : null, t = st && st.textContent ? st.textContent.trim() : '';
  if (t && t !== KON.status) { KON.status = t; konLog(/błąd|nie udało|odmow|zerwan|rozłącz/i.test(t) ? 'warn' : 'info', 'sieć', t); } }
// ---- the page
function konBuild() {
  if (KON.el || typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return;
  const mk = (tag, css) => { const e = document.createElement(tag); if (e && e.style && css) e.style.cssText = css; return e; }, el = mk('div');
  if (!el || !el.style || typeof el.append !== 'function') return;   // (a test's stand-in DOM without it: no console)
  el.id = 'konsola'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Konsola: wiadomość dnia, logi, ostrzeżenia, polecenia');
  el.style.cssText = 'position:fixed;left:0;right:0;top:0;height:46vh;z-index:60;display:flex;flex-direction:column;background:rgba(12,9,6,.95);color:#e8dcc4;'
    + 'font:13px/1.4 ui-monospace,Menlo,Consolas,monospace;border-bottom:2px solid #ffb347;box-shadow:0 6px 18px #000c';
  const motd = mk('div', 'padding:6px 10px;color:#ffb347;border-bottom:1px solid #4a3a24;white-space:pre-wrap'), out = mk('div', 'flex:1;overflow-y:auto;padding:4px 10px;white-space:pre-wrap');
  const row = mk('div', 'display:flex;align-items:center;gap:6px;padding:4px 10px;border-top:1px solid #4a3a24'), pr = mk('span', 'color:#ffb347'), inp = mk('input',
    'flex:1;background:#1c150e;color:#f3e6cc;border:1px solid #ffb347;border-radius:3px;padding:3px 6px;font:13px ui-monospace,Menlo,Consolas,monospace');
  pr.textContent = '>'; inp.type = 'text'; inp.id = 'konsola-in'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.maxLength = 300;
  inp.placeholder = 'polecenie — /help pokaże wszystkie'; inp.setAttribute('aria-label', 'Polecenie konsoli');
  inp.addEventListener('keydown', konKey); inp.addEventListener('keyup', (e) => e.stopPropagation()); inp.addEventListener('keypress', (e) => e.stopPropagation());
  row.append(pr, inp); el.append(motd, out, row);
  const note = mk('div', 'position:fixed;left:8px;bottom:8px;z-index:59;padding:3px 8px;background:rgba(14,10,8,.85);color:#ffcc55;border:1px solid #ffcc55;'
    + 'border-radius:3px;font:12px ui-monospace,Menlo,Consolas,monospace;pointer-events:none'); note.hidden = true; note.id = 'konsola-note';
  document.body.append(el, note); Object.assign(KON, { el, out, inp, motd, note });
  const st = mk('style'); if (st && document.head && typeof document.head.append === 'function') { st.textContent = '#konsola[hidden]{display:none!important}'; document.head.append(st); }
  // (v249 browser run: the inline display:flex outweighed the hidden attribute — the closed console lay over the top of every page, title and room)
  try { const h = JSON.parse(localStorage.getItem('furki.konsola') || '[]'); if (Array.isArray(h)) KON.hist = h.filter((x) => typeof x === 'string').slice(-50); } catch (e) { KON.hist = []; } }
function konDraw() {   // the log as it is filtered, newest at the bottom (text only, never markup)
  if (!KON.out || !KON.open) return; KON.dirty = false; KON.draws++; const lv = KONLVL[KON.filt.lvl] || 0, q = konFold(KON.filt.q);
  const L = KON.lines.filter((x) => KONLVL[x.lvl] >= lv && (!q || konFold(x.text + ' ' + x.src).includes(q))).slice(-300);
  KON.out.replaceChildren(...L.map((x) => { const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    b.style.color = KONCOL[x.src] || (x.lvl === 'info' ? '#b8a88c' : KONCOL[x.lvl]); b.textContent = (x.lvl === 'info' ? '' : x.lvl === 'warn' ? '[uwaga] ' : '[błąd] ')
      + (x.src && x.src !== 'konsola' ? (x.src === 'ty' ? '> ' : x.src + ': ') : ''); s.style.color = x.src === 'ty' ? KONCOL.ty : KONCOL[x.lvl];
    s.textContent = x.text; d.append(b, s); return d; }));
  KON.out.scrollTop = KON.out.scrollHeight; }
function konOpen() {
  konBuild(); if (!KON.el) return false; KON.open = true; KON.el.hidden = false; KON.unread = { warn: 0, error: 0 }; if (KON.note) KON.note.hidden = true;
  try { dispatchEvent(new Event('blur')); } catch (e) { /* (no window) */ }   // (the game's keys held till now are let go — as the chat)
  KON.motd.textContent = konMotd().join('\n'); konDraw(); KON.hi = -1; konFps(); try { KON.inp.focus(); } catch (e) { /* (a stand-in) */ } return true; }
function konFps() {   // the frame rate for /status, counted only while the console is open (v249: a loop of its own all the time doubled every
  // rAF callback — the probes counted 112 „frames” a second at the page's 56, and the frame-time check saw half its intervals near 0 ms)
  if (KON.frOn || typeof requestAnimationFrame !== 'function') return; KON.frOn = true; KON.fr = [];
  const fr = (t) => { if (!KON.open) { KON.frOn = false; return; } KON.fr.push(t); if (KON.fr.length > 61) KON.fr.shift(); requestAnimationFrame(fr); }; requestAnimationFrame(fr); }
function konClose() { KON.open = false; if (!KON.el) return; KON.el.hidden = true; try { KON.inp.blur(); } catch (e) { /* (gone) */ }
  const c = typeof document === 'object' && document.getElementById ? document.getElementById('world') : null; if (c && c.focus) try { c.focus(); } catch (e) { /* (not focusable) */ } }
const konIsKey = (e) => e.code === 'Backquote' || e.key === '`' || e.key === '~' || e.key === '§' || e.key === '±';
function konComplete(v) {   // Tab: the name, then the argument under the cursor → the new line (several: the list into the log, the common start kept)
  const m = /^(\s*)(\/?)(\S*)$/.exec(v), pick = (L, pre, done) => { if (!L.length) return null; if (L.length === 1) return done(L[0] + ' ');
    let c = L[0]; for (const x of L) while (!x.startsWith(c)) c = c.slice(0, -1); konSay('info', L.join('  ')); return c.length > pre.length ? done(c) : null; };
  if (m) { const pre = konFold(m[3]), L = [...KON.cmds.values()].filter(konOk).map((C) => C.name).filter((x) => x.startsWith(pre));
    return pick(L, pre, (s) => m[1] + '/' + s) || v; }
  const p = /^(.*\s)(\S*)$/.exec(v), P = konParse(v); if (!p || !P || P.err) return v; const C = konFind(P.name); if (!C || !C.opts || !konOk(C)) return v;
  const k = /\s$/.test(v) ? P.args.length : P.args.length - 1, pre = konFold(p[2]), L = (C.opts(k) || []).map(String).filter((x) => konFold(x).startsWith(pre));
  return pick(L, pre, (s) => p[1] + s) || v; }
function konKey(e) {   // the console's input: its keys never reach the game
  e.stopPropagation(); const I = KON.inp;
  if (konIsKey(e) || e.code === 'Escape') { e.preventDefault(); konClose(); return; }
  if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); const v = I.value; I.value = ''; KON.hi = -1;
    if (v.trim()) { if (KON.hist[KON.hist.length - 1] !== v) KON.hist.push(v); KON.hist = KON.hist.slice(-50);
      try { localStorage.setItem('furki.konsola', JSON.stringify(KON.hist)); } catch (x) { /* (none) */ }
      konRun(v); KON.motd.textContent = konMotd().join('\n'); konDraw(); if (KON.fill) { I.value = KON.fill; KON.fill = ''; } } return; }
  if (e.code === 'Tab') { e.preventDefault(); I.value = konComplete(I.value); konDraw(); return; }
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { e.preventDefault(); const H = KON.hist; if (!H.length) return;
    if (KON.hi < 0) { KON.draft = I.value; KON.hi = H.length; } KON.hi = Math.max(0, Math.min(H.length, KON.hi + (e.code === 'ArrowUp' ? -1 : 1)));
    I.value = KON.hi >= H.length ? KON.draft : H[KON.hi]; return; }
  if (e.code === 'PageUp' || e.code === 'PageDown') { e.preventDefault(); KON.out.scrollTop += (e.code === 'PageUp' ? -1 : 1) * KON.out.clientHeight * 0.8; } }
function konTick() {   // 4 × a second: the feeds, the note of a warning while closed
  try { konFeed(); } catch (e) { if (!KON.ferr) { KON.ferr = true; konLog('error', 'konsola', 'czytanie logów: ' + ((e && e.message) || e)); } }
  if (KON.dirty && KON.open) konDraw();   // D506: once a tick, however many lines came
  if (!KON.note) return; const u = KON.unread, show = !KON.open && (u.warn || u.error) && konNow() - KON.noteT < 9000;
  KON.note.hidden = !show; if (show) KON.note.textContent = `~ konsola: ${[u.error ? `${u.error} ${u.error === 1 ? 'błąd' : 'błędy'}` : '',
    u.warn ? `${u.warn} ${u.warn === 1 ? 'ostrzeżenie' : 'ostrzeżenia'}` : ''].filter(Boolean).join(', ')}`; }
if (typeof addEventListener === 'function' && typeof document !== 'undefined' && document && document.body) {
  addEventListener('keydown', (e) => { if (!konIsKey(e) || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const q = e.target || {};
    if (/TEXTAREA|SELECT/.test(q.tagName || '') || (q.tagName === 'INPUT' && !/checkbox|radio|button|range/.test(q.type || 'text'))) return;   // (typing elsewhere: a tilde)
    if (typeof CZATV === 'object' && CZATV.open) return; e.preventDefault(); if (KON.open) konClose(); else konOpen(); });
  addEventListener('error', (e) => konLog('error', 'skrypt', `${(e && e.message) || 'błąd'}${e && e.filename ? ` (${String(e.filename).split('/').pop()}:${e.lineno})` : ''}`));
  addEventListener('unhandledrejection', (e) => konLog('error', 'skrypt', 'obietnica: ' + String((e && e.reason && (e.reason.message || e.reason)) || 'odrzucona')));
  if (typeof console === 'object' && console) for (const [k, lv] of [['error', 'error'], ['warn', 'warn']]) { const f = console[k];
    if (typeof f === 'function') console[k] = function (...a) {
      try { konLog(lv, 'skrypt', a.map((x) => (x && x.message) || String(x)).join(' ').slice(0, 300)); } catch (x) { /* never */ } return f.apply(this, a); }; }
  if (typeof TITLE === 'object' && TITLE && TITLE.pass) for (const k of ['Backquote', 'IntlBackslash']) TITLE.pass.add(k);   // (the start screen lets the console through)
  setInterval(konTick, 250); konBuild();
  const ul = document.querySelector && document.querySelector('ul.keys');   // the sandbox's legend „Sterowanie”: its line
  if (ul) { const li = document.createElement('li'), k = document.createElement('kbd'); k.textContent = '~'; li.append(k, ' (klawisz przed 1) konsola: wiadomość dnia, logi '
    + 'i ostrzeżenia, polecenia — /help pokaże wszystkie'); ul.append(li); }
  konLog('info', 'konsola', 'konsola gotowa — wpisz /help'); }
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // the key card: the console's row, before the pause's
  keyCardRows = (o) => { const R = kc0(o), i = R.findIndex((r) => /^P\b/.test(r[0]));
    R.splice(i < 0 ? R.length : i, 0, Object.assign(['~', 'konsola: logi, ostrzeżenia, polecenia (/help)'], { id: 'konsola' })); return R; }; }
