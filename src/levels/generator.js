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
  26: 'New Mechanic: Rotating Bars! Pass safely during the open window.',
  31: 'New Mechanic: Wind Zones! Steer against the pastel breeze.',
  36: 'New Mechanic: Timed Platforms! Hop across before they fade.',
  41: 'New Ability: Double Jump! Press Jump again in mid-air.',
  46: 'New Mechanic: Crystal Keys & Gates! Grab the key on the side branch.',
  51: 'New Mechanic: Frosting Cannons! Watch the shot rhythm and weave past.',
  56: 'New Mechanic: Conveyor Belts! Sprint against or ride the belt.',
  61: 'New Mechanic: Slippery Ice! Feather your movement so you do not slide off.',
  66: 'New Ability: Wall Slide! Slide along tall candy walls and jump!'
};

export function worldMaxReachFraction(levelId) {
  if (levelId <= 10) return 0.5;
  if (levelId >= 90) return 0.9;
  return 0.5 + ((levelId - 10) / 80) * 0.36;
}

function platRadiusApprox(p) {
  if (p.r) return p.r;
  return Math.hypot(p.hw || 2, p.hd || 2);
}

function overlapsExisting(platforms, cx, cz, rApprox, ignoreIdx = -1) {
  for (let i = 0; i < platforms.length; i++) {
    if (i === ignoreIdx) continue;
    const p = platforms[i];
    if (p.type === 'wall') continue;
    const minD = platRadiusApprox(p) + rApprox + 0.9;
    if (Math.hypot(p.x - cx, p.z - cz) < minD) return true;
  }
  return false;
}

export function generateLevel(levelId, maxFlatReach = 5.13) {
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

  const maxFrac = worldMaxReachFraction(levelId);
  const targetFrac = levelId <= 10
    ? 0.24 + (levelId / 10) * 0.16
    : Math.min(maxFrac - 0.06, 0.35 + ((levelId - 10) / 90) * 0.45);

  const baseGap = Math.max(1.2, Math.min(maxFlatReach * targetFrac, maxFlatReach * maxFrac * 0.9));

  // Target platform counts: World 1 (7-11), W2 (11-14), W3 (14-17), W4 (17-20), W5+ (20-38)
  let mainSteps;
  if (world === 1) mainSteps = 5 + Math.floor(stage / 2);
  else if (world === 2) mainSteps = 9 + Math.floor(stage / 3);
  else if (world === 3) mainSteps = 12 + Math.floor(stage / 3);
  else if (world === 4) mainSteps = 15 + Math.floor(stage / 3);
  else mainSteps = Math.min(32, 18 + (world - 5) * 2 + Math.floor(stage / 2));

  const platforms = [];
  const hazards = [];
  const zones = [];
  const keys = [];
  const gates = [];
  const checkpoints = [];
  const stars = [];

  const startR = levelId <= 10 ? 6.5 : 5.2;
  platforms.push({ type: 'island', x: 0, z: 0, top: 0, r: startR, depth: 4 });

  // Course cursor & heading (always advances into northern half-plane: -Z, -X, +X)
  let dirX = 0;
  let dirZ = -1;
  let curX = 0;
  let curZ = 0;
  let curY = 0;
  let prevPlat = platforms[0];
  let prevHalfAlong = startR;

  const focus = intro;
  const gateId = `g_${levelId}`;
  const wantsKeyGate = available.includes('keys') && (focus === 'keys' || (!focus && world >= 5 && stage % 3 === 0));
  let keyPlaced = false;
  let gatePlaced = false;
  let branchBudget = world >= 5 ? 3 : world >= 2 ? 2 : 1;

  // Choose turn points so courses weave left and right instead of straight -Z
  const turnInterval = world <= 2 ? 3 : 4;

  for (let i = 0; i < mainSteps; i++) {
    const isCp = i === Math.floor(mainSteps * 0.45) || (mainSteps >= 20 && i === Math.floor(mainSteps * 0.78));

    // Rotate 90 deg left or right at turn intervals (keeping heading in {-Z, -X, +X})
    if (i > 0 && !isCp && i % turnInterval === 0) {
      if (dirZ === -1) {
        dirX = rng() > 0.5 ? 1 : -1;
        dirZ = 0;
      } else {
        dirX = 0;
        dirZ = -1;
      }
      prevHalfAlong = prevPlat.r ? prevPlat.r : (dirX !== 0 ? (prevPlat.hw || 2) : (prevPlat.hd || 2));
    }

    const gap = Math.max(1.15, Math.min(baseGap * (0.86 + rng() * 0.22), maxFlatReach * maxFrac * 0.9));

    let pType = 'island';
    if (isCp) {
      pType = 'plank';
    } else if (focus) {
      if (focus === 'doubleJump' || focus === 'keys') pType = i % 2 === 0 ? 'island' : 'plank';
      else if (focus === 'bar' || focus === 'cannon' || focus === 'wind') pType = 'plank';
      else if (focus === 'wallSlide') pType = i % 4 === 2 ? 'plank' : 'island';
      else if (i >= 1 && i <= mainSteps - 1) pType = focus;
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

    // Vertical climbs: bounce pads climb higher, otherwise steady stairs / climbs
    let stepUp = 0;
    if (prevPlat.bounce) {
      stepUp = 1.45;
    } else if (i % 5 === 1 || i % 5 === 2) {
      stepUp = levelId <= 10 ? 0.35 : 0.65;
    } else if (i % 7 === 6 && curY > 1.5) {
      stepUp = -0.45;
    }
    const nextY = Number(Math.max(0, curY + stepUp).toFixed(2));

    let plat;
    let halfAlong = 2.2;
    const perpX = -dirZ;
    const perpZ = dirX;

    if (pType === 'island') {
      const r = levelId <= 10 ? 2.5 : Math.max(1.9, 2.35 - world * 0.04);
      halfAlong = r;
      const dist = prevHalfAlong + gap + halfAlong;
      plat = {
        type: 'island',
        x: Number((curX + dirX * dist).toFixed(2)),
        z: Number((curZ + dirZ * dist).toFixed(2)),
        top: nextY,
        r: Number(r.toFixed(2)),
        depth: 2.4
      };
    } else if (pType === 'bounce') {
      const r = 2.15;
      halfAlong = r;
      const dist = prevHalfAlong + gap + halfAlong;
      plat = {
        type: 'bounce',
        x: Number((curX + dirX * dist).toFixed(2)),
        z: Number((curZ + dirZ * dist).toFixed(2)),
        top: nextY,
        r,
        bounce: true
      };
    } else if (pType === 'mover') {
      const alongX = dirX !== 0;
      const hw = alongX ? 2.0 : 1.9;
      const hd = alongX ? 1.9 : 2.0;
      halfAlong = alongX ? hw : hd;
      const dist = prevHalfAlong + gap + halfAlong;
      const cx = Number((curX + dirX * dist).toFixed(2));
      const cz = Number((curZ + dirZ * dist).toFixed(2));
      const amp = Math.min(2.8, 1.8 + world * 0.12);
      const speed = Math.min(1.5, 0.9 + world * 0.06);
      plat = {
        type: 'mover',
        x: cx,
        z: cz,
        top: nextY,
        hw,
        hd,
        axis: alongX ? 'z' : 'x',
        bx: cx,
        bz: cz,
        amp: Number(amp.toFixed(2)),
        speed: Number(speed.toFixed(2))
      };
    } else if (pType === 'crumble') {
      const r = 2.0;
      halfAlong = r;
      const dist = prevHalfAlong + gap + halfAlong;
      const delay = Math.max(0.85, 1.15 - world * 0.025);
      plat = {
        type: 'crumble',
        x: Number((curX + dirX * dist).toFixed(2)),
        z: Number((curZ + dirZ * dist).toFixed(2)),
        top: nextY,
        r,
        delay: Number(delay.toFixed(2)),
        respawn: 2.6
      };
    } else if (pType === 'timed') {
      const hw = 2.0;
      const hd = 2.0;
      halfAlong = 2.0;
      const dist = prevHalfAlong + gap + halfAlong;
      const on = Math.max(1.35, 2.35 - world * 0.09);
      plat = {
        type: 'timed',
        x: Number((curX + dirX * dist).toFixed(2)),
        z: Number((curZ + dirZ * dist).toFixed(2)),
        top: nextY,
        hw,
        hd,
        on: Number(on.toFixed(2)),
        off: 1.05,
        phase: Number(((i * 0.4) % 1.4).toFixed(2))
      };
    } else if (pType === 'ice') {
      const alongX = dirX !== 0;
      const hw = alongX ? 3.5 : 2.2;
      const hd = alongX ? 2.2 : 3.5;
      halfAlong = alongX ? hw : hd;
      const dist = prevHalfAlong + gap + halfAlong;
      plat = {
        type: 'ice',
        x: Number((curX + dirX * dist).toFixed(2)),
        z: Number((curZ + dirZ * dist).toFixed(2)),
        top: nextY,
        hw,
        hd
      };
    } else if (pType === 'conveyor') {
      const alongX = dirX !== 0;
      const hw = alongX ? 3.5 : 2.2;
      const hd = alongX ? 2.2 : 3.5;
      halfAlong = alongX ? hw : hd;
      const dist = prevHalfAlong + gap + halfAlong;
      const pushSign = i % 2 ? -1 : 1;
      plat = {
        type: 'conveyor',
        x: Number((curX + dirX * dist).toFixed(2)),
        z: Number((curZ + dirZ * dist).toFixed(2)),
        top: nextY,
        hw,
        hd,
        dirX: dirX * pushSign,
        dirZ: dirZ * pushSign,
        force: Number((2.2 + world * 0.07).toFixed(2))
      };
    } else {
      const alongX = dirX !== 0;
      const isHazardHost = focus === 'bar' || focus === 'cannon' || focus === 'wind' || (!isCp && world >= 3 && i % 4 === 2);
      const wideW = isHazardHost ? 3.3 : 2.4;
      const longD = isHazardHost ? 3.8 : 2.8;
      const hw = alongX ? longD : wideW;
      const hd = alongX ? wideW : longD;
      halfAlong = alongX ? hw : hd;
      const dist = prevHalfAlong + gap + halfAlong;
      plat = {
        type: 'plank',
        x: Number((curX + dirX * dist).toFixed(2)),
        z: Number((curZ + dirZ * dist).toFixed(2)),
        top: nextY,
        hw,
        hd,
        cp: isCp
      };
    }

    platforms.push(plat);
    if (plat.cp) checkpoints.push({ x: plat.x, y: plat.top, z: plat.z });

    // Place hazards / wind cleanly on wide planks
    if (plat.type === 'plank' && !plat.cp) {
      if ((focus === 'bar' || (available.includes('bar') && !focus && i % 6 === 2 && world >= 3)) && hazards.length < 3) {
        // Keep bar length strictly narrower than platform width so safe side + timing window >= 0.8s exist
        hazards.push({
          type: 'bar',
          x: plat.x,
          y: plat.top + 0.5,
          z: plat.z,
          len: 3.4,
          speed: Math.min(1.55, 1.1 + world * 0.045),
          phase: Number((i * 0.6).toFixed(2))
        });
      } else if ((focus === 'cannon' || (available.includes('cannon') && !focus && i % 6 === 4 && world >= 6)) && hazards.length < 3) {
        hazards.push({
          type: 'cannon',
          x: Number((plat.x - perpX * 6.4).toFixed(2)),
          y: plat.top + 0.9,
          z: Number((plat.z - perpZ * 6.4).toFixed(2)),
          dirX: perpX,
          dirZ: perpZ,
          rate: Math.max(1.85, 2.5 - world * 0.05),
          speed: Math.min(7.2, 5.6 + world * 0.14)
        });
      } else if ((focus === 'wind' || (available.includes('wind') && !focus && i % 7 === 3 && world >= 4)) && zones.length < 2) {
        zones.push({
          type: 'wind',
          x: plat.x,
          y: plat.top,
          z: plat.z,
          hw: plat.hw,
          hd: plat.hd,
          h: 4,
          fx: Number((perpX * Math.min(2.6, 1.7 + world * 0.08)).toFixed(2)),
          fy: 0,
          fz: Number((perpZ * Math.min(2.6, 1.7 + world * 0.08)).toFixed(2))
        });
      }
    }

    // Wall-slide climb wall along side of plank
    if ((focus === 'wallSlide' || (available.includes('wallSlide') && i === mainSteps - 2)) && plat.type === 'plank') {
      platforms.push({
        type: 'wall',
        x: Number((plat.x + perpX * ((dirX !== 0 ? plat.hd : plat.hw) + 0.55)).toFixed(2)),
        z: Number((plat.z + perpZ * ((dirX !== 0 ? plat.hd : plat.hw) + 0.55)).toFixed(2)),
        top: plat.top + 3.6,
        hw: dirX !== 0 ? (plat.hw || 2.4) : 0.45,
        hd: dirX !== 0 ? 0.45 : (plat.hd || 2.4),
        h: 4.0
      });
    }

    // Gate on late main plank if level uses keys/gates
    if (wantsKeyGate && keyPlaced && !gatePlaced && i >= mainSteps - 2 && plat.type === 'plank' && !plat.cp) {
      gates.push({
        id: gateId,
        x: plat.x,
        y: plat.top,
        z: plat.z,
        hw: dirX !== 0 ? 0.4 : (plat.hw || 2.4),
        hd: dirX !== 0 ? (plat.hd || 2.4) : 0.4,
        h: 3.2
      });
      gatePlaced = true;
    }

    // Optional branching platform(s) off stable junction islands/planks for bonus stars (or key)
    if (
      branchBudget > 0 &&
      !plat.cp &&
      (plat.type === 'island' || plat.type === 'plank') &&
      i >= 1 &&
      i <= mainSteps - 3 &&
      i % 4 === 1
    ) {
      const side = (i % 2 === 0 ? 1 : -1);
      const bxDir = perpX * side;
      const bzDir = perpZ * side;
      const bHalfFrom = dirX !== 0 ? (plat.hd || plat.r || 2) : (plat.hw || plat.r || 2);
      const bR = 2.0;
      const bGap = Math.min(2.4, baseGap * 0.88);
      const bDist = bHalfFrom + bGap + bR;
      const bx = Number((plat.x + bxDir * bDist).toFixed(2));
      const bz = Number((plat.z + bzDir * bDist).toFixed(2));

      if (!overlapsExisting(platforms, bx, bz, bR + 1.0)) {
        const bTop = Number((plat.top + 0.4).toFixed(2));
        const bPlat = { type: 'island', x: bx, z: bz, top: bTop, r: bR, depth: 2.2, branch: true };
        platforms.push(bPlat);
        stars.push({ x: bx, y: Number((bTop + 1.55).toFixed(2)), z: bz });

        if (wantsKeyGate && !keyPlaced) {
          keys.push({ x: bx, y: Number((bTop + 1.5).toFixed(2)), z: bz, gateId });
          keyPlaced = true;
        } else if (world >= 5 && !overlapsExisting(platforms, bx + bxDir * (bR * 2 + bGap), bz + bzDir * (bR * 2 + bGap), 2.8)) {
          // 2nd optional hop on higher worlds for extra platform depth & bonus star
          const b2x = Number((bx + bxDir * (bR + bGap + 1.85)).toFixed(2));
          const b2z = Number((bz + bzDir * (bR + bGap + 1.85)).toFixed(2));
          const b2Top = Number((bTop + 0.45).toFixed(2));
          platforms.push({ type: 'island', x: b2x, z: b2z, top: b2Top, r: 1.85, depth: 2.2, branch: true });
          stars.push({ x: b2x, y: Number((b2Top + 1.55).toFixed(2)), z: b2z });
        }
        branchBudget--;
      }
    }

    // Main-path stars spaced out nicely (cap ~8-12 per level)
    if (i % Math.max(1, Math.floor(mainSteps / 7)) === 0 && stars.length < 10) {
      stars.push({ x: plat.x, y: Number((plat.top + 1.55).toFixed(2)), z: plat.z });
    }

    curX = plat.x;
    curZ = plat.z;
    curY = plat.top;
    prevPlat = plat;
    prevHalfAlong = halfAlong;
  }

  // Ensure key & gate both exist if wantsKeyGate was active
  if (wantsKeyGate && !keyPlaced) {
    const pKey = platforms[Math.min(2, platforms.length - 1)];
    keys.push({ x: pKey.x, y: Number((pKey.top + 1.5).toFixed(2)), z: pKey.z, gateId });
    keyPlaced = true;
  }
  if (wantsKeyGate && keyPlaced && !gatePlaced) {
    const pGate = platforms[platforms.length - 1];
    gates.push({
      id: gateId,
      x: pGate.x,
      y: pGate.top,
      z: pGate.z,
      hw: dirX !== 0 ? 0.4 : (pGate.hw || pGate.r || 2.2),
      hd: dirX !== 0 ? (pGate.hd || pGate.r || 2.2) : 0.4,
      h: 3.2
    });
  }

  // Finish island along current heading
  const finishR = levelId <= 10 ? 6.0 : 5.2;
  const finalGap = Math.max(1.2, Math.min(baseGap * 0.9, maxFlatReach * maxFrac * 0.9));
  const finishDist = prevHalfAlong + finalGap + finishR;
  const finishX = Number((curX + dirX * finishDist).toFixed(2));
  const finishZ = Number((curZ + dirZ * finishDist).toFixed(2));
  platforms.push({ type: 'island', x: finishX, z: finishZ, top: curY, r: finishR, depth: 4 });

  const goalX = Number((finishX + dirX * 2.4).toFixed(2));
  const goalZ = Number((finishZ + dirZ * 2.4).toFixed(2));
  stars.push({ x: finishX, y: Number((curY + 1.6).toFixed(2)), z: finishZ });

  // Approximate path length for parTime
  const totalPathLen = platforms.length * 6.5;
  const parTime = Math.round(Math.max(20, totalPathLen / 3.4 + (hazards.length + gates.length) * 3));

  return {
    id: levelId,
    world,
    name: `${theme.name} ${stage}`,
    handbuilt: false,
    parTime,
    abilities,
    mechanics: focus ? [focus] : available.slice(0, Math.min(5, available.length)),
    tutorial: TUTORIAL_TEXT[levelId] || '',
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: goalX, y: curY, z: goalZ, r: 2.5 },
    platforms,
    hazards,
    zones,
    keys,
    gates,
    checkpoints,
    stars
  };
}
