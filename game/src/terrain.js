// Pseudo-3D world renderer: projected terrain strips, canyon walls,
// city towers, sea fleet, alpine pines, ring gates and the runway.
// Everything is drawn far-to-near so depth reads at thumbnail size:
// big ring ahead, ribbon of river/road below, walls closing in.
import { BIOMES, VIEW, clamp, courseX, hash01, lerp } from './config.js';

export function makeCamera(f, w, h) {
  return {
    cx: w / 2, horizon: h * (0.46 - f.pitch * 0.22),
    camX: f.x * 0.52, camY: f.y + 7, z: f.z, w, h,
    roll: -f.bank * 0.16,
  };
}

export function project(cam, x, y, z) {
  const dz = z - cam.z;
  if (dz < 4) return null;
  const s = VIEW.focal / dz;
  return { x: cam.cx + (x - cam.camX) * s, y: cam.horizon - (y - cam.camY) * s, s, dz };
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

export function drawSky(ctx, cam, biome, t) {
  const b = BIOMES[biome];
  const g = ctx.createLinearGradient(0, 0, 0, cam.h);
  g.addColorStop(0, b.skyTop); g.addColorStop(0.48, b.skyMid); g.addColorStop(0.72, b.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, cam.w, cam.h);
  // Sun / moon with halo, low over the course so rings silhouette on it.
  const sx = cam.w * 0.63, sy = cam.horizon - cam.h * 0.16;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 240);
  halo.addColorStop(0, b.sun); halo.addColorStop(0.18, b.fog + '0.55)'); halo.addColorStop(1, b.fog + '0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - 260, sy - 260, 520, 520);
  ctx.beginPath(); ctx.arc(sx, sy, biome === 'city' ? 26 : 44, 0, 7);
  ctx.fillStyle = b.sun; ctx.fill();
  if (biome === 'city' || biome === 'alpine') drawStars(ctx, cam, t);
  if (biome === 'alpine') drawAurora(ctx, cam, t);
  if (biome === 'canyon' || biome === 'alpine') drawFarPeaks(ctx, cam, biome);
  drawClouds(ctx, cam, t, biome);
}

function drawStars(ctx, cam, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 90; i++) {
    const x = hash01(i * 3.1) * cam.w, y = hash01(i * 7.7) * cam.horizon * 0.9;
    ctx.globalAlpha = 0.35 + hash01(i) * 0.6;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawAurora(ctx, cam, t) {
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= cam.w; x += 32) {
      const y = 60 + band * 34 + Math.sin(x * 0.006 + t * 0.4 + band) * 26;
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = ['rgba(80,255,190,0.5)', 'rgba(120,200,255,0.38)', 'rgba(200,140,255,0.3)'][band];
    ctx.lineWidth = 16 - band * 4; ctx.stroke();
  }
}

function drawFarPeaks(ctx, cam, biome) {
  const b = BIOMES[biome];
  ctx.fillStyle = biome === 'city' ? 'rgba(20,28,64,0.9)' : 'rgba(70,45,90,0.55)';
  ctx.beginPath(); ctx.moveTo(0, cam.horizon + 4);
  for (let x = 0; x <= cam.w; x += 64) {
    const peak = 40 + hash01(x * 0.13 + cam.z * 0.00002) * 130;
    ctx.lineTo(x + 32, cam.horizon - peak); ctx.lineTo(x + 64, cam.horizon + 4);
  }
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let x = 0; x <= cam.w; x += 64) {
    const peak = 40 + hash01(x * 0.13 + cam.z * 0.00002) * 130;
    if (peak > 105) { ctx.beginPath(); ctx.moveTo(x + 20, cam.horizon - peak + 24); ctx.lineTo(x + 32, cam.horizon - peak); ctx.lineTo(x + 44, cam.horizon - peak + 24); ctx.fill(); }
  }
}

function drawClouds(ctx, cam, t, biome) {
  ctx.fillStyle = biome === 'city' ? 'rgba(120,140,220,0.20)' : 'rgba(255,240,230,0.55)';
  for (let i = 0; i < 14; i++) {
    const z = cam.z + 500 + ((i * 613 + t * 14) % 2200);
    const p = project(cam, courseX(z, 1) + (hash01(i * 9) - 0.5) * 1500, 260 + hash01(i * 4) * 130, z);
    if (!p) continue;
    const r = 46 * p.s * 0.55;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(p.x + (k - 1.5) * r * 0.8, p.y + Math.sin(k * 2.1) * r * 0.18, r, r * 0.36, 0, 0, 7);
      ctx.fill();
    }
  }
}

// Ground strips + walls + ribbon + props, far to near.
export function drawWorld(ctx, cam, course, biome, t) {
  const b = BIOMES[biome];
  const step = 46, slices = 52;
  for (let i = slices; i >= 0; i--) {
    const z0 = cam.z + i * step, z1 = z0 + step;
    const c0 = courseX(z0, course.seed), c1 = courseX(z1, course.seed);
    const W = 1150;
    const a = project(cam, c0 - W, 0, z0), bb = project(cam, c0 + W, 0, z0);
    const c = project(cam, c1 + W, 0, z1), d = project(cam, c1 - W, 0, z1);
    if (!a || !bb || !c || !d) continue;
    poly(ctx, [a, bb, c, d], i % 2 ? b.groundA : b.groundB);
    // River / road / wake ribbon on the centreline.
    const rw = biome === 'sea' ? 86 : biome === 'city' ? 30 : 38;
    const r0 = project(cam, c0 - rw, 1, z0), r1 = project(cam, c0 + rw, 1, z0);
    const r2 = project(cam, c1 + rw, 1, z1), r3 = project(cam, c1 - rw, 1, z1);
    if (r0 && r1 && r2 && r3) {
      ctx.globalAlpha = biome === 'sea' ? 0.20 : biome === 'city' ? 0.5 : 0.8;
      poly(ctx, [r0, r1, r2, r3], b.ribbon);
      ctx.globalAlpha = 1;
    }
    if (biome === 'canyon' || biome === 'alpine') drawWalls(ctx, cam, b, c0, c1, z0, z1, i);
    drawProps(ctx, cam, course, biome, b, z0, i, t);
    // Fog veil on the slice itself: distant world melts into the sky.
    const fogA = clamp((i * step) / VIEW.far, 0, 1) * 0.42;
    if (fogA > 0.04) poly(ctx, [a, bb, c, d], b.fog + fogA.toFixed(3) + ')');
  }
  drawRunway(ctx, cam, course, biome, t);
  drawRings(ctx, cam, course, biome, t);
}

function drawWalls(ctx, cam, b, c0, c1, z0, z1, i) {
  for (const side of [-1, 1]) {
    const inner = 210, outer = 1150;
    const h0 = 120 + hash01(Math.floor(z0 / 46) * 1.7 + side) * 150;
    const h1 = 120 + hash01(Math.floor(z1 / 46) * 1.7 + side) * 150;
    const p = [
      project(cam, c0 + side * inner, 0, z0), project(cam, c0 + side * outer, h0, z0),
      project(cam, c1 + side * outer, h1, z1), project(cam, c1 + side * inner, 0, z1),
    ];
    if (p.every(Boolean)) poly(ctx, p, i % 2 ? b.wallA : b.wallB);
    // Strata lines on the wall face.
    const mid = [
      project(cam, c0 + side * (inner + 260), h0 * 0.45, z0),
      project(cam, c1 + side * (inner + 260), h1 * 0.45, z1),
    ];
    if (mid[0] && mid[1]) {
      ctx.strokeStyle = 'rgba(255,220,180,0.13)'; ctx.lineWidth = Math.max(1, mid[0].s * 0.5);
      ctx.beginPath(); ctx.moveTo(mid[0].x, mid[0].y); ctx.lineTo(mid[1].x, mid[1].y); ctx.stroke();
    }
  }
}

function drawProps(ctx, cam, course, biome, b, z, i, t) {
  const c = courseX(z, course.seed);
  for (let k = 0; k < 3; k++) {
    const side = k % 2 ? 1 : -1;
    const off = 150 + hash01(z * 0.01 + k * 17) * 620;
    const x = c + side * off;
    const p = project(cam, x, 0, z + hash01(k + z) * 30);
    if (!p || p.x < -160 || p.x > cam.w + 160) continue;
    if (biome === 'city') drawTower(ctx, p, z, k, b);
    else if (biome === 'sea') { if (k === 0 && i % 6 === 0) drawShip(ctx, p, b, t); }
    else drawPine(ctx, p, b, biome);
  }
}

function drawTower(ctx, p, z, k, b) {
  const hgt = (70 + hash01(z * 0.02 + k) * 170) * p.s;
  const wid = Math.max(3, 34 * p.s);
  ctx.fillStyle = k % 2 ? b.wallA : b.wallB;
  ctx.fillRect(p.x - wid / 2, p.y - hgt, wid, hgt);
  ctx.fillStyle = 'rgba(255,233,163,0.95)';
  const rows = Math.min(14, Math.floor(hgt / 9));
  for (let r = 0; r < rows; r++) for (let col = 0; col < 3; col++) {
    if (hash01(z + r * 13 + col * 7 + k) > 0.45)
      ctx.fillRect(p.x - wid / 2 + 3 + col * wid / 3, p.y - hgt + 4 + r * 9, Math.max(1.5, wid / 7), 3);
  }
  ctx.fillStyle = '#ff5964';
  ctx.beginPath(); ctx.arc(p.x, p.y - hgt - 3, Math.max(1.6, p.s * 0.8), 0, 7); ctx.fill();
}

function drawShip(ctx, p, b, t) {
  const w = 240 * p.s, h = 30 * p.s;
  ctx.fillStyle = '#1c2942';
  ctx.beginPath();
  ctx.moveTo(p.x - w / 2, p.y - h * 0.7); ctx.lineTo(p.x + w / 2, p.y - h * 0.7);
  ctx.lineTo(p.x + w * 0.36, p.y + h * 0.3); ctx.lineTo(p.x - w * 0.36, p.y + h * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d7e6f2';
  ctx.fillRect(p.x - w * 0.07, p.y - h * 1.9, w * 0.14, h * 1.2);
  ctx.fillStyle = '#e63946';
  ctx.fillRect(p.x - w * 0.07, p.y - h * 1.9, w * 0.14, h * 0.28);
  ctx.strokeStyle = '#d7e6f2'; ctx.lineWidth = Math.max(1, p.s * 0.7);
  ctx.beginPath(); ctx.moveTo(p.x + w * 0.18, p.y - h * 0.7); ctx.lineTo(p.x + w * 0.18, p.y - h * 2.4); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = Math.max(1, p.s);
  ctx.beginPath(); ctx.moveTo(p.x - w * 0.7, p.y + h * 1.4); ctx.lineTo(p.x + w * 0.7, p.y + h * 1.4); ctx.stroke();
}

function drawPine(ctx, p, b, biome) {
  const h = (26 + hash01(p.x) * 22) * p.s;
  if (h < 3) return;
  ctx.fillStyle = b.prop;
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.62 - tier * 0.16), y = p.y - tier * h * 0.3;
    ctx.beginPath();
    ctx.moveTo(p.x - w / 2, y); ctx.lineTo(p.x, y - h * 0.52); ctx.lineTo(p.x + w / 2, y);
    ctx.closePath(); ctx.fill();
  }
  if (biome === 'alpine') { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(p.x, p.y - h * 1.02, Math.max(1, h * 0.09), 0, 7); ctx.fill(); }
}

export function drawRings(ctx, cam, course, biome, t) {
  const b = BIOMES[biome];
  const ahead = course.rings.filter(r => !r.taken && !r.missed && r.z > cam.z + 6)
    .sort((m, n) => n.z - m.z);
  ahead.forEach((ring, idx) => {
    const p = project(cam, ring.x, ring.y, ring.z);
    if (!p) return;
    const isNext = idx === ahead.length - 1;
    const rad = ring.r * p.s;
    if (rad < 3) return;
    const pulse = isNext ? 1 + Math.sin(t * 5) * 0.035 : 1;
    ctx.save();
    ctx.shadowColor = b.accent; ctx.shadowBlur = isNext ? 26 : 8;
    ctx.strokeStyle = isNext ? b.accent : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(2, rad * 0.13);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, rad * pulse, rad * pulse * 0.96, 0, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(20,20,40,0.55)'; ctx.lineWidth = Math.max(1, rad * 0.035);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, rad * 0.86, rad * 0.83, 0, 0, 7); ctx.stroke();
    // Chevron ticks pointing into the gate.
    ctx.fillStyle = isNext ? b.accent : 'rgba(255,255,255,0.8)';
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + t * (isNext ? 0.7 : 0);
      const tx = p.x + Math.cos(a) * rad * 1.14, ty = p.y + Math.sin(a) * rad * 1.1;
      ctx.beginPath(); ctx.arc(tx, ty, Math.max(2, rad * 0.07), 0, 7); ctx.fill();
    }
    if (isNext) {
      ctx.font = `700 ${Math.max(13, rad * 0.24)}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(10,10,30,0.7)'; ctx.lineWidth = 4;
      const label = `${Math.round(ring.z - cam.z)} m`;
      ctx.strokeText(label, p.x, p.y - rad - 12); ctx.fillText(label, p.x, p.y - rad - 12);
    }
    ctx.restore();
  });
}

export function drawRunway(ctx, cam, course, biome, t) {
  const rw = course.runway;
  const near = project(cam, rw.x, 0, rw.z), far = project(cam, rw.x, 0, rw.z + rw.length);
  if (!near || !far || rw.z + rw.length < cam.z) return;
  const corners = [
    project(cam, rw.x - rw.width / 2, 0, Math.max(rw.z, cam.z + 8)),
    project(cam, rw.x + rw.width / 2, 0, Math.max(rw.z, cam.z + 8)),
    project(cam, rw.x + rw.width / 2, 0, rw.z + rw.length),
    project(cam, rw.x - rw.width / 2, 0, rw.z + rw.length),
  ];
  if (!corners.every(Boolean)) return;
  poly(ctx, corners, biome === 'sea' ? '#2b3448' : '#23262e');
  // Threshold stripes + centreline dashes, shrinking with distance.
  for (let i = 0; i < 12; i++) {
    const z = rw.z + 24 + i * 48;
    if (z < cam.z + 8) continue;
    const p = project(cam, rw.x, 0.4, z);
    if (!p) continue;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(p.x - 1.6 * p.s, p.y - 1.2 * p.s, 3.2 * p.s, 2.4 * p.s);
  }
  // Edge + approach lights: the landing reads from a kilometre out.
  for (let i = 0; i <= 10; i++) {
    const z = rw.z - 260 + i * 88;
    if (z < cam.z + 8) continue;
    for (const side of [-1, 1]) {
      const p = project(cam, rw.x + side * (rw.width / 2 + 4), 1.5, z);
      if (!p) continue;
      ctx.save(); ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
      ctx.fillStyle = i % 2 ? '#ffd166' : '#4de3ff';
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, p.s * 0.9), 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  const labelP = project(cam, rw.x, 26, rw.z);
  if (labelP && rw.z - cam.z < 2400) {
    ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(10,10,30,0.7)'; ctx.lineWidth = 4;
    const txt = biome === 'sea' ? 'CARRIER DECK — TRAP THE WIRE' : 'RUNWAY — LAND HERE';
    ctx.strokeText(txt, labelP.x, labelP.y); ctx.fillText(txt, labelP.x, labelP.y);
  }
}
