// js/physics.js

const BUOYANCY = 200;     // px/s² 浮力（自然上浮）
const WATER_DRAG = 0.94;  // 水阻尼（比空气大）
const DIVE_COEFF = 5;     // 下潜力量系数
const SCROLL_SPEED = 80;  // 基础卷轴速度 px/s

// 更新玩家在屏幕上的垂直位置（小幅浮动）和卷轴滚动
export function updatePhysics(player, volume, horizontalOffset, dt, scrollState) {
  if (!player) return;

  const H = window.innerHeight;
  const screenMid = H * 0.45; // 玩家锚定在屏幕偏上位置

  // 垂直方向：声音越大 → 下潜力越强
  const diveForce = volume * DIVE_COEFF * 400;   // 向下的力
  const netForce = diveForce - BUOYANCY;          // 净力 = 下潜力 - 浮力

  // 更新卷轴速度（正值 = 向下滚动 = 下潜）
  scrollState.scrollVel += netForce * dt;
  scrollState.scrollVel *= WATER_DRAG;

  // 限制卷轴速度
  scrollState.scrollVel = Math.max(-200, Math.min(600, scrollState.scrollVel));

  // 不能上浮到水面以上
  if (scrollState.scrollY + scrollState.scrollVel * dt < 0) {
    scrollState.scrollY = 0;
    scrollState.scrollVel = Math.max(0, scrollState.scrollVel);
  } else {
    scrollState.scrollY += scrollState.scrollVel * dt;
  }

  // 玩家屏幕 Y 位置：锚定在中部，随声音小幅偏移
  const targetScreenY = screenMid + (volume > 0.1 ? 40 : -20);
  player.y += (targetScreenY - player.y) * 3 * dt; // 平滑跟随
  player.y = Math.max(40, Math.min(H - 100, player.y));

  // 水平方向：摄像头控制左右
  player.x += horizontalOffset * 300 * dt;
  player.x = Math.max(0, Math.min(window.innerWidth - player.width, player.x));
}

export function checkCollision(player, item, scrollY) {
  if (!player || !item || item.collected) return false;
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;
  // item 使用世界坐标，转换为屏幕坐标
  const ix = item.x + (item.w || 32) / 2;
  const iy = (item.worldY - scrollY) + (item.h || 32) / 2;
  const dx = px - ix;
  const dy = py - iy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < (player.width / 2) + (Math.min(item.w || 32, item.h || 32) / 2);
}

export function checkHazardCollision(player, hazard, scrollY) {
  if (!player || !hazard) return false;
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;
  const hx = hazard.x + (hazard.w || 48) / 2;
  const hy = (hazard.worldY - scrollY) + (hazard.h || 48) / 2;
  const dx = px - hx;
  const dy = py - hy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < (player.width / 2) + (Math.min(hazard.w || 48, hazard.h || 48) / 2) - 5;
}

export function getPlayerBounds() {
  return {
    left: 0,
    right: window.innerWidth,
    top: 0,
    bottom: window.innerHeight - 50
  };
}
