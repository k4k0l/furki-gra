// @furki rank=1200 core
// @furki export=botChar,BOT_CHARS,BOT_LEVELS,BOT_SLACKMAX
// furki bots — AI-B4 (MANIFEST-AI §5.9, D82 OWN): levels 1–5 and six characters. The brain's side: no world here, only numbers.
// Levels 1, 4 and 5 are the manifest's table; 2 lies between 1 and 4, 3 too but for its aim (D1494). Skill never changes physics, speed or damage — only how fast the
// bot reacts, how well it aims (by turning its body, like you), how far ahead it leads, whether it dodges, how long it remembers, how noisy its
// choices are. Characters only weigh the choices (aggression, self-preservation, vengefulness, camping, carjacking, fear of the police).
const BOT_LEVELS = {
  1: { reactC: 16, noise: 12, lead: 'none', dodge: 0, hear: 0, cars: 0, drive: 0.85, decide: 0.30, memC: 60, turnF: 0.35, zig: 0, slack: 4, sprint: 0 },
  2: { reactC: 14, noise: 9.67, lead: 'none', dodge: 0, hear: 0, cars: 0, drive: 0.88, decide: 0.23, memC: 106.67, turnF: 0.5, zig: 0, slack: 3.33, sprint: 0 },
  // Z125 (v285b, D2922): level 2 its own row — the self-play tuning round (ai_ga/ga.mjs 2 6 3 12: 18 rows × 24 duels) kept the old line's numbers
  // but for steadier choices (decide 0.25 → 0.23): 2 vs 1 71 %, 3 vs 2 71 % (the line: 63 % and 88 % on other seeds — 2 was a coin against 1)
  3: { reactC: 11, noise: 6, lead: 'linear', dodge: 1, hear: 0, cars: 0, drive: 0.91, decide: 0.17, memC: 153.33, turnF: 0.65, zig: 1, slack: 2.67, sprint: 1, lag: 2, lerr: 0.3 },
  // Z125 (zboty2, D1494): level 3 its own row — the 1–4 line's numbers but a steadier hand (noise 7.33 → 6) and a lead by his velocity over the
  // flight + 2 steps (its keys a step late, the body's turn behind), his speed misjudged by up to ±30 % a sighting: before, against a strafing man
  // it hit no more often than level 2 (12.8 % vs 12.1 %) and a standing one no more often than level 1 (11.7 %) — zboty2_cel_test
  4: { reactC: 9, noise: 4.3, lead: 'path', dodge: 1, hear: 1, cars: 0, drive: 0.94, decide: 0.05, memC: 200, turnF: 0.8, zig: 1, slack: 2, sprint: 1, lag: 1, lerr: 0.1, fire: 1 },
  // Z125 (v285b, D2930–D2931): level 4 its own skills — it leads you along your street as level 5 does (path, not a line through the wall),
  // judges your speed within ±10 % a step late (level 3: ±30 %, two steps), a steadier hand (noise 5 → 4.3) and steadier choices (decide
  // 0.10 → 0.05: the GA round's find, ai_ga/ga.mjs 4 6 4 12): 4 vs 3 71 %, 65 %, 83 % of 24 duels on three sets of seeds (before: 48, 63, 71 %)
  // v283drab (D3150): fire — level 4 up fights up close with the flamethrower (bot_fight.js BOT_FIRE: the flame when the foe is within its
  // 1.9 b, the gun beyond) and, with a machine gun for the range, picks one up too (levels 1–3: only unarmed — bot_brain.js); it was 3's
  // best weapon against 4 (42 of 72 frags, v285b seeds 7400…): 4 vs 3 67 % → 81 % of 192 duels (Nucbox, seeds 20000…)
  5: { reactC: 6, noise: 2.5, lead: 'path', dodge: 1, hear: 1, cars: 1, drive: 0.98, decide: 0.03, memC: 400, turnF: 0.95, zig: 1, slack: 1.5, sprint: 1, fire: 1, reach: 1, stand: 1 },
  // v283drab2 (D3151): reach — level 5 fights for the distance: the flamethrower to its true reach, and with a longer gun out of a
  // flamer's reach (bot_fight.js BOT_REACH); stand — hurt, it fights on with a foe near, farther off it falls back behind a building
  // rather than just away (bot_brain.js BOT_STAND): 5 vs 4 64 % → 71 % of 192 duels (Nucbox, seeds 30000…; laptop 69 → 78 % of 96)
};
const BOT_AIMW = { pistol: 2.5, mg: 1.6, rocket: 9, flame: 1, fist: 1 };   // D88: aim noise × this per weapon, plus the spray below (pistol: 47 % → 41 % a bullet)
const BOT_SPRAY = { mg: 8, rocket: 6 };   // degrees more (mg: a held trigger walks off the target, per bullet ≤ 40 %; rocket: its blast knocks down
// to 2.24 b, so at the screen's ranges almost any rocket near him counts — 36 % a rocket over 210 duels with these, ≤ 60 %)
const BOT_DREF = 2.5;   // D88: the aim error in degrees is the error at 2.5 b; nearer it is the same miss in blocks (a wider angle), as a hand misses by a body
const BOT_CUFF = [8, 6, 4, 3, 3];   // Z149 (OWN): in cuffs a bot hammers jump every this many steps at levels 1–5 (1–2 get cuffed, 4–5 break free from one)
const BOT_SLACKMAX = 4;   // the widest fire-gate slack of any level (degrees) — the duel test checks every shot against it
const BOT_CHARS = [
  { name: 'Dzik', col: '#e0604c', aggr: 0.9, self: 0.25, veng: 0.85, camp: 0.1, jack: 0.6, cops: 0.2 },   // rams in, never lets go
  { name: 'Babcia', col: '#e8d26a', aggr: 0.35, self: 0.9, veng: 0.3, camp: 0.6, jack: 0, cops: 0.9, aim: 0.85 },   // careful, accurate
  { name: 'Wariat', col: '#d27ad2', aggr: 1, self: 0.1, veng: 0.6, camp: 0, jack: 0.8, cops: 0.1, noisy: 2 },   // fast and uneven
  { name: 'Profesor', col: '#6aa8e8', aggr: 0.55, self: 0.7, veng: 0.3, camp: 0.4, jack: 0.3, cops: 0.6 },   // cold tactics
  { name: 'Cichy', col: '#7cc472', aggr: 0.45, self: 0.6, veng: 0.4, camp: 0.9, jack: 0.1, cops: 0.5 },   // the camper
  { name: 'Mechanik', col: '#6ad2d2', aggr: 0.5, self: 0.5, veng: 0.5, camp: 0.2, jack: 1, cops: 0.4 },   // collects cars
];
function botLevel(l) {   // a level's numbers (2 and 3: linear between 1 and 4; switches by the nearer end)
  const L = Math.max(1, Math.min(5, Math.round(l || 3))); if (BOT_LEVELS[L]) return { ...BOT_LEVELS[L], lvl: L };
  const a = BOT_LEVELS[1], b = BOT_LEVELS[4], t = (L - 1) / 3, o = { lvl: L };
  for (const k of Object.keys(a)) o[k] = typeof a[k] === 'number' ? Math.round((a[k] + (b[k] - a[k]) * t) * 100) / 100 : t < 0.5 ? a[k] : b[k];
  o.reactC = Math.round(o.reactC); o.dodge = L >= 3 ? 1 : 0; o.zig = L >= 3 ? 1 : 0; o.hear = 0; o.cars = 0; o.sprint = L >= 3 ? 1 : 0; return o;
}
function botChar(lvl, name) {   // a bot's whole character: the level's skill and the character's leanings (plain JSON, kept in its state)
  const C = BOT_CHARS.find((c) => c.name === name) || BOT_CHARS[0], L = botLevel(lvl);
  return { ...L, name: C.name, aggr: C.aggr, self: C.self, veng: C.veng, camp: C.camp, jack: C.jack, cops: C.cops, decide: L.decide * (C.noisy || 1),
    noise: L.noise * (C.aim || 1) };
}
