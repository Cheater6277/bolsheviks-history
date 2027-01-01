// 手机端冷启动回归。用浏览器路由模拟慢速、损坏和缺失的部署文件。
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const {resolve,extname,sep}=require('node:path')
const root=resolve(__dirname,'..')
const url='https://history.test/book/'
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'}
const cases=['index.html','volume-2.html#chapter/9','volume-3.html#chapter/18','volume-4.html#chapter/30',
 'volume-5.html#chapter/37','volume-6.html#chapter/44','volume-7.html#chapter/57','volume-8.html#chapter/66','people.html','world.html']
async function test(browser){
 const p=await browser.newPage({viewport:{width:365,height:768},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
 p.setDefaultTimeout(9000)
 const errors=[],requests=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 let issue='',faults=0,release
 const hold=new Promise(r=>{release=r})
 await p.route('**/*',async route=>{
  const path=route.request().url().slice(url.length).split('?')[0]
  const file=resolve(root,path)
  if(!file.startsWith(root+sep))return route.abort()
  requests.push(path)
  if(path.startsWith('data/boot/catalog-')){
   if(issue==='slow')await hold
   if(issue==='missing')return route.fulfill({status:404,body:'missing'})
   if(issue==='corrupt'&&!faults++)return route.fulfill({contentType:mime['.js'],body:'window.contaminated=true'})
  }
  if(issue==='loader'&&path.startsWith('data/boot/loader-'))return route.abort()
  if(issue==='raw'&&path==='data/sources.js')return route.abort()
  const body=await fs.readFile(file)
  return route.fulfill({body,contentType:mime[extname(path)]||'application/octet-stream'})
 })
 await p.addInitScript(()=>{
  localStorage.setItem('bolsheviks-v1-saved','{}')
  delete Object.hasOwn
  delete String.prototype.replaceAll
  delete Array.prototype.at
  delete Array.prototype.findLast
  delete Array.prototype.findLastIndex
  Object.defineProperty(navigator,'connection',{value:undefined})
 })
 const ready=async(mode='bundle')=>{
  await p.waitForFunction(()=>document.querySelector('#readerOpening').hidden&&document.querySelector('#readingStatus').hidden&&document.querySelector('main h1'))
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.readerMode),mode)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
  assert.deepEqual(errors,[])
 }
 for(const path of cases){
  requests.length=0
  await p.goto(url+path)
  await ready()
  assert.ok(!requests.some(n=>n.startsWith('assets/fonts/')))
  assert.ok(requests.filter(n=>/\.(js|css)$/.test(n)).length<=12,requests.join(' '))
 }
 console.log('八卷与两册在缺少新版方法、无网络提示的手机环境下均可读')
 const tap=selector=>p.locator(selector).first().tap()
 const expectChapter=async n=>{
  await p.waitForFunction(n=>!!window.CHAPTERS&&location.hash==='#chapter/'+n&&
   document.querySelector('.reading h1')?.textContent===window.CHAPTERS.find(c=>c.id===n).title,n)
  await ready()
 }
 await p.goto(url+'index.html#chapter/5')
 await expectChapter(5)
 for(const n of [6,7]){
  await tap('.pageTurns a[href="#chapter/'+n+'"]')
  await expectChapter(n)
 }
 for(const n of [1,6,7,5]){
  await tap('#readDock [data-action=toc]')
  await tap('#panel a[href="#chapter/'+n+'"]')
  await expectChapter(n)
 }
 await tap('.endNav a[href="#chapter/6"]')
 await expectChapter(6)
 const volume=async file=>{
  await tap('.volumePicker')
  await Promise.all([p.waitForURL('**/'+file+'.html**',{waitUntil:'domcontentloaded'}),tap('.dirVolumes a[href="'+file+'.html"]')])
  await ready()
  await p.waitForSelector('main .hero h1')
 }
 for(const name of ['volume-5','volume-6','volume-7','index'])await volume(name)
 await p.goto(url+'volume-5.html#chapter/43')
 await expectChapter(43)
 await tap('.pageTurns a[href="volume-6.html#chapter/44"]')
 await expectChapter(44)
 await p.goto(url+'volume-6.html#chapter/50')
 await expectChapter(50)
 await tap('.endNav a[href="volume-7.html#chapter/51"]')
 await expectChapter(51)
 console.log('第一卷第 5→6→7 章、目录 1/6/7 章和第五卷至第七卷跨卷上下翻章通过')
 await p.goto(url+'data/text/book-1.html#chapter-5')
 await tap('#chapter-5 nav a[href="book-1.html#chapter-6"]')
 await p.waitForSelector('#chapter-6:target')
 assert.match(await p.innerText('#chapter-6 h2'),/坦波夫/)
 assert.equal(await p.locator('script').count(),0)
 issue='slow'
 await p.goto(url+'index.html#chapter/5',{waitUntil:'domcontentloaded'})
 await p.locator('#readerOpening b').waitFor()
 assert.match(await p.innerText('#readerOpening b'),/红军与白军/)
 assert.ok((await p.innerText('#readerOpening p')).length>35)
 assert.equal(await p.locator('main h1').count(),0)
 release()
 await ready()
 issue='corrupt'
 await p.goto(url+'index.html?once#chapter/5')
 await ready()
 assert.equal(faults,2)
 assert.equal(await p.evaluate(()=>window.contaminated),undefined)
 issue='missing'
 await p.goto(url+'volume-7.html#chapter/57')
 await ready('files')
 assert.match(await p.innerText('main h1'),/干部的任期与工人的代表/)
 issue='loader'
 await p.goto(url+'index.html')
 await ready()
 console.log('慢网先读导语，损坏分包校验重试，缺失分包及加载器回退通过')
 issue='raw'
 await p.goto(url+'index.html?basic=1')
 await p.locator('#readingStatus:not(.booting) button').waitFor()
 assert.ok(await p.locator('#readerOpening').isVisible())
 assert.equal(await p.locator('#readingStatus').isVisible(),true)
 issue=''
 await p.locator('#readingStatus button').tap()
 await p.waitForSelector('main h1')
 assert.ok(await p.locator('#readerOpening').isHidden())
 assert.deepEqual(errors,[])
 console.log('原文件故障时保留重试入口，恢复网络后可以继续阅读')
 await p.goto(url+'index.html#chapter/5')
 await expectChapter(5)
 await p.evaluate(()=>{window.readingNotes.attach=()=>{throw Error('模拟失效注释')}})
 await tap('.pageTurns a[href="#chapter/6"]')
 await p.waitForURL(url+'data/text/book-1.html#chapter-6')
 assert.match(await p.innerText('#chapter-6 h2'),/坦波夫/)
 console.log('目标章节渲染中断时，自动进入对应文字版')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{await test(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
