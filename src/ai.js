import { ARENA, BOT_DIFFICULTIES } from './config.js';

function chooseSlideSign(bot, obs, nx, ny, target) {
  // Keep the same slide direction while still skirting the same obstacle so we never oscillate
  if (bot.aiSlidingObsId === obs.id && bot.aiSlideSign) {
    return bot.aiSlideSign;
  }

  const t1x = -ny;
  const t1y = nx;
  const pad = bot.radius + 14;

  // Evaluate both candidate corners along this face and pick the shorter detour to target
  const isHorizontalFace = Math.abs(ny) > Math.abs(nx);
  let cornerPos;
  let cornerNeg;
  if (isHorizontalFace) {
    const cy = ny > 0 ? obs.y + obs.height + pad : obs.y - pad;
    cornerPos = { x: obs.x + (t1x > 0 ? obs.width + pad : -pad), y: cy };
    cornerNeg = { x: obs.x + (t1x > 0 ? -pad : obs.width + pad), y: cy };
  } else {
    const cx = nx > 0 ? obs.x + obs.width + pad : obs.x - pad;
    cornerPos = { x: cx, y: obs.y + (t1y > 0 ? obs.height + pad : -pad) };
    cornerNeg = { x: cx, y: obs.y + (t1y > 0 ? -pad : obs.height + pad) };
  }

  const tx = target ? target.x : ARENA.width * 0.5;
  const ty = target ? target.y : ARENA.height * 0.5;

  const costPos =
    Math.hypot(cornerPos.x - bot.x, cornerPos.y - bot.y) +
    Math.hypot(tx - cornerPos.x, ty - cornerPos.y);
  const costNeg =
    Math.hypot(cornerNeg.x - bot.x, cornerNeg.y - bot.y) +
    Math.hypot(tx - cornerNeg.x, ty - cornerNeg.y);

  return costPos <= costNeg ? 1 : -1;
}

export function getBotInput(bot, state, dt = 0.016) {
  const diff = BOT_DIFFICULTIES[state.botDifficulty] || BOT_DIFFICULTIES.normal;

  if (bot.aiLastX === undefined) {
    bot.aiLastX = bot.x;
    bot.aiLastY = bot.y;
    bot.aiStuckTimer = 0;
    bot.aiUnstuckTimer = 0;
    bot.aiUnstuckAngle = 0;
    bot.aiSlideSign = 1;
    bot.aiSlidingObsId = null;
  }

  // Stuck detection: if the bot barely moved over 0.35s, trigger a brief escape maneuver
  const movedDist = Math.hypot(bot.x - bot.aiLastX, bot.y - bot.aiLastY);
  if (movedDist < 28 * dt && bot.aiUnstuckTimer <= 0) {
    bot.aiStuckTimer += dt;
    if (bot.aiStuckTimer >= 0.35) {
      bot.aiStuckTimer = 0;
      bot.aiUnstuckTimer = 0.55;
      bot.aiSlideSign = -(bot.aiSlideSign || 1);
      bot.aiSlidingObsId = null;
      const toCenter = Math.atan2(ARENA.height * 0.5 - bot.y, ARENA.width * 0.5 - bot.x);
      bot.aiUnstuckAngle = toCenter + bot.aiSlideSign * 0.85;
      bot.aiTargetMessId = null;
    }
  } else {
    bot.aiStuckTimer = Math.max(0, bot.aiStuckTimer - dt * 2);
  }
  bot.aiLastX = bot.x;
  bot.aiLastY = bot.y;

  if (bot.aiUnstuckTimer > 0) {
    bot.aiUnstuckTimer = Math.max(0, bot.aiUnstuckTimer - dt);
    return {
      ix: Math.cos(bot.aiUnstuckAngle) * diff.speedScale,
      iy: Math.sin(bot.aiUnstuckAngle) * diff.speedScale,
    };
  }

  bot.aiRetargetTimer = (bot.aiRetargetTimer || 0) - dt;
  let target = state.messes.find((m) => m.id === bot.aiTargetMessId) || null;

  if (state.laser?.active) {
    target = { x: state.laser.x, y: state.laser.y };
  } else if (!target || bot.aiRetargetTimer <= 0) {
    bot.aiRetargetTimer = diff.retargetInterval;
    let bestScore = Infinity;
    target = null;

    for (const mess of state.messes) {
      const dx = mess.x - bot.x;
      const dy = mess.y - bot.y;
      const dist = Math.hypot(dx, dy);
      const bias = mess.kind === 'golden_fish' ? 0.55 : mess.kind === 'rare' ? diff.rareBias : 1;
      const weightedDist = dist * bias;
      if (weightedDist < bestScore) {
        bestScore = weightedDist;
        target = mess;
      }
    }
    bot.aiTargetMessId = target ? target.id : null;
  }

  let steerX = 0;
  let steerY = 0;

  if (target) {
    const dx = target.x - bot.x;
    const dy = target.y - bot.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    steerX = dx / dist;
    steerY = dy / dist;

    if (diff.wanderStrength > 0) {
      const t = performance.now() / 1000;
      steerX += Math.cos(t * 2.1) * diff.wanderStrength;
      steerY += Math.sin(t * 1.7) * diff.wanderStrength;
    }
  } else {
    const cx = ARENA.width / 2 - bot.x;
    const cy = ARENA.height / 2 - bot.y;
    const dist = Math.hypot(cx, cy);
    if (dist > 40) {
      steerX = cx / dist;
      steerY = cy / dist;
    }
  }

  // Tangential + outward avoidance around static furniture (prevents local-minimum deadlocks)
  const avoidRadius = bot.radius + 34;
  let activeObsId = null;

  for (const obs of state.obstacles) {
    const closestX = Math.max(obs.x, Math.min(bot.x, obs.x + obs.width));
    const closestY = Math.max(obs.y, Math.min(bot.y, obs.y + obs.height));
    const dx = bot.x - closestX;
    const dy = bot.y - closestY;
    const dist = Math.hypot(dx, dy);

    if (dist > 0.001 && dist < avoidRadius) {
      const nx = dx / dist;
      const ny = dy / dist;
      const closeness = (avoidRadius - dist) / avoidRadius;
      const dotInto = steerX * nx + steerY * ny;

      steerX += nx * closeness * 0.9;
      steerY += ny * closeness * 0.9;

      if (dotInto < 0.25) {
        const sign = chooseSlideSign(bot, obs, nx, ny, target);
        bot.aiSlideSign = sign;
        activeObsId = obs.id;
        const tx = -ny * sign;
        const ty = nx * sign;
        const slideStrength = (1.1 + closeness * 1.2) * (1 - Math.max(0, dotInto));
        steerX += tx * slideStrength;
        steerY += ty * slideStrength;
      }
    }
  }

  if (!activeObsId) {
    bot.aiSlidingObsId = null;
  } else {
    bot.aiSlidingObsId = activeObsId;
  }

  // Gentle tangential avoidance around knockable objects (plant pot, water bowl)
  for (const obj of state.knockables) {
    const dx = bot.x - obj.x;
    const dy = bot.y - obj.y;
    const minAvoid = bot.radius + obj.radius + 14;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.001 && dist < minAvoid) {
      const nx = dx / dist;
      const ny = dy / dist;
      const closeness = (minAvoid - dist) / minAvoid;
      const sign = bot.aiSlideSign || 1;
      steerX += (nx * 0.6 + -ny * sign * 0.9) * closeness;
      steerY += (ny * 0.6 + nx * sign * 0.9) * closeness;
    }
  }

  // Avoid active Bedroom charging cables when not shielded
  if ((bot.boxBuffTimer || 0) <= 0) {
    for (const cable of state.cables || []) {
      if (cable.cooldown > 0) continue;
      const dx = bot.x - cable.x;
      const dy = bot.y - cable.y;
      const minAvoid = bot.radius + cable.radius + 20;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001 && dist < minAvoid) {
        const nx = dx / dist;
        const ny = dy / dist;
        const closeness = (minAvoid - dist) / minAvoid;
        const sign = bot.aiSlideSign || 1;
        steerX += (nx * 0.9 + -ny * sign * 1.1) * closeness;
        steerY += (ny * 0.9 + nx * sign * 1.1) * closeness;
      }
    }
  }

  const len = Math.hypot(steerX, steerY);
  if (len > 0.001) {
    const wantsDash =
      state.botDifficulty !== 'easy' &&
      target &&
      (target.kind === 'golden_fish' || (state.botDifficulty === 'hard' && target.kind === 'rare')) &&
      Math.hypot(target.x - bot.x, target.y - bot.y) > 130 &&
      !activeObsId;
    return {
      ix: (steerX / len) * diff.speedScale,
      iy: (steerY / len) * diff.speedScale,
      dash: Boolean(wantsDash),
    };
  }

  return { ix: 0, iy: 0, dash: false };
}
