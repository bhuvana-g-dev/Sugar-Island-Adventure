import { getTheme } from './themes.js';

export function buildLevelScene(T, scene, levelData, materials) {
  const PI = Math.PI;
  const theme = getTheme(levelData.world || 1);
  const root = new T.Group();
  scene.add(root);

  const trackedGeos = [];
  const trackedMats = [];
  const trackedTex = [];

  const trackGeo = g => {
    trackedGeos.push(g);
    return g;
  };
  const trackMat = m => {
    trackedMats.push(m);
    return m;
  };
  const trackTex = t => {
    trackedTex.push(t);
    return t;
  };
  const mkMat = (color, opts = {}) =>
    trackMat(new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, opts)));

  // Apply world sky, fog & lighting tint
  scene.background = new T.Color(theme.sky);
  scene.fog = new T.Fog(theme.fog, 70, 260);

  const mats = {
    top: mkMat(theme.top),
    rock: mkMat(theme.rock, { flatShading: true }),
    accent: mkMat(theme.accent),
    cream: mkMat(0xfff1d6),
    white: mkMat(0xffffff),
    wood: mkMat(theme.wood),
    woodD: mkMat(theme.woodD),
    leaf: mkMat(theme.leaf),
    trunk: mkMat(0xd9b48a),
    gold: materials.M.gold,
    crumble: mkMat(0xf5b895, { flatShading: true }),
    ice: mkMat(0xcaf4ff, { roughness: 0.18, metalness: 0.12 }),
    timed: mkMat(0xb8f0ff, { transparent: true, opacity: 0.88 }),
    conveyor: mkMat(0x7c749e),
    stripe: mkMat(0xffd23f),
    wall: mkMat(theme.accent, { roughness: 0.5 }),
    hazard: mkMat(0xff5978, { emissive: 0xff2a55, emissiveIntensity: 0.35, roughness: 0.35 }),
    cannon: mkMat(0x4b4263, { roughness: 0.45, metalness: 0.2 }),
    key: mkMat(0x72efdd, { emissive: 0x38d9c0, emissiveIntensity: 0.45, roughness: 0.25 }),
    gate: mkMat(0xffbe55, { emissive: 0xff9f1c, emissiveIntensity: 0.25, transparent: true, opacity: 0.88 }),
    wind: trackMat(
      new T.MeshBasicMaterial({
        color: 0xe3f6ff,
        transparent: true,
        opacity: 0.18,
        side: T.DoubleSide,
        depthWrite: false
      })
    )
  };

  function addMesh(geo, mat, x = 0, y = 0, z = 0, parent = root, shadow = true) {
    const o = new T.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.castShadow = shadow;
    o.receiveShadow = shadow;
    parent.add(o);
    return o;
  }

  // Instancing buffers for repeated props (flowers, spots, pebbles)
  const instFlowers = [];
  const instSpots = [];
  const instPebbles = [];

  function pushFlower(x, y, z) {
    instFlowers.push({ x, y, z });
  }

  function pushSpots(x, top, z, r, count, rad) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.4;
      const dist = rad * (0.35 + (i % 3) * 0.2);
      instSpots.push({
        x: x + Math.cos(a) * dist,
        y: top + 0.015,
        z: z + Math.sin(a) * dist,
        s: r / 0.3
      });
    }
  }

  // Shared geometries for platforms/props (disposed on unload)
  const geoCache = {};
  const cachedGeo = (key, factory) => {
    if (!geoCache[key]) geoCache[key] = trackGeo(factory());
    return geoCache[key];
  };

  const palmTrunkGeo = cachedGeo('palmTrunk', () => new T.CylinderGeometry(0.16, 0.2, 0.62, 7));
  const palmLeafGeo = cachedGeo('palmLeaf', () => new T.SphereGeometry(1, 8, 6));
  const coconutGeo = cachedGeo('coconut', () => new T.SphereGeometry(0.16, 8, 6));
  const bushGeo = cachedGeo('bush', () => new T.SphereGeometry(1, 10, 8));
  const flagPoleGeo = cachedGeo('flagPole', () => new T.CylinderGeometry(0.05, 0.05, 1.6, 6));
  const flagClothGeo = cachedGeo('flagCloth', () => new T.BoxGeometry(0.7, 0.4, 0.05));

  const palms = [];

  function addPalm(x, top, z, s = 1) {
    const g = new T.Group();
    g.position.set(x, top, z);
    g.scale.setScalar(s);
    root.add(g);
    for (let i = 0; i < 5; i++) {
      const seg = addMesh(palmTrunkGeo, mats.trunk, i * 0.07, 0.3 + i * 0.6, 0, g);
      seg.scale.setScalar(1 - i * 0.06);
    }
    const tp = new T.Group();
    tp.position.set(0.28, 3.1, 0);
    g.add(tp);
    for (let i = 0; i < 7; i++) {
      const pv = new T.Group();
      const tl = new T.Group();
      pv.rotation.y = (i * PI * 2) / 7;
      tl.rotation.z = -0.4;
      pv.add(tl);
      tp.add(pv);
      const l = addMesh(palmLeafGeo, mats.leaf, 1.1, 0, 0, tl);
      l.scale.set(1.5, 0.1, 0.42);
    }
    addMesh(coconutGeo, mats.woodD, 0.12, -0.1, 0.12, tp);
    addMesh(coconutGeo, mats.woodD, -0.1, -0.12, -0.1, tp);
    palms.push({ g: tp, phase: x * 0.4 + z * 0.2 });
  }

  function addPlanks(cx, cz, w, d, top, matMain, matAlt) {
    const alongX = w > d * 1.15;
    if (alongX) {
      const n = Math.max(1, Math.round(w / 0.5));
      const pw = w / n;
      const plankGeo = trackGeo(new T.BoxGeometry(pw * 0.92, 0.16, d));
      for (let i = 0; i < n; i++) {
        addMesh(plankGeo, i % 2 ? matMain : matAlt, cx - w / 2 + pw * (i + 0.5), top - 0.08, cz);
      }
      const k = Math.max(1, Math.round(w / 3));
      const railGeo = trackGeo(new T.BoxGeometry(w, 0.08, 0.08));
      const postGeo = trackGeo(new T.CylinderGeometry(0.06, 0.06, top + 3.95, 6));
      for (const s of [-1, 1]) {
        addMesh(railGeo, mats.cream, cx, top + 0.75, cz + (s * d) / 2);
        for (let j = 0; j <= k; j++) {
          addMesh(postGeo, mats.woodD, cx - w / 2 + (w * j) / k, (top + 0.75 - 3.2) / 2, cz + (s * d) / 2);
        }
      }
      return;
    }
    const n = Math.max(1, Math.round(d / 0.5));
    const pd = d / n;
    const plankGeo = trackGeo(new T.BoxGeometry(w, 0.16, pd * 0.92));
    for (let i = 0; i < n; i++) {
      addMesh(plankGeo, i % 2 ? matMain : matAlt, cx, top - 0.08, cz - d / 2 + pd * (i + 0.5));
    }
    const k = Math.max(1, Math.round(d / 3));
    const railGeo = trackGeo(new T.BoxGeometry(0.08, 0.08, d));
    const postGeo = trackGeo(new T.CylinderGeometry(0.06, 0.06, top + 3.95, 6));
    for (const s of [-1, 1]) {
      addMesh(railGeo, mats.cream, cx + (s * w) / 2, top + 0.75, cz);
      for (let j = 0; j <= k; j++) {
        addMesh(postGeo, mats.woodD, cx + (s * w) / 2, (top + 0.75 - 3.2) / 2, cz - d / 2 + (d * j) / k);
      }
    }
  }

  // Build platforms
  const platformRefs = [];
  const moverVisuals = [];
  const crumbleVisuals = [];
  const timedVisuals = [];

  for (const p of levelData.platforms) {
    if (p.type === 'island' || (!p.type && p.r && !p.bounce)) {
      const r = p.r || 2;
      const depth = p.depth || (r >= 6 ? 4 : 2.2);
      const topGeo = trackGeo(new T.CylinderGeometry(r, r, 0.4, r >= 5 ? 14 : 12));
      const baseGeo = trackGeo(new T.CylinderGeometry(r * 0.97, r * 0.3, depth, 9));
      addMesh(topGeo, mats.top, p.x, p.top - 0.2, p.z);
      addMesh(baseGeo, mats.rock, p.x, p.top - 0.4 - depth / 2, p.z);

      if (r >= 5) {
        addPalm(p.x - r * 0.72, p.top, p.z + r * 0.35, 1.0);
        addPalm(p.x + r * 0.74, p.top, p.z - r * 0.42, 0.95);
        for (let fi = 0; fi < 6; fi++) {
          const a = (fi * PI * 2) / 6 + (p.z % 1);
          pushFlower(p.x + Math.cos(a) * (r * 0.58), p.top, p.z + Math.sin(a) * (r * 0.58));
        }
        const b1 = addMesh(bushGeo, mats.leaf, p.x - r * 0.8, p.top + 0.42, p.z - r * 0.15);
        b1.scale.set(0.7, 0.52, 0.7);
        instPebbles.push({ x: p.x - 1.5, y: p.top + 0.18, z: p.z - 0.5, s: 0.45 });
      }
    } else if (p.type === 'bounce' || p.bounce) {
      const r = p.r || 2.2;
      const stemGeo = trackGeo(new T.CylinderGeometry(0.7, 0.9, p.top + 2.7, 10));
      const capGeo = trackGeo(new T.CylinderGeometry(r * 0.91, r, 0.5, 16));
      addMesh(stemGeo, mats.cream, p.x, (p.top - 0.5 - 3.2) / 2, p.z);
      addMesh(capGeo, mats.accent, p.x, p.top - 0.25, p.z);
      pushSpots(p.x, p.top, p.z, 0.3, 6, r * 0.9);
    } else if (p.type === 'plank') {
      addPlanks(p.x, p.z, (p.hw || 1.5) * 2, (p.hd || 2.5) * 2, p.top, mats.wood, mats.woodD);
    } else if (p.type === 'mover' || p.amp) {
      const g = new T.Group();
      g.position.set(p.x, p.top, p.z);
      root.add(g);
      const hw = p.hw || 1.75;
      const hd = p.hd || 2;
      const logGeo = trackGeo(new T.CylinderGeometry(0.4, 0.4, hw * 2, 10));
      const count = Math.max(3, Math.round((hd * 2) / 0.8));
      for (let i = 0; i < count; i++) {
        const zOff = -hd + 0.4 + (i * (hd * 2 - 0.8)) / Math.max(1, count - 1);
        const c = addMesh(logGeo, i % 2 ? mats.wood : mats.accent, 0, -0.4, zOff, g);
        c.rotation.z = PI / 2;
      }
      const idx = levelData.platforms.indexOf(p);
      moverVisuals.push({ idx, group: g });
    } else if (p.type === 'crumble') {
      const g = new T.Group();
      g.position.set(p.x, p.top, p.z);
      root.add(g);
      const r = p.r || 1.8;
      const geo = p.r
        ? trackGeo(new T.CylinderGeometry(r, r * 0.85, 0.45, 9))
        : trackGeo(new T.BoxGeometry((p.hw || 1.8) * 2, 0.45, (p.hd || 1.8) * 2));
      const m = addMesh(geo, mats.crumble, 0, -0.22, 0, g);
      const idx = levelData.platforms.indexOf(p);
      crumbleVisuals.push({ idx, group: g, mesh: m, baseY: p.top });
    } else if (p.type === 'timed') {
      const hw = p.hw || 1.8;
      const hd = p.hd || 1.8;
      const geo = trackGeo(new T.BoxGeometry(hw * 2, 0.36, hd * 2));
      const mat = trackMat(mats.timed.clone());
      const m = addMesh(geo, mat, p.x, p.top - 0.18, p.z);
      const idx = levelData.platforms.indexOf(p);
      timedVisuals.push({ idx, mesh: m, mat });
    } else if (p.type === 'ice') {
      const hw = p.hw || 2;
      const hd = p.hd || 4;
      addMesh(trackGeo(new T.BoxGeometry(hw * 2, 0.4, hd * 2)), mats.ice, p.x, p.top - 0.2, p.z);
      addMesh(trackGeo(new T.BoxGeometry(hw * 2 + 0.12, 0.3, hd * 2 + 0.12)), mats.rock, p.x, p.top - 0.55, p.z);
    } else if (p.type === 'conveyor') {
      const hw = p.hw || 1.8;
      const hd = p.hd || 4;
      addMesh(trackGeo(new T.BoxGeometry(hw * 2, 0.4, hd * 2)), mats.conveyor, p.x, p.top - 0.2, p.z);
      const alongX = Math.abs(p.dirX || 0) > Math.abs(p.dirZ || 0);
      if (alongX) {
        const stripes = Math.max(3, Math.round(hw));
        const stripeGeo = trackGeo(new T.BoxGeometry(0.28, 0.04, hd * 1.4));
        for (let i = 0; i < stripes; i++) {
          const xOff = -hw + 0.7 + (i * (hw * 2 - 1.4)) / Math.max(1, stripes - 1);
          addMesh(stripeGeo, mats.stripe, p.x + xOff, p.top + 0.01, p.z);
        }
      } else {
        const stripes = Math.max(3, Math.round(hd));
        const stripeGeo = trackGeo(new T.BoxGeometry(hw * 1.4, 0.04, 0.28));
        for (let i = 0; i < stripes; i++) {
          const zOff = -hd + 0.7 + (i * (hd * 2 - 1.4)) / Math.max(1, stripes - 1);
          addMesh(stripeGeo, mats.stripe, p.x, p.top + 0.01, p.z + zOff);
        }
      }
    } else if (p.type === 'wall') {
      const hw = p.hw || 0.4;
      const hd = p.hd || 2.5;
      const h = p.h || 4.5;
      addMesh(trackGeo(new T.BoxGeometry(hw * 2, h, hd * 2)), mats.wall, p.x, p.top - h / 2, p.z);
    } else {
      const hw = p.hw || 2;
      const hd = p.hd || 2;
      addMesh(trackGeo(new T.BoxGeometry(hw * 2, 0.45, hd * 2)), mats.top, p.x, p.top - 0.22, p.z);
      addMesh(trackGeo(new T.BoxGeometry(hw * 1.9, 1.4, hd * 1.9)), mats.rock, p.x, p.top - 1.15, p.z);
    }

    if (p.cp) {
      const offsetX = p.r ? p.r * 0.55 : (p.hw || 2.5) * 0.78;
      addMesh(flagPoleGeo, mats.woodD, p.x + offsetX, p.top + 0.8, p.z);
      addMesh(flagClothGeo, mats.accent, p.x + offsetX + 0.35, p.top + 1.35, p.z);
    }

    platformRefs.push(p);
  }

  // Checkpoint flags defined separately
  for (const cp of levelData.checkpoints || []) {
    addMesh(flagPoleGeo, mats.woodD, cp.x + 1.8, cp.y + 0.8, cp.z);
    addMesh(flagClothGeo, mats.accent, cp.x + 2.15, cp.y + 1.35, cp.z);
  }

  // Tutorial welcome sign on Level 1
  if (levelData.id === 1) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff1d6';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#c99568';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 242);
    ctx.fillStyle = '#7a5a3a';
    ctx.font = 'bold 46px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Collect stars and', 256, 105);
    ctx.fillText('reach the golden gate!', 256, 170);
    ctx.fillStyle = '#ffb300';
    ctx.font = 'bold 40px system-ui';
    ctx.fillText('★ ★ ★', 256, 225);
    const tex = trackTex(new T.CanvasTexture(c));
    addMesh(trackGeo(new T.CylinderGeometry(0.08, 0.08, 1.7, 6)), mats.woodD, -3, 0.85, -1.5);
    addMesh(trackGeo(new T.BoxGeometry(2.4, 1.2, 0.12)), mats.cream, -3, 1.8, -1.5);
    addMesh(
      trackGeo(new T.PlaneGeometry(2.2, 1.1)),
      trackMat(new T.MeshBasicMaterial({ map: tex })),
      -3,
      1.8,
      -1.43
    );
  }

  // Hazards (rotating bars & cannons)
  const barVisuals = [];
  const cannonVisuals = [];
  const projGeo = cachedGeo('proj', () => new T.SphereGeometry(0.32, 10, 8));

  for (let i = 0; i < (levelData.hazards || []).length; i++) {
    const hz = levelData.hazards[i];
    if (hz.type === 'bar') {
      const g = new T.Group();
      g.position.set(hz.x, hz.y, hz.z);
      root.add(g);
      addMesh(trackGeo(new T.CylinderGeometry(0.35, 0.4, 0.8, 10)), mats.cannon, 0, -0.2, 0, g);
      addMesh(trackGeo(new T.BoxGeometry(hz.len || 4, 0.32, 0.32)), mats.hazard, 0, 0.1, 0, g);
      barVisuals.push({ index: i, group: g });
    } else if (hz.type === 'cannon') {
      const g = new T.Group();
      g.position.set(hz.x, hz.y, hz.z);
      root.add(g);
      addMesh(trackGeo(new T.CylinderGeometry(0.45, 0.55, 0.9, 10)), mats.cannon, 0, -0.2, 0, g);
      const barrel = addMesh(trackGeo(new T.CylinderGeometry(0.28, 0.34, 1.1, 10)), mats.cannon, 0, 0.15, 0, g);
      barrel.rotation.x = PI / 2;
      barrel.rotation.z = -Math.atan2(hz.dirX || 0, hz.dirZ || 1);
      cannonVisuals.push({ index: i, meshes: [] });
    }
  }

  // Wind zones
  for (const z of levelData.zones || []) {
    if (z.type !== 'wind') continue;
    const wBox = addMesh(
      trackGeo(new T.BoxGeometry((z.hw || 3) * 2, z.h || 4, (z.hd || 4) * 2)),
      mats.wind,
      z.x,
      z.y + (z.h || 4) / 2,
      z.z,
      root,
      false
    );
    wBox.castShadow = false;
  }

  // Keys & gates
  const keyGeo = cachedGeo('keyGem', () => new T.OctahedronGeometry(0.42, 0));
  const keyVisuals = [];
  for (let i = 0; i < (levelData.keys || []).length; i++) {
    const k = levelData.keys[i];
    const m = addMesh(keyGeo, mats.key, k.x, k.y, k.z);
    keyVisuals.push({ index: i, mesh: m, by: k.y });
  }

  const gateVisuals = [];
  for (let i = 0; i < (levelData.gates || []).length; i++) {
    const gt = levelData.gates[i];
    const m = addMesh(
      trackGeo(new T.BoxGeometry((gt.hw || 2.2) * 2, gt.h || 3, (gt.hd || 0.4) * 2)),
      mats.gate,
      gt.x,
      gt.y + (gt.h || 3) / 2,
      gt.z
    );
    gateVisuals.push({ index: i, mesh: m, baseY: gt.y + (gt.h || 3) / 2 });
  }

  // Golden Gate + Rainbow
  const GZ = levelData.goal.z;
  const GY = levelData.goal.y + 2.4;
  addMesh(trackGeo(new T.TorusGeometry(2.2, 0.22, 12, 40)), mats.gold, levelData.goal.x, GY, GZ);
  for (const s of [-1, 1]) {
    addMesh(
      trackGeo(new T.CylinderGeometry(0.45, 0.5, 0.3, 12)),
      mats.gold,
      levelData.goal.x + s * 2.2,
      levelData.goal.y + 0.15,
      GZ
    );
  }

  const portalTex = trackTex(
    materials.glowTex([
      [0, 'rgba(255,255,255,.95)'],
      [0.5, 'rgba(255,200,235,.7)'],
      [0.85, 'rgba(255,225,120,.5)'],
      [1, 'rgba(255,225,120,0)']
    ])
  );
  const portalMat = trackMat(
    new T.MeshBasicMaterial({
      map: portalTex,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide
    })
  );
  const portal = new T.Mesh(trackGeo(new T.CircleGeometry(2, 32)), portalMat);
  portal.position.set(levelData.goal.x, GY, GZ);
  root.add(portal);

  const gl = new T.PointLight(0xffe08a, 1.1, 16);
  gl.position.set(levelData.goal.x, levelData.goal.y + 3.3, GZ + 1);
  root.add(gl);

  [0xff9aa8, 0xffc59a, 0xfff0a0, 0xb5ecb0, 0xa5d8ff, 0xc3b1ff, 0xe6b0ff].forEach((c, i) => {
    const r = new T.Mesh(
      trackGeo(new T.TorusGeometry(9 + i * 0.7, 0.37, 6, 40, PI)),
      trackMat(new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }))
    );
    r.position.set(levelData.goal.x, levelData.goal.y, GZ - 8);
    root.add(r);
  });

  // Compute course bounds for far islands & water centering
  let minX = 0, maxX = 0, minZ = 0, maxZ = 0;
  for (const p of levelData.platforms) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  const midX = (minX + maxX) / 2;
  const midZ = (minZ + maxZ) / 2;

  // Far islands & clouds (kept clear of active platforms)
  [
    [minX - 42, 8, midZ + 20, 6], [maxX + 44, 12, midZ - 10, 7], [minX - 48, 15, minZ - 20, 6],
    [maxX + 40, 6, minZ - 15, 5], [midX - 28, 20, minZ - 42, 7], [maxX + 48, 16, maxZ + 12, 5]
  ].forEach(a => {
    const tooClose = levelData.platforms.some(p => Math.hypot(p.x - a[0], p.z - a[2]) < a[3] + 16);
    if (tooClose) return;
    const topGeo = trackGeo(new T.CylinderGeometry(a[3], a[3], 0.4, 12));
    const baseGeo = trackGeo(new T.CylinderGeometry(a[3] * 0.97, a[3] * 0.3, a[3] * 1.2, 9));
    addMesh(topGeo, mats.top, a[0], a[1] - 0.2, a[2], root, false);
    addMesh(baseGeo, mats.rock, a[0], a[1] - 0.4 - (a[3] * 1.2) / 2, a[2], root, false);
    addPalm(a[0] + 1, a[1], a[2], 1.3);
  });

  const clouds = [];
  const cloudMat = mkMat(0xffffff, { emissive: 0x9bb8d0, roughness: 1 });
  const cloudGeo = trackGeo(new T.SphereGeometry(3.8, 10, 8));
  for (let i = 0; i < 14; i++) {
    const g = new T.Group();
    for (let j = 0; j < 4; j++) {
      const s = addMesh(cloudGeo, cloudMat, j * 4 - 6, ((i * 7 + j) % 3) * 0.5, ((i + j) % 2) * 1.5, g, false);
      s.scale.set(0.8 + ((i + j) % 3) * 0.25, 0.55, 0.8 + ((i + j) % 2) * 0.2);
    }
    g.position.set(midX + ((i * 37) % 240) - 120, 28 + ((i * 13) % 18), midZ - ((i * 19) % 190) + 60);
    root.add(g);
    clouds.push(g);
  }

  // Water plane centered on course
  const wg = trackGeo(new T.PlaneGeometry(680, 680, 32, 32));
  wg.rotateX(-PI / 2);
  const waterMat = trackMat(
    new T.MeshStandardMaterial({
      color: theme.water,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.9
    })
  );
  const water = new T.Mesh(wg, waterMat);
  water.position.set(midX, -3.2, midZ);
  water.receiveShadow = true;
  root.add(water);

  // Ambient themed particles (single InstancedMesh)
  const ambCount = 40;
  const ambGeo = trackGeo(new T.SphereGeometry(0.11, 6, 5));
  const ambMat = trackMat(new T.MeshBasicMaterial({ color: theme.particleColor, transparent: true, opacity: 0.7 }));
  const ambInst = new T.InstancedMesh(ambGeo, ambMat, ambCount);
  const ambData = [];
  const dummy = new T.Object3D();
  for (let i = 0; i < ambCount; i++) {
    ambData.push({
      bx: ((i * 29) % 44) - 22,
      by: 2 + ((i * 17) % 10),
      bz: -((i * 11) % Math.max(80, Math.abs(GZ) + 10)),
      speed: 0.6 + (i % 5) * 0.2
    });
  }
  root.add(ambInst);

  // Commit InstancedMeshes for flowers, mushroom spots, pebbles
  function commitInstanced(list, geo, mat, scaleY = 1) {
    if (!list.length) return;
    const im = new T.InstancedMesh(geo, mat, list.length);
    im.castShadow = false;
    im.receiveShadow = true;
    list.forEach((item, idx) => {
      dummy.position.set(item.x, item.y, item.z);
      const s = item.s || 1;
      dummy.scale.set(s, s * scaleY, s);
      dummy.rotation.set(0, (idx * 1.1) % (PI * 2), 0);
      dummy.updateMatrix();
      im.setMatrixAt(idx, dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    root.add(im);
  }

  commitInstanced(
    instFlowers,
    trackGeo(new T.SphereGeometry(0.14, 7, 5)),
    mats.accent,
    0.55
  );
  commitInstanced(
    instSpots,
    trackGeo(new T.CylinderGeometry(0.3, 0.3, 0.03, 10)),
    mats.white,
    1
  );
  commitInstanced(
    instPebbles,
    trackGeo(new T.DodecahedronGeometry(0.5, 0)),
    mats.rock,
    0.7
  );

  // Collectible Stars
  const sShape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5 + PI / 2;
    const r = i % 2 ? 0.22 : 0.5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    i ? sShape.lineTo(x, y) : sShape.moveTo(x, y);
  }
  sShape.closePath();
  const sGeo = trackGeo(
    new T.ExtrudeGeometry(sShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 2
    })
  );
  sGeo.translate(0, 0, -0.07);

  const starVisuals = [];
  for (const p of levelData.stars) {
    const g = new T.Group();
    g.position.set(p.x, p.y, p.z);
    const m = addMesh(sGeo, mats.gold, 0, 0, 0, g, false);
    m.castShadow = false;
    g.add(materials.glowSprite(1.9, 0.7));
    root.add(g);
    starVisuals.push({ g, by: p.y });
  }

  const bigStar = new T.Group();
  addMesh(sGeo, mats.gold, 0, 0, 0, bigStar, false).castShadow = false;
  bigStar.add(materials.glowSprite(5, 0.8));
  bigStar.scale.setScalar(1.8);
  bigStar.position.set(levelData.goal.x, GY + 3.6, GZ);
  root.add(bigStar);

  function syncWithSim(sim, clock, dt, reducedMotion = false) {
    for (const mv of moverVisuals) {
      const sp = sim.plats[mv.idx];
      if (sp) mv.group.position.set(sp.x, sp.top, sp.z);
    }

    for (const cv of crumbleVisuals) {
      const sp = sim.plats[cv.idx];
      if (!sp) continue;
      cv.group.visible = sp.crumbleState !== 'gone';
      if (sp.crumbleState === 'shaking' && !reducedMotion) {
        cv.mesh.position.x = Math.sin(clock * 45) * 0.08;
      } else {
        cv.mesh.position.x = 0;
      }
    }

    for (const tv of timedVisuals) {
      const sp = sim.plats[tv.idx];
      if (!sp) continue;
      tv.mesh.visible = sp.active;
      tv.mat.opacity = sp.warning ? 0.35 + Math.abs(Math.sin(clock * 20)) * 0.5 : 0.88;
    }

    for (const bv of barVisuals) {
      const hz = sim.hazards[bv.index];
      if (hz) bv.group.rotation.y = -hz.angle;
    }

    for (const cv of cannonVisuals) {
      const hz = sim.hazards[cv.index];
      if (!hz) continue;
      while (cv.meshes.length < hz.projectiles.length) {
        const pm = addMesh(projGeo, mats.hazard, 0, 0, 0, root, false);
        cv.meshes.push(pm);
      }
      for (let i = 0; i < cv.meshes.length; i++) {
        const pr = hz.projectiles[i];
        if (pr) {
          cv.meshes[i].visible = true;
          cv.meshes[i].position.set(pr.x, pr.y, pr.z);
        } else {
          cv.meshes[i].visible = false;
        }
      }
    }

    for (const kv of keyVisuals) {
      const k = sim.keys[kv.index];
      if (!k) continue;
      kv.mesh.visible = !k.got;
      kv.mesh.rotation.y = clock * 2.5;
      kv.mesh.position.y = kv.by + Math.sin(clock * 2.5) * 0.14;
    }

    for (const gv of gateVisuals) {
      const g = sim.gates[gv.index];
      if (!g) continue;
      const targetY = g.open ? gv.baseY + 3.8 : gv.baseY;
      gv.mesh.position.y += (targetY - gv.mesh.position.y) * Math.min(1, 8 * dt);
      gv.mesh.visible = gv.mesh.position.y < gv.baseY + 3.5;
    }

    for (let i = 0; i < starVisuals.length; i++) {
      const sv = starVisuals[i];
      const st = sim.stars[i];
      if (!st) continue;
      sv.g.visible = !st.got;
      sv.g.rotation.y = clock * 2 + i;
      const ny = sv.by + (reducedMotion ? 0 : Math.sin(clock * 2 + i) * 0.12);
      sv.g.position.y = ny;
      st.y = ny;
    }

    bigStar.rotation.y = clock;
    bigStar.position.y = GY + 3.6 + (reducedMotion ? 0 : Math.sin(clock * 1.5) * 0.25);
    portal.scale.setScalar(1 + (reducedMotion ? 0 : Math.sin(clock * 3) * 0.04));
    portal.rotation.z = clock * 0.5;

    if (!reducedMotion) {
      palms.forEach(p => {
        p.g.rotation.z = Math.sin(clock * 1.3 + p.phase) * 0.04;
      });
      clouds.forEach(c => {
        c.position.x += dt * 0.8;
        if (c.position.x > 130) c.position.x = -130;
      });
      water.position.y = -3.2 + Math.sin(clock * 1.1) * 0.08;
      for (let i = 0; i < ambCount; i++) {
        const a = ambData[i];
        dummy.position.set(
          a.bx + Math.sin(clock * a.speed + i) * 1.4,
          a.by + Math.cos(clock * a.speed * 0.8 + i) * 0.7,
          a.bz
        );
        dummy.scale.setScalar(0.8 + Math.sin(clock * 2 + i) * 0.25);
        dummy.updateMatrix();
        ambInst.setMatrixAt(i, dummy.matrix);
      }
      ambInst.instanceMatrix.needsUpdate = true;
    }
  }

  function dispose() {
    scene.remove(root);
    for (const g of trackedGeos) g.dispose();
    for (const m of trackedMats) m.dispose();
    for (const t of trackedTex) t.dispose();
    trackedGeos.length = 0;
    trackedMats.length = 0;
    trackedTex.length = 0;
  }

  return {
    theme,
    starVisuals,
    syncWithSim,
    dispose
  };
}
