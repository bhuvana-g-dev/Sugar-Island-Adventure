const $ = id => document.getElementById(id);

export function createInput(domElement, { onJump, onReset, onFirstGesture } = {}) {
  const K = {};
  const joy = { x: 0, y: 0 };
  let yaw = 0;
  let pitch = 0.42;
  let camPid = null;
  let camX = 0;
  let camY = 0;
  let joyPid = null;
  let jmpPid = null;
  let touchUI = false;
  let prevPadJump = false;
  let sensMult = 1;

  const joyEl = $('joy');
  const knobEl = $('joy-knob');
  const jmpEl = $('jmp');

  function enableTouchUI() {
    if (touchUI) return;
    touchUI = true;
    $('touch').hidden = false;
    document.body.classList.add('touch-ui');
    $('help').textContent = 'Drag stick to move · Tap ▲ to jump · Drag screen to look';
    $('rs').textContent = '↻ Restart';
  }

  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    enableTouchUI();
  }

  function setJoy(cx, cy) {
    const r = joyEl.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height / 2;
    const maxR = r.width * 0.36;
    let dx = cx - ox;
    let dy = cy - oy;
    let d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx *= maxR / d;
      dy *= maxR / d;
      d = maxR;
    }
    knobEl.style.transform = `translate(${dx}px,${dy}px)`;
    const n = d / maxR;
    if (n < 0.12) {
      joy.x = 0;
      joy.y = 0;
    } else {
      const s = (n - 0.12) / 0.88;
      joy.x = (dx / d) * s;
      joy.y = -(dy / d) * s;
    }
  }

  function resetJoy() {
    joyPid = null;
    joy.x = 0;
    joy.y = 0;
    joyEl.classList.remove('active');
    knobEl.style.transform = '';
  }

  function resetInputs() {
    for (const k in K) K[k] = false;
    camPid = null;
    jmpPid = null;
    jmpEl.classList.remove('active');
    resetJoy();
  }

  window.addEventListener('keydown', e => {
    if (onFirstGesture) onFirstGesture();
    K[e.code] = true;
    if (/^(Space|Arrow)/.test(e.code)) e.preventDefault();
    if (e.code === 'Space' && !e.repeat && onJump) onJump();
    if (e.code === 'KeyR' && onReset) onReset();
  });

  window.addEventListener('keyup', e => {
    K[e.code] = false;
  });

  window.addEventListener('blur', resetInputs);

  window.addEventListener(
    'pointerdown',
    e => {
      if (onFirstGesture) onFirstGesture();
      if (e.pointerType === 'touch') enableTouchUI();
    },
    { passive: true }
  );

  domElement.addEventListener('pointerdown', e => {
    if (camPid !== null) return;
    camPid = e.pointerId;
    camX = e.clientX;
    camY = e.clientY;
    try {
      domElement.setPointerCapture(e.pointerId);
    } catch (err) {}
  });

  const endCam = e => {
    if (e.pointerId === camPid) camPid = null;
  };
  domElement.addEventListener('pointerup', endCam);
  domElement.addEventListener('pointercancel', endCam);
  domElement.addEventListener('lostpointercapture', endCam);
  domElement.addEventListener('pointermove', e => {
    if (e.pointerId !== camPid) return;
    const dx = e.clientX - camX;
    const dy = e.clientY - camY;
    camX = e.clientX;
    camY = e.clientY;
    const sens = (e.pointerType === 'touch' ? 0.0075 : 0.006) * sensMult;
    yaw -= dx * sens;
    pitch = Math.min(1.1, Math.max(0.15, pitch + dy * 0.0045 * sensMult));
  });

  joyEl.addEventListener('pointerdown', e => {
    e.stopPropagation();
    e.preventDefault();
    enableTouchUI();
    if (onFirstGesture) onFirstGesture();
    if (joyPid !== null) return;
    joyPid = e.pointerId;
    joyEl.classList.add('active');
    try {
      joyEl.setPointerCapture(e.pointerId);
    } catch (err) {}
    setJoy(e.clientX, e.clientY);
  });

  joyEl.addEventListener('pointermove', e => {
    if (e.pointerId === joyPid) setJoy(e.clientX, e.clientY);
  });

  const endJoy = e => {
    if (e.pointerId === joyPid) resetJoy();
  };
  joyEl.addEventListener('pointerup', endJoy);
  joyEl.addEventListener('pointercancel', endJoy);
  joyEl.addEventListener('lostpointercapture', endJoy);

  jmpEl.addEventListener('pointerdown', e => {
    e.stopPropagation();
    e.preventDefault();
    enableTouchUI();
    if (onFirstGesture) onFirstGesture();
    jmpPid = e.pointerId;
    jmpEl.classList.add('active');
    if (onJump) onJump();
    try {
      jmpEl.setPointerCapture(e.pointerId);
    } catch (err) {}
  });

  const endJmp = e => {
    if (e.pointerId === jmpPid) {
      jmpPid = null;
      jmpEl.classList.remove('active');
    }
  };
  jmpEl.addEventListener('pointerup', endJmp);
  jmpEl.addEventListener('pointercancel', endJmp);
  jmpEl.addEventListener('lostpointercapture', endJmp);

  function pollGamepad(dt) {
    let gx = 0;
    let gy = 0;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : null;
      const pad = pads && Array.from(pads).find(Boolean);
      if (pad) {
        const ax0 = Math.abs(pad.axes[0] || 0) > 0.15 ? pad.axes[0] : 0;
        const ax1 = Math.abs(pad.axes[1] || 0) > 0.15 ? -pad.axes[1] : 0;
        const rx = Math.abs(pad.axes[2] || 0) > 0.18 ? pad.axes[2] : 0;
        gx = ax0;
        gy = ax1;
        yaw -= rx * 2.0 * dt;
        const padJump = !!(pad.buttons[0] && pad.buttons[0].pressed);
        if (padJump && !prevPadJump && onJump) onJump();
        prevPadJump = padJump;
      } else {
        prevPadJump = false;
      }
    } catch (e) {}
    return { gx, gy };
  }

  function update(dt) {
    yaw += ((K.KeyE ? 1 : 0) - (K.KeyQ ? 1 : 0)) * 1.8 * dt;
    const { gx, gy } = pollGamepad(dt);
    const kx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0);
    const kz = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0);
    return {
      ix: Math.max(-1, Math.min(1, kx + joy.x + gx)),
      iz: Math.max(-1, Math.min(1, kz + joy.y + gy)),
      walk: !!(K.ShiftLeft || K.ShiftRight),
      yaw,
      pitch
    };
  }

  function resetCamera() {
    yaw = 0;
  }

  return {
    update,
    resetInputs,
    resetCamera,
    setSensitivity: v => { sensMult = Math.max(0.4, Math.min(2.2, Number(v) || 1)); },
    get yaw() {
      return yaw;
    },
    get pitch() {
      return pitch;
    }
  };
}
