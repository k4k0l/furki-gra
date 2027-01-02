// @furki rank=1541 view
// furki — Z502 (v281f, D2502; pasy.js): the zebras over the arms of the town's junctions with lights, where the walkers cross — painted with the
// ground (view_ground.js, after the street marks, as the estate's ZEBRAS and the medians' zebras: white bars across the band, 0.2 b wide every
// 0.4 b, the pixel filter makes them blocky). PASY=0: none. Drawing only.
function drawPasy(R) {   // view_ground.js: the lit crossings' zebras (pasyList, built once)
  if (typeof PASY === 'undefined' || !PASY.on) return; const { rect, vis } = R; g.fillStyle = MAT.zebra;
  for (const z of pasyList()) { if (!vis(z)) continue;
    if (z.across === 'x') for (let x = z.x0 + 0.1; x < z.x1 - 0.15; x += 0.4) rect({ x0: x, x1: x + 0.2, y0: z.y0, y1: z.y1 });
    else for (let y = z.y0 + 0.1; y < z.y1 - 0.15; y += 0.4) rect({ x0: z.x0, x1: z.x1, y0: y, y1: y + 0.2 }); } }
function jak_2421_ruch() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the town's cars and traffic (v281f: Z508, Z509, Z502, Z494)
  if (!MAPCAP.townTraffic) return null;
  return { t: 'Auta i ruch w mieście', d: 'zaczynasz zwykłym autem B; sportowe A (dużo szybsze) jeździ w ruchu rzadko — trzeba je ukraść; C (maluch) najwolniejsze · '
    + 'w ruchu bywa wariat, co wyprzedza na trzeciego, i dziadziuś, co się wlecze · na skrzyżowaniach ze światłami zebry: piesi czekają na zielone, ale ktoś czasem '
    + 'leci na czerwonym · zagapieni stukają się w kufer, a kierowcy wyskakują do kłótni (scenki „pierwsze-auto”, „wariat-trzeci”, „pasy-czerwone”, „stluczka-gapa”)' }; }
