// @furki rank=1101 core
// @furki export=odzLista,odzTrybuna,odzApply
// furki — P7 „Odznaki z humorem … pokazywane na trybunie” (docs/plan-2212.md, Michał 22.12 01:17 „Przyjmuję też wszystkie twoje pomysły!”;
// Z416; zpamiec, D1398, OWN): the session's badges of EVERY player, where all can see them. The badges are earned as before (kronika.js: the
// chronicle counts real events — five pensioners, three under a bus; the host's observer, the tape's op kron.odznaka writes W.mg.odz). Here:
// who has which (odzLista: the host's W.mg.odz, a guest's copy W.odzNet from the frame's 'oz'), the stand's rows (odzTrybuna: humans, the most
// badges first, then points). Shown by the view (view_odznaki.js): the one score table („★2” by the name), the Esc menu (TRYBUNA), the local
// top ten on the start screen (the run's badges with its row — the session's end), the spectator's stand (multiplayer/trybuna.mjs tbFor).
const odzLista = (W, pid) => { const S = W && W.mg && W.mg.odz ? W.mg.odz : (W && W.odzNet) || {}; return (S[pid] || []).filter((b) => !!ODZNAKA[b]); };
function odzTrybuna(W) {   // [{ id, nick, odz: [words], pts }] — the humans of the game, the most badges first
  if (!W || !W.players) return []; const nick = (Q) => (typeof mgNick === 'function' ? mgNick(W, Q.id) : 'gracz ' + Q.id);
  return W.players.filter((Q) => !Q.bot).map((Q) => ({ id: Q.id, nick: nick(Q), odz: odzLista(W, Q.id).map((b) => ODZNAKA[b].napis), pts: Q.score | 0 }))
    .sort((a, b) => b.odz.length - a.odz.length || b.pts - a.pts || a.id - b.id); }
function odzApply(W, d) { const K = Object.keys(ODZNAKA), o = {};   // the guest's copy: { player: [badge ids] } from the badges' numbers
  if (d && typeof d === 'object') for (const [id, L] of Object.entries(d)) if (Array.isArray(L)) o[id] = L.map((i) => K[i]).filter(Boolean); W.odzNet = o; }
NETF.add({ key: 'oz', of: (W) => { const S = W.mg && W.mg.odz, K = Object.keys(ODZNAKA); if (!S) return null; const o = {};
  for (const Q of W.players) if (S[Q.id] && S[Q.id].length) o[Q.id] = S[Q.id].map((b) => K.indexOf(b)).filter((i) => i >= 0); return Object.keys(o).length ? o : null; },
  sig: (out) => (out ? JSON.stringify(out) : ''), send: (out) => out || {}, apply: odzApply });
