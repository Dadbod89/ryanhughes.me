# Lights Out — Emma's playtest v0.2.2

Open the generated **index.html** in a modern browser. Artwork, music and voices are embedded for offline play. The game contains jump scares; settings retain Gentle scares, motion and audio controls.

## Controls

| Action | Keyboard |
| --- | --- |
| Move | A/D or left/right |
| Jump / double jump | Space, W or up |
| Drop | S or down |
| Primary ability | Q or Shift |
| Punch | F |
| Special ability | R |
| Interact | E |
| Pause | Esc or P |
| Toggle sound | M |

Choose Dioda or Shelly from the main menu. Dioda's Zap stuns for 3.2 seconds and briefly boosts speed; Blackout confuses enemies for 3 seconds during the boss fight. Shelly throws two 15-damage fossils with a 4-second cooldown and can slow enemies for 4 seconds. Both can punch and double-jump. Boss Practice provides a separate encounter with the 200-HP Twisted Dial without changing campaign progress.

Repair all relays to open each exit (Night 5 also requires defeating the boss). Live Wire and Tune In retain their original puzzles and hint controls. Power Sequence replaces Light Bank: press switches 1–4 in order, without a timer or health penalty for mistakes. Relay controls retain undo, reset and keyboard navigation.

Campaign, archives and unlockables build on the original game. Browser storage is needed for persistent progress. The separate laboratory expedition supports up to three players using invite-only rooms. Choose Play with friends to host or join. Boulder and Super Dad round out the four heroes; Super Dad heals teammates. See MULTIPLAYER.md for the hosted relay setup, test plan and limitations. Shelly's artwork is provisional. The full campaign and production deployment still need regression testing.

## Rebuild

Run `node build.mjs` in this folder, or `npm run build:lights-out` from the repository root. Generated HTML remains ignored by Git. The latter command copies the game into the site's public directory.

Dioda's artwork is based on the supplied drawings. Original game art, sound, speech credits and font notices are retained. See the original Git history for prior releases and implementation.
