// @furki rank=1901 view
// furki — v285e (D2984–D2985; Z293 / Z288): the board's own vehicle types drawn (pojazdy_planszy.js defineVehType). Each row the board's data made gets
// the game's drawn body it names (view_cars.js CARTYPES, CARBODY) in its own paint (CARPAINT, MAT.car) — the look code carries both to a guest as any
// car's (carCode). Its sprite, when the data gives one: the board's own small PNG/WebP beside the page, loaded once (an Image, same origin; never
// a URL from anywhere else — the core refused any other path), drawn over the body's box nose up when it has loaded; not loaded (yet, or
// missing): the drawn body. A wreck is always the drawn body (its rust, its crush). View layer: nothing here is read by the step.
const VPSPR = new Map();   // sprite path → the Image once loaded, false when it failed, null while loading
function vpImg(src) {   // the sprite's Image when it has loaded, else null (asked once)
  if (!VPSPR.has(src)) { VPSPR.set(src, null); if (typeof Image === 'function') { const im = new Image(); im.onload = () => VPSPR.set(src, im); im.onerror = () => VPSPR.set(src, false); im.src = src; } }
  return VPSPR.get(src) || null; }
const VPREG = new Set();   // the types registered with the drawn look (the board's at load; v285e D2988: the uncle's made in play — mg_pojazdy.js — at their first car)
function vpSync() {   // every board type made so far: its body and paint as an ordinary car's look of the game, its name and gender in the strip's lines
  if (typeof vehDefs !== 'function') return; const D = vehDefs(); if (VPREG.size === Object.keys(D).length) return;
  for (const [id, t] of Object.entries(D)) { if (VPREG.has(id)) continue; VPREG.add(id);
    if (typeof CARTYPES === 'object') { CARTYPES[id] = [t.plansza.body]; CARPAINT[id] = [t.plansza.kolor]; MAT.car[t.col] = t.plansza.kolor; }
    if (typeof VEHNAMES === 'object') VEHNAMES[id] = [t.name, t.plansza.rodzaj]; } }   // (view_msgs.js, rank 1900: „Twój trójkołowiec…”)
vpSync();
if (typeof stampCar === 'function' && typeof vehSprite === 'function') {   // its sprite over the body's box (else the drawn body, view_cars.js)
  const vpStamp = stampCar;
  stampCar = function (g, V, o, sc, dk, lit, brake) { vpSync(); const sp = V.state !== 'wreck' ? vehSprite(V.t) : null, im = sp ? vpImg(sp) : null;
    if (!im || !im.naturalWidth) return vpStamp(g, V, o, sc, dk, lit, brake);
    g.fillStyle = 'rgba(8,5,3,0.45)'; g.fillRect((-V.t.W / 2 + 0.05) * sc, (-V.t.L / 2 + 0.06) * sc, V.t.W * sc, V.t.L * sc);   // (its contact shadow)
    g.drawImage(im, -V.t.W / 2 * sc, -V.t.L / 2 * sc, V.t.W * sc, V.t.L * sc); }; }
function jak_2988_mgtyp() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the uncle makes a new kind of vehicle in play (v285e, D2988)
  if (typeof MGVEH === 'undefined' || !MGVEH.on) return null;
  return { t: 'Wujek wymyśla pojazdy', d: 'napisz na czacie (T) „wujku, dawaj trójkołowce” (albo „wymyśl ogórki”, „niech jeżdżą mikrusy”, albo opisz własny) — '
    + 'jeden staje obok ciebie, a po chwili jeżdżą nimi auta w mieście. W sieci widzą je wszyscy.' }; }
