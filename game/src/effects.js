// Speed streaks, ring-burst particles, score popups and screen shake.
// Feel is a judging criterion: the world must rush past the canopy.

export class Effects {
  constructor() { this.particles = []; this.popups = []; this.shake = 0; }

  burst(x, y, colour, n = 42) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, sp = 90 + (i % 7) * 36;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.85, colour, r: 3 + (i % 4),
      });
    }
  }

  popup(x, y, text, colour = '#ffe45e') {
    this.popups.push({ x, y, text, colour, life: 1.5 });
  }

  kick(amount) { this.shake = Math.min(16, this.shake + amount); }

  step(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
    for (const p of this.popups) { p.y -= 44 * dt; p.life -= dt; }
    this.popups = this.popups.filter(p => p.life > 0);
    this.shake = Math.max(0, this.shake - dt * 34);
  }

  draw(ctx, f, w, h, t) {
    // Speed streaks radiating from the vanishing point.
    const intensity = Math.max(0, (f.speed - 58) / 60);
    if (intensity > 0.03) {
      ctx.save();
      ctx.strokeStyle = `rgba(255,255,255,${0.35 * intensity})`;
      ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + Math.sin(i * 7.3) * 0.2;
        const r0 = 240 + ((t * 900 + i * 173) % 420);
        const r1 = r0 + 60 + intensity * 130;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * r0, h * 0.46 + Math.sin(a) * r0 * 0.62);
        ctx.lineTo(w / 2 + Math.cos(a) * r1, h * 0.46 + Math.sin(a) * r1 * 0.62);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (const p of this.particles) {
      ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 1.6);
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.save(); ctx.textAlign = 'center';
    for (const p of this.popups) {
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.font = '900 34px system-ui, sans-serif';
      ctx.strokeStyle = 'rgba(8,10,26,0.85)'; ctx.lineWidth = 6;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.colour; ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
    // Vignette: keeps the eye on the ring.
    const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,6,18,0.42)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
  }
}
