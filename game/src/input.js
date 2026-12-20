// Keyboard + mouse steering. Arrows/WASD fly, W/S throttle (A/D bank),
// Shift boost, Space brake, C cockpit, Enter launch, R refly.
export class Input {
  constructor(canvas) {
    this.keys = {};
    this.mouseX = 0.5; this.mouseY = 0.5; this.mouseSteer = false;
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
    canvas.addEventListener('pointermove', e => {
      this.mouseX = e.clientX / window.innerWidth;
      this.mouseY = e.clientY / window.innerHeight;
      this.mouseSteer = true;
    });
    canvas.addEventListener('pointerdown', () => { this.keys.Enter = true; });
    canvas.addEventListener('pointerup', () => { this.keys.Enter = false; });
  }

  flightKeys() {
    const k = this.keys;
    const mouseBank = this.mouseSteer && (this.mouseX < 0.38 || this.mouseX > 0.62);
    return {
      left: !!(k.ArrowLeft || k.KeyA) || (mouseBank && this.mouseX < 0.38),
      right: !!(k.ArrowRight || k.KeyD) || (mouseBank && this.mouseX > 0.62),
      up: !!(k.ArrowUp) || (this.mouseSteer && this.mouseY < 0.34),
      down: !!(k.ArrowDown) || (this.mouseSteer && this.mouseY > 0.68),
      throttleUp: !!k.KeyW, throttleDown: !!k.KeyS,
      boost: !!(k.ShiftLeft || k.ShiftRight), brake: !!k.Space,
    };
  }

  pressed(code) {
    if (this.keys[code]) { this.keys[code] = false; return true; }
    return false;
  }
}
