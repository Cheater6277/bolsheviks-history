// node tests/postwar.cjs [file:///.../解压目录/]
// 同时检查第五至七卷与旧终章收藏入口。直接读取指定版本的页面数据。
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const arg=process.argv[2]
const base=arg&&/^(?:file|https?):/i.test(arg)?new URL(arg):pathToFileURL(resolve(arg||__dirname+'/..'))
if(!base.pathname.endsWith('/'))base.pathname+='/'
const volumes=[
 {no:5,first:37,last:43,title:'胜利以后',person:'v5-stalin'},
 {no:6,first:44,last:50,title:'解冻与权力',person:'v6-khrushchev'},
 {no:7,first:51,last:57,title:'鼎盛与停滞',person:'v7-kosygin'}
]
const bookUrl=no=>new URL('volume-'+no+'.html',base).href
const compact=s=>s.replace(/\s+/g,'')

async function check(browser,width,{no,first,last,title,person}){
 const home=bookUrl(no)
 const chapters=Array.from({length:last-first+1},(_,i)=>i+first)
 const mobile=width<800
 const p=await browser.newPage({viewport:{width,height:mobile?780:910},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
 p.setDefaultTimeout(base.protocol==='file:'?7500:45000)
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
  assert.equal(compact(await p.innerText('.hero h1')),title)
  await layout('卷首页')
  const data=await p.evaluate(vol=>({
   ids:CHAPTERS.map(c=>c.id),
   people:PEOPLE.map(t=>[t.id,t.name]),
   items:(vol===5?POSTWAR:vol===6?SIXTH:SEVENTH).map(c=>({
    id:c.id,title:c.title,sources:c.sources.map(r=>r[1]),
    sections:c.sections.length,parallel:c.parallel,
    excerpts:c.sections.filter(s=>s.from).map(s=>'data/turn/'+s.from[0]+'.html#s'+s.from[1]),
    cites:[c.lead,...c.sections.flatMap(s=>s.body)].flatMap(s=>[...s.matchAll(/\[(\d+)\]/g)].map(m=>+m[1])),
    docs:c.documents.map((t,i)=>({id:'v'+vol+'-'+c.id+'-'+(i+1),text:t.text,zh:t.zh,url:c.sources[t.ref-1]?.[1]}))
   }))
  }),no)
  assert.deepEqual(data.ids,chapters)
  assert.deepEqual(data.items.map(c=>c.id).sort((a,b)=>a-b),chapters)
  await hit('.heroActions a[href="#chapter/'+first+'"]')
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
   if(no===6&&id<51){
    const box=p.locator(id===50?'.voteDesk':'.sixDesk[data-desk]')
    const prior=await box.locator('.deskResult').innerText()
    await hit(id===50?'[data-vote="3"]':'[data-stepdesk="2"]')
    assert.notEqual(await box.locator('.deskResult').innerText(),prior)
    if(id===50){
     assert.match(await box.locator('.deskResult').innerText(),/20 人/)
     await hit('.sixGuide')
     await p.waitForFunction(()=>{
      const top=Array.from(document.querySelectorAll('h2[data-serial]')).find(el=>el.textContent.startsWith('卷末专论'))?.getBoundingClientRect().top
      return top>=0&&top<innerHeight
     })
     for(const [tab,values] of [[1,['29','64','76','78']],[2,['6.5','7.8','5.7','4.3','3.6']],[0,['17','43','77','82']]]){
      await hit('[data-six-series="'+tab+'"]')
      assert.deepEqual(await p.locator('.sixChart em').allTextContents(),values)
      await layout(label+' 统计对读 '+tab)
     }
    }
    else {
     await hit('.sixDesk .postCite')
     await p.waitForSelector('#panel[open] a[href]')
     await hit('#panel [data-action=close]')
    }
    await layout('互动 '+id)
   }
   if(no===7&&id<58){
    assert.equal(await p.locator('.reading section.prose .sources').count(),c.sections,label+' 逐节注释')
    assert.deepEqual(await p.locator('.reading .extractLink').evaluateAll(list=>list.map(a=>a.getAttribute('href'))),c.excerpts,label+' 节内档案对读')
    assert.equal(await p.locator('.archiveParallel').getAttribute('href'),'data/turn/'+c.parallel.i+'.html#s'+c.parallel.n,label+' 章末档案对读')
    if(id===52){
     for(const [tab,values] of [[1,['230','230','243','257']],[2,['2.68','3.90','4.54','5.52']],[3,['74.6','101.1','127.3','149.7']],[0,['51.3','74.9','92.0','118.5']]]){
      await hit('[data-farm-view="'+tab+'"]')
      assert.deepEqual(await p.locator('.farmSeries b').allTextContents(),values,label+' 农业报酬表 '+tab)
      assert.equal(await p.locator('[data-farm-view][aria-pressed=true]').getAttribute('data-farm-view'),String(tab))
      await layout(label+' 农业报酬表 '+tab)
     }
    }
    const docIds=await p.locator('.reading .postRecords a').evaluateAll(as=>as.map(a=>a.getAttribute('href')).sort())
    assert.deepEqual(docIds,c.docs.map(d=>'#doc/'+d.id).sort(),label+' 正文摘译入口重复或缺失')
    const card=p.locator('.sevenDesk')
    const before=await card.locator('.deskResult').innerText()
    if(id===51)await card.locator('input').press('End')
    else await hit('.sevenDesk [data-view="2"]')
    assert.notEqual(await card.locator('.deskResult').innerText(),before)
    if(id===51)assert.match(await card.locator('.deskResult').innerText(),/15%/)
    await hit('.sevenDesk .postCite')
    await p.waitForSelector('#panel[open] a[href]')
    await hit('#panel [data-action=close]')
    await layout(label+' 互动')
   }
   if(id<last)await hit('.pageTurns a[href="#chapter/'+(id+1)+'"]')
  }

  if(no===7){
   await p.goto(home+'#chapter/58',{waitUntil:'commit'})
   await p.waitForURL('**/volume-8.html#chapter/58')
   await p.waitForSelector('.closingGuide')
   assert.equal(await p.innerText('main h1'),'谁能以劳动者的名义作决定')
   assert.equal(await p.locator('.closeReading').count(),125)
   await hit('.closingShelf summary')
   const shelf=p.locator('.closingShelf[open]')
   assert.equal(await shelf.locator('section').count(),17)
   assert.match(await shelf.innerText(),/辩证法的历险[\s\S]*绝对反冲[\s\S]*剩余享乐/)
   for(const url of await shelf.locator('a').evaluateAll(xs=>xs.map(a=>a.href)))assert.equal(new URL(url).protocol,'https:')
   await layout('终章原著目录')
   await hit('.closingShelf summary')
   await hit('.closingGuide summary')
   await hit(`.closingGuide details [data-hop="[data-endpart='5']"]`)
   await p.waitForFunction(()=>{const y=document.querySelector('[data-endpart="5"]').getBoundingClientRect().top;return y>=0&&y<innerHeight/2})
   await hit('[data-endpart="12"] .closeReading:nth-child(2) summary')
   const lacan=p.locator('[data-endpart="12"] .closeReading[open]')
   assert.match(await lacan.innerText(),/conscience de classe/)
   await layout('拉康原文与摘译')
   const hours=p.locator('input[type=range][data-hours]')
   await hours.scrollIntoViewIfNeeded()
   const before=await hours.inputValue()
   const end=await hours.evaluate(e=>e.value===e.max?'Home':'End')
   const output=await p.innerText('.reading')
   await hours.press(end)
   assert.notEqual(await hours.inputValue(),before,'终章滑块未移动')
   await p.waitForFunction(text=>document.querySelector('.reading').innerText!==text,output)
   for(const [key,time] of [['Home','16∶00'],['End','18∶00']]){
    await hours.press(key)
    assert.ok((await p.innerText('.postCalc .calcDetail')).includes(time))
   }
   await layout('终章工时')
   await p.goto(home+'#chapter/57')
   await p.waitForSelector('main [data-key="chapter/57"]')
  }else{
   assert.equal(await p.locator('.pageTurns a[href="volume-'+(no+1)+'.html#chapter/'+(last+1)+'"]').count(),1)
   assert.equal(await p.locator('[data-hours]').count(),0)
  }
  await hit('.pageTurns a[href="#chapter/'+(last-1)+'"]')
  await p.waitForSelector('.pageTurns a[href="#chapter/'+last+'"]')
  assert.equal(new URL(p.url()).hash,'#chapter/'+(last-1))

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
   const {stories,pairs}=await p.evaluate(vol=>({stories:HISTORY_TRAILS.filter(x=>x.vol===vol).map(x=>x.id),pairs:window['VOL'+vol+'_BRIDGES']}),no)
   assert.ok(stories.length&&pairs.length,'缺少支线或跨卷对读')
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
  assert.ok(data.people.some(([id])=>id===person))
  assert.equal(await p.locator('.peopleGrid .personCard').count(),data.people.length)
  for(const [i,[id,name]] of data.people.entries()){
   if(i===0)await hit('.personCard[href="#person/'+id+'"]')
   else await jump('person/'+id)
   await p.waitForSelector('main [data-key="person/'+id+'"]')
   assert.equal(await p.innerText('.biog h1'),name)
   assert.ok((await p.innerText('.dossier .prose')).trim(),name+' 生平为空')
   await layout(name)
  }
  if(no<7){
   await jump('chapter/'+last)
   await hit('.pageTurns a[href="volume-'+(no+1)+'.html#chapter/'+(last+1)+'"]')
   await p.waitForSelector('main [data-key="chapter/'+(last+1)+'"]')
   assert.equal(p.url(),bookUrl(no+1)+'#chapter/'+(last+1))
   assert.notEqual(await p.innerText('main h1'),'谁能以劳动者的名义作决定')
   await hit('.pageTurns a[href="volume-'+no+'.html#chapter/'+last+'"]')
   await p.waitForSelector('main [data-key="chapter/'+last+'"]')
   assert.equal(p.url(),bookUrl(no)+'#chapter/'+last)
   await p.goto(home+'#chapter/'+(last+1),{waitUntil:'commit'})
   await p.waitForSelector('main [data-key="chapter/58"]')
   assert.equal(p.url(),bookUrl(8)+'#chapter/58')
   assert.equal(await p.innerText('main h1'),'谁能以劳动者的名义作决定')
   await layout('旧终章链接')
  }
  assert.deepEqual(errors,[])
  console.log(width+' px · '+first+'—'+last+' 章、页首翻章、引注、'+(no<7?'跨卷往返及旧终章跳转':'工时滑块、农业报酬表与长篇链接')+'、摘译、对读与 '+data.people.length+' 位人物通过')
 }catch(e){
  console.error(width+' px · '+p.url(),...errors)
  throw e
 }finally{await p.context().close()}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const width of [320,390,1280])for(const volume of volumes)await check(browser,width,volume)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
