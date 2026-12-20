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
// addAll 只在整批成功后替换，断网中断不会把新旧脚本拼在一起。
let checking, checkedAt = 0, current
async function updateEdition(fromArchive){
  let next = fromArchive
  if (!next) {
    const res = await fetch(metadata,{cache:'no-cache',priority:'low'})
    if (!valid(res)) return
    next = await res.json()
  }
  if (!next['index.html'] || !next['music.js']) return
  const cache = await caches.open(browse)
  const saved = await cache.match(metadata)
  if (saved || fromArchive) {
    const prev = saved ? await saved.json() : {}
    if (JSON.stringify(prev)===JSON.stringify(next)) {
      current = next
      return
    }
    const keys = await cache.keys()
    const changes = [], removed = []
    for (const {url} of keys) {
      if (url===metadata) continue
      const path = localPath(url)
      if (!next[path]) removed.push(url)
      else if (prev[path] !== next[path]) changes.push(new Request(url,{cache:'reload',priority:'low'}))
    }
    if (fromArchive) {
      // 刚刚完整保存的文件已有副本。只替换浏览缓存里已经过时的条目。
      for (const {url} of changes) {
        const fresh = await match(archive,url)
        if (fresh?.headers.get('X-Reader-Rev')!==next[localPath(url)]) return
        await cache.put(url,fresh)
      }
    } else if (changes.length) await cache.addAll(changes)
    await Promise.all(removed.map(url=>cache.delete(url)))
  }
  await cache.put(metadata,new Response(JSON.stringify(next),{headers:{'Content-Type':'application/json'}}))
  current = next
}
function checkEdition(){
  if (checking) return checking
  if (Date.now()-checkedAt < 5*60*1000) return Promise.resolve()
  checkedAt = Date.now()
  checking = updateEdition().catch(ignore).finally(()=>{checking=null})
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
    event.waitUntil(checkEdition())
    event.waitUntil(seed(event.data.urls).catch(ignore).then(()=>event.source?.postMessage({type:'reader-ready'})))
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

async function read(event,path){
  const req = event.request, url = base+path
  const range = req.headers.get('Range')
  const serve = file => range && path.endsWith('.mp3') ? mediaRange(file,range) : file
  let fallback
  try {
    const hit = await match(browse,url)
    if (hit) return serve(hit)
    fallback = await match(archive,url)
    if (fallback) {
      if (!current) current = await (await match(browse,metadata))?.json()
      const version = current?.[path]
      const revision = fallback.headers.get('X-Reader-Rev')
      if (revision && (!version || revision===version)) return serve(fallback)
    }
  } catch {} // 隐私模式或存储空间不足时仍可联网阅读。
  let file
  try {
    file = await fetch(req, fallback ? {cache:'no-cache'} : {})
    if (!file.ok && fallback) return serve(fallback)
  } catch (err) {
    if (fallback) return serve(fallback)
    throw err
  }
  if (path.endsWith('.mp3')) return saveTrack(event,file,url)
  if (valid(file) && !range) {
    const copy = file.clone()
    event.waitUntil(caches.open(browse).then(c=>c.put(url,copy)).catch(ignore))
  }
  return file
}
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method!=='GET' || req.headers.has('X-Reader-Save') || req.url===metadata) return
  const path = localPath(req.url)
  if (!allowed(path)) return
  if (req.mode==='navigate' || !checkedAt) event.waitUntil(checkEdition())
  event.respondWith(read(event,path))
})
