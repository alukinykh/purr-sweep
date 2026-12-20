import {
  ARENA,
  BOX_EVENT,
  CAT_TUNNEL,
  LASER_EVENT,
  PHYSICS,
  ROUND,
  RUG_AREA,
  TOY_BALL,
} from './config.js';
import {
  findWalkablePosition,
  randomBetween,
  spawnMess,
  spawnParticles,
} from './entities.js';
import { audio } from './audio.js';
import { t } from './i18n.js';

const pressedKeys = new Set();
const touchInput = { ix: 0, iy: 0, dash: false };
let lastBumpTime = 0;

export function setTouchInput(ix, iy) {
  touchInput.ix = ix;
  touchInput.iy = iy;
}

export function setTouchDash(active) {
  touchInput.dash = Boolean(active);
}

export function resetTouchInput() {
  touchInput.ix = 0;
  touchInput.iy = 0;
  touchInput.dash = false;
}

export function initInputListeners(getScreen) {
  window.addEventListener('keydown', (e) => {
    if (
      getScreen() === 'playing' &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)
    ) {
      e.preventDefault();
    }
    pressedKeys.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    pressedKeys.delete(e.code);
  });

  window.addEventListener('blur', () => {
    pressedKeys.clear();
  });
}

export function getPlayerInput(controlType, mode) {
  let ix = 0;
  let iy = 0;
  let dash = false;

  if (controlType === 'human' || controlType === 'guest') {
    if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) iy -= 1;
    if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) iy += 1;
    if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) ix -= 1;
    if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) ix += 1;
    dash =
      pressedKeys.has('Space') ||
      pressedKeys.has('ShiftLeft') ||
      pressedKeys.has('ShiftRight') ||
      touchInput.dash;

    // Combine keyboard with analog touch joystick if active
    if (ix === 0 && iy === 0 && (touchInput.ix !== 0 || touchInput.iy !== 0)) {
      ix = touchInput.ix;
      iy = touchInput.iy;
      const mag = Math.hypot(ix, iy);
      if (mag > 1) {
        ix /= mag;
        iy /= mag;
      }
      return { ix, iy, dash };
    }
  }

  const len = Math.hypot(ix, iy);
  if (len > 0) {
    ix /= len;
    iy /= len;
  }

  return { ix, iy, dash };
}

function normalizeAngleDiff(target, current) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function isOnRug(x, y, rug) {
  if (!rug) return false;
  return (
    x >= rug.x &&
    x <= rug.x + rug.width &&
    y >= rug.y &&
    y <= rug.y + rug.height
  );
}

function isInPuddle(x, y, puddles) {
  for (const p of puddles) {
    const dx = x - p.x;
    const dy = y - p.y;
    if (dx * dx + dy * dy <= p.radius * p.radius) {
      return true;
    }
  }
  return false;
}

export function updateVacuumMotion(cat, input, dt, state) {
  const { ix, iy, dash = false } = input;
  const hasInput = ix !== 0 || iy !== 0;

  // Dash cooldown & activation
  if (cat.dashCooldown > 0) {
    cat.dashCooldown = Math.max(0, cat.dashCooldown - dt);
  }
  if (cat.dashTimer > 0) {
    cat.dashTimer = Math.max(0, cat.dashTimer - dt);
  }
  if (dash && cat.dashCooldown <= 0) {
    cat.dashTimer = PHYSICS.dashDuration;
    cat.dashCooldown = PHYSICS.dashCooldown;
    const dx = hasInput ? ix : Math.cos(cat.angle);
    const dy = hasInput ? iy : Math.sin(cat.angle);
    const dashSpeed = PHYSICS.maxSpeed * PHYSICS.dashSpeedMultiplier;
    cat.vx = dx * dashSpeed;
    cat.vy = dy * dashSpeed;
    spawnParticles(state, cat.x, cat.y, cat.appearance.vacuumLed, 7, null);
    audio.playDash();
    state.pendingEvents?.push({
      kind: 'dash',
      x: cat.x,
      y: cat.y,
      color: cat.appearance.vacuumLed,
    });
  }

  // Check if vacuum is zooming through the pass-through white cat tunnel (when present in room)
  const tunnel = state.tunnel;
  const inTunnel =
    tunnel &&
    cat.x >= tunnel.x &&
    cat.x <= tunnel.x + tunnel.width &&
    cat.y >= tunnel.y &&
    cat.y <= tunnel.y + tunnel.height;
  if (inTunnel) {
    cat.tunnelBoostTimer = tunnel.boostDuration;
  } else if (cat.tunnelBoostTimer > 0) {
    cat.tunnelBoostTimer = Math.max(0, cat.tunnelBoostTimer - dt);
  }

  if (cat.boxBuffTimer > 0) {
    cat.boxBuffTimer = Math.max(0, cat.boxBuffTimer - dt);
  }
  if (cat.tangleTimer > 0) {
    cat.tangleTimer = Math.max(0, cat.tangleTimer - dt);
  }

  const hasBoxShield = (cat.boxBuffTimer || 0) > 0;
  const isTangled = (cat.tangleTimer || 0) > 0;
  const onPuddle = !hasBoxShield && isInPuddle(cat.x, cat.y, state.puddles || []);
  const onRug = !onPuddle && isOnRug(cat.x, cat.y, state.rug);

  const tunnelMult = cat.tunnelBoostTimer > 0 ? (tunnel?.boostMultiplier || CAT_TUNNEL.boostMultiplier) : 1;
  const dashMult = cat.dashTimer > 0 ? PHYSICS.dashSpeedMultiplier : 1;
  const boxMult = hasBoxShield ? BOX_EVENT.speedMultiplier : 1;
  const tangleMult = isTangled ? 0.42 : 1;
  const speedBoost = Math.max(tunnelMult, dashMult) * boxMult * tangleMult;

  // Room-driven surface friction & drift (Kitchen tiles have lower friction)
  const roomFriction = state.room?.frictionScale ?? 1.0;
  const roomTurnDamp = state.room?.turnDampingScale ?? 1.0;
  const turnDamping = (onPuddle ? 0.45 : onRug ? 2.45 : 1.8) * roomTurnDamp;
  const coastDrag = (onPuddle ? PHYSICS.drag * 0.25 : onRug ? PHYSICS.drag * 1.25 : PHYSICS.drag) * roomFriction;

  if (hasInput) {
    // Emit drift dust clouds when sharply reversing or sliding on a puddle at speed
    const curSpeed = Math.hypot(cat.vx, cat.vy);
    cat.driftParticleTimer = Math.max(0, (cat.driftParticleTimer || 0) - dt);
    if (curSpeed > 145 && cat.driftParticleTimer <= 0) {
      const dot = (cat.vx / curSpeed) * ix + (cat.vy / curSpeed) * iy;
      if (dot < -0.25 || onPuddle) {
        cat.driftParticleTimer = 0.08;
        spawnParticles(
          state,
          cat.x - (cat.vx / curSpeed) * 14,
          cat.y - (cat.vy / curSpeed) * 14,
          onPuddle ? '#9ad5f5' : '#f2e6d5',
          3,
          null
        );
      }
    }

    const accelMult = onPuddle ? 0.65 : 1;
    cat.vx += ix * PHYSICS.acceleration * speedBoost * accelMult * dt;
    cat.vy += iy * PHYSICS.acceleration * speedBoost * accelMult * dt;

    const damping = Math.exp(-turnDamping * dt);
    cat.vx *= damping;
    cat.vy *= damping;

    const speed = Math.hypot(cat.vx, cat.vy);
    const maxSpd = PHYSICS.maxSpeed * speedBoost;
    if (speed > maxSpd) {
      const scale = maxSpd / speed;
      cat.vx *= scale;
      cat.vy *= scale;
    }

    cat.idleTimer = 0;
    if (cat.begTimer > 0 && cat.begTimer <= 0.25) {
      cat.begTimer = 0;
    }
  } else {
    const damping = Math.exp(-coastDrag * dt);
    cat.vx *= damping;
    cat.vy *= damping;

    if (Math.hypot(cat.vx, cat.vy) < 4) {
      cat.vx = 0;
      cat.vy = 0;
      cat.idleTimer += dt;
      if (cat.id === 'p1' && cat.idleTimer >= 1.1) {
        cat.begTimer = 0.22;
      }
    }
  }

  if (cat.begTimer > 0) {
    cat.begTimer = Math.max(0, cat.begTimer - dt);
  }

  cat.x += cat.vx * dt;
  cat.y += cat.vy * dt;

  // Apply cosmetic spin-out from heavy ramming before smoothly returning to movement angle
  if (Math.abs(cat.spinVelocity || 0) > 0.2) {
    cat.angle += cat.spinVelocity * dt;
    cat.spinVelocity *= Math.exp(-9.5 * dt);
  } else {
    cat.spinVelocity = 0;
    const speed = Math.hypot(cat.vx, cat.vy);
    if (speed > 18) {
      const targetAngle = Math.atan2(cat.vy, cat.vx);
      cat.angle += normalizeAngleDiff(targetAngle, cat.angle) * Math.min(1, dt * 12);
    }
  }
}

function resolveWallCollisions(cat) {
  const minX = ARENA.wallPadding + cat.radius;
  const maxX = ARENA.width - ARENA.wallPadding - cat.radius;
  const minY = ARENA.wallPadding + cat.radius;
  const maxY = ARENA.height - ARENA.wallPadding - cat.radius;

  if (cat.x < minX) {
    cat.x = minX;
    if (cat.vx < 0) cat.vx = -cat.vx * PHYSICS.wallBounce;
  } else if (cat.x > maxX) {
    cat.x = maxX;
    if (cat.vx > 0) cat.vx = -cat.vx * PHYSICS.wallBounce;
  }

  if (cat.y < minY) {
    cat.y = minY;
    if (cat.vy < 0) cat.vy = -cat.vy * PHYSICS.wallBounce;
  } else if (cat.y > maxY) {
    cat.y = maxY;
    if (cat.vy > 0) cat.vy = -cat.vy * PHYSICS.wallBounce;
  }
}

function resolveObstacleCollisions(cat, obstacles) {
  for (const obs of obstacles) {
    const closestX = Math.max(obs.x, Math.min(cat.x, obs.x + obs.width));
    const closestY = Math.max(obs.y, Math.min(cat.y, obs.y + obs.height));
    let dx = cat.x - closestX;
    let dy = cat.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= cat.radius * cat.radius) {
      continue;
    }

    let nx;
    let ny;
    let overlap;

    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      nx = dx / dist;
      ny = dy / dist;
      overlap = cat.radius - dist;
    } else {
      // Fallback if center is inside AABB
      const leftPen = cat.x - obs.x;
      const rightPen = obs.x + obs.width - cat.x;
      const topPen = cat.y - obs.y;
      const bottomPen = obs.y + obs.height - cat.y;
      const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
      if (minPen === leftPen) {
        nx = -1;
        ny = 0;
      } else if (minPen === rightPen) {
        nx = 1;
        ny = 0;
      } else if (minPen === topPen) {
        nx = 0;
        ny = -1;
      } else {
        nx = 0;
        ny = 1;
      }
      overlap = cat.radius + minPen;
    }

    cat.x += nx * overlap;
    cat.y += ny * overlap;

    const vn = cat.vx * nx + cat.vy * ny;
    if (vn < 0) {
      cat.vx -= (1 + PHYSICS.obstacleBounce) * vn * nx;
      cat.vy -= (1 + PHYSICS.obstacleBounce) * vn * ny;
    }
  }
}

function resolveKnockables(cat, state) {
  const impactSpeed = Math.hypot(cat.vx, cat.vy);

  for (const obj of state.knockables) {
    const dx = cat.x - obj.x;
    const dy = cat.y - obj.y;
    const minDist = cat.radius + obj.radius;
    const distSq = dx * dx + dy * dy;

    if (distSq >= minDist * minDist) {
      continue;
    }

    const dist = Math.max(0.001, Math.sqrt(distSq));
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = minDist - dist;

    cat.x += nx * overlap;
    cat.y += ny * overlap;

    const vn = cat.vx * nx + cat.vy * ny;
    if (vn < 0) {
      cat.vx -= (1 + PHYSICS.obstacleBounce) * vn * nx;
      cat.vy -= (1 + PHYSICS.obstacleBounce) * vn * ny;
    }

    if (!obj.tipped && obj.cooldown <= 0 && impactSpeed >= obj.tipSpeedThreshold) {
      obj.tipped = true;
      obj.cooldown = obj.cooldownDuration;
      obj.tipAngle = Math.atan2(dy, dx) + 0.65;

      const forceKind = obj.kind === 'feeder' ? 'kibble' : obj.kind === 'milk' ? 'milk' : null;
      for (let i = 0; i < obj.burstCount; i += 1) {
        spawnMess(state, {
          forceKind,
          nearX: obj.x,
          nearY: obj.y,
          ignoreCap: true,
        });
      }

      let particleColor = '#74bf78';
      let labelText = t('callout.crash');
      if (obj.kind === 'water' || obj.kind === 'milk') {
        const isMilk = obj.kind === 'milk';
        particleColor = isMilk ? '#fff9ef' : '#7be3d8';
        labelText = isMilk ? t('callout.milk') : t('callout.splash');
        state.puddles.push({
          kind: isMilk ? 'milk' : 'water',
          x: Math.max(ARENA.wallPadding + 48, Math.min(ARENA.width - ARENA.wallPadding - 48, obj.x - nx * 24)),
          y: Math.max(ARENA.wallPadding + 48, Math.min(ARENA.height - ARENA.wallPadding - 48, obj.y - ny * 24)),
          radius: PHYSICS.puddleRadius,
          life: PHYSICS.puddleDuration,
          maxLife: PHYSICS.puddleDuration,
        });
      } else if (obj.kind === 'feeder') {
        particleColor = '#d6904c';
        labelText = t('callout.kibble');
      }

      spawnParticles(state, obj.x, obj.y, particleColor, 12, labelText);
      audio.playTipOver();
      state.shakeTimer = 0.16;
      state.shakeIntensity = 6;
      state.pendingEvents?.push({
        kind: 'tip',
        x: obj.x,
        y: obj.y,
        color: particleColor,
        count: 12,
        text: labelText,
        shake: 6,
      });
    }
  }
}

function resolveVacuumPairCollision(v1, v2, state) {
  const dx = v2.x - v1.x;
  const dy = v2.y - v1.y;
  const minDist = v1.radius + v2.radius;
  const distSq = dx * dx + dy * dy;

  if (distSq >= minDist * minDist) {
    return;
  }

  const dist = Math.max(0.001, Math.sqrt(distSq));
  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;

  const m1 = v1.mass || 4;
  const m2 = v2.mass || 4;
  const invM1 = 1 / m1;
  const invM2 = 1 / m2;
  const invMassSum = invM1 + invM2;

  // Separate overlap proportional to inverse mass
  v1.x -= nx * ((overlap + 1) * (invM1 / invMassSum));
  v1.y -= ny * ((overlap + 1) * (invM1 / invMassSum));
  v2.x += nx * ((overlap + 1) * (invM2 / invMassSum));
  v2.y += ny * ((overlap + 1) * (invM2 / invMassSum));

  const rvx = v2.vx - v1.vx;
  const rvy = v2.vy - v1.vy;
  const velAlongNormal = rvx * nx + rvy * ny;

  if (velAlongNormal < 0) {
    const restitution = 0.95;
    const impulseMag = (-(1 + restitution) * velAlongNormal) / invMassSum;
    const shield1 = (v1.boxBuffTimer || 0) > 0 ? 0.15 : 1;
    const shield2 = (v2.boxBuffTimer || 0) > 0 ? 0.15 : 1;

    v1.vx -= impulseMag * invM1 * nx * shield1;
    v1.vy -= impulseMag * invM1 * ny * shield1;
    v2.vx += impulseMag * invM2 * nx * shield2;
    v2.vy += impulseMag * invM2 * ny * shield2;

    // Extra punchy arcade knockback on high-speed rams
    const impactStrength = -velAlongNormal;
    if (impactStrength > 95) {
      const bonus = PHYSICS.vacuumBounceImpulse * 0.45;
      v1.vx -= bonus * (invM1 / invMassSum) * nx * shield1;
      v1.vy -= bonus * (invM1 / invMassSum) * ny * shield1;
      v2.vx += bonus * (invM2 / invMassSum) * nx * shield2;
      v2.vy += bonus * (invM2 / invMassSum) * ny * shield2;

      // Cosmetic spin-out on the struck vacuum
      const spinDir = v1.x * ny - v1.y * nx >= 0 ? 1 : -1;
      v1.spinVelocity = -spinDir * 11 * (invM1 / invMassSum);
      v2.spinVelocity = spinDir * 11 * (invM2 / invMassSum);

      const hitX = (v1.x + v2.x) * 0.5;
      const hitY = (v1.y + v2.y) * 0.5;
      spawnParticles(state, hitX, hitY, '#fff3d6', 8, t('callout.bonk'));
      state.shakeTimer = 0.14;
      state.shakeIntensity = 5;
      state.pendingEvents?.push({
        kind: 'tip',
        x: hitX,
        y: hitY,
        color: '#fff3d6',
        count: 8,
        text: t('callout.bonk'),
        shake: 5,
      });
    }

    const now = performance.now();
    if (now - lastBumpTime > 150) {
      lastBumpTime = now;
      audio.playBump();
      state.pendingEvents?.push({ kind: 'bump' });
    }
  }
}

function resolveMessPickups(cat, state) {
  for (let i = state.messes.length - 1; i >= 0; i -= 1) {
    const mess = state.messes[i];
    const dx = cat.x - mess.x;
    const dy = cat.y - mess.y;
    const pickupRadius = cat.radius + mess.radius - 2;

    if (dx * dx + dy * dy <= pickupRadius * pickupRadius) {
      state.messes.splice(i, 1);
      cat.score += mess.points;
      cat.comboCount = cat.comboTimer > 0 ? cat.comboCount + 1 : 1;
      cat.comboTimer = ROUND.comboWindowSeconds;

      const isRare = mess.kind === 'rare' || mess.kind === 'golden_fish';
      const color = isRare ? '#ffd166' : cat.appearance.accentColor;
      const count = mess.kind === 'golden_fish' ? 18 : isRare ? 12 : 7;
      const text =
        mess.kind === 'golden_fish'
          ? 'GOLDEN +5!'
          : cat.comboCount >= 2
          ? `+${mess.points} x${cat.comboCount}!`
          : `+${mess.points}`;
      spawnParticles(state, mess.x, mess.y, color, count, text);
      audio.playClean(isRare, cat.comboCount);
      state.pendingEvents?.push({
        kind: 'clean',
        isRare,
        combo: cat.comboCount,
        x: mess.x,
        y: mess.y,
        color,
        count,
        text,
      });

      if (cat.id === 'p1' && mess.kind === 'kibble') {
        cat.begTimer = 0.85;
      }
    }
  }
}

function updateToysPhysics(state, dt) {
  if (!state.toys) return;

  for (const toy of state.toys) {
    // Vacuums playfully kick toys without losing any speed
    for (const cat of state.vacuums) {
      const dx = toy.x - cat.x;
      const dy = toy.y - cat.y;
      const minDist = cat.radius + toy.radius;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDist * minDist) {
        const dist = Math.max(0.001, Math.sqrt(distSq));
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;
        toy.x += nx * (overlap + 1);
        toy.y += ny * (overlap + 1);

        const catSpeed = Math.hypot(cat.vx, cat.vy);
        const kick = Math.max(140, catSpeed * 1.35);
        toy.vx = nx * kick + cat.vx * 0.35;
        toy.vy = ny * kick + cat.vy * 0.35;
        toy.spin = (Math.random() - 0.5) * 14;
      }
    }

    toy.x += toy.vx * dt;
    toy.y += toy.vy * dt;
    toy.angle = (toy.angle || 0) + (toy.spin || 0) * dt;

    const drag = Math.exp(-3.4 * dt);
    toy.vx *= drag;
    toy.vy *= drag;
    toy.spin *= drag;

    if (Math.hypot(toy.vx, toy.vy) < 4) {
      toy.vx = 0;
      toy.vy = 0;
      toy.spin = 0;
    }

    // Bounce toys off room walls
    const minX = ARENA.wallPadding + toy.radius;
    const maxX = ARENA.width - ARENA.wallPadding - toy.radius;
    const minY = ARENA.wallPadding + toy.radius;
    const maxY = ARENA.height - ARENA.wallPadding - toy.radius;
    if (toy.x < minX) {
      toy.x = minX;
      toy.vx = Math.abs(toy.vx) * 0.7;
    } else if (toy.x > maxX) {
      toy.x = maxX;
      toy.vx = -Math.abs(toy.vx) * 0.7;
    }
    if (toy.y < minY) {
      toy.y = minY;
      toy.vy = Math.abs(toy.vy) * 0.7;
    } else if (toy.y > maxY) {
      toy.y = maxY;
      toy.vy = -Math.abs(toy.vy) * 0.7;
    }

    // Bounce toys off static furniture
    for (const obs of state.obstacles) {
      const cx = Math.max(obs.x, Math.min(toy.x, obs.x + obs.width));
      const cy = Math.max(obs.y, Math.min(toy.y, obs.y + obs.height));
      const dx = toy.x - cx;
      const dy = toy.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0.0001 && distSq < toy.radius * toy.radius) {
        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;
        toy.x += nx * (toy.radius - dist);
        toy.y += ny * (toy.radius - dist);
        const vn = toy.vx * nx + toy.vy * ny;
        if (vn < 0) {
          toy.vx -= 1.65 * vn * nx;
          toy.vy -= 1.65 * vn * ny;
        }
      }
    }
  }
}

function resolveBallObstacleBounce(ball, obs, bounce) {
  const closestX = Math.max(obs.x, Math.min(ball.x, obs.x + obs.width));
  const closestY = Math.max(obs.y, Math.min(ball.y, obs.y + obs.height));
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= ball.radius * ball.radius) return;

  let nx = 0;
  let ny = 0;
  let overlap = 0;
  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    nx = dx / dist;
    ny = dy / dist;
    overlap = ball.radius - dist;
  } else {
    const leftPen = ball.x - obs.x;
    const rightPen = obs.x + obs.width - ball.x;
    const topPen = ball.y - obs.y;
    const bottomPen = obs.y + obs.height - ball.y;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
    if (minPen === leftPen) nx = -1;
    else if (minPen === rightPen) nx = 1;
    else if (minPen === topPen) ny = -1;
    else ny = 1;
    overlap = ball.radius + minPen;
  }

  ball.x += nx * overlap;
  ball.y += ny * overlap;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + bounce) * vn * nx;
    ball.vy -= (1 + bounce) * vn * ny;
  }
}

function stepLaserEvent(state, dt) {
  const laser = state.laser;
  if (!laser) return;

  if (!laser.active) {
    laser.spawnTimer += dt;
    if (laser.spawnTimer >= LASER_EVENT.spawnInterval) {
      const pos = findWalkablePosition(state, LASER_EVENT.radius + 10, null, null, 95, true);
      if (pos) {
        laser.active = true;
        laser.x = pos.x;
        laser.y = pos.y;
        laser.vx = 0;
        laser.vy = 0;
        laser.activeTimer = LASER_EVENT.activeDuration;
        laser.spawnTimer = 0;
        laser.retargetTimer = 0;
      }
    }
    return;
  }

  laser.activeTimer -= dt;
  if (laser.activeTimer <= 0) {
    laser.active = false;
    return;
  }

  laser.retargetTimer -= dt;
  const distToTarget = Math.hypot(laser.targetX - laser.x, laser.targetY - laser.y);
  if (laser.retargetTimer <= 0 || distToTarget < 24) {
    const next = findWalkablePosition(state, LASER_EVENT.radius + 14, null, null, 95, true);
    if (next) {
      laser.targetX = next.x;
      laser.targetY = next.y;
    }
    laser.retargetTimer = LASER_EVENT.retargetInterval;
  }

  const dx = laser.targetX - laser.x;
  const dy = laser.targetY - laser.y;
  const dist = Math.max(0.001, Math.hypot(dx, dy));
  const desiredVx = (dx / dist) * LASER_EVENT.speed;
  const desiredVy = (dy / dist) * LASER_EVENT.speed;
  const steer = 1 - Math.exp(-7 * dt);
  laser.vx += (desiredVx - laser.vx) * steer;
  laser.vy += (desiredVy - laser.vy) * steer;

  laser.x += laser.vx * dt;
  laser.y += laser.vy * dt;

  // Keep laser dot cleanly inside walls and outside static furniture/tunnel
  const pad = ARENA.wallPadding + LASER_EVENT.radius + 4;
  if (laser.x < pad) {
    laser.x = pad;
    laser.vx = Math.abs(laser.vx);
  } else if (laser.x > ARENA.width - pad) {
    laser.x = ARENA.width - pad;
    laser.vx = -Math.abs(laser.vx);
  }
  if (laser.y < pad) {
    laser.y = pad;
    laser.vy = Math.abs(laser.vy);
  } else if (laser.y > ARENA.height - pad) {
    laser.y = ARENA.height - pad;
    laser.vy = -Math.abs(laser.vy);
  }

  const laserBody = { x: laser.x, y: laser.y, vx: laser.vx, vy: laser.vy, radius: LASER_EVENT.radius + 2 };
  for (const obs of state.obstacles) {
    resolveBallObstacleBounce(laserBody, obs, 0.9);
  }
  if (state.tunnel) {
    resolveBallObstacleBounce(laserBody, state.tunnel, 0.9);
  }
  laser.x = laserBody.x;
  laser.y = laserBody.y;
  laser.vx = laserBody.vx;
  laser.vy = laserBody.vy;

  for (const cat of state.vacuums) {
    const cdx = cat.x - laser.x;
    const cdy = cat.y - laser.y;
    const catchR = cat.radius + LASER_EVENT.radius;
    if (cdx * cdx + cdy * cdy <= catchR * catchR) {
      cat.score += LASER_EVENT.points;
      laser.active = false;
      spawnParticles(state, laser.x, laser.y, '#ff4d5a', 14, t('callout.laser'));
      audio.playLaserCatch();
      state.pendingEvents?.push({
        kind: 'laser_catch',
        x: laser.x,
        y: laser.y,
      });
      return;
    }
  }
}

function stepBoxEvent(state, dt) {
  const box = state.box;
  if (!box) return;

  if (!box.active) {
    box.spawnTimer += dt;
    if (box.spawnTimer >= BOX_EVENT.spawnInterval) {
      const pos =
        findWalkablePosition(state, BOX_EVENT.radius + 6, ARENA.width * 0.5, ARENA.height * 0.5, 140, true) ||
        findWalkablePosition(state, BOX_EVENT.radius + 6, null, null, 95, true);
      if (pos) {
        box.active = true;
        box.x = pos.x;
        box.y = pos.y;
        box.lifeTimer = BOX_EVENT.lifetime;
        box.spawnTimer = 0;
      }
    }
    return;
  }

  box.lifeTimer -= dt;
  if (box.lifeTimer <= 0) {
    box.active = false;
    return;
  }

  for (const cat of state.vacuums) {
    const dx = cat.x - box.x;
    const dy = cat.y - box.y;
    const claimR = cat.radius + box.radius - 2;
    if (dx * dx + dy * dy <= claimR * claimR) {
      box.active = false;
      cat.boxBuffTimer = BOX_EVENT.buffDuration;
      spawnParticles(state, box.x, box.y, '#ffd166', 12, t('callout.box'));
      audio.playBoxClaim();
      state.pendingEvents?.push({
        kind: 'box_claim',
        x: box.x,
        y: box.y,
      });
      return;
    }
  }
}

function stepToyBall(state, dt) {
  const ball = state.ball;
  if (!ball) return;

  if (ball.hitCooldown > 0) {
    ball.hitCooldown = Math.max(0, ball.hitCooldown - dt);
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const friction = Math.exp(-TOY_BALL.friction * dt);
  ball.vx *= friction;
  ball.vy *= friction;

  const ballSpeed = Math.hypot(ball.vx, ball.vy);
  if (ballSpeed < 4) {
    ball.vx = 0;
    ball.vy = 0;
  } else {
    ball.spinAngle += (ballSpeed / Math.max(1, ball.radius)) * dt * 0.45;
  }

  const pad = ARENA.wallPadding + ball.radius;
  if (ball.x < pad) {
    ball.x = pad;
    ball.vx = Math.abs(ball.vx) * TOY_BALL.wallBounce;
  } else if (ball.x > ARENA.width - pad) {
    ball.x = ARENA.width - pad;
    ball.vx = -Math.abs(ball.vx) * TOY_BALL.wallBounce;
  }
  if (ball.y < pad) {
    ball.y = pad;
    ball.vy = Math.abs(ball.vy) * TOY_BALL.wallBounce;
  } else if (ball.y > ARENA.height - pad) {
    ball.y = ARENA.height - pad;
    ball.vy = -Math.abs(ball.vy) * TOY_BALL.wallBounce;
  }

  for (const obs of state.obstacles) {
    resolveBallObstacleBounce(ball, obs, TOY_BALL.obstacleBounce);
  }
  if (state.tunnel) {
    resolveBallObstacleBounce(ball, state.tunnel, TOY_BALL.obstacleBounce);
  }

  for (const cat of state.vacuums) {
    const dx = ball.x - cat.x;
    const dy = ball.y - cat.y;
    const minDist = cat.radius + ball.radius;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist) continue;

    const dist = Math.max(0.001, Math.sqrt(distSq));
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = minDist - dist;
    ball.x += nx * (overlap + 1);
    ball.y += ny * (overlap + 1);

    const catSpeed = Math.hypot(cat.vx, cat.vy);
    const curBallSpeed = Math.hypot(ball.vx, ball.vy);

    if (
      curBallSpeed >= TOY_BALL.hitCatSpeedThreshold &&
      ball.hitCooldown <= 0 &&
      cat.id !== ball.lastKickerId
    ) {
      if ((cat.boxBuffTimer || 0) <= 0) {
        const bnx = ball.vx / curBallSpeed;
        const bny = ball.vy / curBallSpeed;
        cat.vx += bnx * TOY_BALL.catBumpImpulse;
        cat.vy += bny * TOY_BALL.catBumpImpulse;
      }
      ball.vx *= -0.55;
      ball.vy *= -0.55;
      ball.hitCooldown = TOY_BALL.hitCooldown;
      ball.lastKickerId = null;
      spawnParticles(state, cat.x, cat.y, '#ff9f68', 7, t('callout.boing'));
      audio.playBallKick();
      state.pendingEvents?.push({
        kind: 'ball_hit',
        x: cat.x,
        y: cat.y,
      });
    } else if (catSpeed > 35 || cat.dashTimer > 0) {
      const kickSpeed = Math.min(
        TOY_BALL.maxSpeed,
        Math.max(210, catSpeed * TOY_BALL.kickMultiplier) + (cat.dashTimer > 0 ? TOY_BALL.dashKickBonus : 0)
      );
      ball.vx = nx * kickSpeed;
      ball.vy = ny * kickSpeed;
      ball.lastKickerId = cat.id;
      audio.playBallKick();
    } else {
      ball.vx = nx * 130;
      ball.vy = ny * 130;
    }
  }
}

function stepBedroomCables(state, dt) {
  const cables = state.cables;
  if (!cables || cables.length === 0) return;

  for (const cable of cables) {
    if (cable.cooldown > 0) {
      cable.cooldown = Math.max(0, cable.cooldown - dt);
      continue;
    }

    for (const cat of state.vacuums) {
      if ((cat.tangleTimer || 0) > 0 || (cat.boxBuffTimer || 0) > 0) continue;
      const dx = cat.x - cable.x;
      const dy = cat.y - cable.y;
      const hitR = cat.radius + cable.radius * 0.72;
      if (dx * dx + dy * dy <= hitR * hitR) {
        cat.tangleTimer = 1.0;
        cable.cooldown = cable.cooldownDuration || 4.5;
        cat.vx *= 0.45;
        cat.vy *= 0.45;
        spawnParticles(state, cat.x, cat.y, '#9bb7d4', 10, t('callout.tangle'));
        audio.playTangle();
        state.pendingEvents?.push({
          kind: 'tangle',
          x: cat.x,
          y: cat.y,
        });
        break;
      }
    }
  }
}

export function stepWorld(state, dt, getBotInput, getRemoteInput = null) {
  if (state.shakeTimer > 0) {
    state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  }

  // Decay temporary water puddles
  for (let i = state.puddles.length - 1; i >= 0; i -= 1) {
    state.puddles[i].life -= dt;
    if (state.puddles[i].life <= 0) {
      state.puddles.splice(i, 1);
    }
  }

  // Mid-round Golden Fish Treat (+5 pts) drop at 30s and 12s remaining
  for (const triggerSec of ROUND.goldenFishTimes) {
    if (
      state.timeRemaining <= triggerSec &&
      !state.goldenFishDropped.includes(triggerSec)
    ) {
      state.goldenFishDropped.push(triggerSec);
      const fish = spawnMess(state, {
        forceKind: 'golden_fish',
        nearX: ARENA.width * 0.5,
        nearY: ARENA.height * 0.5,
        ignoreCap: true,
      });
      if (fish) {
        spawnParticles(state, fish.x, fish.y, '#ffd166', 14, t('callout.golden'));
        audio.playGoldenDrop();
        state.pendingEvents?.push({
          kind: 'golden_drop',
          x: fish.x,
          y: fish.y,
        });
      }
    }
  }

  // Update knockable cooldowns
  for (const obj of state.knockables) {
    if (obj.cooldown > 0) {
      obj.cooldown = Math.max(0, obj.cooldown - dt);
      if (obj.cooldown === 0) {
        obj.tipped = false;
      }
    }
  }

  // Update mess ages & periodic spawning (faster during Last 10s Fever)
  for (const mess of state.messes) {
    mess.age += dt;
  }

  state.spawnTimer += dt;
  if (state.spawnTimer >= state.nextSpawnInterval) {
    state.spawnTimer = 0;
    const isFever = state.timeRemaining <= 10;
    state.nextSpawnInterval = randomBetween(
      isFever ? ROUND.feverSpawnIntervalMin : ROUND.spawnIntervalMin,
      isFever ? ROUND.feverSpawnIntervalMax : ROUND.spawnIntervalMax
    );
    spawnMess(state);
  }

  // Move vacuums & decay combo timers
  for (const cat of state.vacuums) {
    if (cat.comboTimer > 0) {
      cat.comboTimer = Math.max(0, cat.comboTimer - dt);
      if (cat.comboTimer === 0) {
        cat.comboCount = 0;
      }
    }
    let input;
    if (cat.controlType === 'bot') {
      input = getBotInput(cat, state, dt);
    } else if (cat.controlType === 'remote' && getRemoteInput) {
      input = getRemoteInput();
    } else {
      input = getPlayerInput(cat.controlType, state.mode);
    }
    updateVacuumMotion(cat, input, dt, state);
    resolveWallCollisions(cat);
    resolveObstacleCollisions(cat, state.obstacles);
    resolveKnockables(cat, state);
  }

  // Vacuum-to-vacuum elastic knockback & re-clamp walls/obstacles
  resolveVacuumPairCollision(state.vacuums[0], state.vacuums[1], state);
  for (const cat of state.vacuums) {
    resolveWallCollisions(cat);
    resolveObstacleCollisions(cat, state.obstacles);
    resolveMessPickups(cat, state);
  }

  // Kickable floor toys & interactive arena events
  updateToysPhysics(state, dt);
  stepBedroomCables(state, dt);
  stepLaserEvent(state, dt);
  stepBoxEvent(state, dt);
  stepToyBall(state, dt);

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

export function stepGuestPrediction(state, dt, guestCatIndex, localInput) {
  if (state.shakeTimer > 0) {
    state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  }

  for (const mess of state.messes) {
    mess.age += dt;
  }

  for (let i = state.puddles.length - 1; i >= 0; i -= 1) {
    state.puddles[i].life -= dt;
    if (state.puddles[i].life <= 0) {
      state.puddles.splice(i, 1);
    }
  }

  state.vacuums.forEach((cat, idx) => {
    if (idx === guestCatIndex) {
      // Predict local guest cat immediately for 0 ms perceived input lag
      const prevDashCd = cat.dashCooldown;
      updateVacuumMotion(cat, { ...localInput, dash: false }, dt, state);
      cat.dashCooldown = prevDashCd;
      resolveWallCollisions(cat);
      resolveObstacleCollisions(cat, state.obstacles);
    } else {
      // Smoothly extrapolate host cat between snapshots
      cat.x += cat.vx * dt;
      cat.y += cat.vy * dt;
      resolveWallCollisions(cat);
      resolveObstacleCollisions(cat, state.obstacles);
    }
  });

  // Smoothly extrapolate kicked toys between snapshots
  for (const toy of state.toys || []) {
    if (toy.vx || toy.vy) {
      toy.x += toy.vx * dt;
      toy.y += toy.vy * dt;
      toy.angle = (toy.angle || 0) + (toy.spin || 0) * dt;
      const drag = Math.exp(-3.4 * dt);
      toy.vx *= drag;
      toy.vy *= drag;
      toy.spin *= drag;
    }
  }

  stepParticlesOnly(state, dt);
}

export function stepParticlesOnly(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}
