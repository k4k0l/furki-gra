// @furki rank=1535 view
// furki — Z357 (Michał 22.12: „ikony przedmiotów na HUD i na planszy zamiast podobnych do siebie modeli (pistolet, karabin, miotacz…)”; D523,
// OWN, drawing only): each weapon its own pixel icon, 16 × 10 cells — a different outline, not a recoloured one: the pistol short with its grip
// down, the rifle (karabin) long with a wooden stock and a curved magazine, the launcher (wyrzutnia) a thick olive tube with an orange warhead,
// the flamethrower (miotacz) a red tank and a nozzle with a flame, the FPV drone an X with four rotors, the RC car a red body with its aerial,
// a grenade (the drone's), the tank's shell standing up, the fists. Drawn crisp (one cell a whole number of pixels where it can, smoothing off): lying on
// the board where an opened crate left the item (view_ground.js), in the HUD's weapon label (view_hud.js), the drone's grenades in its bar.
// WICON.on false (?wicon=0) — v248's drawing: the same bar of a gun in four colours.
const WICON = { on: true, cells: [16, 10], cache: new Map(),
  pal: { k: '#141010', g: '#5a5e66', l: '#a8adb6', w: '#8a5a2e', W: '#c08a4e', o: '#ff8a2a', O: '#ffd24a', r: '#c8302a', R: '#ff6a3a', G: '#5e6a32', H: '#8a9a4a',
    s: '#e2b48c', S: '#b8875e', y: '#ffe08a', b: '#2a2a2e', x: '#e8e2d0' },
  art: {   // the icons as rows of cells (pal's letters; '.' empty) — the nose to the left
    pistol: ['................', 'kkkkkkkkkkkk....', 'kllllllllllgk...', 'kgggggggggggk...', '.kkkkkkgggggk...', '.......kwwwk....', '......kwWwk.....',
      '......kwWwk.....', '.....kkkkk......', '................'],
    mg: ['................', 'k..........kkkk.', 'kkkkkkkkkkkkWWwk', 'kllgggggggggwWWk', 'kkkkkkggkkgkwwwk', '.....kggk.kgkkkk', '.....kggk..kgk..',
      '......kggk..k...', '.......kkk......', '................'],
    rocket: ['................', '....kk....kk....', '..kkkkkkkkkkkkk.', '.kkHHGGGGGGGGGGk', 'kOokHGGGGGGGGGGk', 'kOokHGGGGGGGGGGk', '.kkHHGGGGGGGGGGk',
      '..kkkkkkkkkkkkk.', '.....kbk..kbk...', '.....kkk..kkk...'],
    flame: ['..kk............', '.kyOk...........', 'kyOROkkkkkkkkk..', '.kRkkggggggggglk', '..k.kkkkkkgggkk.', '.......krrrkgk..', '......krRrrkgk..',
      '......krRrrkk...', '......krrrrk....', '.......kkkk.....'],
    drone: ['.kkk........kkk.', 'kllk........kllk', '.kkgk......kgkk.', '...kgk....kgk...', '....kggggggk....', '....kgRbbgk.....', '...kgk....kgk...',
      '.kkgk......kgkk.', 'kllk........kllk', '.kkk........kkk.'],
    rc: ['.............k..', '.............R..', '.............k..', '...kkkkkkkkkkk..', '..kRRRRllRRRRk..', '.kRrrrrllrrrrRk.', '.kRrrrrrrrrrrRk.',
      '..kkkkkkkkkkkk..', '..kbk......kbk..', '..kkk......kkk..'],
    grenade: ['....kkkk........', '...kl..lkkkkk...', '....kkkkllllk...', '...kGHGHkkkk....', '..kGHGHGHk......', '..kHGHGHGk......', '..kGHGHGHk......',
      '..kHGHGHGk......', '...kGHGHk.......', '....kkkk........'],
    shell: ['.......kk.......', '......kllk......', '.....kllllk.....', '.....kkkkkk.....', '.....kOOOSk.....', '.....kOOOSk.....', '.....kOOOSk.....',
      '.....kOOOSk.....', '.....kSSSSk.....', '.....kkkkkk.....'],
    fists: ['................', '.....kkk.kkk.kk.', '....ksssksssksk.', '....kssssssssssk', '...kSksssssssssk', '...kssSkssssssk.', '....ksssssssssk.',
      '.....ksssssssk..', '......kkkkkkk...', '................'],
    saw: ['..........kkk...', '.........kOOOk..', '........kOkkkOk.', 'kkkkkkkkkOOOOOOk', 'xlxlxlxlxkOOoOOk', 'kkkkkkkkkOOOOOOk', '.........kkOOkk.',
      '..........kbbk..', '..........kkkk..', '................'],   // M2 (D564): the chainsaw — an orange motor, the bar with its teeth to the left
    ray: ['................', '..kk....kkkkk...', '.kyyk.kkHlllk...', 'kyyyykHkHkllllk.', 'kyyyykHkHkllllk.', '.kyyk.kkHlllkk..', '..kk....kkGGk...',
      '.........kGGk...', '.........kGGk...', '.........kkkk...'],   // the ray gun — a yellow emitter, green rings, a silver body
    tesla: ['....y.....y.....', '...y.kkkkk.y....', '....kllllk......', '...kWwWwWwk..y..', '..kwWwWwWwWk.y..', '..kWwWwWwWwk....', '..kwWwWwWwWk.y..',
      '...kWwWwWwk..y..', '....kbbbbk......', '.....kkkk.......'] } };   // the Tesla bomb — a copper coil throwing sparks
try { if (new URLSearchParams(location.search).get('wicon') === '0') WICON.on = false; } catch (e) { WICON.on = true; }   // (headless: on)
const WICON_OF = { pistol: 'pistol', mg: 'mg', rocket: 'rocket', flame: 'flame', drone: 'drone', rc: 'rc', shell: 'shell', slug: 'shell', grenade: 'grenade', saw: 'saw', ray: 'ray',
  tesla: 'tesla' };   // WEAPON's keys → an icon
const wiconOf = (t) => (t ? WICON_OF[t] || null : 'fists');
function wiconCanvas(name, cell) {   // the icon drawn once at whole cells of `cell` px (cached) — or null (no such icon, no canvas)
  const A = WICON.art[name]; if (!A || typeof document !== 'object' || !document.createElement) return null; const key = name + '|' + cell;
  let C = WICON.cache.get(key); if (C) return C; const [w, h] = WICON.cells; C = document.createElement('canvas'); C.width = w * cell; C.height = h * cell;
  const q = C.getContext && C.getContext('2d'); if (!q) return null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = A[y][x]; if (ch === '.' || !WICON.pal[ch]) continue; q.fillStyle = WICON.pal[ch]; q.fillRect(x * cell, y * cell, cell, cell); }
  WICON.cache.set(key, C); if (WICON.cache.size > 200) WICON.cache.delete(WICON.cache.keys().next().value); return C; }
function drawWIcon(q, type, cx, cy, w, alpha = 1) {   // a weapon's icon centred at (cx, cy), w px wide (WEAPON's key; null — the fists) → whether drawn
  const name = wiconOf(type); if (!WICON.on || !name) return false; const [cw, ch] = WICON.cells, cell = Math.max(1, Math.round(w / cw));
  const C = wiconCanvas(name, cell); if (!C) return false; const dw = Math.round(cw * cell * (w / cw / cell >= 0.75 ? 1 : w / cw / cell)), dh = Math.round(dw * ch / cw);
  const sm = q.imageSmoothingEnabled, a0 = q.globalAlpha; q.imageSmoothingEnabled = false; q.globalAlpha = a0 * alpha;
  q.drawImage(C, Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh); q.imageSmoothingEnabled = sm; q.globalAlpha = a0; return true; }
function drawWItem(q, type, cx, cy, s, t) {   // view_ground.js: an item lying where its crate broke — a dark disc, a soft pulse, the icon over it (s: CRATE.r on screen)
  if (!WICON.on || !wiconOf(type)) return false; const p = 0.5 + 0.5 * Math.sin((t || 0) * 0.18);
  q.fillStyle = 'rgba(10,6,4,0.55)'; q.beginPath(); q.arc(cx, cy, s * 1.55, 0, Math.PI * 2); q.fill();
  q.strokeStyle = `rgba(255,236,190,${(0.25 + 0.35 * p).toFixed(3)})`; q.lineWidth = Math.max(1, s * 0.12); q.beginPath(); q.arc(cx, cy, s * 1.55, 0, Math.PI * 2); q.stroke();
  return drawWIcon(q, type, cx, cy, s * 2.9); }
