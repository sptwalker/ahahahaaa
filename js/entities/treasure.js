// js/entities/treasure.js

import { TreasureType } from '../game-state.js';

function getWidth() { return window.innerWidth || 800; }
function getHeight() { return window.innerHeight || 600; }

export function createTreasure(type, x, y) {
  const W = getWidth();
  const H = getHeight();
  return {
    type: TreasureType[type] || TreasureType.SHELL,
    rawType: type,
    x: x !== undefined ? x : Math.random() * (W - 64) + 32,
    y: y !== undefined ? y : Math.random() * (H * 0.6),
    w: 32,
    h: 32,
    collected: false,
    bobOffset: Math.random() * Math.PI * 2
  };
}

export function spawnTreasures(chapter, count = 15) {
  const treasures = [];
  const H = getHeight();
  const chapterConfig = {
    1: ['SHELL', 'STAR'],
    2: ['SHELL', 'STAR', 'PEARL'],
    3: ['PEARL', 'BIG_SHELL'],
    4: ['PEARL', 'BIG_SHELL'],
    5: ['PEARL', 'BIG_SHELL', 'DRAGON_SPIT']
  };
  const types = chapterConfig[chapter] || ['SHELL', 'STAR'];
  
  for (let i = 0; i < count; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const treasure = createTreasure(type);
    treasure.y = Math.random() * H * 0.5 + 50;
    treasures.push(treasure);
  }
  return treasures;
}

export function updateTreasures(treasures) {
  // 宝物被动，漂浮动画在 renderer 中处理
}

export function collectTreasure(treasure) {
  treasure.collected = true;
}

export function resetTreasures(treasures) {
  treasures.forEach(t => { t.collected = false; });
}
