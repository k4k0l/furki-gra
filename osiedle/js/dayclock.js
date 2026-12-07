// furki — MANIFEST-AI AI-F4 (D30; D89, OWN): the day's clock. An hour of the game is 2400 steps, a day 57 600 (32 min at 30 steps a
// second; D30 counted 48 at the old 20), the start at 8:00. W.hour = hourOf(W.cycle) after every step; nothing in the simulation reads it
// yet (the traces unchanged). The page draws its night from it with ?clock=1 (dusk 17–21, night 21–5, dawn 5–8); without it the night
// switch stays as it was.
const DAYCLOCK = { hourC: 2400, dayC: 57600, start: 8 };
const hourOf = (c) => (DAYCLOCK.start + (c % DAYCLOCK.dayC) / DAYCLOCK.hourC) % 24;
const darkOf = (h) => (h >= 21 || h < 5 ? 1 : h >= 17 ? (h - 17) / 4 : h < 8 ? (8 - h) / 3 : 0);
const CLOCKQ = typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined' && new URLSearchParams(location.search).get('clock') === '1';
