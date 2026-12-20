export class OnlineClient {
  constructor(handlers) {
    this.handlers = handlers;
    this.ws = null;
    this.role = null;
    this.roomCode = null;
    this.pingInterval = null;
  }

  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }
    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      return new Promise((resolve, reject) => {
        this.ws.addEventListener('open', () => resolve(), { once: true });
        this.ws.addEventListener('error', () => reject(new Error('Could not connect to game server.')), { once: true });
      });
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${protocol}//${window.location.host}/ws`;

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.addEventListener(
        'open',
        () => {
          clearInterval(this.pingInterval);
          this.pingInterval = setInterval(() => {
            this.send({ type: 'ping' });
          }, 15000);
          resolve();
        },
        { once: true }
      );
      ws.addEventListener(
        'error',
        () => reject(new Error('Could not connect to game server. Start server with: node server.js')),
        { once: true }
      );

      ws.addEventListener('message', (event) => {
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }
        this.handleMessage(msg);
      });

      ws.addEventListener('close', () => {
        clearInterval(this.pingInterval);
        this.pingInterval = null;
        const hadRoom = Boolean(this.roomCode);
        this.ws = null;
        this.role = null;
        this.roomCode = null;
        this.handlers.onDisconnected?.(hadRoom);
      });
    });
  }

  handleMessage(msg) {
    switch (msg.type) {
      case 'room_created':
        this.role = 'host';
        this.roomCode = msg.code;
        this.handlers.onRoomCreated?.(msg.code, msg.hostCat, msg.lanHost, msg.port, msg.arenaId);
        break;
      case 'room_ready':
        this.role = msg.role;
        this.roomCode = msg.code;
        this.handlers.onRoomReady?.(msg.role, msg.code, msg.hostCat, msg.arenaId);
        break;
      case 'join_error':
        this.handlers.onJoinError?.(msg.message);
        break;
      case 'peer_left':
        this.role = null;
        this.roomCode = null;
        this.handlers.onPeerLeft?.();
        break;
      case 'input':
        this.handlers.onRemoteInput?.(msg.ix, msg.iy, Boolean(msg.dash));
        break;
      case 'state_sync':
        this.handlers.onStateSync?.(msg.snapshot);
        break;
      case 'play_again':
        this.handlers.onRemotePlayAgain?.();
        break;
      case 'pause':
        this.handlers.onRemotePause?.();
        break;
      case 'resume':
        this.handlers.onRemoteResume?.();
        break;
      case 'restart':
        this.handlers.onRemoteRestart?.();
        break;
      default:
        break;
    }
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  async createRoom(hostCat = 'p1', arenaId = 'living') {
    await this.connect();
    this.send({ type: 'create_room', hostCat, arenaId });
  }

  async joinRoom(code) {
    await this.connect();
    this.send({ type: 'join_room', code });
  }

  leaveRoom() {
    this.send({ type: 'leave_room' });
    this.role = null;
    this.roomCode = null;
  }

  sendInput(ix, iy, dash = false) {
    this.send({ type: 'input', ix, iy, dash });
  }

  sendStateSync(snapshot) {
    this.send({ type: 'state_sync', snapshot });
  }

  sendPlayAgain() {
    this.send({ type: 'play_again' });
  }

  sendPause() {
    this.send({ type: 'pause' });
  }

  sendResume() {
    this.send({ type: 'resume' });
  }

  sendRestart() {
    this.send({ type: 'restart' });
  }
}
