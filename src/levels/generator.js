import { getTheme } from '../world/themes.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Single-mechanic schedule: at most ONE new mechanic introduced per milestone level
const INTRO_LEVELS = {
  11: 'mover',
  16: 'bounce',
  21: 'crumble',
  26: 'bar',
  31: 'wind',
  36: 'timed',
  41: 'doubleJump',
  46: 'keys',
  51: 'cannon',
  56: 'conveyor',
  61: 'ice',
  66: 'wallSlide'
};

function getAvailableMechanics(levelId) {
  const mechs = ['walk', 'jump'];
  if (levelId >= 11) mechs.push('mover');
  if (levelId >= 16) mechs.push('bounce');
  if (levelId >= 21) mechs.push('crumble');
  if (levelId >= 26) mechs.push('bar');
  if (levelId >= 31) mechs.push('wind');
  if (levelId >= 36) mechs.push('timed');
  if (levelId >= 40) mechs.push('doubleJump');
  if (levelId >= 46) mechs.push('keys');
  if (levelId >= 51) mechs.push('cannon');
  if (levelId >= 56) mechs.push('conveyor');
  if (levelId >= 61) mechs.push('ice');
  if (levelId >= 66) mechs.push('wallSlide');
  return mechs;
}

const TUTORIAL_TEXT = {
  2: 'Tutorial: Use WASD / Arrows or the left stick to run!',
  3: 'Tutorial: Press Space or tap ▲ to jump over gentle gaps!',
  4: 'Tutorial: Hold Shift or tilt stick lightly to walk slowly!',
  5: 'Tutorial: Drag the screen or press Q / E to rotate the camera!',
  6: 'Tutorial: Pass checkpoint flags so you respawn nearby!',
  11: 'New Mechanic: Moving Platforms! Time your hop onto the log.',
  16: 'New Mechanic: Bouncy Mushrooms! Jump on them for extra height.',
  21: 'New Mechanic: Crumbling Pads! Keep moving once they shake.',
  26: 'New Mechanic: Rotating Bars! Jump cleanly over the spinning beam.',
  31: 'New Mechanic: Wind Zones! Steer against the pastel breeze.',
  36: 'New Mechanic: Timed Platforms! Hop across before they fade.',
  41: 'New Ability: Double Jump! Press Jump again in mid-air.',
  46: 'New Mechanic: Crystal Keys & Gates! Grab the key to unlock the barrier.',
  51: 'New Mechanic: Frosting Cannons! Watch the shot rhythm and weave past.',
  56: 'New Mechanic: Conveyor Belts! Sprint against or ride the belt.',
  61: 'New Mechanic: Slippery Ice! Feather your movement so you do not slide off.',
  66: 'New Ability: Wall Slide! Slide along tall candy walls and jump!'
};

export function worldMaxReachFraction(levelId) {
  if (levelId <= 10) return 0.5;
  if (levelId >= 90) return 0.9;
  return 0.5 + ((levelId - 10) / 80) * 0.36; // Smoothly scales from 0.50 to 0.86
}

export function generateLevel(levelId, maxFlatReach = 5.1) {
  const rng = mulberry32(levelId * 2654435761 + 17);
  const world = Math.ceil(levelId / 10);
  const stage = ((levelId - 1) % 10) + 1;
  const theme = getTheme(world);
  const intro = INTRO_LEVELS[levelId] || null;
  const available = getAvailableMechanics(levelId);

  const abilities = {
    doubleJump: levelId >= 40,
    wallSlide: levelId >= 66
  };

  // Difficulty fraction strictly bounded under world limit
  const maxFrac = worldMaxReachFraction(levelId);
  const targetFrac = levelId <= 10
    ? 0.24 + (levelId / 10) * 0.16 // 24%..40% <= 50%
    : Math.min(maxFrac - 0.05, 0.35 + ((levelId - 10) / 90) * 0.48);

  const baseGap = Math.max(1.2, Math.min(maxFlatReach * targetFrac, maxFlatReach * maxFrac * 0.92));
  const stepCount = levelId <= 10 ? 5 + Math.floor(stage / 2) : 7 + Math.floor(world * 0.35);

  const platforms = [];
  const hazards = [];
  const zones = [];
  const keys = [];
  const gates = [];
  const checkpoints = [];
  const stars = [];

  // Start island
  const startR = levelId <= 10 ? 6.5 : 5.2;
  platforms.push({ type: 'island', x: 0, z: 0, top: 0, r: startR, depth: 4 });

  let curZ = -startR;
  let curX = 0;
  let curY = 0;
  let prevHalfZ = startR;

  // Decide focus mechanic if this level just introduced one
  const focus = intro;
  let keyPlaced = false;
  let gatePlaced = false;
  const gateId = `g_${levelId}`;

  for (let i = 0; i < stepCount; i++) {
    const isCp = levelId <= 10 ? i === Math.floor(stepCount / 2) : i === Math.floor(stepCount / 2);
    const gap = Math.max(1.15, Math.min(baseGap * (0.85 + rng() * 0.25), maxFlatReach * maxFrac * 0.92));

    let pType = 'island';
    if (isCp) {
      pType = 'plank';
    } else if (focus) {
      if (focus === 'doubleJump') pType = i % 2 === 0 ? 'island' : 'plank';
      else if (focus === 'keys') pType = i % 2 === 0 ? 'island' : 'plank';
      else if (focus === 'bar' || focus === 'cannon' || focus === 'wind') pType = 'plank';
      else if (focus === 'wallSlide') pType = i === Math.floor(stepCount * 0.6) ? 'plank' : 'island';
      else if (i >= 1 && i <= stepCount - 1) pType = focus;
    } else if (levelId > 10) {
      const pool = ['island', 'plank'];
      if (available.includes('mover')) pool.push('mover');
      if (available.includes('bounce')) pool.push('bounce');
      if (available.includes('crumble')) pool.push('crumble');
      if (available.includes('timed')) pool.push('timed');
      if (available.includes('conveyor')) pool.push('conveyor');
      if (available.includes('ice')) pool.push('ice');
      pType = pool[Math.floor(rng() * pool.length)];
    }

    // Gentle side offset so course meanders playfully while staying clearly jumpable
    const maxLat = levelId <= 10 ? 1.4 : 2.1;
    const nextX = isCp ? 0 : Math.max(-3.6, Math.min(3.6, curX + (rng() * 2 - 1) * maxLat));
    const stepUp = levelId <= 10 ? 0.25 : 0.45;
    const nextY = Number((curY + (rng() > 0.35 ? stepUp : 0)).toFixed(2));

    let plat;
    let halfZ = 2.0;

    if (pType === 'island') {
      const r = levelId <= 10 ? 2.5 : Math.max(1.85, 2.35 - world * 0.045);
      halfZ = r;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      plat = { type: 'island', x: Number(nextX.toFixed(2)), z: centerZ, top: nextY, r: Number(r.toFixed(2)), depth: 2.4 };
    } else if (pType === 'bounce') {
      const r = 2.15;
      halfZ = r;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      plat = { type: 'bounce', x: Number(nextX.toFixed(2)), z: centerZ, top: nextY, r, bounce: true };
    } else if (pType === 'mover') {
      const hw = 1.9;
      const hd = 2.0;
      halfZ = hd;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      const amp = Math.min(3.0, 1.8 + world * 0.14);
      const speed = Math.min(1.55, 0.9 + world * 0.06);
      plat = { type: 'mover', x: 0, z: centerZ, top: nextY, hw, hd, axis: 'x', bx: 0, amp: Number(amp.toFixed(2)), speed: Number(speed.toFixed(2)) };
    } else if (pType === 'crumble') {
      const r = 2.0;
      halfZ = r;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      const delay = Math.max(0.8, 1.15 - world * 0.03);
      plat = { type: 'crumble', x: Number(nextX.toFixed(2)), z: centerZ, top: nextY, r, delay: Number(delay.toFixed(2)), respawn: 2.6 };
    } else if (pType === 'timed') {
      const hw = 2.0;
      const hd = 2.0;
      halfZ = hd;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      const on = Math.max(1.3, 2.3 - world * 0.09); // Always >= 0.8s safe window
      plat = { type: 'timed', x: Number(nextX.toFixed(2)), z: centerZ, top: nextY, hw, hd, on: Number(on.toFixed(2)), off: 1.1, phase: Number(((i * 0.4) % 1.5).toFixed(2)) };
    } else if (pType === 'ice') {
      const hw = 2.2;
      const hd = 3.6;
      halfZ = hd;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      plat = { type: 'ice', x: Number(nextX.toFixed(2)), z: centerZ, top: nextY, hw, hd };
    } else if (pType === 'conveyor') {
      const hw = 2.1;
      const hd = 3.6;
      halfZ = hd;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      plat = { type: 'conveyor', x: Number(nextX.toFixed(2)), z: centerZ, top: nextY, hw, hd, dirX: 0, dirZ: i % 2 ? 1 : -1, force: 2.3 + world * 0.08 };
    } else {
      const hw = isCp ? 2.6 : 2.2;
      const hd = (focus === 'bar' || focus === 'cannon' || focus === 'wind') ? 3.8 : 2.6;
      halfZ = hd;
      const centerZ = Number((curZ - gap - halfZ).toFixed(2));
      plat = { type: 'plank', x: isCp ? 0 : Number(nextX.toFixed(2)), z: centerZ, top: nextY, hw, hd, cp: isCp };
    }

    platforms.push(plat);
    if (plat.cp) checkpoints.push({ x: plat.x, y: plat.top, z: plat.z });

    // Place hazards / zones cleanly on wide plank platforms
    if (plat.type === 'plank' && !plat.cp) {
      if ((focus === 'bar' || (available.includes('bar') && !focus && i === 2 && world >= 3)) && hazards.length < 2) {
        hazards.push({
          type: 'bar',
          x: plat.x,
          y: plat.top + 0.5,
          z: plat.z,
          len: 3.8,
          speed: Math.min(1.8, 1.15 + world * 0.06),
          phase: Number((i * 0.7).toFixed(2))
        });
      } else if ((focus === 'cannon' || (available.includes('cannon') && !focus && i === stepCount - 2 && world >= 6)) && hazards.length < 2) {
        hazards.push({
          type: 'cannon',
          x: plat.x - 6.2,
          y: plat.top + 0.9,
          z: plat.z,
          dirX: 1,
          dirZ: 0,
          rate: Math.max(1.8, 2.5 - world * 0.06), // >= 0.8s safe window
          speed: Math.min(7.5, 5.8 + world * 0.16)
        });
      } else if ((focus === 'wind' || (available.includes('wind') && !focus && i === 3 && world >= 4)) && zones.length < 1) {
        zones.push({
          type: 'wind',
          x: plat.x,
          y: plat.top,
          z: plat.z,
          hw: 2.8,
          hd: plat.hd,
          h: 4,
          fx: (i % 2 ? 1 : -1) * Math.min(2.8, 1.8 + world * 0.1),
          fy: 0,
          fz: 0
        });
      }
    }

    // Wall-slide decorative/assist wall beside a plank
    if ((focus === 'wallSlide' || (available.includes('wallSlide') && i === stepCount - 1)) && plat.type === 'plank') {
      platforms.push({
        type: 'wall',
        x: plat.x - (plat.hw || 2.2) - 0.55,
        z: plat.z,
        top: plat.top + 3.6,
        hw: 0.45,
        hd: plat.hd || 2.6,
        h: 4.0
      });
    }

    // Keys & gates (put key earlier on the path, gate on a late wide plank)
    if (available.includes('keys') && (focus === 'keys' || (!focus && world >= 5 && stage % 3 === 0))) {
      if (!keyPlaced && i === 1) {
        keys.push({ x: plat.x, y: plat.top + 1.5, z: plat.z, gateId });
        keyPlaced = true;
      } else if (keyPlaced && !gatePlaced && i === stepCount - 1 && plat.type !== 'mover') {
        gates.push({ id: gateId, x: plat.x, y: plat.top, z: plat.z - 0.8, hw: plat.hw || 2.2, hd: 0.4, h: 3.2 });
        gatePlaced = true;
      }
    }

    // Star above platform
    stars.push({ x: plat.x, y: Number((plat.top + 1.55).toFixed(2)), z: plat.z });

    curX = plat.x;
    curY = plat.top;
    curZ = plat.z - halfZ;
    prevHalfZ = halfZ;
  }

  // Finish island
  const finishR = levelId <= 10 ? 6.0 : 5.2;
  const finalGap = Math.max(1.2, Math.min(baseGap * 0.9, maxFlatReach * maxFrac * 0.9));
  const finishZ = Number((curZ - finalGap - finishR).toFixed(2));
  platforms.push({ type: 'island', x: 0, z: finishZ, top: curY, r: finishR, depth: 4 });
  stars.push({ x: 0, y: Number((curY + 1.6).toFixed(2)), z: Number((finishZ + 2.5).toFixed(2)) });

  const goalZ = Number((finishZ - 2.6).toFixed(2));
  const totalDist = Math.abs(goalZ - 2);
  const parTime = Math.round(Math.max(18, totalDist / 3.4 + (hazards.length + gates.length) * 3));

  return {
    id: levelId,
    world,
    name: `${theme.name} ${stage}`,
    handbuilt: false,
    parTime,
    abilities,
    mechanics: focus ? [focus] : available.slice(0, Math.min(4, available.length)),
    tutorial: TUTORIAL_TEXT[levelId] || '',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, y: curY, z: goalZ, r: 2.5 },
    platforms,
    hazards,
    zones,
    keys,
    gates,
    checkpoints,
    stars
  };
}
