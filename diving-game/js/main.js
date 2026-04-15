// js/main.js
console.log('🐚 深海珍珠猎人加载中...');

import * as audio from './audio.js';
import * as camera from './camera.js';
import * as state from './game-state.js';
import * as physics from './physics.js';
import * as player from './entities/player.js';
import * as treasure from './entities/treasure.js';
import * as hazard from './entities/hazard.js';
import * as renderer from './renderer.js';
import * as ui from './ui.js';
import { getChapterConfig } from './game-state.js';

let playerObj = null;
let treasureList = [];
let hazardList = [];
let lastTime = 0;

// 卷轴状态：scrollY 代表世界纵向偏移（像素），depth = scrollY / 10（米）
let scrollState = {
  scrollY: 0,
  scrollVel: 0
};

export function init() {
  const loadingEl = document.getElementById('loading');
  if (loadingEl) loadingEl.style.display = 'none';

  ui.showMenu();
  document.getElementById('start-btn').addEventListener('click', startGame);
}

async function startGame() {
  const menuEl = document.getElementById('menu');
  if (menuEl) menuEl.remove();

  const gameEl = document.getElementById('game');
  gameEl.style.display = 'block';

  try {
    await audio.initAudio();
    const volDebug = document.getElementById('volume-debug');
    if (volDebug) volDebug.style.display = 'flex';
  } catch (e) {
    console.error('麦克风初始化失败:', e);
  }

  try {
    await camera.initCamera();
  } catch (e) {
    console.warn('摄像头初始化失败，游戏继续:', e);
  }

  renderer.initRenderer();

  const gameState = state.getState();
  state.resetRun();

  // 重置卷轴
  scrollState.scrollY = 0;
  scrollState.scrollVel = 0;

  // 创建玩家（屏幕坐标）
  playerObj = player.createPlayer();
  playerObj.y = window.innerHeight * 0.45;
  state.setState(s => ({ ...s, playerData: playerObj, phase: 'playing' }));

  // 获取章节配置，计算世界深度（像素）
  const chConfig = getChapterConfig(gameState.chapter);
  const targetDepthPx = chConfig.targetDepth * 10; // 米 → 像素

  // 在整个深度范围内生成宝物和危险物
  treasureList = treasure.spawnTreasures(gameState.chapter, 20, targetDepthPx);
  hazardList = hazard.createHazardsForChapter(gameState.chapter, targetDepthPx);

  ui.createHUD();

  const camInfo = document.getElementById('camera-info');
  if (camInfo) camInfo.style.display = 'block';

  console.log(`✅ 游戏开始！目标深度: ${chConfig.targetDepth}m (${targetDepthPx}px)`);
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function gameLoop(now) {
  const gameState = state.getState();
  if (gameState.phase !== 'playing') return;

  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // 获取输入
  const volume = audio.getVolume();
  const horizontalOffset = camera.getHorizontalOffset();

  // 更新物理（含卷轴滚动）
  physics.updatePhysics(playerObj, volume, horizontalOffset, dt, scrollState);

  // 深度 = scrollY / 10（米）
  const depth = Math.max(0, scrollState.scrollY / 10);
  state.setState(s => ({
    ...s,
    depth: depth,
    maxDepthThisRun: Math.max(s.maxDepthThisRun, depth)
  }));

  // 更新玩家状态
  player.updatePlayer(playerObj, dt);
  const nearHazard = hazardList.some(h => {
    const screenY = h.worldY - scrollState.scrollY;
    return screenY > -100 && screenY < window.innerHeight + 100 &&
           physics.checkHazardCollision(playerObj, h, scrollState.scrollY);
  });
  player.updateExpression(playerObj, state.getState().oxygen, state.getState().courage, nearHazard, volume);

  // 宝物碰撞检测（仅检测屏幕附近的）
  treasureList.forEach(t => {
    if (t.collected) return;
    const screenY = t.worldY - scrollState.scrollY;
    if (screenY < -60 || screenY > window.innerHeight + 60) return;
    if (physics.checkCollision(playerObj, t, scrollState.scrollY)) {
      treasure.collectTreasure(t);
      state.collectTreasure(t.rawType);
      console.log(`✅ 收集 ${t.type.name} +${t.type.value}`);
    }
  });

  // 危险物更新和碰撞（仅处理屏幕附近的）
  hazardList.forEach(h => {
    const screenY = h.worldY - scrollState.scrollY;
    if (screenY < -200 || screenY > window.innerHeight + 200) return;
    hazard.updateHazard(h, playerObj.x, playerObj.y, dt);
    if (!playerObj.invincible && physics.checkHazardCollision(playerObj, h, scrollState.scrollY)) {
      state.takeDamage(h.type.damage);
      player.triggerInvincible(playerObj, 2);
      console.log(`💥 受到 ${h.type.name} 攻击！`);
    }
  });

  // 氧气和勇气消耗
  state.setState(s => ({
    ...s,
    oxygen: Math.max(0, s.oxygen - 0.3 * dt),
    courage: Math.max(0, s.courage + (volume > 0.05 ? 3 : -5) * dt)
  }));

  // 更新HUD
  ui.updateHUD(state.getState());

  // 渲染
  const chConfig = getChapterConfig(state.getState().chapter);
  renderer.clear(scrollState.scrollY);
  renderer.drawDepthLine(depth, chConfig.targetDepth, scrollState.scrollY);
  treasureList.forEach(t => renderer.drawTreasure(t, scrollState.scrollY));
  hazardList.forEach(h => renderer.drawHazard(h, scrollState.scrollY));
  renderer.drawPlayer(playerObj);

  // 更新摄像头位置显示
  const camInfo = document.getElementById('camera-info');
  if (camInfo && camera.isCameraReady()) {
    const offset = camera.getHorizontalOffset();
    const dir = offset < -0.1 ? '←左' : offset > 0.1 ? '右→' : '中';
    camInfo.textContent = `📷 ${dir} ${Math.round(Math.abs(offset) * 100)}%`;
  }

  // 更新音量显示
  const volDisplay = Math.round(volume * 100);
  const volFill = document.getElementById('volume-bar-fill');
  const volVal = document.getElementById('volume-value');
  if (volFill) volFill.style.width = volDisplay + '%';
  if (volVal) volVal.textContent = volDisplay;

  // 通关检测
  if (state.getState().depth >= chConfig.targetDepth) {
    state.setState(s => ({ ...s, phase: 'chapter_clear' }));
    ui.showChapterClear(state.getState());
    return;
  }

  // 游戏结束检测
  if (state.getState().oxygen <= 0 || state.getState().courage <= 0) {
    state.setState(s => ({ ...s, phase: 'game_over' }));
    ui.showGameOver(state.getState());
    console.log('💀 游戏结束');
    return;
  }

  requestAnimationFrame(gameLoop);
}

// 启动
init();
