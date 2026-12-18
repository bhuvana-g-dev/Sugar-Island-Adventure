function mkPlatformSequence(steps) {
  const platforms = [];
  const stars = [];
  const checkpoints = [];
  for (const st of steps) {
    platforms.push(st.plat);
    if (st.star) stars.push(st.star);
    if (st.plat.cp) checkpoints.push({ x: st.plat.x, y: st.plat.top, z: st.plat.z });
  }
  return { platforms, stars, checkpoints };
}

export const HANDBUILT_LEVELS = {
  1: {
    id: 1,
    world: 1,
    name: 'Meadow Welcome',
    handbuilt: true,
    parTime: 35,
    abilities: { doubleJump: false, wallSlide: false },
    mechanics: ['walk', 'jump', 'bounce', 'mover'],
    tutorial: 'Collect stars and reach the golden gate!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 1.2, z: -98, zMax: -97.2, halfWidth: 2.2 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 8, depth: 4 },
      { type: 'island', x: 0, z: -11.5, top: 0, r: 2, depth: 2.2 },
      { type: 'island', x: 1.5, z: -16.7, top: 0, r: 2, depth: 2.2 },
      { type: 'island', x: -1.5, z: -21.9, top: 0, r: 2, depth: 2.2 },
      { type: 'island', x: 1, z: -27.1, top: 0, r: 2, depth: 2.2 },
      { type: 'island', x: 0, z: -32.3, top: 0, r: 2, depth: 2.2 },
      { type: 'bounce', x: 0, z: -38.5, top: 0.6, r: 2.2, bounce: true },
      { type: 'bounce', x: 2, z: -44.5, top: 1.4, r: 2.2, bounce: true },
      { type: 'bounce', x: -1, z: -50.5, top: 2.2, r: 2.2, bounce: true },
      { type: 'bounce', x: 1, z: -56.5, top: 1.2, r: 2.2, bounce: true },
      { type: 'plank', x: 0, z: -62, top: 1.2, hw: 3, hd: 2.5, cp: true },
      { type: 'plank', x: 0, z: -67.25, top: 1.2, hw: 1.5, hd: 2.75 },
      { type: 'mover', x: 0, z: -73.5, top: 1.2, hw: 1.75, hd: 2, axis: 'x', bx: 0, amp: 3, w: 1, speed: 1 },
      { type: 'plank', x: 0, z: -82, top: 1.2, hw: 1.5, hd: 4.5 },
      { type: 'island', x: 0, z: -95, top: 1.2, r: 7, depth: 4 }
    ],
    hazards: [],
    zones: [],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 1.2, z: -62 }],
    stars: [
      { x: 1.5, y: 2, z: -16.7 },
      { x: 1, y: 2, z: -27.1 },
      { x: 2, y: 3.4, z: -44.5 },
      { x: -1, y: 4.2, z: -50.5 },
      { x: 1, y: 3.2, z: -56.5 },
      { x: 0, y: 3.2, z: -67.25 },
      { x: 0, y: 3.2, z: -82 },
      { x: 0, y: 3.4, z: -92 }
    ]
  },

  10: (() => {
    const seq = mkPlatformSequence([
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 6.5, depth: 4 } },
      { plat: { type: 'island', x: 0, z: -8.5, top: 0.4, r: 2.4, depth: 2.2 }, star: { x: 0, y: 1.9, z: -8.5 } },
      { plat: { type: 'island', x: 2.2, z: -14.2, top: 0.8, r: 2.3, depth: 2.2 }, star: { x: 2.2, y: 2.3, z: -14.2 } },
      { plat: { type: 'island', x: 0, z: -20.2, top: 1.2, r: 2.5, depth: 2.2, cp: true }, star: { x: 0, y: 2.7, z: -20.2 } },
      { plat: { type: 'plank', x: -1.8, z: -26.4, top: 1.4, hw: 2.2, hd: 2.4 }, star: { x: -1.8, y: 2.9, z: -26.4 } },
      { plat: { type: 'island', x: 0.5, z: -32.8, top: 1.6, r: 2.3, depth: 2.2 }, star: { x: 0.5, y: 3.1, z: -32.8 } },
      { plat: { type: 'plank', x: 0, z: -39.2, top: 1.8, hw: 2.4, hd: 2.5, cp: true }, star: { x: 0, y: 3.3, z: -39.2 } },
      { plat: { type: 'island', x: 0, z: -49.5, top: 1.8, r: 6, depth: 4 }, star: { x: 0, y: 3.4, z: -46.5 } }
    ]);
    return {
      id: 10,
      world: 1,
      name: 'Sugar Meadow Gauntlet',
      handbuilt: true,
      parTime: 28,
      abilities: { doubleJump: false, wallSlide: false },
      mechanics: ['walk', 'jump'],
      tutorial: 'World 1 Finale: Big meadow hops to the golden gate!',
      spawn: { x: 0, y: 0, z: 2 },
      goal: { x: 0, y: 1.8, z: -52.5, r: 2.5 },
      ...seq,
      hazards: [],
      zones: [],
      keys: [],
      gates: []
    };
  })(),

  20: {
    id: 20,
    world: 2,
    name: 'Candy Beach Gauntlet',
    handbuilt: true,
    parTime: 36,
    abilities: { doubleJump: false, wallSlide: false },
    mechanics: ['mover', 'bounce'],
    tutorial: 'World 2 Finale: Ride the beach logs and bounce high!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 3.0, z: -69, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 6, depth: 4 },
      { type: 'mover', x: 0, z: -9.5, top: 0, hw: 2, hd: 2, axis: 'x', bx: 0, amp: 2.5, speed: 1.0 },
      { type: 'bounce', x: 0, z: -16.5, top: 0.4, r: 2.3, bounce: true },
      { type: 'island', x: 0, z: -24.5, top: 2.0, r: 3.2, depth: 3, cp: true },
      { type: 'mover', x: 0, z: -32.5, top: 2.0, hw: 2, hd: 2.2, axis: 'x', bx: 0, amp: 3.0, speed: 1.15 },
      { type: 'bounce', x: 0, z: -41, top: 2.2, r: 2.2, bounce: true },
      { type: 'plank', x: 0, z: -49, top: 3.0, hw: 2.2, hd: 3.2, cp: true },
      { type: 'mover', x: 0, z: -57, top: 3.0, hw: 1.9, hd: 2, axis: 'x', bx: 0, amp: 2.8, speed: 1.25 },
      { type: 'island', x: 0, z: -66.5, top: 3.0, r: 6, depth: 4 }
    ],
    hazards: [],
    zones: [],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 2.0, z: -24.5 }, { x: 0, y: 3.0, z: -49 }],
    stars: [
      { x: 0, y: 1.8, z: -9.5 },
      { x: 0, y: 2.4, z: -16.5 },
      { x: 0, y: 3.5, z: -24.5 },
      { x: 0, y: 3.7, z: -32.5 },
      { x: 0, y: 4.5, z: -49 },
      { x: 0, y: 4.6, z: -63.5 }
    ]
  },

  30: {
    id: 30,
    world: 3,
    name: 'Jelly Lagoon Gauntlet',
    handbuilt: true,
    parTime: 40,
    abilities: { doubleJump: false, wallSlide: false },
    mechanics: ['crumble', 'bar', 'bounce'],
    tutorial: 'World 3 Finale: Keep moving on crumbling jelly pads!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 1.6, z: -66, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 },
      { type: 'crumble', x: 0, z: -8.5, top: 0.3, r: 2.0, delay: 1.1, respawn: 2.8 },
      { type: 'crumble', x: 1.8, z: -14.8, top: 0.6, r: 2.0, delay: 1.1, respawn: 2.8 },
      { type: 'island', x: 0, z: -22.5, top: 0.8, r: 3.6, depth: 3, cp: true },
      { type: 'plank', x: 0, z: -31.5, top: 1.0, hw: 2.4, hd: 4.0 },
      { type: 'crumble', x: 0, z: -40.5, top: 1.2, r: 2.0, delay: 1.0, respawn: 2.8 },
      { type: 'bounce', x: 0, z: -47.5, top: 1.2, r: 2.2, bounce: true },
      { type: 'plank', x: 0, z: -54.5, top: 1.6, hw: 2.2, hd: 2.8, cp: true },
      { type: 'island', x: 0, z: -63.5, top: 1.6, r: 5.5, depth: 4 }
    ],
    hazards: [
      { type: 'bar', x: 0, y: 1.4, z: -31.5, len: 4.4, speed: 1.4, phase: 0 }
    ],
    zones: [],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 0.8, z: -22.5 }, { x: 0, y: 1.6, z: -54.5 }],
    stars: [
      { x: 0, y: 1.8, z: -8.5 },
      { x: 1.8, y: 2.1, z: -14.8 },
      { x: 0, y: 2.3, z: -22.5 },
      { x: 0, y: 2.7, z: -31.5 },
      { x: 0, y: 3.1, z: -47.5 },
      { x: 0, y: 3.2, z: -60.5 }
    ]
  },

  40: {
    id: 40,
    world: 4,
    name: 'Cloud Kingdom Gauntlet',
    handbuilt: true,
    parTime: 44,
    abilities: { doubleJump: true, wallSlide: false },
    mechanics: ['wind', 'timed', 'doubleJump'],
    tutorial: 'World 4 Finale: Double Jump unlocked! Ride winds & cloud tiles!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 2.4, z: -60, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 },
      { type: 'timed', x: 0, z: -9, top: 0.4, hw: 2.0, hd: 2.0, on: 2.2, off: 1.2, phase: 0 },
      { type: 'timed', x: 0, z: -15.5, top: 0.8, hw: 2.0, hd: 2.0, on: 2.2, off: 1.2, phase: 0.6 },
      { type: 'island', x: 0, z: -23, top: 1.2, r: 3.5, depth: 3, cp: true },
      { type: 'plank', x: 0, z: -32, top: 1.4, hw: 2.8, hd: 4.5 },
      { type: 'timed', x: 0, z: -41, top: 1.8, hw: 2.0, hd: 2.0, on: 2.0, off: 1.2, phase: 0.3 },
      { type: 'mover', x: 0, z: -48, top: 2.0, hw: 2.0, hd: 2.0, axis: 'x', bx: 0, amp: 2.6, speed: 1.2 },
      { type: 'island', x: 0, z: -57, top: 2.4, r: 5.5, depth: 4 }
    ],
    hazards: [],
    zones: [
      { type: 'wind', x: 0, y: 1.2, z: -32, hw: 3.2, hd: 4.5, h: 4, fx: 2.4, fy: 0, fz: 0 }
    ],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 1.2, z: -23 }],
    stars: [
      { x: 0, y: 2.0, z: -9 },
      { x: 0, y: 2.4, z: -15.5 },
      { x: 0, y: 2.8, z: -23 },
      { x: 0, y: 3.0, z: -32 },
      { x: 0, y: 3.4, z: -41 },
      { x: 0, y: 3.9, z: -54.5 }
    ]
  },

  50: {
    id: 50,
    world: 5,
    name: 'Crystal Caves Gauntlet',
    handbuilt: true,
    parTime: 46,
    abilities: { doubleJump: true, wallSlide: false },
    mechanics: ['doubleJump', 'keys', 'mover'],
    tutorial: 'World 5 Finale: Grab the crystal key to open the gate!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 2.2, z: -66, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 },
      { type: 'island', x: 0, z: -9.5, top: 0.6, r: 2.2, depth: 2.4 },
      { type: 'island', x: 3.5, z: -16.5, top: 1.2, r: 2.2, depth: 2.4 },
      { type: 'island', x: 0, z: -24, top: 1.4, r: 3.5, depth: 3, cp: true },
      { type: 'mover', x: 0, z: -33, top: 1.6, hw: 1.9, hd: 2.0, axis: 'x', bx: 0, amp: 2.8, speed: 1.3 },
      { type: 'plank', x: 0, z: -43, top: 1.8, hw: 2.6, hd: 4.5, cp: true },
      { type: 'crumble', x: 0, z: -52.5, top: 2.0, r: 2.0, delay: 0.95, respawn: 2.8 },
      { type: 'island', x: 0, z: -63.5, top: 2.2, r: 5.5, depth: 4 }
    ],
    hazards: [],
    zones: [],
    keys: [{ x: 3.5, y: 2.7, z: -16.5, gateId: 'g50' }],
    gates: [{ id: 'g50', x: 0, y: 1.8, z: -45, hw: 2.5, hd: 0.4, h: 3.2 }],
    checkpoints: [{ x: 0, y: 1.4, z: -24 }, { x: 0, y: 1.8, z: -43 }],
    stars: [
      { x: 0, y: 2.1, z: -9.5 },
      { x: 3.5, y: 2.7, z: -16.5 },
      { x: 0, y: 2.9, z: -24 },
      { x: 0, y: 3.2, z: -33 },
      { x: 0, y: 3.4, z: -43 },
      { x: 0, y: 3.8, z: -60.5 }
    ]
  },

  60: {
    id: 60,
    world: 6,
    name: 'Lava Cake Boss Gauntlet',
    handbuilt: true,
    parTime: 48,
    abilities: { doubleJump: true, wallSlide: false },
    mechanics: ['cannon', 'conveyor', 'bar'],
    tutorial: 'World 6 Boss: Dodge frosting cannons across cocoa conveyors!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 2.0, z: -70, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 },
      { type: 'conveyor', x: 0, z: -10.5, top: 0.4, hw: 2.2, hd: 4.5, dirX: 0, dirZ: 1, force: 2.4 },
      { type: 'island', x: 0, z: -21, top: 0.8, r: 3.5, depth: 3, cp: true },
      { type: 'plank', x: 0, z: -30.5, top: 1.2, hw: 2.6, hd: 4.2 },
      { type: 'conveyor', x: 0, z: -41, top: 1.5, hw: 2.2, hd: 4.0, dirX: 0, dirZ: -1, force: 2.6 },
      { type: 'island', x: 0, z: -50.5, top: 1.8, r: 3.2, depth: 3, cp: true },
      { type: 'mover', x: 0, z: -58.5, top: 2.0, hw: 1.9, hd: 2.0, axis: 'x', bx: 0, amp: 2.8, speed: 1.35 },
      { type: 'island', x: 0, z: -67.5, top: 2.0, r: 5.5, depth: 4 }
    ],
    hazards: [
      { type: 'cannon', x: -6.5, y: 1.9, z: -29, dirX: 1, dirZ: 0, rate: 2.2, speed: 6.5 },
      { type: 'bar', x: 0, y: 2.2, z: -50.5, len: 4.6, speed: 1.5, phase: 0.5 }
    ],
    zones: [],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 0.8, z: -21 }, { x: 0, y: 1.8, z: -50.5 }],
    stars: [
      { x: 0, y: 1.9, z: -10.5 },
      { x: 0, y: 2.3, z: -21 },
      { x: 0, y: 2.7, z: -30.5 },
      { x: 0, y: 3.0, z: -41 },
      { x: 0, y: 3.5, z: -58.5 },
      { x: 0, y: 3.6, z: -64.5 }
    ]
  },

  70: {
    id: 70,
    world: 7,
    name: 'Glacier Boss Gauntlet',
    handbuilt: true,
    parTime: 48,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['ice', 'wallSlide', 'timed'],
    tutorial: 'World 7 Boss: Carve across icy bridges and wall-slide cones!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 2.6, z: -72, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 },
      { type: 'ice', x: 0, z: -11, top: 0.2, hw: 2.3, hd: 4.8 },
      { type: 'island', x: 0, z: -22, top: 0.8, r: 3.4, depth: 3, cp: true },
      { type: 'wall', x: -2.4, z: -30, top: 4.5, hw: 0.45, hd: 4.2, h: 4.8 },
      { type: 'plank', x: 0, z: -30, top: 1.2, hw: 2.2, hd: 4.5 },
      { type: 'ice', x: 0, z: -41, top: 1.6, hw: 2.2, hd: 4.2 },
      { type: 'timed', x: 0, z: -51, top: 2.0, hw: 2.0, hd: 2.0, on: 1.8, off: 1.1, phase: 0 },
      { type: 'island', x: 0, z: -58.5, top: 2.4, r: 3.2, depth: 3, cp: true },
      { type: 'island', x: 0, z: -69, top: 2.6, r: 5.5, depth: 4 }
    ],
    hazards: [],
    zones: [],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 0.8, z: -22 }, { x: 0, y: 2.4, z: -58.5 }],
    stars: [
      { x: 0, y: 1.8, z: -11 },
      { x: 0, y: 2.4, z: -22 },
      { x: 0, y: 2.8, z: -30 },
      { x: 0, y: 3.2, z: -41 },
      { x: 0, y: 3.6, z: -51 },
      { x: 0, y: 4.2, z: -66 }
    ]
  },

  80: {
    id: 80,
    world: 8,
    name: 'Neon Night Boss Gauntlet',
    handbuilt: true,
    parTime: 50,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['conveyor', 'bar', 'timed', 'mover'],
    tutorial: 'World 8 Boss: Keep the synth beat across neon obstacles!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 2.6, z: -74, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.2, depth: 4 },
      { type: 'conveyor', x: 0, z: -10.5, top: 0.4, hw: 2.1, hd: 4.2, dirX: 0, dirZ: 1, force: 2.8 },
      { type: 'timed', x: 0, z: -20, top: 0.8, hw: 1.9, hd: 1.9, on: 1.6, off: 1.1, phase: 0 },
      { type: 'island', x: 0, z: -28, top: 1.2, r: 3.2, depth: 3, cp: true },
      { type: 'mover', x: 0, z: -36.5, top: 1.6, hw: 1.8, hd: 1.9, axis: 'x', bx: 0, amp: 3.0, speed: 1.45 },
      { type: 'plank', x: 0, z: -46, top: 1.8, hw: 2.4, hd: 4.2 },
      { type: 'crumble', x: 0, z: -55.5, top: 2.2, r: 1.9, delay: 0.85, respawn: 2.6 },
      { type: 'island', x: 0, z: -62.5, top: 2.4, r: 3.2, depth: 3, cp: true },
      { type: 'island', x: 0, z: -71.5, top: 2.6, r: 5.2, depth: 4 }
    ],
    hazards: [
      { type: 'bar', x: 0, y: 2.2, z: -46, len: 4.5, speed: 1.7, phase: 0 }
    ],
    zones: [],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 1.2, z: -28 }, { x: 0, y: 2.4, z: -62.5 }],
    stars: [
      { x: 0, y: 2.0, z: -10.5 },
      { x: 0, y: 2.4, z: -20 },
      { x: 0, y: 3.2, z: -36.5 },
      { x: 0, y: 3.4, z: -46 },
      { x: 0, y: 3.8, z: -55.5 },
      { x: 0, y: 4.2, z: -68.5 }
    ]
  },

  90: {
    id: 90,
    world: 9,
    name: 'Storm Skies Boss Gauntlet',
    handbuilt: true,
    parTime: 54,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['wind', 'crumble', 'cannon', 'timed'],
    tutorial: 'World 9 Boss: Fight crosswinds and thunder cannons!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 2.8, z: -72, r: 2.5 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.0, depth: 4 },
      { type: 'crumble', x: 0, z: -9.2, top: 0.4, r: 1.85, delay: 0.85, respawn: 2.6 },
      { type: 'timed', x: 0, z: -16.8, top: 0.8, hw: 1.85, hd: 1.85, on: 1.5, off: 1.1, phase: 0 },
      { type: 'island', x: 0, z: -25, top: 1.2, r: 3.2, depth: 3, cp: true },
      { type: 'plank', x: 0, z: -35, top: 1.6, hw: 2.6, hd: 4.8 },
      { type: 'mover', x: 0, z: -45.5, top: 2.0, hw: 1.75, hd: 1.85, axis: 'x', bx: 0, amp: 3.2, speed: 1.5 },
      { type: 'ice', x: 0, z: -56, top: 2.4, hw: 2.1, hd: 4.0 },
      { type: 'island', x: 0, z: -69, top: 2.8, r: 5.2, depth: 4 }
    ],
    hazards: [
      { type: 'cannon', x: -6.5, y: 2.3, z: -35, dirX: 1, dirZ: 0, rate: 2.0, speed: 7.0 }
    ],
    zones: [
      { type: 'wind', x: 0, y: 1.4, z: -35, hw: 3.0, hd: 4.8, h: 4, fx: 2.8, fy: 0, fz: 0 }
    ],
    keys: [],
    gates: [],
    checkpoints: [{ x: 0, y: 1.2, z: -25 }],
    stars: [
      { x: 0, y: 2.0, z: -9.2 },
      { x: 0, y: 2.4, z: -16.8 },
      { x: 0, y: 3.1, z: -35 },
      { x: 0, y: 3.6, z: -45.5 },
      { x: 0, y: 3.9, z: -56 },
      { x: 0, y: 4.4, z: -66.5 }
    ]
  },

  100: {
    id: 100,
    world: 10,
    name: 'Rainbow Citadel Finale',
    handbuilt: true,
    parTime: 65,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['mover', 'bounce', 'crumble', 'bar', 'wind', 'timed', 'conveyor', 'ice', 'cannon', 'keys', 'doubleJump', 'wallSlide'],
    tutorial: 'FINAL BOSS GAUNTLET: Master every skill to claim the Rainbow Crown!',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: 4.2, z: -96, r: 2.6 },
    platforms: [
      { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 },
      { type: 'crumble', x: 0, z: -9.5, top: 0.4, r: 1.85, delay: 0.8, respawn: 2.6 },
      { type: 'bounce', x: 0, z: -17, top: 0.8, r: 2.1, bounce: true },
      { type: 'island', x: 0, z: -25.5, top: 2.2, r: 3.4, depth: 3, cp: true },
      { type: 'ice', x: 0, z: -35.5, top: 2.4, hw: 2.1, hd: 4.2 },
      { type: 'mover', x: 0, z: -45.5, top: 2.6, hw: 1.8, hd: 1.8, axis: 'x', bx: 0, amp: 3.2, speed: 1.6 },
      { type: 'island', x: 0, z: -54.5, top: 2.8, r: 3.3, depth: 3, cp: true },
      { type: 'conveyor', x: 0, z: -64, top: 3.2, hw: 2.1, hd: 4.2, dirX: 0, dirZ: 1, force: 3.0 },
      { type: 'timed', x: 0, z: -74, top: 3.6, hw: 1.85, hd: 1.85, on: 1.4, off: 1.0, phase: 0 },
      { type: 'plank', x: 0, z: -83, top: 3.8, hw: 2.4, hd: 4.2, cp: true },
      { type: 'island', x: 0, z: -93.5, top: 4.2, r: 6, depth: 4 }
    ],
    hazards: [
      { type: 'bar', x: 0, y: 3.3, z: -54.5, len: 4.6, speed: 1.75, phase: 0 },
      { type: 'cannon', x: -6.5, y: 4.2, z: -83, dirX: 1, dirZ: 0, rate: 1.8, speed: 7.4 }
    ],
    zones: [
      { type: 'wind', x: 0, y: 2.6, z: -35.5, hw: 2.8, hd: 4.2, h: 4, fx: 2.5, fy: 0, fz: 0 }
    ],
    keys: [{ x: 0, y: 4.3, z: -54.5, gateId: 'g100' }],
    gates: [{ id: 'g100', x: 0, y: 3.8, z: -86.2, hw: 2.4, hd: 0.4, h: 3.4 }],
    checkpoints: [{ x: 0, y: 2.2, z: -25.5 }, { x: 0, y: 2.8, z: -54.5 }, { x: 0, y: 3.8, z: -83 }],
    stars: [
      { x: 0, y: 2.0, z: -9.5 },
      { x: 0, y: 2.9, z: -17 },
      { x: 0, y: 3.9, z: -35.5 },
      { x: 0, y: 4.2, z: -45.5 },
      { x: 0, y: 4.8, z: -64 },
      { x: 0, y: 5.2, z: -74 },
      { x: 0, y: 5.4, z: -83 },
      { x: 0, y: 5.8, z: -90.5 }
    ]
  }
};
