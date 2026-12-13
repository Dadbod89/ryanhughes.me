# Milo on Guard 3D

Open `index.html` in a browser with WebGL 2. The whole game is inside the file, including the 3D models, fonts, music and sound effects. It runs offline. No server or installation is needed.

Emma designed the game. Milo protects three holiday gifts from raccoons. Keep at least one gift in the house until dawn. A bandit can still lose its prize on the way back to the door, even after the clock runs out.

| Action | Keys | Mouse or touch |
|---|---|---|
| Move | WASD or arrows | Tap the floor, drag, or use the touch stick |
| Catch a bandit | Run into it | Tap the raccoon or its alert to give chase |
| Pounce | Space or Shift | Bolt button |
| Lay a trap | E | Yarn button, then run to unroll the string |
| Switch camera | C | Camera button |
| Pause or resume | Escape or P | Pause or Resume |
| Sound | M | Speaker on the title or pause screen |
| Choose a perk | 1, 2 or 3 | Tap a perk |

Use a pounce to clear a low obstacle when there is room to land. Teal hats are fast. Purple hats need two bumps, a pounce or a yarn trap. Nights continue after the fifth. A perfect defense earns two extra goldfish. Open the hanger on the title screen to preview and wear scarves. Try petting Milo there, too.

The browser saves unlocked scarves, goldfish, records and settings locally under `milo-on-guard-3d-v1`. The original game uses its own save. Private browsing, browser storage restrictions and moving the file can affect saved progress.

## Development

Use Node.js and npm in this folder.

- `npm ci` installs the build and test dependencies.
- `npm run build` bundles the source into the standalone `index.html`.
- `npm test` checks simulation, movement and pounce behavior.
- `npm run playtest` launches Chromium and plays through a night in the built file. Set `CHROMIUM_PATH` if Chromium lives outside `/usr/bin/chromium`. Additional Chromium flags can follow `npm run playtest --`.

The game reuses the rules, pathfinding, music and sound of Milo on Guard. Three.js renders the new models and scenes. The logo and control icons are hand-drawn SVG. The offline build includes the Three.js and font licenses.
