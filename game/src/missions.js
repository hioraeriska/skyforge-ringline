// Twelve sorties, four biomes, escalating wind, tighter rings, less fuel.
// Every sortie ends the same honest way: a runway landing you must grease,
// because a flight game that never lands is only half a flight game.
import { courseX, hash01 } from './config.js';

export const SORTIES = [
  { title: 'First Light Slalom', biome: 'canyon', rings: 6, wind: 2, fuel: 100, goal: 'Thread 6 rings over the river, then land on Canyon Strip.' },
  { title: 'Neon Approach', biome: 'city', rings: 6, wind: 3, fuel: 95, goal: 'Follow the lit rings between towers. ILS landing at Harbor Field.' },
  { title: 'Carrier Wake', biome: 'sea', rings: 7, wind: 5, fuel: 92, goal: 'Low rings over the fleet. Trap the deck wire on the carrier.' },
  { title: 'Thermal Staircase', biome: 'alpine', rings: 7, wind: 4, fuel: 90, goal: 'Climb ring to ring on mountain lift. Snow-strip landing.' },
  { title: 'Canyon Knife-Edge', biome: 'canyon', rings: 8, wind: 6, fuel: 86, goal: 'Bank hard: rings hug the walls. Near misses pay double.' },
  { title: 'Rush Hour Rooftops', biome: 'city', rings: 8, wind: 6, fuel: 84, goal: 'Rooftop rings at dusk traffic height. Mind the cranes.' },
  { title: 'Storm Front', biome: 'sea', rings: 8, wind: 10, fuel: 82, goal: 'Crosswind rings in rain light. The deck is pitching.' },
  { title: 'Aurora Run', biome: 'alpine', rings: 9, wind: 7, fuel: 80, goal: 'Night rings under the aurora. Land by strip lights alone.' },
  { title: 'The Forge Gate', biome: 'canyon', rings: 9, wind: 8, fuel: 76, goal: 'The great forge ring, then a short-field landing uphill.' },
  { title: 'Blackout City', biome: 'city', rings: 9, wind: 8, fuel: 74, goal: 'Only ring light and runway light. No moon tonight.' },
  { title: 'Typhoon Trap', biome: 'sea', rings: 10, wind: 13, fuel: 72, goal: 'Ten rings, one deck, a typhoon doing its worst.' },
  { title: 'Skyforge Crown', biome: 'alpine', rings: 10, wind: 9, fuel: 70, goal: 'The crown course: every trick you have learned, once.' },
];

// Build the ring chain + runway for a sortie. Ring altitude and offset
// alternate so the pilot must climb, dive and bank — never just hold level.
export function buildCourse(sortieIndex) {
  const s = SORTIES[sortieIndex];
  const seed = sortieIndex * 1.37 + 0.6;
  const rings = [];
  for (let i = 0; i < s.rings; i++) {
    const z = 420 + i * 520;
    const swing = (i % 2 === 0 ? 1 : -1) * (55 + hash01(seed * 10 + i) * 70);
    rings.push({
      z, x: courseX(z, seed) + swing,
      y: 95 + Math.sin(i * 1.35 + seed) * 55 + hash01(seed + i * 3) * 30,
      r: Math.max(15, 24 - sortieIndex * 0.7),
      taken: false, missed: false,
    });
  }
  const runwayZ = 420 + s.rings * 520 + 700;
  return {
    seed, rings,
    runway: { z: runwayZ, x: courseX(runwayZ, seed), length: 620, width: 46 },
    finishZ: runwayZ + 620,
  };
}

export function medalFor(score, ringsHit, ringsTotal, greased) {
  if (ringsHit === ringsTotal && greased) return 'SKYFORGE ACE';
  if (ringsHit >= ringsTotal - 1) return 'RINGLINE PILOT';
  if (ringsHit >= Math.ceil(ringsTotal / 2)) return 'COURSE RUNNER';
  return 'FIRST FLIGHT';
}
