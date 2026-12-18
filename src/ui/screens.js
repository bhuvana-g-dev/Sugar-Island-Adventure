import { WORLD_THEMES, getTheme } from '../world/themes.js';
import { getLevelsForWorld, getDailyLevelId } from '../levels/index.js';
import { OUTFITS, getTotalEarnedStars, writeSave } from '../save/storage.js';

const $ = id => document.getElementById(id);

// Normalized winding S-curve positions (x%, y%) bottom-to-top or top-to-bottom like the reference map
// Placing 1 at top-right -> winding S-curve down through 10 so it scrolls naturally on phones & desktop
const NODE_COORDS = [
  { x: 74, y: 10 }, // 1
  { x: 34, y: 18 }, // 2
  { x: 24, y: 29 }, // 3
  { x: 54, y: 37 }, // 4
  { x: 26, y: 47 }, // 5
  { x: 64, y: 56 }, // 6
  { x: 76, y: 67 }, // 7
  { x: 38, y: 74 }, // 8
  { x: 26, y: 84 }, // 9
  { x: 62, y: 92 }  // 10 (Boss)
];

function buildSmoothSvgPath(pts) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midY = (p0.y + p1.y) / 2;
    d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function renderWorldDecorSvg(theme) {
  const m = theme.map;
  const pt = m.propType;

  // Shared pond + soft hills + path silhouette matching the reference map style
  let decor = `
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${m.bgTop}" />
        <stop offset="100%" stop-color="${m.bgBot}" />
      </linearGradient>
    </defs>
    <rect width="400" height="720" fill="url(#bgGrad)" />
    <!-- Soft layered hills -->
    <path d="M0,120 Q75,90 120,160 T0,240 Z" fill="${m.hill}" opacity="0.55"/>
    <path d="M400,260 Q310,235 280,310 T400,390 Z" fill="${m.hill}" opacity="0.55"/>
    <path d="M0,510 Q95,480 130,565 T0,660 Z" fill="${m.hill}" opacity="0.55"/>
    <!-- Water pools -->
    <ellipse cx="30" cy="48" rx="68" ry="44" fill="${m.water}" stroke="${m.pathEdge}" stroke-width="5"/>
    <ellipse cx="378" cy="300" rx="74" ry="52" fill="${m.water}" stroke="${m.pathEdge}" stroke-width="5"/>
    <ellipse cx="370" cy="675" rx="64" ry="40" fill="${m.water}" stroke="${m.pathEdge}" stroke-width="5"/>
  `;

  // World-specific props in the map background
  if (pt === 'meadow' || pt === 'beach') {
    const leaf = pt === 'beach' ? '#4ad9b0' : '#4fa83b';
    const trunk = '#6b4628';
    const spots = [
      [212, 118, 1], [35, 290, 0.9], [312, 232, 1.15],
      [224, 520, 0.95], [70, 620, 1], [335, 515, 0.9]
    ];
    for (const [tx, ty, s] of spots) {
      decor += `
        <g transform="translate(${tx},${ty}) scale(${s})">
          <rect x="-4" y="0" width="8" height="24" rx="3" fill="${trunk}"/>
          <polygon points="0,-34 -22,6 22,6" fill="${leaf}"/>
          <polygon points="0,-46 -17,-12 17,-12" fill="${leaf}" opacity="0.9"/>
        </g>`;
    }
    // Cute spotted mushrooms & rocks
    decor += `
      <circle cx="352" cy="70" r="8" fill="#ff5e78"/><circle cx="350" cy="68" r="2" fill="#fff"/><circle cx="356" cy="70" r="2" fill="#fff"/>
      <circle cx="176" cy="398" r="9" fill="#ff5e78"/><circle cx="174" cy="396" r="2.2" fill="#fff"/><circle cx="180" cy="399" r="2" fill="#fff"/>
      <polygon points="154,194 172,182 184,196 168,208" fill="#f3eee6" stroke="#d1c8ba" stroke-width="2"/>
      <polygon points="344,588 362,576 376,592 358,604" fill="#f3eee6" stroke="#d1c8ba" stroke-width="2"/>
    `;
  } else if (pt === 'crystal' || pt === 'neon') {
    const c1 = pt === 'neon' ? '#ff6ec7' : '#72efdd';
    const c2 = pt === 'neon' ? '#48bfe3' : '#c77dff';
    for (const [cx, cy] of [[210, 120], [330, 220], [50, 320], [230, 520], [85, 620]]) {
      decor += `
        <polygon points="${cx},${cy - 28} ${cx - 12},${cy + 8} ${cx + 12},${cy + 8}" fill="${c1}" opacity="0.88"/>
        <polygon points="${cx + 10},${cy - 18} ${cx + 2},${cy + 10} ${cx + 20},${cy + 10}" fill="${c2}" opacity="0.85"/>
      `;
    }
  } else if (pt === 'volcano') {
    for (const [vx, vy] of [[210, 130], [325, 225], [220, 520], [72, 625]]) {
      decor += `
        <polygon points="${vx},${vy - 30} ${vx - 24},${vy + 14} ${vx + 24},${vy + 14}" fill="#59313b"/>
        <ellipse cx="${vx}" cy="${vy - 26}" rx="9" ry="4" fill="#ff7a59"/>
      `;
    }
  } else if (pt === 'glacier') {
    for (const [gx, gy] of [[215, 135], [325, 230], [55, 315], [225, 520], [75, 625]]) {
      decor += `
        <polygon points="${gx},${gy - 28} ${gx - 18},${gy + 10} ${gx + 18},${gy + 10}" fill="#f2c99b"/>
        <circle cx="${gx}" cy="${gy - 30}" r="14" fill="#ffa6c9"/>
      `;
    }
  } else {
    // Cloud, lagoon, storm, citadel soft decorative puffs/stars
    for (const [cx, cy] of [[215, 120], [325, 225], [55, 310], [225, 525], [75, 625]]) {
      decor += `
        <circle cx="${cx}" cy="${cy}" r="16" fill="#ffffff" opacity="0.72"/>
        <circle cx="${cx - 13}" cy="${cy + 4}" r="11" fill="#ffffff" opacity="0.72"/>
        <circle cx="${cx + 13}" cy="${cy + 4}" r="11" fill="#ffffff" opacity="0.72"/>
      `;
    }
  }

  // Winding dirt/pastel path connecting the 10 level nodes
  const svgPts = NODE_COORDS.map(n => ({ x: (n.x / 100) * 400, y: (n.y / 100) * 720 }));
  const pathD = buildSmoothSvgPath(svgPts);
  decor += `
    <path d="${pathD}" fill="none" stroke="${m.pathEdge}" stroke-width="34" stroke-linecap="round"/>
    <path d="${pathD}" fill="none" stroke="${m.path}" stroke-width="26" stroke-linecap="round"/>
  `;

  return decor;
}

function starIconsHtml(earned, locked) {
  let html = '<div class="node-stars">';
  for (let i = 1; i <= 3; i++) {
    const filled = !locked && i <= earned;
    html += `<span class="nstar ${filled ? 'on' : ''}">★</span>`;
  }
  html += '</div>';
  return html;
}

export function createScreens({ save, onPlayLevel, onReplay, onNextLevel, onOutfitChange, onSettingsChange }) {
  let activeWorld = 1;
  let lastClearInfo = null;

  function renderWorldMap(worldId = activeWorld) {
    activeWorld = Math.max(1, Math.min(10, worldId));
    const theme = getTheme(activeWorld);
    const levels = getLevelsForWorld(activeWorld);
    const totalStars = getTotalEarnedStars(save);
    const dailyId = getDailyLevelId();

    $('map-total-stars').textContent = `⭐ ${totalStars} / 300`;
    $('map-world-title').textContent = `World ${activeWorld}: ${theme.name}`;
    $('map-world-sub').textContent = theme.subtitle;
    $('map-prev').disabled = activeWorld <= 1;
    $('map-next').disabled = activeWorld >= 10;

    // World pills 1..10
    const pillsEl = $('map-world-pills');
    pillsEl.innerHTML = '';
    for (const w of WORLD_THEMES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `wpill ${w.id === activeWorld ? 'active' : ''}`;
      btn.textContent = `${w.id}`;
      btn.title = w.name;
      const firstInWorld = (w.id - 1) * 10 + 1;
      if (firstInWorld > save.unlockedUpTo) btn.classList.add('locked');
      btn.onclick = () => renderWorldMap(w.id);
      pillsEl.appendChild(btn);
    }

    // Winding map SVG + nodes
    const svgEl = $('map-svg');
    svgEl.innerHTML = renderWorldDecorSvg(theme);

    const nodesEl = $('map-nodes');
    nodesEl.innerHTML = '';

    levels.forEach((lvl, idx) => {
      const coord = NODE_COORDS[idx];
      const rec = save.levels[lvl.id] || { stars: 0, cleared: false };
      const unlocked = lvl.id <= save.unlockedUpTo;
      const isBoss = lvl.id % 10 === 0;
      const isCurrent = lvl.id === save.unlockedUpTo;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `map-node ${unlocked ? 'open' : 'locked'} ${isBoss ? 'boss' : ''} ${isCurrent ? 'current' : ''}`;
      btn.style.left = `${coord.x}%`;
      btn.style.top = `${coord.y}%`;
      btn.style.setProperty('--node-bg', theme.map.node);
      btn.style.setProperty('--node-bd', theme.map.nodeBorder);
      btn.title = unlocked ? `Level ${lvl.id}: ${lvl.name}` : `Locked — clear Level ${lvl.id - 1} first`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        ${starIconsHtml(rec.stars || 0, !unlocked)}
        <span class="node-num">${unlocked ? lvl.id : '🔒'}</span>
        ${isBoss ? '<span class="node-boss">BOSS</span>' : ''}
      `;
      if (unlocked) {
        btn.onclick = () => {
          hideMap();
          onPlayLevel(lvl.id, { isDaily: false });
        };
      }
      nodesEl.appendChild(btn);
    });

    $('map-daily').textContent = `🌞 Daily #${dailyId}`;
    $('map-daily').onclick = () => {
      hideMap();
      onPlayLevel(dailyId, { isDaily: true });
    };
  }

  function showMap(worldId) {
    if (worldId) activeWorld = worldId;
    renderWorldMap(activeWorld);
    $('map-screen').hidden = false;
  }

  function hideMap() {
    $('map-screen').hidden = true;
  }

  function renderOutfits() {
    const totalStars = getTotalEarnedStars(save);
    const list = $('outfit-list');
    list.innerHTML = '';
    for (const o of OUTFITS) {
      const unlocked = totalStars >= o.reqStars;
      const active = save.outfit === o.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `outfit-card ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}`;
      card.disabled = !unlocked;
      const hex = '#' + o.dress.toString(16).padStart(6, '0');
      card.innerHTML = `
        <span class="swatch" style="background:${hex}"></span>
        <span class="oname">${o.name}</span>
        <span class="oreq">${unlocked ? (active ? 'Equipped' : 'Select') : `⭐ ${o.reqStars}`}</span>
      `;
      if (unlocked) {
        card.onclick = () => {
          save.outfit = o.id;
          writeSave(save);
          onOutfitChange(o);
          renderOutfits();
        };
      }
      list.appendChild(card);
    }
  }

  function syncSettingsUI() {
    $('set-mute').checked = !!save.settings.muted;
    $('set-motion').checked = !!save.settings.reducedMotion;
    $('set-fps').checked = !!save.settings.showFps;
    $('set-sens').value = String(save.settings.sensitivity ?? 1);
  }

  function showWinCard({ levelData, got, total, clearTime, rating, isDaily }) {
    lastClearInfo = { levelId: levelData.id, clearTime: Math.round(clearTime), rating };
    $('win-title').textContent = isDaily ? '🌞 Daily Challenge Clear!' : `🎉 Level ${levelData.id} Clear!`;
    $('win-stars').textContent = '★'.repeat(rating) + '☆'.repeat(3 - rating);
    $('wt').textContent = `${levelData.name} · ⭐ ${got}/${total} · ⏱ ${clearTime.toFixed(1)}s (Par ${levelData.parTime}s)`;
    $('next-lvl').hidden = levelData.id >= 100 || isDaily;
    $('win').hidden = false;
  }

  function hideWinCard() {
    $('win').hidden = true;
  }

  // Bind modal buttons
  $('map-prev').onclick = () => renderWorldMap(activeWorld - 1);
  $('map-next').onclick = () => renderWorldMap(activeWorld + 1);
  $('map-close').onclick = hideMap;
  $('open-map').onclick = () => showMap();
  $('win-map').onclick = () => {
    hideWinCard();
    showMap(activeWorld);
  };
  $('next-lvl').onclick = () => {
    hideWinCard();
    onNextLevel();
  };
  $('again').onclick = () => {
    hideWinCard();
    onReplay();
  };

  $('win-share').onclick = async () => {
    if (!lastClearInfo) return;
    const text = `I cleared Level ${lastClearInfo.levelId} in Sugar Island Adventure in ${lastClearInfo.clearTime}s with ${'⭐'.repeat(lastClearInfo.rating)}!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Sugar Island Adventure', text });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        $('win-share').textContent = '✓ Copied!';
        setTimeout(() => { $('win-share').textContent = '📤 Share'; }, 1800);
        return;
      }
    } catch (e) {}
    $('wt').textContent = text;
  };

  $('map-outfits').onclick = () => {
    renderOutfits();
    $('outfit-modal').hidden = false;
  };
  $('outfit-close').onclick = () => { $('outfit-modal').hidden = true; };

  $('map-settings').onclick = () => {
    syncSettingsUI();
    $('settings-modal').hidden = false;
  };
  $('settings-close').onclick = () => { $('settings-modal').hidden = true; };

  const applySettings = () => {
    save.settings.muted = $('set-mute').checked;
    save.settings.reducedMotion = $('set-motion').checked;
    save.settings.showFps = $('set-fps').checked;
    save.settings.sensitivity = Number($('set-sens').value) || 1;
    writeSave(save);
    onSettingsChange(save.settings);
  };
  $('set-mute').onchange = applySettings;
  $('set-motion').onchange = applySettings;
  $('set-fps').onchange = applySettings;
  $('set-sens').oninput = applySettings;

  return {
    showMap,
    hideMap,
    showWinCard,
    hideWinCard,
    setActiveWorld: w => { activeWorld = w; }
  };
}
