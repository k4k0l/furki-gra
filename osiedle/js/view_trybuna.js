// @furki rank=1998 view
// furki — Z311 „Trybuna” (ztrybuna, D420; OWN): the legend's line with the whole map open (M) — where to watch a network game: the network
// page's „Oglądaj” (multiplayer/town.html; a spectator: no car, no seat, the camera behind any player, the board and the tape live, the match's
// record to play back with no network). Drawing only, never in the simulation core.
function jak_2360_trybuna() {   // Z311 (zmapa, D924: was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE, view_title.js)
  return { t: 'Trybuna', d: 'gra przez sieć → „Oglądaj” — cudzy mecz bez auta, kamera 1–8, Taśma mistrza gry, zapis meczu (scenka „trybuna”)'
    + (typeof TGLOS === 'object' && TGLOS.on ? '; T — głos z trybuny: gracze go czytają, mistrz gry szydzi, ale nie wykonuje (raz na 20 s, scenka „trybuna-glos”)' : '') }; }   // v285g (D3019)
