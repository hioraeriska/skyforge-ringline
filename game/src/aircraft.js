// The aeroplane itself: rear chase view with banked wings, glowing
// canopy, prop blur, contrails and nav lights — plus a lit cockpit
// view (C key) with working gauges over the same world.

export function drawAircraft(ctx, f, w, h, t) {
  const cx = w / 2 + Math.sin(f.bank) * 46;
  const cy = h * 0.70 + Math.sin(t * 2.1) * 3 - f.pitch * 26;
  const S = Math.min(w, h) / 720;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(f.bank * 0.82);
  ctx.scale(S, S);

  // Contrails streaming from the wingtips.
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(side * 250, 6, side * 330, 130);
    grad.addColorStop(0, 'rgba(255,255,255,0.75)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 248, 4);
    ctx.quadraticCurveTo(side * 300, 58, side * 338, 138); ctx.stroke();
  }

  // Main wing: swept, dihedral, red tips, lit nav lights.
  for (const side of [-1, 1]) {
    const wing = ctx.createLinearGradient(0, 0, side * 260, 0);
    wing.addColorStop(0, '#f4f6fb'); wing.addColorStop(0.72, '#c9d4e8'); wing.addColorStop(1, '#e63946');
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(side * 26, -16); ctx.lineTo(side * 258, 20); ctx.lineTo(side * 258, 38);
    ctx.lineTo(side * 30, 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,40,70,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#1d3557';
    ctx.font = '800 21px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.save(); ctx.translate(side * 150, 24); ctx.rotate(side * 0.055);
    ctx.fillText(side < 0 ? 'SKY' : 'FORGE', 0, 0); ctx.restore();
    ctx.save();
    ctx.shadowColor = side < 0 ? '#ff5964' : '#2ee66b'; ctx.shadowBlur = 18;
    ctx.fillStyle = side < 0 ? '#ff5964' : '#2ee66b';
    ctx.beginPath(); ctx.arc(side * 258, 28, 7, 0, 7); ctx.fill();
    ctx.restore();
  }

  // Tailplane + twin fins.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#dbe4f2';
    ctx.beginPath();
    ctx.moveTo(side * 14, 58); ctx.lineTo(side * 104, 78); ctx.lineTo(side * 104, 90);
    ctx.lineTo(side * 16, 80); ctx.closePath(); ctx.fill();
    const fin = ctx.createLinearGradient(0, -64, 0, 66);
    fin.addColorStop(0, '#e63946'); fin.addColorStop(1, '#9d1c2e');
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(side * 30, 66); ctx.lineTo(side * 44, -58); ctx.lineTo(side * 62, -58);
    ctx.lineTo(side * 58, 66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '800 17px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SF', side * 50, -18);
  }

  // Fuselage: tapered body, spine stripe, glowing canopy.
  const body = ctx.createLinearGradient(-44, 0, 44, 0);
  body.addColorStop(0, '#aebdd6'); body.addColorStop(0.5, '#ffffff'); body.addColorStop(1, '#93a7c4');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(40, -84, 42, -8);
  ctx.quadraticCurveTo(40, 58, 18, 92);
  ctx.lineTo(-18, 92);
  ctx.quadraticCurveTo(-40, 58, -42, -8);
  ctx.quadraticCurveTo(-40, -84, 0, -118);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,70,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#e63946'; ctx.fillRect(-7, -104, 14, 188);
  const canopy = ctx.createRadialGradient(-8, -78, 4, 0, -62, 52);
  canopy.addColorStop(0, '#bfe9ff'); canopy.addColorStop(0.55, '#2a7fbf'); canopy.addColorStop(1, '#123a5e');
  ctx.fillStyle = canopy;
  ctx.beginPath(); ctx.ellipse(0, -64, 25, 44, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-9, -84, 7, 16, -0.4, 0, 7); ctx.fill();
  // Pilot helmet silhouette inside the glass.
  ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.arc(0, -58, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#e63946'; ctx.fillRect(-12, -66, 24, 6);

  // Prop blur at the nose: a faint disc seen edge-on from behind.
  ctx.save(); ctx.globalAlpha = 0.16 + f.throttle * 0.2;
  ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -120, 64, 10, 0, 0, 7); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -120, 9, 0, 7); ctx.fill();
  if (f.gear) drawGear(ctx);
  ctx.restore();
}

function drawGear(ctx) {
  ctx.strokeStyle = '#2b3448'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 34, 44); ctx.lineTo(side * 58, 104); ctx.stroke();
    ctx.fillStyle = '#151a26'; ctx.beginPath(); ctx.arc(side * 60, 112, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfd8e6'; ctx.beginPath(); ctx.arc(side * 60, 112, 6, 0, 7); ctx.fill();
  }
}

// Cockpit view: windshield pillars, lit gauge cluster, stick and throttle.
// The world stays visible through the glass; instruments are flown, not drawn.
export function drawCockpit(ctx, f, w, h, t) {
  ctx.save();
  // Pillars + glareshield.
  ctx.fillStyle = '#141a2a';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.13, 0); ctx.lineTo(w * 0.20, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w * 0.87, 0); ctx.lineTo(w * 0.80, h); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.76);
  ctx.quadraticCurveTo(w / 2, h * 0.66, w, h * 0.76); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,200,255,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, h * 0.76); ctx.quadraticCurveTo(w / 2, h * 0.66, w, h * 0.76); ctx.stroke();

  const gy = h * 0.875, R = h * 0.072;
  gauge(ctx, w * 0.30, gy, R, 'SPEED', `${Math.round(f.speed * 3.6)}`, f.speed / 118, '#4de3ff');
  gauge(ctx, w * 0.415, gy, R, 'ALT m', `${Math.max(0, Math.round(f.y))}`, f.y / 320, '#ffe45e');
  attitude(ctx, w * 0.53, gy, R, f);
  gauge(ctx, w * 0.645, gy, R, 'FUEL', `${Math.round(f.fuel)}%`, f.fuel / 100, f.fuel < 22 ? '#ff5964' : '#2ee66b');
  gauge(ctx, w * 0.745, gy, R * 0.82, 'HULL', `${Math.round(f.hull)}%`, f.hull / 100, '#ffb703');

  // Stick + throttle quadrant, moving with the pilot's hands.
  ctx.strokeStyle = '#0a0e1a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(w * 0.53, h * 0.99);
  ctx.lineTo(w * 0.53 + f.bank * 44, h * 0.93 - f.pitch * 30); ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(w * 0.53 + f.bank * 44, h * 0.93 - f.pitch * 30, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#232c48'; ctx.fillRect(w * 0.155, h * 0.82, 34, h * 0.15);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(w * 0.155 + 4, h * 0.97 - f.throttle * h * 0.14, 26, 12);
  ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#cfe8ff';
  ctx.fillText('THR', w * 0.155 + 17, h * 0.815);
  ctx.restore();
}

function gauge(ctx, x, y, r, label, value, frac, colour) {
  ctx.save();
  ctx.shadowColor = colour; ctx.shadowBlur = 14;
  ctx.fillStyle = '#0b1226'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = colour; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 8;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78);
    ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  const a = Math.PI * 0.75 + Math.min(1, Math.max(0, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = `800 ${Math.round(r * 0.42)}px system-ui, sans-serif`;
  ctx.fillText(value, x, y + r * 0.52);
  ctx.font = `700 ${Math.round(r * 0.26)}px system-ui, sans-serif`; ctx.fillStyle = colour;
  ctx.fillText(label, x, y - r * 0.42);
  ctx.restore();
}

function attitude(ctx, x, y, r, f) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.translate(x, y); ctx.rotate(-f.bank);
  ctx.fillStyle = '#2a7fbf'; ctx.fillRect(-r * 1.4, -r * 1.4 - f.pitch * r, r * 2.8, r * 1.4);
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-r * 1.4, -f.pitch * r, r * 2.8, r * 1.4);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-r * 1.4, -f.pitch * r); ctx.lineTo(r * 1.4, -f.pitch * r); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.62, y); ctx.lineTo(x - r * 0.2, y); ctx.lineTo(x, y + r * 0.16);
  ctx.lineTo(x + r * 0.2, y); ctx.lineTo(x + r * 0.62, y); ctx.stroke();
  ctx.fillStyle = '#ffe45e'; ctx.font = `700 ${Math.round(r * 0.26)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.fillText('ATTITUDE', x, y - r * 0.62);
}
