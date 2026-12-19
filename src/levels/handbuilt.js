function makeGauntlet({
  id,
  world,
  name,
  parTime,
  abilities,
  mechanics,
  tutorial,
  segments,
  branches = [],
  hazards = [],
  zones = [],
  keys = [],
  gates = []
}) {
  const platforms = [];
  const stars = [];
  const checkpoints = [];

  for (const seg of segments) {
    platforms.push(seg.plat);
    if (seg.star) stars.push(seg.star);
    if (seg.plat.cp) checkpoints.push({ x: seg.plat.x, y: seg.plat.top, z: seg.plat.z });
  }
  for (const br of branches) {
    platforms.push({ ...br.plat, branch: true });
    if (br.star) stars.push(br.star);
  }

  const lastPlat = segments[segments.length - 1].plat;
  const goalDirX = segments[segments.length - 1].goalDirX || 0;
  const goalDirZ = segments[segments.length - 1].goalDirZ ?? -1;

  return {
    id,
    world,
    name,
    handbuilt: true,
    parTime,
    abilities,
    mechanics,
    tutorial,
    spawn: { x: 0, y: 0, z: 2 },
    goal: {
      x: Number((lastPlat.x + goalDirX * 2.5).toFixed(2)),
      y: lastPlat.top,
      z: Number((lastPlat.z + goalDirZ * 2.5).toFixed(2)),
      r: 2.5
    },
    platforms,
    hazards,
    zones,
    keys,
    gates,
    checkpoints,
    stars
  };
}

export const HANDBUILT_LEVELS = {
  // Level 1 preserved identically to original game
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

  10: makeGauntlet({
    id: 10,
    world: 1,
    name: 'Sugar Meadow Gauntlet',
    parTime: 32,
    abilities: { doubleJump: false, wallSlide: false },
    mechanics: ['walk', 'jump'],
    tutorial: 'World 1 Finale: Climb the meadow bend and snag the side-branch star!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 6.5, depth: 4 } },
      { plat: { type: 'island', x: 0, z: -8.5, top: 0.4, r: 2.5, depth: 2.2 }, star: { x: 0, y: 1.9, z: -8.5 } },
      { plat: { type: 'island', x: 0, z: -15, top: 0.8, r: 2.4, depth: 2.2 } },
      // Right turn (+X) climb
      { plat: { type: 'island', x: 6.4, z: -15, top: 1.2, r: 2.4, depth: 2.2 }, star: { x: 6.4, y: 2.7, z: -15 } },
      { plat: { type: 'plank', x: 12.8, z: -15, top: 1.6, hw: 2.4, hd: 2.4, cp: true }, star: { x: 12.8, y: 3.1, z: -15 } },
      // Turn north (-Z)
      { plat: { type: 'island', x: 12.8, z: -21.5, top: 2.0, r: 2.4, depth: 2.2 }, star: { x: 12.8, y: 3.5, z: -21.5 } },
      { plat: { type: 'island', x: 12.8, z: -28, top: 2.4, r: 2.4, depth: 2.2 } },
      // Left turn (-X)
      { plat: { type: 'plank', x: 6.2, z: -28, top: 2.6, hw: 2.4, hd: 2.4, cp: true }, star: { x: 6.2, y: 4.1, z: -28 } },
      { plat: { type: 'island', x: -3.2, z: -28, top: 2.8, r: 5.5, depth: 4 }, star: { x: -3.2, y: 4.3, z: -28 }, goalDirX: -1, goalDirZ: 0 }
    ],
    branches: [
      { plat: { type: 'island', x: -6.2, z: -15, top: 1.1, r: 2.1, depth: 2.2 }, star: { x: -6.2, y: 2.6, z: -15 } }
    ]
  }),

  20: makeGauntlet({
    id: 20,
    world: 2,
    name: 'Candy Beach Gauntlet',
    parTime: 40,
    abilities: { doubleJump: false, wallSlide: false },
    mechanics: ['mover', 'bounce'],
    tutorial: 'World 2 Finale: Bounce up the coastal switchback!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 6, depth: 4 } },
      { plat: { type: 'mover', x: 0, z: -9.5, top: 0, hw: 2, hd: 2, axis: 'x', bx: 0, amp: 2.4, speed: 1.0 }, star: { x: 0, y: 1.8, z: -9.5 } },
      { plat: { type: 'bounce', x: 0, z: -16.5, top: 0.4, r: 2.2, bounce: true }, star: { x: 0, y: 2.4, z: -16.5 } },
      { plat: { type: 'island', x: 0, z: -24.5, top: 2.0, r: 3.2, depth: 3, cp: true } },
      // Turn left (-X)
      { plat: { type: 'mover', x: -7.5, z: -24.5, top: 2.0, hw: 2.0, hd: 2.0, axis: 'z', bx: -7.5, bz: -24.5, amp: 2.4, speed: 1.1 }, star: { x: -7.5, y: 3.6, z: -24.5 } },
      { plat: { type: 'bounce', x: -15, z: -24.5, top: 2.2, r: 2.2, bounce: true } },
      { plat: { type: 'plank', x: -22.5, z: -24.5, top: 3.4, hw: 2.6, hd: 2.4, cp: true }, star: { x: -22.5, y: 4.9, z: -24.5 } },
      // Turn north (-Z)
      { plat: { type: 'mover', x: -22.5, z: -32, top: 3.4, hw: 2.0, hd: 2.0, axis: 'x', bx: -22.5, bz: -32, amp: 2.5, speed: 1.2 }, star: { x: -22.5, y: 5.0, z: -32 } },
      { plat: { type: 'island', x: -22.5, z: -41, top: 3.6, r: 5.5, depth: 4 }, star: { x: -22.5, y: 5.2, z: -41 } }
    ],
    branches: [
      { plat: { type: 'island', x: 7.2, z: -24.5, top: 2.3, r: 2.1, depth: 2.4 }, star: { x: 7.2, y: 3.8, z: -24.5 } }
    ]
  }),

  30: makeGauntlet({
    id: 30,
    world: 3,
    name: 'Jelly Lagoon Gauntlet',
    parTime: 46,
    abilities: { doubleJump: false, wallSlide: false },
    mechanics: ['crumble', 'bar', 'bounce'],
    tutorial: 'World 3 Finale: Time the candy bar gap and dash across crumbling jelly!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 } },
      { plat: { type: 'crumble', x: 0, z: -8.5, top: 0.3, r: 2.0, delay: 1.1, respawn: 2.8 }, star: { x: 0, y: 1.8, z: -8.5 } },
      { plat: { type: 'crumble', x: 0, z: -15, top: 0.6, r: 2.0, delay: 1.1, respawn: 2.8 } },
      { plat: { type: 'island', x: 0, z: -22.5, top: 0.9, r: 3.4, depth: 3, cp: true }, star: { x: 0, y: 2.4, z: -22.5 } },
      // Wide bar plank (hw=3.4 => 6.8m wide, bar len=3.4 => 1.7m safe lane on both sides + >=0.8s timing window!)
      { plat: { type: 'plank', x: 0, z: -31.5, top: 1.1, hw: 3.4, hd: 4.0 }, star: { x: 2.4, y: 2.7, z: -31.5 } },
      // Turn right (+X)
      { plat: { type: 'crumble', x: 7.5, z: -31.5, top: 1.3, r: 2.0, delay: 1.05, respawn: 2.8 } },
      { plat: { type: 'bounce', x: 14.5, z: -31.5, top: 1.3, r: 2.2, bounce: true }, star: { x: 14.5, y: 3.2, z: -31.5 } },
      { plat: { type: 'plank', x: 22.5, z: -31.5, top: 2.6, hw: 2.6, hd: 2.6, cp: true } },
      // Turn north (-Z)
      { plat: { type: 'crumble', x: 22.5, z: -39, top: 2.8, r: 2.0, delay: 1.0, respawn: 2.8 }, star: { x: 22.5, y: 4.3, z: -39 } },
      { plat: { type: 'island', x: 22.5, z: -48, top: 3.0, r: 5.5, depth: 4 }, star: { x: 22.5, y: 4.6, z: -48 } }
    ],
    branches: [
      { plat: { type: 'island', x: -6.8, z: -22.5, top: 1.2, r: 2.1, depth: 2.4 }, star: { x: -6.8, y: 2.7, z: -22.5 } }
    ],
    hazards: [
      { type: 'bar', x: 0, y: 1.6, z: -31.5, len: 3.4, speed: 1.35, phase: 0 }
    ]
  }),

  40: makeGauntlet({
    id: 40,
    world: 4,
    name: 'Cloud Kingdom Gauntlet',
    parTime: 50,
    abilities: { doubleJump: true, wallSlide: false },
    mechanics: ['wind', 'timed', 'doubleJump'],
    tutorial: 'World 4 Finale: Double Jump unlocked! Climb the breezy sky turns!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 } },
      { plat: { type: 'timed', x: 0, z: -9, top: 0.4, hw: 2.0, hd: 2.0, on: 2.2, off: 1.1, phase: 0 }, star: { x: 0, y: 2.0, z: -9 } },
      { plat: { type: 'timed', x: 0, z: -15.5, top: 0.8, hw: 2.0, hd: 2.0, on: 2.2, off: 1.1, phase: 0.4 } },
      { plat: { type: 'island', x: 0, z: -23, top: 1.2, r: 3.4, depth: 3, cp: true }, star: { x: 0, y: 2.7, z: -23 } },
      // Left turn (-X) through wind zone
      { plat: { type: 'plank', x: -9.0, z: -23, top: 1.5, hw: 4.5, hd: 2.8 }, star: { x: -9.0, y: 3.1, z: -23 } },
      { plat: { type: 'timed', x: -17.5, z: -23, top: 1.9, hw: 2.0, hd: 2.0, on: 2.0, off: 1.1, phase: 0.2 }, star: { x: -17.5, y: 3.5, z: -23 } },
      // Turn north (-Z) climb
      { plat: { type: 'mover', x: -17.5, z: -30.5, top: 2.2, hw: 2.0, hd: 2.0, axis: 'x', bx: -17.5, bz: -30.5, amp: 2.4, speed: 1.15 } },
      { plat: { type: 'plank', x: -17.5, z: -38.5, top: 2.6, hw: 2.6, hd: 2.6, cp: true } },
      { plat: { type: 'timed', x: -17.5, z: -46, top: 3.0, hw: 2.0, hd: 2.0, on: 2.0, off: 1.1, phase: 0.5 }, star: { x: -17.5, y: 4.6, z: -46 } },
      { plat: { type: 'island', x: -17.5, z: -55, top: 3.4, r: 5.5, depth: 4 }, star: { x: -17.5, y: 5.0, z: -55 } }
    ],
    branches: [
      { plat: { type: 'island', x: 6.8, z: -23, top: 1.6, r: 2.1, depth: 2.4 }, star: { x: 6.8, y: 3.1, z: -23 } }
    ],
    zones: [
      { type: 'wind', x: -9.0, y: 1.5, z: -23, hw: 4.5, hd: 2.8, h: 4, fx: 0, fy: 0, fz: 2.2 }
    ]
  }),

  // Worlds 5-10 handbuilt gauntlets: 20-26 platforms with turns, climbs, and star/key branches
  50: makeGauntlet({
    id: 50,
    world: 5,
    name: 'Crystal Caves Gauntlet',
    parTime: 65,
    abilities: { doubleJump: true, wallSlide: false },
    mechanics: ['doubleJump', 'keys', 'mover', 'crumble'],
    tutorial: 'World 5 Finale: Grab the crystal key on the cavern branch and climb to the gate!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 } },
      { plat: { type: 'island', x: 0, z: -9, top: 0.5, r: 2.3, depth: 2.4 }, star: { x: 0, y: 2.0, z: -9 } },
      { plat: { type: 'island', x: 0, z: -16, top: 1.0, r: 2.3, depth: 2.4 } },
      { plat: { type: 'island', x: 0, z: -23, top: 1.4, r: 3.3, depth: 3, cp: true }, star: { x: 0, y: 2.9, z: -23 } },
      // Turn right (+X)
      { plat: { type: 'mover', x: 7.5, z: -23, top: 1.6, hw: 2.0, hd: 2.0, axis: 'z', bx: 7.5, bz: -23, amp: 2.4, speed: 1.2 } },
      { plat: { type: 'island', x: 15, z: -23, top: 2.0, r: 2.4, depth: 2.4 }, star: { x: 15, y: 3.5, z: -23 } },
      { plat: { type: 'crumble', x: 22, z: -23, top: 2.4, r: 2.0, delay: 1.0, respawn: 2.6 } },
      { plat: { type: 'island', x: 29, z: -23, top: 2.6, r: 3.2, depth: 3, cp: true } },
      // Turn north (-Z) climb
      { plat: { type: 'island', x: 29, z: -30.5, top: 3.1, r: 2.2, depth: 2.4 }, star: { x: 29, y: 4.6, z: -30.5 } },
      { plat: { type: 'crumble', x: 29, z: -37.5, top: 3.5, r: 2.0, delay: 1.0, respawn: 2.6 } },
      { plat: { type: 'plank', x: 29, z: -45, top: 3.8, hw: 2.8, hd: 3.2 } },
      // Turn left (-X)
      { plat: { type: 'mover', x: 21, z: -45, top: 4.0, hw: 2.0, hd: 2.0, axis: 'z', bx: 21, bz: -45, amp: 2.4, speed: 1.25 }, star: { x: 21, y: 5.5, z: -45 } },
      { plat: { type: 'island', x: 13.5, z: -45, top: 4.2, r: 3.0, depth: 3, cp: true } },
      { plat: { type: 'crumble', x: 6.5, z: -45, top: 4.5, r: 2.0, delay: 0.95, respawn: 2.6 } },
      { plat: { type: 'plank', x: -1.5, z: -45, top: 4.8, hw: 3.6, hd: 2.6 }, star: { x: -1.5, y: 6.3, z: -45 } },
      // Final north climb (-Z)
      { plat: { type: 'island', x: -1.5, z: -52.5, top: 5.1, r: 2.3, depth: 2.4 } },
      { plat: { type: 'island', x: -1.5, z: -59.5, top: 5.4, r: 2.3, depth: 2.4 }, star: { x: -1.5, y: 6.9, z: -59.5 } },
      { plat: { type: 'island', x: -1.5, z: -69, top: 5.6, r: 5.5, depth: 4 }, star: { x: -1.5, y: 7.2, z: -69 } }
    ],
    branches: [
      { plat: { type: 'island', x: -7.0, z: -23, top: 1.6, r: 2.2, depth: 2.4 }, star: { x: -7.0, y: 3.1, z: -23 } },
      { plat: { type: 'island', x: 15, z: -15.8, top: 2.2, r: 2.1, depth: 2.4 }, star: { x: 15, y: 3.7, z: -15.8 } },
      { plat: { type: 'island', x: 36, z: -23, top: 2.8, r: 2.1, depth: 2.4 } }
    ],
    keys: [{ x: 36, y: 4.3, z: -23, gateId: 'g50' }],
    gates: [{ id: 'g50', x: -1.5, y: 4.8, z: -45, hw: 0.4, hd: 2.6, h: 3.4 }]
  }),

  60: makeGauntlet({
    id: 60,
    world: 6,
    name: 'Lava Cake Boss Gauntlet',
    parTime: 72,
    abilities: { doubleJump: true, wallSlide: false },
    mechanics: ['cannon', 'conveyor', 'bar', 'mover'],
    tutorial: 'World 6 Boss: Cross cocoa conveyors and weave past frosting cannons!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 } },
      { plat: { type: 'conveyor', x: 0, z: -10.5, top: 0.4, hw: 2.3, hd: 4.2, dirX: 0, dirZ: 1, force: 2.4 }, star: { x: 0, y: 1.9, z: -10.5 } },
      { plat: { type: 'island', x: 0, z: -20, top: 0.8, r: 2.4, depth: 2.4 } },
      { plat: { type: 'island', x: 0, z: -27, top: 1.2, r: 3.4, depth: 3, cp: true } },
      // Turn right (+X)
      { plat: { type: 'plank', x: 8.5, z: -27, top: 1.5, hw: 4.2, hd: 3.2 }, star: { x: 8.5, y: 3.0, z: -27 } },
      { plat: { type: 'conveyor', x: 18, z: -27, top: 1.8, hw: 3.8, hd: 2.3, dirX: -1, dirZ: 0, force: 2.5 } },
      { plat: { type: 'island', x: 26.5, z: -27, top: 2.2, r: 3.2, depth: 3, cp: true }, star: { x: 26.5, y: 3.7, z: -27 } },
      // Turn north (-Z)
      { plat: { type: 'mover', x: 26.5, z: -35, top: 2.5, hw: 2.0, hd: 2.0, axis: 'x', bx: 26.5, bz: -35, amp: 2.5, speed: 1.25 } },
      { plat: { type: 'plank', x: 26.5, z: -43.5, top: 2.8, hw: 3.4, hd: 3.8 }, star: { x: 28.8, y: 4.3, z: -43.5 } },
      { plat: { type: 'island', x: 26.5, z: -52.5, top: 3.2, r: 2.4, depth: 2.4 } },
      // Turn left (-X)
      { plat: { type: 'conveyor', x: 17.5, z: -52.5, top: 3.5, hw: 3.8, hd: 2.3, dirX: 1, dirZ: 0, force: 2.6 }, star: { x: 17.5, y: 5.0, z: -52.5 } },
      { plat: { type: 'island', x: 9, z: -52.5, top: 3.8, r: 3.2, depth: 3, cp: true } },
      { plat: { type: 'plank', x: 0.5, z: -52.5, top: 4.0, hw: 3.6, hd: 3.0 }, star: { x: 0.5, y: 5.5, z: -52.5 } },
      { plat: { type: 'mover', x: -7.5, z: -52.5, top: 4.2, hw: 2.0, hd: 2.0, axis: 'z', bx: -7.5, bz: -52.5, amp: 2.5, speed: 1.3 } },
      // Final north (-Z)
      { plat: { type: 'island', x: -7.5, z: -60, top: 4.5, r: 2.3, depth: 2.4 } },
      { plat: { type: 'island', x: -7.5, z: -67, top: 4.8, r: 2.3, depth: 2.4 }, star: { x: -7.5, y: 6.3, z: -67 } },
      { plat: { type: 'island', x: -7.5, z: -76.5, top: 5.0, r: 5.5, depth: 4 }, star: { x: -7.5, y: 6.6, z: -76.5 } }
    ],
    branches: [
      { plat: { type: 'island', x: -6.8, z: -27, top: 1.5, r: 2.1, depth: 2.4 }, star: { x: -6.8, y: 3.0, z: -27 } },
      { plat: { type: 'island', x: 33.5, z: -27, top: 2.5, r: 2.1, depth: 2.4 }, star: { x: 33.5, y: 4.0, z: -27 } },
      { plat: { type: 'island', x: 9, z: -45.5, top: 4.1, r: 2.1, depth: 2.4 } }
    ],
    hazards: [
      { type: 'cannon', x: 8.5, y: 2.3, z: -33.5, dirX: 0, dirZ: 1, rate: 2.1, speed: 6.4 },
      { type: 'bar', x: 26.5, y: 3.3, z: -43.5, len: 3.4, speed: 1.45, phase: 0 }
    ]
  }),

  70: makeGauntlet({
    id: 70,
    world: 7,
    name: 'Glacier Boss Gauntlet',
    parTime: 74,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['ice', 'wallSlide', 'timed', 'bounce'],
    tutorial: 'World 7 Boss: Glide across icy bends and wall-slide glacier walls!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 } },
      { plat: { type: 'ice', x: 0, z: -10.5, top: 0.3, hw: 2.3, hd: 4.2 }, star: { x: 0, y: 1.8, z: -10.5 } },
      { plat: { type: 'island', x: 0, z: -20, top: 0.6, r: 2.3, depth: 2.4 } },
      { plat: { type: 'island', x: 0, z: -27, top: 1.0, r: 3.3, depth: 3, cp: true } },
      // Turn left (-X)
      { plat: { type: 'ice', x: -8.5, z: -27, top: 1.2, hw: 4.0, hd: 2.3 }, star: { x: -8.5, y: 2.7, z: -27 } },
      { plat: { type: 'timed', x: -16.5, z: -27, top: 1.5, hw: 2.0, hd: 2.0, on: 1.9, off: 1.1, phase: 0 } },
      { plat: { type: 'island', x: -24, z: -27, top: 1.8, r: 3.2, depth: 3, cp: true }, star: { x: -24, y: 3.3, z: -27 } },
      // Turn north (-Z) wall-slide corridor
      { plat: { type: 'plank', x: -24, z: -36, top: 2.1, hw: 2.4, hd: 4.2 }, star: { x: -24, y: 3.6, z: -36 } },
      { plat: { type: 'bounce', x: -24, z: -45, top: 2.3, r: 2.2, bounce: true } },
      { plat: { type: 'island', x: -24, z: -53.5, top: 3.7, r: 3.2, depth: 3, cp: true }, star: { x: -24, y: 5.2, z: -53.5 } },
      // Turn right (+X)
      { plat: { type: 'timed', x: -16.5, z: -53.5, top: 4.0, hw: 2.0, hd: 2.0, on: 1.85, off: 1.1, phase: 0.4 } },
      { plat: { type: 'ice', x: -8.0, z: -53.5, top: 4.3, hw: 4.0, hd: 2.3 }, star: { x: -8.0, y: 5.8, z: -53.5 } },
      { plat: { type: 'island', x: 0.5, z: -53.5, top: 4.6, r: 2.4, depth: 2.4 } },
      { plat: { type: 'timed', x: 7.5, z: -53.5, top: 4.9, hw: 2.0, hd: 2.0, on: 1.85, off: 1.1, phase: 0.1 } },
      // Final north (-Z)
      { plat: { type: 'plank', x: 7.5, z: -61.5, top: 5.2, hw: 2.5, hd: 3.0 }, star: { x: 7.5, y: 6.7, z: -61.5 } },
      { plat: { type: 'island', x: 7.5, z: -69, top: 5.5, r: 2.3, depth: 2.4 } },
      { plat: { type: 'island', x: 7.5, z: -78.5, top: 5.8, r: 5.5, depth: 4 }, star: { x: 7.5, y: 7.4, z: -78.5 } }
    ],
    branches: [
      { plat: { type: 'wall', x: -27, z: -36, top: 5.6, hw: 0.45, hd: 4.2, h: 4.0 } },
      { plat: { type: 'island', x: 6.8, z: -27, top: 1.3, r: 2.1, depth: 2.4 }, star: { x: 6.8, y: 2.8, z: -27 } },
      { plat: { type: 'island', x: -31, z: -27, top: 2.1, r: 2.1, depth: 2.4 }, star: { x: -31, y: 3.6, z: -27 } }
    ]
  }),

  80: makeGauntlet({
    id: 80,
    world: 8,
    name: 'Neon Night Boss Gauntlet',
    parTime: 78,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['conveyor', 'bar', 'timed', 'mover'],
    tutorial: 'World 8 Boss: Ride neon boardwalks around glowing city turns!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.2, depth: 4 } },
      { plat: { type: 'conveyor', x: 0, z: -10.5, top: 0.4, hw: 2.2, hd: 4.0, dirX: 0, dirZ: 1, force: 2.6 }, star: { x: 0, y: 1.9, z: -10.5 } },
      { plat: { type: 'timed', x: 0, z: -19, top: 0.8, hw: 2.0, hd: 2.0, on: 1.7, off: 1.1, phase: 0 } },
      { plat: { type: 'island', x: 0, z: -26.5, top: 1.2, r: 3.2, depth: 3, cp: true }, star: { x: 0, y: 2.7, z: -26.5 } },
      // Turn right (+X)
      { plat: { type: 'mover', x: 7.5, z: -26.5, top: 1.5, hw: 2.0, hd: 2.0, axis: 'z', bx: 7.5, bz: -26.5, amp: 2.6, speed: 1.35 } },
      { plat: { type: 'plank', x: 16, z: -26.5, top: 1.8, hw: 3.8, hd: 3.3 }, star: { x: 16, y: 3.3, z: -24.2 } },
      { plat: { type: 'crumble', x: 24.5, z: -26.5, top: 2.2, r: 2.0, delay: 0.9, respawn: 2.6 } },
      { plat: { type: 'island', x: 31.5, z: -26.5, top: 2.5, r: 3.2, depth: 3, cp: true } },
      // Turn north (-Z)
      { plat: { type: 'timed', x: 31.5, z: -34, top: 2.8, hw: 2.0, hd: 2.0, on: 1.65, off: 1.1, phase: 0.3 }, star: { x: 31.5, y: 4.3, z: -34 } },
      { plat: { type: 'conveyor', x: 31.5, z: -43, top: 3.1, hw: 2.2, hd: 4.0, dirX: 0, dirZ: -1, force: 2.8 } },
      { plat: { type: 'plank', x: 31.5, z: -52.5, top: 3.5, hw: 3.4, hd: 3.8 }, star: { x: 29.2, y: 5.0, z: -52.5 } },
      // Turn left (-X)
      { plat: { type: 'mover', x: 23, z: -52.5, top: 3.8, hw: 2.0, hd: 2.0, axis: 'z', bx: 23, bz: -52.5, amp: 2.6, speed: 1.4 } },
      { plat: { type: 'island', x: 15.5, z: -52.5, top: 4.1, r: 3.2, depth: 3, cp: true }, star: { x: 15.5, y: 5.6, z: -52.5 } },
      { plat: { type: 'crumble', x: 8.5, z: -52.5, top: 4.4, r: 2.0, delay: 0.9, respawn: 2.6 } },
      { plat: { type: 'timed', x: 1.5, z: -52.5, top: 4.7, hw: 2.0, hd: 2.0, on: 1.65, off: 1.1, phase: 0.5 } },
      { plat: { type: 'island', x: -5.5, z: -52.5, top: 5.0, r: 2.3, depth: 2.4 }, star: { x: -5.5, y: 6.5, z: -52.5 } },
      { plat: { type: 'island', x: -5.5, z: -60, top: 5.3, r: 2.3, depth: 2.4 } },
      { plat: { type: 'island', x: -5.5, z: -69.5, top: 5.6, r: 5.2, depth: 4 }, star: { x: -5.5, y: 7.2, z: -69.5 } }
    ],
    branches: [
      { plat: { type: 'island', x: -6.8, z: -26.5, top: 1.5, r: 2.1, depth: 2.4 }, star: { x: -6.8, y: 3.0, z: -26.5 } },
      { plat: { type: 'island', x: 38.5, z: -26.5, top: 2.8, r: 2.1, depth: 2.4 }, star: { x: 38.5, y: 4.3, z: -26.5 } },
      { plat: { type: 'island', x: 15.5, z: -45.5, top: 4.4, r: 2.1, depth: 2.4 } }
    ],
    hazards: [
      { type: 'bar', x: 16, y: 2.3, z: -26.5, len: 3.4, speed: 1.5, phase: 0 },
      { type: 'bar', x: 31.5, y: 4.0, z: -52.5, len: 3.4, speed: 1.55, phase: 0.8 }
    ]
  }),

  90: makeGauntlet({
    id: 90,
    world: 9,
    name: 'Storm Skies Boss Gauntlet',
    parTime: 82,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['wind', 'crumble', 'cannon', 'timed', 'ice'],
    tutorial: 'World 9 Boss: Conquer storm gusts, cannons, and sky turns!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.2, depth: 4 } },
      { plat: { type: 'crumble', x: 0, z: -9, top: 0.4, r: 1.9, delay: 0.88, respawn: 2.6 }, star: { x: 0, y: 1.9, z: -9 } },
      { plat: { type: 'timed', x: 0, z: -16.5, top: 0.8, hw: 1.9, hd: 1.9, on: 1.55, off: 1.05, phase: 0 } },
      { plat: { type: 'island', x: 0, z: -24.5, top: 1.2, r: 3.2, depth: 3, cp: true }, star: { x: 0, y: 2.7, z: -24.5 } },
      // Turn left (-X)
      { plat: { type: 'plank', x: -9.0, z: -24.5, top: 1.6, hw: 4.5, hd: 3.0 }, star: { x: -9.0, y: 3.1, z: -24.5 } },
      { plat: { type: 'mover', x: -18, z: -24.5, top: 2.0, hw: 1.9, hd: 1.9, axis: 'z', bx: -18, bz: -24.5, amp: 2.6, speed: 1.45 } },
      { plat: { type: 'island', x: -26, z: -24.5, top: 2.4, r: 3.2, depth: 3, cp: true }, star: { x: -26, y: 3.9, z: -24.5 } },
      // Turn north (-Z)
      { plat: { type: 'ice', x: -26, z: -34.5, top: 2.7, hw: 2.2, hd: 4.0 }, star: { x: -26, y: 4.2, z: -34.5 } },
      { plat: { type: 'crumble', x: -26, z: -43.5, top: 3.1, r: 1.9, delay: 0.85, respawn: 2.6 } },
      { plat: { type: 'plank', x: -26, z: -52, top: 3.5, hw: 3.2, hd: 4.2 }, star: { x: -26, y: 5.0, z: -52 } },
      // Turn right (+X)
      { plat: { type: 'timed', x: -17.5, z: -52, top: 3.9, hw: 1.9, hd: 1.9, on: 1.5, off: 1.05, phase: 0.2 } },
      { plat: { type: 'island', x: -10, z: -52, top: 4.2, r: 3.2, depth: 3, cp: true }, star: { x: -10, y: 5.7, z: -52 } },
      { plat: { type: 'mover', x: -2, z: -52, top: 4.5, hw: 1.9, hd: 1.9, axis: 'z', bx: -2, bz: -52, amp: 2.6, speed: 1.5 } },
      { plat: { type: 'crumble', x: 6, z: -52, top: 4.8, r: 1.9, delay: 0.85, respawn: 2.6 } },
      { plat: { type: 'plank', x: 14, z: -52, top: 5.1, hw: 3.4, hd: 3.2 }, star: { x: 14, y: 6.6, z: -52 } },
      // Final north (-Z)
      { plat: { type: 'timed', x: 14, z: -60, top: 5.4, hw: 1.9, hd: 1.9, on: 1.5, off: 1.05, phase: 0.4 } },
      { plat: { type: 'island', x: 14, z: -67.5, top: 5.7, r: 2.2, depth: 2.4 } },
      { plat: { type: 'island', x: 14, z: -77, top: 6.0, r: 5.2, depth: 4 }, star: { x: 14, y: 7.6, z: -77 } }
    ],
    branches: [
      { plat: { type: 'island', x: 6.8, z: -24.5, top: 1.5, r: 2.0, depth: 2.4 }, star: { x: 6.8, y: 3.0, z: -24.5 } },
      { plat: { type: 'island', x: -33, z: -24.5, top: 2.7, r: 2.0, depth: 2.4 }, star: { x: -33, y: 4.2, z: -24.5 } },
      { plat: { type: 'island', x: -10, z: -45, top: 4.5, r: 2.0, depth: 2.4 } }
    ],
    hazards: [
      { type: 'cannon', x: -9.0, y: 2.4, z: -31, dirX: 0, dirZ: 1, rate: 2.0, speed: 6.8 },
      { type: 'cannon', x: -32.5, y: 4.3, z: -52, dirX: 1, dirZ: 0, rate: 1.95, speed: 6.8 }
    ],
    zones: [
      { type: 'wind', x: -9.0, y: 1.6, z: -24.5, hw: 4.5, hd: 3.0, h: 4, fx: 0, fy: 0, fz: 2.4 }
    ]
  }),

  100: makeGauntlet({
    id: 100,
    world: 10,
    name: 'Rainbow Citadel Finale',
    parTime: 96,
    abilities: { doubleJump: true, wallSlide: true },
    mechanics: ['mover', 'bounce', 'crumble', 'bar', 'wind', 'timed', 'conveyor', 'ice', 'cannon', 'keys', 'doubleJump', 'wallSlide'],
    tutorial: 'FINAL BOSS GAUNTLET: Master every skill & grab the Citadel Key!',
    segments: [
      { plat: { type: 'island', x: 0, z: 0, top: 0, r: 5.5, depth: 4 } },
      { plat: { type: 'crumble', x: 0, z: -9, top: 0.4, r: 1.9, delay: 0.85, respawn: 2.6 }, star: { x: 0, y: 1.9, z: -9 } },
      { plat: { type: 'bounce', x: 0, z: -16.5, top: 0.8, r: 2.1, bounce: true }, star: { x: 0, y: 2.8, z: -16.5 } },
      { plat: { type: 'island', x: 0, z: -25, top: 2.2, r: 3.4, depth: 3, cp: true } },
      // Turn right (+X)
      { plat: { type: 'ice', x: 8.5, z: -25, top: 2.5, hw: 4.0, hd: 2.3 }, star: { x: 8.5, y: 4.0, z: -25 } },
      { plat: { type: 'mover', x: 17, z: -25, top: 2.8, hw: 1.9, hd: 1.9, axis: 'z', bx: 17, bz: -25, amp: 2.7, speed: 1.5 } },
      { plat: { type: 'island', x: 25, z: -25, top: 3.1, r: 3.3, depth: 3, cp: true }, star: { x: 25, y: 4.6, z: -25 } },
      // Turn north (-Z)
      { plat: { type: 'plank', x: 25, z: -34.5, top: 3.4, hw: 3.4, hd: 4.2 }, star: { x: 27.3, y: 4.9, z: -34.5 } },
      { plat: { type: 'conveyor', x: 25, z: -44.5, top: 3.7, hw: 2.2, hd: 4.0, dirX: 0, dirZ: 1, force: 2.9 }, star: { x: 25, y: 5.2, z: -44.5 } },
      { plat: { type: 'timed', x: 25, z: -53.5, top: 4.0, hw: 1.9, hd: 1.9, on: 1.45, off: 1.0, phase: 0 } },
      { plat: { type: 'island', x: 25, z: -61.5, top: 4.3, r: 3.2, depth: 3, cp: true } },
      // Turn left (-X)
      { plat: { type: 'crumble', x: 17.5, z: -61.5, top: 4.6, r: 1.9, delay: 0.85, respawn: 2.6 }, star: { x: 17.5, y: 6.1, z: -61.5 } },
      { plat: { type: 'plank', x: 9, z: -61.5, top: 4.9, hw: 4.2, hd: 2.8 } },
      { plat: { type: 'mover', x: 0, z: -61.5, top: 5.2, hw: 1.9, hd: 1.9, axis: 'z', bx: 0, bz: -61.5, amp: 2.6, speed: 1.5 } },
      { plat: { type: 'island', x: -8, z: -61.5, top: 5.5, r: 3.2, depth: 3, cp: true }, star: { x: -8, y: 7.0, z: -61.5 } },
      // Final north (-Z) climb & gate
      { plat: { type: 'timed', x: -8, z: -69.5, top: 5.8, hw: 1.9, hd: 1.9, on: 1.45, off: 1.0, phase: 0.3 } },
      { plat: { type: 'plank', x: -8, z: -78, top: 6.1, hw: 3.0, hd: 4.0 }, star: { x: -8, y: 7.6, z: -78 } },
      { plat: { type: 'island', x: -8, z: -88, top: 6.5, r: 6.0, depth: 4 }, star: { x: -8, y: 8.1, z: -88 } }
    ],
    branches: [
      { plat: { type: 'wall', x: 21.0, z: -34.5, top: 7.0, hw: 0.45, hd: 4.2, h: 4.0 } },
      { plat: { type: 'island', x: -7.0, z: -25, top: 2.5, r: 2.1, depth: 2.4 }, star: { x: -7.0, y: 4.0, z: -25 } },
      { plat: { type: 'island', x: 32, z: -25, top: 3.4, r: 2.1, depth: 2.4 } },
      { plat: { type: 'island', x: 32, z: -61.5, top: 4.6, r: 2.1, depth: 2.4 }, star: { x: 32, y: 6.1, z: -61.5 } }
    ],
    hazards: [
      { type: 'bar', x: 25, y: 3.9, z: -34.5, len: 3.4, speed: 1.55, phase: 0 },
      { type: 'cannon', x: -14.5, y: 6.9, z: -78, dirX: 1, dirZ: 0, rate: 1.85, speed: 7.0 }
    ],
    zones: [
      { type: 'wind', x: 9, y: 4.9, z: -61.5, hw: 4.2, hd: 2.8, h: 4, fx: 0, fy: 0, fz: 2.4 }
    ],
    keys: [{ x: 32, y: 4.9, z: -25, gateId: 'g100' }],
    gates: [{ id: 'g100', x: -8, y: 6.1, z: -79.5, hw: 3.0, hd: 0.4, h: 3.4 }]
  })
};
