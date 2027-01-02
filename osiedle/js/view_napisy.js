// @furki rank=1847 view
// furki — zui4 (D1053, audyt UI 26.12 U-14; Z429 „Uporządkuj interfejs”; OWN, do weta): the lab's words never reach a player's eyes. Our ticket
// numbers („(Z382)”, „— Z365”, „(Z356, Z367)”, „(M9)”), the page's switches („(?kultura=1)”, „(?oko=0)”), the core's assumptions („(założenie: próg
// 0,90)”) and measurements („≥ 0,08 bl/c”, „przy 0,41 bl/c”) are cut where a text is DRAWN — the key card, JAK GRAĆ → CO JEST W GRZE, the chat's
// lines and the uncle's window, the Oko's frame — never in the core: its texts feed the golden traces (the strip had its own cleaner since Z260,
// view_msgs.js msgClean). „gracz 0” said TO a player (a vocative: „No siema, gracz 1!”, „Ej, gracz 0, gówniarzu!”) is his nickname, or „kolego”
// when he has none; elsewhere („Policja goni gracz 1”) his nickname when he has one. Pure: the tests run it without a page.
const NAPIS = { on: true };   // false: every text as written (v269)
const NAPISTAG = /\b(?:[ZSKDM]\d{1,3}[a-z]?|MP\d+[a-z]?|AI-[A-Z]\d*[a-z]?)\b/;   // a ticket's or a stage's number (Z382, M9, S5, D522, MP4, AI-P6) — never F2
const NAPISTAGL = `${NAPISTAG.source}(?:(?:\\s*,\\s*|\\s+)${NAPISTAG.source})*`;   // one number or a list of them („Z356, Z367”, „Z305 K2”)
const NAPISTAGS = [new RegExp(`[(\\[]\\s*${NAPISTAGL}\\s*[)\\]]`, 'g'),   // a bracket of numbers alone: „(Z382)”, „(Z356, Z367)”, „(M9)”
  new RegExp(`\\s*[—–,-]\\s*${NAPISTAGL}(?=\\s*[)\\]])`, 'g'),   // a bracket's tail after a dash or a comma: „(pieszo: pochylony — Z365)”
  new RegExp(`\\s*[—–]\\s*${NAPISTAGL}$`, 'g')];   // a text's end after a dash only: „… — Z365” (a bare „pod M1”, „trasą S8” is a word: kept)
function napis(s) {   // pure: a text as the player reads it
  if (!NAPIS.on || s == null) return s; let t = String(s);
  t = t.replace(/\s*\(\s*\?[\w-]+=[^()]*\)/g, '');   // „(?kultura=1)”, „(?oko=0)”, „(?rec=1)” — a switch of the page's address
  t = t.replace(/\s*\([^()]*założeni[^()]*\)/giu, '');   // „(założenie: próg 0,90)”, „(śmierć w aucie: założenie)” — the core's own guess
  t = t.replace(/\s*(?:[≥≤<>]|przy)\s*\d+(?:[.,]\d+)?\s*bl\/c(?:ykl)?/g, '');   // „≥ 0,08 bl/c”, „przy 0,41 bl/c” — a measurement
  for (const re of NAPISTAGS) t = t.replace(re, '');   // „(… — Z365)” → „(…)”, „(Z382)”, „(Z356, Z367)” → gone, „… — Z365” → „…”
  t = t.replace(/\s*\(\s*\)/g, '').replace(/\(\s*[,·—–-]\s*/g, '(').replace(/\s*[,·—–-]\s*\)/g, ')');   // the empty brackets, a bracket's dangling dash
  t = t.replace(/\s+([,.;!?)])/g, '$1').replace(/(?<!\d)\s+:/g, ':').replace(/\s{2,}/g, ' ').trim();
  return typeof odmTekst === 'function' ? odmTekst(t) : t; }   // (v274a, D1740/D1741: „5 żetonów”, „spod kantoru”, „na ulicy Królewskiej” — odmiana.js)
function napisNick(W, id) {   // a player's own nickname (the core's mgNick without its fallback), or null — none set, or no such player
  const P = W && W.players ? W.players.find((Q) => Q.id === id) : null, raw = P && typeof P.name === 'string' ? P.name.replace(/ \[BOT\]$/, '') : '';
  const n = raw.replace(/[^0-9A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż _.-]+/g, '').slice(0, 16).trim(); return n && !/^gracz \d+$/i.test(n) ? n : null; }
// v273i (D1713; the newcomer's probe D1690 item 1: „Policja goni gracz 0 na poziomie 2.”): every „gracz N” with no nickname set is said in the line's
// own case — the case read from the word before it (NAPISPRZ: a preposition or a verb that governs it; none — the nominative): the one person
// playing alone is „Młody” (Młodego, Młodemu, Młodym — the uncle's word for his sister's boy; said to him: „kolego”, D1688), with others
// „gracz N” declined (gracza 1, graczowi 1, graczem 1). A name set stays as written (a nickname is not declined). Only the drawn text: the core's
// lines, events and traces keep „gracz 0”.
const KSYWA = { m: 'Młody', d: 'Młodego', c: 'Młodemu', b: 'Młodego', n: 'Młodym', ms: 'Młodym', w: 'kolego' };   // (OWN, D1713: to veto)
const GRACZF = { m: 'gracz', d: 'gracza', c: 'graczowi', b: 'gracza', n: 'graczem', ms: 'graczu' };
const NAPISPRZ = { d: ['dla', 'od', 'do', 'u', 'koło', 'obok', 'wokół', 'bez', 'widok', 'nosa', 'spod', 'sprzed', 'zamiast', 'według', 'naprzeciw', 'wobec',
  'nienawidzi', 'szuka', 'boi', 'pilnuje', 'unika'],
  c: ['pożycza', 'wbił', 'polał', 'zabiera', 'zabrał', 'wręcza', 'daje', 'dziękuje', 'gratuluje', 'ufa', 'kibicuje', 'dosypał', 'ukradł', 'przyłożył', 'dzięki', 'ku',
    'przeciw', 'przeciwko', 'pomaga', 'zazdrości'],
  b: ['goni', 'odpuszcza', 'na', 'po', 'przez', 'witamy', 'ukarać', 'ściga', 'łapie', 'złapała', 'zna', 'aresztuje', 'zgarnęła', 'przejechał', 'potrącił', 'zabił',
    'obserwuje', 'wspiera', 'pozdrawia', 'wita', 'kocha', 'lubi', 'woła'],
  n: ['przed', 'nad', 'pod', 'między', 'z', 'ze'], ms: ['o', 'przy'] };
function napisPrzyp(before) {   // pure: the case the word before a name governs → m d c b n ms (nominative: none of them)
  const w = (/([\p{L}]+)\s*$/u.exec(before) || [])[1]; if (!w) return 'm'; const k = w.toLowerCase();
  for (const [c, L] of Object.entries(NAPISPRZ)) if (L.includes(k)) return c; return 'm'; }
function napisSolo(W, id) { const H = W && W.players ? W.players.filter((Q) => !Q.bot) : []; return H.length === 1 && H[0].id === id; }   // (alone: bots do not count)
function napisGracz(s, W) {   // pure: „gracz N” in a line → N's nickname; said to him without one (a vocative) → „kolego” (at a sentence's start „Kolego”);
  // else in the line's case (v273i): alone „Młody” …, with others „gracza N” …
  if (!NAPIS.on || s == null) return s;
  return String(s).replace(/(^|[,.!?:;—–-]\s*|\s|\()([gG])racz (\d+)(?=([,!?.:;…)]|\s|$))/g, (m, pre, G, id, post, at, all) => {
    const nick = napisNick(W, +id); if (nick) return pre + nick;   // (v277a, D2174: after „(” too — „napaść na oczach policji (gracz 1)”)
    const voc = (/^$|[,—–-]\s*$/.test(pre) || /[.!?:;]\s*$/.test(pre)) && /^[,!?.:]/.test(all.slice(at + m.length));
    if (voc) return pre + (/^$|[.!?:;]\s*$/.test(pre) ? 'Kolego' : 'kolego');
    const c = napisPrzyp(all.slice(0, at) + pre); if (napisSolo(W, +id)) return pre + KSYWA[c];
    const f = GRACZF[c]; return pre + (G === 'G' || /^$|[.!?]\s*$/.test(pre) ? f[0].toUpperCase() + f.slice(1) : f) + ' ' + id; }); }
