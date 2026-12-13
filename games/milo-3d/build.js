import {build} from 'esbuild'
import fs from 'node:fs'
const result = await build({entryPoints:['main.js'],bundle:true,format:'iife',write:false,minify:true,target:'es2020',legalComments:'inline'})
const font = (family, weight) => 'data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+weight+'-normal.woff2').toString('base64')
const style = fs.readFileSync('game.css','utf8').replace(/font\(([^,]+),(\d+)\)/g,(_,face,weight)=>'url('+font(face,weight)+')')
const html = fs.readFileSync('game.html','utf8').replace('/* CSS */',()=>style).replace('/* GAME */',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
const licenses = ['three','@fontsource/lilita-one','@fontsource/nunito'].map(dep=>fs.readFileSync('node_modules/'+dep+'/LICENSE','utf8')).join('\n')
fs.writeFileSync('index.html',html+'\n<!--\n'+licenses.replaceAll('--','—')+'\n-->')
console.log('Built offline index.html ('+Math.round(html.length/1024)+' KB)')
