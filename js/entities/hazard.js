// js/entities/hazard.js

import { HazardType } from '../game-state.js';

function getWidth() { return window.innerWidth || 800; }
function getHeight() { return window.innerHeight || 600; }

export function createHazard(type, x, y) {
  const W = getWidth();
  const H = getHeight();
  const hazardType = HazardType[type] || HazardType.SMALL_FISH;
  return {
    type: hazardType,
    rawType: type,
    x: x !== undefined ? x : Math.random() * (W - 96) + 48,
    y: y !== undefined ? y : Math.random() * H * 0.5 + 100,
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
  const H = getHeight();
  const W = getWidth();
  const path = [];
  if (hazardType.isBoss) {
    return null;
  }
  path.push({ x: 100, y: H * 0.3 });
  path.push({ x: W - 100, y: H * 0.3 });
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
  const W = getWidth();

  if (hazard.type.isBoss) {
    const dx = playerX - hazard.x;
    hazard.x += Math.sign(dx) * hazard.type.speed * 0.5 * dt;
    hazard.x = Math.max(24, Math.min(W - 72, hazard.x));
  } else if (hazard.chasing) {
    const dx = playerX - hazard.x;
    hazard.x += Math.sign(dx) * hazard.type.speed * 0.7 * dt;
    hazard.chaseTimer -= dt;
    if (hazard.chaseTimer <= 0) {
      hazard.chasing = false;
    }
  } else {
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

  hazard.y += Math.sin(Date.now() / 500 + hazard.animationOffset) * 0.3;
}

export function triggerChase(hazard, duration = 3) {
  if (hazard.type.canChase) {
    hazard.chasing = true;
    hazard.chaseTimer = duration;
  }
}
