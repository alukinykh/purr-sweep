import { PHYSICS } from './config.js';
import { createGameState, resetMatchState, spawnParticles } from './entities.js';
import {
  getPlayerInput,
  initInputListeners,
  stepGuestPrediction,
  stepParticlesOnly,
  stepWorld,
} from './physics.js';
import { getBotInput } from './ai.js';
import { renderGame } from './renderer.js';
import { audio } from './audio.js';
import { assets } from './assets.js';
import { t } from './i18n.js';
import { createUI } from './ui.js';
import { OnlineClient } from './network.js';

assets.preloadAll();

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const state = createGameState();

let remoteInput = { ix: 0, iy: 0, dash: false };
let lastSyncSent = 0;
let lastInputSent = 0;
let lastInputKey = '';

function buildSnapshot() {
  const events = state.pendingEvents.splice(0);
  return {
    screen: state.screen,
    roomId: state.roomId,
    timeRemaining: state.timeRemaining,
    countdownTimer: Math.round(state.countdownTimer * 100) / 100,
    vacuums: state.vacuums.map((v) => ({
      x: Math.round(v.x * 10) / 10,
      y: Math.round(v.y * 10) / 10,
      vx: Math.round(v.vx * 10) / 10,
      vy: Math.round(v.vy * 10) / 10,
      angle: Math.round(v.angle * 1000) / 1000,
      score: v.score,
      begTimer: Math.round(v.begTimer * 100) / 100,
      dashCooldown: Math.round(v.dashCooldown * 100) / 100,
      boxBuffTimer: Math.round((v.boxBuffTimer || 0) * 100) / 100,
      tangleTimer: Math.round((v.tangleTimer || 0) * 100) / 100,
    })),
    messes: state.messes.map((m) => ({
      id: m.id,
      kind: m.kind,
      points: m.points,
      x: Math.round(m.x),
      y: Math.round(m.y),
      radius: m.radius,
      age: Math.round(m.age * 100) / 100,
    })),
    puddles: state.puddles.map((p) => ({
      x: Math.round(p.x),
      y: Math.round(p.y),
      radius: p.radius,
      life: Math.round(p.life * 10) / 10,
      maxLife: p.maxLife,
    })),
    toys: state.toys.map((t) => ({
      kind: t.kind,
      x: Math.round(t.x * 10) / 10,
      y: Math.round(t.y * 10) / 10,
      vx: Math.round((t.vx || 0) * 10) / 10,
      vy: Math.round((t.vy || 0) * 10) / 10,
      spin: Math.round((t.spin || 0) * 100) / 100,
      angle: Math.round((t.angle || 0) * 100) / 100,
      color: t.color,
      stripe: t.stripe,
    })),
    knockables: state.knockables.map((k) => ({
      tipped: k.tipped,
      cooldown: Math.round(k.cooldown * 10) / 10,
      tipAngle: k.tipAngle,
    })),
    cables: (state.cables || []).map((c) => ({
      cooldown: Math.round(c.cooldown * 10) / 10,
    })),
    laser: state.laser
      ? {
          active: state.laser.active,
          x: Math.round(state.laser.x * 10) / 10,
          y: Math.round(state.laser.y * 10) / 10,
          activeTimer: Math.round(state.laser.activeTimer * 10) / 10,
        }
      : null,
    box: state.box
      ? {
          active: state.box.active,
          x: Math.round(state.box.x),
          y: Math.round(state.box.y),
          lifeTimer: Math.round(state.box.lifeTimer * 10) / 10,
        }
      : null,
    ball: state.ball
      ? {
          x: Math.round(state.ball.x * 10) / 10,
          y: Math.round(state.ball.y * 10) / 10,
          vx: Math.round(state.ball.vx * 10) / 10,
          vy: Math.round(state.ball.vy * 10) / 10,
          spinAngle: Math.round(state.ball.spinAngle * 100) / 100,
        }
      : null,
    events,
  };
}

function applySnapshot(snapshot) {
  state.timeRemaining = snapshot.timeRemaining;
  state.countdownTimer = snapshot.countdownTimer || 0;
  const guestIdx = onlineHostCat === 'p1' ? 1 : 0;

  snapshot.vacuums.forEach((sv, idx) => {
    const v = state.vacuums[idx];
    if (!v) return;

    const err = Math.hypot(sv.x - v.x, sv.y - v.y);
    if (err > 65 || state.countdownTimer > 0) {
      v.x = sv.x;
      v.y = sv.y;
      v.vx = sv.vx;
      v.vy = sv.vy;
      v.angle = sv.angle;
    } else {
      const blend = idx === guestIdx ? 0.32 : 0.58;
      v.x += (sv.x - v.x) * blend;
      v.y += (sv.y - v.y) * blend;
      v.vx += (sv.vx - v.vx) * (idx === guestIdx ? 0.35 : 0.75);
      v.vy += (sv.vy - v.vy) * (idx === guestIdx ? 0.35 : 0.75);
      if (idx !== guestIdx) {
        let da = sv.angle - v.angle;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        v.angle += da * 0.6;
      }
    }

    v.score = sv.score;
    v.begTimer = sv.begTimer;
    v.dashCooldown = sv.dashCooldown || 0;
    v.boxBuffTimer = sv.boxBuffTimer || 0;
    v.tangleTimer = sv.tangleTimer || 0;
  });

  state.messes = snapshot.messes;
  if (snapshot.puddles) state.puddles = snapshot.puddles;
  if (snapshot.toys) state.toys = snapshot.toys;
  if (snapshot.cables && state.cables) {
    snapshot.cables.forEach((sc, idx) => {
      if (state.cables[idx]) state.cables[idx].cooldown = sc.cooldown;
    });
  }
  if (snapshot.laser && state.laser) {
    state.laser.active = snapshot.laser.active;
    state.laser.x = snapshot.laser.x;
    state.laser.y = snapshot.laser.y;
    state.laser.activeTimer = snapshot.laser.activeTimer;
  }
  if (snapshot.box && state.box) {
    state.box.active = snapshot.box.active;
    state.box.x = snapshot.box.x;
    state.box.y = snapshot.box.y;
    state.box.lifeTimer = snapshot.box.lifeTimer;
  }
  if (snapshot.ball && state.ball) {
    state.ball.x = snapshot.ball.x;
    state.ball.y = snapshot.ball.y;
    state.ball.vx = snapshot.ball.vx;
    state.ball.vy = snapshot.ball.vy;
    state.ball.spinAngle = snapshot.ball.spinAngle;
  }
  snapshot.knockables.forEach((sk, idx) => {
    const k = state.knockables[idx];
    if (!k) return;
    k.tipped = sk.tipped;
    k.cooldown = sk.cooldown;
    k.tipAngle = sk.tipAngle;
  });

  for (const ev of snapshot.events || []) {
    if (ev.kind === 'clean') {
      spawnParticles(state, ev.x, ev.y, ev.color, ev.count, ev.text);
      audio.playClean(ev.isRare, ev.combo || 1);
    } else if (ev.kind === 'tip') {
      spawnParticles(state, ev.x, ev.y, ev.color, ev.count, ev.text);
      audio.playTipOver();
      if (ev.shake) {
        state.shakeTimer = 0.15;
        state.shakeIntensity = ev.shake;
      }
    } else if (ev.kind === 'bump') {
      audio.playBump();
    } else if (ev.kind === 'dash') {
      spawnParticles(state, ev.x, ev.y, ev.color, 7, null);
      audio.playDash();
    } else if (ev.kind === 'golden_drop') {
      spawnParticles(state, ev.x, ev.y, '#ffd166', 14, t('callout.golden'));
      audio.playGoldenDrop();
    } else if (ev.kind === 'laser_catch') {
      spawnParticles(state, ev.x, ev.y, '#ff4d5a', 14, t('callout.laser'));
      audio.playLaserCatch();
    } else if (ev.kind === 'box_claim') {
      spawnParticles(state, ev.x, ev.y, '#ffd166', 12, t('callout.box'));
      audio.playBoxClaim();
    } else if (ev.kind === 'ball_hit') {
      spawnParticles(state, ev.x, ev.y, '#ff9f68', 7, t('callout.boing'));
      audio.playBallKick();
    } else if (ev.kind === 'tangle') {
      spawnParticles(state, ev.x, ev.y, '#9bb7d4', 10, t('callout.tangle'));
      audio.playTangle();
    }
  }

  ui.updateHUD(state);

  if (snapshot.screen === 'ended' && state.screen !== 'ended') {
    state.screen = 'ended';
    ui.showEndScreen(state);
    audio.playRoundEnd();
    const winnerId =
      state.vacuums[0].score > state.vacuums[1].score
        ? 'p1'
        : state.vacuums[1].score > state.vacuums[0].score
        ? 'p2'
        : null;
    if (winnerId) {
      audio.playPurr(winnerId);
    }
  } else if (snapshot.screen === 'playing' && state.screen !== 'playing') {
    state.screen = 'playing';
    audio.stopPurr();
    ui.showPlaying('online', 'guest', onlineHostCat);
  }
}

let onlineHostCat = 'p1';
let onlineArenaId = 'living';

const online = new OnlineClient({
  onRoomCreated(code, hostCat, lanHost, port, arenaId) {
    onlineHostCat = hostCat || 'p1';
    onlineArenaId = arenaId || 'living';
    ui.showOnlineLobby(code, onlineHostCat, lanHost, port);
  },
  onRoomReady(role, _code, hostCat, arenaId) {
    audio.unlock();
    onlineHostCat = hostCat || 'p1';
    onlineArenaId = arenaId || 'living';
    remoteInput = { ix: 0, iy: 0 };
    resetMatchState(state, 'online', onlineHostCat, 'normal', onlineArenaId);
    ui.showPlaying('online', role, onlineHostCat);
    ui.updateHUD(state);
    const localCat = role === 'host' ? onlineHostCat : onlineHostCat === 'p1' ? 'p2' : 'p1';
    audio.stopPurr();
    audio.playMeow(localCat, true);
    if (role === 'host') {
      online.sendStateSync(buildSnapshot());
    }
  },
  onJoinError(message) {
    ui.showOnlineError(message);
  },
  onPeerLeft() {
    if (state.mode === 'online') {
      state.screen = 'start';
      ui.showStartScreen('Opponent disconnected from the room.');
    }
  },
  onDisconnected(hadRoom) {
    if ((state.mode === 'online' && state.screen !== 'start') || hadRoom) {
      state.screen = 'start';
      ui.showStartScreen('Connection to game server lost. Please create a new room.');
    }
  },
  onRemoteInput(ix, iy, dash) {
    remoteInput = { ix, iy, dash };
  },
  onStateSync(snapshot) {
    if (state.mode === 'online' && online.role === 'guest') {
      applySnapshot(snapshot);
    }
  },
  onRemotePlayAgain() {
    if (state.mode === 'online' && online.role === 'host') {
      remoteInput = { ix: 0, iy: 0 };
      resetMatchState(state, 'online', onlineHostCat, 'normal', onlineArenaId);
      ui.showPlaying('online', 'host', onlineHostCat);
      ui.updateHUD(state);
      online.sendStateSync(buildSnapshot());
    }
  },
  onRemotePause() {
    if (state.mode === 'online' && state.screen === 'playing') {
      state.screen = 'paused';
      audio.stopAmbience();
      ui.showPauseScreen('Paused by opponent.');
    }
  },
  onRemoteResume() {
    if (state.mode === 'online' && state.screen === 'paused') {
      state.screen = 'playing';
      ui.hidePauseScreen();
    }
  },
  onRemoteRestart() {
    if (state.mode === 'online') {
      if (online.role === 'host') {
        remoteInput = { ix: 0, iy: 0 };
        resetMatchState(state, 'online', onlineHostCat, 'normal', onlineArenaId);
        ui.showPlaying('online', 'host', onlineHostCat);
        ui.updateHUD(state);
        online.sendStateSync(buildSnapshot());
      }
    }
  },
});

const ui = createUI({
  onStartBot(selectedCatId, botDifficulty, roomId = 'living') {
    audio.unlock();
    audio.stopPurr();
    online.leaveRoom();
    resetMatchState(state, '1p', selectedCatId, botDifficulty, roomId);
    ui.showPlaying('1p', null, selectedCatId, botDifficulty);
    ui.updateHUD(state);
    audio.playMeow(selectedCatId || 'p1', true);
  },
  async onCreateOnline(selectedCatId, roomId = 'living') {
    audio.unlock();
    try {
      await online.createRoom(selectedCatId, roomId);
    } catch (err) {
      ui.showOnlineError(err.message);
    }
  },
  async onJoinOnline(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      ui.showOnlineError('Please enter a room code.');
      return;
    }
    audio.unlock();
    try {
      await online.joinRoom(code);
    } catch (err) {
      ui.showOnlineError(err.message);
    }
  },
  onCancelOnline() {
    online.leaveRoom();
    ui.showStartScreen();
  },
  onPlayAgain() {
    audio.unlock();
    audio.stopPurr();
    if (state.mode === 'online') {
      if (online.role === 'host') {
        remoteInput = { ix: 0, iy: 0 };
        resetMatchState(state, 'online', onlineHostCat, 'normal', onlineArenaId);
        ui.showPlaying('online', 'host', onlineHostCat);
        ui.updateHUD(state);
        online.sendStateSync(buildSnapshot());
      } else {
        online.sendPlayAgain();
      }
      return;
    }
    resetMatchState(
      state,
      state.mode,
      state.selectedCatId || 'p1',
      state.botDifficulty || 'normal',
      state.roomId || 'living'
    );
    ui.showPlaying(state.mode, null, state.selectedCatId || 'p1', state.botDifficulty || 'normal');
    ui.updateHUD(state);
  },
  onChangeMode() {
    audio.stopAmbience();
    audio.stopPurr();
    if (state.mode === 'online') {
      online.leaveRoom();
    }
    state.screen = 'start';
    ui.showStartScreen();
  },
  onToggleMute() {
    return audio.toggleMute();
  },
  onPauseToggle() {
    if (state.screen === 'playing') {
      state.screen = 'paused';
      audio.stopAmbience();
      ui.showPauseScreen();
      if (state.mode === 'online') online.sendPause();
    } else if (state.screen === 'paused') {
      state.screen = 'playing';
      ui.hidePauseScreen();
      if (state.mode === 'online') online.sendResume();
    }
  },
  onResume() {
    if (state.screen === 'paused') {
      state.screen = 'playing';
      ui.hidePauseScreen();
      if (state.mode === 'online') online.sendResume();
    }
  },
  onRestart() {
    audio.unlock();
    if (state.mode === 'online') {
      if (online.role === 'host') {
        remoteInput = { ix: 0, iy: 0 };
        resetMatchState(state, 'online', onlineHostCat);
        ui.showPlaying('online', 'host', onlineHostCat);
        ui.updateHUD(state);
        online.sendStateSync(buildSnapshot());
      } else {
        online.sendRestart();
      }
      return;
    }
    resetMatchState(state, state.mode, state.selectedCatId || 'p1', state.botDifficulty || 'normal');
    ui.showPlaying(state.mode, null, state.selectedCatId || 'p1', state.botDifficulty || 'normal');
    ui.updateHUD(state);
  },
});

initInputListeners(() => state.screen);
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (state.screen === 'playing' || state.screen === 'paused') {
      if (state.screen === 'playing') {
        state.screen = 'paused';
        ui.showPauseScreen();
        if (state.mode === 'online') online.sendPause();
      } else {
        state.screen = 'playing';
        ui.hidePauseScreen();
        if (state.mode === 'online') online.sendResume();
      }
    }
  }
});
ui.showStartScreen();

let lastTime = performance.now();

function gameLoop(now) {
  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const dt = Math.min(rawDt, PHYSICS.maxDt);

  if (state.screen === 'playing') {
    const isGuest = state.mode === 'online' && online.role === 'guest';

    if (isGuest) {
      // Guest sends local keyboard input immediately on change and predicts smoothly at 60/120 FPS
      const input = getPlayerInput('guest', 'online');
      const key = `${input.ix.toFixed(2)},${input.iy.toFixed(2)},${input.dash ? 1 : 0}`;
      if (key !== lastInputKey || now - lastInputSent > 33) {
        lastInputKey = key;
        lastInputSent = now;
        online.sendInput(input.ix, input.iy, input.dash);
      }
      if (state.countdownTimer > 0) {
        stepParticlesOnly(state, dt);
      } else {
        const guestIdx = onlineHostCat === 'p1' ? 1 : 0;
        stepGuestPrediction(state, dt, guestIdx, input);
      }
    } else if (state.countdownTimer > 0) {
      const prevStep = Math.ceil(state.countdownTimer / 0.6);
      state.countdownTimer = Math.max(0, state.countdownTimer - dt);
      const nextStep = Math.ceil(state.countdownTimer / 0.6);
      if (nextStep !== prevStep) {
        audio.playTick(state.countdownTimer <= 0);
      }
      if (state.mode === 'online' && online.role === 'host' && now - lastSyncSent >= 20) {
        lastSyncSent = now;
        online.sendStateSync(buildSnapshot());
      }
    } else {
      state.timeRemaining = Math.max(0, state.timeRemaining - dt);
      const sec = Math.ceil(state.timeRemaining);
      if (sec <= 5 && sec >= 1 && sec !== state.lastTickSecond) {
        state.lastTickSecond = sec;
        audio.playTick(sec === 1);
      }

      if (state.timeRemaining <= 0) {
        state.timeRemaining = 0;
        state.screen = 'ended';
        for (const cat of state.vacuums) {
          cat.vx = 0;
          cat.vy = 0;
        }
        ui.updateHUD(state);
        ui.showEndScreen(state);
        audio.playRoundEnd();
        const winnerId =
          state.vacuums[0].score > state.vacuums[1].score
            ? 'p1'
            : state.vacuums[1].score > state.vacuums[0].score
            ? 'p2'
            : null;
        if (winnerId) {
          audio.playPurr(winnerId);
        }

        if (state.mode === 'online' && online.role === 'host') {
          online.sendStateSync(buildSnapshot());
        }
      } else {
        stepWorld(state, dt, getBotInput, () => remoteInput);
        ui.updateHUD(state);

        if (state.mode === 'online' && online.role === 'host' && now - lastSyncSent >= 20) {
          lastSyncSent = now;
          online.sendStateSync(buildSnapshot());
        }
      }
    }
  }

  renderGame(ctx, state);
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
