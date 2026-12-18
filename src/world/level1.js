export function buildLevel1(T, scene, { M, mat, mesh, glowTex, glowSprite }) {
  const PI = Math.PI;
  const plats = [];
  const movers = [];
  const stars = [];
  const clouds = [];

  const msh = (g, m, x = 0, y = 0, z = 0, p = scene) => mesh(g, m, x, y, z, p);

  function island(x, z, top, r, depth) {
    msh(new T.CylinderGeometry(r, r, 0.4, 14), M.grass, x, top - 0.2, z);
    msh(new T.CylinderGeometry(r * 0.97, r * 0.3, depth, 9), M.rock, x, top - 0.4 - depth / 2, z);
  }

  function palm(x, top, z, s) {
    const g = new T.Group();
    g.position.set(x, top, z);
    g.scale.setScalar(s);
    scene.add(g);
    for (let i = 0; i < 5; i++) {
      msh(new T.CylinderGeometry(0.17 - i * 0.012, 0.2 - i * 0.012, 0.62, 7), M.trunk, i * 0.07, 0.3 + i * 0.6, 0, g);
    }
    const tp = new T.Group();
    tp.position.set(0.28, 3.1, 0);
    g.add(tp);
    for (let i = 0; i < 7; i++) {
      const a = (i * PI * 2) / 7;
      const pv = new T.Group();
      const tl = new T.Group();
      pv.rotation.y = a;
      tl.rotation.z = -0.4;
      pv.add(tl);
      tp.add(pv);
      const l = msh(new T.SphereGeometry(1, 8, 6), M.leaf, 1.1, 0, 0, tl);
      l.scale.set(1.5, 0.1, 0.42);
    }
    msh(new T.SphereGeometry(0.16, 8, 6), M.woodD, 0.12, -0.1, 0.12, tp);
    msh(new T.SphereGeometry(0.16, 8, 6), M.woodD, -0.1, -0.12, -0.1, tp);
  }

  function flower(x, top, z) {
    const g = new T.Group();
    g.position.set(x, top, z);
    scene.add(g);
    msh(new T.CylinderGeometry(0.02, 0.02, 0.3, 5), M.leaf, 0, 0.15, 0, g);
    for (let i = 0; i < 5; i++) {
      const a = (i * PI * 2) / 5;
      msh(new T.SphereGeometry(0.07, 6, 5), M.pink, Math.cos(a) * 0.09, 0.32, Math.sin(a) * 0.09, g);
    }
    msh(new T.SphereGeometry(0.06, 6, 5), M.dress, 0, 0.33, 0, g);
  }

  function bush(x, top, z, r) {
    const b = msh(new T.SphereGeometry(r, 10, 8), M.bush, x, top + r * 0.6, z);
    b.scale.y = 0.75;
  }

  function spots(x, top, z, r, n, rr) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      msh(
        new T.CylinderGeometry(r, r, 0.03, 10),
        M.white,
        x + Math.cos(a) * rr * (0.35 + (i % 3) * 0.2),
        top + 0.015,
        z + Math.sin(a) * rr * (0.35 + (i % 3) * 0.2)
      );
    }
  }

  function smallMush(x, top, z) {
    msh(new T.CylinderGeometry(0.08, 0.1, 0.3, 8), M.cream, x, top + 0.15, z);
    msh(new T.CylinderGeometry(0.12, 0.28, 0.2, 10), M.pink, x, top + 0.38, z);
    spots(x, top + 0.48, z, 0.04, 3, 0.18);
  }

  function planks(cx, cz, w, d, top) {
    const n = Math.round(d / 0.5);
    const pd = d / n;
    for (let i = 0; i < n; i++) {
      msh(new T.BoxGeometry(w, 0.16, pd * 0.92), i % 2 ? M.wood : M.woodD, cx, top - 0.08, cz - d / 2 + pd * (i + 0.5));
    }
    const k = Math.max(1, Math.round(d / 3));
    for (const s of [-1, 1]) {
      msh(new T.BoxGeometry(0.08, 0.08, d), M.cream, cx + (s * w) / 2, top + 0.75, cz);
      for (let j = 0; j <= k; j++) {
        msh(new T.CylinderGeometry(0.06, 0.06, top + 3.95, 6), M.woodD, cx + (s * w) / 2, (top + 0.75 - 3.2) / 2, cz - d / 2 + (d * j) / k);
      }
    }
  }

  // Meadow
  island(0, 0, 0, 8, 4);
  plats.push({ x: 0, z: 0, top: 0, r: 8 });
  msh(new T.BoxGeometry(0.9, 5, 0.2), new T.MeshStandardMaterial({ color: 0xbff3ff, transparent: true, opacity: 0.7 }), -7.5, -2.6, -1.5).castShadow = false;

  // Stepping stones
  [[0, -11.5], [1.5, -16.7], [-1.5, -21.9], [1, -27.1], [0, -32.3]].forEach(([x, z]) => {
    island(x, z, 0, 2, 2.2);
    plats.push({ x, z, top: 0, r: 2 });
  });

  // Mushrooms
  [[0, -38.5, 0.6], [2, -44.5, 1.4], [-1, -50.5, 2.2], [1, -56.5, 1.2]].forEach(([x, z, top]) => {
    msh(new T.CylinderGeometry(0.7, 0.9, top + 2.7, 10), M.cream, x, (top - 0.5 - 3.2) / 2, z);
    msh(new T.CylinderGeometry(2, 2.2, 0.5, 16), M.pink, x, top - 0.25, z);
    spots(x, top, z, 0.3, 6, 2);
    plats.push({ x, z, top, r: 2.2, bounce: true });
  });

  // Bridge
  planks(0, -62, 6, 5, 1.2);
  plats.push({ x: 0, z: -62, top: 1.2, hw: 3, hd: 2.5, cp: true });
  planks(0, -67.25, 3, 5.5, 1.2);
  plats.push({ x: 0, z: -67.25, top: 1.2, hw: 1.5, hd: 2.75 });
  planks(0, -82, 3, 9, 1.2);
  plats.push({ x: 0, z: -82, top: 1.2, hw: 1.5, hd: 4.5 });
  msh(new T.CylinderGeometry(0.05, 0.05, 1.6, 6), M.woodD, 2.4, 2, -60.4);
  msh(new T.BoxGeometry(0.7, 0.4, 0.05), M.pink, 2.75, 2.55, -60.4);

  // Moving log
  const log = new T.Group();
  log.position.set(0, 1.2, -73.5);
  scene.add(log);
  for (let i = 0; i < 5; i++) {
    const c = msh(new T.CylinderGeometry(0.4, 0.4, 3.5, 10), i % 2 ? M.wood : M.coral, 0, -0.4, (i - 2) * 0.8, log);
    c.rotation.z = PI / 2;
  }
  const lp = { x: 0, z: -73.5, top: 1.2, hw: 1.75, hd: 2, bx: 0, amp: 3, w: 1, dx: 0, m: log };
  plats.push(lp);
  movers.push(lp);

  // Finish island
  island(0, -95, 1.2, 7, 4);
  plats.push({ x: 0, z: -95, top: 1.2, r: 7 });

  // Decoration
  [
    [-6, 0, 3, 1.1], [6.2, 0, 2.5, 1], [-5.5, 0, -4.5, 0.9], [5.5, 0, -5, 1],
    [-5.2, 1.2, -93, 1], [5.3, 1.2, -92.5, 1.1], [-4.6, 1.2, -99, 0.9], [5, 1.2, -99, 1]
  ].forEach(a => palm(a[0], a[1], a[2], a[3]));

  [
    [-3, 3.5], [-3.4, 2.8], [3.8, 3], [4.2, 3.6], [-4.5, -1],
    [4.8, -1.5], [2.6, -5.8], [-2.9, -6], [0.5, 6.2], [-1.8, 6]
  ].forEach(a => flower(a[0], 0, a[1]));

  [[-3.2, -92.5], [3.4, -93], [-3.8, -96.5], [3.7, -97], [-2, -91], [2.2, -90.8]].forEach(a => flower(a[0], 1.2, a[1]));
  [[-6.8, -1, 0.7], [6.5, 0.5, 0.8], [-4, 6, 0.6], [4, 6.3, 0.7]].forEach(a => bush(a[0], 0, a[1], a[2]));
  [[-6, -93, 0.8], [6, -95, 0.7], [-5.5, -90.5, 0.6]].forEach(a => bush(a[0], 1.2, a[1], a[2]));
  [[-4.5, 4.5], [5, -3], [-6, 0.5]].forEach(a => smallMush(a[0], 0, a[1]));
  [[-3.5, -90.5], [4.2, -91.5]].forEach(a => smallMush(a[0], 1.2, a[1]));
  [[-1.6, -0.6, 0.5], [5.2, 6, 0.4], [-5, 5.5, 0.35]].forEach(a => {
    const r = msh(new T.DodecahedronGeometry(a[2], 0), M.rock, a[0], a[2] * 0.4, a[1]);
    r.scale.y = 0.7;
  });

  for (const s of [-1, 1]) {
    msh(new T.CylinderGeometry(0.05, 0.05, 1, 6), M.woodD, s * 2.2, 0.5, 5.5);
    msh(new T.SphereGeometry(0.17, 10, 8), new T.MeshBasicMaterial({ color: 0xffe9a8 }), s * 2.2, 1.15, 5.5).castShadow = false;
  }

  // Sign
  {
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
    msh(new T.CylinderGeometry(0.08, 0.08, 1.7, 6), M.woodD, -3, 0.85, -1.5);
    msh(new T.BoxGeometry(2.4, 1.2, 0.12), M.cream, -3, 1.8, -1.5);
    msh(new T.PlaneGeometry(2.2, 1.1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }), -3, 1.8, -1.43);
  }

  // Gate + rainbow
  const GZ = -98;
  const GY = 1.2 + 2.4;
  msh(new T.TorusGeometry(2.2, 0.22, 12, 40), M.gold, 0, GY, GZ);
  for (const s of [-1, 1]) msh(new T.CylinderGeometry(0.45, 0.5, 0.3, 12), M.gold, s * 2.2, 1.35, GZ);
  const portal = new T.Mesh(
    new T.CircleGeometry(2, 32),
    new T.MeshBasicMaterial({
      map: glowTex([
        [0, 'rgba(255,255,255,.95)'],
        [0.5, 'rgba(255,200,235,.7)'],
        [0.85, 'rgba(255,225,120,.5)'],
        [1, 'rgba(255,225,120,0)']
      ]),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide
    })
  );
  portal.position.set(0, GY, GZ);
  scene.add(portal);
  const gl = new T.PointLight(0xffe08a, 1.1, 16);
  gl.position.set(0, 4.5, GZ + 1);
  scene.add(gl);

  [0xff9aa8, 0xffc59a, 0xfff0a0, 0xb5ecb0, 0xa5d8ff, 0xc3b1ff, 0xe6b0ff].forEach((c, i) => {
    const r = new T.Mesh(
      new T.TorusGeometry(9 + i * 0.7, 0.37, 6, 40, PI),
      new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 })
    );
    r.position.set(0, 1.2, -106);
    scene.add(r);
  });

  // Far islands, clouds, water
  [[-45, 8, -20, 6], [50, 12, -45, 7], [-55, 15, -80, 6], [45, 6, -95, 5], [-30, 20, -130, 7], [60, 16, -10, 5]].forEach(a => {
    island(a[0], a[2], a[1], a[3], a[3] * 1.2);
    palm(a[0] + 1, a[1], a[2], 1.3);
    bush(a[0] - 2, a[1], a[2] + 1, 1);
  });

  for (let i = 0; i < 14; i++) {
    const g = new T.Group();
    const m = mat(0xffffff, { emissive: 0x9bb8d0, roughness: 1 });
    for (let j = 0; j < 4; j++) {
      const s = msh(new T.SphereGeometry(3 + Math.random() * 3, 10, 8), m, j * 4 - 6, Math.random() * 1.5, Math.random() * 2, g);
      s.castShadow = false;
      s.scale.y = 0.6;
    }
    g.position.set(Math.random() * 240 - 120, 28 + Math.random() * 18, Math.random() * -190 + 30);
    scene.add(g);
    clouds.push(g);
  }

  const wg = new T.PlaneGeometry(420, 420, 42, 42);
  wg.rotateX(-PI / 2);
  const water = new T.Mesh(
    wg,
    new T.MeshStandardMaterial({ color: 0x3fd0d6, roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.92 })
  );
  water.position.set(0, -3.2, -50);
  water.receiveShadow = true;
  scene.add(water);
  const wp = wg.attributes.position;

  // Stars
  const sShape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5 + PI / 2;
    const r = i % 2 ? 0.22 : 0.5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    i ? sShape.lineTo(x, y) : sShape.moveTo(x, y);
  }
  sShape.closePath();
  const sGeo = new T.ExtrudeGeometry(sShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  sGeo.translate(0, 0, -0.07);

  [
    [1.5, 2, -16.7], [1, 2, -27.1], [2, 3.4, -44.5], [-1, 4.2, -50.5],
    [1, 3.2, -56.5], [0, 3.2, -67.25], [0, 3.2, -82], [0, 3.4, -92]
  ].forEach(p => {
    const g = new T.Group();
    g.position.set(p[0], p[1], p[2]);
    const m = msh(sGeo, M.gold, 0, 0, 0, g);
    m.castShadow = false;
    g.add(glowSprite(1.9, 0.7));
    scene.add(g);
    stars.push({ g, x: p[0], y: p[1], z: p[2], by: p[1], got: false });
  });

  const bigStar = new T.Group();
  msh(sGeo, M.gold, 0, 0, 0, bigStar).castShadow = false;
  bigStar.add(glowSprite(5, 0.8));
  bigStar.scale.setScalar(1.8);
  bigStar.position.set(0, GY + 3.6, GZ);
  scene.add(bigStar);

  function updateEnv(clock, dt) {
    for (const p of movers) {
      if (p.m) p.m.position.x = p.x;
    }
    stars.forEach((s, i) => {
      s.g.rotation.y = clock * 2 + i;
      s.y = s.by + Math.sin(clock * 2 + i) * 0.12;
      s.g.position.y = s.y;
    });
    bigStar.rotation.y = clock;
    bigStar.position.y = GY + 3.6 + Math.sin(clock * 1.5) * 0.25;
    portal.scale.setScalar(1 + Math.sin(clock * 3) * 0.04);
    portal.rotation.z = clock * 0.5;
    clouds.forEach(c => {
      c.position.x += dt * 0.8;
      if (c.position.x > 130) c.position.x = -130;
    });
    for (let i = 0; i < wp.count; i++) {
      const x = wp.getX(i);
      const z = wp.getZ(i);
      wp.setY(i, Math.sin(x * 0.2 + clock * 1.2) * 0.12 + Math.cos(z * 0.17 + clock * 0.9) * 0.12);
    }
    wp.needsUpdate = true;
  }

  return {
    spawn: { x: 0, y: 0, z: 2 },
    goal: { x: 0, zMax: -97.2, halfWidth: 2.2 },
    plats,
    movers,
    stars,
    updateEnv
  };
}
