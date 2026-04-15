// js/entities/player.js

export function createPlayer() {
  return {
    x: window.innerWidth / 2 - 24,
    y: window.innerHeight - 200,
    velX: 0,
    velY: 0,
    width: 48,
    height: 48,
    expression: 'happy',
    invincible: false,
    invincibleTimer: 0
  };
}

export function updateExpression(player, oxygen, courage, nearHazard, volume) {
  if (player.invincible) {
    player.expression = 'hurt';
  } else if (oxygen < 20 || courage < 20) {
    player.expression = 'scared';
  } else if (nearHazard) {
    player.expression = 'scared';
  } else if (volume > 0.5) {
    player.expression = 'excited';
  } else {
    player.expression = 'happy';
  }
}

export function triggerInvincible(player, duration = 2) {
  player.invincible = true;
  player.invincibleTimer = duration;
}

export function updatePlayer(player, dt) {
  if (player.invincible) {
    player.invincibleTimer -= dt;
    if (player.invincibleTimer <= 0) {
      player.invincible = false;
      player.invincibleTimer = 0;
    }
  }
}
