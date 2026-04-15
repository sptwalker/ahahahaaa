// js/renderer.js

let canvas = null;
let ctx = null;
let WIDTH = 0;
let HEIGHT = 0;

export function initRenderer() {
  canvas = document.createElement('canvas');
  WIDTH = window.innerWidth;
  HEIGHT = window.innerHeight;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  canvas.style.cssText = 'position:absolute;top:0;left:0;z-index:1;';
  const gameEl = document.getElementById('game');
  if (gameEl) {
    gameEl.style.position = 'relative';
    gameEl.appendChild(canvas);
  } else {
    document.body.appendChild(canvas);
  }
  ctx = canvas.getContext('2d');
  console.log('✅ 渲染器初始化成功');
}

export function clear(scrollY) {
  if (!ctx) return;
  // 深海渐变背景 — 随深度变暗
  const depthRatio = Math.min(scrollY / 5000, 1); // 0~1
  const r1 = Math.round(10 - depthRatio * 8);
  const g1 = Math.round(22 - depthRatio * 18);
  const b1 = Math.round(40 - depthRatio * 30);
  const r2 = Math.round(2 - depthRatio * 2);
  const g2 = Math.round(8 - depthRatio * 6);
  const b2 = Math.round(16 - depthRatio * 10);

  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, `rgb(${r1},${g1},${b1})`);
  gradient.addColorStop(0.5, `rgb(${Math.round((r1+r2)/2)},${Math.round((g1+g2)/2)},${Math.round((b1+b2)/2)})`);
  gradient.addColorStop(1, `rgb(${r2},${g2},${b2})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 水面光晕（仅在浅水区可见）
  if (scrollY < 300) {
    const alpha = Math.max(0, 0.15 - scrollY / 2000);
    ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
    ctx.fillRect(0, 0, WIDTH, 80);
  }

  // 深度标尺（右侧）
  drawDepthRuler(scrollY);

  // 气泡粒子
  drawBubbles(scrollY);
}

function drawDepthRuler(scrollY) {
  if (!ctx) return;
  const depthM = Math.round(scrollY / 10);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  ctx.font = '11px monospace';
  ctx.textAlign = 'right';

  // 每 50m 画一个刻度
  const startDepth = Math.floor(depthM / 50) * 50;
  for (let d = startDepth; d <= startDepth + 200; d += 50) {
    const worldPx = d * 10;
    const screenY = worldPx - scrollY + HEIGHT * 0.45;
    if (screenY < -20 || screenY > HEIGHT + 20) continue;

    ctx.beginPath();
    ctx.moveTo(WIDTH - 40, screenY);
    ctx.lineTo(WIDTH - 10, screenY);
    ctx.stroke();
    ctx.fillText(`${d}m`, WIDTH - 44, screenY + 4);
  }
  ctx.restore();
}

let bubbles = [];
function ensureBubbles() {
  if (bubbles.length === 0) {
    for (let i = 0; i < 20; i++) {
      bubbles.push({
        x: Math.random() * (window.innerWidth || 800),
        phase: Math.random() * Math.PI * 2,
        speed: 20 + Math.random() * 40,
        size: 2 + Math.random() * 4,
        yOffset: Math.random() * (window.innerHeight || 600)
      });
    }
  }
}

function drawBubbles(scrollY) {
  if (!ctx) return;
  ensureBubbles();
  ctx.save();
  const t = Date.now() / 1000;
  bubbles.forEach(b => {
    const screenY = (b.yOffset - (scrollY * 0.3 + t * b.speed) % (HEIGHT + 40)) % (HEIGHT + 40);
    const y = screenY < 0 ? screenY + HEIGHT + 40 : screenY;
    const x = b.x + Math.sin(t * 0.5 + b.phase) * 15;
    ctx.beginPath();
    ctx.arc(x, y, b.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(150, 220, 255, ${0.15 + Math.sin(t + b.phase) * 0.08})`;
    ctx.fill();
  });
  ctx.restore();
}

export function drawPlayer(player) {
  if (!ctx || !player) return;
  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height / 2);

  // 无敌闪烁效果
  if (player.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }

  // 身体（黄色圆形）
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#f5d742';
  ctx.fill();
  ctx.strokeStyle = '#c9a827';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 头盔气泡
  ctx.beginPath();
  ctx.arc(0, -6, 10, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fill();

  // 表情
  const faces = {
    happy: '😊',
    excited: '😆',
    scared: '😨',
    hurt: '😱'
  };
  ctx.font = '18px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(faces[player.expression] || '😊', 0, 2);

  ctx.restore();
}

// 绘制宝物（世界坐标 → 屏幕坐标）
export function drawTreasure(treasure, scrollY) {
  if (!ctx || !treasure || treasure.collected) return;
  const t = treasure;
  const screenY = t.worldY - scrollY;
  // 仅绘制屏幕可见范围内的
  if (screenY < -60 || screenY > HEIGHT + 60) return;

  const bob = Math.sin(Date.now() / 300 + (t.bobOffset || 0)) * 5;
  ctx.save();
  ctx.translate(t.x + (t.w || 32) / 2, screenY + (t.h || 32) / 2 + bob);
  ctx.font = '28px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.type.emoji, 0, 0);
  ctx.restore();
}

// 绘制危险物（世界坐标 → 屏幕坐标）
export function drawHazard(hazard, scrollY) {
  if (!ctx || !hazard) return;
  const h = hazard;
  const screenY = h.worldY - scrollY;
  if (screenY < -80 || screenY > HEIGHT + 80) return;

  const swim = Math.sin(Date.now() / 200 + (h.animationOffset || 0)) * 3;
  ctx.save();
  ctx.translate(h.x + (h.w || 48) / 2, screenY + (h.h || 48) / 2 + swim);
  ctx.font = h.type.isBoss ? '48px serif' : '40px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(h.type.emoji, 0, 0);
  ctx.restore();
}

export function drawDepthLine(depth, targetDepth, scrollY) {
  if (!ctx) return;
  const targetWorldY = targetDepth * 10;
  const screenY = targetWorldY - scrollY;
  if (screenY < -10 || screenY > HEIGHT + 10) return;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 200, 0, 0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(0, screenY);
  ctx.lineTo(WIDTH, screenY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(255, 200, 0, 0.7)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🎯 目标 ${targetDepth}m`, 10, screenY - 8);
  ctx.restore();
}

export function getCanvas() {
  return canvas;
}

export function getCtx() {
  return ctx;
}

export function resize() {
  if (!canvas) return;
  WIDTH = window.innerWidth;
  HEIGHT = window.innerHeight;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
}
