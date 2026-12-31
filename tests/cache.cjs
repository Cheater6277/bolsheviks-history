// 小型发布站，运行真实唱片机与 SW，模拟切换版本、断网和旧版离线包。
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const library=['data/songs.js','data/songs-civil.js','data/songs-build.js','data/songs-late.js','data/songs-vocal.js','music.js']
const site=Object.fromEntries(library.map(file=>[file,fs.readFileSync(path.join(root,file))]))
const hash=payload=>require('node:crypto').createHash('sha256').update(payload).digest('hex').slice(0,12)
const edition=()=>Object.fromEntries(Object.keys(site).map(k=>[k,k.endsWith('.html')?hash(site[k]):k==='data/read.txt'?version:k.includes('probe')&&version==='first'?'first':'same']))
const sw=fs.readFileSync(path.join(root,'sw.js'))
const log=[]
let version='first', hold=false, blockBundle
site['index.html']=`<!doctype html><meta charset=utf-8><script>
window.readerRegistration=navigator.serviceWorker.register('sw.js',{scope:'./'})
window.historyVoices={stop(){}}
</script><body><main id="main"></main>${library.map(p=>'<script src="'+p+'"></script>').join('')}`
site['data/read.txt']='first'
site['data/unread.txt']='unread'
const pack=v=>'data/boot/probe-'+v.repeat(12)+'.js'
function release(v){
 site['probe.html']=`<!doctype html><template id="readingBundles"><script src="${pack(v==='first'?'a':'b')}"></script></template><script>
  window.htmlVersion='${v}'
  setTimeout(()=>{
    const el=document.createElement('script')
    el.onload=()=>navigator.serviceWorker.controller.postMessage({type:'reader-seed',urls:[]})
    el.src='data/probe.js'
    document.head.append(el)
  },400)
 </script>`
 site['data/probe.js']=`window.jsVersion='${v}'`
}
release('first')
site[pack('a')]='void 1'
site['assets/song.mp3']='0123456789'
for(let i=0;i<9;i++) site['data/extra'+i+'.txt']='extra'
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0].slice('/book/'.length)
 const data=file==='sw.js'?sw:file==='data/edition.json'?JSON.stringify(edition()):site[file]
 if(!data){res.writeHead(404);res.end();return}
 log.push(file)
 const type=file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':file.endsWith('.mp3')?'audio/mpeg':'text/plain'
 const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
 const headers={'Content-Type':type,'Cache-Control':'public, max-age=600'}
 if(range){
   const from=+range[1],to=range[2]?+range[2]:data.length-1
   headers['Content-Range']='bytes '+from+'-'+to+'/'+data.length
   res.writeHead(206,headers)
   res.end(data.slice(from,to+1))
 }else{
   if(blockBundle&&file===pack('b')){res.writeHead(503).end('unavailable',blockBundle);return}
   res.writeHead(200,headers)
   if(hold&&file==='data/probe.js'){res.write('window.');return}
   if(hold&&file.startsWith('data/extra'))setTimeout(()=>res.end(data),800)
   else res.end(data)
 }
})

async function run(browser,base){
 const p=await browser.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true})
 const context=p.context(),errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('dialog',d=>d.accept())
 p.setDefaultTimeout(10000)
 const archive='reader:'+base,browse='reader-browse:'+base
 const read=(url,range)=>p.evaluate(async([url,range])=>{
   const r=await fetch(url,{headers:range?{Range:range}:{}})
   return [r.status,await r.text()]
 },[url,range])
 const cached=(name,file)=>p.evaluate(async([cacheName,url])=>(await caches.match(url,{cacheName}))?.text(),[name,base+file])
 // 缓存查询返回 Promise，须等查询的值匹配后再进入下一次断网或导航。
 const waitForCache=async (readValue,expected,description)=>{
   const deadline=Date.now()+10000
   let value
   do{
     value=await readValue()
     if(value===expected)return
     await new Promise(resolve=>setTimeout(resolve,40))
   }while(Date.now()<deadline)
   assert.equal(value,expected,description)
 }
 const saved=(name,file,value)=>waitForCache(()=>cached(name,file),value,'缓存写入超时 '+file)
 const cleared=name=>waitForCache(()=>p.evaluate(key=>caches.has(key),name),false,'缓存清理超时 '+name)
 const open=async()=>{
   await p.evaluate(()=>historyMusic.open())
   await p.locator('.gramOffline summary').tap()
   await p.waitForSelector('[data-offline=browse]:visible')
 }
 const button=key=>p.locator('[data-offline='+key+']').tap()
 const ready=()=>p.waitForSelector('.gramOffline[data-ready=yes]')
 const go=async()=>{
   await p.goto(base+'index.html')
   await p.waitForFunction(()=>document.documentElement.dataset.readerCache==='ready')
   await saved(browse,'data/edition.json',JSON.stringify(edition()))
 }
 await go()
 assert.equal(await cached(browse,'data/unread.txt'),undefined)
 assert.deepEqual(await read('data/read.txt'),[200,'first'])
 await saved(browse,'data/read.txt','first')
 assert.deepEqual(await read('assets/song.mp3','bytes=2-3'),[206,'23'])
 assert.equal(await cached(browse,'assets/song.mp3'),undefined)
 assert.deepEqual(await read('assets/song.mp3','bytes=0-'),[206,'0123456789'])
 await saved(browse,'assets/song.mp3','0123456789')
 await context.setOffline(true)
 assert.deepEqual(await read('assets/song.mp3','bytes=6-8'),[206,'678'])
 await context.setOffline(false)
 // 模拟已读完一章，隔天自动更新恰好发生在加载 HTML 与加载 JS 之间。
 for(const file of ['probe.html','data/probe.js',pack('a')]){
   await read(file)
   await saved(browse,file,site[file])
 }
 // 让下次导航触发版本检查，避免等待真实的五分钟间隔。
 await context.serviceWorkers()[0].evaluate(()=>{const start=Date.now;Date.now=()=>start()+600000})
 site['data/read.txt']=version='second'
 release('second')
 delete site[pack('a')]
 site[pack('b')]='void 2'
 log.length=0
 // CDN 分包尚未同步，第一次升级失败；旧 HTML 与旧脚本应继续配套。
 const refused=new Promise(resolve=>{blockBundle=resolve})
 await p.goto(base+'probe.html')
 await p.waitForFunction(()=>window.jsVersion)
 assert.ok(await p.evaluate(()=>window.htmlVersion===window.jsVersion),
   '同一次导航加载了不同版本的 HTML 和 JS · '+(await p.evaluate(()=>[window.htmlVersion,window.jsVersion])))
 await Promise.race([refused,new Promise((_,reject)=>setTimeout(()=>reject(Error('未请求已读分包')),5000).unref())])
 blockBundle=null
 assert.equal(await cached(browse,'data/probe.js'),"window.jsVersion='first'")
 assert.equal(await cached(browse,pack('a')),'void 1')
 await p.reload()
 await p.waitForFunction(()=>window.jsVersion)
 assert.deepEqual(await p.evaluate(()=>[window.htmlVersion,window.jsVersion]),['first','first'])
 await saved(browse,'data/edition.json',JSON.stringify(edition()))
 assert.equal(await cached(browse,pack('b')),'void 2','升级后不能让读者断网时丢失已读分包')
 await context.setOffline(true)
 await p.reload()
 await p.waitForFunction(()=>window.jsVersion)
 assert.deepEqual(await p.evaluate(()=>[window.htmlVersion,window.jsVersion]),['second','second'])
 await context.setOffline(false)
 // 服务端返回过损坏的分包。加载器明确要求重拉时，不应重复返回同一条缓存。
 await p.evaluate(async([name,url])=>(await caches.open(name)).put(url,new Response('broken')),[browse,base+pack('b')])
 assert.equal(await p.evaluate(async url=>(await fetch(url,{cache:'reload'})).text(),base+pack('b')),'void 2')
 await saved(browse,pack('b'),'void 2')
 // 上一次更新只写入了清单，或本地清单丢失。即使清单声称版本正确，也要核对入口。
 for(const removeManifest of [false,true]){
   await p.evaluate(async([name,base,remove])=>{
     const cache=await caches.open(name)
     await cache.put(base+'probe.html',new Response('stale page'))
     if(remove)await cache.delete(base+'data/edition.json')
   },[browse,base,removeManifest])
   await context.serviceWorkers()[0].evaluate(()=>{const start=Date.now;Date.now=()=>start()+600000})
   await go()
   await saved(browse,'probe.html',site['probe.html'])
 }
 console.log('慢速启动同次导航版本一致，分包失败时保留旧版，清单错配或丢失时修复旧入口')
 await go()
 assert.deepEqual(await read('data/read.txt'),[200,'second'])
 assert.ok(!log.includes('data/unread.txt')&&!log.includes('assets/song.mp3'))
 console.log('按需更新已读文件，部分音频不会入库，完整曲目可离线拖动')
 await open()
 hold=true
 await button('save')
 await saved(archive,'data/unread.txt','unread')
 await button('pause')
 await p.waitForSelector('[data-offline=save]:enabled')
 hold=false
 log.length=0
 await button('save')
 await ready()
 assert.ok(!log.includes('data/unread.txt'),'暂停后重新下载了已保存的文件')
 log.length=0
 await button('save')
 await ready()
 assert.deepEqual(log.filter(p=>p!=='data/edition.json'&&p!=='sw.js'),[])
 site['data/read.txt']=version='third'
 log.length=0
 await button('save')
 await ready()
 await saved(browse,'data/read.txt','third')
 assert.deepEqual(log.filter(p=>p!=='data/edition.json'&&p!=='sw.js'),['data/read.txt'])
 await button('browse')
 await cleared(browse)
 assert.equal(await cached(archive,'data/read.txt'),'third')
 console.log('暂停与续存、整包增量更新、独立清理浏览缓存')
 // 旧版离线包的响应没有版本标记。联网读取新版，断网仍保留原副本。
 await p.evaluate(async([name,url])=>(await caches.open(name)).put(url,new Response('legacy')),[archive,base+'data/read.txt'])
 await context.setOffline(true)
 assert.deepEqual(await read('data/read.txt'),[200,'legacy'])
 await context.setOffline(false)
 assert.deepEqual(await read('data/read.txt'),[200,'third'])
 await saved(browse,'data/read.txt','third')
 // 旧离线版有可用脚本，网络在响应头与脚本正文之间断开，浏览器尚未报错。
 await p.evaluate(async([name,url])=>(await caches.open(name)).put(url,new Response('old script')),[archive,base+'data/probe.js'])
 hold=true
 try{
   const result=await Promise.race([read('data/probe.js'),new Promise(resolve=>setTimeout(()=>resolve('timeout'),3500).unref())])
   assert.deepEqual(result,[200,'old script'],'弱网下应及时回退到已保存的脚本')
 }finally{hold=false}
 await button('clear')
 await cleared(archive)
 assert.equal(await cached(browse,'data/read.txt'),'third')
 assert.deepEqual(errors,[])
 console.log('旧整包断网回退、联网升级、删除整包后保留已读文件')
}

;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({channel:'chrome'})
 try{await run(browser,'http://127.0.0.1:'+server.address().port+'/book/')}
 finally{await browser.close();server.close();server.closeAllConnections()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
