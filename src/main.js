import { PHYSICS, createSimState, stepPhysics } from './engine/physics.js';
import { createCamera } from './engine/camera.js';
import { createInput } from './engine/input.js';
import { createMaterials } from './world/materials.js';
import { createMili } from './world/player.js';
import { buildLevelScene } from './world/builder.js';
import { getTheme } from './world/themes.js';
import { getLevelById } from './levels/index.js';
import {
  OUTFITS,
  loadSave,
  writeSave,
  recordLevelClear
} from './save/storage.js';
import {
  unlockAudio,
  setMuted,
  tone,
  playJump,
  playCheckpoint,
  playKey,
  playFall,
  playStar,
  playWin
} from './audio/sound.js';
import {
  getDebugParams,
  setLevelHeader,
  setScore,
  setTimer,
  toast,
  showHelp,
  setFade,
  flashCheckpointGlow,
  setAssistVisible,
  showError,
  initFpsToggle,
  setFpsEnabled,
  updateFpsDisplay,
  bindButtons
} from './ui/hud.js';
import { createScreens } from './ui/screens.js';

function boot() {
  const T = window.THREE;
  if (!T) {
    showError('Could not load the 3D engine (Three.js). Please check your connection and refresh.');
    return;
  }

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true });
  } catch (e) {
    showError('WebGL is not available on this device or browser.');
    return;
  }

  let currentPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(currentPixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  document.body.prepend(renderer.domElement);

  const scene = new T.Scene();
  const camera = createCamera(T, renderer);

  const hemi = new T.HemisphereLight(0xe6f6ff, 0xd8f0c8, 0.8);
  const sun = new T.DirectionalLight(0xfff0cf, 0.95);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -24;
  sc.right = sc.top = 24;
  sc.near = 1;
  sc.far = 90;
  sun.shadow.bias = -0.0006;
  scene.add(hemi, sun, sun.target);

  const materials = createMaterials(T);
  const mili = createMili(T, scene, materials);

  const save = loadSave();
  setMuted(save.settings.muted);

  const equippedOutfit = OUTFITS.find(o => o.id === save.outfit) || OUTFITS[0];
  mili.setOutfit(equippedOutfit);

  const debug = getDebugParams();
  const initialFps = debug.fps || save.settings.showFps;
  initFpsToggle(initialFps, enabled => {
    save.settings.showFps = enabled;
    writeSave(save);
  });

  const pops = [];
  let clock = 0;
  let snap = true;
  let currentLevelData = null;
  let builtLevel = null;
  let sim = null;
  let runTime = 0;
  let currentIsDaily = false;
  let assistActive = false;
  let lowFpsStreak = 0;

  const input = createInput(renderer.domElement, {
    onFirstGesture: unlockAudio,
    onJump: () => {
      if (!sim) return;
      sim.jb = PHYSICS.jumpBuffer;
      tone(1, 0.01, 'sine', 0.0001);
    },
    onReset: () => {
      if (currentLevelData) loadLevel(currentLevelData.id, { isDaily: currentIsDaily, assist: assistActive });
    }
  });
  input.setSensitivity(save.settings.sensitivity);

  const screens = createScreens({
    save,
    onPlayLevel: (id, opts) => loadLevel(id, opts),
    onReplay: () => {
      if (currentLevelData) loadLevel(currentLevelData.id, { isDaily: currentIsDaily, assist: assistActive });
    },
    onNextLevel: () => {
      if (currentLevelData && currentLevelData.id < 100) {
        loadLevel(currentLevelData.id + 1, { isDaily: false });
      }
    },
    onOutfitChange: outfit => mili.setOutfit(outfit),
    onSettingsChange: settings => {
      setMuted(settings.muted);
      setFpsEnabled(settings.showFps);
      input.setSensitivity(settings.sensitivity);
    }
  });

  function clearPops() {
    for (const p of pops) scene.remove(p.sp);
    pops.length = 0;
  }

  function loadLevel(levelId, { isDaily = false, assist = false } = {}) {
    if (builtLevel) {
      builtLevel.dispose();
      builtLevel = null;
    }
    clearPops();

    currentLevelData = getLevelById(levelId);
    currentIsDaily = isDaily;
    assistActive = assist;
    const theme = getTheme(currentLevelData.world);
    hemi.color.setHex(theme.hemiTop);
    hemi.groundColor.setHex(theme.hemiBot);
    sun.color.setHex(theme.sun);

    builtLevel = buildLevelScene(T, scene, currentLevelData, materials);
    sim = createSimState({
      spawn: currentLevelData.spawn,
      plats: currentLevelData.platforms,
      hazards: currentLevelData.hazards,
      zones: currentLevelData.zones,
      keys: currentLevelData.keys,
      gates: currentLevelData.gates,
      stars: currentLevelData.stars,
      goal: currentLevelData.goal,
      abilities: currentLevelData.abilities,
      assist: assistActive
    });

    runTime = 0;
    snap = true;
    input.resetCamera();
    input.resetInputs();
    screens.hideWinCard();
    screens.setActiveWorld(currentLevelData.world);
    setFade(0);
    setLevelHeader(currentLevelData, isDaily);
    setScore(0, sim.stars.length);
    setTimer(0);
    setAssistVisible(assistActive, assistActive);

    const msg = currentLevelData.tutorial || `Level ${currentLevelData.id}: ${currentLevelData.name}`;
    toast(msg, 4200);
    showHelp(9000);
  }

  bindButtons(
    () => {
      if (currentLevelData) loadLevel(currentLevelData.id, { isDaily: currentIsDaily, assist: assistActive });
    },
    () => {
      assistActive = !assistActive;
      if (sim) sim.assist = assistActive;
      setAssistVisible(true, assistActive);
      toast(assistActive ? 'Assist enabled: slower hazards & movers!' : 'Assist disabled', 2400);
    }
  );

  const hooks = {
    onRespawn: () => setFade(0),
    onJump: (bounce, isDouble) => playJump(bounce, isDouble),
    onCheckpoint: () => {
      flashCheckpointGlow();
      toast('Checkpoint reached!', 2000);
      playCheckpoint();
    },
    onKey: () => {
      toast('Key collected — gate opened!', 2400);
      playKey();
    },
    onFall: (isHit, falls) => {
      setFade(1);
      playFall(isHit);
      if (falls >= 3 && !assistActive) {
        setAssistVisible(true, false);
        toast('Need a breather? Tap 🛡 Assist to slow hazards.', 3200);
      }
    },
    onStar: (s, got) => {
      setScore(got, sim.stars.length);
      playStar();
      const sp = materials.glowSprite(0.5, 1);
      sp.position.set(s.x, s.y, s.z);
      scene.add(sp);
      pops.push({ sp, t: 0 });
    },
    onWin: got => {
      input.resetInputs();
      const { rating } = recordLevelClear(save, currentLevelData, got, runTime);
      if (currentIsDaily) {
        save.dailyClearedDate = new Date().toISOString().slice(0, 10);
        writeSave(save);
      }
      playWin(builtLevel.theme.scale);
      screens.showWinCard({
        levelData: currentLevelData,
        got,
        total: sim.stars.length,
        clearTime: runTime,
        rating,
        isDaily: currentIsDaily
      });
    }
  };

  // Start on requested ?level=N or player's latest unlocked level (Level 1 on fresh load)
  const startId = debug.hasLevelParam ? debug.level : 1;
  loadLevel(startId, { isDaily: false });
  if (!debug.hasLevelParam && save.unlockedUpTo > 1) {
    screens.showMap(Math.ceil(save.unlockedUpTo / 10));
  }

  let last = performance.now();
  let fpsFrames = 0;
  let fpsAccum = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = (now - last) / 1000;
    const dt = Math.min(rawDt, 0.05);
    last = now;
    clock += dt;

    fpsFrames++;
    fpsAccum += rawDt;
    if (fpsAccum >= 0.5) {
      const fps = fpsFrames / fpsAccum;
      updateFpsDisplay(fps);
      if (fps < 38) {
        lowFpsStreak++;
        if (lowFpsStreak >= 3 && currentPixelRatio > 1) {
          currentPixelRatio = 1;
          renderer.setPixelRatio(1);
          renderer.shadowMap.enabled = false;
        }
      } else {
        lowFpsStreak = 0;
      }
      fpsFrames = 0;
      fpsAccum = 0;
    }

    if (sim && builtLevel) {
      const ctrl = input.update(dt);
      if (sim.state === 'play') {
        runTime += dt;
        setTimer(runTime);
      }
      const n = Math.ceil(dt / (1 / 90));
      const subDt = dt / n;
      for (let i = 0; i < n; i++) {
        stepPhysics(sim, ctrl, subDt, hooks);
      }

      mili.animate(sim.pl, sim.state, ctrl.yaw, clock, dt);
      builtLevel.syncWithSim(sim, clock, dt, save.settings.reducedMotion);

      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.t += dt;
        const k = p.t / 0.45;
        p.sp.scale.set(0.5 + k * 3, 0.5 + k * 3, 1);
        p.sp.material.opacity = Math.max(0, 1 - k);
        if (k >= 1) {
          scene.remove(p.sp);
          pops.splice(i, 1);
        }
      }

      camera.update(sim.pl, ctrl.yaw, ctrl.pitch, dt, snap);
      snap = false;

      sun.position.set(sim.pl.x + 12, sim.pl.y + 26, sim.pl.z + 10);
      sun.target.position.set(sim.pl.x, sim.pl.y, sim.pl.z);
    }

    renderer.render(scene, camera.cam);
  }

  requestAnimationFrame(frame);
}

try {
  boot();
} catch (err) {
  showError(`Game startup error: ${err && err.message ? err.message : err}`);
}
