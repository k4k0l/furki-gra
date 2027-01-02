// @furki rank=1407 view
// furki — Z514 (v281l, D2619, OWN): the gulls' raid drawn (mewy.js W.mewy.cur: where, since when — the host's or the frame's 'mq'): MEWY.n gulls
// (the M5 flocks' gull of view_reakcja.js, bigger and edged) circling over the one they peck, diving at him in turns — every MEWY.dziob steps the
// next one, down to his head and up again; at the start they come down from high. A pure function of the raid and the time; nothing in W
// written. And the JAK GRAĆ row of the town's rare happenings (the family's revenge, the drunk driver, the gulls).
function mewyPtak(L, k, t) {   // bird k of the raid at step t → { x, y, z, sit: false, ph }
  const n = MEWY.n, age = t - L.c0, a = (k / n) * 6.283 + age * 0.085 * (k % 2 ? 1 : -1), u = ((age + (n - k) * MEWY.dziob) % (n * MEWY.dziob)) / MEWY.dziob;
  const dive = u < 1 ? Math.sin(Math.PI * u) : 0, r = (1.05 + 0.18 * Math.sin(age * 0.07 + k)) * (1 - 0.9 * dive), e = Math.min(1, age / 23);
  const z = (1.55 + 0.25 * Math.sin(age * 0.11 + k * 1.7)) * (1 - 0.85 * dive) + (1 - e) * 2.5;
  return { x: L.x + Math.sin(a) * r, y: L.y + Math.cos(a) * r, z, sit: false, ph: ((t + k * 3) % 6) / 6 }; }
function drawMewy(R) {   // after the roofs' flocks: the raid's gulls over him
  const L = W.mewy && W.mewy.cur; if (!L || L.st !== 'on' || !reagInView(R, L.x, L.y, 4)) return;
  const t = W.cycle || 0;
  for (let k = 0; k < MEWY.n; k++) mewyRys(R, mewyPtak(L, k, t), k, t); }
function mewyRys(R, b, k, t) {   // a raiding gull: white wings with grey tips and a dark edge (seen on sand and on asphalt), its shadow, a yellow beak; bigger than
  // the sitting flock's (view_reakcja.js drawBird) — angry and close
  const { proj, sc } = R, [px, py] = proj(b.x, b.y, b.z), [hx, hy] = proj(b.x, b.y, 0), f = sc * persS(PERSP.E, b.z) * REAGV.bird * 1.9, w = 0.09 * f, up = Math.sin(b.ph * 6.283) * 0.045 * f;
  g.fillStyle = 'rgba(8,5,3,0.18)'; g.fillRect(hx - 0.03 * sc, hy - 0.012 * sc, 0.06 * sc, 0.024 * sc);
  const a = Math.atan2(b.x - (W.mewy.cur.x), b.y - (W.mewy.cur.y)) + (k % 2 ? 1.57 : -1.57);   // (flying round him: across the radius)
  g.save(); g.translate(px, py); g.rotate(-a); g.lineCap = 'round';
  for (const [c, lw] of [['rgba(25,22,20,0.7)', Math.max(2.4, 0.034 * f)], ['#f6f6f2', Math.max(1.4, 0.022 * f)]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath();
    g.moveTo(-w, up); g.quadraticCurveTo(-w * 0.45, -0.03 * f, 0, 0); g.quadraticCurveTo(w * 0.45, -0.03 * f, w, up); g.stroke(); }
  g.fillStyle = '#7d8791'; g.fillRect(-w - 0.01 * f, up - 0.008 * f, 0.022 * f, 0.016 * f); g.fillRect(w - 0.012 * f, up - 0.008 * f, 0.022 * f, 0.016 * f);
  g.fillStyle = '#f6f6f2'; g.strokeStyle = 'rgba(25,22,20,0.7)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 0.02 * f, 0.04 * f, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#e8b030'; g.fillRect(-0.006 * f, -0.055 * f, 0.012 * f, 0.016 * f); g.restore(); }
function layer_3423_mewy(R) { if (MEWY.on && REAG.on && MAPCAP.city) drawMewy(R); }   // Z514: the gulls' raid (mewy.js)
function jak_2422_samo() {   // Z514 (D2614): a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (!MAPCAP.city || !(ZEMSTA.on || PIJAK.on || MEWY.on)) return null;
  return { t: 'Miasto żyje samo', d: 'pijany kierowca jedzie zygzakiem po chodnikach, czasem z radiowozem na ogonie; mewy na plaży rzucają się na przechodnia — '
    + 'a na Ciebie, gdy rozjedziesz mewę albo strzelisz przy stadzie; po zabiciu kogoś czasem po kilku minutach przyjeżdża szwagier-dresiarz z kolegami (sam w grze). '
    + 'Wujek o wszystkim powie (scenki „pijak-kierowca”, „mewy-nalot”, „mewy-zemsta”, „zemsta-rodzina”)' }; }
