import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const game = process.argv[2];
if (!['coin-pusher-astra', 'milo', 'milo-3d', 'lights-out'].includes(game)) throw new Error(`Unknown game: ${game}`);
const gameDirectory = fileURLToPath(new URL(`../games/${game}/`, import.meta.url));
const installEnvironment = { ...process.env };
// npm run exports .npmrc policy as an environment override, which newer npm
// rejects for nested installs. Let npm read the original policy files instead.
for (const key of Object.keys(installEnvironment)) {
  if (key.toLowerCase() === 'npm_config_allow_scripts') delete installEnvironment[key];
}

const options = { cwd: gameDirectory, stdio: 'inherit' };
// Lights Out bundles its art, fonts and audio with Node alone.
if (game !== 'lights-out') {
  execFileSync('npm', ['ci', '--include=dev', '--no-audit', '--no-fund'], { ...options, env: installEnvironment });
}
if (game === 'coin-pusher-astra') {
  const base = `${process.env.PREVIEW ? '/ryanhughes' : ''}/coin-pusher-astra/`;
  execFileSync('npm', ['run', 'build', '--', `--base=${base}`, '--outDir=../../public/coin-pusher-astra', '--emptyOutDir'], options);
} else {
  if (game === 'lights-out') execFileSync(process.execPath, ['build.mjs'], options);
  else execFileSync('npm', ['run', 'build'], options);
  const output = new URL(`../public/games/${game}/`, import.meta.url);
  mkdirSync(output, { recursive: true });
  copyFileSync(new URL(`../games/${game}/index.html`, import.meta.url), new URL('index.html', output));
}
