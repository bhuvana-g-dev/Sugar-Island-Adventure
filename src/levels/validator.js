import { PHYSICS, createSimState, stepPhysics } from '../engine/physics.js';
import { worldMaxReachFraction } from './generator.js';

function clonePlatforms(plats) {
  return plats.map(p => ({ ...p }));
}

// Headlessly simulate a real jump using stepPhysics to measure max flat reach, height, and double-jump reach
export function measureJumpCapabilities({ bounce = false, doubleJump = false } = {}) {
  const sim = createSimState({
    spawn: { x: 0, y: 0, z: 0 },
    plats: [{ type: 'island', x: 0, z: 0, top: 0, r: 4, bounce }],
    abilities: { doubleJump, wallSlide: false }
  });

  const dt = 1 / 90;
  // Build up to full running speed on the start pad
  for (let i = 0; i < 45; i++) {
    stepPhysics(sim, { ix: 0, iz: 1, yaw: 0, walk: false }, dt);
  }
  const startZ = sim.pl.z;
  sim.pl.x = 0;
  sim.pl.z = 0;
  sim.plats = []; // Remove floor after takeoff so we measure exact arc

  sim.jb = PHYSICS.jumpBuffer;
  let maxY = 0;
  let doubleUsed = false;
  let flatDist = 0;
  const heightSamples = [];

  for (let i = 0; i < 240; i++) {
    if (doubleJump && !doubleUsed && sim.pl.vy < 0 && sim.pl.air > 0.2) {
      sim.jb = PHYSICS.jumpBuffer;
      doubleUsed = true;
    }
    const prevY = sim.pl.y;
    const prevZ = sim.pl.z;
    stepPhysics(sim, { ix: 0, iz: 1, yaw: 0, walk: false }, dt);
    if (sim.pl.y > maxY) maxY = sim.pl.y;
    heightSamples.push({ z: -sim.pl.z, y: sim.pl.y });
    if (prevY >= 0 && sim.pl.y <= 0 && i > 5) {
      flatDist = -sim.pl.z;
      break;
    }
    if (sim.pl.y < -4) {
      flatDist = -prevZ;
      break;
    }
  }

  return {
    startRunupZ: -startZ,
    maxHeight: maxY,
    flatReach: flatDist,
    heightSamples
  };
}

// Simulate an actual jump from platform A toward platform B using stepPhysics
export function simulatePlatformJump(levelData, fromPlat, toPlat, allowDoubleJump) {
  const fromY = fromPlat.top;
  const toY = toPlat.top;

  // Compute closest horizontal edge-to-edge vector between platforms (accounting for mover amplitude)
  const dx = toPlat.x - fromPlat.x;
  const dz = toPlat.z - fromPlat.z;
  const distCenters = Math.hypot(dx, dz) || 1;
  const dirX = dx / distCenters;
  const dirZ = dz / distCenters;

  const fromReach = fromPlat.r
    ? fromPlat.r
    : Math.abs(dirX) * (fromPlat.hw || 2) + Math.abs(dirZ) * (fromPlat.hd || 2);
  const toReach = toPlat.r
    ? toPlat.r
    : Math.abs(dirX) * (toPlat.hw || 2) + Math.abs(dirZ) * (toPlat.hd || 2);

  // Account for moving platform reaching closer at best phase
  const moverBonus = (fromPlat.amp || 0) * 0.55 + (toPlat.amp || 0) * 0.55;
  const edgeGap = Math.max(0, distCenters - fromReach - toReach - moverBonus);

  // Spawn a static test start pad and target pad for pure physics jump check
  const testStart = {
    type: 'island',
    x: 0,
    z: 0,
    top: fromY,
    r: 3.5,
    bounce: !!fromPlat.bounce
  };
  const targetCenterZ = -(3.5 + edgeGap + 2.0);
  const testTarget = {
    type: 'island',
    x: 0,
    z: targetCenterZ,
    top: toY,
    r: 2.0,
    isTarget: true
  };

  for (const walk of [false, true]) {
    const sim = createSimState({
      spawn: { x: 0, y: fromY, z: 2.2 },
      plats: [testStart, testTarget],
      abilities: { doubleJump: allowDoubleJump, wallSlide: false }
    });

    const dt = 1 / 90;
    let jumped = false;
    let doubleUsed = false;

    for (let step = 0; step < 360; step++) {
      if (!jumped && sim.pl.z <= -3.45) {
        sim.jb = PHYSICS.jumpBuffer;
        jumped = true;
      } else if (allowDoubleJump && jumped && !doubleUsed && sim.pl.vy < 0.2 && sim.pl.air > 0.22) {
        sim.jb = PHYSICS.jumpBuffer;
        doubleUsed = true;
      }

      const overTarget = sim.pl.z <= targetCenterZ + 0.5;
      stepPhysics(sim, { ix: 0, iz: overTarget ? 0 : 1, yaw: 0, walk }, dt);

      if (sim.pl.ground && sim.pl.ground.isTarget) {
        return { reachable: true, edgeGap };
      }
      if (sim.rs > 0 || sim.pl.y < toY - 5) {
        break;
      }
    }
  }

  return { reachable: false, edgeGap };
}

function pointOnPlatform(pt, p, margin = 1.2) {
  if (p.r) {
    return (pt.x - p.x) ** 2 + (pt.z - p.z) ** 2 <= (p.r + margin) ** 2;
  }
  const amp = p.amp || 0;
  return (
    Math.abs(pt.x - p.x) <= (p.hw || 2) + amp + margin &&
    Math.abs(pt.z - p.z) <= (p.hd || 2) + margin
  );
}

export function validateLevel(levelData, caps) {
  const errors = [];
  const warnings = [];
  const singleCap = caps.single;
  const doubleCap = caps.double;

  // 1. Abilities gate: L1-39 must be solvable without double jump
  const allowDoubleJump = levelData.id >= 40 && !!(levelData.abilities && levelData.abilities.doubleJump);
  if (levelData.id <= 39 && levelData.abilities && levelData.abilities.doubleJump) {
    errors.push(`Level ${levelData.id} enables doubleJump before Level 40`);
  }

  // 2. Minimum safe window >= 0.8s for timed platforms & cannons
  for (const p of levelData.platforms) {
    if (p.type === 'timed' && (p.on ?? 0) < 0.8) {
      errors.push(`Timed platform at z=${p.z} has safe window ${p.on}s < 0.8s`);
    }
    if (p.type === 'crumble' && (p.delay ?? 0) < 0.75) {
      errors.push(`Crumble platform at z=${p.z} has delay ${p.delay}s < 0.75s`);
    }
  }
  for (const hz of levelData.hazards || []) {
    if (hz.type === 'cannon') {
      const rate = hz.rate ?? 2.2;
      if (rate < 0.8) {
        errors.push(`Cannon at z=${hz.z} has fire interval ${rate}s < 0.8s`);
      }
    }
  }

  // 3. Build static/simulated platform graph & enforce world reach fraction
  const walkPlats = clonePlatforms(levelData.platforms).filter(p => p.type !== 'wall');
  if (!walkPlats.length) {
    errors.push('Level has no walkable platforms');
    return { ok: false, errors, warnings, maxGapRatio: 0 };
  }

  const startIdx = walkPlats.findIndex(p => pointOnPlatform(levelData.spawn, p, 0.5));
  const goalIdx = walkPlats.findIndex(p => pointOnPlatform(levelData.goal, p, 1.5));

  if (startIdx < 0) errors.push('Spawn is not on any platform');
  if (goalIdx < 0) errors.push('Goal is not on any platform');

  const maxAllowedFrac = worldMaxReachFraction(levelData.id);
  const visited = new Set();
  const queue = [];
  let maxGapRatio = 0;

  if (startIdx >= 0) {
    visited.add(startIdx);
    queue.push(startIdx);
  }

  while (queue.length) {
    const idx = queue.shift();
    const fromP = walkPlats[idx];
    const maxFlat = fromP.bounce
      ? caps.bounce.flatReach
      : allowDoubleJump
        ? doubleCap.flatReach
        : singleCap.flatReach;

    for (let j = 0; j < walkPlats.length; j++) {
      if (visited.has(j)) continue;
      const toP = walkPlats[j];
      // Only test plausible forward/nearby neighbors to keep validator fast
      if (Math.hypot(toP.x - fromP.x, toP.z - fromP.z) > 18) continue;

      const simRes = simulatePlatformJump(levelData, fromP, toP, allowDoubleJump);
      if (simRes.reachable) {
        const ratio = simRes.edgeGap / singleCap.flatReach;
        if (ratio > maxGapRatio) maxGapRatio = ratio;
        visited.add(j);
        queue.push(j);
      } else if (simRes.edgeGap > maxFlat) {
        // Not reachable directly; another intermediate platform may connect it
      }
    }
  }

  // Enforce sequential consecutive platform gap ratio <= world limit
  for (let i = 0; i < walkPlats.length - 1; i++) {
    const a = walkPlats[i];
    const b = walkPlats[i + 1];
    const check = simulatePlatformJump(levelData, a, b, levelData.id <= 39 ? false : allowDoubleJump);
    const denom = a.bounce ? caps.bounce.flatReach : singleCap.flatReach;
    const frac = check.edgeGap / denom;
    if (check.edgeGap > 0 && frac > maxAllowedFrac + 0.04) {
      errors.push(
        `Gap ${i}->${i + 1} (${check.edgeGap.toFixed(2)}m) is ${(frac * 100).toFixed(0)}% of max reach, exceeding ${(maxAllowedFrac * 100).toFixed(0)}% limit`
      );
    }
  }

  if (goalIdx >= 0 && !visited.has(goalIdx)) {
    errors.push('Goal platform is not reachable from spawn under headless physics simulation');
  }

  // Verify every star and key sits near a reachable platform
  for (let si = 0; si < levelData.stars.length; si++) {
    const st = levelData.stars[si];
    const hostIdx = walkPlats.findIndex(p => pointOnPlatform(st, p, 1.5));
    if (hostIdx < 0 || !visited.has(hostIdx)) {
      errors.push(`Star ${si + 1} at (${st.x}, ${st.z}) is not on a reachable platform`);
    }
  }

  for (let ki = 0; ki < (levelData.keys || []).length; ki++) {
    const k = levelData.keys[ki];
    const hostIdx = walkPlats.findIndex(p => pointOnPlatform(k, p, 1.5));
    if (hostIdx < 0 || !visited.has(hostIdx)) {
      errors.push(`Key ${ki + 1} at (${k.x}, ${k.z}) is not on a reachable platform`);
    }
  }

  if ((levelData.parTime || 0) < 12 || (levelData.parTime || 0) > 120) {
    warnings.push(`Par time ${levelData.parTime}s outside 12..120s range`);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    maxGapRatio
  };
}

export function validateAllLevels(levels) {
  const caps = {
    single: measureJumpCapabilities({ bounce: false, doubleJump: false }),
    bounce: measureJumpCapabilities({ bounce: true, doubleJump: false }),
    double: measureJumpCapabilities({ bounce: false, doubleJump: true })
  };

  const results = levels.map(lvl => ({
    id: lvl.id,
    world: lvl.world,
    name: lvl.name,
    ...validateLevel(lvl, caps)
  }));

  const failures = results.filter(r => !r.ok);
  return {
    caps,
    total: results.length,
    passed: results.length - failures.length,
    failures,
    results
  };
}
