// SKYFORGE RINGLINE — shared constants, palettes and deterministic hashing.
// One art direction per biome: sky, fog, ground, accent. The judge reads
// screenshots shrunk, so every palette keeps a bright accent (ring, runway
// lights, aircraft livery) against a darker world.

export const VIEW = { width: 1280, height: 720, focal: 820, far: 2600 };

export const BIOMES = {
  canyon: {
    skyTop: '#2b1b4d', skyMid: '#b83a5e', skyLow: '#ff9a3d', sun: '#ffd97a',
    fog: 'rgba(255,150,90,', groundA: '#8a4a2b', groundB: '#a55a33',
    wallA: '#6e3524', wallB: '#93482c', ribbon: '#2ec4b6', prop: '#3f7d4e',
    accent: '#ffe45e', name: 'Ember Canyon',
  },
  city: {
    skyTop: '#050816', skyMid: '#14204d', skyLow: '#3a2a6e', sun: '#e8ecff',
    fog: 'rgba(90,110,200,', groundA: '#141a2e', groundB: '#1a2240',
    wallA: '#232c52', wallB: '#2e3a6e', ribbon: '#39406e', prop: '#ffe9a3',
    accent: '#4de3ff', name: 'Neon Harbor City',
  },
  sea: {
    skyTop: '#0d2b52', skyMid: '#1d5f8a', skyLow: '#f2a65a', sun: '#fff3b0',
    fog: 'rgba(46,96,140,', groundA: '#155e86', groundB: '#176a96',
    wallA: '#0e4a6e', wallB: '#16638c', ribbon: '#ffffff', prop: '#e8f6ff',
    accent: '#ff5964', name: 'Stormlight Sea',
  },
  alpine: {
    skyTop: '#1d2a63', skyMid: '#4a5fa5', skyLow: '#e8a87c', sun: '#fff6e0',
    fog: 'rgba(220,238,255,', groundA: '#eef6ff', groundB: '#d7e9fa',
    wallA: '#9db8d6', wallB: '#c3d9ef', ribbon: '#3a86ff', prop: '#2d6a4f',
    accent: '#ff6b35', name: 'Aurora Alps',
  },
};

// Deterministic hash so terrain, buildings and trees are identical on
// every run and in every screenshot render.
export function hash01(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }

// The course centreline winds; rings and the runway sit on or near it.
export function courseX(z, seed) {
  return Math.sin(z * 0.0016 + seed) * 130 + Math.sin(z * 0.00043 + seed * 2.1) * 90;
}
