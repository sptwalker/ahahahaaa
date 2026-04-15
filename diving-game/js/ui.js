// js/ui.js

import { getState, GamePhase } from './game-state.js';

let hudElement = null;

export function showMenu() {
  const menu = document.createElement('div');
  menu.id = 'menu';
  menu.innerHTML = `
    <h1>🐚 深海珍珠猎人</h1>
    <p style="margin: 20px 0; color: #aaa;">用声音下潜 · 用身体转向 · 躲避危险</p>
    <button id="start-btn">开始冒险</button>
    <div style="margin-top: 30px; font-size: 12px; color: #666;">
      需要麦克风和摄像头权限
    </div>
  `;
  document.body.appendChild(menu);
}

export function createHUD() {
  const hud = document.createElement('div');
  hud.id = 'hud';
  hud.innerHTML = `
    <div style="display:flex;gap:20px;align-items:center;flex:1;">
      <span id="hud-score" style="color:#ffd700;font-size:16px;">🏆 0</span>
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="color:#00d4ff;">O₂</span>
        <div class="progress-bar" style="width:100px;">
          <div id="hud-oxygen" class="progress-fill" style="width:100%;background:#00d4ff;"></div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="color:#ff6b6b;">💪</span>
        <div class="progress-bar" style="width:80px;">
          <div id="hud-courage" class="progress-fill" style="width:100%;background:#ff6b6b;"></div>
        </div>
      </div>
      <span id="hud-depth" style="color:#aaa;font-size:13px;">🌊 深度 0m</span>
      <span id="hud-chapter" style="color:#aaa;font-size:13px;">第1章 浅滩湾</span>
    </div>
  `;
  document.body.appendChild(hud);
  hudElement = hud;
}

export function updateHUD(state) {
  if (!state) return;
  const scoreEl = document.getElementById('hud-score');
  if (scoreEl) scoreEl.textContent = `🏆 ${state.score}`;
  
  const oxyEl = document.getElementById('hud-oxygen');
  if (oxyEl) {
    oxyEl.style.width = `${Math.max(0, state.oxygen)}%`;
    oxyEl.style.background = state.oxygen < 20 ? '#ff4444' : '#00d4ff';
  }
  
  const courageEl = document.getElementById('hud-courage');
  if (courageEl) {
    courageEl.style.width = `${Math.max(0, state.courage)}%`;
    courageEl.style.background = state.courage < 20 ? '#ff4444' : '#ff6b6b';
  }
  
  const depthEl = document.getElementById('hud-depth');
  if (depthEl) depthEl.textContent = `🌊 深度 ${Math.round(state.depth)}m`;
  
  const chapterEl = document.getElementById('hud-chapter');
  if (chapterEl && state.chapter) {
    const chapterNames = { 1: '浅滩湾', 2: '珊瑚礁', 3: '沉船墓场', 4: '水母森林', 5: '深海裂谷' };
    chapterEl.textContent = `第${state.chapter}章 ${chapterNames[state.chapter] || ''}`;
  }
}

export function showGameOver(state) {
  const overlay = document.createElement('div');
  overlay.id = 'game-over';
  overlay.innerHTML = `
    <h2>游戏结束</h2>
    <p>🏆 最终得分: ${state.score}</p>
    <p>🌊 最大深度: ${Math.round(state.maxDepthThisRun)}m</p>
    <p>🦪 收集宝物: ${state.treasures.SHELL || 0} 扇贝 / ${state.treasures.STAR || 0} 海星 / ${state.treasures.PEARL || 0} 珍珠</p>
    <button id="retry-btn" style="margin-top:20px;padding:12px 36px;font-size:16px;background:#f5d742;border:none;border-radius:8px;cursor:pointer;">再试一次</button>
    <button id="menu-btn" style="margin-top:10px;padding:10px 24px;font-size:14px;background:#444;border:none;border-radius:6px;color:#fff;cursor:pointer;">返回菜单</button>
  `;
  document.body.appendChild(overlay);
  
  document.getElementById('retry-btn').addEventListener('click', () => {
    overlay.remove();
    window.location.reload();
  });
  document.getElementById('menu-btn').addEventListener('click', () => {
    overlay.remove();
    window.location.reload();
  });
}

export function showChapterClear(state) {
  const overlay = document.createElement('div');
  overlay.id = 'chapter-clear';
  overlay.innerHTML = `
    <h2>🎉 第${state.chapter}章 通关！</h2>
    <p>🏆 得分: ${state.score}</p>
    <p>🌊 深度: ${Math.round(state.depth)}m</p>
    <button id="next-btn" style="margin-top:20px;padding:14px 40px;font-size:18px;background:#f5d742;border:none;border-radius:8px;cursor:pointer;">进入下一章</button>
  `;
  document.body.appendChild(overlay);
  
  document.getElementById('next-btn').addEventListener('click', () => {
    overlay.remove();
    window.location.reload();
  });
}

export function removeHUD() {
  if (hudElement) {
    hudElement.remove();
    hudElement = null;
  }
}
