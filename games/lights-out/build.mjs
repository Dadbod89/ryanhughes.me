import { readFileSync as read, writeFileSync, readdirSync } from 'node:fs'
const src = file=>read(file,'utf8')
const inline = (file,type)=>'data:'+type+';base64,'+read(file).toString('base64')
const fontNames=['Boogaloo','PermanentMarker','PatrickHand']
const fonts = fontNames.map(name=>{
  const type=name==='Boogaloo'?'ttf':'woff2'
  return '@font-face{font-family:'+name+';src:url('+inline('fonts/'+name+'.'+type,'font/'+type)+')}'
}).join('\n')
const voices=Object.fromEntries(readdirSync('voices').sort().filter(v=>v.endsWith('.mp3')).map(v=>[v.slice(0,-4),inline('voices/'+v,'audio/mpeg')]))
const code = ['sound','dioda','twisted','cast','rooms','title','story','game','stage','relay','play','emma','expedition','online'].map(n=>src(n+'.js')).join('\n;\n')
const licenses=fontNames.map(name=>src('fonts/'+name+'.txt')).join('\n')+src('voices/credits.txt')
const description='Choose a hero, explore a haunted power station, and team up with up to two friends in Dessa’s laboratory. Contains jump scares.'
const url='https://ryanhughes.me/games/lights-out/'
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"><meta name="theme-color" content="#100e19">
<title>Lights Out · Emma Playtest v0.2.3</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" sizes="256x256" href="../../images/games/lights-out-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Lights Out · Dioda">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://ryanhughes.me/images/games/lights-out.jpg">
<meta property="og:image:alt" content="Twisted Dioda reaches out with rainbow claws beside the Lights Out title.">
<meta name="twitter:card" content="summary_large_image">
<style>${fonts}\n${src('styles.css')}\n${src('stage.css')}\n${src('relay.css')}
${src('emma.css')}
${src('online.css')}</style></head>
<body><main id="game" aria-label="Lights Out">
<div id="back"></div><div id="screen"></div><div id="layer"></div><div id="tools"></div>
<div id="message" role="status"></div><div id="grain"></div>
</main>
<script>
const recordings=${JSON.stringify(voices)};
${code}
</script>
<!-- Included font and audio notices
${licenses.replaceAll('--','—')}
--></body></html>`
writeFileSync('index.html',page)
