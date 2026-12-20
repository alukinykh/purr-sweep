# Interface Contract: Room Config, Network Protocol & Snapshot Sync

**Feature**: `007-selectable-room-arenas` | **Date**: 2026-12-20

## 1. WebSocket & HTTP Room API (`server.js`, `src/network.js`)

- `create_room`: `{ type: 'create_room', hostCat, arenaId }` (`arenaId` validated to `'living' | 'kitchen' | 'bedroom'`, default `'living'`)
- `room_created`: `{ type: 'room_created', code, hostCat, arenaId, lanHost, port }`
- `room_ready`: `{ type: 'room_ready', role, code, hostCat, arenaId }`
- `GET /api/room?code=XXXX`: includes `arenaId` alongside `hostCat` and `guestCat`

## 2. `state_sync` Snapshot Extensions (`src/main.js`)

- `roomId`: `'living' | 'kitchen' | 'bedroom'`
- `vacuums[i].tangleTimer`: number (rounded to `0.01`)
- `cables[]`: `{ cooldown }` synced for Bedroom charging cables
- `events[]`: adds `'tangle'` event kind for guest particles/SFX
