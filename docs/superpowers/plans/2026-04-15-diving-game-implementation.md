# 深海珍珠猎人 — 实现计划

**目标：** 从零开始构建一个完整的双控制体感深海探险游戏

**架构：** 模块化 HTML5 Canvas 游戏，语音（麦克风）+视觉（摄像头AI）双输入独立并行，物理引擎驱动角色运动。

**技术栈：** 原生 HTML5 + Canvas 2D，Web Audio API（语音），TensorFlow.js MoveNet（姿态检测），localStorage（进度存储）

---

## 文件结构

```
ahahahaaa/
├── index.html              # 入口 + 加载画面 + 权限申请
├── css/
│   └── style.css           # 全局样式
├── js/
│   ├── main.js             # 游戏初始化、主循环、状态切换
│   ├── audio.js            # 麦克风 + Web Audio API 语音分析
│   ├── camera.js           # 摄像头捕获 + MoveNet 姿态检测
│   ├── game-state.js       # 游戏状态（分数/氧气/勇气/章节）
│   ├── physics.js          # 物理引擎（位置/速度/碰撞）
│   ├── entities/
│   │   ├── player.js       # 潜水员"泡泡"角色
│   │   ├── treasure.js      # 宝物（扇贝/海星/珍珠/等）
│   │   └── hazard.js       # 危险物（鱼/鲨/水母/章鱼）
│   ├── renderer.js         # Canvas 渲染层
│   ├── ui.js               # HUD/菜单/游戏结束画面
│   └── sounds.js           # 音效播放（Howler.js）
└── assets/                 # 资源目录（后续添加音效/图片）
```

---

## 阶段一：项目骨架（步骤 1-2）

### 任务 1：初始化项目结构

**文件：**
- 创建：`css/style.css`
- 创建：`js/main.js`（空壳，仅含 console.log）
- 创建：`js/audio.js`（空壳）
- 创建：`js/camera.js`（空壳）
- 创建：`js/game-state.js`（空壳）
- 创建：`js/physics.js`（空壳）
- 创建：`js/entities/player.js`（空壳）
- 创建：`js/entities/treasure.js`（空壳）
- 创建：`js/entities/hazard.js`（空壳）
- 创建：`js/renderer.js`（空壳）
- 创建：`js/ui.js`（空壳）
- 创建：`js/sounds.js`（空壳）
- 修改：`index.html`（引入所有 JS 模块 + TensorFlow.js CDN）

**步骤：**

- [ ] **步骤 1：在 index.html 中引入所有依赖**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>深海珍珠猎人</title>
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<div id="loading">加载中...</div>
<div id="game" style="display:none"></div>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.21.0/dist/tf.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection@2.1.0/dist/pose-detection.min.js"></script>
<script type="module" src="js/main.js"></script>
</body>
</html>
```

- [ ] **步骤 2：创建 css/style.css**

```css
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #0a0a1a; color: #e0e0e0; font-family: 'Segoe UI', sans-serif; overflow: hidden; height: 100vh; }
#loading { display: flex; align-items: center; justify-content: center; height: 100vh; font-size: 24px; }
#game { width: 100vw; height: 100vh; position: relative; }
```

- [ ] **步骤 3：创建 js/main.js 空壳**

```javascript
console.log('深海珍珠猎人加载中...');
export function init() { console.log('main init'); }
```

- [ ] **步骤 4：创建其余空壳文件（各含一条 console.log）**

- [ ] **步骤 5：浏览器打开 index.html，验证无报错，控制台显示各模块加载日志**

运行：直接在浏览器打开 `/Users/walker/ahahahaaa/index.html`

预期：页面显示"加载中..."，控制台显示各模块日志，无红色错误

- [ ] **步骤 6：Commit**

```bash
cd /Users/walker/ahahahaaa
git add .
git commit -m "feat: 项目骨架初始化，文件结构建立"
```

---

## 阶段二：语音控制系统（步骤 3-4）

### 任务 2：麦克风输入 + 音量分析

**文件：**
- 修改：`js/audio.js`

**步骤：**

- [ ] **步骤 1：实现 audio.js 麦克风获取和音量计算**

```javascript
// js/audio.js
let audioCtx, analyser, dataArray, micStream;
let volume = 0; // 0~1 范围

export async function initAudio() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(micStream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);
    dataArray = new Uint8Array(analyser.fftSize);
    console.log('麦克风初始化成功');
  } catch (e) {
    console.error('麦克风获取失败:', e);
    throw e;
  }
}

export function getVolume() {
  if (!analyser) return 0;
  analyser.getByteTimeDomainData(dataArray);
  let sum = 0;
  for (let i = 0; i < dataArray.length; i++) {
    const v = (dataArray[i] - 128) / 128;
    sum += v * v;
  }
  const rms = Math.sqrt(sum / dataArray.length);
  volume = Math.min(rms * 8, 1); // 放大并 clamp
  return volume;
}

export function isQuiet() {
  return getVolume() < 0.05;
}
```

- [ ] **步骤 2：在 main.js 中调用 initAudio()，添加麦克风权限按钮**

修改 index.html 添加权限按钮（点击后触发 initAudio），验证麦克风被正确获取

- [ ] **步骤 3：添加调试UI，实时显示音量条**

在页面底部显示音量进度条，每帧更新，验证音量计算正确

- [ ] **步骤 4：Commit**

```bash
git add js/audio.js js/main.js index.html
git commit -m "feat: 实现麦克风输入和音量分析"
```

---

## 阶段三：摄像头 + AI姿态检测（步骤 5-6）

### 任务 3：摄像头输入 + MoveNet 人体检测

**文件：**
- 修改：`js/camera.js`

**步骤：**

- [ ] **步骤 1：实现 camera.js 摄像头捕获和 MoveNet 检测**

```javascript
// js/camera.js
import * as poseDetection from 'https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection@2.1.0/dist/pose-detection.min.js';

let video, detector;
let horizontalOffset = 0; // -1（左）~ 0（中心）~ 1（右）
let isReady = false;

export async function initCamera() {
  video = document.createElement('video');
  video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
  await video.play();

  const model = poseDetection.SupportedModels.MoveNet;
  detector = await poseDetection.createDetector(model, {
    modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
  });
  isReady = true;
  console.log('摄像头 + MoveNet 初始化成功');
}

export function getHorizontalOffset() {
  return horizontalOffset;
}

export function isCameraReady() {
  return isReady;
}

// 每帧调用，返回水平偏移量
export async function detectPose() {
  if (!isReady || !detector || !video) return 0;
  const poses = await detector.estimatePoses(video);
  if (poses.length > 0 && poses[0].keypoints.length > 0) {
    // 取肩膀中心点计算左右偏移
    const leftShoulder = poses[0].keypoints.find(k => k.name === 'left_shoulder');
    const rightShoulder = poses[0].keypoints.find(k => k.name === 'right_shoulder');
    if (leftShoulder && rightShoulder && leftShoulder.score > 0.3 && rightShoulder.score > 0.3) {
      const midX = (leftShoulder.x + rightShoulder.x) / 2;
      const screenCenter = video.videoWidth / 2;
      horizontalOffset = (midX - screenCenter) / (video.videoWidth / 2); // 归一化到 -1~1
    }
  }
  return horizontalOffset;
}
```

- [ ] **步骤 2：在 main.js 添加摄像头初始化和调试小窗**

摄像头画面以小窗形式显示在右上角（150x100px），叠加骨骼线

- [ ] **步骤 3：添加调试UI，实时显示水平偏移条**

页面显示"位置偏移"进度条，验证左右移动能正确被检测

- [ ] **步骤 4：Commit**

```bash
git add js/camera.js js/main.js css/style.css
git commit -m "feat: 实现摄像头捕获和MoveNet姿态检测"
```

---

## 阶段四：游戏状态管理（步骤 7-8）

### 任务 4：游戏状态系统

**文件：**
- 创建：`js/game-state.js`

**步骤：**

- [ ] **步骤 1：实现 game-state.js 完整状态机**

```javascript
// js/game-state.js

export const GamePhase = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'game_over',
  CHAPTER_CLEAR: 'chapter_clear'
};

export const Chapter = {
  1: { name: '浅滩湾', targetDepth: 50, hasHazard: false },
  2: { name: '珊瑚礁', targetDepth: 120, hasHazard: true },
  3: { name: '沉船墓场', targetDepth: 250, hasHazard: true },
  4: { name: '水母森林', targetDepth: 400, hasHazard: true },
  5: { name: '深海裂谷', targetDepth: 600, hasHazard: true }
};

export function createGameState() {
  return {
    phase: GamePhase.MENU,
    chapter: 1,
    score: 0,
    treasures: { shells: 0, stars: 0, pearls: 0, shells_big: 0, dragonSpit: 0 },
    oxygen: 100,
    courage: 100,
    depth: 0,
    maxDepthThisRun: 0,
    unlockedChapters: [1],
    highScores: {}
  };
}

let state = createGameState();

export function getState() { return state; }

export function setState updater) {
  state = typeof updater === 'function' ? updater(state) : updater;
}

export function resetRun() {
  state.oxygen = 100;
  state.courage = 100;
  state.depth = 0;
  state.maxDepthThisRun = 0;
}
```

- [ ] **步骤 2：在 main.js 中验证状态初始化**

页面加载后 console.log state，确认所有初始值正确

- [ ] **步骤 3：Commit**

```bash
git add js/game-state.js
git commit -m "feat: 实现游戏状态管理系统"
```

---

## 阶段五：物理引擎（步骤 9-10）

### 任务 5：玩家物理 + 碰撞检测

**文件：**
- 创建：`js/physics.js`
- 创建：`js/entities/player.js`

**步骤：**

- [ ] **步骤 1：实现 physics.js**

```javascript
// js/physics.js

const GRAVITY = 600;      // px/s²
const DAMPING = 0.97;
const GROUND_H = 60;
const FORCE_COEFF = 5;

export function updatePhysics(player, volume, horizontalOffset, dt) {
  // 垂直：声音控制上下
  const upForce = volume * FORCE_COEFF * 300;
  const acc = upForce - GRAVITY;
  player.velY += acc * dt;
  player.velY *= DAMPING;
  player.y += player.velY * dt;

  // 地面碰撞
  if (player.y < 0) { player.y = 0; player.velY = Math.abs(player.velY) * 0.3; }

  // 天花板
  const maxH = window.innerHeight - GROUND_H - 100;
  if (player.y > maxH) { player.y = maxH; player.velY = 0; }

  // 水平：摄像头控制左右
  player.x += horizontalOffset * 300 * dt;
  player.x = Math.max(0, Math.min(window.innerWidth - 48, player.x));
}

export function checkCollision(player, item) {
  const dx = player.x + 24 - (item.x + item.w / 2);
  const dy = player.y + 24 - (item.y + item.h / 2);
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < 24 + Math.min(item.w, item.h) / 2;
}
```

- [ ] **步骤 2：实现 player.js**

```javascript
// js/entities/player.js

export function createPlayer() {
  return {
    x: window.innerWidth / 2 - 24,
    y: window.innerHeight - 200,
    velX: 0,
    velY: 0,
    width: 48,
    height: 48,
    expression: 'happy' // happy/excited/scared/hurt
  };
}

export function updateExpression(player, oxygen, courage, nearHazard) {
  if (oxygen < 20 || courage < 20) player.expression = 'scared';
  else if (nearHazard) player.expression = 'scared';
  else if (player.velY > 200) player.expression = 'excited';
  else player.expression = 'happy';
}
```

- [ ] **步骤 3：Commit**

```bash
git add js/physics.js js/entities/player.js
git commit -m "feat: 实现物理引擎和玩家控制"
```

---

## 阶段六：渲染系统（步骤 11-12）

### 任务 6：Canvas 渲染器

**文件：**
- 创建：`js/renderer.js`

**步骤：**

- [ ] **步骤 1：实现 renderer.js 完整渲染层**

```javascript
// js/renderer.js

let canvas, ctx;
const WIDTH = window.innerWidth;
const HEIGHT = window.innerHeight;

export function initRenderer() {
  canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  document.getElementById('game').appendChild(canvas);
  ctx = canvas.getContext('2d');
}

export function clear() {
  // 深海渐变背景
  const depth = getCurrentDepth(); // 从 game-state 获取
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, '#0a1628');
  gradient.addColorStop(0.5, '#0d2847');
  gradient.addColorStop(1, '#061220');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

export function drawPlayer(player) {
  ctx.save();
  ctx.translate(player.x + 24, player.y + 24);
  // 潜水员身体（黄色圆形）
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#f5d742';
  ctx.fill();
  ctx.strokeStyle = '#c9a827';
  ctx.lineWidth = 2;
  ctx.stroke();
  // 头盔气泡
  ctx.beginPath();
  ctx.arc(0, -8, 12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fill();
  // 表情
  drawExpression(player.expression);
  ctx.restore();
}

function drawExpression(expr) {
  // 根据表情绘制简单emoji脸
  ctx.font = '20px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const faces = { happy: '😊', excited: '😆', scared: '😨', hurt: '😱' };
  ctx.fillText(faces[expr] || '😊', 0, 0);
}

export function getCanvas() { return canvas; }
```

- [ ] **步骤 2：在 main.js 中集成渲染循环**

- [ ] **步骤 3：Commit**

```bash
git add js/renderer.js
git commit -m "feat: 实现Canvas渲染系统"
```

---

## 阶段七：宝物和危险物（步骤 13-16）

### 任务 7：宝物系统

**文件：**
- 修改：`js/entities/treasure.js`

**步骤：**

- [ ] **步骤 1：实现 treasure.js**

```javascript
// js/entities/treasure.js

export const TreasureType = {
  SHELL: { name: '扇贝壳', emoji: '🪸', value: 10, color: '#ffb6c1' },
  STAR: { name: '海星', emoji: '⭐', value: 30, color: '#ffd700' },
  PEARL: { name: '珍珠', emoji: '🦪', value: 50, color: '#e0e0e0' },
  BIG_SHELL: { name: '巨型螺', emoji: '🐚', value: 100, color: '#d2691e' },
  DRAGON_SPIT: { name: '深海龙涎', emoji: '💎', value: 500, color: '#00ffff' }
};

export function createTreasure(type, x, y) {
  return {
    type,
    x, y,
    w: 32, h: 32,
    collected: false,
    bobOffset: Math.random() * Math.PI * 2 // 漂浮动画
  };
}

export function spawnTreasures(chapter, count = 10) {
  const treasures = [];
  const chapterConfig = {
    1: [TreasureType.SHELL, TreasureType.STAR],
    2: [TreasureType.SHELL, TreasureType.STAR, TreasureType.PEARL],
    3: [TreasureType.PEARL, TreasureType.BIG_SHELL],
    4: [TreasureType.PEARL, TreasureType.BIG_SHELL],
    5: [TreasureType.PEARL, TreasureType.BIG_SHELL, TreasureType.DRAGON_SPIT]
  };
  const types = chapterConfig[chapter] || [TreasureType.SHELL, TreasureType.STAR];
  for (let i = 0; i < count; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    treasures.push(createTreasure(type, Math.random() * (WIDTH - 64) + 32, Math.random() * HEIGHT * 0.7));
  }
  return treasures;
}
```

- [ ] **步骤 2：Commit**

```bash
git add js/entities/treasure.js
git commit -m "feat: 实现宝物系统"
```

---

### 任务 8：危险物系统

**文件：**
- 修改：`js/entities/hazard.js`

**步骤：**

- [ ] **步骤 1：实现 hazard.js**

```javascript
// js/entities/hazard.js

export const HazardType = {
  SMALL_FISH: { name: '小鱼群', emoji: '🐠', speed: 80, damage: 1 },
  SMALL_SHARK: { name: '小鲨鱼', emoji: '🦈', speed: 100, damage: 3 },
  BIG_SHARK: { name: '大鲨鱼', emoji: '🦈', speed: 120, damage: 5, canChase: true },
  JELLYFISH: { name: '水母', emoji: '🪼', speed: 60, damage: 0, blur: true },
  OCTOPUS_BOSS: { name: '章鱼王', emoji: '🐙', speed: 80, damage: -1, isBoss: true }
};

export function createHazard(type, x, y, patrolPath) {
  return {
    type,
    x, y,
    w: 48, h: 48,
    patrolPath, // [{x, y}, ...] 路径点
    patrolIndex: 0,
    chasing: false,
    animationOffset: Math.random() * Math.PI * 2
  };
}

export function updateHazard(hazard, playerX, playerY, dt) {
  if (hazard.type.canChase && hazard.chasing) {
    // AI追踪逻辑
    const dx = playerX - hazard.x;
    hazard.x += Math.sign(dx) * hazard.type.speed * 0.7 * dt;
  } else {
    // 固定路线巡逻
    if (hazard.patrolPath && hazard.patrolPath.length > 0) {
      const target = hazard.patrolPath[hazard.patrolIndex];
      const dx = target.x - hazard.x;
      if (Math.abs(dx) < 5) {
        hazard.patrolIndex = (hazard.patrolIndex + 1) % hazard.patrolPath.length;
      } else {
        hazard.x += Math.sign(dx) * hazard.type.speed * dt;
      }
    }
  }
}
```

- [ ] **步骤 2：Commit**

```bash
git add js/entities/hazard.js
git commit -m "feat: 实现危险物系统"
```

---

## 阶段八：UI 和菜单（步骤 17-18）

### 任务 9：UI 系统

**文件：**
- 创建：`js/ui.js`

**步骤：**

- [ ] **步骤 1：实现 ui.js HUD + 菜单 + 游戏结束**

```javascript
// js/ui.js

export function createHUD() {
  const hud = document.createElement('div');
  hud.id = 'hud';
  hud.innerHTML = `
    <div id="score">🏆 0</div>
    <div id="oxygen">O₂ <div id="oxygen-bar" style="width:100%"></div></div>
    <div id="courage">💪 <div id="courage-bar" style="width:100%"></div></div>
    <div id="depth">🌊 深度 0m</div>
  `;
  document.body.appendChild(hud);
}

export function updateHUD(state) {
  document.getElementById('score').textContent = `🏆 ${state.score}`;
  document.getElementById('oxygen-bar').style.width = `${state.oxygen}%`;
  document.getElementById('courage-bar').style.width = `${state.courage}%`;
  document.getElementById('depth').textContent = `🌊 深度 ${Math.round(state.depth)}m`;
}

export function showMenu() {
  const menu = document.createElement('div');
  menu.id = 'menu';
  menu.innerHTML = `
    <h1>🐚 深海珍珠猎人</h1>
    <button id="start-btn">开始冒险</button>
  `;
  document.body.appendChild(menu);
}

export function showGameOver(state) {
  const overlay = document.createElement('div');
  overlay.id = 'game-over';
  overlay.innerHTML = `
    <h2>游戏结束</h2>
    <p>得分: ${state.score}</p>
    <p>最大深度: ${state.maxDepthThisRun}m</p>
    <button id="retry-btn">再试一次</button>
  `;
  document.body.appendChild(overlay);
}
```

- [ ] **步骤 2：Commit**

```bash
git add js/ui.js
git commit -m "feat: 实现UI和菜单系统"
```

---

## 阶段九：集成和主循环（步骤 19-20）

### 任务 10：主循环 + 全系统集成

**文件：**
- 修改：`js/main.js`

**步骤：**

- [ ] **步骤 1：实现 main.js 完整主循环**

```javascript
// js/main.js
import * as audio from './audio.js';
import * as camera from './camera.js';
import * as state from './game-state.js';
import * as physics from './physics.js';
import * as player from './entities/player.js';
import * as treasures from './entities/treasure.js';
import * as hazards from './entities/hazard.js';
import * as renderer from './renderer.js';
import * as ui from './ui.js';

let playerObj, treasureList, hazardList;
let lastTime = 0;

async function init() {
  renderer.initRenderer();
  ui.createHUD();
  ui.showMenu();
  document.getElementById('start-btn').addEventListener('click', startGame);
}

async function startGame() {
  document.getElementById('menu').remove();
  await audio.initAudio();
  await camera.initCamera();
  state.setState(s => ({ ...s, phase: 'playing' }));
  playerObj = player.createPlayer();
  treasureList = treasures.spawnTreasures(state.getState().chapter, 15);
  hazardList = hazards.createHazardsForChapter(state.getState().chapter);
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function gameLoop(now) {
  if (state.getState().phase !== 'playing') return;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // 输入
  const volume = audio.getVolume();
  const horizontalOffset = camera.getHorizontalOffset();

  // 物理
  physics.updatePhysics(playerObj, volume, horizontalOffset, dt);

  // 碰撞检测
  treasures.checkCollection(playerObj, treasureList, state);
  hazards.checkDamage(playerObj, hazardList, state);

  // 生存消耗
  state.setState(s => ({
    ...s,
    oxygen: Math.max(0, s.oxygen - 0.5 * dt),
    courage: Math.max(0, s.courage + (volume > 0.05 ? 5 : -10) * dt)
  }));

  // 游戏状态判断
  if (state.getState().oxygen <= 0 || state.getState().courage <= 0) {
    state.setState(s => ({ ...s, phase: 'game_over' }));
    ui.showGameOver(state.getState());
  }

  // 渲染
  renderer.clear();
  renderer.drawTreasures(treasureList);
  renderer.drawHazards(hazardList);
  renderer.drawPlayer(playerObj);
  ui.updateHUD(state.getState());

  requestAnimationFrame(gameLoop);
}

init();
```

- [ ] **步骤 2：浏览器测试完整流程**

启动 → 菜单 → 授权麦克风+摄像头 → 游戏开始 → 验证双控制生效 → 验证宝物收集 → 验证氧气消耗 → 验证游戏结束

- [ ] **步骤 3：Commit**

```bash
git add js/main.js
git commit -m "feat: 完成主循环和全系统集成"
```

---

## 阶段十：第一关完整可玩（步骤 21-22）

### 任务 11：第一章完整通关流程

**目标：** 玩家可以完成第一章，收集宝物，返回水面，记录分数。

**文件：**
- 修改：`js/main.js`（通关判定）
- 修改：`js/ui.js`（通关动画）
- 添加：`js/entities/events.js`（随机事件）

**步骤：**

- [ ] **步骤 1：添加返回水面机制**

水面在画面顶部，玩家上浮超过水面即算"完成本次下潜"，结算分数

- [ ] **步骤 2：添加第一章通关判定**

当 depth >= Chapter[chapter].targetDepth 时，触发通关动画

- [ ] **步骤 3：实现随机事件（简化版）**

海龟/沉箱/流星三种事件

- [ ] **步骤 4：Commit**

```bash
git add js/main.js js/ui.js
git commit -m "feat: 第一章完整可玩流程"
```

---

## 验证清单

每个任务完成后验证：

- [ ] 页面无 JavaScript 报错
- [ ] 控制台无 Error 级别日志
- [ ] 麦克风音量条实时响应
- [ ] 摄像头位置偏移实时响应
- [ ] 潜水员在屏幕内正确移动
- [ ] 宝物接触可收集
- [ ] 氧气随时间下降
- [ ] 游戏结束判定正确

---

## 技术债务（后续处理）

以下内容不在本计划范围内，完成基础版本后再处理：

- 音效和背景音乐
- 角色皮肤/外观迭代
- 第2-5章完整内容
- AI章鱼王完整追踪逻辑
- localStorage 分数持久化
- GitHub Pages 部署

---

## 确认记录

| 日期 | 版本 | 变更 |
|------|------|------|
| 2026-04-15 | v1.0 | 创建实现计划 |
