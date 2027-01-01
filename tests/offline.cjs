// node tests/offline.cjs [file:///path/to/extracted/book/] [--width=390]
// Without a file URL, install from a fresh HTTP origin served beneath /book/.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const http=require('node:http')
const {readFile}=require('node:fs/promises')
const {resolve,extname,sep}=require('node:path')

const root=resolve(__dirname,'..')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
 '.mp3':'audio/mpeg','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml',
 '.woff2':'font/woff2','.mid':'audio/midi','.txt':'text/plain'}

// Disable the browser's ordinary HTTP cache. Offline reload must use the book's SW.
async function serve(){
 const server=http.createServer(async(req,res)=>{
  try{
   const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
   const name=path.slice('/book/'.length)||'index.html'
   const file=resolve(root,name)
   if(!path.startsWith('/book/')||!file.startsWith(root+sep)||! /^(?:assets\/|data\/|[^/\\]+\.(?:html|css|js|json)$)/.test(name))throw Error()
   const bytes=await readFile(file)
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream',
     'Content-Length':bytes.length,'Cache-Control':'no-store'})
   res.end(bytes)
  }catch{res.writeHead(404).end()}
 })
 await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
 return {url:'http://127.0.0.1:'+server.address().port+'/book/',
  close(){if(server.listening){server.close();server.closeAllConnections()}}}
}

async function checkMusic(page,base,server){
 const manifest=JSON.parse(await readFile(server?resolve(root,'offline.json'):new URL('offline.json',base),'utf8'))
 const files=manifest.filter(path=>/^assets\/(music|vocals|records|piano|accordion)\/[^/]+\.mp3$/.test(path))
 assert.equal(files.length,137,'离线清单中的曲库文件数')
 const recordings=await page.evaluate(()=>Object.fromEntries(historyMusic.songs.filter(s=>s.file).map(s=>[s.id,s.file])))
 assert.equal(Object.keys(recordings).length,17,'随书收录的录音')
 const expectedFile=({id,v})=>{
  if(v==='local'||v==='vocal'){
   if(recordings[id])return recordings[id]
   const voice='assets/vocals/'+id+'.mp3'
   if(files.includes(voice))return voice
  }
  return 'assets/'+({mix:'music',vocal:'music',piano:'piano',accordion:'accordion'})[v]+'/'+id+'.mp3'
 }
 const player=page.locator('dialog.gram[open]')
 const state=()=>page.evaluate(()=>historyMusic.state)
 if((await state()).intent==='playing')await player.locator('[data-tune=play]').tap()
 await player.locator('[data-topic=""]').first().tap()
 // A work can have several recordings with distinct song IDs and the same edition label.
 const rows=player.locator('.gramList .grRow[data-work]')
 const works=await rows.evaluateAll(items=>items.map(row=>{
  const t=row.querySelector('.grTrack').dataset
  return {root:row.dataset.work,id:historyMusic.songs[Number(t.song)].id,v:t.playCut,
   count:parseInt(row.querySelector('.grVariants')?.innerText)||1}
 }))
 assert.equal(works.length,54,'全曲库数量')
 assert.equal(new Set(works.map(w=>w.root)).size,54,'全曲库曲目重复')
 assert.equal(works.reduce((sum,w)=>sum+w.count,0),137,'列表标示的版本总数')
 const instrumentalFirst=await page.evaluate(()=>window.INSTRUMENTAL_FIRST)
 for(const id of instrumentalFirst)assert.equal(works.find(w=>w.root===id)?.v,'mix',id+' 应默认播放器乐')
 const played=new Set(),counts={}
 const playUntil=({id,v},start)=>page.waitForFunction(([id,v,start])=>{
  const s=historyMusic.state
  return s.id===id&&s.edition===v&&s.intent==='playing'&&s.position>start+.1
 },[id,v,start])
 for(const work of works){
  const row=player.locator('.gramList .grRow[data-work="'+work.root+'"]')
  let take=work
  try{
   const others=[]
   if(work.count>1){
    await row.locator('.grVariants').tap()
    const versions=await row.locator('.grAlternates [data-disc][data-mix]').evaluateAll(items=>
     items.map(b=>({id:b.dataset.disc,v:b.dataset.mix})))
    assert.equal(versions.length,work.count,'展开的版本数')
    others.push(...versions.filter(t=>t.id!==work.id||t.v!==work.v))
    assert.equal(others.length,work.count-1,'展开后应含一个默认版本')
   }
   for(take of [work,...others]){
    const {id,v}=take
    const before=await state()
    const keep=before.id===id&&before.edition!==v&&before.edition!=='vocal'&&v!=='vocal'
    const button=take===work?row.locator('.grTrack'):row.locator('.grAlternates [data-disc="'+id+'"][data-mix="'+v+'"]')
    await button.tap()
    if(keep)assert.ok((await state()).position>=before.position-.05,'切换器乐版本后进度丢失')
    await playUntil(take,keep?before.position:0)
    const href=await player.locator('.gramDownload[download]').getAttribute('href')
    assert.equal(href,expectedFile(take),'版本与下载文件不符')
    assert.ok(!played.has(href),'重复播放 '+href)
    played.add(href)
    counts[v]=(counts[v]||0)+1
    const start=(await state()).position
    await playUntil(take,start)
    if(played.size===1){
     await player.locator('.gramStory summary').tap()
     const cue=player.locator('.gramCues [data-seconds]').last()
     const at=Number(await cue.getAttribute('data-seconds'))
     assert.ok(at>start+2,'首曲缺少可跳转的导听点')
     await cue.tap()
     await playUntil(take,at)
     assert.ok((await state()).position<at+3,'跳转超出选定段落')
     await player.locator('.gramStory summary').tap()
    }
   }
  }catch(e){
   throw Error('离线试听失败 '+work.root+' / '+take.id+' / '+take.v+' '+JSON.stringify(await state()),{cause:e})
  }
 }
 assert.deepEqual(counts,{vocal:33,mix:37,piano:35,accordion:21,local:11},'版本分类')
 assert.deepEqual([...played].sort(),files.sort(),'实播曲库与离线清单不一致')
 assert.deepEqual(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],.gramList,.grRow')]
   .filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className)),[],'页面横向溢出')
}

async function checkCompanion(page,base){
 const tap=s=>page.locator(s).first().tap()
 const go=async file=>{
  await page.goto(base+file)
  await page.waitForFunction(()=>window.historyMusic&&window.companionReader)
  assert.equal(await page.locator('#readDock [data-book-tool]').count(),5)
 }
 await go('data/turn/23.html')
 await tap('.hero img')
 await page.locator('.bookPhoto img').evaluate(m=>m.decode())
 await tap('.bookPhoto img')
 await page.waitForSelector('.bookPhoto button[aria-pressed=true]')
 await page.keyboard.press('Escape')
 await tap('[data-book-tool=list]')
 await tap('#panelBody a[href="#s2"]')
 await page.waitForFunction(()=>document.querySelector('#contents [aria-current]')?.hash==='#s2')
 await tap('[data-book-tool=bookmark]')
 assert.equal(await page.getAttribute('#s2 .sectionMark','aria-pressed'),'true')
 await tap('[data-book-tool=music]')
 assert.equal(await page.evaluate(()=>historyMusic.state.chapter),34)
 if(await page.evaluate(()=>historyMusic.state.intent!=='playing'))await tap('dialog.gram [data-tune=play]')
 await page.waitForFunction(()=>historyMusic.state.position>.2)
 await tap('dialog.gram [data-topic=""]')
 assert.equal(await page.locator('.gramList .grRow[data-work]').count(),54)
 await tap('dialog.gram [data-tune=voices]')
 await tap('dialog.gram .soundReel summary')
 const voice=page.locator('dialog.gram .soundReel audio').first()
 assert.ok((await voice.evaluate(a=>a.src)).startsWith(base+'assets/voices/'))
 await voice.evaluate(a=>a.play())
 await page.waitForFunction(()=>document.querySelector('dialog.gram audio').currentTime>.2&&historyMusic.state.intent==='paused')
 await page.keyboard.press('Escape')
 await tap('[data-book-tool=type]')
 await tap('[data-pref=paper][value=dark]')
 await tap('[data-pref=size][value="20"]')
 await tap('#close')
 await go('data/turn/index.html#marks')
 await page.waitForSelector('#marks a[href="23.html#s2"]')
 for(const [file,id,article] of [['people','stalin','.lifeText'],['world','china-japan','.copy']]){
  await go(file+'.html#'+id+'/2')
  await page.waitForSelector(article)
  assert.equal(await page.getAttribute('html','data-theme'),'dark')
  assert.equal(await page.evaluate(()=>document.documentElement.style.getPropertyValue('--body-size')),'20px')
  await tap('[data-book-tool=bookmark]')
  await tap('.bookSave')
  await go(file+'.html')
  await tap('[data-book-tool=bookmark]')
  await tap('.bookSheet a[href="#'+id+'"]')
  await page.waitForSelector(article)
  assert.equal(await page.getAttribute('[data-book-tool=bookmark]','aria-pressed'),'true')
 }
 await tap('[data-book-tool=type]')
 await tap('[data-pref=paper][value=paper]')
 await tap('[data-pref=size][value="18"]')
 console.log('断网跨卷工具栏、图版缩放、章节配乐、人物原声、共用排版和书签回读通过')
}

async function check(browser,base,width,server){
 const context=await browser.newContext({viewport:{width,height:830},isMobile:width<600,hasTouch:true,reducedMotion:'reduce'})
 const page=await context.newPage()
 const errors=[]
 page.setDefaultTimeout(10000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>{
  if(/^https?:/.test(req.url())&&!req.url().startsWith(base))errors.push('站外请求 '+req.url())
 })
 const tap=selector=>page.locator(selector).first().tap()
 const opening=async()=>{
  await page.waitForFunction(()=>window.historyMusic&&document.querySelector('.reading h1'))
  assert.match(await page.locator('.reading h1').innerText(),/红军与白军/)
 }
 if(!server)await context.setOffline(true)
 await page.goto(base+'index.html#chapter/5',{waitUntil:'domcontentloaded'})
 await opening()
 if(server){
  await page.evaluate(()=>historyMusic.open())
  await tap('.gramOffline summary')
  await tap('[data-offline=save]')
  try{await page.locator('.gramOffline[data-ready=yes]').waitFor({state:'attached',timeout:120000})}
  catch(e){throw Error('离线保存超时 · '+await page.locator('.gramOffline').innerText(),{cause:e})}
  console.log('已保存离线读本，关闭 /book/ 服务器')
  await context.setOffline(true)
  server.close()
 }
 const reload=await page.reload({waitUntil:'domcontentloaded'})
 if(server)assert.ok(reload?.fromServiceWorker(),'第一卷未从离线缓存加载')
 await opening()
 assert.equal(await page.evaluate(()=>navigator.onLine),false)
 const longPage=await context.newPage()
 longPage.setDefaultTimeout(10000)
 longPage.on('pageerror',e=>errors.push(e.message))
 await longPage.goto(base+'data/turn/index.html')
 await longPage.waitForSelector('#modes')
 for(let i=0;i<6;i++){
  await longPage.locator('#print').evaluate(m=>m.decode())
  await longPage.click('#next')
 }
 await longPage.tap('[data-view="paths"]')
 await longPage.locator('.track summary').first().tap()
 await longPage.tap('#paths a[href="6.html#s5"]')
 await longPage.waitForSelector('#s5 .sectionMark')
 await longPage.tap('#s5 .sectionMark')
 await longPage.goto(base+'data/turn/index.html#marks')
 await longPage.waitForSelector('#marks a[href="6.html#s5"]')
 const ninth=[901,902,903,904,905],surveys=[41,42,43,44,45]
 for(const part of [...Array.from({length:40},(_,i)=>i+1),...ninth,...surveys,'archive']){
  const doc=await longPage.goto(base+'data/turn/'+part+'.html')
  if(server)assert.ok(doc.fromServiceWorker(),'档案长篇离线缓存 '+part)
  await longPage.waitForSelector(part==='archive'?'main li':'article section h2')
  if(part>=16){
   assert.equal(await longPage.getAttribute('body','data-story'),String(part))
   assert.equal(await longPage.locator('.chart').count(),2)
   assert.ok(await longPage.locator('.parallel').count()>=4)
   assert.ok(await longPage.locator('#bibliography li').count()>=(part>=36&&!surveys.includes(part)?35:30))
   const photos=longPage.locator('.hero img,.plate img')
   assert.equal(await photos.count(),2)
   await photos.evaluateAll(images=>Promise.all(images.map(img=>{img.loading='eager';return img.decode()})))
  }
 }
 await longPage.selectOption('select','voices4')
 assert.equal(await longPage.locator('li:visible strong:visible').count(),15)
 await longPage.selectOption('select','set4')
 await longPage.fill('input[type=search]','67042')
 await longPage.tap('[data-part="17"]:visible a[href="17.html#start"]')
 await longPage.waitForURL('**/17.html#start')
 await longPage.goto(base+'data/turn/archive.html#voices5')
 await longPage.waitForFunction(()=>document.querySelector('select')?.value==='voices5')
 assert.equal(await longPage.locator('li:visible strong:visible').count(),15)
 await longPage.fill('input[type=search]','里亚宾金')
 await longPage.tap('[data-part="22"]:visible a[href="22.html#s8"]')
 await longPage.waitForURL('**/22.html#s8')
 await longPage.tap('.tocLink')
 await longPage.tap('[data-story-view="records"]')
 await longPage.tap('#panelBody a[href="archive.html#set5"]')
 await longPage.waitForURL('**/archive.html#set5')
 await longPage.waitForFunction(()=>document.querySelector('select')?.value==='set5')
 for(let part=21;part<=25;part++)assert.ok(await longPage.locator('[data-part="'+part+'"]:visible').count()>=30)
 await longPage.check('input[type=checkbox]')
 await longPage.fill('input[type=search]','18768')
 await longPage.tap('[data-part="22"]:visible a[href="22.html#s1"]')
 await longPage.waitForURL('**/22.html#s1')
 await longPage.tap('header a[href$="volume-4.html#chapter/32"]')
 await longPage.waitForURL('**/volume-4.html#chapter/32')
 await longPage.waitForSelector('.turnIn a[href="data/turn/22.html"]')
 await longPage.tap('.turnIn a[href="data/turn/28.html"]')
 await longPage.waitForSelector('body[data-story="28"]')
 await longPage.tap('.tocLink')
 await longPage.tap('[data-story-view="records"]')
 await longPage.tap('#panelBody a[href="archive.html#voices6"]')
 await longPage.waitForURL('**/archive.html#voices6')
 await longPage.waitForFunction(()=>document.querySelector('select')?.value==='voices6')
 assert.equal(await longPage.locator('li:visible strong:visible').count(),15)
 await longPage.selectOption('select','set6')
 for(let part=26;part<=30;part++)assert.ok(await longPage.locator('[data-part="'+part+'"]:visible').count()>=35)
 await longPage.check('input[type=checkbox]')
 await longPage.fill('input[type=search]','26207')
 await longPage.tap('[data-part="28"]:visible a[href="28.html#s17"]')
 await longPage.waitForURL('**/28.html#s17')
 assert.ok((await longPage.locator('#s17').textContent()).includes('种薯'))
 await longPage.goto(base+'data/turn/guide7.html#rights')
 await longPage.waitForSelector('#rights:visible')
 await longPage.locator('.hero img').evaluate(m=>m.decode())
 await longPage.tap('#rights a[href="35.html#s21"]')
 await longPage.waitForSelector('#s21 .pathway')
 assert.ok((await longPage.locator('#s21').textContent()).includes('鲍里索格列布斯克区'))
 await longPage.goto(base+'data/turn/archive.html#voices7')
 await longPage.waitForFunction(()=>document.querySelector('select')?.value==='voices7')
 for(let part=31;part<=35;part++)assert.equal(await longPage.locator('[data-part="'+part+'"]:visible strong:visible').count(),4)
 await longPage.selectOption('select','set7')
 for(let part=31;part<=35;part++)assert.ok(await longPage.locator('[data-part="'+part+'"]:visible').count()>=35)
 await longPage.check('input[type=checkbox]')
 await longPage.fill('input[type=search]','69028')
 const entry=longPage.locator('[data-part="35"]:visible a[href^="35.html#"]').first()
 const section=await entry.getAttribute('href')
 await entry.tap()
 await longPage.waitForURL('**/'+section)
 await longPage.waitForSelector('body[data-story="35"]')
 await longPage.tap('header a[href$="volume-4.html#chapter/36"]')
 await longPage.waitForURL('**/volume-4.html#chapter/36')
 await longPage.tap('.turnIn a[href="data/turn/34.html"]')
 await longPage.waitForSelector('body[data-story="34"]')
 assert.ok((await longPage.locator('article').textContent()).includes('涅韦任'))
 const v5=await longPage.goto(base+'volume-5.html')
 if(server)assert.ok(v5.fromServiceWorker(),'第五卷未从离线缓存加载')
 await longPage.waitForSelector('.turnShelf[data-issue="9"]')
 await longPage.tap('.turnPrimary button')
 const selectIssue=async n=>{
  const picker=longPage.locator('.turnShelf select')
  if(await picker.isVisible())await picker.selectOption(String(n))
  else await longPage.tap('.turnShelf [data-turn-issue="'+n+'"]')
  await longPage.waitForSelector('.turnShelf[data-issue="'+n+'"]')
 }
 assert.equal(await longPage.locator('.turnShelf nav a:visible').count(),6)
 await selectIssue(8)
 await longPage.waitForSelector('.turnShelf a[href="data/turn/guide8.html"]')
 await longPage.locator('.turnShelf .turnCover').scrollIntoViewIfNeeded()
 await longPage.locator('.turnShelf .turnCover img:not([data-book-card])').evaluate(m=>m.decode())
 await longPage.tap('.turnShelf a[href="data/turn/guide8.html"]')
 await longPage.waitForURL('**/data/turn/guide8.html')
 await longPage.waitForSelector('#book li:visible')
 await longPage.locator('.hero img').evaluate(m=>m.decode())
 await longPage.tap('nav [href="#voice"]')
 await longPage.tap('#voice a[href="38.html#s1"]')
 await longPage.waitForSelector('#s1 .pathway')
 assert.ok((await longPage.locator('#s1').textContent()).includes('布图尔利诺夫卡'))
 await longPage.tap('#s1 .pathway summary')
 await longPage.tap('#s1 .pathway a[href="guide8.html#voice"]')
 await longPage.waitForSelector('#voice:visible')
 await longPage.tap('.research a[href="archive.html#voices8"]')
 await longPage.waitForFunction(()=>document.querySelector('select')?.value==='voices8')
 for(let part=36;part<=40;part++)assert.equal(await longPage.locator('[data-part="'+part+'"]:visible strong:visible').count(),4)
 await longPage.selectOption('select','set8')
 for(let part=36;part<=40;part++)assert.ok(await longPage.locator('[data-part="'+part+'"]:visible').count()>=35)
 await longPage.check('input[type=checkbox]')
 await longPage.fill('input[type=search]','18450')
 await longPage.tap('[data-part="38"]:visible a[href="38.html#start"]')
 await longPage.waitForURL('**/38.html#start')
 await longPage.tap('header a[href$="volume-5.html#chapter/38"]')
 await longPage.waitForURL('**/volume-5.html#chapter/38')
 await longPage.tap('.turnIn a[href="data/turn/37.html"]')
 await longPage.waitForSelector('body[data-story="37"]')
 assert.ok((await longPage.locator('article').textContent()).includes('布娃娃'))
 await longPage.goto(base+'data/turn/40.html')
 await longPage.tap('header a[href$="volume-5.html#chapter/39"]')
 await longPage.waitForURL('**/volume-5.html#chapter/39')
 await longPage.waitForSelector('.turnIn a[href="data/turn/40.html"]')
 await longPage.tap('#header [data-action="search"]')
 await longPage.tap('#panel [data-scope="all"]')
 await longPage.fill('#panel input','第八辑')
 await longPage.waitForSelector('#results a[href="data/turn/40.html"]')
 assert.equal(await longPage.locator('#results a[href^="data/turn/"]').count(),5)
 await longPage.fill('#panel input','第九辑')
 await longPage.waitForSelector('#results a[href="data/turn/905.html"]')
 assert.equal(await longPage.locator('#results a[href^="data/turn/"]').count(),6)
 await longPage.fill('#panel input','第十三辑')
 await longPage.waitForSelector('#results a[href="data/turn/45.html"]')
 for(const vol of [6,7]){
  const response=await longPage.goto(base+'volume-'+vol+'.html')
  if(server)assert.ok(response.fromServiceWorker(),'第'+vol+'卷未从离线缓存加载')
  await longPage.waitForSelector('.turnShelf[data-issue="'+(vol+4)+'"]')
  await longPage.tap('.turnPrimary button')
  await longPage.locator('.turnShelf .turnCover').scrollIntoViewIfNeeded()
  await longPage.locator('.turnShelf .turnCover img:not([data-book-card])').evaluate(m=>m.decode())
  assert.equal(await longPage.locator('.turnShelf nav a:visible').count(),1)
 }
 await selectIssue(9)
 await longPage.tap('.turnShelf a[href="data/turn/guide9.html"]')
 for(const n of [9,10,11,12,13,0]){
  if(n!==9){
   const doc=await longPage.goto(base+'data/turn/'+(n?'guide'+n:'overview')+'.html')
   if(server)assert.ok(doc.fromServiceWorker(),'缺离线导读 '+n)
  }
  await longPage.waitForSelector('#book li:visible')
  assert.equal(await longPage.locator('#book li:visible').count(),n===9||n===0?5:1)
  await longPage.locator('.hero img').evaluate(m=>m.decode())
  if(!n)continue
  await longPage.tap('.research a[href="archive.html#voices'+n+'"]')
  await longPage.waitForFunction(x=>document.querySelector('select')?.value==='voices'+x,n)
  const books=n===9?[...ninth,41]:[n+32]
  for(const part of books)assert.equal(await longPage.locator('[data-part="'+part+'"]:visible strong:visible').count(),4)
  await longPage.selectOption('select','set'+n)
  for(const part of books)assert.ok(await longPage.locator('[data-part="'+part+'"]:visible').count()>=30)
 }
 await longPage.goto(base+'data/turn/40.html')
 for(const id of [...ninth,42]){
  await longPage.tap('.next')
  await longPage.waitForSelector('body[data-story="'+id+'"]')
 }
 await longPage.goto(base+'data/turn/41.html')
 await longPage.tap('.next')
 await longPage.waitForSelector('body[data-story="42"]')
 await longPage.goto(base+'data/turn/45.html')
 await longPage.tap('.next')
 await longPage.waitForURL('**/volume-8.html#chapter/58')
 await longPage.waitForSelector('.turnIn a[href="data/turn/45.html"]')
 assert.equal(await longPage.evaluate(()=>navigator.onLine),false)
 await checkCompanion(longPage,base)
 await longPage.close()
 console.log('十三辑四十五篇档案长篇与五篇通读、第四至第十三辑图版、导读、证言、检索和主线回读均可断网使用')
 const smallPicker=await page.locator('.volumePicker').isVisible()
 if(smallPicker)await tap('.volumePicker')
 const [volume]=await Promise.all([
  page.waitForResponse(r=>r.request().isNavigationRequest()&&r.url().endsWith('/volume-4.html')),
  tap((smallPicker?'.dirVolumes a':'#header .switchVolume')+'[href="volume-4.html"]')
 ])
 if(server)assert.ok(volume.fromServiceWorker(),'第四卷未从离线缓存加载')
 await page.waitForFunction(()=>window.historyMusic&&document.querySelector('.fourthHero h1'))
 await page.evaluate(()=>historyMusic.open())
 await checkMusic(page,base,server)
 const map=await page.goto(base+'world.html#routes/harbin')
 if(server)assert.ok(map.fromServiceWorker(),'地图未从离线缓存加载')
 await tap('#atlasRoot [data-geo=follow]')
 assert.equal(await page.getAttribute('#atlasRoot','data-event'),'tokyo')
 await tap('#atlasRoot .geoLinks a')
 await tap('.geoPlaces [data-open-atlas=harbin]')
 await page.waitForSelector('#chapterMap[data-event=harbin] .geoPin')
 const battle=await page.goto(base+'volume-4.html#chapter/34/map/stalingrad/3')
 if(server)assert.ok(battle.fromServiceWorker(),'战役地图未从离线缓存加载')
 await tap('#campaignDesk [data-bt=next]')
 await tap('#campaignDesk .btPin')
 assert.equal(await page.getAttribute('#campaignDesk','data-phase'),'4')
 assert.ok(await page.locator('#campaignDesk .btBack').isVisible())
 const seventh=await page.goto(base+'volume-7.html#chapter/58',{waitUntil:'commit'})
 await page.waitForURL('**/volume-8.html#chapter/58')
 if(server)assert.ok(seventh.fromServiceWorker(),'终章未从离线缓存加载')
 await page.waitForSelector('[data-hours]',{state:'attached'})
 assert.equal(await page.innerText('main h1'),'谁能以劳动者的名义作决定')
 await page.goto(base+'volume-8.html#chapter/66')
 const eighth=await page.reload()
 if(server)assert.ok(eighth.fromServiceWorker(),'第八卷未从离线缓存加载')
 await page.waitForSelector('main .evidence8[data-eighth="66"]')
 assert.equal(await page.innerText('main h1'),'工龄比国家长')
 assert.deepEqual(errors,[])
 console.log(width+'px · '+(server?'子目录站点':'本机文件')+'断网刷新、跨卷、54 首曲目全部 137 个版本、切换进度、选段跳转、战役与事件地图通过')
}

;(async()=>{
 const args=process.argv.slice(2)
 const file=args.find(s=>s.startsWith('file:'))
 const width=Number(args.find(s=>s.startsWith('--width='))?.split('=')[1]||390)
 const server=file?null:await serve()
 let browser
 try{
  const base=file?new URL(file.endsWith('/')?file:file+'/').href:server.url
  browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome',args:['--autoplay-policy=user-gesture-required']})
  await check(browser,base,width,server)
 }finally{server?.close();await browser?.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
