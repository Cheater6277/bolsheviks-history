// 两种缓存独立于书签。自动缓存只收录实际浏览的内容，整书由读者明确选择。
const base = self.registration.scope
const archive = 'reader:' + base
const browse = 'reader-browse:' + base
const metadata = base + 'data/edition.json'
const match = (cacheName, url) => caches.match(url, {cacheName, ignoreVary:true})
const allowed = path => /^(?:assets\/|data\/|[\w-]+\.(?:html|js|css)$)/.test(path)
const localPath = url => url.startsWith(base) ? url.slice(base.length).split(/[?#]/)[0] || 'index.html' : ''
const valid = response => response?.status===200 && !response.redirected
const ignore = () => {}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

// 新旧页面使用相同 URL。先从本地打开书，再用小清单在后台更新改过的已读文件。
// 以已读页面为准。新增的指纹分包在旧清单中没有同名 URL，必须与 HTML 一起更新。
let checking, checkedAt = 0, current
const pack = /data\/boot\/[a-z0-9-]+-[a-f0-9]{12}\.(?:css|js)/g
// 旧版可能只写入了版本清单，浏览缓存中的正文入口却仍然是上版。
async function samePage(html,revision){
  if (!/^[a-f0-9]{12}$/.test(revision)) return true
  const data = new TextEncoder().encode(html.replace(/\r\n/g,'\n'))
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',data))
  return Array.from(hash.slice(0,6),n=>n.toString(16).padStart(2,'0')).join('')===revision
}
async function refresh(cache,changes,next){
  const pages = [], files = new Set()
  for (const url of changes) {
    if (!url.endsWith('.html')) {
      files.add(url)
      continue
    }
    const res = await fetch(url,{cache:'reload',priority:'low'})
    if (!valid(res)) throw Error('edition page')
    const html = await res.clone().text()
    if (!await samePage(html,next[localPath(url)])) throw Error('edition mismatch')
    for (const path of html.match(pack)||[]) {
      if (!next[path]) throw Error('edition bundle')
      const target = base+path
      if (!files.has(target) && !await cache.match(target,{ignoreVary:true}) && !await match(archive,target)) files.add(target)
    }
    pages.push([url,res])
  }
  // 所有新依赖下载成功后才切换入口。遇到 404 或网络中断时，旧入口和分包仍能使用。
  if (files.size) await cache.addAll([...files].map(url=>new Request(url,{cache:'reload',priority:'low'})))
  for (const [url,res] of pages) await cache.put(url,res)
}
async function updateEdition(fromArchive){
  let next = fromArchive
  if (!next) {
    const res = await fetch(metadata,{cache:'no-cache',priority:'low'})
    if (!valid(res)) throw Error('edition')
    next = await res.json()
  }
  if (!next['index.html'] || !next['music.js']) throw Error('edition')
  const cache = await caches.open(browse)
  const saved = await cache.match(metadata)
  const prev = saved ? await saved.json().catch(()=>null) : null
  const changed = JSON.stringify(prev)!==JSON.stringify(next)
  const changes = [], removed = []
  // 只核对本机已读的入口，不重取图片、音乐或未打开过的书。
  for (const {url} of await cache.keys()) {
    if (url===metadata) continue
    const path = localPath(url)
    if (next[path] && /^(?:data\/turn\/)?[\w-]+\.html$/.test(path)) {
      const copy = await cache.match(url,{ignoreVary:true})
      if (copy && !await samePage(await copy.text(),next[path])) {
        changes.push(url)
        continue
      }
    }
    if (!changed || (!prev && !fromArchive)) continue
    if (!next[path]) {
      // 已打开的另一页可能还在读取上一版分包。延后一个版本再回收。
      if (!path.startsWith('data/boot/') || !prev?.[path]) removed.push(url)
    } else if (prev?.[path] !== next[path]) changes.push(url)
  }
  if (fromArchive) {
    // 刚刚完整保存的文件已有副本。只替换浏览缓存里已经过时的条目。
    for (const url of changes) {
      const fresh = await match(archive,url)
      if (fresh?.headers.get('X-Reader-Rev')!==next[localPath(url)]) return
      await cache.put(url,fresh)
    }
  } else if (changes.length) await refresh(cache,changes,next)
  await Promise.all(removed.map(url=>cache.delete(url)))
  await cache.put(metadata,new Response(JSON.stringify(next),{headers:{'Content-Type':'application/json'}}))
  current = next
}
function checkEdition(){
  if (checking) return checking
  if (Date.now()-checkedAt < 5*60*1000) return Promise.resolve()
  checking = updateEdition().then(()=>{checkedAt=Date.now()}).catch(ignore).finally(()=>{checking=null})
  return checking
}

// 首次安装前下载的页面、样式表和字体不会经过 fetch 事件。从 HTTP 缓存补齐它们。
// 只有样式与页面在本机无副本时可以补取，绝不为填缓存重复下载图片、字体、音乐。
async function seed(urls){
  const cache = await caches.open(browse)
  const pending = [...new Set(urls)]
  async function store(){
    while (pending.length) {
      const url = pending.shift()
      const path = localPath(url)
      if (!allowed(path) || url===metadata || /\.(mp3|mid)$/i.test(path)) continue
      const target = base + path
      try {
        if (await cache.match(target) || await match(archive,target)) continue
        let file
        try { file = await fetch(url,{cache:'only-if-cached',mode:'same-origin'}) } catch {}
        if (!valid(file) && /\.(html|css)$/.test(path)) {
          file = await fetch(url,{cache:'force-cache',priority:'low'})
        }
        if (valid(file)) await cache.put(target,file)
      } catch {}
    }
  }
  await Promise.all(Array.from({length:4},store))
}
self.addEventListener('message',event=>{
  if (event.data?.type==='reader-saved') {
    event.waitUntil(Promise.resolve(checking).then(()=>updateEdition(event.data.edition)).catch(ignore))
  } else if (event.data?.type==='reader-seed') {
    // 读本与地图都在 load 后发送。旧 HTML 的启动脚本执行完毕再换版，避免同页跨版本。
    finishNavigation(event.source?.id)
    event.waitUntil(seed(event.data.urls).catch(ignore).then(()=>{
      event.source?.postMessage({type:'reader-ready'})
      return checkEdition()
    }))
  }
})

// Safari 和 Chrome 播放或拖动进度条时会发起单段字节请求。
async function mediaRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || !(match[1] || match[2])) return response
  const body = await response.blob()
  const size = body.size
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  if (start > end) return new Response(null, {status:416, headers:{'Content-Range':'bytes */' + size}})
  return new Response(body.slice(start, end + 1), {status:206, headers:{
    'Content-Type':response.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range':`bytes ${start}-${end}/${size}`,
    'Content-Length':String(end - start + 1), 'Accept-Ranges':'bytes'
  }})
}

// 只随播放器往前读。切歌、跳转或中途断网时丢弃片段，不另开请求去补整首。
function saveTrack(event,file,url){
  const headers = new Headers(file.headers)
  const span = /^bytes 0-(\d+)\/(\d+)$/.exec(headers.get('Content-Range'))
  const length = span ? +span[2] : +headers.get('Content-Length')
  if (!file.body || file.redirected || !length || length>8*1024*1024 ||
      !(file.status===200 || (file.status===206 && span && +span[1]+1===length))) return file
  headers.delete('Content-Range')
  const reader = file.body.getReader(), chunks = []
  let finish
  event.waitUntil(new Promise(resolve=>{ finish=resolve }).catch(ignore))
  const stream = new ReadableStream({
    async pull(controller){
      try {
        const {done,value} = await reader.read()
        if (!done) {
          chunks.push(value)
          controller.enqueue(value)
          return
        }
        controller.close()
        const body = new Blob(chunks)
        finish(body.size===length ? caches.open(browse).then(c=>c.put(url,new Response(body,{headers}))) : null)
      } catch(err) {finish();controller.error(err)}
    },
    cancel(reason){finish();return reader.cancel(reason)}
  })
  return new Response(stream,{status:file.status,headers:file.headers})
}

// 脚本出错、旧页没有发送 reader-seed 时，仍需在后台重试更新以便下一次进入能恢复。
const pending = new Map()
function finishNavigation(id){
  pending.get(id)?.()
}
function awaitPage(event){
  const id = event.resultingClientId
  return new Promise(resolve=>{
    const timer = setTimeout(()=>done(true),15000)
    function done(recover=false){
      clearTimeout(timer)
      pending.delete(id)
      resolve(recover?checkEdition():undefined)
    }
    if(id) pending.set(id,done)
  })
}

// 无线信号消失后 fetch 可能几分钟才报错。已有本地副本时只给新版脚本一小段时间。
async function fetchOrUseSaved(req,path,fallback){
  if (!fallback) return fetch(req)
  if (!/\.(?:html|css|js)$/.test(path)) return fetch(req,{cache:'no-cache'})
  const controller = new AbortController()
  const timer = setTimeout(()=>controller.abort(),2200)
  try {
    const res = await fetch(req,{cache:'no-cache',signal:controller.signal})
    // 服务器只返回响应头、正文停滞时也需要保留回退机会。
    if (valid(res)) await res.clone().arrayBuffer()
    return res
  } finally {clearTimeout(timer)}
}

async function read(event,path){
  const req = event.request, url = base+path
  const range = req.headers.get('Range')
  const serve = file => {
    if (range && path.endsWith('.mp3')) return mediaRange(file,range)
    // 浏览器可跨导航复用上一页的内存脚本，即使 SW 中的副本已换版。
    // 无指纹的脚本、样式只在 CacheStorage 留一份；分包按 URL 复用。
    if (/\.(css|js)$/.test(path) && !path.startsWith('data/boot/')) {
      const headers=new Headers(file.headers)
      headers.set('Cache-Control','no-store')
      headers.delete('Content-Encoding')
      headers.delete('Content-Length')
      return new Response(file.body,{headers})
    }
    return file
  }
  // 加载器校验失败后会带 reload 再取一次，不能把同一份损坏的分包再次交给它。
  const retry = path.startsWith('data/boot/') && req.cache==='reload'
  let fallback
  try {
    const hit = await match(browse,url)
    if (hit && !retry) return serve(hit)
    fallback = hit || await match(archive,url)
    if (fallback && !retry) {
      if (!current) current = await (await match(browse,metadata))?.json()
      const version = current?.[path]
      const revision = fallback.headers.get('X-Reader-Rev')
      if (revision && (!version || revision===version)) return serve(fallback)
    }
  } catch {} // 隐私模式或存储空间不足时仍可联网阅读。
  let file
  try {
    file = retry ? await fetch(req) : await fetchOrUseSaved(req,path,fallback)
    if (!file.ok && fallback) return serve(fallback)
  } catch (err) {
    if (fallback) return serve(fallback)
    throw err
  }
  if (path.endsWith('.mp3')) return saveTrack(event,file,url)
  if (valid(file) && !range) {
    const copy = file.clone()
    event.waitUntil(caches.open(browse).then(c=>c.put(url,copy)).catch(ignore))
    return serve(file)
  }
  return file
}
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method!=='GET' || req.headers.has('X-Reader-Save') || req.url===metadata) return
  const path = localPath(req.url)
  if (!allowed(path)) return
  if (req.mode==='navigate' && Date.now()-checkedAt >= 5*60*1000) event.waitUntil(awaitPage(event))
  event.respondWith(read(event,path))
})
