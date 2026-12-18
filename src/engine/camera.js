export function createCamera(T, renderer) {
  const cam = new T.PerspectiveCamera(55, 1, 0.1, 500);
  const lookP = new T.Vector3();
  const des = new T.Vector3();
  const targetVec = new T.Vector3();

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    cam.aspect = window.innerWidth / window.innerHeight;
    cam.fov = cam.aspect < 1
      ? Math.min(72, Math.max(55, 55 / Math.max(0.72, cam.aspect)))
      : 55;
    cam.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 100));
  resize();

  function update(pl, yaw, pitch, dt, snap) {
    const cp = Math.cos(pitch);
    const dist = 8.5;
    des.set(
      pl.x + Math.sin(yaw) * cp * dist,
      Math.max(pl.y + 1 + Math.sin(pitch) * dist + 0.5, -1),
      pl.z + Math.cos(yaw) * cp * dist
    );
    const kc = snap ? 1 : 1 - Math.exp(-7 * dt);
    const kl = snap ? 1 : 1 - Math.exp(-10 * dt);
    cam.position.lerp(des, kc);
    targetVec.set(pl.x, pl.y + 1.2, pl.z);
    lookP.lerp(targetVec, kl);
    cam.lookAt(lookP.x, lookP.y + 1.1, lookP.z);
  }

  return { cam, resize, update };
}
