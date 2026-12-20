// node tests/campaigns.cjs [file:///.../unpacked/]
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
global.window=global
for(const id of ['west','brest','civil','1941','1945'])require('../data/campaign-'+id+'.js')
assert.equal(CAMPAIGNS.length,new Set(CAMPAIGNS.map(c=>c.id)).size)
const frames=CAMPAIGNS.flatMap(c=>c.frames)
const valid=([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>0&&x<160&&y>35&&y<75
for(const c of CAMPAIGNS){
 assert.ok(c.frames.length>=3&&c.sources.every(([t,url])=>t&&new URL(url).protocol==='https:'),c.id)
 for(const f of c.frames){
  assert.ok(f.title&&f.body.length>=70&&f.date&&f.refs.length&&f.refs.every(n=>c.sources[n-1]),c.id+' '+f.title)
  assert.deepEqual(new Set(f.spots.map(s=>s[0])),new Set(['c','u','p']))
  for(const [type,name,x,y,side,text] of f.spots)assert.ok(name&&valid([x,y])&&['r','b','n'].includes(side)&&text.length>25,c.id+' '+type+' '+name)
  for(const line of f.front)assert.ok(line.length>=2&&line.every(valid))
  for(const [side,route,label] of f.moves)assert.ok(['r','b'].includes(side)&&route.length>1&&route.every(valid)&&label,c.id+' '+label)
 }
}
console.log(CAMPAIGNS.length+' 组战图，'+frames.length+' 个阶段，'+frames.flatMap(f=>f.spots).length+' 个故事点，'+frames.flatMap(f=>f.moves).length+' 条调动方向')
async function run(browser,width,height){
 const phone=width<1000
 const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:true,reducedMotion:width===390?'no-preference':'reduce'})
 if(base.startsWith('file:'))await p.context().setOffline(true)
 p.setDefaultTimeout(7800)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const tap=sel=>p.locator(sel).first().tap()
 const step=op=>tap('#campaignDesk [data-bt="'+op+'"]')
 const dialog=p.locator('#campaignDesk')
 const choose=id=>p.locator('.battleBar select').selectOption(id)
 const ready=async(id,n)=>p.waitForSelector('#campaignDesk[open][data-campaign="'+id+'"][data-phase="'+n+'"]')
 await p.goto(base+'index.html#chapter/5')
 await p.evaluate(()=>document.fonts.ready)
 await p.locator('.battleHere [data-battle-link]').first().evaluate(a=>a.scrollIntoView({block:'center'}))
 const y=await p.evaluate(()=>scrollY)
 await tap('.battleHere [data-battle-link]')
 await ready('east',1)
 assert.ok(await p.locator('.battleBar option').count()>=CAMPAIGNS.length)
 await step('next')
 await ready('east',2)
 await step('compare')
 assert.equal(await p.getAttribute('[data-bt=compare]','aria-pressed'),'true')
 await step('lock')
 const scale=()=>p.locator('.battleScale').evaluate(s=>s.textContent+' / '+s.style.width)
 const locked=await scale()
 await step('next')
 assert.equal(await scale(),locked)
 await step('lock')
 await step('labels')
 assert.ok(await p.locator('.battleFlags').isHidden())
 await step('labels')
 assert.ok(await p.locator('.battleFlags').isVisible())
 await step('close')
 await p.waitForFunction(()=>location.hash==='#chapter/5'&&!document.querySelector('dialog[open]'))
 await p.waitForTimeout(100)
 assert.ok(Math.abs(y-await p.evaluate(()=>scrollY))<4,'关闭没有回到原段落')
 await p.goto(base+'volume-4.html#chapter/34/map/stalingrad/3')
 await ready('stalingrad',3)
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(340)
 const surface=p.locator('.battleSurface')
 const box=await surface.boundingBox()
 const x=box.x+box.width*.52,cy=box.y+box.height*.48
 const marker=()=>p.locator('.btPin').evaluateAll(items=>items.map(b=>[b.hidden,b.style.transform]))
 const first=await marker()
 if(phone){
  const client=await p.context().newCDPSession(p)
  const touch=(type,pts)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({id,x,y}))})
  await touch('touchStart',[[x,cy]])
  for(let j=1;j<=4;j++)await touch('touchMove',[[x-j*15,cy]])
  await touch('touchEnd',[])
  await p.waitForTimeout(70)
  const moved=await marker()
  assert.notDeepEqual(moved,first)
  await touch('touchStart',[[x-30,cy],[x+30,cy]])
  for(let j=4;j<=8;j++)await touch('touchMove',[[x-j*10,cy],[x+j*10,cy]])
  await touch('touchEnd',[])
  await p.waitForTimeout(70)
  assert.notDeepEqual(await marker(),moved)
 }else{
  await surface.focus()
  await p.keyboard.press('ArrowRight')
  await p.waitForTimeout(70)
  assert.notDeepEqual(await marker(),first)
  await p.mouse.move(x,cy)
  const old=await scale()
  await p.mouse.wheel(0,-120)
  await p.waitForTimeout(130)
  assert.notEqual(await scale(),old)
 }
 assert.equal(await p.locator('.btBack').count(),0,'拖动不能激活标记')
 await step('fit')
 const battle=p.locator('.battleRange input')
 const b=await battle.boundingBox()
 await p.mouse.move(b.x+b.width*.51,b.y+18)
 await p.mouse.down()
 await p.mouse.move(b.x+b.width-5,b.y+16,{steps:8})
 await p.mouse.up()
 await ready('stalingrad',5)
 await p.selectOption('.btWhen select','1')
 await ready('stalingrad',2)
 await choose('moscow')
 await ready('moscow',1)
 for(let i=0;i<3;i++){
  await tap('.btPin[data-spot="'+i+'"]')
  const text=await p.locator('.btReport h2').textContent()
  assert.equal(text,await p.evaluate(i=>CAMPAIGNS.find(c=>c.id==='moscow').frames[0].spots[i][1],i))
  await step('summary')
 }
 await tap('.btRoutes button')
 assert.ok(await p.locator('.btSelected').isVisible())
 await step('play')
 if(width===390)await ready('moscow',2)
 await step('play')
 assert.equal(await p.getAttribute('[data-bt=play]','aria-label'),'播放战役变化')
 const bad=await p.evaluate(()=>{
  const root=document.querySelector('#campaignDesk'),sel=root.querySelector('.battleBar select'),range=root.querySelector('input')
  const issues=[]
  for(const c of CAMPAIGNS){
   sel.value=c.id
   sel.dispatchEvent(new Event('change'))
   for(const [i,f] of c.frames.entries()){
    range.value=i
    range.dispatchEvent(new Event('input'))
    const ref=c.id+'/'+(i+1),pins=[...root.querySelectorAll('.btPin')]
    const extra=window.OPERATIONS?.[c.id]
    const names=f.spots.map(s=>s[1].replace(/\s/g,''))
    if(extra)for(const id of Object.keys(extra.stages[i][0].units)){
     const u=operationAtlas.nameAt(c,id,extra.stages[i][0].date).replace(/\s/g,'')
     if(!names.includes(u))names.push(u)
    }
    if(!location.hash.endsWith('/map/'+ref)||root.querySelector('h2').textContent!==f.title||pins.length!==names.length||pins.some((p,j)=>!p.getAttribute('aria-label').replace(/\s/g,'').endsWith(names[j])))issues.push(ref+' route')
    if(root.scrollWidth>root.clientWidth+1||root.querySelector('.battleClock').scrollWidth>root.querySelector('.battleClock').clientWidth+2)issues.push(ref+' overflow')
    const boxes=pins.map(p=>p.getBoundingClientRect())
    for(const [j,pin] of pins.entries()){
     const a=boxes[j]
     if(pin.hidden||pin.scrollWidth>pin.clientWidth+1||document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)?.closest('button')!==pin)issues.push(ref+' clipped '+pin.textContent)
     for(const b of boxes.slice(j+1))if(Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1&&Math.min(a.right,b.right)>Math.max(a.left,b.left)+1)issues.push(ref+' overlap '+pin.textContent)
    }
   }
  }
  return issues
 })
 assert.deepEqual(bad,[],width+'×'+height+' '+bad.join(' / '))
 await choose('berlin')
 await p.selectOption('.btWhen select','4')
 await ready('berlin',5)
 await p.reload()
 await ready('berlin',5)
 await p.keyboard.press('Escape')
 await dialog.waitFor({state:'hidden'})
 assert.match(p.url(),/#chapter\/34$/)
 assert.deepEqual(errors,[])
 console.log(width+'×'+height+' · 离线拖动、缩放、战线对照、逐期点位和跨战场返回通过')
 await p.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const [w,h] of [[320,640],[390,844],[812,375],[1366,820]])await run(browser,w,h)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
