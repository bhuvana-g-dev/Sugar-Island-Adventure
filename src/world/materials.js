export function createMaterials(T) {
  const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o || {}));

  const M = {
    grass: mat(0xa8e6c3),
    rock: mat(0xc4b5f0, { flatShading: true }),
    pink: mat(0xffb6c9),
    cream: mat(0xfff1d6),
    white: mat(0xffffff),
    wood: mat(0xc99568),
    woodD: mat(0xa3774a),
    leaf: mat(0x7bd8a4),
    bush: mat(0x86dcb0),
    trunk: mat(0xd9b48a),
    coral: mat(0xff9bb0),
    skin: mat(0xb07a50),
    hair: mat(0x3b2418),
    dress: mat(0xffe27a),
    shoe: mat(0xfffaf0),
    eye: mat(0x2a1810, { roughness: 0.3 }),
    blush: mat(0xff8fa0),
    gold: mat(0xffd23f, { emissive: 0xffa800, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.2 })
  };

  function mesh(g, m, x = 0, y = 0, z = 0, parent) {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }

  function glowTex(stops) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }

  const glowT = glowTex([
    [0, 'rgba(255,240,150,1)'],
    [0.4, 'rgba(255,210,70,.45)'],
    [1, 'rgba(255,200,60,0)']
  ]);

  function glowSprite(size, opacity) {
    const p = new T.Sprite(
      new T.SpriteMaterial({
        map: glowT,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity
      })
    );
    p.scale.set(size, size, 1);
    return p;
  }

  return { M, mat, mesh, glowTex, glowSprite };
}
