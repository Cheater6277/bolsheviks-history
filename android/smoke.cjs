const {chromium}=require('playwright-core'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const err=[],h='https://appassets.androidplatform.net/',book=path.resolve(process.argv[2])
 let p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:true})
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>{err.push(e.message);console.log('Error',e.message.slice(0,120))})
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(u.origin+'/'!==h)return r.abort()
  const file=path.join(book,decodeURIComponent(u.pathname)),name=path.relative(book,file)
  if(name.startsWith('..')||!fs.existsSync(file)){err.push('missing '+name);return r.abort()}
  try{await r.fulfill({path:file})}catch{}
 })
 const check=async(label)=>{
  await p.waitForTimeout(470)
  const info=await p.evaluate(()=>[document.title.slice(0,29),document.documentElement.scrollWidth-innerWidth,Array.from(document.images).filter(i=>!i.naturalWidth&&i.complete).slice(0,6).map(i=>i.getAttribute('src'))])
  console.log(label,info)
  a.ok(info[1]<=2,label+' overflow')
  a.deepEqual(info[2],[],label+' broken image')
 }
 await p.goto(h+'shelf.html');await check('bookshelf')
 await p.locator('#resume').tap()
 await p.waitForSelector('.reading')
 await check('one')
 await p.evaluate(()=>window.scrollBy(0,1324))
 await p.waitForTimeout(560)
 await p.goBack();await check('resume')
 a.match(await p.locator('#resume').innerText(),/继续阅读/)
 a.equal(await p.locator('.row').count(),8)
 await p.locator('.row').last().tap();await p.waitForSelector('.eightHero');await check('eight')
 await p.goto(h+'volume-8.html#chapter/58');await p.waitForSelector('.closingGuide')
 a.equal(await p.locator('[data-endpart]').count(),124)
 a.match(await p.locator('[data-endpart="124"]').innerText(),/先争的是开一次会/)
 await p.goto(h+'shelf.html');await p.locator('nav a').last().tap()
 await p.waitForSelector('dialog.gram[open]');await check('disc')
 await p.goto(h+'volume-4.html#chapter/34/map/stalingrad/3');await p.tap('#campaignDesk [data-bt=next]')
 a.equal(await p.locator('#campaignDesk').getAttribute('data-phase'),'4')
 await check('battle')
 await p.evaluate(()=>readerBack())
 await p.waitForSelector('#campaignDesk[open]',{state:'hidden'})
 for(const file of ['people.html','world.html','data/turn/45.html']){
  await p.goto(h+file);await p.waitForFunction(()=>!!window.companionReader && !!window.historyMusic)
  await check(file.split('/').at(-1).split('.')[0])
 }
 await p.goto(h+'data/field.html');await check('field')
 a.deepEqual(err,[])
 } finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
