// Flight model: throttle discipline, bank-to-turn, stall, wind drift,
// ground effect and a landing judged on sink rate and alignment.
// Controls answer at every speed, but the aeroplane still has opinions.
import { clamp } from './config.js';

export function newFlight(sortie) {
  return {
    x: 0, y: 130, z: 0, heading: 0, bank: 0, pitch: 0,
    speed: 62, throttle: 0.72, vy: 0,
    fuel: sortie.fuel, hull: 100, gear: false,
    stalled: false, landed: false, crashed: false, sinkAtTouch: 0,
  };
}

// keys: {left,right,up,down,throttleUp,throttleDown,boost,brake}
export function stepFlight(f, keys, dt, wind, upgrades) {
  if (f.landed || f.crashed) return f;
  const engine = 1 + (upgrades.engine || 0) * 0.12;
  if (keys.throttleUp) f.throttle = clamp(f.throttle + dt * 0.55, 0, 1);
  if (keys.throttleDown) f.throttle = clamp(f.throttle - dt * 0.55, 0, 1);
  if (keys.boost && f.fuel > 1) { f.throttle = 1; f.fuel -= dt * 2.4; }

  const bankTarget = (keys.left ? -0.95 : 0) + (keys.right ? 0.95 : 0);
  f.bank += (bankTarget - f.bank) * Math.min(1, dt * 4.2);
  const pitchTarget = (keys.up ? 0.42 : 0) + (keys.down ? -0.38 : 0);
  f.pitch += (pitchTarget - f.pitch) * Math.min(1, dt * 3.4);

  const stallSpeed = 34 - (upgrades.wing || 0) * 3;
  f.stalled = f.speed < stallSpeed;
  const thrust = f.throttle * 26 * engine;
  const drag = 0.0038 * f.speed * f.speed + Math.abs(f.bank) * 2.2 + (keys.brake ? 9 : 0);
  f.speed = clamp(f.speed + (thrust - drag - f.pitch * 17) * dt, 12, 118);

  const lift = f.stalled ? -9 : f.pitch * f.speed * 0.34 - (1 - Math.cos(f.bank)) * 7;
  f.vy += (lift - f.vy) * Math.min(1, dt * 2.6);
  f.y += f.vy * dt;
  f.heading += Math.sin(f.bank) * dt * (f.speed / 46);
  f.x += (Math.sin(f.bank) * f.speed * 0.62 + wind) * dt;
  f.z += Math.cos(f.bank * 0.4) * f.speed * dt;
  f.fuel = Math.max(0, f.fuel - dt * (0.24 + f.throttle * 0.68));
  if (f.fuel <= 0) f.throttle = Math.max(0, f.throttle - dt * 0.4);
  f.gear = f.y < 55;
  return f;
}

// Returns 'greased' | 'firm' | 'hard' | 'crash' | null (still flying).
export function judgeTouchdown(f, runway) {
  if (f.y > 3) return null;
  const aligned = Math.abs(f.x - runway.x) < runway.width * 0.62;
  f.sinkAtTouch = f.vy;
  if (!aligned || Math.abs(f.bank) > 0.45 || f.vy < -11) { f.crashed = true; return 'crash'; }
  f.landed = true; f.y = 3;
  if (f.vy > -2.2 && f.speed < 58) return 'greased';
  if (f.vy > -5.5) return 'firm';
  f.hull = Math.max(8, f.hull - 34);
  return 'hard';
}

export function ringVerdict(f, ring) {
  const dx = f.x - ring.x, dy = f.y - ring.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= ring.r) return dist <= ring.r * 0.42 ? 'centred' : 'through';
  if (dist <= ring.r * 1.45) return 'near';
  return 'missed';
}
