// Run after npm run build. Set CHROMIUM_PATH to use a different Chromium binary.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const browser=await chromium.launch({
 executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
 args:['--enable-unsafe-swiftshader',...process.argv.slice(2)]
})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('pageerror',error=>errors.push(error))
const button=id=>page.locator('[data-action="'+id+'"]').first()
const press=id=>button(id).click()
const mode=()=>page.locator('body').getAttribute('data-mode')
const key=k=>page.keyboard.press(k)
try {
 await page.goto(new URL('../index.html',import.meta.url).href)
 await press('pet')
 await press('sound')
 await press('how')
 assert.equal(await mode(),'how')
 await press('play')
 await key('e')
 await key('Space')
 await page.waitForSelector('.yarn.waiting')
 await key('c')
 await page.waitForTimeout(600)
 await key('Escape')
 assert.equal(await mode(),'pause')
 await press('resume')
 await key('c')
 // As each new thief appears, follow its alert and let Milo give chase.
 const until=Date.now()+240000
 let caught=0
 while(await mode()==='playing' && Date.now()<until){
   const flag=page.locator('.flag').first()
   if(await flag.count()&&await flag.textContent()==='!'){
     const pos=await flag.boundingBox()
     if(pos){await page.mouse.click(pos.x+pos.width/2,pos.y+pos.height/2);caught++}
   }
   await page.waitForTimeout(120)
 }
 assert.equal(await mode(),'win')
 assert.ok(caught>1)
 console.log('Cleared night 1 with '+caught+' pursuits')
 await press('perk0')
 assert.equal(await page.locator('.night').innerText(),'Night 2')
 await key('p')
 await press('home')
 await press('end')
 assert.equal(await mode(),'result')
 await press('menu')
 await press('closet')
 await press('scarf4')
 assert.equal(await page.locator('h2').innerText(),'Moon')
 await key('Escape')
 await page.reload()
 await button('play').waitFor()
 assert.equal(await button('sound').getAttribute('aria-label'),'Unmute (M)')
 await press('closet')
 assert.ok((await page.locator('.records').innerText()).includes('Best'))
 assert.deepEqual(errors,[])
 console.log('Perks, pause, results, wardrobe and audio preference passed')
}finally{await browser.close()}
