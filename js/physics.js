// js/physics.js

const GRAVITY = 600;      // px/s² 重力加速度
const DAMPING = 0.97;     // 速度阻尼
const GROUND_H = 60;      // 地面高度 px
const FORCE_COEFF = 5;    // 力量系数

export function updatePhysics(player, volume, horizontalOffset, dt) {
  if (!player) return;

  // 垂直方向：音量控制上下
  const upForce = volume * FORCE_COEFF * 300;
  const acc = upForce - GRAVITY;
  player.velY += acc * dt;
  player.velY *= DAMPING;
  player.y += player.velY * dt;

  // 地面碰撞
  if (player.y < 0) {
    player.y = 0;
    player.velY = Math.abs(player.velY) * 0.3; // 弹跳
  }

  // 天花板（画面顶部）
  const maxH = window.innerHeight - GROUND_H - player.height - 20;
  if (player.y > maxH) {
    player.y = maxH;
    player.velY = 0;
  }

  // 水平方向：摄像头控制左右
  player.x += horizontalOffset * 300 * dt;
  player.x = Math.max(0, Math.min(window.innerWidth - player.width, player.x));
}

export function checkCollision(player, item) {
  if (!player || !item || item.collected) return false;
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;
  const ix = item.x + (item.w || 32) / 2;
  const iy = item.y + (item.h || 32) / 2;
  const dx = px - ix;
  const dy = py - iy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < (player.width / 2) + (Math.min(item.w || 32, item.h || 32) / 2);
}

export function checkHazardCollision(player, hazard) {
  if (!player || !hazard) return false;
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;
  const hx = hazard.x + (hazard.w || 48) / 2;
  const hy = hazard.y + (hazard.h || 48) / 2;
  const dx = px - hx;
  const dy = py - hy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < (player.width / 2) + (Math.min(hazard.w || 48, hazard.h || 48) / 2) - 5; // 略缩小碰撞箱
}

export function getPlayerBounds() {
  return {
    left: 0,
    right: window.innerWidth,
    top: 0,
    bottom: window.innerHeight - GROUND_H - 50
  };
}
