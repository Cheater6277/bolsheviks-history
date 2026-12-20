// node tests/postwar.cjs [file:///.../解压目录/]
// 直接读取浏览器里载入的卷五资料，离线包不必与工作区是同一次构建。
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const arg=process.argv[2]
const base=arg&&/^(?:file|https?):/i.test(arg)?new URL(arg):pathToFileURL(resolve(arg||__dirname+'/..'))
if(!base.pathname.endsWith('/'))base.pathname+='/'
const home=new URL('volume-5.html',base).href
const chapters=Array.from({length:8},(_,i)=>i+37)
const compact=s=>s.replace(/\s+/g,'')

async function check(browser,width){
 const mobile=width<800
 const p=await browser.newPage({viewport:{width,height:mobile?780:910},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
 p.setDefaultTimeout(7500)
 if(base.protocol==='file:')await p.context().setOffline(true)
 const errors=[]
 p.on('pageerror',e=>errors.push(p.url()+' '+e.stack))
 p.on('requestfailed',r=>{
  if(['script','stylesheet'].includes(r.resourceType())&&!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url())
 })
 const hit=selector=>p.locator(selector).first()[mobile?'tap':'click']()
 const jump=async hash=>{
  await p.evaluate(hash=>{location.hash=hash},hash)
  await p.waitForFunction(hash=>location.hash==='#'+hash,hash)
 }
 const layout=async label=>{
  const overflow=await p.evaluate(async()=>{
   await document.fonts.ready
   const extra=document.documentElement.scrollWidth-document.documentElement.clientWidth
   const panel=document.querySelector('#panel[open]')
   return Math.max(extra,panel?panel.scrollWidth-panel.clientWidth:0)
  })
  assert.ok(overflow<=1,width+' px · '+label+' 横向超出 '+overflow+' px')
  assert.deepEqual(errors,[])
 }
 try{
  await p.goto(home)
  await p.waitForSelector('main .hero h1')
  assert.equal(compact(await p.innerText('.hero h1')),'胜利以后')
  await layout('卷首页')
  const data=await p.evaluate(()=>({
   ids:CHAPTERS.map(c=>c.id),
   people:PEOPLE.map(t=>[t.id,t.name]),
   items:POSTWAR.map(c=>({
    id:c.id,title:c.title,sources:c.sources.map(r=>r[1]),
    cites:[c.lead,...c.sections.flatMap(s=>s.body)].flatMap(s=>[...s.matchAll(/\[(\d+)\]/g)].map(m=>+m[1])),
    docs:c.documents.map((t,i)=>({id:'v5-'+c.id+'-'+(i+1),text:t.text,zh:t.zh,url:c.sources[t.ref-1]?.[1]}))
   }))
  }))
  assert.deepEqual(data.ids,chapters)
  await hit('.heroActions a[href="#chapter/37"]')
  for(const id of chapters){
   const c=data.items.find(t=>t.id===id)
   const label='第 '+id+' 章'
   await p.waitForFunction(c=>location.hash==='#chapter/'+c.id&&document.querySelector('main h1')?.textContent.trim()===c.title,c)
   await p.waitForSelector('.pageTurns')
   assert.ok(c.cites.length&&c.cites.every(i=>c.sources[i-1]),label+' 引注编号越界')
   assert.ok(c.docs.length>=2&&c.docs.every(d=>d.text&&d.zh&&d.url),label+' 摘译或来源缺失')
   await layout(label)
   await hit('.reading .postCite')
   await p.waitForSelector('#panel[open] a[href]')
   const links=await p.locator('#panel a[href]').evaluateAll(as=>as.map(a=>a.href))
   assert.ok(links.includes(new URL(c.sources[c.cites[0]-1],home).href),label+' 首条引注来源不符')
   await layout(label+' 引注')
   await hit('#panel [data-action=close]')
   await p.waitForSelector('#panel[open]',{state:'hidden'})
   if(id<44)await hit('.pageTurns a[href="#chapter/'+(id+1)+'"]')
  }

  const hours=p.locator('input[type=range][data-hours]')
  await hours.scrollIntoViewIfNeeded()
  const before=await hours.inputValue()
  const end=await hours.evaluate(e=>e.value===e.max?'Home':'End')
  const output=await p.innerText('.reading')
  await hours.press(end)
  assert.notEqual(await hours.inputValue(),before,'终章滑块未移动')
  await p.waitForFunction(text=>document.querySelector('.reading').innerText!==text,output)
  await layout('终章工时')
  await hit('.pageTurns a[href="#chapter/43"]')
  await p.waitForSelector('.pageTurns a[href="#chapter/44"]')
  assert.equal(new URL(p.url()).hash,'#chapter/43')

  // 小屏逐份核对摘译。其余尺寸逐章抽查首份文献。
  for(const c of data.items)for(const d of width===320?c.docs:c.docs.slice(0,1)){
   await jump('doc/'+d.id)
   await p.waitForSelector('main [data-key="doc/'+d.id+'"]')
   const lines=await p.locator('.original blockquote').allTextContents()
   assert.deepEqual(lines.map(compact),[d.text,d.zh].map(compact),d.id+' 原文或译文不符')
   await layout(d.id)
  }
  await hit('.pairStart')
  await p.waitForSelector('.pairGrid')
  const docs=data.items.flatMap(t=>t.docs)
  for(const side of [0,1]){
   const selected=await p.locator('.pairGrid select').evaluateAll(xs=>xs.map(x=>x.value))
   const d=docs.find(d=>!selected.includes(d.id))
   await p.selectOption('[data-side="'+side+'"]',d.id)
   await p.waitForSelector('.pairGrid h2 a[href="#doc/'+d.id+'"]')
   const card=p.locator('.pairGrid article').nth(side)
   assert.equal(compact(await card.locator('blockquote').textContent()),compact(d.text))
   assert.equal(compact(await card.locator(':scope > p').textContent()),compact(d.zh))
   await layout('文献对读 '+d.id)
  }
  if(width===320){
   const {stories,pairs}=await p.evaluate(()=>({stories:HISTORY_TRAILS.filter(x=>x.vol===5).map(x=>x.id),pairs:VOL5_BRIDGES}))
   for(const id of stories){
    await jump('trail/'+id)
    await hit('.specimen [data-piece-index="2"]')
    await p.waitForSelector('.specimen[data-ink="2"]')
    await layout(id)
   }
   for(const [x,y,,guide,chapter] of pairs){
    await jump('archive/compare/'+x+'/'+y)
    await p.waitForSelector('.pairGrid')
    assert.ok((await p.innerText('main')).includes(guide))
    assert.ok(await p.locator('main [href="#chapter/'+chapter+'"]').count())
    await layout(x+' 与 '+y)
   }
  }
  await jump('people')
  await p.waitForSelector('.peopleGrid')
  assert.ok(data.people.some(([id])=>id==='v5-stalin'))
  assert.equal(await p.locator('.peopleGrid .personCard').count(),data.people.length)
  for(const [i,[id,name]] of data.people.entries()){
   if(i===0)await hit('.personCard[href="#person/'+id+'"]')
   else await jump('person/'+id)
   await p.waitForSelector('main [data-key="person/'+id+'"]')
   assert.equal(await p.innerText('.biog h1'),name)
   assert.ok((await p.innerText('.dossier .prose')).trim(),name+' 生平为空')
   await layout(name)
  }
  assert.deepEqual(errors,[])
  console.log(width+' px · 37—44 章、页首翻章、引注、工时滑块、摘译、对读与 '+data.people.length+' 位人物通过')
 }catch(e){
  console.error(width+' px · '+p.url(),...errors)
  throw e
 }finally{await p.context().close()}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const width of [320,390,1280])await check(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
