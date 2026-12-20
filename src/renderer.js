import { ARENA, CAT_PROFILES, CAT_TUNNEL, PHYSICS } from './config.js';
import { assets } from './assets.js';

const catVisualStates = new Map();
const visualParticles = [];
const MAX_VISUAL_PARTICLES = 40;
let lastVisualTick = 0;

const staticBgCache = new Map();
let vacuumShadowCanvas = null;
let laserGlowCanvas = null;

function getStaticBgCanvas(state) {
  const roomId = state?.roomId || 'living';
  const cached = staticBgCache.get(roomId);
  if (cached && cached.obstaclesRef === state.obstacles) {
    return cached.canvas;
  }
  const canvas = cached?.canvas || document.createElement('canvas');
  canvas.width = ARENA.width;
  canvas.height = ARENA.height;
  const bctx = canvas.getContext('2d', { alpha: false });
  if (bctx) {
    drawFloorAndWalls(bctx, state);
    if (state.tunnel) {
      drawCatTunnelBase(bctx);
    }
    drawStaticObstacles(bctx, state.obstacles);
  }
  staticBgCache.set(roomId, { canvas, obstaclesRef: state.obstacles });
  return canvas;
}

function getVacuumShadowCanvas() {
  if (vacuumShadowCanvas) return vacuumShadowCanvas;
  const canvas = document.createElement('canvas');
  canvas.width = 72;
  canvas.height = 60;
  const sctx = canvas.getContext('2d');
  if (sctx) {
    sctx.save();
    sctx.translate(36, 30);
    sctx.scale(1, 0.82);
    const grad = sctx.createRadialGradient(0, 0, 8.5, 0, 0, 33);
    grad.addColorStop(0, 'rgba(18, 12, 8, 0.36)');
    grad.addColorStop(0.65, 'rgba(18, 12, 8, 0.16)');
    grad.addColorStop(1, 'rgba(18, 12, 8, 0)');
    sctx.beginPath();
    sctx.arc(0, 0, 33, 0, Math.PI * 2);
    sctx.fillStyle = grad;
    sctx.fill();
    sctx.restore();
  }
  vacuumShadowCanvas = canvas;
  return vacuumShadowCanvas;
}

function getLaserGlowCanvas() {
  if (laserGlowCanvas) return laserGlowCanvas;
  const canvas = document.createElement('canvas');
  canvas.width = 40;
  canvas.height = 40;
  const lctx = canvas.getContext('2d');
  if (lctx) {
    const grad = lctx.createRadialGradient(20, 20, 1, 20, 20, 19);
    grad.addColorStop(0, 'rgba(255, 60, 75, 0.95)');
    grad.addColorStop(0.45, 'rgba(255, 30, 50, 0.48)');
    grad.addColorStop(1, 'rgba(255, 30, 50, 0)');
    lctx.beginPath();
    lctx.arc(20, 20, 19, 0, Math.PI * 2);
    lctx.fillStyle = grad;
    lctx.fill();
  }
  laserGlowCanvas = canvas;
  return laserGlowCanvas;
}

function getCatVisualState(catId) {
  let entry = catVisualStates.get(catId);
  if (!entry) {
    const initialFacing = catId === 'p2' ? -1 : 1;
    entry = {
      lastScore: null,
      lastVx: 0,
      lastVy: 0,
      lastShakeTimer: 0,
      lastScreen: '',
      reaction: 'none',
      reactionTimer: 0,
      wobbleTimer: 0,
      wobblePhase: 0,
      blinkTimer: 2.5 + Math.random() * 2,
      earTwitchTimer: 1.8 + Math.random() * 2,
      currentPose: 'idle',
      prevPose: 'idle',
      poseBlend: 1,
      poseBlendDuration: 0.26,
      poseHoldTimer: 0,
      transitionBounce: 0,
      happyHopTimer: 0,
      smoothLean: 0,
      targetFacing: initialFacing,
      smoothFacing: initialFacing,
    };
    catVisualStates.set(catId, entry);
  }
  return entry;
}

function spawnSparkleDust(x, y, accentColor) {
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    if (visualParticles.length >= MAX_VISUAL_PARTICLES) visualParticles.shift();
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const speed = 36 + Math.random() * 68;
    const isSparkle = i % 2 === 0;
    visualParticles.push({
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      life: isSparkle ? 0.52 : 0.42,
      maxLife: isSparkle ? 0.52 : 0.42,
      size: isSparkle ? 4.2 + Math.random() * 2.5 : 3.5 + Math.random() * 3,
      kind: isSparkle ? 'sparkle' : 'dust',
      color: isSparkle ? '#ffd166' : accentColor || '#fff5e4',
      rotation: Math.random() * Math.PI,
    });
  }
}

function stepVisualParticles(dt) {
  for (let i = visualParticles.length - 1; i >= 0; i -= 1) {
    const p = visualParticles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.rotation += dt * 3.5;
    p.life -= dt;
    if (p.life <= 0) {
      visualParticles.splice(i, 1);
    }
  }
}

function drawVisualParticles(ctx) {
  for (const p of visualParticles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.kind === 'sparkle') {
      ctx.rotate(p.rotation);
      const r = p.size * (0.6 + 0.4 * alpha);
      ctx.beginPath();
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.34), Math.sin(a + Math.PI / 4) * (r * 0.34));
      }
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (1.2 - 0.4 * alpha), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.restore();
  }
}

function updateCatVisualStates(state, time) {
  const dt = lastVisualTick > 0 ? Math.min(0.05, Math.max(0, time - lastVisualTick)) : 0.016;
  lastVisualTick = time;
  stepVisualParticles(dt);

  for (const cat of state.vacuums || []) {
    const vs = getCatVisualState(cat.id);

    // Reset transient pose transitions cleanly when a new match begins
    if (state.screen !== vs.lastScreen) {
      if (state.screen === 'playing' && vs.lastScreen !== 'paused') {
        vs.currentPose = 'idle';
        vs.prevPose = 'idle';
        vs.poseBlend = 1;
        vs.poseHoldTimer = 0;
        vs.transitionBounce = 0;
        vs.happyHopTimer = 0;
        vs.smoothLean = 0;
        vs.reaction = 'none';
        vs.reactionTimer = 0;
      }
      vs.lastScreen = state.screen;
    }

    const safeDt = Math.max(0.008, dt);
    const ax = ((cat.vx || 0) - vs.lastVx) / safeDt;
    const ay = ((cat.vy || 0) - vs.lastVy) / safeDt;
    const dv = Math.hypot((cat.vx || 0) - vs.lastVx, (cat.vy || 0) - vs.lastVy);

    if (vs.lastScore !== null && cat.score > vs.lastScore) {
      vs.reaction = 'happy';
      vs.reactionTimer = 0.6;
      vs.wobbleTimer = 0.34;
      vs.wobblePhase = 0;
      vs.happyHopTimer = 0.36;
      spawnSparkleDust(cat.x, cat.y, cat.appearance?.accentColor);
    } else if (
      (state.shakeTimer > vs.lastShakeTimer + 0.02 || dv > 135) &&
      vs.reaction !== 'startled'
    ) {
      vs.reaction = 'startled';
      vs.reactionTimer = 0.5;
      vs.wobbleTimer = 0.42;
      vs.wobblePhase = 0;
    }

    vs.lastScore = cat.score;
    vs.lastVx = cat.vx || 0;
    vs.lastVy = cat.vy || 0;
    vs.lastShakeTimer = state.shakeTimer || 0;

    if (vs.reactionTimer > 0) {
      vs.reactionTimer = Math.max(0, vs.reactionTimer - dt);
      if (vs.reactionTimer === 0) vs.reaction = 'none';
    }
    if (vs.wobbleTimer > 0) {
      vs.wobbleTimer = Math.max(0, vs.wobbleTimer - dt);
      vs.wobblePhase += dt * 28;
    }
    if (vs.happyHopTimer > 0) {
      vs.happyHopTimer = Math.max(0, vs.happyHopTimer - dt);
    }
    vs.blinkTimer -= dt;
    if (vs.blinkTimer < -0.14) {
      vs.blinkTimer = 2.8 + Math.random() * 2.2;
    }
    vs.earTwitchTimer -= dt;
    if (vs.earTwitchTimer < -0.18) {
      vs.earTwitchTimer = 2.1 + Math.random() * 2.0;
    }

    // Smooth acceleration/braking pitch + turn banking lean
    const velLean = (cat.vx || 0) / 3400;
    const accelLean = Math.max(-0.08, Math.min(0.08, ax / 7500));
    const bankLean = Math.max(-0.04, Math.min(0.04, (ay / 9000) * (vs.targetFacing || 1)));
    const targetLean = Math.max(-0.14, Math.min(0.14, velLean + accelLean + bankLean));
    vs.smoothLean += (targetLean - vs.smoothLean) * (1 - Math.exp(-8.5 * dt));

    // Soft horizontal facing easing with vertical dead-zone
    const cosA = Math.cos(cat.angle || 0);
    if (cosA < -0.25) {
      vs.targetFacing = -1;
    } else if (cosA > 0.25) {
      vs.targetFacing = 1;
    }
    const turnAlpha = 1 - Math.exp(-9.5 * dt);
    vs.smoothFacing += (vs.targetFacing - vs.smoothFacing) * turnAlpha;

    // Determine target pose with wide speed hysteresis and minimum hold
    const speed = Math.hypot(cat.vx || 0, cat.vy || 0);
    let desiredPose = vs.currentPose;
    let isUrgent = false;

    if (vs.reaction === 'startled') {
      desiredPose = 'startled';
      isUrgent = true;
    } else if (vs.reaction === 'happy') {
      desiredPose = 'happy';
      isUrgent = true;
    } else if (vs.currentPose === 'move') {
      desiredPose = speed < 20 ? 'idle' : 'move';
    } else if (vs.currentPose === 'idle') {
      desiredPose = speed > 55 ? 'move' : 'idle';
    } else {
      // Returning smoothly from a reaction pose
      desiredPose = speed > 36 ? 'move' : 'idle';
      isUrgent = true;
    }

    if (desiredPose !== vs.currentPose && (isUrgent || vs.poseHoldTimer <= 0)) {
      vs.prevPose = vs.currentPose;
      vs.currentPose = desiredPose;
      vs.poseBlend = 0;
      vs.poseBlendDuration = isUrgent ? 0.16 : 0.26;
      vs.poseHoldTimer = isUrgent ? 0.1 : 0.2;
      vs.transitionBounce = 1;
    }

    if (vs.poseBlend < 1) {
      vs.poseBlend = Math.min(1, vs.poseBlend + dt / Math.max(0.05, vs.poseBlendDuration));
    }
    if (vs.poseHoldTimer > 0) {
      vs.poseHoldTimer = Math.max(0, vs.poseHoldTimer - dt);
    }
    if (vs.transitionBounce > 0) {
      vs.transitionBounce = Math.max(0, vs.transitionBounce - dt / 0.22);
    }
  }
}

function drawSinglePoseFrame(ctx, cat, imageEntry, poseKey, speed, alpha, scaleMult = 1) {
  // Subtle ~6% visual difference (Пухля 5 kg vs Тесла 3 kg) normalized by sprite area
  const subtleScale = cat.id === 'p1' ? 1.03 : cat.id === 'p2' ? 0.97 : cat.visualScale || 1;
  const targetSize = (poseKey === 'win' ? 56 : 52) * subtleScale * scaleMult;

  let sx = 0;
  const sy = 0;
  const sw = imageEntry.frameWidth || imageEntry.image.naturalWidth;
  const sh = imageEntry.frameHeight || imageEntry.image.naturalHeight;

  if (imageEntry.isSpriteSheet && imageEntry.frameCount > 1) {
    let frameIndex = 0;
    if (poseKey === 'startled' && imageEntry.frameCount >= 4) {
      frameIndex = 3;
    } else if (poseKey === 'happy' && imageEntry.frameCount >= 3) {
      frameIndex = 2;
    } else if ((poseKey === 'move' || speed > 25) && imageEntry.frameCount >= 2) {
      frameIndex = 1;
    }
    frameIndex = Math.min(imageEntry.frameCount - 1, frameIndex);
    sx = frameIndex * sw;
  }

  const norm = Math.sqrt(Math.max(1, sw * sh));
  const drawW = (sw / norm) * targetSize;
  const drawH = (sh / norm) * targetSize;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(imageEntry.image, sx, sy, sw, sh, -drawW / 2, -drawH, drawW, drawH);
  ctx.restore();
  return drawW;
}

function drawCatSprite(
  ctx,
  cat,
  imageEntry,
  {
    facing = 1,
    speed = 0,
    reaction = 'none',
    isBegging = false,
    time = 0,
    wobbleTimer = 0,
    wobblePhase = 0,
    currentPose = null,
    prevPose = null,
    prevImageEntry = null,
    poseBlend = 1,
    transitionBounce = 0,
    happyHopTimer = 0,
  }
) {
  const resolvedPose =
    currentPose || (reaction === 'startled' ? 'startled' : reaction === 'happy' ? 'happy' : speed > 25 ? 'move' : 'idle');

  const wobbleScale = wobbleTimer > 0 ? 1 + Math.sin(wobblePhase) * 0.08 * (wobbleTimer / 0.42) : 1;
  const breath = 1 + Math.sin(time * 3.8 + (cat.id === 'p1' ? 0 : 1.4)) * 0.025;

  // Damped elastic squash-and-stretch cushion on pose switches
  const bounceWave =
    transitionBounce > 0 ? Math.sin((1 - transitionBounce) * Math.PI * 1.5) * transitionBounce : 0;
  const hopPhase = happyHopTimer > 0 ? 1 - happyHopTimer / 0.36 : 0;
  const happyHopArc = happyHopTimer > 0 ? Math.sin(hopPhase * Math.PI) : 0;
  const elasticX = 1 + bounceWave * 0.075 - happyHopArc * 0.05;
  const elasticY = 1 - bounceWave * 0.065 + happyHopArc * 0.07;
  const hopY = -Math.abs(bounceWave) * 2.5 - happyHopArc * 5.5;

  // Clamp facing scale magnitude so 2.5D horizontal turn never collapses to 0px
  const facingSign = facing < 0 ? -1 : 1;
  const clampedFacing = facingSign * Math.max(0.18, Math.abs(facing));

  ctx.save();
  // Anchor bottom-center of the cat silhouette directly onto the vacuum top deck
  ctx.translate(0, 14 + hopY);
  ctx.scale(clampedFacing * wobbleScale * elasticX, (2 - wobbleScale) * breath * elasticY);

  // Subtle contact shadow directly beneath the cat on the vacuum deck
  ctx.beginPath();
  ctx.ellipse(0, -2 - hopY * 0.5, 18 * (cat.visualScale || 1), 6.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18, 12, 8, 0.22)';
  ctx.fill();

  // Smoothstep cross-fade between outgoing and incoming pose illustrations
  const isBlending =
    prevImageEntry && prevPose && prevPose !== resolvedPose && poseBlend < 0.999;

  if (isBlending) {
    const t = poseBlend * poseBlend * (3 - 2 * poseBlend);
    drawSinglePoseFrame(ctx, cat, prevImageEntry, prevPose, speed, 1 - t, 1 - 0.04 * t);
    drawSinglePoseFrame(ctx, cat, imageEntry, resolvedPose, speed, t, 0.96 + 0.04 * t);
  } else {
    drawSinglePoseFrame(ctx, cat, imageEntry, resolvedPose, speed, 1, 1);
  }

  ctx.restore();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFloorAndWalls(ctx, state) {
  const roomId = state?.roomId || 'living';

  if (roomId === 'kitchen') {
    // Checkered slippery ceramic kitchen tiles
    const tileSize = 44;
    for (let y = 0; y < ARENA.height; y += tileSize) {
      const row = Math.floor(y / tileSize);
      for (let x = 0; x < ARENA.width; x += tileSize) {
        const col = Math.floor(x / tileSize);
        ctx.fillStyle = (row + col) % 2 === 0 ? '#edf2f4' : '#dce5ea';
        ctx.fillRect(x, y, tileSize, tileSize);
      }
    }
    ctx.strokeStyle = 'rgba(130, 148, 160, 0.25)';
    ctx.lineWidth = 1;
    for (let x = tileSize; x < ARENA.width; x += tileSize) {
      ctx.beginPath();
      ctx.moveTo(x, ARENA.wallPadding);
      ctx.lineTo(x, ARENA.height - ARENA.wallPadding);
      ctx.stroke();
    }
    for (let y = tileSize; y < ARENA.height; y += tileSize) {
      ctx.beginPath();
      ctx.moveTo(ARENA.wallPadding, y);
      ctx.lineTo(ARENA.width - ARENA.wallPadding, y);
      ctx.stroke();
    }

    // Subtle kitchen window sheen
    ctx.save();
    const sunGrad = ctx.createLinearGradient(ARENA.width - 14, 150, 560, 390);
    sunGrad.addColorStop(0, 'rgba(255, 255, 245, 0.28)');
    sunGrad.addColorStop(1, 'rgba(255, 255, 245, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(ARENA.wallPadding, ARENA.wallPadding, ARENA.width - ARENA.wallPadding * 2, ARENA.height - ARENA.wallPadding * 2);
    ctx.restore();

    ctx.strokeStyle = '#60717c';
    ctx.lineWidth = ARENA.wallPadding * 2;
    ctx.strokeRect(0, 0, ARENA.width, ARENA.height);
    ctx.strokeStyle = '#f5f7f8';
    ctx.lineWidth = 3;
    ctx.strokeRect(
      ARENA.wallPadding,
      ARENA.wallPadding,
      ARENA.width - ARENA.wallPadding * 2,
      ARENA.height - ARENA.wallPadding * 2
    );
    return;
  }

  if (roomId === 'bedroom') {
    // Cozy warm ash-wood bedroom planks
    ctx.fillStyle = '#d7c1a7';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);

    const plankHeight = 38;
    const tones = ['#d7c1a7', '#ceb598', '#dcc7ae', '#c8ae90'];
    let rowIdx = 0;
    for (let y = ARENA.wallPadding; y < ARENA.height - ARENA.wallPadding; y += plankHeight) {
      const offset = (rowIdx % 2) * 75;
      let colIdx = 0;
      for (let x = ARENA.wallPadding - offset; x < ARENA.width - ARENA.wallPadding; x += 150) {
        ctx.fillStyle = tones[(rowIdx + colIdx) % tones.length];
        ctx.fillRect(x, y, 150, plankHeight);
        ctx.strokeStyle = 'rgba(130, 96, 62, 0.14)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, 150, plankHeight);
        colIdx += 1;
      }
      rowIdx += 1;
    }

    // Soft bedside woven rug
    if (state.rug) {
      const r = state.rug;
      drawRoundedRect(ctx, r.x, r.y, r.width, r.height, 14);
      ctx.fillStyle = '#e8dfd5';
      ctx.fill();
      ctx.strokeStyle = '#b9a694';
      ctx.lineWidth = 4;
      ctx.stroke();

      drawRoundedRect(ctx, r.x + 14, r.y + 14, r.width - 28, r.height - 28, 10);
      ctx.fillStyle = '#d8e0e6';
      ctx.fill();
    }

    // Warm bedside lamp glow
    const lampX = 355;
    const lampY = 112;
    const glow = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, 100);
    glow.addColorStop(0, 'rgba(255, 224, 158, 0.3)');
    glow.addColorStop(1, 'rgba(255, 224, 158, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6c5848';
    ctx.lineWidth = ARENA.wallPadding * 2;
    ctx.strokeRect(0, 0, ARENA.width, ARENA.height);
    ctx.strokeStyle = '#efe7da';
    ctx.lineWidth = 3;
    ctx.strokeRect(
      ARENA.wallPadding,
      ARENA.wallPadding,
      ARENA.width - ARENA.wallPadding * 2,
      ARENA.height - ARENA.wallPadding * 2
    );
    return;
  }

  // Warm light-oak laminate floor matching the real-life photos (Living Room)
  ctx.fillStyle = '#dec49d';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);

  const plankHeight = 36;
  const plankTones = ['#e1c8a2', '#d9be95', '#e4cca8', '#d5b98f'];
  let rowIdx = 0;
  for (let y = ARENA.wallPadding; y < ARENA.height - ARENA.wallPadding; y += plankHeight) {
    const offset = (rowIdx % 2) * 80;
    let colIdx = 0;
    for (let x = ARENA.wallPadding - offset; x < ARENA.width - ARENA.wallPadding; x += 160) {
      const px = Math.max(ARENA.wallPadding, x);
      const pw = Math.min(x + 160, ARENA.width - ARENA.wallPadding) - px;
      if (pw > 0) {
        ctx.fillStyle = plankTones[(rowIdx * 3 + colIdx) % plankTones.length];
        ctx.fillRect(px, y, pw, Math.min(plankHeight, ARENA.height - ARENA.wallPadding - y));

        // Subtle wood-grain lines inside each plank
        ctx.strokeStyle = 'rgba(138, 98, 56, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 8, y + 11);
        ctx.bezierCurveTo(px + pw * 0.35, y + 8, px + pw * 0.7, y + 14, px + pw - 8, y + 11);
        ctx.moveTo(px + 14, y + 25);
        ctx.bezierCurveTo(px + pw * 0.4, y + 28, px + pw * 0.75, y + 22, px + pw - 12, y + 25);
        ctx.stroke();
      }
      colIdx += 1;
    }

    ctx.strokeStyle = 'rgba(128, 92, 54, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ARENA.wallPadding, y);
    ctx.lineTo(ARENA.width - ARENA.wallPadding, y);
    ctx.stroke();

    for (let x = ARENA.wallPadding + offset; x < ARENA.width - ARENA.wallPadding; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, Math.min(y + plankHeight, ARENA.height - ARENA.wallPadding));
      ctx.stroke();
    }
    rowIdx += 1;
  }

  // Cozy living room woven rug under center with geometric diamond pattern & fringe
  drawRoundedRect(ctx, 290, 182, 380, 236, 16);
  ctx.fillStyle = 'rgba(248, 241, 229, 0.8)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(184, 156, 124, 0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawRoundedRect(ctx, 304, 196, 352, 208, 10);
  ctx.strokeStyle = 'rgba(176, 145, 110, 0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle woven diamond motifs on rug
  ctx.strokeStyle = 'rgba(180, 150, 116, 0.24)';
  ctx.lineWidth = 1.6;
  for (const dx of [350, 480, 610]) {
    for (const dy of [235, 365]) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 16);
      ctx.lineTo(dx + 22, dy);
      ctx.lineTo(dx, dy + 16);
      ctx.lineTo(dx - 22, dy);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Rug fringe on left/right edges
  ctx.strokeStyle = 'rgba(238, 228, 212, 0.82)';
  ctx.lineWidth = 1.6;
  for (let fy = 194; fy <= 406; fy += 10) {
    ctx.beginPath();
    ctx.moveTo(282, fy);
    ctx.lineTo(290, fy);
    ctx.moveTo(670, fy);
    ctx.lineTo(678, fy);
    ctx.stroke();
  }

  // Warm sunlight beams from the balcony glass door on the right wall (Photo 4)
  ctx.save();
  const sunGrad = ctx.createLinearGradient(ARENA.width - 14, 180, 580, 410);
  sunGrad.addColorStop(0, 'rgba(255, 248, 218, 0.24)');
  sunGrad.addColorStop(1, 'rgba(255, 248, 218, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.moveTo(ARENA.width - ARENA.wallPadding, 190);
  ctx.lineTo(ARENA.width - ARENA.wallPadding, 355);
  ctx.lineTo(615, 450);
  ctx.lineTo(670, 260);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Room baseboard walls
  ctx.strokeStyle = '#6f5b47';
  ctx.lineWidth = ARENA.wallPadding * 2;
  ctx.strokeRect(0, 0, ARENA.width, ARENA.height);

  ctx.strokeStyle = '#efe7da';
  ctx.lineWidth = 3;
  ctx.strokeRect(
    ARENA.wallPadding,
    ARENA.wallPadding,
    ARENA.width - ARENA.wallPadding * 2,
    ARENA.height - ARENA.wallPadding * 2
  );

  // Balcony window frame accent along the right wall
  ctx.fillStyle = '#c8dde6';
  ctx.fillRect(ARENA.width - ARENA.wallPadding, 195, 7, 155);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(ARENA.width - ARENA.wallPadding, 195, 7, 155);

  // Cozy floor lamp in the upper-left corner beside the sofa (Photo 3)
  ctx.save();
  const lampX = 36;
  const lampY = 44;
  const glow = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, 96);
  glow.addColorStop(0, 'rgba(255, 224, 158, 0.34)');
  glow.addColorStop(1, 'rgba(255, 224, 158, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lampX, lampY, 96, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(lampX, lampY, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#5c4d41';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(lampX, lampY, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe5ad';
  ctx.fill();
  ctx.strokeStyle = '#b99768';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawPuddles(ctx, puddles, time) {
  for (const p of puddles) {
    const fade = Math.min(1, p.life / 1.0);
    ctx.save();
    ctx.globalAlpha = fade * 0.65;
    ctx.translate(p.x, p.y);

    // Organic translucent water or milk puddle
    const isMilk = p.kind === 'milk';
    ctx.beginPath();
    ctx.ellipse(0, 0, p.radius, p.radius * 0.78, 0.15, 0, Math.PI * 2);
    ctx.fillStyle = isMilk ? '#fff9ee' : '#74c4ea';
    ctx.fill();
    ctx.strokeStyle = isMilk ? 'rgba(220, 210, 195, 0.75)' : 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Animated shimmer ripple
    const ripple = (time * 1.4) % 1;
    ctx.beginPath();
    ctx.ellipse(
      -5,
      -4,
      p.radius * (0.3 + ripple * 0.45),
      p.radius * 0.78 * (0.3 + ripple * 0.45),
      0.15,
      0,
      Math.PI * 2
    );
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 * (1 - ripple)})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function drawFloorToys(ctx, toys) {
  for (const toy of toys || []) {
    ctx.save();
    ctx.translate(toy.x, toy.y);

    if (toy.kind === 'mouse') {
      ctx.rotate(toy.angle || 0);
      // Soft shadow
      ctx.fillStyle = 'rgba(40, 28, 16, 0.16)';
      ctx.beginPath();
      ctx.ellipse(1, 2.5, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Curly pink tail
      ctx.strokeStyle = '#e89ba0';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.bezierCurveTo(-14, -4, -17, 4, -21, 1);
      ctx.stroke();

      // Plush grey mouse body
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 5.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#9ea3ab';
      ctx.fill();
      ctx.strokeStyle = '#6f757d';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Round pink ears + tiny nose
      ctx.fillStyle = '#f2b8bc';
      ctx.beginPath();
      ctx.arc(3.5, -4.8, 2.5, 0, Math.PI * 2);
      ctx.arc(3.5, 4.8, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#332b27';
      ctx.beginPath();
      ctx.arc(8.8, 0, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (toy.kind === 'ball') {
      ctx.fillStyle = 'rgba(40, 28, 16, 0.16)';
      ctx.beginPath();
      ctx.arc(1.5, 2.5, 7.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = toy.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 28, 16, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.strokeStyle = toy.stripe;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, -0.7, 1.4);
      ctx.stroke();
    } else if (toy.kind === 'wand') {
      ctx.rotate(toy.angle || 0);
      // Wooden wand stick
      ctx.strokeStyle = '#9c6e44';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();

      // Elastic string + colorful feathers
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(13, -5, 18, 2);
      ctx.stroke();

      for (const [rot, col] of [
        [-0.35, '#ff8c69'],
        [0.05, '#ffd166'],
        [0.45, '#72c7be'],
      ]) {
        ctx.save();
        ctx.translate(18, 2);
        ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(5, 0, 5.5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }
}

function drawCatTunnelBase(ctx) {
  const { x, y, width, height } = CAT_TUNNEL;
  ctx.save();
  // Soft shadow + dark tunnel interior visible underneath vacuums
  drawRoundedRect(ctx, x + 2, y + 6, width, height, 28);
  ctx.fillStyle = 'rgba(45, 32, 20, 0.16)';
  ctx.fill();

  drawRoundedRect(ctx, x, y, width, height, 28);
  ctx.fillStyle = 'rgba(130, 122, 114, 0.35)';
  ctx.fill();

  // Open side entrance rings
  ctx.strokeStyle = '#c8c2b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + 4, y + height / 2, 7, height / 2 - 4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + width - 4, y + height / 2, 7, height / 2 - 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCatTunnelCanopy(ctx) {
  const { x, y, width, height } = CAT_TUNNEL;
  ctx.save();
  // Semi-translucent white crinkled fabric canopy (inspired by photo 1!)
  drawRoundedRect(ctx, x + 5, y + 2, width - 10, height - 4, 24);
  ctx.fillStyle = 'rgba(248, 247, 244, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(198, 193, 185, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crinkled wire ribs along the tunnel
  ctx.strokeStyle = 'rgba(190, 185, 178, 0.55)';
  ctx.lineWidth = 1.6;
  for (let rx = x + 36; rx < x + width - 26; rx += 34) {
    ctx.beginPath();
    ctx.moveTo(rx, y + 5);
    ctx.quadraticCurveTo(rx + 6, y + height / 2, rx, y + height - 5);
    ctx.stroke();
  }

  // Oval peekaboo cutout hole on top
  ctx.beginPath();
  ctx.ellipse(x + width * 0.45, y + height * 0.48, 17, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(110, 96, 82, 0.22)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(182, 176, 168, 0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Signature pink fabric tag from photo 1!
  drawRoundedRect(ctx, x + width - 22, y + height - 15, 12, 8, 2);
  ctx.fillStyle = '#e7a4a4';
  ctx.fill();
  ctx.restore();
}

function drawStaticObstacles(ctx, obstacles) {
  for (const obs of obstacles) {
    ctx.save();
    // Soft drop shadow
    drawRoundedRect(ctx, obs.x + 4, obs.y + 6, obs.width, obs.height, 14);
    ctx.fillStyle = 'rgba(35, 25, 16, 0.2)';
    ctx.fill();

    if (obs.id === 'sofa') {
      // 2.5D front wooden base skirt
      drawRoundedRect(ctx, obs.x, obs.y + 6, obs.width, obs.height, 14);
      ctx.fillStyle = '#bfb29c';
      ctx.fill();

      drawRoundedRect(ctx, obs.x, obs.y, obs.width, obs.height, 14);
      ctx.fillStyle = obs.style.base;
      ctx.fill();
      ctx.strokeStyle = obs.style.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Armrests & Backrest
      drawRoundedRect(ctx, obs.x + 6, obs.y + 6, obs.width - 12, 22, 8);
      ctx.fillStyle = obs.style.cushion;
      ctx.fill();
      drawRoundedRect(ctx, obs.x + 5, obs.y + 12, 16, obs.height - 18, 7);
      ctx.fill();
      drawRoundedRect(ctx, obs.x + obs.width - 21, obs.y + 12, 16, obs.height - 18, 7);
      ctx.fill();

      // Plush seat cushions with subtle seam shading
      const cushionW = (obs.width - 52) / 2;
      drawRoundedRect(ctx, obs.x + 24, obs.y + 32, cushionW, obs.height - 40, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 142, 120, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      drawRoundedRect(ctx, obs.x + 28 + cushionW, obs.y + 32, cushionW, obs.height - 40, 8);
      ctx.fill();
      ctx.stroke();

      // Sage-green throw pillow with cute shell dots (inspired by photo 3!)
      ctx.save();
      ctx.translate(obs.x + 44, obs.y + 42);
      ctx.rotate(-0.22);
      drawRoundedRect(ctx, -14, -12, 28, 24, 7);
      ctx.fillStyle = '#9aa89c';
      ctx.fill();
      ctx.strokeStyle = '#79877b';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#e7dfd3';
      for (const py of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.arc(8, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Cozy terracotta throw blanket draped on right side with fringe
      drawRoundedRect(ctx, obs.x + obs.width - 52, obs.y + 28, 28, obs.height - 30, 6);
      ctx.fillStyle = '#d9916a';
      ctx.fill();
      ctx.strokeStyle = '#f3d9c6';
      ctx.lineWidth = 1.2;
      for (let fx = obs.x + obs.width - 48; fx <= obs.x + obs.width - 28; fx += 5) {
        ctx.beginPath();
        ctx.moveTo(fx, obs.y + obs.height - 2);
        ctx.lineTo(fx, obs.y + obs.height + 3);
        ctx.stroke();
      }
    } else if (obs.id === 'coffee-table') {
      // 2.5D wooden thickness bevel
      drawRoundedRect(ctx, obs.x, obs.y + 6, obs.width, obs.height, 12);
      ctx.fillStyle = '#80522b';
      ctx.fill();

      drawRoundedRect(ctx, obs.x, obs.y, obs.width, obs.height, 12);
      ctx.fillStyle = obs.style.base;
      ctx.fill();
      ctx.strokeStyle = obs.style.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      drawRoundedRect(ctx, obs.x + 8, obs.y + 8, obs.width - 16, obs.height - 16, 8);
      ctx.fillStyle = obs.style.top;
      ctx.fill();

      // Open magazine/book with page lines
      drawRoundedRect(ctx, obs.x + 22, obs.y + 22, 46, 36, 3);
      ctx.fillStyle = '#f8f4ec';
      ctx.fill();
      ctx.strokeStyle = '#cbbba5';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(obs.x + 45, obs.y + 22);
      ctx.lineTo(obs.x + 45, obs.y + 58);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(130, 118, 104, 0.35)';
      for (const ly of [30, 37, 44, 51]) {
        ctx.beginPath();
        ctx.moveTo(obs.x + 27, obs.y + ly);
        ctx.lineTo(obs.x + 41, obs.y + ly);
        ctx.moveTo(obs.x + 49, obs.y + ly);
        ctx.lineTo(obs.x + 63, obs.y + ly);
        ctx.stroke();
      }

      // Coaster + coffee mug with handle
      const mx = obs.x + obs.width * 0.74;
      const my = obs.y + obs.height * 0.42;
      ctx.beginPath();
      ctx.arc(mx, my, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = '#e8d8c3';
      ctx.fill();
      ctx.strokeStyle = '#fffaf2';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(mx + 8, my, 3.5, -1.2, 1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx, my, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fffaf2';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx, my, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = '#6f4528';
      ctx.fill();

      // Detailed TV remote with tiny buttons
      drawRoundedRect(ctx, obs.x + 78, obs.y + 62, 32, 11, 4);
      ctx.fillStyle = '#38373b';
      ctx.fill();
      ctx.fillStyle = '#e86a58';
      ctx.beginPath();
      ctx.arc(obs.x + 84, obs.y + 67.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b4b4ba';
      for (const bx of [91, 96, 101, 105]) {
        ctx.beginPath();
        ctx.arc(obs.x + bx, obs.y + 67.5, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (obs.id === 'cat-tree') {
      // Left section: Grey multi-tier cat tree (Photo 4)
      const treeW = 94;
      drawRoundedRect(ctx, obs.x, obs.y + 5, treeW, obs.height, 14);
      ctx.fillStyle = '#686a6e';
      ctx.fill();

      drawRoundedRect(ctx, obs.x, obs.y, treeW, obs.height, 14);
      ctx.fillStyle = obs.style.base;
      ctx.fill();
      ctx.strokeStyle = obs.style.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Cozy grey cubby house (top-left)
      drawRoundedRect(ctx, obs.x + 10, obs.y + 10, 44, 42, 9);
      ctx.fillStyle = obs.style.platform;
      ctx.fill();
      ctx.strokeStyle = '#73767a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sisal scratching post
      ctx.beginPath();
      ctx.arc(obs.x + 68, obs.y + 72, 18, 0, Math.PI * 2);
      ctx.fillStyle = obs.style.sisal;
      ctx.fill();
      ctx.strokeStyle = '#b49b72';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Dangling pom-pom toy
      ctx.strokeStyle = '#d6d2cc';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(obs.x + 48, obs.y + 48);
      ctx.lineTo(obs.x + 32, obs.y + 82);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(obs.x + 32, obs.y + 82, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#b6b8bc';
      ctx.fill();

      // Right section: Woven wicker/rattan cat house bed (inspired by Photo 4!)
      const wx = obs.x + treeW + 6;
      const wy = obs.y + 16;
      const ww = obs.width - treeW - 6;
      const wh = obs.height - 24;

      drawRoundedRect(ctx, wx, wy + 5, ww, wh, 12);
      ctx.fillStyle = '#7a4d25';
      ctx.fill();

      drawRoundedRect(ctx, wx, wy, ww, wh, 12);
      ctx.fillStyle = '#b67c45';
      ctx.fill();
      ctx.strokeStyle = '#7c4e24';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Woven rattan ribs across the roof
      ctx.strokeStyle = 'rgba(104, 62, 24, 0.45)';
      ctx.lineWidth = 1.3;
      for (let ry = wy + 10; ry < wy + wh - 8; ry += 8) {
        ctx.beginPath();
        ctx.moveTo(wx + 4, ry);
        ctx.lineTo(wx + ww - 4, ry);
        ctx.stroke();
      }

      // Cozy patterned red-cream cushion peeking out the front entrance
      drawRoundedRect(ctx, wx + 8, wy + wh - 18, ww - 16, 13, 5);
      ctx.fillStyle = '#d96b59';
      ctx.fill();
      ctx.strokeStyle = '#f5d9b8';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (obs.id === 'kitchen-counter' || obs.id === 'kitchen-island') {
      drawRoundedRect(ctx, obs.x, obs.y + 6, obs.width, obs.height, 10);
      ctx.fillStyle = 'rgba(45, 56, 64, 0.35)';
      ctx.fill();

      drawRoundedRect(ctx, obs.x, obs.y, obs.width, obs.height, 10);
      ctx.fillStyle = obs.style.base;
      ctx.fill();
      ctx.strokeStyle = obs.style.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      drawRoundedRect(ctx, obs.x + 6, obs.y + 6, obs.width - 12, obs.height - 12, 7);
      ctx.fillStyle = obs.style.top;
      ctx.fill();

      if (obs.id === 'kitchen-counter') {
        drawRoundedRect(ctx, obs.x + 24, obs.y + 16, 56, 36, 6);
        ctx.fillStyle = '#b4c2cc';
        ctx.fill();
        ctx.strokeStyle = '#7e8f9c';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#8b9aa6';
        ctx.fillRect(obs.x + 49, obs.y + 10, 6, 14);
      } else {
        drawRoundedRect(ctx, obs.x + 28, obs.y + 24, 54, 38, 5);
        ctx.fillStyle = '#cfa06b';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(obs.x + obs.width * 0.72, obs.y + obs.height * 0.5, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#e7eef2';
        ctx.fill();
        ctx.fillStyle = '#ff8a5b';
        ctx.beginPath();
        ctx.arc(obs.x + obs.width * 0.7, obs.y + obs.height * 0.46, 6, 0, Math.PI * 2);
        ctx.arc(obs.x + obs.width * 0.75, obs.y + obs.height * 0.53, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (obs.id === 'kitchen-fridge') {
      drawRoundedRect(ctx, obs.x, obs.y + 7, obs.width, obs.height, 10);
      ctx.fillStyle = '#75828d';
      ctx.fill();
      drawRoundedRect(ctx, obs.x, obs.y, obs.width, obs.height, 10);
      ctx.fillStyle = obs.style.top;
      ctx.fill();
      ctx.strokeStyle = obs.style.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#8b99a6';
      ctx.fillRect(obs.x + 14, obs.y + 20, 6, obs.height - 40);
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(obs.x + 48, obs.y + 22, 10, 10);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(obs.x + 66, obs.y + 28, 12, 8);
    } else if (obs.id === 'bedroom-bed') {
      drawRoundedRect(ctx, obs.x, obs.y + 6, obs.width, obs.height, 12);
      ctx.fillStyle = '#5c4634';
      ctx.fill();
      drawRoundedRect(ctx, obs.x, obs.y, obs.width, obs.height, 12);
      ctx.fillStyle = obs.style.base;
      ctx.fill();
      ctx.strokeStyle = obs.style.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      drawRoundedRect(ctx, obs.x + 6, obs.y + 6, obs.width - 12, 16, 5);
      ctx.fillStyle = '#7c5f47';
      ctx.fill();

      drawRoundedRect(ctx, obs.x + 10, obs.y + 42, obs.width - 20, obs.height - 52, 8);
      ctx.fillStyle = obs.style.blanket;
      ctx.fill();

      ctx.fillStyle = obs.style.pillow;
      ctx.fillRect(obs.x + 10, obs.y + 42, obs.width - 20, 14);
      drawRoundedRect(ctx, obs.x + 22, obs.y + 22, 74, 28, 8);
      drawRoundedRect(ctx, obs.x + obs.width - 96, obs.y + 22, 74, 28, 8);
      ctx.fill();
    } else if (obs.id === 'bedroom-nightstand' || obs.id === 'bedroom-dresser') {
      drawRoundedRect(ctx, obs.x, obs.y + 6, obs.width, obs.height, 10);
      ctx.fillStyle = '#6e4e32';
      ctx.fill();
      drawRoundedRect(ctx, obs.x, obs.y, obs.width, obs.height, 10);
      ctx.fillStyle = obs.style.base;
      ctx.fill();
      ctx.strokeStyle = obs.style.border;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      drawRoundedRect(ctx, obs.x + 6, obs.y + 6, obs.width - 12, obs.height - 12, 6);
      ctx.fillStyle = obs.style.top;
      ctx.fill();

      if (obs.id === 'bedroom-nightstand') {
        ctx.beginPath();
        ctx.arc(obs.x + obs.width * 0.5, obs.y + obs.height * 0.5, 13, 0, Math.PI * 2);
        ctx.fillStyle = '#fff3d6';
        ctx.fill();
        ctx.strokeStyle = '#d4b483';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        drawRoundedRect(ctx, obs.x + 20, obs.y + 18, 42, 30, 5);
        ctx.fillStyle = '#d98a7c';
        ctx.fill();
        drawRoundedRect(ctx, obs.x + 76, obs.y + 22, 46, 32, 5);
        ctx.fillStyle = '#7ea3b8';
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

function drawKnockables(ctx, knockables) {
  for (const item of knockables) {
    ctx.save();
    ctx.translate(item.x, item.y);

    if (item.tipped) {
      ctx.rotate(item.tipAngle || 0.9);
      ctx.globalAlpha = 0.85;
    }

    if (item.kind === 'plant') {
      ctx.beginPath();
      ctx.arc(2, 4, item.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fill();

      const isFlowerPot = item.variant === 'flowers';
      ctx.beginPath();
      ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
      ctx.fillStyle = isFlowerPot ? '#ece3d3' : '#c96f4b';
      ctx.fill();
      ctx.strokeStyle = isFlowerPot ? '#b8aa93' : '#91482c';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, item.radius * 0.65, 0, Math.PI * 2);
      ctx.fillStyle = '#533b2c';
      ctx.fill();

      const leafCount = item.variant === 'fern' ? 7 : 5;
      for (let i = 0; i < leafCount; i += 1) {
        const a = (Math.PI * 2 * i) / leafCount;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * 8.5,
          Math.sin(a) * 8.5,
          item.variant === 'fern' ? 9.5 : 8,
          item.variant === 'fern' ? 3.2 : 4.8,
          a,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = i % 2 === 0 ? '#559e5a' : '#73bf77';
        ctx.fill();
      }

      if (isFlowerPot) {
        // Cute pink & yellow blossoms
        for (const [fx, fy, col] of [
          [-5, -4, '#f28ca6'],
          [6, -2, '#ffd166'],
          [0, 6, '#f28ca6'],
        ]) {
          ctx.beginPath();
          ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(fx, fy, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = '#fff8d6';
          ctx.fill();
        }
      }
    } else if (item.kind === 'feeder') {
      // Cozy pet kibble feeder bowl
      ctx.beginPath();
      ctx.arc(2, 4, item.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#e89b6d';
      ctx.fill();
      ctx.strokeStyle = '#a85f36';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, item.radius * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = '#5e3920';
      ctx.fill();

      // Crunchy kibble mound inside feeder
      for (const [kx, ky] of [
        [-5, -4],
        [4, -5],
        [0, 0],
        [-5, 4],
        [5, 3],
        [1, 6],
        [-1, -6],
      ]) {
        ctx.beginPath();
        ctx.arc(kx, ky, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#9b582c';
        ctx.fill();
        ctx.strokeStyle = '#52290e';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    } else {
      // Water bowl with shimmer
      ctx.beginPath();
      ctx.arc(2, 4, item.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#d9e3ea';
      ctx.fill();
      ctx.strokeStyle = '#7b94a6';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, item.radius * 0.68, 0, Math.PI * 2);
      const isMilk = item.kind === 'milk';
      ctx.fillStyle = isMilk ? '#fffaf0' : item.tipped ? '#b5d6e8' : '#65b7e6';
      ctx.fill();

      if (!item.tipped) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-2, -2, item.radius * 0.4, -2.5, -0.8);
        ctx.stroke();
      }
    }

    if (item.tipped && item.cooldown > 0) {
      ctx.rotate(-(item.tipAngle || 0.9));
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.ceil(item.cooldown)}s`, 0, -item.radius - 6);
    }

    ctx.restore();
  }
}

function drawKibblePiece(ctx, x, y, angle, shape) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Drop shadow
  ctx.fillStyle = 'rgba(40, 22, 10, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0.8, 1.4, 4.4, 3.3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shape === 'fish' ? '#a65c2e' : '#8a4c22';
  ctx.strokeStyle = '#532b11';
  ctx.lineWidth = 1.1;

  if (shape === 'fish') {
    // Mini crunchy fish-shaped cat kibble
    ctx.beginPath();
    ctx.ellipse(1, 0, 4.2, 2.7, 0, 0, Math.PI * 2);
    ctx.moveTo(-2.5, 0);
    ctx.lineTo(-5.5, -2.5);
    ctx.lineTo(-5.5, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Classic 4-lobe star/cross pet kibble nugget
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * i) / 4;
      const rad = i % 2 === 0 ? 4.3 : 2.3;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Crunchy specular highlight
  ctx.fillStyle = 'rgba(255, 224, 182, 0.45)';
  ctx.beginPath();
  ctx.arc(1.1, -0.9, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMesses(ctx, messes) {
  for (const mess of messes) {
    ctx.save();
    const popScale = Math.min(1, mess.age / 0.16);
    ctx.translate(mess.x, mess.y);
    ctx.scale(popScale, popScale);

    if (mess.kind === 'fur') {
      // Fluffy multi-strand cat fur tuft (ginger-cream for Пухля or soft grey-white for Тесла)
      const isGinger = mess.id % 2 === 0;
      const furBase = isGinger ? '#f5cfa0' : '#f2ede6';
      const furHighlight = isGinger ? '#ffebd1' : '#ffffff';
      const furStrand = isGinger ? '#d6904c' : '#9c8e82';

      // Soft floor shadow
      ctx.beginPath();
      ctx.ellipse(1, 3, 11, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(60, 40, 20, 0.14)';
      ctx.fill();

      // Wispy curled cat hairs sticking out around the tuft
      ctx.strokeStyle = furStrand;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI * 2 * i) / 8 + (mess.id % 3) * 0.2;
        const sx = Math.cos(a) * 5;
        const sy = Math.sin(a) * 4;
        const cx = Math.cos(a + 0.35) * 11;
        const cy = Math.sin(a + 0.35) * 9.5;
        const ex = Math.cos(a - 0.15) * 13.5;
        const ey = Math.sin(a - 0.15) * 11;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cx, cy, ex, ey);
        ctx.stroke();
      }

      // Layered cottony fur cloud
      const puffs = [
        [-4.5, -1.5, 5.2],
        [4.2, -2, 4.8],
        [0, -4, 4.6],
        [-2.5, 3, 4.8],
        [3.5, 2.5, 4.5],
        [0, 0, 5.5],
      ];
      ctx.fillStyle = furBase;
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = furHighlight;
      ctx.beginPath();
      ctx.arc(-1.5, -1.8, 3.8, 0, Math.PI * 2);
      ctx.arc(2.5, 0.5, 3.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mess.kind === 'kibble') {
      // Scattered crunchy cat-food nuggets (fish + star shapes) with tiny crumbs
      drawKibblePiece(ctx, -6, -3.5, 0.4, 'star');
      drawKibblePiece(ctx, 5.5, -4, -0.5, 'fish');
      drawKibblePiece(ctx, 0.5, 2.5, 0.8, 'star');
      drawKibblePiece(ctx, -6.5, 5.5, -0.2, 'fish');
      drawKibblePiece(ctx, 7.5, 4.2, 1.1, 'star');

      // Tiny food crumbs
      ctx.fillStyle = '#7b431e';
      for (const [cx, cy] of [
        [-1, -7],
        [9.5, -0.5],
        [-10, 1],
        [2, 8.5],
        [-3.5, 0.5],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mess.kind === 'milk') {
      // Spilled milk splat on kitchen tiles (+1 pt)
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = 'rgba(180, 195, 205, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, -6, 3.2, 0, Math.PI * 2);
      ctx.arc(-8, 6, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (mess.kind === 'sock') {
      // Cozy striped bedroom sock (+1 pt)
      ctx.save();
      ctx.rotate(-0.35);
      ctx.fillStyle = '#e58f8f';
      ctx.strokeStyle = '#994f4f';
      ctx.lineWidth = 1.4;
      drawRoundedRect(ctx, -6, -9, 9, 13, 4);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, -4, 1, 13, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff6e8';
      ctx.fillRect(-5, -6, 7, 2.5);
      ctx.restore();
    } else if (mess.kind === 'pawprint') {
      // Crisp 4-toe muddy/dusty cat paw print
      const tilt = ((mess.id % 5) - 2) * 0.24;
      ctx.rotate(tilt);
      ctx.fillStyle = 'rgba(98, 68, 44, 0.82)';

      // Sculpted main metacarpal pad (3-lobed cat pad)
      ctx.beginPath();
      ctx.moveTo(0, -1.5);
      ctx.bezierCurveTo(5.5, -1.5, 7.5, 3.2, 5.2, 6.2);
      ctx.quadraticCurveTo(2.4, 7.6, 0, 5.8);
      ctx.quadraticCurveTo(-2.4, 7.6, -5.2, 6.2);
      ctx.bezierCurveTo(-7.5, 3.2, -5.5, -1.5, 0, -1.5);
      ctx.closePath();
      ctx.fill();

      // 4 distinct oval toe beans
      const toes = [
        [-7.2, -2.2, -0.4],
        [-2.8, -6.2, -0.15],
        [2.8, -6.2, 0.15],
        [7.2, -2.2, 0.4],
      ];
      for (const [tx, ty, rot] of toes) {
        ctx.beginPath();
        ctx.ellipse(tx, ty, 2.2, 3.1, rot, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mess.kind === 'golden_fish') {
      // Mid-round special Golden Fish Treat (+5 pts)
      const pulse = 1 + Math.sin(mess.age * 9) * 0.12;
      ctx.scale(pulse, pulse);

      // Bright golden aura
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 215, 90, 0.38)';
      ctx.fill();

      // Golden fish silhouette
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#b86b08';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(2, 0, 11.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fish tail fin
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-16, -6.5);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-16, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eye + +5 label
      ctx.fillStyle = '#4a2900';
      ctx.beginPath();
      ctx.arc(8.5, -1.8, 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5c3300';
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+5', 0.5, 1);
    } else {
      // Rare golden yarn ball / treat (+2 pts) with wrapped threads & twinkling sparkles
      const pulse = 1 + Math.sin(mess.age * 7) * 0.08;
      ctx.scale(pulse, pulse);

      // Golden glow halo
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.34)';
      ctx.fill();

      // Trailing yarn tail
      ctx.strokeStyle = '#e08e1b';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(7, 6);
      ctx.quadraticCurveTo(13, 10, 15, 5);
      ctx.stroke();

      // Golden yarn ball body
      ctx.beginPath();
      ctx.arc(0, 0, 10.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd166';
      ctx.fill();
      ctx.strokeStyle = '#c97c10';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Yarn thread wrap arcs
      ctx.strokeStyle = 'rgba(181, 104, 12, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-3, -2, 8.5, -0.5, 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3, 2, 8.5, 2.6, 4.5);
      ctx.stroke();

      // Twinkling 4-point sparkle stars
      const starAlpha = 0.55 + 0.45 * Math.sin(mess.age * 10);
      ctx.fillStyle = `rgba(255, 255, 230, ${starAlpha})`;
      for (const [sx, sy] of [
        [-11, -9],
        [11, -8],
      ]) {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 3.5);
        ctx.lineTo(sx + 1, sy - 1);
        ctx.lineTo(sx + 3.5, sy);
        ctx.lineTo(sx + 1, sy + 1);
        ctx.lineTo(sx, sy + 3.5);
        ctx.lineTo(sx - 1, sy + 1);
        ctx.lineTo(sx - 3.5, sy);
        ctx.lineTo(sx - 1, sy - 1);
        ctx.closePath();
        ctx.fill();
      }

      // Crisp +2 label
      ctx.fillStyle = '#5c3300';
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+2', 0, 0.5);
    }

    ctx.restore();
  }
}

function drawWhiskers(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 252, 246, 0.9)';
  ctx.lineWidth = 1.05;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const startX = cx + side * 4.2 * scale;
    for (const [dy, tilt] of [
      [-1.5, -2.2],
      [0, -0.2],
      [1.5, 1.8],
    ]) {
      ctx.beginPath();
      ctx.moveTo(startX, cy + dy * scale);
      ctx.quadraticCurveTo(
        startX + side * 4.5 * scale,
        cy + (dy + tilt * 0.35) * scale,
        startX + side * 9.5 * scale,
        cy + (dy + tilt) * scale
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCatHead(ctx, cat, cx, cy, time, earTwitch, isBlinking) {
  const app = cat.appearance;
  ctx.save();
  ctx.translate(cx, cy);

  // Pointed triangular ears with inner pink & fluff
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 6.8, -6.2);
    ctx.rotate(side === 1 ? earTwitch : -earTwitch * 0.4);
    ctx.beginPath();
    ctx.moveTo(-side * 2.8, 2.5);
    ctx.quadraticCurveTo(side * 0.5, -5.5, side * 3.6, -8.2);
    ctx.quadraticCurveTo(side * 5.2, -2.5, side * 4.4, 3.2);
    ctx.closePath();
    ctx.fillStyle = cat.id === 'p2' && side === 1 ? app.furGinger : app.furMain;
    ctx.fill();
    ctx.strokeStyle = 'rgba(65, 45, 30, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Inner pink ear
    ctx.beginPath();
    ctx.moveTo(-side * 1.1, 1.6);
    ctx.lineTo(side * 2.5, -5.4);
    ctx.lineTo(side * 3.1, 1.8);
    ctx.closePath();
    ctx.fillStyle = '#f2b8b5';
    ctx.fill();
    ctx.restore();
  }

  // Fluffy head silhouette with cheek tufts (non-circular!)
  ctx.beginPath();
  ctx.moveTo(0, -10.2);
  ctx.bezierCurveTo(6.5, -10.2, 10.2, -6.5, 10.6, -1.5);
  ctx.quadraticCurveTo(12.4, 1.2, 10.2, 3.8); // right cheek fluff
  ctx.bezierCurveTo(8.5, 8.2, 4.2, 9.2, 0, 9.2);
  ctx.bezierCurveTo(-4.2, 9.2, -8.5, 8.2, -10.2, 3.8);
  ctx.quadraticCurveTo(-12.4, 1.2, -10.6, -1.5); // left cheek fluff
  ctx.bezierCurveTo(-10.2, -6.5, -6.5, -10.2, 0, -10.2);
  ctx.closePath();
  ctx.fillStyle = app.furMain;
  ctx.fill();
  ctx.strokeStyle = 'rgba(65, 45, 30, 0.22)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  if (cat.id === 'p2') {
    // Тесла's photo-accurate calico forehead & cheek markings
    ctx.beginPath();
    ctx.ellipse(4.5, -3.5, 4.8, 3.8, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = app.furGinger;
    ctx.fill();

    // White blaze down nose bridge
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(-2.4, 1.2);
    ctx.lineTo(2.4, 1.2);
    ctx.closePath();
    ctx.fillStyle = app.furWhite;
    ctx.fill();
  } else {
    // Пухля's subtle tabby forehead "M" stripes
    ctx.strokeStyle = 'rgba(184, 108, 42, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (const sx of [-2.4, 0, 2.4]) {
      ctx.beginPath();
      ctx.moveTo(sx, -8.5);
      ctx.lineTo(sx * 0.7, -5.2);
      ctx.stroke();
    }
  }

  // Fluffy white muzzle & chin pads
  ctx.beginPath();
  ctx.ellipse(-2.5, 4.0, 3.7, 2.8, -0.1, 0, Math.PI * 2);
  ctx.ellipse(2.5, 4.0, 3.7, 2.8, 0.1, 0, Math.PI * 2);
  ctx.fillStyle = app.furWhite;
  ctx.fill();

  // Expressive eyes with iris, pupil, and white catchlight
  if (isBlinking) {
    ctx.strokeStyle = '#2d231c';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 2.2, -1.0);
      ctx.quadraticCurveTo(side * 4.2, -2.4, side * 6.2, -1.0);
      ctx.stroke();
    }
  } else {
    for (const side of [-1, 1]) {
      const ex = side * 4.2;
      const ey = -1.2;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 2.6, 2.4, side * -0.1, 0, Math.PI * 2);
      ctx.fillStyle = app.eyes;
      ctx.fill();
      ctx.strokeStyle = '#2d231c';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(ex + side * 0.2, ey, 1.2, 1.65, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1b1613';
      ctx.fill();

      // Catchlight sparkle
      ctx.beginPath();
      ctx.arc(ex - 0.8, ey - 0.8, 0.75, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  // Cute triangular nose + "w" mouth
  ctx.beginPath();
  ctx.moveTo(-1.8, 1.8);
  ctx.lineTo(1.8, 1.8);
  ctx.lineTo(0, 3.6);
  ctx.closePath();
  ctx.fillStyle = app.nose;
  ctx.fill();

  ctx.strokeStyle = '#5c3f32';
  ctx.lineWidth = 0.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 3.6);
  ctx.quadraticCurveTo(-1.2, 5.2, -2.5, 4.5);
  ctx.moveTo(0, 3.6);
  ctx.quadraticCurveTo(1.2, 5.2, 2.5, 4.5);
  ctx.stroke();

  drawWhiskers(ctx, 0, 3.6, 0.92);
  ctx.restore();
}

function drawCatBody(ctx, cat, isBegging, time = 0, facing = 1) {
  const app = cat.appearance;
  const s = cat.visualScale;
  const phase = cat.id === 'p1' ? 0 : 1.7;
  const tailWag = Math.sin(time * 5.0 + phase) * 0.2;
  const earTwitch = Math.sin(time * 7.2 + phase) > 0.94 ? 0.16 : 0;
  const isBlinking = (time + phase) % 3.8 > 3.66;

  ctx.save();
  ctx.scale(s, s);

  if (isBegging) {
    // Signature 2-paw meerkat begging pose for Пухля!
    // Curled fluffy tail behind feet
    ctx.save();
    ctx.translate(-9, 9);
    ctx.rotate(-0.25 + tailWag * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-10, -4, -16, 2, -12, 8);
    ctx.bezierCurveTo(-8, 12, -2, 8, 2, 4);
    ctx.closePath();
    ctx.fillStyle = app.furMain;
    ctx.fill();
    ctx.restore();

    // Tall pear-shaped fluffy upright body
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(9, -9, 13, 1, 12, 11);
    ctx.quadraticCurveTo(10, 16, 0, 16);
    ctx.quadraticCurveTo(-10, 16, -12, 11);
    ctx.bezierCurveTo(-13, 1, -9, -9, 0, -10);
    ctx.closePath();
    ctx.fillStyle = app.furMain;
    ctx.fill();
    ctx.strokeStyle = 'rgba(65, 45, 30, 0.2)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Fluffy snowy-white chest & belly bib
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.bezierCurveTo(6.5, -5, 8.2, 4, 6.8, 13);
    ctx.quadraticCurveTo(0, 15, -6.8, 13);
    ctx.bezierCurveTo(-8.2, 4, -6.5, -5, 0, -6);
    ctx.closePath();
    ctx.fillStyle = app.furWhite;
    ctx.fill();

    // Stubby Munchkin hind feet
    ctx.fillStyle = app.furWhite;
    ctx.beginPath();
    ctx.ellipse(-5.2, 14.5, 3.8, 2.4, 0, 0, Math.PI * 2);
    ctx.ellipse(5.2, 14.5, 3.8, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Two adorable tucked front paws
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 5.2, 1.5, 3.6, 2.7, side * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = app.furWhite;
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 95, 65, 0.3)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    drawCatHead(ctx, cat, 0, -14.5, time, earTwitch, isBlinking);
  } else {
    // 2.5D 3/4 seated Munchkin cat perched atop the robot vacuum
    ctx.scale(facing, 1);

    // Lush S-curved fluffy tail behind haunches
    ctx.save();
    ctx.translate(-11, 2);
    ctx.rotate(tailWag);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-10, -3, -15, -12, -9, -18);
    ctx.bezierCurveTo(-5, -20, -2, -14, -4, -9);
    ctx.bezierCurveTo(-6, -4, -2, 3, 2, 4);
    ctx.closePath();
    ctx.fillStyle = cat.id === 'p2' ? app.furMain : app.furMain;
    ctx.fill();
    if (cat.id === 'p2') {
      ctx.beginPath();
      ctx.ellipse(-9.5, -13.5, 3.6, 4.5, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = app.furGinger;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(-9.5, -14, 3.4, 4.2, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = app.furLight;
      ctx.fill();
    }
    ctx.restore();

    // Anatomical pear-shaped fluffy loaf body (no plain circles!)
    ctx.beginPath();
    ctx.moveTo(-13, 3);
    ctx.bezierCurveTo(-14, -8, -4, -12, 6, -9);
    ctx.bezierCurveTo(13, -7, 15, 2, 12, 8);
    ctx.bezierCurveTo(6, 12, -10, 12, -13, 3);
    ctx.closePath();
    ctx.fillStyle = app.furMain;
    ctx.fill();
    ctx.strokeStyle = 'rgba(65, 45, 30, 0.22)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    if (cat.id === 'p2') {
      // Тесла's calico patches & snowy white chest ruff
      ctx.beginPath();
      ctx.ellipse(-3, -4, 6.2, 4.6, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = app.furGinger;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(8.2, 1.5, 5.8, 6.8, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = app.furWhite;
      ctx.fill();
    } else {
      // Пухля's warm cream flank, tabby stripes & fluffy white chest ruff
      ctx.beginPath();
      ctx.ellipse(-3, -1, 8.5, 5.5, -0.1, 0, Math.PI * 2);
      ctx.fillStyle = app.furLight;
      ctx.fill();

      ctx.strokeStyle = 'rgba(184, 108, 42, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (const sx of [-7.5, -3.5, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(sx, -8);
        ctx.quadraticCurveTo(sx - 1.5, -3, sx - 0.5, 2);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.ellipse(8.2, 1.8, 6.2, 7.0, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = app.furWhite;
      ctx.fill();
    }

    // Short Munchkin hind paw peeking at back
    ctx.beginPath();
    ctx.ellipse(-7.5, 9.5, 3.6, 2.2, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = app.furWhite;
    ctx.fill();

    // Two stubby white-socked Munchkin front paws gripping the vacuum
    for (const [px, py] of [
      [5.5, 9.5],
      [11.5, 8.8],
    ]) {
      ctx.beginPath();
      ctx.ellipse(px, py, 3.5, 2.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = app.furWhite;
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 82, 58, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Distinct expressive cat head perched forward & slightly above torso
    drawCatHead(ctx, cat, 8.5, -9.5, time, earTwitch, isBlinking);
  }

  ctx.restore();
}

function drawSpinningBrush(ctx, bx, by, angle, color) {
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const a = (Math.PI * 2 * i) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawRobotVacuum25D(ctx, cat, time, speed) {
  const r = cat.radius;
  const ry = r * 0.82;
  const thickness = 7;
  const isDark = cat.id === 'p1';
  const sideColor = isDark ? '#1d2026' : '#b7c1c9';
  const topColor = cat.appearance.vacuumBody;

  // Soft pre-rendered floor drop shadow
  const shadowImg = getVacuumShadowCanvas();
  const shadowScale = r / 24;
  ctx.drawImage(
    shadowImg,
    -36 * shadowScale,
    thickness + 3 - 30 * shadowScale,
    72 * shadowScale,
    60 * shadowScale
  );

  // Spinning front side-brushes sticking out from under the vacuum
  const brushSpin = time * (5.5 + speed * 0.03);
  const frontX = Math.cos(cat.angle);
  const frontY = Math.sin(cat.angle);
  const perpX = -frontY;
  const perpY = frontX;

  for (const side of [-1, 1]) {
    const bx = (frontX * 0.72 + perpX * side * 0.68) * r;
    const by = (frontY * 0.72 + perpY * side * 0.68) * ry + 3;
    drawSpinningBrush(ctx, bx, by, side * brushSpin, cat.appearance.vacuumLed);
  }

  // 3D cylinder side wall (bottom half extrusion)
  ctx.beginPath();
  ctx.ellipse(0, thickness, r, ry, 0, 0, Math.PI);
  ctx.lineTo(-r, 0);
  ctx.ellipse(0, 0, r, ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = sideColor;
  ctx.fill();

  // Glossy IR sensor strip on the front rim of the side wall
  ctx.beginPath();
  ctx.ellipse(0, thickness * 0.55, r - 1, ry - 0.5, 0, 0.35, Math.PI - 0.35);
  ctx.strokeStyle = 'rgba(10, 12, 16, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Top deck (tilted 2.5D ellipse)
  ctx.beginPath();
  ctx.ellipse(0, 0, r, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = topColor;
  ctx.fill();
  ctx.strokeStyle = cat.appearance.vacuumRim;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner metallic bezel & bumper gap seam
  ctx.save();
  ctx.scale(1, 0.82);
  ctx.rotate(cat.angle);

  // Front bumper gap line
  ctx.beginPath();
  ctx.arc(0, 0, r - 4, -1.2, 1.2);
  ctx.strokeStyle = isDark ? 'rgba(0,0,0,0.55)' : 'rgba(60,75,85,0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Rear dustbin panel seam
  ctx.beginPath();
  ctx.arc(0, 0, r - 7, Math.PI - 0.85, Math.PI + 0.85);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(60,75,85,0.28)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Rear exhaust vent grilles
  ctx.strokeStyle = isDark ? 'rgba(0,0,0,0.5)' : 'rgba(70,85,95,0.45)';
  ctx.lineWidth = 1.4;
  for (const vy of [-5, -1.7, 1.7, 5]) {
    ctx.beginPath();
    ctx.moveTo(-r + 4, vy);
    ctx.lineTo(-r + 8, vy);
    ctx.stroke();
  }

  // Power button + glowing LED ring on front deck
  ctx.beginPath();
  ctx.arc(r - 9, 0, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? '#1c1f24' : '#ffffff';
  ctx.fill();
  ctx.strokeStyle = cat.appearance.vacuumLed;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.restore();

  // Raised 3D LiDAR turret dome slightly toward the front-left of top deck
  const lx = frontX * 9;
  const ly = frontY * 7 - 2;
  ctx.beginPath();
  ctx.ellipse(lx, ly + 2.5, 6.2, 5.0, 0, 0, Math.PI * 2);
  ctx.fillStyle = sideColor;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(lx, ly, 6.2, 5.0, 0, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? '#272b33' : '#dfe6ec';
  ctx.fill();
  ctx.strokeStyle = cat.appearance.vacuumLed;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function drawVacuums(ctx, vacuums, time) {
  // Depth-sort vacuums by Y so 2.5D overlap looks natural
  const sorted = [...vacuums].sort((a, b) => a.y - b.y);

  for (const cat of sorted) {
    const speed = Math.hypot(cat.vx || 0, cat.vy || 0);

    // Subtle motion trail behind moving vacuum
    if (speed > 70) {
      ctx.save();
      const nx = (cat.vx || 0) / speed;
      const ny = (cat.vy || 0) / speed;
      for (let i = 1; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.ellipse(
          cat.x - nx * i * 11,
          cat.y - ny * i * 11 + 4,
          cat.radius - i * 4,
          (cat.radius - i * 4) * 0.82,
          0,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = `rgba(255, 250, 240, ${0.14 / i})`;
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cat.x, cat.y);

    // Suction air wisps in front of moving bumper
    if (speed > 75) {
      ctx.save();
      const fx = Math.cos(cat.angle);
      const fy = Math.sin(cat.angle);
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      for (const side of [-0.35, 0.35]) {
        const ax = Math.cos(cat.angle + side);
        const ay = Math.sin(cat.angle + side);
        const phase = ((time * 4 + (cat.id === 'p1' ? 0 : 0.5)) % 1);
        const distOut = cat.radius + 14 - phase * 10;
        ctx.beginPath();
        ctx.moveTo(ax * distOut, ay * distOut);
        ctx.lineTo(fx * (cat.radius + 2), fy * (cat.radius + 2));
        ctx.stroke();
      }
      ctx.restore();
    }

    drawRobotVacuum25D(ctx, cat, time, speed);

    // Cardboard Box shield aura when buffed
    if ((cat.boxBuffTimer || 0) > 0) {
      const pulse = 1 + Math.sin(time * 12) * 0.06;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 2, (cat.radius + 9) * pulse, (cat.radius + 9) * 0.82 * pulse, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.88)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
      ctx.fill();
      ctx.restore();
    }

    // Bedroom charging cable tangle indicator
    if ((cat.tangleTimer || 0) > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 3, cat.radius + 6, (cat.radius + 6) * 0.82, 0, 0, Math.PI * 2);
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -time * 28;
      ctx.strokeStyle = '#9bb7d4';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }

    // Cat perched upright on top of the 2.5D vacuum
    const vs = getCatVisualState(cat.id);
    const isBegging = cat.id === 'p1' && cat.begTimer > 0;
    const facing = vs.targetFacing;
    const rideBob = Math.sin(time * (speed > 25 ? 10 : 3.5)) * (speed > 25 ? 1.2 : 0.45);
    const wobbleTilt =
      vs.wobbleTimer > 0 ? Math.sin(vs.wobblePhase) * 0.16 * (vs.wobbleTimer / 0.42) : 0;
    const earTwitchTilt = vs.earTwitchTimer < 0 ? 0.05 : 0;
    const lean = vs.smoothLean + wobbleTilt + earTwitchTilt;

    const customImg = assets.getCatImage(cat.id, vs.currentPose);
    const prevImg = vs.poseBlend < 1 ? assets.getCatImage(cat.id, vs.prevPose) : null;

    ctx.save();
    ctx.translate(0, -10 + rideBob);
    ctx.rotate(lean);
    if (customImg) {
      drawCatSprite(ctx, cat, customImg, {
        facing: vs.smoothFacing,
        speed,
        reaction: vs.reaction,
        isBegging,
        time,
        wobbleTimer: vs.wobbleTimer,
        wobblePhase: vs.wobblePhase,
        currentPose: vs.currentPose,
        prevPose: vs.prevPose,
        prevImageEntry: prevImg,
        poseBlend: vs.poseBlend,
        transitionBounce: vs.transitionBounce,
        happyHopTimer: vs.happyHopTimer,
      });
    } else {
      drawCatBody(ctx, cat, isBegging, time, facing);
    }
    ctx.restore();

    if (vs.reaction !== 'none' && vs.reactionTimer > 0) {
      const popFrac = Math.min(1, vs.reactionTimer / 0.2);
      ctx.save();
      ctx.globalAlpha = popFrac;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(vs.reaction === 'happy' ? '✨' : '❗', -18 * facing, -46);
      ctx.restore();
    }

    if (isBegging) {
      ctx.fillStyle = 'rgba(255, 250, 242, 0.96)';
      drawRoundedRect(ctx, 16, -54, 34, 20, 8);
      ctx.fill();
      ctx.fillStyle = '#5c3419';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🍖?', 33, -40);
    }

    // Subtle dash cooldown ring beneath vacuum when recharging
    if (cat.dashCooldown > 0) {
      const readyFrac = 1 - Math.min(1, cat.dashCooldown / PHYSICS.dashCooldown);
      ctx.beginPath();
      ctx.ellipse(
        0,
        7,
        cat.radius + 5,
        (cat.radius + 5) * 0.82,
        0,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * readyFrac
      );
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Name label underneath
    ctx.fillStyle = 'rgba(25, 20, 17, 0.78)';
    drawRoundedRect(ctx, -26, cat.radius + 7, 52, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#fff8f0';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat.name, 0, cat.radius + 15.5);

    ctx.restore();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.text) {
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#241a10';
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCountdownBanner(ctx, countdownTimer) {
  if (countdownTimer <= 0) return;
  const step = Math.ceil(countdownTimer / 0.6);
  const label = step >= 3 ? '3' : step === 2 ? '2' : '1';
  const frac = (countdownTimer % 0.6) / 0.6;
  const scale = 0.85 + frac * 0.35;

  ctx.save();
  ctx.translate(ARENA.width / 2, ARENA.height / 2 - 20);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(31, 27, 24, 0.82)';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.font = '900 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 3);
  ctx.restore();
}

function drawBoxEvent(ctx, box, time) {
  if (!box || !box.active) return;
  const bob = Math.sin(time * 4.2) * 1.5;
  const fade = box.lifeTimer < 1.5 ? Math.max(0.25, box.lifeTimer / 1.5) : 1;

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(box.x, box.y + bob);

  // Soft floor shadow
  ctx.beginPath();
  ctx.ellipse(0, 14 - bob, 20, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.28)';
  ctx.fill();

  // Cardboard box front face (2.5D)
  ctx.fillStyle = '#b98956';
  ctx.strokeStyle = '#754e27';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -16, -4, 32, 18, 3);
  ctx.fill();
  ctx.stroke();

  // Box top deck
  ctx.fillStyle = '#d4a36e';
  drawRoundedRect(ctx, -17, -14, 34, 14, 3);
  ctx.fill();
  ctx.stroke();

  // Packing tape strip & flap seam
  ctx.fillStyle = '#e9d3b0';
  ctx.fillRect(-3, -14, 6, 14);
  ctx.beginPath();
  ctx.moveTo(-17, -7);
  ctx.lineTo(17, -7);
  ctx.strokeStyle = 'rgba(117, 78, 39, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Glowing power-up rim
  ctx.beginPath();
  ctx.ellipse(0, 2, 23, 15, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

function drawToyBall(ctx, ball) {
  if (!ball) return;
  const r = ball.radius;

  ctx.save();
  ctx.translate(ball.x, ball.y);

  // Floor shadow
  ctx.beginPath();
  ctx.ellipse(0, r * 0.72, r * 0.95, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.26)';
  ctx.fill();

  ctx.rotate(ball.spinAngle || 0);

  // Ball body
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ff7b54';
  ctx.fill();
  ctx.strokeStyle = '#9c3e24';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Playful stripe band
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-r, -3.2, r * 2, 6.4);
  ctx.restore();

  // Specular highlight
  ctx.beginPath();
  ctx.arc(-r * 0.34, -r * 0.34, r * 0.26, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();

  ctx.restore();
}

function drawLaserEvent(ctx, laser, time) {
  if (!laser || !laser.active) return;
  const pulse = 1 + Math.sin(time * 24) * 0.2;

  ctx.save();
  // Faint motion trail
  const speed = Math.hypot(laser.vx || 0, laser.vy || 0);
  if (speed > 20) {
    const nx = laser.vx / speed;
    const ny = laser.vy / speed;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.arc(laser.x - nx * i * 7, laser.y - ny * i * 7, 5.5 - i * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 50, 65, ${0.28 / i})`;
      ctx.fill();
    }
  }

  // Pre-rendered outer red glow
  const glowImg = getLaserGlowCanvas();
  const glowSize = 36 * pulse;
  ctx.drawImage(glowImg, laser.x - glowSize / 2, laser.y - glowSize / 2, glowSize, glowSize);

  // Bright core dot
  ctx.beginPath();
  ctx.arc(laser.x, laser.y, 4.8, 0, Math.PI * 2);
  ctx.fillStyle = '#fff0f2';
  ctx.fill();

  ctx.restore();
}

function drawCables(ctx, cables, time) {
  for (const cable of cables || []) {
    const onCooldown = cable.cooldown > 0;
    ctx.save();
    ctx.globalAlpha = onCooldown ? 0.42 : 1;

    ctx.beginPath();
    ctx.moveTo(cable.x1, cable.y1);
    ctx.bezierCurveTo(
      cable.x - 14,
      cable.y - 16,
      cable.x + 14,
      cable.y + 16,
      cable.x2,
      cable.y2
    );
    ctx.strokeStyle = '#2d333b';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = '#f2f4f7';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(cable.x2 - 3, cable.y2 - 3, 7, 6);

    if (!onCooldown) {
      const pulse = 0.55 + Math.sin(time * 6) * 0.25;
      ctx.beginPath();
      ctx.arc(cable.x, cable.y, cable.radius * 0.65, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(155, 183, 212, ${pulse})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderGame(ctx, state) {
  const time = performance.now() / 1000;
  updateCatVisualStates(state, time);
  ctx.save();
  if (state.shakeTimer > 0) {
    const mag = (state.shakeIntensity || 5) * (state.shakeTimer / 0.16);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }
  const bgCanvas = getStaticBgCanvas(state);
  ctx.drawImage(bgCanvas, 0, 0);
  drawPuddles(ctx, state.puddles || [], time);
  drawCables(ctx, state.cables, time);
  drawFloorToys(ctx, state.toys);
  drawKnockables(ctx, state.knockables);
  drawMesses(ctx, state.messes);
  drawBoxEvent(ctx, state.box, time);
  drawToyBall(ctx, state.ball);
  drawVacuums(ctx, state.vacuums, time);
  drawLaserEvent(ctx, state.laser, time);
  if (state.tunnel) {
    drawCatTunnelCanopy(ctx);
  }
  drawParticles(ctx, state.particles);
  drawVisualParticles(ctx);
  if (state.screen === 'playing' && state.countdownTimer > 0) {
    drawCountdownBanner(ctx, state.countdownTimer);
  }
  ctx.restore();
}

export function renderCatAvatar(
  canvas,
  catId,
  isBegging = false,
  time = 0.5,
  isCelebrating = false,
  isSelected = false
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const profile = CAT_PROFILES[catId];
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  const isP1Win = isCelebrating && catId === 'p1';
  const idleBob = Math.sin(time * (isSelected ? 4.2 : 2.6) + (catId === 'p1' ? 0 : 1.5)) * (isSelected ? 2.2 : 1.0);
  const bobY = isP1Win ? Math.abs(Math.sin(time * 5.5)) * -3.5 : idleBob;
  const purrX = isCelebrating && catId === 'p2' ? Math.sin(time * 36) * 1.4 : 0;
  ctx.translate(canvas.width / 2 + purrX, canvas.height * (isP1Win ? 0.74 : 0.69) + bobY);
  const scale = (canvas.width / 134) * (isP1Win ? 1.24 : 1.38);
  ctx.scale(scale, scale);

  // 2.5D vacuum base preview
  drawRobotVacuum25D(
    ctx,
    {
      id: profile.id,
      radius: 22,
      angle: 0.35,
      appearance: profile.appearance,
    },
    time,
    isSelected || isCelebrating ? 45 : 15
  );

  const avatarPose =
    isCelebrating && profile.id === 'p1'
      ? 'win'
      : isCelebrating || isSelected
      ? 'happy'
      : 'idle';
  const previewImg = assets.getCatImage(profile.id, avatarPose);
  ctx.save();
  ctx.translate(0, -10);
  if (previewImg) {
    drawCatSprite(
      ctx,
      {
        id: profile.id,
        visualScale: profile.visualScale,
        appearance: profile.appearance,
      },
      previewImg,
      {
        facing: catId === 'p2' ? -1 : 1,
        speed: isCelebrating || isSelected ? 40 : 0,
        reaction: isCelebrating || isSelected ? 'happy' : 'none',
        currentPose: avatarPose,
        isBegging,
        time,
      }
    );
  } else {
    drawCatBody(
      ctx,
      {
        id: profile.id,
        visualScale: profile.visualScale,
        appearance: profile.appearance,
      },
      isBegging,
      time,
      catId === 'p2' ? -1 : 1
    );
  }
  ctx.restore();

  ctx.restore();
}
