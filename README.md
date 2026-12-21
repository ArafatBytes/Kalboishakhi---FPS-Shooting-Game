# KALBOISHAKHI (কালবৈশাখী)

An original storm-night tactical shooter for the browser, alone or in co-op with up to eight people on the same network.

## Play

- **Alone:** run `Play.bat`. You can also open `dist/kalboishakhi.html` directly; keep `assets.js`, `world.js` and `voice.js` beside it.
- **With friends:** one person runs `Play on LAN.bat`. Everyone else, on the same Wi-Fi or cable network, opens the address it shows (such as `http://192.168.0.5:8420`). Only the host needs the game files. The first person to join is the host and picks the mission. If Windows asks about the firewall, tick both boxes and allow access.

The `.bat` files need [Node.js](https://nodejs.org). They open Chrome or Edge in its own window on the laptop's fast graphics chip, which an ordinary browser window often does not use.

## The mission

- **Places:** a jute mill with an upper floor and a gallery over the loom hall, a godown, three-storey workers' quarters, and an admin block with a rooftop. Four staircases join the floors. The planning map has a tab for each floor.
- **Difficulty:** Easy, Normal, Hard and Nightmare. It changes how many enemies there are and how they fight: aim, reaction, hearing, armour, calling for help, flanking, firing through doors, throwing cocktails, waiting on the stairs, and how readily they surrender. All the numbers are in `src/difficulty.js`.
- **Voices:** everyone speaks Bangla, each with their own voice. Subtitles can be Bangla, English or both.

## Develop

- `npm install`, then `npm run build` rebuilds the page and the server from `src/` (about a second)
- `npm run assets` also repacks `assets/` into `dist/assets.js`; only needed when models or textures change
- To change what people say, edit `src/lines.js`, run `python tools/voices.py <voice model>` (setup is described at the top of that file), then build
- `npm test` checks the level, plays every mode in headless Chrome, then runs a LAN game with three browsers

Do not edit `dist/` by hand. If it conflicts in a merge, fix `src/` and rebuild.

| File | What it does |
| --- | --- |
| `src/main.js` | game rules, player, first-person weapon, HUD, menus |
| `src/ai.js`, `src/difficulty.js` | officers, hostiles and workers; the four difficulty levels |
| `src/lines.js` | everything anyone says, in Bangla with English subtitles, and who has which voice |
| `src/actions.js`, `src/effects.js` | first-person action animations; lamp shadows and dust |
| `src/rig.js` | character animation (motion capture, IK, ragdoll), skin/cloth/metal shader, weapon models |
| `src/net.js`, `src/lan-server.js` | co-op. The host's browser simulates everything; clients send actions and draw snapshots |
| `src/level.js`, `src/world.js`, `src/tex.js`, `src/sheet.js` | map, collision, light; building meshes; textures; planning map |
| `src/assets.js`, `src/audio.js`, `src/guns.js` | asset loader, sound, music and voice playback, weapon statistics |
| `tools/` | Blender and Python scripts that made `assets/` |

New shared effects or player actions go through `ev()`/`fx` (host to everyone) and `act()`/`do()` (player to host) in `main.js`; otherwise friends will not see them.

Positions are `{ x, y, z }` with `y` at the feet. A storey is `SH` (3.6 m) tall, and rooms, walls, doors and lamps carry their floor number. When something moves, call `level.collide()` and then set `y` from `level.floorAt()`.

Third-party assets are listed in [CREDITS.md](CREDITS.md).
