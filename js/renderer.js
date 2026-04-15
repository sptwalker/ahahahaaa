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

export function clear() {
  if (!ctx) return;
  // 深海渐变背景
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, '#0a1628');
  gradient.addColorStop(0.3, '#0d2847');
  gradient.addColorStop(0.7, '#061220');
  gradient.addColorStop(1, '#020810');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 水面光晕
  ctx.fillStyle = 'rgba(100, 200, 255, 0.1)';
  ctx.fillRect(0, 0, WIDTH, 80);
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

export function drawTreasure(treasure) {
  if (!ctx || !treasure || treasure.collected) return;
  const t = treasure;
  // 漂浮动画
  const bob = Math.sin(Date.now() / 300 + (t.bobOffset || 0)) * 5;
  ctx.save();
  ctx.translate(t.x + (t.w || 32) / 2, t.y + (t.h || 32) / 2 + bob);
  ctx.font = '28px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.type.emoji, 0, 0);
  ctx.restore();
}

export function drawHazard(hazard) {
  if (!ctx || !hazard) return;
  const h = hazard;
  // 游泳动画
  const swim = Math.sin(Date.now() / 200 + (h.animationOffset || 0)) * 3;
  ctx.save();
  ctx.translate(h.x + (h.w || 48) / 2, h.y + (h.h || 48) / 2 + swim);
  ctx.font = h.type.isBoss ? '48px serif' : '40px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(h.type.emoji, 0, 0);
  ctx.restore();
}

export function drawDepthLine(depth, targetDepth) {
  if (!ctx) return;
  const progress = Math.min(depth / targetDepth, 1);
  const y = HEIGHT - 30 - progress * (HEIGHT - 100);
  ctx.strokeStyle = 'rgba(0, 212, 255, 0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(WIDTH, y);
  ctx.stroke();
  ctx.setLineDash([]);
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
