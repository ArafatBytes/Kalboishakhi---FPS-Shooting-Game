# KALBOISHAKHI (কালবৈশাখী)

An original storm-night tactical shooter for the browser, alone or in co-op with up to eight people on the same network.

## Play

- **Alone:** run `Play.bat`. You can also open `dist/kalboishakhi.html` directly; keep `assets.js` beside it.
- **With friends:** one person runs `Play on LAN.bat`. Everyone else, on the same Wi-Fi or cable network, opens the address it shows (such as `http://192.168.0.5:8420`). Only the host needs the game files. The first person to join is the host and picks the mission. If Windows asks about the firewall, tick both boxes and allow access.

The `.bat` files need [Node.js](https://nodejs.org). They open Chrome or Edge in its own window on the laptop's fast graphics chip, which an ordinary browser window often does not use.

## Develop

- `npm install`, then `npm run build` rebuilds the page and the server from `src/` (about a second)
- `npm run assets` also repacks `assets/` into `dist/assets.js`; only needed when models or textures change
- `npm test` checks the level, plays every mode in headless Chrome, then runs a LAN game with three browsers

Do not edit `dist/` by hand. If it conflicts in a merge, fix `src/` and rebuild.

| File | What it does |
| --- | --- |
| `src/main.js` | game rules, player, first-person weapon, HUD, menus |
| `src/ai.js` | officers, hostiles and workers |
| `src/rig.js` | character animation (motion capture, IK, ragdoll), skin/cloth/metal shader, weapon models |
| `src/net.js`, `src/lan-server.js` | co-op. The host's browser simulates everything; clients send actions and draw snapshots |
| `src/level.js`, `src/world.js`, `src/tex.js`, `src/sheet.js` | map, collision, light; building meshes; textures; planning map |
| `src/assets.js`, `src/audio.js`, `src/guns.js` | asset loader, generated sound, weapon statistics |
| `tools/` | Blender and Python scripts that made `assets/` |

New shared effects or player actions go through `ev()`/`fx` (host to everyone) and `act()`/`do()` (player to host) in `main.js`; otherwise friends will not see them.

Third-party assets are listed in [CREDITS.md](CREDITS.md).
