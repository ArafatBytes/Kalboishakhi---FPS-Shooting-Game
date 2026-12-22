# KALBOISHAKHI (কালবৈশাখী)

An original storm-night tactical shooter for the browser, alone or in co-op with up to eight people on the same network.

## Play

- **Alone:** run `Play.bat`. You can also open `dist/kalboishakhi.html` directly; keep `assets.js`, `world.js` and `voice.js` beside it.
- **With friends:** one person runs `Play on LAN.bat`. Everyone else, on the same Wi-Fi or cable network, opens the address it shows (such as `http://192.168.0.5:8420`). Only the host needs the game files. The first person to join is the host and picks the mission. If Windows asks about the firewall, tick both boxes and allow access.

The `.bat` files need [Node.js](https://nodejs.org). They open Chrome or Edge in its own window on the laptop's fast graphics chip, which an ordinary browser window often does not use.

## What is in it

- **Five places:** a jute mill compound, the river launch M.V. Rupali-7 at a ghat, a crossroads in Old Dhaka with four houses and linked roofs, a bank in Motijheel, and the IUT campus at Board Bazar, Gazipur, at real scale: the academic building's arcaded south wing, the administrative building, the medical centre, the cafeteria and library, the auditorium, and Masjid-e-Zainab with its minaret, ringed by lakes and entered from the highway through a red-brick main gate, along a palm avenue and over the causeway between the lakes through the Five Fundamentals Gate, with palm-lined brick roads and the halls beyond the wall. All have two or three floors joined by stairs. The campus layout follows OpenStreetMap (building outlines, lakes and roads) and its look follows photos of the campus; interiors are invented.
- **Friendly fire on or off:** a menu switch. Off, your bullets and grenades pass your squad and fellow players by. In LAN games the host's setting counts.
- **Blood:** wounds spray droplets and mist, spatter the wall or floor behind, drip behind the wounded, and bodies leave pools that spread slowly.
- **Rain on or off:** a menu switch. With it off the night is dry: no rain, puddles, wet walls or drops on the lens. Lightning and thunder stay.
- **Nineteen operations**, each with its own place, story and entry point, or a quick mission with any place and any of eight goals: free hostages, arrest the boss alive, seize evidence before it burns, protect a witness, defuse one bomb or three, clear the area, or hold the radio.
- **Eight kinds of enemy:**
  - gunman
  - machete man, who runs at you
  - shield bearer: shoot his legs or his back, or use a flashbang
  - marksman, whose red beam gives him away
  - heavy gunner in armour
  - bomber
  - lookout, whose whistle wakes everyone nearby
  - gang boss
- **Difficulty:** Easy, Normal, Hard and Nightmare change how many there are, which kinds, and how well they fight. All the numbers are in `src/difficulty.js`.
- **Voices:** everyone speaks Dhaka street Bangla. *Strong slang* in the menu turns the worst swearing off. Subtitles can be Bangla, English or both. To use your own voice, run `Record voices.bat`, record lines, put the saved file in `assets/voice/own/` and build.

## Develop

- `npm install`, then `npm run build` rebuilds the page and the server from `src/` (about a second)
- `npm run assets` also repacks `assets/` into `dist/assets.js`; only needed when models or textures change
- To change what people say, edit `src/lines.js`, run `python tools/voices.py <work folder> new` (setup is described at the top of that file and of `tools/voice_school.py`), then build
- `npm test` checks the level, plays every mode in headless Chrome, then runs a LAN game with three browsers

Do not edit `dist/` by hand. If it conflicts in a merge, fix `src/` and rebuild.

| File | What it does |
| --- | --- |
| `src/main.js` | game rules, player, first-person weapon, HUD, menus |
| `src/ai.js`, `src/difficulty.js` | officers, hostiles and workers; the four difficulty levels |
| `src/lines.js` | everything anyone says, in Bangla with English subtitles, and who has which voice |
| `src/post.js` | the finished picture: reflections on wet floors, light in rain and dust, eyes adapting, film look |
| `src/clutter.js` | posters, weeds and litter |
| `src/crowd.js` | how people keep out of each other's bodies |
| `src/actions.js`, `src/effects.js` | first-person action animations; lamp shadows and dust |
| `src/rig.js` | character animation (motion capture, IK, ragdoll), faces, skin/cloth/metal shader, weapon models |
| `src/net.js`, `src/lan-server.js` | co-op. The host's browser simulates everything; clients send actions and draw snapshots |
| `src/maps/`, `src/mapkit.js`, `src/furnish.js` | the places. A map lists rooms, doors and stairs; `plan()` makes walls, windows and lamps, and `furnishRooms()` fills the rooms by type |
| `src/missions.js`, `src/objectives.js` | the operations and mission types, and their rules |
| `src/enemies.js` | the kinds of enemy: health, weapon, clothes and gear |
| `src/level.js`, `src/world.js`, `src/tex.js`, `src/sheet.js` | collision, paths, light; building meshes; textures; planning map |
| `src/assets.js`, `src/audio.js`, `src/guns.js` | asset loader, sound, music and voice playback, weapon statistics |
| `tools/` | Blender and Python scripts that made `assets/` |

New shared effects or player actions go through `ev()`/`fx` (host to everyone) and `act()`/`do()` (player to host) in `main.js`; otherwise friends will not see them.

To add a map, copy `src/maps/bank.js`, change the lists, add it to `src/maps/index.js`, then run `node test/core.mjs <id>`: it checks that every room, door and staircase can be reached.

Positions are `{ x, y, z }` with `y` at the feet. A storey is `SH` (3.6 m) tall, and rooms, walls, doors and lamps carry their floor number. When something moves, call `level.collide()` and then set `y` from `level.floorAt()`.

Third-party assets are listed in [CREDITS.md](CREDITS.md).
