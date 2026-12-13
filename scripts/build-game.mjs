import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const game = process.argv[2];
if (!['coin-pusher-astra', 'milo', 'milo-3d'].includes(game)) throw new Error(`Unknown game: ${game}`);
const gameDirectory = fileURLToPath(new URL(`../games/${game}/`, import.meta.url));
const installEnvironment = { ...process.env };
// npm run exports .npmrc policy as an environment override, which newer npm
// rejects for nested installs. Let npm read the original policy files instead.
for (const key of Object.keys(installEnvironment)) {
  if (key.toLowerCase() === 'npm_config_allow_scripts') delete installEnvironment[key];
}

// Keep the game's dependencies and lockfile separate from the Astro site.
execFileSync('npm', ['ci', '--include=dev', '--no-audit', '--no-fund'], { cwd: gameDirectory, stdio: 'inherit', env: installEnvironment });
const options = { cwd: gameDirectory, stdio: 'inherit' };
if (game === 'milo' || game === 'milo-3d') {
  execFileSync('npm', ['run', 'build'], options);
  const output = new URL(`../public/games/${game}/`, import.meta.url);
  mkdirSync(output, { recursive: true });
  copyFileSync(new URL(`../games/${game}/index.html`, import.meta.url), new URL('index.html', output));
} else {
  const base = `${process.env.PREVIEW ? '/ryanhughes' : ''}/coin-pusher-astra/`;
  execFileSync('npm', ['run', 'build', '--', `--base=${base}`, '--outDir=../../public/coin-pusher-astra', '--emptyOutDir'], options);
}
