const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
const root=base+'data/turn/'
const assertWidth=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'发生溢出 '+p.url())
async function run(b,w){
 const p=await b.newPage({viewport:{width:w,height:820},hasTouch:true,isMobile:w<720,reducedMotion:w===375?'no-preference':'reduce'})
 p.setDefaultTimeout(process.argv[2]?35000:6500)
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 try {
  const nav=async url=>p.goto(url,{waitUntil:'domcontentloaded'})
  await nav(root+'index.html')
  await p.waitForSelector('#find:visible')
  assert.equal(await p.locator('.issue').count(),13)
  assert.equal(await p.locator('#list .entry').count(),50)
  await assertWidth(p)
  const list=await p.locator('#catalog a.entry').evaluateAll(all=>all.map(a=>a.getAttribute('href')))
  assert.equal(list.length,75)
  for(const s of list){
   const [file,hash]=s.split('#')
   const html=fs.readFileSync('data/turn/'+file,'utf8')
   assert.ok(!hash||html.includes('id="'+hash+'"'),s)
  }
  for(const id of [36,9,21,27,901,45]){
   assert.equal(await p.locator('#related').getAttribute('href'),id+'.html')
   await p.locator('#print').evaluate(m=>m.decode())
   if(id===9)assert.match(await p.getAttribute('#print','src'),/giant/)
   await p.tap('#photo')
   await p.waitForSelector('#viewer[open]')
   assert.equal(await p.locator('#photoStory').getAttribute('href'),id+'.html')
   await p.locator('#scan').evaluate(m=>m.decode())
   assert.ok(await p.locator('#credit a').count())
   await assertWidth(p)
   await p.tap('#close')
   await p.tap('#next')
   if(w===375)await p.waitForFunction(()=>!document.getElementById('photo').getAnimations().length)
  }
  const r=await p.locator('#photo').boundingBox()
  const x=r.x+r.width*.75,y=r.y+r.height*.5
  const touch=await p.context().newCDPSession(p)
  for(const [type,dx] of [['touchStart',0],['touchMove',70],['touchMove',95],['touchEnd',100]]){
   await touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x-dx,y}]})
  }
  await p.waitForSelector('#related[href="9.html"]')
  assert.equal(await p.locator('dialog[open]').count(),0)
  await p.locator('#next').press('ArrowLeft')
  await p.waitForSelector('#related[href="36.html"]')
  await p.tap('.cta a[href="#catalog"]')
  await p.tap('#issue9 summary')
  assert.equal(await p.locator('#issue9 .entry:visible').count(),6)
  await assertWidth(p)
  await p.tap('[data-view="paths"]')
  await p.locator('#paths summary').first().tap()
  await p.tap('#paths a[href="22.html#s5"]')
  await p.waitForSelector('#s5 .sectionMark')
  await p.tap('#s5 .sectionMark')
  assert.equal(await p.locator('#s5 .sectionMark').getAttribute('aria-pressed'),'true')
  await p.waitForFunction(()=>localStorage.getItem('turn-last')==='22')
  await p.tap('.tocLink')
  await p.tap('#panelBody a[href="index.html#marks"]')
  await p.waitForSelector('#marks .hit a[href="22.html#s5"]')
  await p.tap('#marks button')
  await p.waitForSelector('#marks .message')
  await p.tap('#find')
  await p.fill('#query','1955')
  assert.ok(await p.locator('#results a[href="42.html"]').isVisible())
  await p.fill('#query','粮仓清点')
  await p.tap('#results a[href="3.html#s7"]')
  await p.waitForURL('**/3.html#s7')
  await p.waitForFunction(()=>/^s7p/.test(localStorage.getItem('turn-reading-3')))
  await p.tap('.title a[href="index.html#issue1"]')
  await p.waitForSelector('#issue1[open]')
  assert.match(await p.locator('#read').getAttribute('href'),/3\.html#resume$/)
  await p.tap('#read')
  await p.waitForFunction(()=>location.hash.startsWith('#s7p'))
  if(!process.argv[2])for(let i=1;i<=8;i++){
   await nav(base+(i===1?'index':'volume-'+i)+'.html')
   await p.waitForSelector('.hero')
   await assertWidth(p)
   const choice=p.locator('main a[href="data/turn/index.html"]').first()
   await choice.waitFor({state:'visible'})
   if(i===1||i===7){
    await choice.tap()
    await p.waitForSelector('#photo')
   }
  }
  assert.deepEqual(errors,[])
  console.log(w+'px 档案卷 13 辑、50 篇、25 个专题选段、6 幅照片、触摸翻图、检索、书签与续读通过')
 }finally{await p.context().close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-http2','--disable-quic']})
 try{
  for(const w of (process.argv[2]?[375]:[375,320,1366]))await run(b,w)
  const plain=await b.newPage({javaScriptEnabled:false,viewport:{width:320,height:710}})
  await plain.goto(root+'index.html',{waitUntil:'domcontentloaded'})
  await plain.click('#issue1 summary')
  await plain.click('#issue1 a[href="1.html"]')
  await plain.waitForSelector('#s1 h2')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
