import { build } from 'esbuild'
import fs from 'node:fs'
const result = await build({
  entryPoints: ['main.js'],
  bundle: true,
  format: 'iife',
  write: false,
  minify: true,
  target: 'es2020',
})
const html = fs
  .readFileSync('game.html', 'utf8')
  .replace('/* GAME */', () => result.outputFiles[0].text.replaceAll('</script', '<\\/script'))
fs.writeFileSync('index.html', html)
console.log('Built standalone index.html (' + Math.round(html.length / 1024) + ' KB)')
