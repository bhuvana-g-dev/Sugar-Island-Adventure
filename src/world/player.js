import { angleDelta } from '../engine/physics.js';

export function createMili(T, scene, { M, mesh }) {
  const PI = Math.PI;
  const C = new T.Group();
  const P = new T.Group();
  scene.add(C);
  C.add(P);

  const sph = (r, m, x, y, z, sx = 1, sy = 1, sz = 1, par = P) => {
    const o = mesh(new T.SphereGeometry(r, 16, 12), m, x, y, z, par);
    o.scale.set(sx, sy, sz);
    return o;
  };
  const cyl = (a, b, h, m, x, y, z, par = P) =>
    mesh(new T.CylinderGeometry(a, b, h, 12), m, x, y, z, par);

  function leg(s) {
    const g = new T.Group();
    g.position.set(s * 0.11, 0.36, 0);
    P.add(g);
    cyl(0.055, 0.05, 0.16, M.skin, 0, -0.08, 0, g);
    cyl(0.062, 0.062, 0.12, M.white, 0, -0.22, 0, g);
    sph(0.1, M.shoe, 0, -0.27, 0.04, 1, 0.7, 1.5, g);
    sph(0.04, M.dress, 0, -0.22, 0.1, 1.6, 0.6, 1, g);
    return g;
  }

  function arm(s) {
    const g = new T.Group();
    g.position.set(s * 0.2, 0.9, 0);
    P.add(g);
    cyl(0.04, 0.04, 0.2, M.skin, 0, -0.1, 0, g);
    sph(0.055, M.skin, 0, -0.22, 0, 1, 1, 1, g);
    return g;
  }

  const legL = leg(-1);
  const legR = leg(1);
  const armL = arm(-1);
  const armR = arm(1);

  cyl(0.17, 0.34, 0.38, M.dress, 0, 0.55, 0, P);
  cyl(0.15, 0.17, 0.2, M.dress, 0, 0.84, 0);
  cyl(0.07, 0.07, 0.1, M.skin, 0, 0.97, 0);
  mesh(new T.TorusGeometry(0.13, 0.03, 8, 16), M.white, 0, 0.95, 0, P).rotation.x = PI / 2;

  for (let i = 0; i < 14; i++) {
    const y = 0.4 + (((i * 37) % 10) / 10) * 0.3;
    const r = 0.34 - ((y - 0.36) / 0.38) * 0.17;
    const a = i * 2.4;
    sph(0.022, M.white, Math.cos(a) * (r + 0.005), y, Math.sin(a) * (r + 0.005));
  }

  sph(0.3, M.skin, 0, 1.2, 0, 1, 0.95, 0.95);
  const eyeL = sph(0.058, M.eye, -0.11, 1.2, 0.262, 1, 1.25, 0.6);
  const eyeR = sph(0.058, M.eye, 0.11, 1.2, 0.262, 1, 1.25, 0.6);
  sph(0.018, M.white, -0.1, 1.225, 0.31);
  sph(0.018, M.white, 0.12, 1.225, 0.31);
  sph(0.045, M.blush, -0.19, 1.12, 0.2, 1, 0.7, 0.3);
  sph(0.045, M.blush, 0.19, 1.12, 0.2, 1, 0.7, 0.3);
  mesh(new T.TorusGeometry(0.04, 0.009, 6, 12, PI), M.eye, 0, 1.1, 0.286, P).rotation.z = PI;
  sph(0.31, M.hair, 0, 1.25, -0.05, 1, 0.97, 1);
  [-0.14, 0, 0.14].forEach((x, i) =>
    sph(0.11, M.hair, x, 1.43 + (i === 1 ? 0.02 : 0), 0.2, 1, 0.6, 0.8)
  );

  const pony = new T.Group();
  pony.position.set(0, 1.45, -0.27);
  P.add(pony);
  sph(0.05, M.pink, 0, 0, 0, 1, 1, 1, pony);
  sph(0.1, M.hair, 0, 0.02, -0.03, 1, 1, 1, pony);
  sph(0.1, M.hair, 0, -0.14, -0.08, 1, 2.2, 1, pony);

  const clip = new T.Group();
  clip.position.set(0.27, 1.33, 0.02);
  clip.rotation.y = PI / 2;
  P.add(clip);
  for (let i = 0; i < 5; i++) {
    const a = (i * PI * 2) / 5;
    sph(0.035, M.pink, Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0, 1, 1, 1, clip);
  }
  sph(0.03, M.white, 0, 0, 0.01, 1, 1, 1, clip);

  sph(0.17, M.pink, 0, 0.86, -0.2, 0.9, 1.1, 0.6);
  for (const s of [-1, 1]) {
    mesh(new T.BoxGeometry(0.035, 0.035, 0.3), M.pink, s * 0.09, 0.96, -0.06, P);
    mesh(new T.BoxGeometry(0.035, 0.22, 0.03), M.pink, s * 0.09, 0.84, 0.155, P);
  }

  function animate(pl, state, yaw, clock, dt) {
    const hs = Math.hypot(pl.vx, pl.vz);
    const s = Math.min(hs / 7, 1);
    const t = clock;
    pl.landT = Math.max(0, pl.landT - dt);
    pl.collT = Math.max(0, pl.collT - dt);

    let lL = 0;
    let lR = 0;
    let aL = 0;
    let aR = 0;
    let zA = 0.15;
    let pn = 0.25;
    let by = 0;

    if (state === 'win') {
      const w = Math.abs(Math.sin(t * 5));
      by = w * 0.4;
      aL = aR = -2.8;
      zA = 0.55;
      pn = 0.5 + w * 0.5;
      pl.face += angleDelta(yaw - pl.face) * Math.min(1, 6 * dt);
    } else if (pl.collT > 0) {
      aL = aR = -2.6;
      zA = 0.4;
      by = Math.sin((pl.collT / 0.5) * PI) * 0.2;
    } else if (!pl.ground) {
      if (pl.vy > 0) {
        aL = aR = -2.3;
        lL = -0.6;
        lR = 0.5;
        zA = 0.3;
      } else {
        zA = 1.1;
        lL = 0.3;
        lR = -0.3;
        aL = aR = -0.4;
        pn = 0.5;
      }
    } else {
      const f = t * (6 + s * 9);
      const w = Math.abs(Math.sin(f));
      lL = Math.sin(f) * 0.9 * s;
      lR = -lL;
      aL = -lL;
      aR = lL;
      by = w * 0.07 * s;
      pn = 0.25 + w * 0.35 * s;
    }

    legL.rotation.x = lL;
    legR.rotation.x = lR;
    armL.rotation.x = aL;
    armR.rotation.x = aR;
    armL.rotation.z = -zA;
    armR.rotation.z = zA;
    pony.rotation.x = pn;

    const q = pl.landT / 0.15;
    P.scale.set(
      1 + q * 0.12,
      1 - q * 0.15 + (pl.ground && hs < 0.5 ? Math.sin(t * 2.2) * 0.012 : 0),
      1 + q * 0.12
    );
    const bl = t % 3.6 > 3.48 ? 0.1 : 1;
    eyeL.scale.y = eyeR.scale.y = 1.25 * bl;
    C.position.set(pl.x, pl.y + by, pl.z);
    P.rotation.y = pl.face;
  }

  function setOutfit(outfit) {
    if (!outfit) return;
    M.dress.color.setHex(outfit.dress);
    M.pink.color.setHex(outfit.ribbon);
  }

  return { animate, setOutfit };
}
