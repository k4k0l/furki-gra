// @furki rank=340 core
// @furki export=AGORE,GSTY,zooShot,zooBlast,zooDie
// furki — Z304 (Michał 19.12: „Rozjeżdżamy na krwawą miazgę ludziki i rozsypujemy ich członki w wybuchu, a ty nie chcesz krwi zwierzątek? Ma być
// krew i to jeszcze więcej przecież koń i krowa to duże zwierzęta.”; D268, OWN): the farm animals of animals.js (Z299) die as the walkers do —
// - a car: one that reaches an animal at its kind's AGORE.K.kill b/c or more along the push kills it (at GORE.split and more: run over into a
//   bloody mash, the smear behind it as long as the walkers' — longer for the big ones), slower only knocks it aside as before (D241); a cow, a
//   horse, a pig has weight (K.m): the car loses speed, takes damage (collide.js damage) and a dent where it struck, the traffic's driver is knocked;
// - a bullet: K.hp hits (a cow and a horse 3, a pig 2, the rest 1) — each a spurt of blood and a run from it, the last one kills; a rocket bursts on it;
// - a blast (a rocket's, an exploding car's): within its radius they are torn apart (parts flying out, as the walkers' gibs, then lying), beyond it
//   (to 2.5×) they bolt; the flamethrower sets one alight — it runs about burning AGORE.burnT steps, then lies charred;
// - the dead stay where they fell (a corpse in its pool — the pool, the parts, the smear and the feathers drawn from the animal's own state:
//   view_animals_gore.js; a cow's pool three times a walker's, hens and ducks a puff of feathers and a little blood); a dog on a chain dies at it;
// - the killer: as for a walker (collide.js kill's blame) — his score (K.pts), his kills, a '+N', the kill's sound and the animal's last cry, the
//   log's word; a corpse is a stimulus (stim.js 'corpse': the walkers gawk); every animal of the home and of the homes round it scatters (a
//   stampede within its pen: H.scare, animals.js zooThreats), so do they at a shot fired near them.
// Host-authoritative: the network guest gets each animal's state in the frame's `zo` row (animals.js zooFrame: dead / burn, the corpse's style
// and age) and draws the same. Draws: h32(RND.AGORE) only — never W.R / W.pR / W.xR. Always on (its switch ANIMALGORE went in D363).
const AGORE = { scare: 150, scareR: 9,
  burnT: 75, shotNear: 2.5, bump: 0.03,
  K: { cow: { hp: 3, kill: 0.07, m: 2.4, pool: 0.62, bits: 10, pts: 100, f: true, name: 'krowa' }, horse: { hp: 3, kill: 0.07, m: 2.2, pool: 0.58, bits: 10, pts: 100, name: 'koń' },
    pig: { hp: 2, kill: 0.05, m: 1, pool: 0.45, bits: 7, pts: 50, f: true, name: 'świnia' }, sheep: { hp: 1, kill: 0.035, m: 0.5, pool: 0.34, bits: 5, pts: 50, f: true, name: 'owca' },
    dog: { hp: 1, kill: 0.03, pool: 0.2, bits: 3, pts: 50, name: 'pies' }, hen: { hp: 1, kill: 0.015, pool: 0.1, bits: 2, feathers: 14, pts: 10, f: true, name: 'kura' },
    duck: { hp: 1, kill: 0.015, pool: 0.1, bits: 2, feathers: 12, pts: 10, f: true, name: 'kaczka' } } };   // kill b/c along the push; m — weight (a car C: 1)
Object.assign(RND, { AGORE: 53 });   // (rnd.js: each purpose its own stream — a dent's look, a burning animal's dashes)
const GSTY = ['body', 'run', 'burst', 'burnt', 'shot'];   // a corpse's style (its number in a frame: zooFrame)
ZST.push('dead', 'burn');   // (appended: the states of v236 keep their numbers in a frame)
const ZDIE = { run: (n, f) => `${n} rozjechan${f ? 'a' : 'y'} na krwawą miazgę`, body: (n, f) => `${n} ${f ? 'padła' : 'padł'} pod kołami`,
  shot: (n, f) => `${n} zastrzelon${f ? 'a' : 'y'}`, burst: (n, f) => `${n} rozerwan${f ? 'a' : 'y'} wybuchem — kawałki wszędzie`,
  burnt: (n, f) => `${n} ${f ? 'spłonęła' : 'spłonął'} żywcem` };
const zgR = (W, a, j) => u01(h32(RND.AGORE, W.seed | 0, a.id, W.cycle, j));
const zooAlive = (a) => a.st !== 'dead' && a.st !== 'air';
const zooAt = (z, a) => z == null || sameZ(z, groundZ(a.x, a.y)) || (a.k === 'duck' && sameZ(z, 0));   // (a duck on the water is shot from its bank)
function zooScare(W, x, y, r = AGORE.scareR) {   // every home round (x, y): its animals bolt from there a while (a stampede inside the pen)
  if (!W.zoo) return; for (const H of W.zoo.homes) if (Math.hypot(H.x - x, H.y - y) < r + H.rad) H.scare = { x, y, until: W.cycle + AGORE.scare }; }
function zooBlame(W, V, P) {   // who killed it — as collide.js kill: the given player, else whoever's car it was (a wreck's, a traffic car's: nobody under POLICE.fair)
  if (P !== undefined) return P; if (!V) return null;
  return V.state === 'wreck' ? (POLICE.fair ? null : W.players[0]) : POLICE.fair ? carBlame(W, V) : W.players.find((X) => X.car === V) || null; }
function zooDie(W, a, H, style, P, h) {   // it dies: its corpse where it fell, the killer's score, the cry, the others scatter
  if (a.st === 'dead') return; const G = AGORE.K[a.k], k = a.k === 'hen' && a.cock ? 'kogut' : G.name, f = a.k === 'hen' && a.cock ? false : G.f;
  a.st = 'dead'; a.burn = 0; a.t = 0; a.tx = null; a.gore = { s: GSTY.indexOf(style), c: W.cycle }; if (h != null) a.h = wrap(h); a.px = a.x; a.py = a.y;
  if (RAGSIM.on && style !== 'ash') ragZoo(W, a, style, h);   // Z303 (D402): its corpse a puppet too (ragsim.js; M2, D571: ash — none)
  if (P) { P.score += G.pts; P.kills++; W.popups.push({ x: a.x, y: a.y, txt: '+' + G.pts, t: 34 }); }
  W.sfx.push({ type: 'kill' }); zooSfx(W, a, a.k === 'pig' ? 'squeal' : ZK[a.k].snd); W.flashes.push({ x: a.x, y: a.y, r: 0.3 + G.pool, a: 0.5, t: 6 });
  { const sq = stimEmit(W, 'corpse', a.x, a.y, null); if (sq) NIEPZW.add(sq); }   // v283 (D3113): an animal's body (niepokoj.js NIEP.zw)
  event(W, 'kill', ZDIE[style](k[0].toUpperCase() + k.slice(1), f) + (G.m >= 2 ? ' — ale jucha!' : G.feathers ? ' — pierze fruwa' : ''), P ? P.id : undefined);
  zooScare(W, a.x, a.y); }
function zooHurt(W, a, H, n, style, P, from) {   // a hit: K.hp of them kill; before that blood spurts and it runs from where the hit came
  if (!zooAlive(a)) return; a.hp = (a.hp ?? AGORE.K[a.k].hp) - n;
  if (a.hp <= 0) { zooDie(W, a, H, style, P, from ? Math.atan2(a.x - from.x, a.y - from.y) / D2R : null); return; }
  W.splats.push({ x: a.x, y: a.y, r: 0.06 + AGORE.K[a.k].pool * 0.25, col: 'rgba(150,18,16,0.85)' }); if (W.splats.length > 60) W.splats.shift();
  zooSfx(W, a, a.k === 'pig' ? 'squeal' : ZK[a.k].snd); zooScare(W, a.x, a.y);
  if (from && a.k !== 'dog' && a.k !== 'duck') zooFlee(W, a, H, ZK[a.k], from); }
function zooCarHit(W, a, H, V, n, sp) {   // animals.js zooBump, a car's box on it (n: the push's direction): true — killed (no push), false — knocked aside
  const G = AGORE.K[a.k], [vx, vy] = velOf(V.st), u = Math.abs(vx * n[0] + vy * n[1]);
  if (u >= G.kill) { zooDie(W, a, H, u >= GORE.split ? 'run' : 'body', zooBlame(W, V), V.st.heading); if (G.m) zooWeight(W, V, a, u, G.m); V.blood = 1; return true; }
  if (G.m >= 1 && u >= AGORE.bump) zooWeight(W, V, a, u * 0.5, G.m);   // (a slow knock into a cow: the car feels it too)
  return false; }
function zooWeight(W, V, a, u, m) {   // a heavy animal struck: the car slows by its share of the weight, takes damage, a dent where it hit
  const k = m / (m + V.t.m); V.st.v *= 1 - 0.7 * k; damage(W, V, u * (0.6 + 1.5 * k), zooBlame(W, V)); if (V.state === 'wreck') return;
  const h = V.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], r = [Math.cos(h), -Math.sin(h)], dx = a.x - V.st.x, dy = a.y - V.st.y;
  const lf = dx * f[0] + dy * f[1], lr = dx * r[0] + dy * r[1], t = Math.min(V.t.L / 2 / (Math.abs(lf) || 1e-6), V.t.W / 2 / (Math.abs(lr) || 1e-6));
  (V.dents = V.dents || []).push({ f: lf * t, r: lr * t, s: Math.min(0.22, 0.05 + u * k * 1.2), k: zgR(W, a, 7) }); if (V.dents.length > 12) V.dents.shift();
  knock(V, W); const Q = W.players.find((R) => !R.foot && R.car === V), G = AGORE.K[a.k];
  if (Q) { W.shake = Math.max(W.shake, 4 + Math.round(8 * k)); wstrzas(W, 4 + Math.round(8 * k), Q); event(W, 'veh', `${G.name} ${G.f ? 'wgniotła' : 'wgniótł'} maskę — auto zwolniło`, Q.id); } }
function zooShot(W, s, w, P) {   // weapons.js stepShots, a player's shot at a point: true — it stopped here (a bullet in an animal, a rocket burst)
  if (!W.zoo) return false;
  for (let i = 0; i < W.zoo.homes.length; i++) { const H = W.zoo.homes[i]; if (!H.awake || s.x < H.x0 - 2 || s.x > H.x1 + 2 || s.y < H.y0 - 2 || s.y > H.y1 + 2) continue;
    if (H.shotC !== W.cycle) { H.shotC = W.cycle; if (!H.scare || H.scare.until < W.cycle + 20) H.scare = { x: s.x - s.vx * 6, y: s.y - s.vy * 6, until: W.cycle + 60 }; }   // (a shot near: they bolt)
    for (const a of W.zoo.list) { if (a.home !== i || !zooAlive(a) || a.burn > 0) continue;
      if (Math.hypot(a.x - s.x, a.y - s.y) >= Math.max(0.08, ZK[a.k].r + (w.kind === 'flame' ? 0.08 : 0.02)) || !zooAt(s.z, a)) continue;
      if (w.kind === 'rocket') { blast(W, s.x, s.y, w.splash, P, s.z, w); return true; }
      if (w.kind === 'flame') { a.burn = a.k === 'hen' || a.k === 'duck' ? 30 : AGORE.burnT; a.burnBy = P ? P.id : null; zooSfx(W, a, a.k === 'pig' ? 'squeal' : ZK[a.k].snd);
        event(W, 'kill', `${AGORE.K[a.k].name} się pali!`, P ? P.id : undefined); continue; }
      zooHurt(W, a, H, 1, 'shot', P || null, { x: s.x - s.vx, y: s.y - s.vy }); return true; } }
  return false; }
function zooBlast(W, x, y, r, P, z) {   // weapons.js blast, collide.js explode: torn apart within r (+ its body), bolting to 2.5 r
  if (!W.zoo) return; let near = false;
  for (const a of W.zoo.list) { if (!zooAlive(a) || !zooAt(z, a)) continue; const d = Math.hypot(a.x - x, a.y - y);
    if (d < r + ZK[a.k].r) zooDie(W, a, W.zoo.homes[a.home], 'burst', P === undefined ? null : P, Math.atan2(a.x - x, a.y - y) / D2R); else if (d < 2.5 * r + 4) near = true; }
  if (near) zooScare(W, x, y, 2.5 * r + 4); }
function zooBurn(W, a, H) {   // stepAnimals: alight, it dashes about inside its home (a duck flaps where it is), smoking and crying; then lies charred
  a.st = 'burn'; const K = ZK[a.k];
  if (a.k !== 'duck') { if (a.burn % 8 === 0) a.h = wrap(a.h + (zgR(W, a, 1) - 0.5) * 200);
    if (a.k === 'dog') { const h = a.h * D2R; a.x += Math.sin(h) * K.run; a.y += Math.cos(h) * K.run; dogChain(a, H.K, ZOOMAP.chain); }
    else if (a.k === 'pig') pigMove(a, K.run, H); else zooMove(a, K.run, H); }
  if (W.cycle % 2 === 0) W.smoke.push({ x: a.x, y: a.y, t: 0, fire: true, big: AGORE.K[a.k].m >= 2, s: zgR(W, a, 2) });
  if (a.burn % 20 === 0) zooSfx(W, a, a.k === 'pig' ? 'squeal' : K.snd);
  if (--a.burn <= 0) zooDie(W, a, H, 'burnt', a.burnBy != null ? playerById(W, a.burnBy) || null : null); }
function zooGoreRow(a, c) {   // animals.js zooFrame: a corpse's style and age (the guest draws its pool and parts as the host)
  return a.st === 'dead' && a.gore ? [a.gore.s, Math.min(99999, c - a.gore.c)] : []; }
function zooGoreApply(a, r, c) {   // animals.js zooApply: the corpse's style and the step it died on, from the frame's row
  if (a.st === 'dead' && r.length > 6) { if (!a.gore || a.gore.s !== r[5] || Math.abs(a.gore.c - (c - r[6])) > 2) a.gore = { s: r[5], c: c - r[6] }; a.px = a.x; a.py = a.y; }
  else if (a.st !== 'dead') a.gore = null; }
