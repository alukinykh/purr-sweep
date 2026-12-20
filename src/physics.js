import { ARENA, CAT_TUNNEL, PHYSICS, ROUND, RUG_AREA } from './config.js';
import { randomBetween, spawnMess, spawnParticles } from './entities.js';
import { audio } from './audio.js';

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

function isOnRug(x, y) {
  return (
    x >= RUG_AREA.x &&
    x <= RUG_AREA.x + RUG_AREA.width &&
    y >= RUG_AREA.y &&
    y <= RUG_AREA.y + RUG_AREA.height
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

  // Check if vacuum is zooming through the pass-through white cat tunnel
  const inTunnel =
    cat.x >= CAT_TUNNEL.x &&
    cat.x <= CAT_TUNNEL.x + CAT_TUNNEL.width &&
    cat.y >= CAT_TUNNEL.y &&
    cat.y <= CAT_TUNNEL.y + CAT_TUNNEL.height;
  if (inTunnel) {
    cat.tunnelBoostTimer = CAT_TUNNEL.boostDuration;
  } else if (cat.tunnelBoostTimer > 0) {
    cat.tunnelBoostTimer = Math.max(0, cat.tunnelBoostTimer - dt);
  }

  const onPuddle = isInPuddle(cat.x, cat.y, state.puddles || []);
  const onRug = !onPuddle && isOnRug(cat.x, cat.y);

  const tunnelMult = cat.tunnelBoostTimer > 0 ? CAT_TUNNEL.boostMultiplier : 1;
  const dashMult = cat.dashTimer > 0 ? PHYSICS.dashSpeedMultiplier : 1;
  const speedBoost = Math.max(tunnelMult, dashMult);

  // Surface-aware lateral damping & coasting drag
  const turnDamping = onPuddle ? 0.45 : onRug ? 2.45 : 1.8;
  const coastDrag = onPuddle ? PHYSICS.drag * 0.25 : onRug ? PHYSICS.drag * 1.25 : PHYSICS.drag;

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

      const forceKind = obj.kind === 'feeder' ? 'kibble' : null;
      for (let i = 0; i < obj.burstCount; i += 1) {
        spawnMess(state, {
          forceKind,
          nearX: obj.x,
          nearY: obj.y,
          ignoreCap: true,
        });
      }

      let particleColor = '#74bf78';
      let labelText = 'CRASH!';
      if (obj.kind === 'water') {
        particleColor = '#7be3d8';
        labelText = 'SPLASH!';
        state.puddles.push({
          x: Math.max(ARENA.wallPadding + 48, Math.min(ARENA.width - ARENA.wallPadding - 48, obj.x - nx * 24)),
          y: Math.max(ARENA.wallPadding + 48, Math.min(ARENA.height - ARENA.wallPadding - 48, obj.y - ny * 24)),
          radius: PHYSICS.puddleRadius,
          life: PHYSICS.puddleDuration,
          maxLife: PHYSICS.puddleDuration,
        });
      } else if (obj.kind === 'feeder') {
        particleColor = '#d6904c';
        labelText = 'KIBBLE!';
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

    v1.vx -= impulseMag * invM1 * nx;
    v1.vy -= impulseMag * invM1 * ny;
    v2.vx += impulseMag * invM2 * nx;
    v2.vy += impulseMag * invM2 * ny;

    // Extra punchy arcade knockback on high-speed rams
    const impactStrength = -velAlongNormal;
    if (impactStrength > 95) {
      const bonus = PHYSICS.vacuumBounceImpulse * 0.45;
      v1.vx -= bonus * (invM1 / invMassSum) * nx;
      v1.vy -= bonus * (invM1 / invMassSum) * ny;
      v2.vx += bonus * (invM2 / invMassSum) * nx;
      v2.vy += bonus * (invM2 / invMassSum) * ny;

      // Cosmetic spin-out on the struck vacuum
      const spinDir = v1.x * ny - v1.y * nx >= 0 ? 1 : -1;
      v1.spinVelocity = -spinDir * 11 * (invM1 / invMassSum);
      v2.spinVelocity = spinDir * 11 * (invM2 / invMassSum);

      const hitX = (v1.x + v2.x) * 0.5;
      const hitY = (v1.y + v2.y) * 0.5;
      spawnParticles(state, hitX, hitY, '#fff3d6', 8, 'BONK!');
      state.shakeTimer = 0.14;
      state.shakeIntensity = 5;
      state.pendingEvents?.push({
        kind: 'tip',
        x: hitX,
        y: hitY,
        color: '#fff3d6',
        count: 8,
        text: 'BONK!',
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
        spawnParticles(state, fish.x, fish.y, '#ffd166', 14, 'GOLDEN FISH +5!');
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

  // Kickable floor toys
  updateToysPhysics(state, dt);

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
