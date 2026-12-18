import { HANDBUILT_LEVELS } from './handbuilt.js';
import { generateLevel } from './generator.js';

let cachedLevels = null;

export function getAllLevels() {
  if (cachedLevels) return cachedLevels;
  const list = [];
  for (let id = 1; id <= 100; id++) {
    if (HANDBUILT_LEVELS[id]) {
      list.push(HANDBUILT_LEVELS[id]);
    } else {
      list.push(generateLevel(id));
    }
  }
  cachedLevels = list;
  return list;
}

export function getLevelById(id) {
  const num = Math.max(1, Math.min(100, Number(id) || 1));
  return getAllLevels()[num - 1];
}

export function getLevelsForWorld(worldId) {
  const w = Math.max(1, Math.min(10, Number(worldId) || 1));
  return getAllLevels().filter(l => l.world === w);
}

export function getDailyLevelId(date = new Date()) {
  const key = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 100) + 1;
}
