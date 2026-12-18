const $ = id => document.getElementById(id);

let toastTimer = null;
let helpTimer = null;
let fpsEnabled = false;

export function getDebugParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawLevel = params.get('level');
    const level = rawLevel ? parseInt(rawLevel, 10) : 1;
    const fps = params.get('fps') === '1' || params.get('debug') === '1';
    return {
      level: Number.isFinite(level) && level >= 1 ? Math.min(100, level) : 1,
      hasLevelParam: rawLevel !== null,
      fps
    };
  } catch (e) {
    return { level: 1, hasLevelParam: false, fps: false };
  }
}

export function setLevelHeader(levelData, isDaily = false) {
  const el = $('lvl-badge');
  if (!el) return;
  const prefix = isDaily ? '🌞 Daily · ' : '';
  el.textContent = `${prefix}L${levelData.id} · ${levelData.name}`;
}

export function setScore(got, total = 8) {
  $('sc').textContent = `⭐ ${got} / ${total}`;
}

export function setTimer(seconds) {
  const el = $('tm');
  if (el) el.textContent = `⏱ ${seconds.toFixed(1)}s`;
}

export function toast(msg, ms = 2600) {
  const el = $('toast');
  el.textContent = msg;
  el.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = 0;
  }, ms);
}

export function showHelp(ms = 10000) {
  const el = $('help');
  el.style.opacity = 1;
  clearTimeout(helpTimer);
  helpTimer = setTimeout(() => {
    el.style.opacity = 0;
  }, ms);
}

export function setFade(opacity) {
  $('fade').style.opacity = opacity;
}

export function flashCheckpointGlow() {
  const el = $('cp-glow');
  if (!el) return;
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 600);
}

export function setAssistVisible(visible, active = false) {
  const btn = $('assist-btn');
  if (!btn) return;
  btn.hidden = !visible;
  btn.classList.toggle('on', active);
  btn.textContent = active ? '🛡 Assist ON' : '🛡 Assist?';
}

export function showError(message) {
  const errEl = $('err');
  const msgEl = $('err-msg');
  if (msgEl) msgEl.textContent = message;
  if (errEl) errEl.hidden = false;
}

export function initFpsToggle(initialEnabled, onToggle) {
  const btn = $('fps-btn');
  fpsEnabled = !!initialEnabled;

  const sync = () => {
    btn.classList.toggle('on', fpsEnabled);
    btn.setAttribute('aria-pressed', String(fpsEnabled));
    if (!fpsEnabled) btn.textContent = 'FPS';
  };

  sync();
  btn.addEventListener('mousedown', e => e.preventDefault());
  btn.addEventListener('click', () => {
    fpsEnabled = !fpsEnabled;
    sync();
    if (onToggle) onToggle(fpsEnabled);
  });
}

export function setFpsEnabled(enabled) {
  fpsEnabled = !!enabled;
  const btn = $('fps-btn');
  btn.classList.toggle('on', fpsEnabled);
  btn.setAttribute('aria-pressed', String(fpsEnabled));
  if (!fpsEnabled) btn.textContent = 'FPS';
}

export function updateFpsDisplay(fps) {
  if (!fpsEnabled) return;
  $('fps-btn').textContent = `${Math.round(fps)} FPS`;
}

export function bindButtons(onReset, onAssist) {
  const rs = $('rs');
  rs.onmousedown = e => e.preventDefault();
  rs.onclick = onReset;
  const assistBtn = $('assist-btn');
  if (assistBtn) {
    assistBtn.onmousedown = e => e.preventDefault();
    assistBtn.onclick = onAssist;
  }
}
