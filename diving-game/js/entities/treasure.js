// js/entities/treasure.js

import { TreasureType } from '../game-state.js';

function getWidth() { return window.innerWidth || 800; }

export function createTreasure(type, x, worldY) {
  const W = getWidth();
  return {
    type: TreasureType[type] || TreasureType.SHELL,
    rawType: type,
    x: x !== undefined ? x : Math.random() * (W - 64) + 32,
    worldY: worldY !== undefined ? worldY : 0,
    w: 32,
    h: 32,
    collected: false,
    bobOffset: Math.random() * Math.PI * 2
  };
}

// 在整个章节深度范围内均匀分布宝物
export function spawnTreasures(chapter, count, targetDepthPx) {
  const treasures = [];
  const W = getWidth();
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
    const x = Math.random() * (W - 64) + 32;
    // 均匀分布在 100px ~ targetDepthPx 的世界深度范围
    const worldY = 100 + Math.random() * (targetDepthPx - 200);
    const t = createTreasure(type, x, worldY);
    treasures.push(t);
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
