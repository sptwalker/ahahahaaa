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

export function init() {
  console.log('main init');
  renderer.initRenderer();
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
    await camera.initCamera();
    document.getElementById('volume-debug').style.display = 'flex';
  } catch (e) {
    console.error('初始化失败:', e);
  }
  state.setState(s => ({ ...s, phase: 'playing' }));
  ui.createHUD();
  ui.updateHUD(state.getState());
  gameLoop();
}

let lastTime = 0;
function gameLoop(now) {
  if (state.getState().phase !== 'playing') return;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const volume = audio.getVolume();
  const offset = camera.getHorizontalOffset();
  const playerData = state.getState().playerData;
  if (playerData) {
    physics.updatePhysics(playerData, volume, offset, dt);
    state.setState(s => ({ ...s, depth: Math.max(s.depth, window.innerHeight - playerData.y) }));
  }
  ui.updateHUD(state.getState());
  renderer.clear();
  renderer.drawPlayer(playerData);
  const volDisplay = Math.round(volume * 100);
  document.getElementById('volume-bar-fill').style.width = volDisplay + '%';
  document.getElementById('volume-value').textContent = volDisplay;
  requestAnimationFrame(gameLoop);
}

init();
