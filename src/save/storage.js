const STORAGE_KEY = 'sugar_island_save_v2';

export const OUTFITS = [
  { id: 'sunny', name: 'Sunny Dress', reqStars: 0, dress: 0xffe27a, ribbon: 0xffb6c9, trail: 0xfff4a8 },
  { id: 'berry', name: 'Berry Pop', reqStars: 15, dress: 0xff8fab, ribbon: 0xfff1d6, trail: 0xffb6c9 },
  { id: 'mint', name: 'Mint Breeze', reqStars: 45, dress: 0x80ed99, ribbon: 0x64dfdf, trail: 0xa8f9ff },
  { id: 'lavender', name: 'Dreamy Star', reqStars: 90, dress: 0xc77dff, ribbon: 0xffd23f, trail: 0xe0aaff },
  { id: 'crown', name: 'Rainbow Royal', reqStars: 160, dress: 0xffbe55, ribbon: 0x72efdd, trail: 0xffe066 }
];

const DEFAULT_SAVE = {
  unlockedUpTo: 1,
  levels: {},
  outfit: 'sunny',
  dailyClearedDate: '',
  settings: {
    showFps: false,
    muted: false,
    sensitivity: 1,
    reducedMotion: false
  }
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('sugar_island_save_v1');
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      levels: parsed && parsed.levels ? { ...parsed.levels } : {},
      settings: {
        ...DEFAULT_SAVE.settings,
        ...(parsed && parsed.settings ? parsed.settings : {})
      }
    };
  } catch (e) {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

export function computeStarRating(gotStars, totalStars, clearTime, parTime) {
  const ratio = totalStars > 0 ? gotStars / totalStars : 1;
  let rating = 1;
  if (ratio >= 0.75) rating = 2;
  if (ratio >= 1 && clearTime <= (parTime || 45) * 1.15) rating = 3;
  return rating;
}

export function getTotalEarnedStars(save) {
  let sum = 0;
  for (const key of Object.keys(save.levels || {})) {
    sum += save.levels[key]?.stars || 0;
  }
  return sum;
}

export function recordLevelClear(save, levelData, gotStars, clearTime) {
  const rating = computeStarRating(gotStars, levelData.stars.length, clearTime, levelData.parTime);
  const prev = save.levels[levelData.id] || { stars: 0, bestTime: null, cleared: false };
  save.levels[levelData.id] = {
    stars: Math.max(prev.stars || 0, rating),
    bestTime: prev.bestTime === null ? clearTime : Math.min(prev.bestTime, clearTime),
    cleared: true
  };
  if (levelData.id >= save.unlockedUpTo && levelData.id < 100) {
    save.unlockedUpTo = levelData.id + 1;
  }
  writeSave(save);
  return { rating, isNewBest: prev.bestTime === null || clearTime < prev.bestTime };
}
