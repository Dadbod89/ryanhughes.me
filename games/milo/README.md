# Milo on Guard!

Game design by Emma. Milo is home alone for the holidays, and the raccoons have figured out where the presents are.

Run `npm ci` and `npm run build` from this directory, then open **index.html** in a modern browser. The file contains the whole game, including the pixel art, music and sound effects. It works offline. Copy that one file to share the game. No photo or external media is needed.

## How to play

Keep at least one present until dawn. Bump a raccoon to chase it away. A stolen present can still be rescued before the thief reaches its exit. At dawn, catch any remaining carriers in overtime.

| Action | Keyboard | Touch or mouse |
| --- | --- | --- |
| Move | WASD or arrow keys | Tap or drag on the floor |
| Chase | Steer into a raccoon | Tap the raccoon or its loot |
| Dash | Space or Shift | Bolt button |
| Lay yarn | E | Paw button |
| Pause | Escape or P | Pause button |
| Sound | M | Speaker button |
| Pick a perk | 1, 2 or 3 | Tap a perk |

Drop yarn, then run to stretch the thread across a doorway. The ball and the thread both catch thieves. Milo naps after six seconds of standing still. Move or tap to wake him.

Teal hats are quick. Purple hats take two bumps, one dash, or one yarn trap. Every third night brings pairs of thieves. Catch several in a row to build a combo. Grab goldfish and save all three presents for bonus fish. The shirt button opens Milo's wardrobe and records. Try petting him on the title screen.

Gifts, waves and perk choices change between runs. Perks last for one run. The best score, furthest night, goldfish total, chosen scarf and mute setting are saved in browser storage when available. Moving the file or changing browsers may start a separate save.

## Development

The game uses Canvas 2D and Web Audio. Edit the JavaScript sources and game.html. The generated index.html is ready to play.

- `npm ci` installs development tools.
- `npm run build` bundles the standalone file with esbuild.
- `npm test` runs movement and gameplay simulations with Node.
- `npm run playtest` exercises the built file offline in Chromium with keyboard and touch events. Set `CHROMIUM_PATH` to a Chrome or Chromium executable if needed.

The browser test uses seeded waves, a controlled frame clock, and sampled sprite colors. Update its color checks if you change the sprite palette.
