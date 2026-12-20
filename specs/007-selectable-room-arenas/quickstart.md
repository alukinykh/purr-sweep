# Quickstart Validation: Selectable Room Arenas

**Feature**: `007-selectable-room-arenas` | **Date**: 2026-12-20

## Scenario 1: Room Selection, Play Again & Online Sync

1. Run `node server.js` and open `http://localhost:8080`.
2. Select **Kitchen** on the Start Screen and start **1P vs Bot**.
3. Finish or restart the round and click **Play Again** -> verify it stays in **Kitchen**; click **Change Mode** -> switch to **Bedroom**.
4. Test **Create Online** / **Join Online** in two tabs with **Bedroom** selected -> verify both host and guest load **Bedroom**.

## Scenario 2: Kitchen Slippery Tiles & Milk Messes

1. Play in **Kitchen** and make sharp turns / collide with the other vacuum or hit a water bowl at speed.
2. **Expected**: Vacuums drift/slide noticeably further on kitchen tiles; water bowls spill puddles; milk messes/puddles appear on walkable tiles.

## Scenario 3: Bedroom Socks, Charging Cables & AI Navigation

1. Play in **Bedroom** and drive over a floor charging cable.
2. **Expected**: Vacuum slows down for 1 second with `"TANGLED!"` visual/audio feedback, cable enters cooldown, scattered socks award +1 pt, and AI bot navigates cleanly around the bed/dresser and avoids active cables when possible.
