const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const PORT = Number(process.env.PORT) || 8080;
const ROOT_DIR = __dirname;
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const addr of list || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        return addr.address;
      }
    }
  }
  return null;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
};

const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 4; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (rooms.has(code));
  return code;
}

function sendFrame(socket, opcode, payloadBuffer) {
  if (!socket || socket.destroyed) return;
  const len = payloadBuffer.length;
  let header;

  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }

  socket.write(Buffer.concat([header, payloadBuffer]));
}

function sendJSON(client, data) {
  if (!client || !client.socket || client.socket.destroyed) return;
  sendFrame(client.socket, 0x1, Buffer.from(JSON.stringify(data), 'utf8'));
}

function leaveCurrentRoom(client, notifyPeer = true) {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  if (!room) {
    client.roomCode = null;
    client.role = null;
    return;
  }

  const peer = client.role === 'host' ? room.guest : room.host;
  if (notifyPeer && peer) {
    sendJSON(peer, { type: 'peer_left' });
    peer.roomCode = null;
    peer.role = null;
  }

  rooms.delete(client.roomCode);
  client.roomCode = null;
  client.role = null;
}

function handleMessage(client, rawText) {
  let msg;
  try {
    msg = JSON.parse(rawText);
  } catch {
    return;
  }

  if (msg.type === 'create_room') {
    leaveCurrentRoom(client, true);
    const code = generateRoomCode();
    const hostCat = msg.hostCat === 'p2' ? 'p2' : 'p1';
    const arenaId = ['living', 'kitchen', 'bedroom'].includes(msg.arenaId) ? msg.arenaId : 'living';
    rooms.set(code, { host: client, guest: null, hostCat, arenaId });
    client.roomCode = code;
    client.role = 'host';
    console.log(`[room] created ${code} (hostCat=${hostCat}, arena=${arenaId})`);
    sendJSON(client, {
      type: 'room_created',
      code,
      hostCat,
      arenaId,
      lanHost: getLanIp(),
      port: PORT,
    });
    return;
  }

  if (msg.type === 'join_room') {
    const code = String(msg.code || '')
      .trim()
      .toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      sendJSON(client, { type: 'join_error', message: `Room "${code}" not found.` });
      return;
    }
    if (room.host === client) {
      sendJSON(client, {
        type: 'join_error',
        message: `You are already hosting "${code}". Open a second browser tab or device to join!`,
      });
      return;
    }
    if (room.guest) {
      sendJSON(client, { type: 'join_error', message: `Room "${code}" is already full.` });
      return;
    }

    leaveCurrentRoom(client, true);
    room.guest = client;
    client.roomCode = code;
    client.role = 'guest';
    console.log(`[room] joined ${code}`);

    sendJSON(room.host, {
      type: 'room_ready',
      role: 'host',
      code,
      hostCat: room.hostCat,
      arenaId: room.arenaId || 'living',
    });
    sendJSON(room.guest, {
      type: 'room_ready',
      role: 'guest',
      code,
      hostCat: room.hostCat,
      arenaId: room.arenaId || 'living',
    });
    return;
  }

  if (msg.type === 'ping') {
    sendJSON(client, { type: 'pong' });
    return;
  }

  if (msg.type === 'leave_room') {
    leaveCurrentRoom(client, true);
    return;
  }

  // Relay gameplay messages between host and guest in the same room
  const room = client.roomCode ? rooms.get(client.roomCode) : null;
  if (!room) return;
  const peer = client.role === 'host' ? room.guest : room.host;
  if (peer) {
    sendJSON(peer, msg);
  }
}

function attachWebSocket(socket) {
  socket.setNoDelay(true);
  const client = {
    socket,
    roomCode: null,
    role: null,
  };
  let buffer = Buffer.alloc(0);

  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    while (buffer.length >= 2) {
      const firstByte = buffer[0];
      const secondByte = buffer[1];
      const opcode = firstByte & 0x0f;
      const isMasked = (secondByte & 0x80) !== 0;
      let payloadLen = secondByte & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        payloadLen = Number(buffer.readBigUInt64BE(2));
        offset = 10;
      }

      const maskLen = isMasked ? 4 : 0;
      if (buffer.length < offset + maskLen + payloadLen) return;

      let payload = buffer.subarray(offset + maskLen, offset + maskLen + payloadLen);
      if (isMasked) {
        const mask = buffer.subarray(offset, offset + 4);
        const unmasked = Buffer.alloc(payloadLen);
        for (let i = 0; i < payloadLen; i += 1) {
          unmasked[i] = payload[i] ^ mask[i % 4];
        }
        payload = unmasked;
      }

      buffer = buffer.subarray(offset + maskLen + payloadLen);

      if (opcode === 0x8) {
        sendFrame(socket, 0x8, Buffer.alloc(0));
        socket.end();
        return;
      }
      if (opcode === 0x9) {
        sendFrame(socket, 0xa, payload);
        continue;
      }
      if (opcode === 0x1) {
        handleMessage(client, payload.toString('utf8'));
      }
    }
  });

  const keepalive = setInterval(() => {
    if (socket.destroyed) {
      clearInterval(keepalive);
      return;
    }
    sendFrame(socket, 0x9, Buffer.alloc(0));
  }, 20000);

  socket.on('close', () => {
    clearInterval(keepalive);
    if (client.roomCode) {
      console.log(`[room] closed ${client.roomCode} (${client.role} disconnected)`);
    }
    leaveCurrentRoom(client, true);
  });

  socket.on('error', () => {
    clearInterval(keepalive);
    leaveCurrentRoom(client, true);
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const urlPath = parsedUrl.pathname;

  if (urlPath === '/api/room') {
    const code = (parsedUrl.searchParams.get('code') || '').trim().toUpperCase();
    const room = rooms.get(code);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    if (!room) {
      res.end(JSON.stringify({ exists: false }));
      return;
    }
    const guestCat = room.hostCat === 'p1' ? 'p2' : 'p1';
    res.end(
      JSON.stringify({
        exists: true,
        full: Boolean(room.guest),
        hostCat: room.hostCat,
        guestCat,
        arenaId: room.arenaId || 'living',
      })
    );
    return;
  }

  const safePath = urlPath === '/' ? '/index.html' : urlPath;
  const filePath = path.normalize(path.join(ROOT_DIR, safePath));

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500);
      res.end(err.code === 'ENOENT' ? 'Not Found' : 'Server Error');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.on('upgrade', (req, socket) => {
  const urlPath = (req.url || '').split('?')[0];
  if (urlPath !== '/ws') {
    socket.destroy();
    return;
  }

  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }

  const acceptKey = crypto
    .createHash('sha1')
    .update(key + WS_GUID)
    .digest('base64');

  socket.write(
    [
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${acceptKey}`,
      '\r\n',
    ].join('\r\n')
  );

  attachWebSocket(socket);
});

server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLanIp();
  console.log(`Purr & Sweep server listening on http://localhost:${PORT}`);
  if (lanIp) {
    console.log(`LAN URL for other devices on same Wi-Fi: http://${lanIp}:${PORT}`);
  }
});
