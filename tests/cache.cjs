// 小型发布站，运行真实唱片机与 SW，模拟切换版本、断网和旧版离线包。
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const library=['data/songs.js','data/songs-civil.js','data/songs-build.js','data/songs-late.js','data/songs-vocal.js','music.js']
const site=Object.fromEntries(library.map(file=>[file,fs.readFileSync(path.join(root,file))]))
const edition=()=>Object.fromEntries(Object.keys(site).map(k=>[k,k==='data/read.txt'?version:'same']))
const sw=fs.readFileSync(path.join(root,'sw.js'))
const log=[]
let version='first', hold=false
site['index.html']=`<!doctype html><meta charset=utf-8><script>
window.readerRegistration=navigator.serviceWorker.register('sw.js',{scope:'./'})
window.historyVoices={stop(){}}
</script><body><main id="main"></main>${library.map(p=>'<script src="'+p+'"></script>').join('')}`
site['data/read.txt']='first'
site['data/unread.txt']='unread'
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
   res.writeHead(200,headers)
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
 const saved=(name,file,value)=>p.waitForFunction(async([cacheName,url,value])=>
    await (await caches.match(url,{cacheName}))?.text()===value,[name,base+file,value])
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
 // 让下次导航触发版本检查，避免等待真实的五分钟间隔。
 await context.serviceWorkers()[0].evaluate(()=>{const start=Date.now;Date.now=()=>start()+600000})
 site['data/read.txt']=version='second'
 log.length=0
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
 await p.waitForFunction(key=>caches.has(key).then(x=>!x),browse)
 assert.equal(await cached(archive,'data/read.txt'),'third')
 console.log('暂停与续存、整包增量更新、独立清理浏览缓存')
 // 旧版离线包的响应没有版本标记。联网读取新版，断网仍保留原副本。
 await p.evaluate(async([name,url])=>(await caches.open(name)).put(url,new Response('legacy')),[archive,base+'data/read.txt'])
 await context.setOffline(true)
 assert.deepEqual(await read('data/read.txt'),[200,'legacy'])
 await context.setOffline(false)
 assert.deepEqual(await read('data/read.txt'),[200,'third'])
 await saved(browse,'data/read.txt','third')
 await button('clear')
 await p.waitForFunction(key=>caches.has(key).then(x=>!x),archive)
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
