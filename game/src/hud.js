// Slim flight HUD: compass tape, speed/altitude tapes, mission chip,
// fuel/hull bars and score. Big numbers, no boxes swallowing the sky —
// altitude, speed and heading must read in a thumbnail.
import { clamp } from './config.js';

function chip(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = `rgba(8,12,30,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(160,220,255,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
}

export function drawHud(ctx, state, w, h) {
  const f = state.flight, s = state.sortie;
  ctx.save();
  // Compass tape across the top centre.
  const heading = ((Math.round(f.heading * 57.3) % 360) + 360) % 360;
  chip(ctx, w / 2 - 190, 14, 380, 44, 0.62);
  ctx.textAlign = 'center';
  for (let d = -40; d <= 40; d += 10) {
    const hd = ((heading + d) % 360 + 360) % 360;
    const x = w / 2 + d * 4.2;
    const label = hd === 0 ? 'N' : hd === 90 ? 'E' : hd === 180 ? 'S' : hd === 270 ? 'W' : String(hd / 10);
    ctx.fillStyle = d === 0 ? '#ffe45e' : 'rgba(230,245,255,0.9)';
    ctx.font = d === 0 ? '800 21px system-ui, sans-serif' : '700 14px system-ui, sans-serif';
    ctx.fillText(label, x, 44);
    ctx.fillRect(x - 1, 20, 2, d % 30 === 0 ? 9 : 5);
  }
  ctx.fillStyle = '#ffe45e';
  ctx.beginPath(); ctx.moveTo(w / 2 - 8, 60); ctx.lineTo(w / 2 + 8, 60); ctx.lineTo(w / 2, 72); ctx.closePath(); ctx.fill();

  // Mission chip, top left.
  chip(ctx, 16, 14, 330, 74, 0.62);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe45e'; ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(`SORTIE ${state.sortieIndex + 1} · ${s.title.toUpperCase()}`, 30, 42);
  ctx.fillStyle = '#eaf6ff'; ctx.font = '600 14.5px system-ui, sans-serif';
  ctx.fillText(s.goal, 30, 66, 306);
  ctx.fillStyle = '#4de3ff'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(`RINGS ${state.ringsHit}/${state.course.rings.length}   COMBO ×${state.combo}`, 30, 84);

  // Score, top right.
  chip(ctx, w - 246, 14, 230, 74, 0.62);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText(String(state.score), w - 32, 54);
  ctx.fillStyle = '#ffe45e'; ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(state.rankLabel, w - 32, 78);

  // Speed tape left, altitude tape right — the two numbers that matter.
  tape(ctx, 26, h * 0.34, 'SPEED', Math.round(f.speed * 3.6), 'km/h', f.speed / 118, '#4de3ff');
  tape(ctx, w - 118, h * 0.34, 'ALTITUDE', Math.max(0, Math.round(f.y)), 'm', f.y / 320, '#ffe45e');

  // Fuel + hull bars, bottom left; throttle bottom right. In cockpit
  // view the lit gauges carry these, so the bars step aside.
  if (!state.cockpit) {
    bar(ctx, 26, h - 78, 210, 'FUEL', f.fuel / 100, f.fuel < 22 ? '#ff5964' : '#2ee66b');
    bar(ctx, 26, h - 46, 210, 'HULL', f.hull / 100, '#ffb703');
    bar(ctx, w - 236, h - 46, 210, 'THROTTLE', f.throttle, '#4de3ff');
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(234,246,255,0.85)';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(`HDG ${String(heading).padStart(3, '0')}° · WIND ${s.wind} m/s · ${f.gear ? 'GEAR DOWN' : 'GEAR UP'}`, w - 26, h - 78);
  }

  if (f.stalled) banner(ctx, w, h, 'STALL — NOSE DOWN, POWER UP', '#ff5964');
  else if (f.fuel < 18 && f.fuel > 0) banner(ctx, w, h, 'LOW FUEL — LAND SOON', '#ffb703');
  ctx.restore();
}

function tape(ctx, x, y, label, value, unit, frac, colour) {
  chip(ctx, x, y, 92, 150, 0.55);
  ctx.textAlign = 'center';
  ctx.fillStyle = colour; ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(label, x + 46, y + 22);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(String(value), x + 46, y + 62);
  ctx.fillStyle = 'rgba(234,246,255,0.85)'; ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(unit, x + 46, y + 82);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 16, y + 96, 60, 9);
  ctx.fillStyle = colour; ctx.fillRect(x + 16, y + 96, 60 * clamp(frac, 0, 1), 9);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(x + 16 + i * 15, y + 116, 2, 10);
  }
}

function bar(ctx, x, y, w, label, frac, colour) {
  ctx.textAlign = 'left'; ctx.fillStyle = '#eaf6ff';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(label, x, y - 4);
  ctx.fillStyle = 'rgba(8,12,30,0.65)';
  ctx.beginPath(); ctx.roundRect(x + 62, y - 15, w - 62, 13, 6); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x + 62, y - 15, Math.max(8, (w - 62) * clamp(frac, 0, 1)), 13, 6); ctx.fill();
}

export function banner(ctx, w, h, text, colour) {
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.strokeStyle = 'rgba(8,10,26,0.85)'; ctx.lineWidth = 7;
  ctx.strokeText(text, w / 2, h * 0.20);
  ctx.fillStyle = colour; ctx.fillText(text, w / 2, h * 0.20);
  ctx.restore();
}

export function drawMenu(ctx, state, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,24,0.45)'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe45e'; ctx.font = '900 84px system-ui, sans-serif';
  ctx.strokeStyle = 'rgba(8,10,26,0.9)'; ctx.lineWidth = 10;
  ctx.strokeText('SKYFORGE', w / 2, h * 0.24); ctx.fillText('SKYFORGE', w / 2, h * 0.24);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('R I N G L I N E', w / 2, h * 0.24 + 56);
  ctx.font = '600 19px system-ui, sans-serif'; ctx.fillStyle = '#eaf6ff';
  ctx.fillText('Twelve sorties · four skies · every ring earned, every landing judged', w / 2, h * 0.24 + 96);
  const s = state.sortie;
  chip(ctx, w / 2 - 330, h * 0.52, 660, 128, 0.78);
  ctx.fillStyle = '#ffe45e'; ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(`SORTIE ${state.sortieIndex + 1} — ${s.title}`, w / 2, h * 0.52 + 42);
  ctx.fillStyle = '#eaf6ff'; ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(s.goal, w / 2, h * 0.52 + 74, 620);
  ctx.fillStyle = '#4de3ff'; ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(`${s.rings} RINGS · WIND ${s.wind} m/s · FUEL ${s.fuel}% · THEN LAND`, w / 2, h * 0.52 + 104);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText('ENTER fly · ←→ bank · ↑↓ pitch · W/S throttle · SHIFT boost · C cockpit', w / 2, h * 0.86);
  ctx.restore();
}

export function drawDebrief(ctx, state, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,24,0.55)'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  const title = state.flight.crashed ? 'AIRCRAFT DOWN' : state.landing === 'greased' ? 'GREASED IT' : 'SORTIE COMPLETE';
  ctx.fillStyle = state.flight.crashed ? '#ff5964' : '#ffe45e';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText(title, w / 2, h * 0.30);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`Rings ${state.ringsHit}/${state.course.rings.length} · Score ${state.score} · ${state.medal}`, w / 2, h * 0.30 + 52);
  ctx.font = '600 19px system-ui, sans-serif'; ctx.fillStyle = '#eaf6ff';
  ctx.fillText(state.debriefLine, w / 2, h * 0.30 + 92);
  ctx.font = '800 20px system-ui, sans-serif'; ctx.fillStyle = '#4de3ff';
  ctx.fillText('ENTER next sortie · R refly this one', w / 2, h * 0.72);
  ctx.restore();
}
