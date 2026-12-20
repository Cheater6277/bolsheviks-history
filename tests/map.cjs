'use strict'
// node tests/map.cjs [file:///path/to/extracted/book/]
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const {atlas}=require('./build-index.cjs')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
global.window=global
require('../data/diplomatic-stories.js')
const books=atlas()
const stories=DIPLOMATIC_STORIES
assert.equal(stories.length,new Set(stories.map(s=>s.id)).size)
assert.equal(new Set(stories.map(s=>s.chapter)).size,books.length)
for(const e of stories){
 const c=books.find(b=>b.id===e.chapter)
 const section=c?.sections[e.part-1]
 assert.ok(e.title&&e.city&&e.body.length>100&&section,e.id)
 assert.ok(e.lon>=-121&&e.lon<=159&&e.lat>10&&e.lat<71)
 assert.equal(e.year,Number(e.date.slice(0,4)))
 assert.ok(e.refs.length>0&&e.refs.every(n=>section.refs.includes(n)&&c.sources[n-1][1]),e.id)
 if(e.related)assert.ok(stories.some(s=>s.id===e.related&&s.id!==e.id))
}
async function check(browser,width){
 const phone=width<600
 const p=await browser.newPage({viewport:{width,height:width===320?660:820},isMobile:phone,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(6200)
 if(base.startsWith('file:'))await p.context().setOffline(true)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const tap=sel=>p.locator(sel).first().tap()
 const at=async(id,root='#atlasRoot')=>p.waitForSelector(root+'[data-event="'+id+'"] .geoStory')
 const eventId=()=>p.getAttribute('#atlasRoot','data-event')
 const bounds=()=>p.evaluate(()=>[...document.querySelectorAll('#atlasRoot .geoPin')].map(b=>{
  const r=b.getBoundingClientRect()
  return [b.querySelector('i').textContent,Math.round(r.x),Math.round(r.y)]
 }))
 const overflow=()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.geoSpread,dialog[open]')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.nodeName))
 const url=hash=>base+'world.html#'+hash
 await p.goto(url('routes'))
 await p.evaluate(()=>document.fonts.ready)
 await at('rapallo')
 assert.deepEqual(await overflow(),[])
 assert.equal(await p.locator('#atlasRoot .geoPin[aria-pressed=true] b').textContent(),'拉巴洛')
 assert.equal(await p.locator('#atlasRoot .linked b').textContent(),'利佩茨克')
 const surface=p.locator('#atlasRoot .geoSurface')
 const before=await bounds()
 const r=await surface.boundingBox()
 const x=r.x+r.width*.53,y=r.y+r.height*.56
 if(phone){
  const client=await p.context().newCDPSession(p)
  const touch=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  await touch('touchStart',[[x,y]])
  for(let n=1;n<=5;n++)await touch('touchMove',[[x-n*18,y]])
  await touch('touchEnd',[])
  await p.waitForTimeout(90)
  const moved=await bounds()
  assert.notDeepEqual(moved,before,'单指滑动')
  await touch('touchStart',[[x-22,y],[x+22,y]])
  for(let n=3;n<=8;n++)await touch('touchMove',[[x-n*10,y],[x+n*10,y]])
  await touch('touchEnd',[])
  await p.waitForTimeout(90)
  assert.notDeepEqual(await bounds(),moved,'双指缩放')
 }else{
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x-180,y+25,{steps:15})
  await p.mouse.up()
  await p.waitForTimeout(100)
  const moved=await bounds()
  assert.notDeepEqual(moved,before,'拖动')
  await p.mouse.wheel(0,-120)
  await p.waitForTimeout(100)
  assert.notDeepEqual(await bounds(),moved,'滚轮缩放')
  const enlarged=await bounds()
  await p.keyboard.press('ArrowRight')
  assert.notDeepEqual(await bounds(),enlarged)
 }
 assert.equal(await eventId(),'rapallo')
 await tap('[data-geo=center]')
 await tap('[data-geo=in]')
 await tap('[data-geo=out]')
 await p.selectOption('.geoRegion',{label:'东亚'})
 assert.notEqual(await eventId(),'rapallo')
 await tap('[data-geo=near]')
 await tap('[data-story=harbin]')
 await at('harbin')
 await tap('[data-geo=follow]')
 await at('tokyo')
 assert.match(p.url(),/#routes\/tokyo$/)
 await tap('.geoStory summary')
 assert.ok(await p.locator('.geoStory .reference').count()>0)
 await tap('.geoLinks a')
 await p.waitForSelector('.opener')
 assert.match(p.url(),/#china-japan\/4$/)
 await tap('.geoPlaces [data-open-atlas=harbin]')
 await at('harbin','#chapterMap')
 await tap('#chapterMap [data-geo=follow]')
 await at('tokyo','#chapterMap')
 await tap('#chapterMap [data-geo=all]')
 const close=p.locator('#chapterMap [data-geo=list]')
 const button=await close.boundingBox()
 assert.ok(button.y>=0&&button.y+button.height<660,'浮层目录被遮挡')
 await tap('#chapterMap [data-story=shanghai]')
 await tap('#chapterMap .geoLinks a')
 await p.waitForFunction(()=>location.hash==='#china-japan/1'&&!document.querySelector('dialog[open]'))
 assert.deepEqual(await overflow(),[])
 await p.goBack()
 await p.waitForFunction(()=>location.hash==='#china-japan/4')
 await p.goBack()
 await at('tokyo')
 await p.selectOption('#atlasRoot .geoChapter','collective-security')
 await p.selectOption('#atlasRoot .geoPeriod','3')
 await tap('#atlasRoot [data-geo=all]')
 await tap('#atlasRoot [data-story=moscow-pact]')
 await tap('#atlasRoot [data-geo=follow]')
 await at('vilnius')
 assert.equal(await p.inputValue('#atlasRoot .geoPeriod'),'3')
 assert.equal(await p.inputValue('#atlasRoot .geoChapter'),'')
 await p.selectOption('#atlasRoot .geoPeriod','0')
 await p.goto(url('routes/berlin-councils'))
 await at('berlin-councils')
 await tap('#atlasRoot .geoPin[aria-pressed=true]')
 await tap('#atlasRoot [data-story=berlin-airlift]')
 await at('berlin-airlift')
 await tap('[data-action=search]')
 await p.fill('#panel input','阿拉木图')
 await tap('#results a[href="#routes/alma-ata"]')
 await at('alma-ata')
 const faults=await p.evaluate(()=>{
  const input=document.querySelector('#atlasRoot input')
  const ids=new Set(),faults=[]
  for(let i=0;i<=Number(input.max);i++){
   input.value=i
   input.dispatchEvent(new Event('input'))
   const id=document.getElementById('atlasRoot').dataset.event
   ids.add(id)
   const card=document.querySelector('#atlasRoot .geoStory')
   const target=DIPLOMATIC_STORIES.find(e=>e.id===id)
   const active=document.querySelector('#atlasRoot .geoPin[aria-pressed=true]')
   if(card.querySelector('h3').textContent!==target.title||card.querySelector('.geoLinks a').hash!=='#'+target.chapter+'/'+target.part||!active||!active.querySelector('b'))faults.push(id)
   for(const b of document.querySelectorAll('#atlasRoot .geoPin')){
    const box=b.getBoundingClientRect()
    const x=box.left+18,y=box.top+18
    if(y>90&&y<innerHeight&&document.elementFromPoint(x,y)?.closest('button')!==b)faults.push(id+' blocked '+b.ariaLabel)
   }
  }
  if(ids.size!==DIPLOMATIC_STORIES.length)faults.push('count '+ids.size)
  return faults
 })
 assert.deepEqual(faults,[])
 assert.deepEqual(await overflow(),[])
 assert.deepEqual(errors,[])
 console.log(width+'px · 地图拖动、缩放、点读、区域目录、跨章接读、返回与 '+stories.length+' 个定位检查通过')
 await p.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const width of [320,390,1366])await check(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
