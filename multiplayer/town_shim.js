// What the Osiedle drawing takes from the sandbox page (ui.js), for the town through the room (CEL-MP MP2): the canvas, its context, the world
// being drawn (the host's own or the guest's copy), and the host's pose a step ago (prevPose, Z113: he draws between steps as the sandbox does).
const cv = document.getElementById('world'), g = cv.getContext('2d');
let W = null, prevPose = null, paused = false, lastCtl = { throttle: 0, brake: 0, steer: 0, back: 0 };
const pose = () => ({ veh: W.veh.map((V) => ({ x: V.st.x, y: V.st.y, h: V.st.heading })), foot: null, peds: W.peds.map((p) => [p.x, p.y]), cam: { h: 1, LE: 0, LN: 0 },
  players: Object.fromEntries(W.players.map((Q) => [Q.id, { foot: Q.foot && { ...Q.foot }, cam: { ...Q.cam } }])) });
