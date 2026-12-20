// 只有读者在唱片机里选择离线保存后才安装。每本书使用自己的缓存。
const base = self.registration.scope
const bucket = 'reader:' + base
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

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

async function read(request, path) {
  // 联网时优先读取新版页面。音频和图片优先读取已保存的版本。
  // An older saved edition has MP3s with the same paths. Keep those files
  // available offline, but prefer the new masters online until re-saved.
  const manifest=(path.startsWith('assets/music/')||path.startsWith('assets/vocals/')||path.startsWith('assets/accordion/'))&&await caches.match(base+'offline.json',{cacheName:bucket})
  if (!path.startsWith('assets/') || (manifest&&manifest.headers.get('X-Reader-Mix')!=='5')) {
    try {
      const live = await fetch(request)
      if (live.ok || live.status < 500) return live
    } catch {}
  }
  const cached = await caches.match(base + path, {cacheName:bucket, ignoreVary:true})
  if (!cached) return fetch(request)
  const range = request.headers.get('Range')
  return range && path.endsWith('.mp3') ? mediaRange(cached, range) : cached
}

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || req.headers.has('X-Reader-Save') || !req.url.startsWith(base)) return
  const path = req.url.slice(base.length).split(/[?#]/)[0] || 'index.html'
  if (/^(?:assets\/|data\/|[\w-]+\.(?:html|js|css)$)/.test(path)) event.respondWith(read(req, path))
})
