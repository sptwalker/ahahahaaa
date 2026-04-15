// js/game-state.js

export const GamePhase = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'game_over',
  CHAPTER_CLEAR: 'chapter_clear'
};

export const Chapter = {
  1: { id: 1, name: '浅滩湾', targetDepth: 50, hasHazard: false, treasures: ['SHELL', 'STAR'], hazards: [] },
  2: { id: 2, name: '珊瑚礁', targetDepth: 120, hasHazard: true, treasures: ['SHELL', 'STAR', 'PEARL'], hazards: ['SMALL_FISH', 'SMALL_SHARK'] },
  3: { id: 3, name: '沉船墓场', targetDepth: 250, hasHazard: true, treasures: ['PEARL', 'BIG_SHELL'], hazards: ['SMALL_FISH', 'BIG_SHARK'] },
  4: { id: 4, name: '水母森林', targetDepth: 400, hasHazard: true, treasures: ['PEARL', 'BIG_SHELL'], hazards: ['SMALL_FISH', 'JELLYFISH'] },
  5: { id: 5, name: '深海裂谷', targetDepth: 600, hasHazard: true, treasures: ['PEARL', 'BIG_SHELL', 'DRAGON_SPIT'], hazards: ['JELLYFISH', 'OCTOPUS_BOSS'] }
};

export const TreasureType = {
  SHELL: { name: '扇贝壳', emoji: '🪸', value: 10 },
  STAR: { name: '海星', emoji: '⭐', value: 30 },
  PEARL: { name: '珍珠', emoji: '🦪', value: 50 },
  BIG_SHELL: { name: '巨型螺', emoji: '🐚', value: 100 },
  DRAGON_SPIT: { name: '深海龙涎', emoji: '💎', value: 500 }
};

export const HazardType = {
  SMALL_FISH: { name: '小鱼群', emoji: '🐠', speed: 80, damage: 1 },
  SMALL_SHARK: { name: '小鲨鱼', emoji: '🦈', speed: 100, damage: 3, canChase: false },
  BIG_SHARK: { name: '大鲨鱼', emoji: '🦈', speed: 120, damage: 5, canChase: true },
  JELLYFISH: { name: '水母', emoji: '🪼', speed: 60, damage: 0, blur: true },
  OCTOPUS_BOSS: { name: '章鱼王', emoji: '🐙', speed: 80, damage: -1, isBoss: true }
};

function createInitialState() {
  return {
    phase: GamePhase.MENU,
    chapter: 1,
    score: 0,
    treasures: { SHELL: 0, STAR: 0, PEARL: 0, BIG_SHELL: 0, DRAGON_SPIT: 0 },
    oxygen: 100,
    courage: 100,
    depth: 0,
    maxDepthThisRun: 0,
    unlockedChapters: [1],
    highScores: {},
    playerData: null
  };
}

let state = createInitialState();

export function getState() {
  return state;
}

export function setState(updater) {
  if (typeof updater === 'function') {
    state = updater(state);
  } else {
    state = { ...state, ...updater };
  }
}

export function resetRun() {
  state.oxygen = 100;
  state.courage = 100;
  state.depth = 0;
  state.maxDepthThisRun = 0;
  state.score = 0;
  state.treasures = { SHELL: 0, STAR: 0, PEARL: 0, BIG_SHELL: 0, DRAGON_SPIT: 0 };
}

export function addScore(points) {
  state.score += points;
}

export function collectTreasure(type) {
  if (state.treasures[type] !== undefined) {
    state.treasures[type]++;
    const treasureInfo = TreasureType[type];
    if (treasureInfo) {
      addScore(treasureInfo.value);
    }
  }
}

export function takeDamage(damage) {
  if (damage < 0) {
    // -1 means instant death (boss)
    state.courage = 0;
    state.oxygen = 0;
  } else {
    state.oxygen = Math.max(0, state.oxygen - damage * 0.5);
    state.courage = Math.max(0, state.courage - damage * 10);
  }
}

export function getChapterConfig(chapterId) {
  return Chapter[chapterId] || Chapter[1];
}

export function isChapterUnlocked(chapterId) {
  return state.unlockedChapters.includes(chapterId);
}

export function unlockChapter(chapterId) {
  if (!state.unlockedChapters.includes(chapterId)) {
    state.unlockedChapters.push(chapterId);
  }
}
