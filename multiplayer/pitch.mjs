// Only this adapter knows the classic-script sandbox globals. One room owns one pitch.
export const MAP = 'osiedle-pitch-1';
export const pitch = PITCH;
export function createPitch() {
  const W = newWorld(7);
  W.drive = -1;
  W.veh = [];
  W.props = [W.ball];
  W.peds = [];
  const cars = new Map();
  const slots = Array.from({ length: 8 }, (_, i) => ({
    x: PITCH.cx + (i % 2 ? 1.6 : -1.6),
    y: PITCH.cy + [0, 0.9, -0.9, 1.65][Math.floor(i / 2)],
    heading: i % 2 ? 270 : 90
  }));

  function spawn(car) {
    const { x, y, heading } = slots[car.slot];
    car.st = { x, y, heading, phi: heading, v: 0, yaw: 0, spin: 0, w: 0, delta: 0 };
    car.dmg = 0;
    car.state = 'ok';
  }

  return {
    join(id) {
      const occupied = new Set(W.veh.map(car => car.slot));
      const slot = slots.findIndex((_, i) => !occupied.has(i));
      if (slot < 0) throw new Error('Brak miejsca na boisku.');
      const car = { slot, id: 'A', t: VT.A };
      spawn(car);
      cars.set(id, car);
      W.veh.push(car);
    },
    leave(id) {
      W.veh = W.veh.filter(car => car !== cars.get(id));
      cars.delete(id);
    },
    step(inputs) {
      W.cycle++;
      for (const [id, car] of cars) {
        car.prev = [car.st.x, car.st.y];
        car.prevH = car.st.heading;
        car.st = stepPlanar(car.st, inputs.get(id), PARAMS.A);
        car.st.heading += car.st.w;
        car.st.w *= 0.82;
      }
      collideWorld(W);
      stepProps(W);
      stepPitch(W);
      // The test arena has no retriever NPC or repair service.
      for (const car of cars.values()) {
        if (!onPitch(car.st.x, car.st.y) || car.state === 'wreck') spawn(car);
      }
      if (!W.footy.goalT && !onPitch(W.ball.x, W.ball.y)) {
        Object.assign(W.ball, { x: PITCH.cx, y: PITCH.cy, vx: 0, vy: 0 });
      }
      for (const fx of [W.sparks, W.flashes, W.sfx, W.blasts, W.popups]) fx.length = 0;
    },
    view() {
      return { cars: Array.from(cars, ([id, car]) => ({
        id, x: car.st.x, y: car.st.y, heading: car.st.heading
      })), ball: { x: W.ball.x, y: W.ball.y }, score: [...W.footy.score] };
    }
  };
}
