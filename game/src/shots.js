// Screenshot presets (?shot=1..4): real game states rendered by the
// game's own code — canyon ring run, cockpit ILS, carrier trap, aurora.
// Each frame carries aircraft, terrain, ring/runway and lit HUD together.

export function applyShot(state, n, startSortie) {
  if (n === 1) {
    startSortie(4);
    const ring = state.course.rings[3];
    Object.assign(state.flight, {
      x: ring.x - 18, y: ring.y + 4, z: ring.z - 168,
      bank: -0.52, pitch: 0.10, speed: 86, throttle: 0.88, fuel: 71, hull: 96,
    });
    state.score = 4850; state.ringsHit = 3; state.combo = 3;
    state.rankLabel = 'RINGLINE PILOT';
    state.effects.popup(640, 210, 'CENTRED +650');
    state.effects.burst(640, 300, '#ffe45e', 30);
  } else if (n === 2) {
    startSortie(1);
    const rw = state.course.runway;
    Object.assign(state.flight, {
      x: rw.x - 4, y: 34, z: rw.z - 255,
      bank: 0.06, pitch: -0.08, speed: 49, throttle: 0.42, fuel: 38, hull: 100, gear: true,
    });
    state.score = 3900; state.ringsHit = 6; state.combo = 2;
    state.rankLabel = 'ILS · GEAR DOWN';
    state.cockpit = true;
    state.effects.popup(640, 190, 'ON GLIDESLOPE', '#4de3ff');
  } else if (n === 3) {
    startSortie(6);
    const ring = state.course.rings[4];
    Object.assign(state.flight, {
      x: ring.x + 16, y: Math.max(38, ring.y - 8), z: ring.z - 185,
      bank: 0.46, pitch: -0.04, speed: 92, throttle: 0.94, fuel: 57, hull: 88,
    });
    state.score = 6200; state.ringsHit = 4; state.combo = 4;
    state.rankLabel = 'STORM RUNNER';
    state.effects.popup(640, 205, 'NEAR MISS ×4', '#ff5964');
  } else if (n === 4) {
    startSortie(7);
    const ring = state.course.rings[2];
    Object.assign(state.flight, {
      x: ring.x - 14, y: ring.y + 10, z: ring.z - 195,
      bank: -0.34, pitch: 0.16, speed: 74, throttle: 0.8, fuel: 64, hull: 100,
    });
    state.score = 5400; state.ringsHit = 2; state.combo = 2;
    state.rankLabel = 'AURORA RUN';
    state.effects.popup(640, 200, 'THERMAL LIFT +9 m/s', '#2ee66b');
  }
  state.mode = 'flying';
  return state;
}
