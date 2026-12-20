// SKYFORGE RINGLINE — game loop and sortie state machine.
// Menu -> flying (rings, fuel, hull, wind) -> landing judged -> debrief
// -> next sortie, with upgrades bought by score between sorties.
import { BIOMES } from './config.js';
import { SORTIES, buildCourse, medalFor } from './missions.js';
import { newFlight, stepFlight, judgeTouchdown, ringVerdict } from './physics.js';
import { makeCamera, drawSky, drawWorld, project } from './terrain.js';
import { drawAircraft, drawCockpit } from './aircraft.js';
import { drawHud, drawMenu, drawDebrief, banner } from './hud.js';
import { Effects } from './effects.js';
import { SkyAudio } from './audio.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const audio = new SkyAudio();
const status = document.getElementById('status');

const state = {
  mode: 'menu', sortieIndex: 0, sortie: SORTIES[0], course: buildCourse(0),
  flight: newFlight(SORTIES[0]), score: 0, totalScore: 0,
  ringsHit: 0, combo: 1, cockpit: false, landing: null,
  medal: '', debriefLine: '', rankLabel: 'FIRST FLIGHT',
  upgrades: { engine: 0, wing: 0 }, effects: new Effects(),
};

function startSortie(index) {
  state.sortieIndex = ((index % SORTIES.length) + SORTIES.length) % SORTIES.length;
  state.sortie = SORTIES[state.sortieIndex];
  state.course = buildCourse(state.sortieIndex);
  state.flight = newFlight(state.sortie);
  state.flight.x = state.course.rings[0].x - 120;
  state.score = 0; state.ringsHit = 0; state.combo = 1;
  state.landing = null; state.cockpit = false;
  state.rankLabel = 'FIRST FLIGHT';
  state.effects = new Effects();
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) applyShot(state, Number(shotParam), startSortie);

let last = performance.now(), clock = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now; clock += dt;
  if (!shotParam) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function update(dt) {
  if (input.pressed('KeyC')) state.cockpit = !state.cockpit;
  if (state.mode === 'menu') {
    state.flight.z += dt * 30; // attract flight behind the title
    if (input.pressed('Enter')) { audio.start(); startSortie(state.sortieIndex); state.mode = 'flying'; }
    return;
  }
  if (state.mode === 'debrief') {
    if (input.pressed('Enter')) { startSortie(state.sortieIndex + 1); state.mode = 'menu'; }
    if (input.pressed('KeyR')) { startSortie(state.sortieIndex); state.mode = 'flying'; }
    return;
  }
  const f = state.flight;
  stepFlight(f, input.flightKeys(), dt, state.sortie.wind * 0.35, state.upgrades);
  audio.setEngine(f.throttle, f.speed);
  state.effects.step(dt);
  checkRings();
  checkLanding();
  if (f.y <= 3 && f.z < state.course.runway.z - 80) {
    f.crashed = true; finishSortie('You met the terrain before the runway.');
  }
  if (f.z > state.course.finishZ + 900 && !f.landed) {
    finishSortie('You overflew the field. The rings still count.');
  }
}

function checkRings() {
  const f = state.flight;
  for (const ring of state.course.rings) {
    if (ring.taken || ring.missed || f.z < ring.z) continue;
    const verdict = ringVerdict(f, ring);
    const cam = makeCamera(f, canvas.width, canvas.height);
    const p = project(cam, ring.x, ring.y, ring.z + 30) || { x: canvas.width / 2, y: canvas.height * 0.4 };
    if (verdict === 'centred' || verdict === 'through') {
      ring.taken = true; state.ringsHit++;
      const points = (verdict === 'centred' ? 650 : 400) * state.combo;
      state.score += points;
      state.effects.popup(canvas.width / 2, canvas.height * 0.30,
        `${verdict === 'centred' ? 'CENTRED' : 'THROUGH'} +${points}`);
      state.effects.burst(canvas.width / 2, canvas.height * 0.42, BIOMES[state.sortie.biome].accent);
      state.combo = Math.min(5, state.combo + 1);
      audio.chime(verdict === 'centred');
    } else if (verdict === 'near') {
      ring.missed = true;
      const points = 150 * state.combo;
      state.score += points;
      state.effects.popup(canvas.width / 2, canvas.height * 0.30, `NEAR MISS +${points}`, '#ff5964');
      state.effects.kick(5);
    } else {
      ring.missed = true; state.combo = 1;
      state.effects.popup(canvas.width / 2, canvas.height * 0.30, 'RING MISSED', '#ff5964');
    }
    status.textContent = `Ring ${verdict}. Score ${state.score}.`;
  }
}

function checkLanding() {
  const f = state.flight, rw = state.course.runway;
  if (f.z < rw.z || f.z > rw.z + rw.length) return;
  const verdict = judgeTouchdown(f, rw);
  if (!verdict) return;
  state.landing = verdict;
  audio.thump(verdict === 'hard' || verdict === 'crash');
  if (verdict === 'greased') state.score += 1200;
  else if (verdict === 'firm') state.score += 700;
  else if (verdict === 'hard') { state.score += 250; state.effects.kick(12); }
  const lines = {
    greased: 'Wheels kissed the strip. The tower applauds, quietly.',
    firm: 'A firm arrival, honestly flown. Hull intact.',
    hard: 'Hard arrival — the gear took the argument for you.',
    crash: 'The strip won that one. Walk away, refly, grease it.',
  };
  finishSortie(lines[verdict]);
}

function finishSortie(line) {
  state.debriefLine = line;
  state.medal = medalFor(state.score, state.ringsHit,
    state.course.rings.length, state.landing === 'greased');
  state.rankLabel = state.medal;
  state.totalScore += state.score;
  if (state.totalScore > 6000) state.upgrades.engine = 1;
  if (state.totalScore > 14000) state.upgrades.wing = 1;
  state.mode = 'debrief';
  status.textContent = `Sortie complete. ${line} Score ${state.score}.`;
}

function render() {
  const w = canvas.width, h = canvas.height;
  const f = state.flight;
  const cam = makeCamera(f, w, h);
  ctx.save();
  if (state.effects.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.effects.shake,
      (Math.random() - 0.5) * state.effects.shake);
  }
  drawSky(ctx, cam, state.sortie.biome, clock);
  ctx.save();
  ctx.translate(w / 2, h * 0.46); ctx.rotate(cam.roll); ctx.translate(-w / 2, -h * 0.46);
  drawWorld(ctx, cam, state.course, state.sortie.biome, clock);
  ctx.restore();
  if (state.cockpit) drawCockpit(ctx, f, w, h, clock);
  else drawAircraft(ctx, f, w, h, clock);
  state.effects.draw(ctx, f, w, h, clock);
  if (state.mode === 'menu') drawMenu(ctx, state, w, h);
  else if (state.mode === 'debrief') { drawHud(ctx, state, w, h); drawDebrief(ctx, state, w, h); }
  else drawHud(ctx, state, w, h);
  ctx.restore();
}
