// @furki rank=40 core
// @furki export=DAYCLOCK,DAYFAST,hourOf,darkOf
// @furki switch=DAYFAST url=dayfast default=on z=Z329 d=D321 v=v241 — DAYFAST=0: the day as v240 (an hour 2400 steps, a day 41 min; rain windows of 4800 steps)
// furki — MANIFEST-AI AI-F4 (D30; D89, OWN): the day's clock. An hour of the game is 1000 steps, a day 24 000 (Z329, DAYFAST; v240: 2400 / 57 600 — 32 min at 30 steps a
// second; D30 counted 48 at the old 20), the start at 8:00. W.hour = hourOf(W.cycle) after every step; nothing in the simulation reads it
// yet (the traces unchanged). The page draws its night from it with ?clock=1 (dusk 17–21, night 21–5, dawn 5–8); without it the night
// switch stays as it was.
// Z329 (Michał 19.12: „czas musi płynąć szybciej. Jeszcze nigdy nie dotrwałem do nocy w mieście. Pogoda powinna się także zmieniać częściej”):
// an hour 1000 steps (≈ 43 s at 23 a second), a day ≈ 17 min — dusk at 17:00 after ≈ 6.5 min, night at 21:00 after ≈ 9.4 min from 8:00
const DAYFAST = (() => { const q = typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined' && location.search ? new URLSearchParams(location.search).get('dayfast') : null;
  return q === '0' ? false : q === '1' ? true : (typeof FURKI_DAYFAST !== 'undefined' ? FURKI_DAYFAST : true); })();   // (maps.js's CITYSW comes later in the core)
const DAYCLOCK = DAYFAST ? { hourC: 1000, dayC: 24000, start: 8 } : { hourC: 2400, dayC: 57600, start: 8 };
const hourOf = (c) => (DAYCLOCK.start + (c % DAYCLOCK.dayC) / DAYCLOCK.hourC) % 24;
const darkOf = (h) => (h >= 21 || h < 5 ? 1 : h >= 17 ? (h - 17) / 4 : h < 8 ? (8 - h) / 3 : 0);
const CLOCKQ = typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined' && new URLSearchParams(location.search).get('clock') === '1';
