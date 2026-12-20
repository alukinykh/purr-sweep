import { renderCatAvatar } from './renderer.js';
import { resetTouchInput, setTouchDash, setTouchInput } from './physics.js';

export function createUI(handlers) {
  const hud = document.getElementById('hud');
  const hudP1Score = document.getElementById('hud-p1-score');
  const hudP1Tag = document.getElementById('hud-p1-tag');
  const hudP2Score = document.getElementById('hud-p2-score');
  const hudP2Tag = document.getElementById('hud-p2-tag');
  const hudTimer = document.getElementById('hud-timer');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');

  const pauseScreen = document.getElementById('pause-screen');
  const pauseSubtitle = document.getElementById('pause-subtitle');
  const btnResume = document.getElementById('btn-resume');
  const btnRestart = document.getElementById('btn-restart');
  const btnExitMenu = document.getElementById('btn-exit-menu');

  const startScreen = document.getElementById('start-screen');
  const selectP1 = document.getElementById('select-p1');
  const selectP2 = document.getElementById('select-p2');
  const roomButtons = Array.from(document.querySelectorAll('.room-btn'));
  const diffButtons = Array.from(document.querySelectorAll('.diff-btn'));
  const btnMode1P = document.getElementById('btn-mode-1p');
  const btnCreateOnline = document.getElementById('btn-create-online');
  const inputRoomCode = document.getElementById('input-room-code');
  const btnJoinOnline = document.getElementById('btn-join-online');
  const onlineLobby = document.getElementById('online-lobby');
  const lobbyRoomCode = document.getElementById('lobby-room-code');
  const lobbyStatus = document.getElementById('lobby-status');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const btnCancelLobby = document.getElementById('btn-cancel-lobby');
  const onlineError = document.getElementById('online-error');

  const endScreen = document.getElementById('end-screen');
  const endWinner = document.getElementById('end-winner');
  const endSubtitle = document.getElementById('end-subtitle');
  const endP1Score = document.getElementById('end-p1-score');
  const endP2Score = document.getElementById('end-p2-score');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnChangeMode = document.getElementById('btn-change-mode');

  const endAvatarP1 = document.getElementById('end-avatar-p1');
  const endAvatarP2 = document.getElementById('end-avatar-p2');

  const touchControls = document.getElementById('touch-controls');
  const touchJoystick = document.getElementById('touch-joystick');
  const touchStickKnob = document.getElementById('touch-stick-knob');
  const btnTouchDash = document.getElementById('btn-touch-dash');

  let isTouchDevice =
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia?.('(pointer: coarse)').matches;
  let isCurrentlyPlaying = false;

  function syncTouchControlsVisibility() {
    if (!touchControls) return;
    touchControls.classList.toggle('hidden', !(isTouchDevice && isCurrentlyPlaying));
  }

  window.addEventListener(
    'touchstart',
    () => {
      if (!isTouchDevice) {
        isTouchDevice = true;
        syncTouchControlsVisibility();
      }
    },
    { passive: true, once: true }
  );

  // Multi-touch virtual joystick handler
  let joystickTouchId = null;
  function updateJoystickFromPoint(clientX, clientY) {
    const rect = touchJoystick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    touchStickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (dist < 6) {
      setTouchInput(0, 0);
    } else {
      setTouchInput(dx / maxRadius, dy / maxRadius);
    }
  }

  function clearJoystick() {
    joystickTouchId = null;
    touchStickKnob.style.transform = 'translate(0px, 0px)';
    setTouchInput(0, 0);
  }

  if (touchJoystick) {
    touchJoystick.addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault();
        if (joystickTouchId !== null) return;
        const t = e.changedTouches[0];
        joystickTouchId = t.identifier;
        updateJoystickFromPoint(t.clientX, t.clientY);
      },
      { passive: false }
    );

    touchJoystick.addEventListener(
      'touchmove',
      (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === joystickTouchId) {
            updateJoystickFromPoint(t.clientX, t.clientY);
            break;
          }
        }
      },
      { passive: false }
    );

    const endJoy = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joystickTouchId) {
          clearJoystick();
          break;
        }
      }
    };
    touchJoystick.addEventListener('touchend', endJoy);
    touchJoystick.addEventListener('touchcancel', endJoy);
  }

  if (btnTouchDash) {
    btnTouchDash.addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault();
        btnTouchDash.classList.add('pressed');
        setTouchDash(true);
      },
      { passive: false }
    );
    const endDash = () => {
      btnTouchDash.classList.remove('pressed');
      setTouchDash(false);
    };
    btnTouchDash.addEventListener('touchend', endDash);
    btnTouchDash.addEventListener('touchcancel', endDash);
  }

  const startAvatarP1 = document.getElementById('avatar-p1');
  const startAvatarP2 = document.getElementById('avatar-p2');

  let startAnimId = null;
  let endAnimId = null;

  function stopStartAnimation() {
    if (startAnimId !== null) {
      cancelAnimationFrame(startAnimId);
      startAnimId = null;
    }
  }

  function startStartAnimation() {
    if (startAnimId !== null) return;
    const animateStart = () => {
      const t = performance.now() / 1000;
      renderCatAvatar(startAvatarP1, 'p1', selectedCatId === 'p1', t, false, selectedCatId === 'p1');
      renderCatAvatar(startAvatarP2, 'p2', false, t, false, selectedCatId === 'p2');
      startAnimId = requestAnimationFrame(animateStart);
    };
    startAnimId = requestAnimationFrame(animateStart);
  }

  function stopEndAnimation() {
    if (endAnimId !== null) {
      cancelAnimationFrame(endAnimId);
      endAnimId = null;
    }
  }

  let selectedCatId = 'p1';
  let selectedRoomId = 'living';
  let selectedDifficulty = 'normal';
  let currentShareUrl = '';

  function setSelectedRoom(roomId) {
    selectedRoomId = ['living', 'kitchen', 'bedroom'].includes(roomId) ? roomId : 'living';
    roomButtons.forEach((b) => b.classList.toggle('active', b.dataset.room === selectedRoomId));
  }

  // Begin live start-screen cat preview loop so custom illustrations render as soon as loaded
  startStartAnimation();

  function setSelectedCat(catId) {
    selectedCatId = catId;
    selectP1.classList.toggle('selected', catId === 'p1');
    selectP2.classList.toggle('selected', catId === 'p2');
    selectP1.setAttribute('aria-pressed', String(catId === 'p1'));
    selectP2.setAttribute('aria-pressed', String(catId === 'p2'));
  }

  async function inspectRoomAndSyncCat(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (code.length < 4) return;
    try {
      const res = await fetch(`/api/room?code=${encodeURIComponent(code)}`);
      if (!res.ok) return;
      const info = await res.json();
      if (info.exists && !info.full && info.guestCat) {
        setSelectedCat(info.guestCat);
        if (info.arenaId) setSelectedRoom(info.arenaId);
        const guestName = info.guestCat === 'p1' ? 'Пухля' : 'Тесла';
        const roomLabel = info.arenaId === 'kitchen' ? 'Kitchen' : info.arenaId === 'bedroom' ? 'Bedroom' : 'Living Room';
        onlineError.textContent = `Room ${code} (${roomLabel}) ready — you will play as ${guestName}!`;
        onlineError.style.color = '#7be3d8';
        onlineError.classList.remove('hidden');
      }
    } catch {
      // Ignore transient room preview errors.
    }
  }

  roomButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setSelectedRoom(btn.dataset.room || 'living');
    });
  });

  diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDifficulty = btn.dataset.diff || 'normal';
      diffButtons.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  selectP1.addEventListener('click', () => setSelectedCat('p1'));
  selectP2.addEventListener('click', () => setSelectedCat('p2'));

  btnMode1P.addEventListener('click', () => handlers.onStartBot(selectedCatId, selectedDifficulty, selectedRoomId));
  btnCreateOnline.addEventListener('click', () => handlers.onCreateOnline(selectedCatId, selectedRoomId));
  btnJoinOnline.addEventListener('click', () => {
    handlers.onJoinOnline(inputRoomCode.value);
  });
  inputRoomCode.addEventListener('input', () => {
    if (inputRoomCode.value.trim().length === 4) {
      inspectRoomAndSyncCat(inputRoomCode.value);
    }
  });
  inputRoomCode.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handlers.onJoinOnline(inputRoomCode.value);
    }
  });
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }

  btnCopyLink.addEventListener('click', async () => {
    const code = lobbyRoomCode.textContent;
    const shareUrl =
      currentShareUrl ||
      `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(code)}`;
    try {
      const ok = await copyToClipboard(shareUrl);
      if (ok) {
        btnCopyLink.textContent = 'Copied!';
        setTimeout(() => {
          btnCopyLink.textContent = 'Copy Link';
        }, 1500);
        return;
      }
    } catch {
      // Fallback below
    }
    lobbyStatus.textContent = `Share link: ${shareUrl}`;
  });
  btnCancelLobby.addEventListener('click', () => handlers.onCancelOnline());

  btnPlayAgain.addEventListener('click', () => handlers.onPlayAgain());
  btnChangeMode.addEventListener('click', () => handlers.onChangeMode());
  btnPause.addEventListener('click', () => handlers.onPauseToggle());
  btnResume.addEventListener('click', () => handlers.onResume());
  btnRestart.addEventListener('click', () => handlers.onRestart());
  btnExitMenu.addEventListener('click', () => handlers.onChangeMode());
  btnMute.addEventListener('click', () => {
    const muted = handlers.onToggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  });

  // Pre-fill room code if opened via ?room=XXXX and auto-select the guest's assigned cat
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get('room');
  if (urlRoom) {
    inputRoomCode.value = urlRoom.toUpperCase();
    inspectRoomAndSyncCat(urlRoom);
  }

  let prevP1Score = 0;
  let prevP2Score = 0;

  function triggerScorePop(el) {
    el.classList.remove('score-pop');
    void el.offsetWidth;
    el.classList.add('score-pop');
    setTimeout(() => el.classList.remove('score-pop'), 150);
  }

  return {
    showStartScreen(errorMessage = '') {
      stopEndAnimation();
      startStartAnimation();
      isCurrentlyPlaying = false;
      clearJoystick();
      resetTouchInput();
      syncTouchControlsVisibility();
      startScreen.classList.remove('hidden');
      pauseScreen.classList.add('hidden');
      endScreen.classList.add('hidden');
      hud.classList.add('hidden');
      onlineLobby.classList.add('hidden');
      if (errorMessage) {
        onlineError.textContent = errorMessage;
        onlineError.classList.remove('hidden');
      } else {
        onlineError.classList.add('hidden');
      }
    },

    showPauseScreen(subtitle = 'Take a breather — treats are waiting!') {
      isCurrentlyPlaying = false;
      clearJoystick();
      resetTouchInput();
      syncTouchControlsVisibility();
      pauseSubtitle.textContent = subtitle;
      pauseScreen.classList.remove('hidden');
    },

    hidePauseScreen() {
      isCurrentlyPlaying = true;
      syncTouchControlsVisibility();
      pauseScreen.classList.add('hidden');
    },

    showOnlineLobby(code, hostCat = 'p1', lanHost = null, port = null) {
      onlineError.classList.add('hidden');
      lobbyRoomCode.textContent = code;
      if (lanHost && window.location.protocol === 'http:') {
        currentShareUrl = `http://${lanHost}:${port || window.location.port || 8080}/?room=${encodeURIComponent(code)}`;
      } else {
        currentShareUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(code)}`;
      }
      const guestName = hostCat === 'p1' ? 'Тесла' : 'Пухля';
      lobbyStatus.textContent = `Waiting for ${guestName} — ${currentShareUrl}`;
      onlineLobby.classList.remove('hidden');
    },

    showOnlineError(message) {
      onlineError.style.color = '#ff7b7b';
      onlineError.textContent = message;
      onlineError.classList.remove('hidden');
    },

    showPlaying(mode, onlineRole = null, hostCat = 'p1', botDifficulty = 'normal') {
      stopStartAnimation();
      stopEndAnimation();
      isCurrentlyPlaying = true;
      syncTouchControlsVisibility();
      startScreen.classList.add('hidden');
      pauseScreen.classList.add('hidden');
      endScreen.classList.add('hidden');
      onlineLobby.classList.add('hidden');
      onlineError.classList.add('hidden');
      hud.classList.remove('hidden');

      if (mode === 'online') {
        const guestCat = hostCat === 'p1' ? 'p2' : 'p1';
        const myCat = onlineRole === 'guest' ? guestCat : hostCat;
        hudP1Tag.textContent = myCat === 'p1' ? 'YOU' : 'ONLINE';
        hudP2Tag.textContent = myCat === 'p2' ? 'YOU' : 'ONLINE';
      } else {
        const botTag = `BOT · ${String(botDifficulty || 'normal').toUpperCase()}`;
        hudP1Tag.textContent = hostCat === 'p1' ? 'YOU' : botTag;
        hudP2Tag.textContent = hostCat === 'p2' ? 'YOU' : botTag;
      }
    },

    updateHUD(state) {
      const [p1, p2] = state.vacuums;
      if (p1.score > prevP1Score) {
        triggerScorePop(hudP1Score);
      }
      if (p2.score > prevP2Score) {
        triggerScorePop(hudP2Score);
      }
      prevP1Score = p1.score;
      prevP2Score = p2.score;

      hudP1Score.textContent = String(p1.score);
      hudP2Score.textContent = String(p2.score);

      const seconds = Math.max(0, Math.ceil(state.timeRemaining));
      hudTimer.textContent = String(seconds);
      hudTimer.classList.toggle('urgent', seconds <= 10 && seconds > 0);
    },

    showEndScreen(state) {
      stopEndAnimation();
      isCurrentlyPlaying = false;
      clearJoystick();
      resetTouchInput();
      syncTouchControlsVisibility();
      pauseScreen.classList.add('hidden');
      const [p1, p2] = state.vacuums;
      endP1Score.textContent = String(p1.score);
      endP2Score.textContent = String(p2.score);

      const p1Won = p1.score > p2.score;
      const p2Won = p2.score > p1.score;

      if (p1Won) {
        endWinner.textContent = `${p1.name} Wins!`;
        endSubtitle.textContent = 'Пухля stood up on two paws for double treats!';
      } else if (p2Won) {
        endWinner.textContent = `${p2.name} Wins!`;
        endSubtitle.textContent = 'Purrr~ Тесла zoomed to victory for double treats!';
      } else {
        endWinner.textContent = "It's a Tie!";
        endSubtitle.textContent = 'Both Munchkins share the treat jar!';
      }

      endScreen.classList.remove('hidden');

      const animateWinner = () => {
        const t = performance.now() / 1000;
        renderCatAvatar(endAvatarP1, 'p1', p1Won, t, p1Won);
        renderCatAvatar(endAvatarP2, 'p2', false, t, p2Won);
        endAnimId = requestAnimationFrame(animateWinner);
      };
      endAnimId = requestAnimationFrame(animateWinner);
    },
  };
}
