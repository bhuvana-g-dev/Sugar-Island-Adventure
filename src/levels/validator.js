import { PHYSICS, createSimState, stepPhysics } from '../engine/physics.js';
import { worldMaxReachFraction } from './generator.js';

const DT = 1 / 90;

function clonePlatforms(plats) {
  return plats.map(p => ({ ...p }));
}

function pointOnPlatform(pt, p, margin = 1.2) {
  if (p.r) {
    return (pt.x - p.x) ** 2 + (pt.z - p.z) ** 2 <= (p.r + margin) ** 2;
  }
  const amp = p.amp || 0;
  return (
    Math.abs(pt.x - p.x) <= (p.hw || 2) + amp + margin &&
    Math.abs(pt.z - p.z) <= (p.hd || 2) + amp + margin
  );
}

export function detectExpectedMechanics(levelData) {
  const set = new Set(['walk', 'jump']);
  for (const p of levelData.platforms) {
    if (p.bounce || p.type === 'bounce') set.add('bounce');
    if (p.type === 'mover' || p.amp) set.add('mover');
    if (p.type === 'crumble') set.add('crumble');
    if (p.type === 'timed') set.add('timed');
    if (p.type === 'conveyor') set.add('conveyor');
    if (p.type === 'ice') set.add('ice');
    if (p.type === 'wall') set.add('wallSlide');
  }
  for (const hz of levelData.hazards || []) {
    if (hz.type === 'bar') set.add('bar');
    if (hz.type === 'cannon') set.add('cannon');
  }
  for (const z of levelData.zones || []) {
    if (z.type === 'wind') set.add('wind');
  }
  if ((levelData.keys || []).length > 0 || (levelData.gates || []).length > 0) {
    set.add('keys');
    set.add('gates');
  }
  if (levelData.abilities && levelData.abilities.doubleJump) {
    set.add('doubleJump');
  }
  return Array.from(set);
}

export function measureJumpCapabilities({ bounce = false, doubleJump = false } = {}) {
  const sim = createSimState({
    spawn: { x: 0, y: 0, z: 0 },
    plats: [{ type: 'island', x: 0, z: 0, top: 0, r: 4, bounce }],
    goal: null,
    abilities: { doubleJump, wallSlide: false }
  });

  for (let i = 0; i < 45; i++) {
    stepPhysics(sim, { ix: 0, iz: 1, yaw: 0, walk: false }, DT);
  }
  sim.pl.x = 0;
  sim.pl.z = 0;
  sim.plats = [];

  sim.jb = PHYSICS.jumpBuffer;
  let maxY = 0;
  let doubleUsed = false;
  let flatDist = 0;

  for (let i = 0; i < 240; i++) {
    if (doubleJump && !doubleUsed && sim.pl.vy < 0 && sim.pl.air > 0.2) {
      sim.jb = PHYSICS.jumpBuffer;
      doubleUsed = true;
    }
    const prevY = sim.pl.y;
    const prevZ = sim.pl.z;
    stepPhysics(sim, { ix: 0, iz: 1, yaw: 0, walk: false }, DT);
    if (sim.pl.y > maxY) maxY = sim.pl.y;
    if (prevY >= 0 && sim.pl.y <= 0 && i > 5) {
      flatDist = -sim.pl.z;
      break;
    }
    if (sim.pl.y < -4) {
      flatDist = -prevZ;
      break;
    }
  }

  return { maxHeight: maxY, flatReach: flatDist };
}

export function simulatePlatformJump(fromPlat, toPlat, allowDoubleJump) {
  const fromY = fromPlat.top;
  const toY = toPlat.top;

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

  const moverBonus = (fromPlat.amp || 0) * 0.5 + (toPlat.amp || 0) * 0.5;
  const edgeGap = Math.max(0, distCenters - fromReach - toReach - moverBonus);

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
      goal: null,
      abilities: { doubleJump: allowDoubleJump, wallSlide: false }
    });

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
      stepPhysics(sim, { ix: 0, iz: overTarget ? 0 : 1, yaw: 0, walk }, DT);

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

function verifyBounce(levelData, errors) {
  const bounces = levelData.platforms.filter(p => p.bounce || p.type === 'bounce');
  if (!bounces.length) return false;

  for (const b of bounces) {
    const sim = createSimState({
      spawn: { x: b.x, y: b.top, z: b.z },
      plats: [{ ...b }],
      goal: null
    });
    stepPhysics(sim, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
    sim.jb = PHYSICS.jumpBuffer;
    let peak = b.top;
    for (let i = 0; i < 120; i++) {
      stepPhysics(sim, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
      if (sim.pl.y > peak) peak = sim.pl.y;
    }
    if (peak - b.top < 2.5) {
      errors.push(`Bounce pad at (${b.x}, ${b.z}) boosted only ${(peak - b.top).toFixed(2)}m (< 2.5m)`);
      return false;
    }
  }
  return true;
}

// Timing-aware bot checks for each mechanic using real stepPhysics
function verifyMovers(levelData, errors) {
  const movers = levelData.platforms.filter(p => p.type === 'mover' || p.amp);
  if (!movers.length) return false;

  for (const m of movers) {
    const sim = createSimState({
      spawn: { x: m.x, y: m.top + 0.05, z: m.z },
      plats: [{ ...m }],
      goal: null
    });
    let rodeOk = false;
    for (let i = 0; i < 240; i++) {
      stepPhysics(sim, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
      if (sim.rs > 0 || sim.pl.y < m.top - 1) {
        errors.push(`Mover at (${m.x}, ${m.z}) dropped idle player`);
        return false;
      }
      if (sim.pl.ground && (Math.abs(sim.pl.x - m.x) > 0.2 || Math.abs(sim.pl.z - m.z) > 0.2)) {
        rodeOk = true;
      }
    }
    if (!rodeOk) {
      errors.push(`Mover at (${m.x}, ${m.z}) failed to carry player`);
      return false;
    }
  }
  return true;
}

function verifyCrumble(levelData, errors) {
  const crumbles = levelData.platforms.filter(p => p.type === 'crumble');
  if (!crumbles.length) return false;

  for (const c of crumbles) {
    const targetX = c.x;
    const targetZ = c.z - (c.r || c.hd || 2) - 2.6;
    const landing = { type: 'island', x: targetX, z: targetZ, top: c.top, r: 2.2, isTarget: true };
    const sim = createSimState({
      spawn: { x: c.x, y: c.top + 0.05, z: c.z + (c.r || 1.8) * 0.5 },
      plats: [{ ...c }, landing],
      goal: null
    });

    let triggeredShake = false;
    let escaped = false;
    for (let i = 0; i < 240; i++) {
      if (sim.plats[0].crumbleState === 'shaking') triggeredShake = true;
      if (sim.pl.ground === sim.plats[0] && sim.pl.z <= c.z - (c.r || 1.8) * 0.55) {
        sim.jb = PHYSICS.jumpBuffer;
      }
      const overTarget = sim.pl.z <= targetZ + 0.4;
      stepPhysics(sim, { ix: 0, iz: overTarget ? 0 : 1, yaw: 0, walk: false }, DT);
      if (sim.pl.ground && sim.pl.ground.isTarget) {
        escaped = true;
        break;
      }
      if (sim.rs > 0) break;
    }
    if (!triggeredShake || !escaped) {
      errors.push(`Crumble platform at (${c.x}, ${c.z}) could not be traversed before collapsing (delay=${c.delay}s)`);
      return false;
    }

    // Also verify respawn back to solid
    for (let i = 0; i < 400; i++) {
      stepPhysics(sim, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
      if (sim.plats[0].crumbleState === 'solid') break;
    }
    if (sim.plats[0].crumbleState !== 'solid') {
      errors.push(`Crumble platform at (${c.x}, ${c.z}) never respawned`);
      return false;
    }
  }
  return true;
}

function verifyTimed(levelData, errors) {
  const timeds = levelData.platforms.filter(p => p.type === 'timed');
  if (!timeds.length) return false;

  for (const t of timeds) {
    if ((t.on ?? 0) < 0.8) {
      errors.push(`Timed platform at (${t.x}, ${t.z}) has on=${t.on}s < 0.8s`);
      return false;
    }
    const startPad = { type: 'island', x: t.x, z: t.z + (t.hd || 2) + 2.4, top: t.top, r: 2.2 };
    const endPad = { type: 'island', x: t.x, z: t.z - (t.hd || 2) - 2.4, top: t.top, r: 2.4, isTarget: true };
    const sim = createSimState({
      spawn: { x: startPad.x, y: t.top + 0.05, z: startPad.z + 0.2 },
      plats: [startPad, { ...t }, endPad],
      goal: null
    });

    // Timing-aware bot: wait on startPad until timed platform is freshly active
    let go = false;
    let crossed = false;
    for (let i = 0; i < 600; i++) {
      const tp = sim.plats[1];
      if (!go && tp.active && !tp.warning) {
        go = true;
      }
      if (go) {
        if (sim.pl.ground === sim.plats[0] && sim.pl.z <= startPad.z - 1.5) sim.jb = PHYSICS.jumpBuffer;
        if (sim.pl.ground === sim.plats[1] && sim.pl.z <= t.z - (t.hd || 2) + 0.25) sim.jb = PHYSICS.jumpBuffer;
      }
      const overEnd = sim.pl.z <= endPad.z + 0.4;
      stepPhysics(sim, { ix: 0, iz: go && !overEnd ? 1 : 0, yaw: 0, walk: false }, DT);
      if (sim.pl.ground && sim.pl.ground.isTarget) {
        crossed = true;
        break;
      }
      if (sim.rs > 0) break;
    }
    if (!crossed) {
      errors.push(`Timed platform at (${t.x}, ${t.z}) failed timing-aware bot crossing`);
      return false;
    }
  }
  return true;
}

function verifyConveyor(levelData, errors) {
  const convs = levelData.platforms.filter(p => p.type === 'conveyor');
  if (!convs.length) return false;

  for (const c of convs) {
    const alongX = (c.hw || 2) > (c.hd || 2);
    const startX = alongX ? c.x - (c.hw - 1.3) : c.x;
    const startZ = alongX ? c.z : c.z + (c.hd - 1.3);
    const ix = alongX ? 1 : 0;
    const iz = alongX ? 0 : 1;

    const sim = createSimState({
      spawn: { x: startX, y: c.top, z: startZ },
      plats: [{ ...c }],
      goal: null
    });
    sim.pl.vx = ix * 5;
    sim.pl.vz = -iz * 5;

    let crossed = false;
    for (let i = 0; i < 360; i++) {
      stepPhysics(sim, { ix, iz, yaw: 0, walk: false }, DT);
      if (sim.rs > 0 || !sim.pl.ground) break;
      if (alongX ? sim.pl.x >= c.x + (c.hw - 0.7) : sim.pl.z <= c.z - (c.hd - 0.7)) {
        crossed = true;
        break;
      }
    }
    if (!crossed) {
      errors.push(`Conveyor at (${c.x}, ${c.z}) pushed player off before crossing`);
      return false;
    }
  }
  return true;
}

function verifyIce(levelData, errors) {
  const ices = levelData.platforms.filter(p => p.type === 'ice');
  if (!ices.length) return false;

  for (const ice of ices) {
    const alongX = (ice.hw || 2) > (ice.hd || 2);
    const startX = alongX ? ice.x - (ice.hw - 0.8) : ice.x;
    const startZ = alongX ? ice.z : ice.z + (ice.hd - 0.8);
    const ix = alongX ? 1 : 0;
    const iz = alongX ? 0 : 1;

    const sim = createSimState({
      spawn: { x: startX, y: ice.top, z: startZ },
      plats: [{ ...ice }],
      goal: null
    });

    let sawIce = false;
    let crossed = false;
    for (let i = 0; i < 420; i++) {
      const distLeft = alongX ? (ice.x + ice.hw - 0.7) - sim.pl.x : sim.pl.z - (ice.z - ice.hd + 0.7);
      const drive = distLeft > 0.8 ? 1 : 0;
      stepPhysics(sim, { ix: ix * drive, iz: iz * drive, yaw: 0, walk: true }, DT);
      if (sim.pl.onIce) sawIce = true;
      if (sim.rs > 0 || !sim.pl.ground) break;
      if (distLeft <= 0.35) {
        crossed = true;
        break;
      }
    }
    if (!sawIce || !crossed) {
      errors.push(`Ice floor at (${ice.x}, ${ice.z}) could not be safely crossed`);
      return false;
    }
  }
  return true;
}

function verifyWind(levelData, errors) {
  const winds = (levelData.zones || []).filter(z => z.type === 'wind');
  if (!winds.length) return false;

  for (const w of winds) {
    const host = levelData.platforms.find(p => pointOnPlatform(w, p, 0.5));
    if (!host) {
      errors.push(`Wind zone at (${w.x}, ${w.z}) has no host platform`);
      return false;
    }
    const alongX = (host.hw || 2) > (host.hd || 2);
    const startX = alongX ? host.x - ((host.hw || 2) - 0.8) : host.x;
    const startZ = alongX ? host.z : host.z + ((host.hd || 2) - 0.8);

    const sim = createSimState({
      spawn: { x: startX, y: host.top, z: startZ },
      plats: [{ ...host }],
      zones: [{ ...w }],
      goal: null
    });

    let crossed = false;
    for (let i = 0; i < 360; i++) {
      // Steer forward along bridge while damping lateral wind drift toward centerline
      const ix = alongX ? 1 : Math.max(-0.4, Math.min(0.4, (host.x - sim.pl.x) * 0.6 - sim.pl.vx * 0.15));
      const iz = alongX ? Math.max(-0.4, Math.min(0.4, (sim.pl.z - host.z) * 0.6 + sim.pl.vz * 0.15)) : 1;
      stepPhysics(sim, { ix, iz, yaw: 0, walk: false }, DT);
      if (sim.rs > 0 || !sim.pl.ground) break;
      if (alongX ? sim.pl.x >= host.x + (host.hw - 0.7) : sim.pl.z <= host.z - (host.hd - 0.7)) {
        crossed = true;
        break;
      }
    }
    if (!crossed) {
      errors.push(`Wind zone at (${w.x}, ${w.z}) blew player off host platform`);
      return false;
    }
  }
  return true;
}

function verifyBars(levelData, errors) {
  const bars = (levelData.hazards || []).filter(h => h.type === 'bar');
  if (!bars.length) return false;

  for (const bar of bars) {
    const host = levelData.platforms.find(p => pointOnPlatform(bar, p, 0.5));
    if (!host) {
      errors.push(`Rotating bar at (${bar.x}, ${bar.z}) has no host platform`);
      return false;
    }

    const halfWidth = Math.min(host.hw || host.r || 2, host.hd || host.r || 2);
    const halfLen = (bar.len || 4) / 2;
    if (halfLen >= halfWidth - 0.45) {
      errors.push(`Rotating bar at (${bar.x}, ${bar.z}) sweeps almost entire platform width (halfLen=${halfLen.toFixed(2)} >= halfWidth=${halfWidth.toFixed(2)} - 0.45)`);
      return false;
    }

    // Timing-aware crossing test across a full rotation cycle: verify >= 0.8s continuous safe window
    const alongX = (host.hw || 2) > (host.hd || 2);
    const period = Math.PI / Math.max(0.2, Math.abs(bar.speed || 1.4));
    const samples = 24;
    const stepTime = period / samples;
    let maxContiguousSafeTime = 0;
    let currentSafeRun = 0;

    for (let s = 0; s < samples * 2; s++) {
      const startTime = (s % samples) * stepTime;
      // Try crossing along side lane OR jumping center
      let phasePassed = false;
      for (const laneOffset of [halfWidth - 0.65, -(halfWidth - 0.65), 0]) {
        const sx = alongX ? host.x - ((host.hw || 2) - 0.5) : host.x + laneOffset;
        const sz = alongX ? host.z + laneOffset : host.z + ((host.hd || 2) - 0.5);
        const sim = createSimState({
          spawn: { x: sx, y: host.top + 0.05, z: sz },
          plats: [{ ...host }],
          hazards: [{ ...bar, phase: (bar.phase || 0) + startTime * (bar.speed || 1.4) }],
          goal: null
        });
        let hit = false;
        let crossed = false;
        for (let step = 0; step < 200; step++) {
          if (laneOffset === 0 && Math.hypot(sim.pl.x - bar.x, sim.pl.z - bar.z) < halfLen + 0.4 && sim.pl.ground) {
            sim.jb = PHYSICS.jumpBuffer;
          }
          stepPhysics(
            sim,
            { ix: alongX ? 1 : 0, iz: alongX ? 0 : 1, yaw: 0, walk: false },
            DT,
            { onFall: isHit => { if (isHit) hit = true; } }
          );
          if (hit || sim.rs > 0) break;
          if (alongX ? sim.pl.x >= host.x + ((host.hw || 2) - 0.6) : sim.pl.z <= host.z - ((host.hd || 2) - 0.6)) {
            crossed = true;
            break;
          }
        }
        if (crossed && !hit) {
          phasePassed = true;
          break;
        }
      }

      if (phasePassed) {
        currentSafeRun += stepTime;
        if (currentSafeRun > maxContiguousSafeTime) maxContiguousSafeTime = currentSafeRun;
      } else {
        currentSafeRun = 0;
      }
    }

    if (maxContiguousSafeTime < 0.8) {
      errors.push(`Rotating bar at (${bar.x}, ${bar.z}) safe window ${maxContiguousSafeTime.toFixed(2)}s < 0.80s`);
      return false;
    }
  }
  return true;
}

function verifyCannons(levelData, errors) {
  const cannons = (levelData.hazards || []).filter(h => h.type === 'cannon');
  if (!cannons.length) return false;

  for (const cn of cannons) {
    if ((cn.rate ?? 2.2) < 0.8) {
      errors.push(`Cannon at (${cn.x}, ${cn.z}) rate ${cn.rate}s < 0.80s`);
      return false;
    }
    const host = levelData.platforms.find(
      p => p.type !== 'wall' && Math.hypot(p.x - cn.x, p.z - cn.z) <= 10
    );
    if (!host) {
      errors.push(`Cannon at (${cn.x}, ${cn.z}) has no nearby host platform`);
      return false;
    }

    // Simulate firing loop and measure continuous safe crossing window across 1 shot cycle
    const alongX = Math.abs(cn.dirZ || 0) > Math.abs(cn.dirX || 0);
    const rate = cn.rate ?? 2.2;
    const samples = 12;
    const stepTime = rate / samples;
    let maxSafeWindow = 0;
    let runSafe = 0;

    for (let s = 0; s < samples * 2; s++) {
      const warmup = 2.0 + (s % samples) * stepTime;
      const sx = alongX ? host.x - ((host.hw || 2) - 0.5) : host.x;
      const sz = alongX ? host.z : host.z + ((host.hd || 2) - 0.5);
      const sim = createSimState({
        spawn: { x: sx, y: host.top + 0.05, z: sz },
        plats: [{ ...host }],
        hazards: [{ ...cn }],
        goal: null
      });
      // Advance cannon projectiles while bot waits safely outside line of fire
      for (let w = 0; w < Math.round(warmup / DT); w++) {
        stepPhysics(sim, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
        sim.rs = 0;
        sim.pl.x = sx;
        sim.pl.y = host.top + 0.05;
        sim.pl.z = sz;
      }

      let hit = false;
      let crossed = false;
      for (let step = 0; step < 180; step++) {
        stepPhysics(
          sim,
          { ix: alongX ? 1 : 0, iz: alongX ? 0 : 1, yaw: 0, walk: false },
          DT,
          { onFall: isHit => { if (isHit) hit = true; } }
        );
        if (hit || sim.rs > 0) break;
        if (alongX ? sim.pl.x >= host.x + ((host.hw || 2) - 0.6) : sim.pl.z <= host.z - ((host.hd || 2) - 0.6)) {
          crossed = true;
          break;
        }
      }
      if (crossed && !hit) {
        runSafe += stepTime;
        if (runSafe > maxSafeWindow) maxSafeWindow = runSafe;
      } else {
        runSafe = 0;
      }
    }

    if (maxSafeWindow < 0.8) {
      errors.push(`Cannon at (${cn.x}, ${cn.z}) safe crossing window ${maxSafeWindow.toFixed(2)}s < 0.80s`);
      return false;
    }
  }
  return true;
}

function verifyKeysAndGates(levelData, errors) {
  const keys = levelData.keys || [];
  const gates = levelData.gates || [];
  if (!keys.length && !gates.length) return false;

  for (const gt of gates) {
    const linkedKey = keys.find(k => k.gateId === gt.id);
    if (!linkedKey) {
      errors.push(`Gate ${gt.id} has no matching key`);
      return false;
    }

    const alongX = (gt.hw || 2.2) < (gt.hd || 0.4);
    const sx = alongX ? gt.x + 2.2 : gt.x;
    const sz = alongX ? gt.z : gt.z + 2.2;
    const ix = alongX ? -1 : 0;
    const iz = alongX ? 0 : 1;

    // 1. Verify closed gate blocks along its crossing axis
    const simClosed = createSimState({
      spawn: { x: sx, y: gt.y, z: sz },
      plats: [{ type: 'plank', x: gt.x, z: gt.z, top: gt.y, hw: 4, hd: 4 }],
      keys: [{ ...linkedKey }],
      gates: [{ ...gt }],
      goal: null
    });
    for (let i = 0; i < 60; i++) {
      stepPhysics(simClosed, { ix, iz, yaw: 0, walk: false }, DT);
    }
    if (alongX ? simClosed.pl.x < gt.x : simClosed.pl.z < gt.z) {
      errors.push(`Gate ${gt.id} failed to block player while closed`);
      return false;
    }

    // 2. Verify collecting key opens gate and lets bot pass through
    const simOpen = createSimState({
      spawn: { x: linkedKey.x, y: linkedKey.y - 0.5, z: linkedKey.z },
      plats: [
        { type: 'plank', x: linkedKey.x, z: linkedKey.z, top: linkedKey.y - 1.5, hw: 2, hd: 2 },
        { type: 'plank', x: gt.x, z: gt.z, top: gt.y, hw: 4, hd: 4 }
      ],
      keys: [{ ...linkedKey }],
      gates: [{ ...gt }],
      goal: null
    });
    stepPhysics(simOpen, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
    if (!simOpen.keys[0].got || !simOpen.gates[0].open) {
      errors.push(`Key for gate ${gt.id} did not open gate on pickup`);
      return false;
    }
    simOpen.pl.x = sx;
    simOpen.pl.y = gt.y;
    simOpen.pl.z = sz;
    for (let i = 0; i < 90; i++) {
      stepPhysics(simOpen, { ix, iz, yaw: 0, walk: false }, DT);
    }
    if (alongX ? simOpen.pl.x >= gt.x : simOpen.pl.z >= gt.z) {
      errors.push(`Gate ${gt.id} still blocked player after key pickup`);
      return false;
    }
  }
  return true;
}

function verifyWallSlide(levelData, errors) {
  const walls = levelData.platforms.filter(p => p.type === 'wall');
  if (!walls.length) return false;

  for (const w of walls) {
    const alongX = (w.hw || 0.45) > (w.hd || 0.45);
    const sx = alongX ? w.x : w.x + ((w.hw || 0.45) + 1.0);
    const sz = alongX ? w.z + ((w.hd || 0.45) + 1.0) : w.z;
    const sim = createSimState({
      spawn: { x: sx, y: w.top - 0.6, z: sz },
      plats: [{ ...w }],
      goal: null,
      abilities: { doubleJump: false, wallSlide: true }
    });
    const ix = alongX ? 0 : -1;
    const iz = alongX ? 1 : 0;
    let slid = false;
    let wallJumped = false;
    for (let i = 0; i < 120; i++) {
      stepPhysics(sim, { ix, iz, yaw: 0, walk: false }, DT);
      if (sim.pl.wallSliding && !wallJumped) {
        slid = true;
        sim.jb = PHYSICS.jumpBuffer;
        stepPhysics(sim, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
        if (sim.pl.vy > 5) wallJumped = true;
        break;
      }
    }
    if (!slid || !wallJumped) {
      errors.push(`Wall-slide surface at (${w.x}, ${w.z}) failed wall-slide/wall-jump check`);
      return false;
    }
  }
  return true;
}

function verifyDoubleJump(levelData, errors) {
  if (!levelData.abilities || !levelData.abilities.doubleJump) return false;
  const sim = createSimState({
    spawn: { x: 0, y: 0, z: 0 },
    plats: [{ type: 'island', x: 0, z: 0, top: 0, r: 4 }],
    goal: null,
    abilities: { doubleJump: true, wallSlide: false }
  });
  stepPhysics(sim, { ix: 0, iz: 0, yaw: 0, walk: false }, DT);
  sim.jb = PHYSICS.jumpBuffer;
  let doubled = false;
  for (let i = 0; i < 90; i++) {
    stepPhysics(sim, { ix: 0, iz: 1, yaw: 0, walk: false }, DT);
    if (i > 12 && sim.pl.vy < 0 && sim.pl.canDoubleJump) {
      sim.jb = PHYSICS.jumpBuffer;
      stepPhysics(sim, { ix: 0, iz: 1, yaw: 0, walk: false }, DT);
      if (sim.pl.vy > 5) doubled = true;
      break;
    }
  }
  if (!doubled) {
    errors.push('Double-jump physics failed');
    return false;
  }
  return true;
}

export function validateLevel(levelData, caps) {
  const errors = [];
  const warnings = [];
  const singleCap = caps.single;
  const expectedMechanics = detectExpectedMechanics(levelData);
  const verifiedMechanics = new Set();

  // 1. Abilities gate: L1-39 must be solvable without double jump
  const allowDoubleJump = levelData.id >= 40 && !!(levelData.abilities && levelData.abilities.doubleJump);
  if (levelData.id <= 39 && levelData.abilities && levelData.abilities.doubleJump) {
    errors.push(`Level ${levelData.id} enables doubleJump before Level 40`);
  }

  // 2. Platform & reachability graph via real stepPhysics jump bot
  const walkPlats = clonePlatforms(levelData.platforms).filter(p => p.type !== 'wall');
  if (!walkPlats.length) {
    errors.push('Level has no walkable platforms');
    return { ok: false, errors, warnings, maxGapRatio: 0, expectedMechanics, verifiedMechanics: [], unverifiedMechanics: expectedMechanics };
  }

  if (levelData.id >= 41 && levelData.platforms.length < 20) {
    errors.push(`World ${levelData.world} level ${levelData.id} has only ${levelData.platforms.length} platforms (target 20-40 for World 5+)`);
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

  let verifiedJump = false;
  let verifiedBounce = false;

  while (queue.length) {
    const idx = queue.shift();
    const fromP = walkPlats[idx];

    for (let j = 0; j < walkPlats.length; j++) {
      if (visited.has(j)) continue;
      const toP = walkPlats[j];
      if (Math.hypot(toP.x - fromP.x, toP.z - fromP.z) > 18) continue;

      const simRes = simulatePlatformJump(fromP, toP, allowDoubleJump);
      if (simRes.reachable) {
        verifiedJump = true;
        if (fromP.bounce) verifiedBounce = true;
        const ratio = simRes.edgeGap / singleCap.flatReach;
        if (ratio > maxGapRatio) maxGapRatio = ratio;
        visited.add(j);
        queue.push(j);
      }
    }
  }

  if (verifiedJump) {
    verifiedMechanics.add('walk');
    verifiedMechanics.add('jump');
  }
  if (verifiedBounce && expectedMechanics.includes('bounce')) {
    verifiedMechanics.add('bounce');
  }

  // Enforce world reach fraction along main chain (consecutive non-branch platforms)
  const mainPlats = walkPlats.filter(p => !p.branch);
  for (let i = 0; i < mainPlats.length - 1; i++) {
    const a = mainPlats[i];
    const b = mainPlats[i + 1];
    const check = simulatePlatformJump(a, b, levelData.id <= 39 ? false : allowDoubleJump);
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

  // 3. Simulate every present mechanic with timing-aware bots on stepPhysics
  if (expectedMechanics.includes('bounce') && verifyBounce(levelData, errors)) verifiedMechanics.add('bounce');
  if (expectedMechanics.includes('mover') && verifyMovers(levelData, errors)) verifiedMechanics.add('mover');
  if (expectedMechanics.includes('crumble') && verifyCrumble(levelData, errors)) verifiedMechanics.add('crumble');
  if (expectedMechanics.includes('timed') && verifyTimed(levelData, errors)) verifiedMechanics.add('timed');
  if (expectedMechanics.includes('conveyor') && verifyConveyor(levelData, errors)) verifiedMechanics.add('conveyor');
  if (expectedMechanics.includes('ice') && verifyIce(levelData, errors)) verifiedMechanics.add('ice');
  if (expectedMechanics.includes('wind') && verifyWind(levelData, errors)) verifiedMechanics.add('wind');
  if (expectedMechanics.includes('bar') && verifyBars(levelData, errors)) verifiedMechanics.add('bar');
  if (expectedMechanics.includes('cannon') && verifyCannons(levelData, errors)) verifiedMechanics.add('cannon');
  if ((expectedMechanics.includes('keys') || expectedMechanics.includes('gates')) && verifyKeysAndGates(levelData, errors)) {
    verifiedMechanics.add('keys');
    verifiedMechanics.add('gates');
  }
  if (expectedMechanics.includes('wallSlide') && verifyWallSlide(levelData, errors)) verifiedMechanics.add('wallSlide');
  if (expectedMechanics.includes('doubleJump') && verifyDoubleJump(levelData, errors)) verifiedMechanics.add('doubleJump');

  const unverifiedMechanics = expectedMechanics.filter(m => !verifiedMechanics.has(m));
  if (unverifiedMechanics.length) {
    errors.push(`Unverified mechanics: ${unverifiedMechanics.join(', ')}`);
  }

  if ((levelData.parTime || 0) < 12 || (levelData.parTime || 0) > 150) {
    warnings.push(`Par time ${levelData.parTime}s outside 12..150s range`);
  }

  return {
    ok: errors.length === 0 && unverifiedMechanics.length === 0,
    errors,
    warnings,
    maxGapRatio,
    platformCount: levelData.platforms.length,
    expectedMechanics,
    verifiedMechanics: Array.from(verifiedMechanics),
    unverifiedMechanics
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

  const failures = results.filter(r => !r.ok || r.unverifiedMechanics.length > 0);
  const allMechanicsSimulated = results.every(r => r.unverifiedMechanics.length === 0);

  return {
    caps,
    total: results.length,
    passed: results.length - failures.length,
    allMechanicsSimulated,
    failures,
    results
  };
}
