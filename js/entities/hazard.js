// js/entities/hazard.js

import { HazardType } from '../game-state.js';

const WIDTH = window.innerWidth;
const HEIGHT = window.innerHeight;

export function createHazard(type, x, y) {
  const hazardType = HazardType[type] || HazardType.SMALL_FISH;
  return {
    type: hazardType,
    rawType: type,
    x: x || Math.random() * (WIDTH - 96) + 48,
    y: y || Math.random() * HEIGHT * 0.5 + 100,
    w: 48,
    h: 48,
    patrolPath: buildPatrolPath(hazardType),
    patrolIndex: 0,
    chasing: false,
    chaseTimer: 0,
    animationOffset: Math.random() * Math.PI * 2
  };
}

function buildPatrolPath(hazardType) {
  // 为危险物创建固定的巡逻路径
  const path = [];
  if (hazardType.isBoss) {
    // 章鱼王在全屏范围内追踪
    return null;
  }
  // 固定路径：左右巡逻
  path.push({ x: 100, y: HEIGHT * 0.3 });
  path.push({ x: WIDTH - 100, y: HEIGHT * 0.3 });
  return path;
}

export function createHazardsForChapter(chapter) {
  const hazards = [];
  const chapterHazards = {
    1: [],
    2: ['SMALL_FISH', 'SMALL_SHARK'],
    3: ['SMALL_FISH', 'BIG_SHARK'],
    4: ['SMALL_FISH', 'JELLYFISH'],
    5: ['JELLYFISH', 'OCTOPUS_BOSS']
  };
  const hazardList = chapterHazards[chapter] || [];
  
  hazardList.forEach(type => {
    const count = type === 'OCTOPUS_BOSS' ? 1 : 2;
    for (let i = 0; i < count; i++) {
      hazards.push(createHazard(type));
    }
  });
  return hazards;
}

export function updateHazard(hazard, playerX, playerY, dt) {
  if (!hazard) return;

  if (hazard.type.isBoss) {
    // AI追踪逻辑（章鱼王）
    const dx = playerX - hazard.x;
    hazard.x += Math.sign(dx) * hazard.type.speed * 0.5 * dt;
    // 限制在屏幕内
    hazard.x = Math.max(24, Math.min(WIDTH - 72, hazard.x));
  } else if (hazard.chasing) {
    // 追踪模式
    const dx = playerX - hazard.x;
    hazard.x += Math.sign(dx) * hazard.type.speed * 0.7 * dt;
    hazard.chaseTimer -= dt;
    if (hazard.chaseTimer <= 0) {
      hazard.chasing = false;
    }
  } else {
    // 固定路线巡逻
    if (hazard.patrolPath && hazard.patrolPath.length > 0) {
      const target = hazard.patrolPath[hazard.patrolIndex];
      const dx = target.x - hazard.x;
      if (Math.abs(dx) < 10) {
        hazard.patrolIndex = (hazard.patrolIndex + 1) % hazard.patrolPath.length;
      } else {
        hazard.x += Math.sign(dx) * hazard.type.speed * dt;
      }
    }
  }

  // 垂直漂浮
  hazard.y += Math.sin(Date.now() / 500 + hazard.animationOffset) * 0.3;
}

export function triggerChase(hazard, duration = 3) {
  if (hazard.type.canChase) {
    hazard.chasing = true;
    hazard.chaseTimer = duration;
  }
}
