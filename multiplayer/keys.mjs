// The network page's keys (Z110): the sandbox's own (osiedle/js/ui.js ctlNow) — arrows or WASD, Space brake (on foot the hop), Shift sprint,
// Ctrl or F fire, X and Z the weapons, E door, H horn. F matters on a Mac: there Ctrl with an arrow is the system's (desktops, Mission Control),
// so a shot while walking never reached the page. Held keys come as 0/1; door, horn and the weapon switch count presses, a held trigger counts on.
export const KEYS = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], brake: ['Space'],
  sprint: ['ShiftLeft', 'ShiftRight'], fire: ['ControlLeft', 'ControlRight', 'KeyF'], next: ['KeyX'], prev: ['KeyZ'], door: ['KeyE'], horn: ['KeyH'],
  job: ['KeyK'] };   // Z238: K — take or quit an order
export const GAME = Object.values(KEYS).flat();
export const PRESSES = { KeyE: 'door', KeyK: 'job', KeyH: 'horn', KeyX: 'next', KeyZ: 'prev', ControlLeft: 'tap', ControlRight: 'tap', KeyF: 'tap' };   // one count per press, never
// per repeat (Z149: tap — a fresh press of fire, the cuff bar's; fire itself counts on while held)
export const fireHeld = (has) => KEYS.fire.some(has);
export function controlsOf(has, walking, counts = {}) {   // has — is a key down; counts — the rising counters (door, fire, horn, next, prev)
  const on = (k) => (KEYS[k].some(has) ? 1 : 0);
  return { steer: on('right') - on('left'), throttle: on('up'), back: on('down'), brake: on('brake'), sprint: on('sprint'), jump: walking ? on('brake') : 0, drift: walking ? 0 : 1, ...counts };   // zlanA (D17 as solo): drift on in a car
}
