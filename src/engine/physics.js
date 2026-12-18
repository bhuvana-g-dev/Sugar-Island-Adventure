export const PHYSICS = {
  runSpeed: 7,
  walkSpeed: 3.6,
  jumpSpeed: 9.6,
  doubleJumpSpeed: 9.0,
  wallJumpSpeed: 9.4,
  bounceFactor: 1.28,
  gravity: 26,
  maxFallSpeed: -24,
  wallSlideFallSpeed: -3.5,
  groundAccel: 48,
  iceAccelFactor: 0.2,
  airAccel: 16,
  turnRate: 14,
  coyoteTime: 0.1,
  jumpBuffer: 0.12,
  edgeMargin: 0.15,
  snapUpMargin: 0.35,
  fallY: -9,
  respawnDelay: 0.45,
  starRadiusSq: 1.21,
  playerMidY: 0.75
};

export function angleDelta(a) {
  const twoPi = Math.PI * 2;
  return ((a + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
}

export function createPlayerState(spawn = { x: 0, y: 0, z: 2 }) {
  return {
    x: spawn.x,
    y: spawn.y,
    z: spawn.z,
    vx: 0,
    vy: 0,
    vz: 0,
    ground: null,
    air: 1,
    face: Math.PI,
    landT: 0,
    collT: 0,
    hitT: 0,
    bounce: false,
    onIce: false,
    canDoubleJump: false,
    wallSliding: false,
    wallNormalX: 0,
    wallNormalZ: 0
  };
}

export function createSimState({
  spawn = { x: 0, y: 0, z: 2 },
  plats = [],
  movers = [],
  hazards = [],
  zones = [],
  keys = [],
  gates = [],
  stars = [],
  goal = { x: 0, y: 1.2, z: -98, zMax: -97.2, halfWidth: 2.2 },
  abilities = { doubleJump: false, wallSlide: false },
  assist = false
} = {}) {
  const simPlats = plats.map(p => ({
    ...p,
    bx: p.bx ?? p.x,
    by: p.by ?? p.y ?? 0,
    bz: p.bz ?? p.z,
    dx: 0,
    dy: 0,
    dz: 0,
    crumbleState: 'solid',
    crumbleTimer: 0,
    active: true
  }));

  const simMovers = simPlats.filter(p => p.type === 'mover' || movers.includes(p) || p.amp);
  for (const m of movers) {
    if (!simMovers.includes(m)) {
      const found = simPlats.find(p => p.x === m.x && p.z === m.z && p.top === m.top);
      if (found && !simMovers.includes(found)) simMovers.push(found);
    }
  }

  const simHazards = hazards.map(hz => ({
    ...hz,
    timer: hz.phase || 0,
    angle: hz.phase || 0,
    projectiles: []
  }));

  return {
    pl: createPlayerState(spawn),
    spawn: { ...spawn },
    plats: simPlats,
    movers: simMovers,
    hazards: simHazards,
    zones,
    keys: keys.map(k => ({ ...k, got: false })),
    gates: gates.map(g => ({ ...g, open: false })),
    stars: stars.map(s => ({ ...s, got: false })),
    cpPos: { x: spawn.x, y: spawn.y, z: spawn.z },
    goal,
    abilities: { doubleJump: !!abilities.doubleJump, wallSlide: !!abilities.wallSlide },
    assist: !!assist,
    state: 'play',
    rs: 0,
    simT: 0,
    jb: 0,
    got: 0,
    falls: 0
  };
}

function pointToSegmentDistSq2D(px, pz, ax, az, bx, bz) {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq <= 1e-8) return (px - ax) ** 2 + (pz - az) ** 2;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  const cx = ax + t * abx;
  const cz = az + t * abz;
  return (px - cx) ** 2 + (pz - cz) ** 2;
}

function triggerFall(sim, hooks, isHit = false) {
  if (sim.rs > 0 || sim.state !== 'play') return;
  sim.rs = PHYSICS.respawnDelay;
  sim.falls++;
  if (isHit) sim.pl.hitT = 0.35;
  if (hooks.onFall) hooks.onFall(isHit, sim.falls);
}

export function stepPhysics(sim, input, h, hooks = {}) {
  const { pl } = sim;
  sim.simT += h;
  const hazardScale = sim.assist ? 0.65 : 1;

  if (sim.rs > 0) {
    sim.rs -= h;
    if (sim.rs <= 0) {
      Object.assign(pl, {
        x: sim.cpPos.x,
        y: sim.cpPos.y + 0.05,
        z: sim.cpPos.z,
        vx: 0,
        vy: 0,
        vz: 0,
        ground: null,
        air: 1,
        canDoubleJump: !!sim.abilities.doubleJump,
        wallSliding: false,
        onIce: false
      });
      for (const p of sim.plats) {
        if (p.type === 'crumble') {
          p.crumbleState = 'solid';
          p.crumbleTimer = 0;
          p.active = true;
        }
      }
      if (hooks.onRespawn) hooks.onRespawn();
    }
    return;
  }

  // Update platforms (movers, crumble, timed)
  for (const p of sim.plats) {
    if (p.type === 'mover' || p.amp) {
      const axis = p.axis || 'x';
      const w = (p.speed ?? p.w ?? 1) * hazardScale;
      const phase = p.phase || 0;
      const offset = p.amp * Math.sin(sim.simT * w + phase);
      const prevX = p.x;
      const prevY = p.top;
      const prevZ = p.z;
      if (axis === 'x') p.x = p.bx + offset;
      else if (axis === 'z') p.z = p.bz + offset;
      else if (axis === 'y') p.top = (p.btop ?? p.top) + offset;
      p.dx = p.x - prevX;
      p.dy = p.top - prevY;
      p.dz = p.z - prevZ;
      if (pl.ground === p) {
        pl.x += p.dx;
        pl.y += p.dy;
        pl.z += p.dz;
      }
    } else if (p.type === 'crumble') {
      if (p.crumbleState === 'shaking') {
        p.crumbleTimer -= h;
        if (p.crumbleTimer <= 0) {
          p.crumbleState = 'gone';
          p.crumbleTimer = p.respawn ?? 3.0;
          p.active = false;
          if (pl.ground === p) pl.ground = null;
        }
      } else if (p.crumbleState === 'gone') {
        p.crumbleTimer -= h;
        if (p.crumbleTimer <= 0) {
          p.crumbleState = 'solid';
          p.crumbleTimer = 0;
          p.active = true;
        }
      }
    } else if (p.type === 'timed') {
      const on = p.on ?? 2.0;
      const off = p.off ?? 1.4;
      const period = on + off;
      const tMod = ((sim.simT * hazardScale + (p.phase || 0)) % period + period) % period;
      p.active = tMod < on;
      p.warning = p.active && tMod > on - 0.35;
      if (!p.active && pl.ground === p) pl.ground = null;
    }
  }

  // Update hazards (rotating bars & cannons)
  for (const hz of sim.hazards) {
    if (hz.type === 'bar') {
      hz.angle = sim.simT * (hz.speed ?? 1.6) * hazardScale + (hz.phase || 0);
      const half = (hz.len || 4) / 2;
      const cosA = Math.cos(hz.angle);
      const sinA = Math.sin(hz.angle);
      const ax = hz.x - cosA * half;
      const az = hz.z - sinA * half;
      const bx = hz.x + cosA * half;
      const bz = hz.z + sinA * half;
      if (
        sim.state === 'play' &&
        pl.y <= hz.y + 0.45 &&
        pl.y + 1.25 >= hz.y - 0.25 &&
        pointToSegmentDistSq2D(pl.x, pl.z, ax, az, bx, bz) < 0.2
      ) {
        triggerFall(sim, hooks, true);
      }
    } else if (hz.type === 'cannon') {
      const rate = (hz.rate ?? 2.2) / hazardScale;
      hz.timer += h;
      if (hz.timer >= rate) {
        hz.timer -= rate;
        const speed = (hz.speed ?? 8) * hazardScale;
        const len = Math.hypot(hz.dirX || 0, hz.dirZ || 0) || 1;
        hz.projectiles.push({
          x: hz.x,
          y: hz.y,
          z: hz.z,
          vx: ((hz.dirX || 0) / len) * speed,
          vz: ((hz.dirZ || 0) / len) * speed,
          life: hz.life ?? 4.0
        });
      }
      for (let i = hz.projectiles.length - 1; i >= 0; i--) {
        const pr = hz.projectiles[i];
        pr.x += pr.vx * h;
        pr.z += pr.vz * h;
        pr.life -= h;
        if (pr.life <= 0) {
          hz.projectiles.splice(i, 1);
          continue;
        }
        if (sim.state === 'play') {
          const dxp = pr.x - pl.x;
          const dyp = pr.y - (pl.y + 0.7);
          const dzp = pr.z - pl.z;
          if (dxp * dxp + dyp * dyp + dzp * dzp < 0.45) {
            triggerFall(sim, hooks, true);
          }
        }
      }
    }
  }

  const play = sim.state === 'play';
  const ix = play ? (input.ix || 0) : 0;
  const iz = play ? (input.iz || 0) : 0;
  const yaw = input.yaw || 0;
  const sy = Math.sin(yaw);
  const cy = Math.cos(yaw);
  const dx = -sy * iz + cy * ix;
  const dz = -cy * iz - sy * ix;
  const l = Math.hypot(dx, dz);
  const baseSpeed = input.walk ? PHYSICS.walkSpeed : PHYSICS.runSpeed;
  const sp = baseSpeed * Math.min(1, Math.hypot(ix, iz));
  const tx = l ? (dx / l) * sp : 0;
  const tz = l ? (dz / l) * sp : 0;

  let groundAccel = PHYSICS.groundAccel;
  if (pl.onIce) groundAccel *= PHYSICS.iceAccelFactor;
  const accel = (pl.ground ? groundAccel : PHYSICS.airAccel) * h;

  let ex = tx - pl.vx;
  let ez = tz - pl.vz;
  const el = Math.hypot(ex, ez);
  if (el > accel) {
    ex *= accel / el;
    ez *= accel / el;
  }
  pl.vx += ex;
  pl.vz += ez;

  // Conveyor push when grounded
  if (pl.ground && pl.ground.type === 'conveyor') {
    const force = pl.ground.force ?? 3.5;
    pl.x += (pl.ground.dirX || 0) * force * h;
    pl.z += (pl.ground.dirZ || 0) * force * h;
  }

  // Wind zones
  if (play) {
    for (const z of sim.zones) {
      if (z.type !== 'wind') continue;
      if (
        Math.abs(pl.x - z.x) <= z.hw + 0.25 &&
        Math.abs(pl.z - z.z) <= z.hd + 0.25 &&
        pl.y >= z.y - 0.5 &&
        pl.y <= z.y + (z.h ?? 4)
      ) {
        pl.vx += (z.fx || 0) * h;
        pl.vy += (z.fy || 0) * h;
        pl.vz += (z.fz || 0) * h;
      }
    }
  }

  if (l) {
    pl.face += angleDelta(Math.atan2(dx, dz) - pl.face) * Math.min(1, PHYSICS.turnRate * h);
  }

  pl.air += h;
  sim.jb -= h;
  if (sim.jb > 0 && play) {
    if (pl.air < PHYSICS.coyoteTime) {
      pl.vy = PHYSICS.jumpSpeed * (pl.bounce ? PHYSICS.bounceFactor : 1);
      pl.air = 1;
      sim.jb = 0;
      if (hooks.onJump) hooks.onJump(pl.bounce, false);
    } else if (pl.wallSliding && sim.abilities.wallSlide) {
      pl.vy = PHYSICS.wallJumpSpeed;
      pl.vx += pl.wallNormalX * 5.2;
      pl.vz += pl.wallNormalZ * 5.2;
      pl.wallSliding = false;
      sim.jb = 0;
      if (hooks.onJump) hooks.onJump(false, true);
    } else if (pl.canDoubleJump && sim.abilities.doubleJump) {
      pl.vy = PHYSICS.doubleJumpSpeed;
      pl.canDoubleJump = false;
      sim.jb = 0;
      if (hooks.onJump) hooks.onJump(false, true);
    }
  }

  pl.vy = Math.max(pl.vy - PHYSICS.gravity * h, PHYSICS.maxFallSpeed);
  const py = pl.y;
  const og = pl.ground;
  const vy0 = pl.vy;
  pl.x += pl.vx * h;
  pl.z += pl.vz * h;
  pl.y += pl.vy * h;

  // Closed gates block horizontally
  for (const g of sim.gates) {
    if (g.open) continue;
    const hw = (g.hw ?? 2.2) + 0.35;
    const hd = (g.hd ?? 0.4) + 0.35;
    if (
      Math.abs(pl.x - g.x) < hw &&
      Math.abs(pl.z - g.z) < hd &&
      pl.y < g.y + (g.h ?? 3)
    ) {
      const penX = hw - Math.abs(pl.x - g.x);
      const penZ = hd - Math.abs(pl.z - g.z);
      if (penX < penZ) {
        pl.x += pl.x >= g.x ? penX : -penX;
        pl.vx = 0;
      } else {
        pl.z += pl.z >= g.z ? penZ : -penZ;
        pl.vz = 0;
      }
    }
  }

  // Wall slide check
  pl.wallSliding = false;
  if (!pl.ground && sim.abilities.wallSlide && pl.vy < 0) {
    for (const p of sim.plats) {
      if (p.type !== 'wall') continue;
      const hw = (p.hw ?? 0.4) + 0.36;
      const hd = (p.hd ?? 2.5) + 0.36;
      const bottom = p.top - (p.h ?? 4.5);
      if (
        pl.y >= bottom &&
        pl.y <= p.top &&
        Math.abs(pl.x - p.x) <= hw &&
        Math.abs(pl.z - p.z) <= hd
      ) {
        pl.wallSliding = true;
        const penX = hw - Math.abs(pl.x - p.x);
        const penZ = hd - Math.abs(pl.z - p.z);
        if (penX < penZ) {
          pl.wallNormalX = pl.x >= p.x ? 1 : -1;
          pl.wallNormalZ = 0;
        } else {
          pl.wallNormalX = 0;
          pl.wallNormalZ = pl.z >= p.z ? 1 : -1;
        }
        if (pl.vy < PHYSICS.wallSlideFallSpeed) pl.vy = PHYSICS.wallSlideFallSpeed;
        break;
      }
    }
  }

  pl.ground = null;
  let best = -1e9;
  for (const p of sim.plats) {
    if (p.active === false) continue;
    const ins = p.r
      ? (pl.x - p.x) ** 2 + (pl.z - p.z) ** 2 <= (p.r + PHYSICS.edgeMargin) ** 2
      : Math.abs(pl.x - p.x) <= p.hw + PHYSICS.edgeMargin &&
        Math.abs(pl.z - p.z) <= p.hd + PHYSICS.edgeMargin;
    if (ins && pl.vy <= 0 && py >= p.top - PHYSICS.snapUpMargin && pl.y <= p.top && p.top > best) {
      best = p.top;
      pl.ground = p;
    }
  }

  if (pl.ground) {
    if (!og && vy0 < -4) pl.landT = 0.15;
    pl.y = best;
    pl.vy = 0;
    pl.air = 0;
    pl.bounce = !!pl.ground.bounce;
    pl.onIce = pl.ground.type === 'ice';
    pl.canDoubleJump = !!sim.abilities.doubleJump;
    if (pl.ground.type === 'crumble' && pl.ground.crumbleState === 'solid') {
      pl.ground.crumbleState = 'shaking';
      pl.ground.crumbleTimer = pl.ground.delay ?? 0.85;
    }
    if (pl.ground.autoBounce && play) {
      pl.vy = PHYSICS.jumpSpeed * PHYSICS.bounceFactor;
      pl.ground = null;
      pl.air = 1;
      if (hooks.onJump) hooks.onJump(true, false);
    } else if (pl.ground.cp && (sim.cpPos.z !== pl.ground.z || sim.cpPos.x !== pl.ground.x)) {
      sim.cpPos = { x: pl.ground.x, y: pl.ground.top, z: pl.ground.z };
      if (hooks.onCheckpoint) hooks.onCheckpoint(sim.cpPos);
    }
  } else {
    pl.onIce = false;
  }

  const fallLimit = sim.goal && sim.goal.fallY !== undefined ? sim.goal.fallY : PHYSICS.fallY;
  if (pl.y < fallLimit) {
    triggerFall(sim, hooks, false);
  }

  if (play) {
    for (const k of sim.keys) {
      if (k.got) continue;
      const kx = k.x - pl.x;
      const ky = k.y - (pl.y + PHYSICS.playerMidY);
      const kz = k.z - pl.z;
      if (kx * kx + ky * ky + kz * kz < PHYSICS.starRadiusSq) {
        k.got = true;
        for (const g of sim.gates) {
          if (g.id === k.gateId) g.open = true;
        }
        if (hooks.onKey) hooks.onKey(k);
      }
    }

    for (const s of sim.stars) {
      if (s.got) continue;
      const sx = s.x - pl.x;
      const sy2 = s.y - (pl.y + PHYSICS.playerMidY);
      const sz = s.z - pl.z;
      if (sx * sx + sy2 * sy2 + sz * sz < PHYSICS.starRadiusSq) {
        s.got = true;
        sim.got++;
        pl.collT = 0.5;
        if (hooks.onStar) hooks.onStar(s, sim.got);
      }
    }

    let reachedGoal = false;
    if (pl.ground && sim.goal) {
      if (sim.goal.zMax !== undefined) {
        reachedGoal = pl.z < sim.goal.zMax && Math.abs(pl.x - (sim.goal.x || 0)) < (sim.goal.halfWidth || 2.2);
      } else {
        const gx = pl.x - sim.goal.x;
        const gz = pl.z - sim.goal.z;
        reachedGoal = gx * gx + gz * gz <= (sim.goal.r || 2.4) ** 2 && Math.abs(pl.y - sim.goal.y) <= 2.2;
      }
    }

    if (reachedGoal) {
      sim.state = 'win';
      pl.vx = 0;
      pl.vz = 0;
      if (hooks.onWin) hooks.onWin(sim.got);
    }
  }
}
