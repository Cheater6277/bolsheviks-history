// node tests/performance.cjs [--baseline [unpacked-book-path]] [--3g] [--verbose]
// 390px 手机视口。不滚动，统计服务器实际发送的未压缩响应体。
// 重访和断网前清空普通 HTTP 缓存，单独测试 Service Worker 的按需缓存。
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {readFile}=require('node:fs/promises')
const {resolve,sep,extname}=require('node:path')
const http=require('node:http')

const flags=process.argv.slice(2)
const baseline=flags.includes('--baseline')
const verbose=flags.includes('--verbose')
const weak=flags.includes('--3g')
const root=resolve(baseline&&flags.find(a=>!a.startsWith('--'))||__dirname+'/..')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
 '.mp3':'audio/mpeg','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml',
 '.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.mid':'audio/midi','.txt':'text/plain'}
const routes=['index.html','index.html#chapter/5','volume-4.html#chapter/30',
 'volume-6.html#chapter/49','volume-7.html#chapter/58','people.html','world.html']
const mobile={viewport:{width:390,height:820},isMobile:true,hasTouch:true,reducedMotion:'reduce'}

// 固定网络提示，避免本机 Chrome 将上一次读图耗时误当成下一页的网络状况。
// 此处仅模拟浏览器提供给页面的网络类型。图片延迟另由 slowStart 检查。
async function profile(page,slow){
 await page.addInitScript(is3g=>{
  Object.defineProperty(navigator,'connection',{value:{
   effectiveType:is3g?'3g':'4g',downlink:is3g?1:10,saveData:false
  }})
 },slow)
}

async function serve(log,gate){
 const server=http.createServer(async(req,res)=>{
  try{
   const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
   const name=path.slice('/book/'.length)||'index.html'
   const file=resolve(root,name)
   if(!path.startsWith('/book/')||!file.startsWith(root+sep)||! /^(?:assets\/|data\/|[^/\\]+\.(?:html|css|js|json)$)/.test(name))throw Error()
   const bytes=await readFile(file)
   const type=types[extname(file)]||'application/octet-stream'
   log.push({name,type,bytes:bytes.length})
   if(gate&&/^(image|font)\//.test(type))await gate
   res.writeHead(200,{'Content-Type':type,'Content-Length':bytes.length,
    'Cache-Control':name==='sw.js'?'no-store':'public, max-age=600'})
   res.end(bytes)
  }catch{res.writeHead(404).end()}
 })
 await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
 return {url:'http://127.0.0.1:'+server.address().port+'/book/',
  close(){if(server.listening){server.close();server.closeAllConnections()}}}
}

function report(log,label){
 const sum=re=>log.filter(r=>re.test(r.type)).reduce((a,r)=>a+r.bytes,0)
 const stats={requests:log.length,total:sum(/./),scripts:sum(/javascript/),style:sum(/css/),
  fonts:sum(/^font/),images:sum(/^image/),audio:sum(/^audio/)}
 console.log(label,JSON.stringify(stats))
 if(verbose){
  console.log('largest',log.slice().sort((a,b)=>b.bytes-a.bytes).slice(0,6).map(r=>r.name+' '+r.bytes).join(', '))
  console.log('images',log.filter(r=>r.type.startsWith('image/')).map(r=>r.name).join(', '))
 }
 return stats
}

// 每条路线使用全新来源，避免上一条路线为下一项测量提前下载公共资源。
async function check(browser,route){
 const log=[],errors=[]
 const context=await browser.newContext(mobile)
 const p=await context.newPage()
 await profile(p,weak)
 const cdp=await context.newCDPSession(p)
 const server=await serve(log)
 const chapter=route.includes('#chapter/')
 const selector=chapter?'.reading h1':'main h1'
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message))
 let title
 const visit=async label=>{
  const cold=label==='cold'
  if(!cold)await cdp.send('Network.clearBrowserCache')
  log.length=0
  const res=cold?await p.goto(server.url+route):await p.reload()
  assert.equal(res.status(),200)
  await p.waitForLoadState('networkidle')
  await p.waitForSelector(selector)
  if(chapter)await p.waitForSelector('.reading .prose p')
  const current=await p.innerText(selector)
  if(cold){
   title=current
   if(!baseline)await p.waitForFunction(()=>document.documentElement.dataset.readerCache==='ready')
  }
  assert.equal(current,title)
  if(chapter)await p.waitForFunction(()=>{
   const img=document.querySelector('.readHead img')
   return img?.complete&&img.naturalWidth>0
  })
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForLoadState('networkidle')
  assert.deepEqual(errors,[])
  if(!baseline)assert.ok(!log.some(r=>r.name==='offline.json'),'普通浏览不应启动整本离线保存')
  if(!cold&&!baseline)assert.ok(res.fromServiceWorker(),route+' 没有通过 Service Worker 加载')
  return report(log,route+' '+label)
 }
 try{
  const cold=await visit('cold')
  const repeat=await visit('repeat')
  if(!baseline){
   if(weak)assert.equal(cold.fonts,0,'3G 提示下不应下载字体')
   assert.equal(cold.audio,0,'未播放时不要下载音频')
   assert.equal(repeat.images,0,'重访重复下载了图片')
   assert.equal(repeat.fonts,0,'重访重复下载了字体')
   assert.ok(repeat.total<cold.total*.15,'重访仍下载超过首访 15% 的数据')
   if(chapter){
    await context.setOffline(true)
    server.close()
    const offline=await visit('offline')
    assert.equal(offline.total,0)
    if(route==='index.html#chapter/5'){
     // A failed, never-cached map must not render a blank page or trap the reader.
     await p.goto(server.url+'index.html#chapter/5/map/east/1')
     await p.waitForSelector('#readingStatus button:text("读正文")')
     assert.equal(await p.innerText(selector),title)
     await p.tap('#readingStatus button:text("读正文")')
     await p.waitForFunction(()=>location.hash==='#chapter/5'&&document.querySelector('#readingStatus').hidden)
     assert.deepEqual(errors,[])
    }
   }
  }
 }catch(e){console.error('加载测试失败',route,log.map(r=>r.name).join(' '),...errors);throw e}
 finally{await context.close();server.close()}
}

// Simulate a browser without mobile data hints and verify the manual preference across books.
async function networkSettings(browser){
 const log=[],errors=[]
 const server=await serve(log)
 const page=await browser.newPage(mobile)
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(7500)
 await profile(page,false)
 try{
  await page.goto(server.url+'index.html#chapter/5')
  await page.tap('[data-action="typeset"]:visible')
  await page.tap('[data-light="1"]')
  assert.equal(await page.getAttribute('[data-light="1"]','aria-pressed'),'true')
  await page.tap('[data-cache-link]')
  await page.waitForSelector('.gramOffline[open] [data-offline="save"]')
  for(const file of ['people.html','world.html']){
   log.length=0
   await page.goto(server.url+file)
   await page.tap('[data-action="type"]')
   await page.waitForSelector('[data-light="1"][aria-pressed="true"]')
   assert.equal(await page.evaluate(()=>readerNetwork.limited),true)
   assert.ok(!log.some(r=>r.name.startsWith('assets/fonts/')||r.type.startsWith('audio/')))
   assert.ok(await page.evaluate(()=>{const p=document.querySelector('#panel');return p.scrollWidth<=p.clientWidth+1}))
  }
  await page.tap('[data-light="0"]')
  await page.reload()
  assert.equal(await page.evaluate(()=>readerNetwork.limited),false)
  assert.deepEqual(errors,[])
  console.log('跨册手动省流、恢复自动与缓存面板通过')
 }finally{await page.context().close();server.close()}
}

// 模拟手机残留着错误入口和一段损坏的脚本。URL 加普通查询串仍会命中坏入口。
async function repairEntry(browser){
 const server=await serve([])
 const page=await browser.newPage(mobile)
 page.setDefaultTimeout(10000)
 try{
  await page.goto(server.url+'index.html#chapter/5')
  await page.waitForFunction(()=>document.documentElement.dataset.readerCache==='ready')
  await page.waitForLoadState('networkidle')
  const marker=await page.evaluate(async base=>{
   const bucket=await caches.open('reader-browse:'+base)
   const bundle=document.querySelector('#readingBundles').content.querySelector('[data-file$=".js"]').dataset.file
   const archive=await caches.open('reader:'+base)
   await archive.put(base+'assets/music/test.mp3',new Response('music'))
   localStorage.setItem('test-mark','kept')
   await bucket.put(base+'index.html',new Response('stale',{headers:{'Content-Type':'text/html'}}))
   await bucket.put(base+bundle,new Response('broken'))
   return bundle
  },server.url)
  await page.goto(server.url+'index.html?reload#chapter/6')
  assert.equal(await page.innerText('body'),'stale')
  const repair=server.url+'data/refresh.html?book=1#chapter/6'
  // 一次中断后入口不能提前切换，恢复网络可原地重试。
  await page.route('**/'+marker,r=>r.abort())
  await page.goto(repair)
  await page.waitForSelector('#retry:visible')
  assert.equal(await page.evaluate(async base=>(await caches.match(base+'index.html')).text(),server.url),'stale')
  await page.unroute('**/'+marker)
  await page.tap('#retry')
  await page.waitForURL(server.url+'index.html#chapter/6')
  await page.waitForSelector('.reading h1')
  assert.match(await page.innerText('.reading h1'),/坦波夫/)
  assert.deepEqual(await page.evaluate(async base=>[document.documentElement.dataset.readerMode,
    localStorage.getItem('test-mark'),await (await caches.match(base+'assets/music/test.mp3')).text()],server.url),['bundle','kept','music'])
  await page.context().setOffline(true)
  await page.reload()
  await page.tap('.pageTurns a[href="#chapter/7"]')
  await page.waitForFunction(()=>document.querySelector('.reading h1').textContent===window.CHAPTERS[6].title)
  console.log('损坏缓存修复中断后重试、保留本地数据、离线续读第六至第七章通过')
 }finally{await page.context().close();server.close()}
}

// 只让脚本、正文和样式正常返回。图片和字体被挂起时，正文应能先读。
async function slowStart(browser){
 let release
 const gate=new Promise(ok=>{release=ok})
 const log=[]
 const server=await serve(log,gate)
 const p=await browser.newPage(mobile)
 await profile(p,true)
 p.setDefaultTimeout(10000)
 try{
  await p.goto(server.url+'index.html#chapter/5',{waitUntil:'commit'})
  await p.waitForSelector('.reading .prose p')
  assert.match(await p.innerText('.reading h1'),/红军与白军/)
  assert.equal(await p.locator('.readHead img').first().evaluate(el=>el.naturalWidth),0,'题图应当仍在等待网络')
  release()
  await p.waitForFunction(()=>document.querySelector('.readHead img')?.naturalWidth>0)
  await p.waitForLoadState('networkidle')
  assert.ok(!log.some(r=>r.name.startsWith('assets/fonts/')),'3G 提示下不应下载字体和字体样式')
  console.log('弱网 · 未收到图片和字体时正文可读，网络恢复后题图正常')
 }finally{release();await p.context().close();server.close()}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const route of routes)await check(browser,route)
  if(!baseline)await slowStart(browser)
  if(!baseline&&!weak)await networkSettings(browser)
  if(!baseline&&!weak)await repairEntry(browser)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
