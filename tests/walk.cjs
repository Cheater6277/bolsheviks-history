// 用实际触摸视口检查概览、纸页、线索、跨卷及听歌。全程只访问本地文件。
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {pages}=require('./build-index.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:375,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(7500)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e)})
  const tap=async s=>p.locator(s).first().tap()
  const wait=async s=>p.waitForSelector(s)
  const home=n=>pathToFileURL(process.cwd()+'/'+pages[n-1]).href
  await p.goto(home(1))
  await tap('.paperInvite');await wait('.panPhoto')
  for(let i=0;i<4;i++){
    await tap('[data-era="'+i+'"]')
    assert.equal(await p.locator('.stages button[aria-pressed=true]').getAttribute('data-era'),String(i))
    assert.match(await p.locator('.panPhoto small').innerText(),new RegExp(['1914','1922','1928','1939'][i]))
  }
  await tap('.panEvidence a')
  await wait('.biog')
  assert.match(await p.locator('h1').innerText(),/别尔斯基/)
  console.log('跨卷打开',await p.evaluate(()=>[location.hash,history.state.internal]))
  assert.equal(await p.evaluate(()=>history.state.internal),true)
  await tap('#readDock [data-action=return]');await wait('[data-era="3"][aria-pressed=true]')
  await tap('#readDock a[href="#explore"]')
  await tap('[data-genre="日常"]')
  assert.equal(await p.locator('#allTrails .trailCard').count(),4)
  await tap('#allTrails [href="#trail/calendar"]')
  await tap('[data-piece-index="2"]')
  assert.match(await p.locator('.reveal').innerText(),/51 卢布/)
  await tap('[data-part="1"]')
  await wait('.trailParts details:nth-child(2)[open]')
  await tap('#readDock [data-action=quickSave]')
  await wait('.actions .save[aria-pressed=true]')
  await tap('#readDock [data-action=return]')
  await wait('[data-genre="日常"][aria-pressed=true]')
  await p.goForward()
  await wait('.specimen[data-ink="2"]');await wait('.trailParts details:nth-child(2)[open]')
  await tap('#readDock [data-action=sections]')
  await tap('.jumpList button:last-child')
  await wait('.tree')
  await tap('#header [data-action=search]')
  await tap('[data-scope=all]')
  await p.fill('.query input','布哈林')
  await wait('#results [href="volume-3.html#person/v3-bukharin"]')
  await tap('.result a[href="#person/bukharin"]')
  await tap('[data-clue="1"]')
  assert.match(await p.textContent('.clue blockquote'),/[а-яё]/i)
  await tap('.branch:first-of-type summary')
  await tap('.branch:first-of-type .nodeLink')
  await wait('.dossier .readHead')
  await tap('#readDock [data-action=return]')
  await wait('.branch:first-of-type[open]')
  await wait('[data-clue="1"][aria-pressed=true]')
  await tap('#readDock [data-action=typeset]')
  await tap('[data-size="4"]')
  await tap('[data-set=paper][data-val="1"]')
  await tap('.typeset .primary')
  assert.equal(await p.locator('.dossier .prose p').first().evaluate(e=>getComputedStyle(e).fontSize),'24px')
  await tap('.quickExit');await wait('.reading')
  await wait('.chapterFork')
  await p.locator('.analysis').first().scrollIntoViewIfNeeded()
  const y=await p.evaluate(()=>scrollY)
  await p.waitForTimeout(420)
  await tap('.brand')
  await wait('.heroActions a[href$="/resume"]')
  await tap('.heroActions a')
  await wait('.reading')
  await p.waitForTimeout(250)
  const readY=await p.evaluate(()=>scrollY)
  console.log('续读',y,'->',readY)
  assert.ok(Math.abs(y-readY)<48)
  await tap('#readDock [data-action=music]');await wait('.gram[open]')
  assert.equal(await p.locator('.gram.isPlaying').count(),0)
  for(const choice of await p.locator('[data-song]').all()){
   await choice.tap()
   await tap('.gram [data-tune=play]')
   await wait('.gram.isPlaying')
   await p.waitForTimeout(350)
   await tap('.gram [data-tune=play]')
   await wait('.gram:not(.isPlaying)')
  }
  const songs=await p.locator('[data-song]').count()
  await tap('.gram [data-tune=play]');await wait('.gram.isPlaying')
  await tap('[data-tune=hide]')
  await tap('.brand')
  await wait('.hero');await wait('#readDock .playing')
  await tap('#readDock [data-action=music]')
  await tap('.gram [data-tune=play]')
  await wait('.gram:not(.isPlaying)')
  await tap('[data-tune=hide]')
  let parts=0,markers=0
  for(let v=1;v<=4;v++){
   await p.goto(home(v))
   const viewed=await p.evaluate(()=>{
    let count=0,pins=0
    for(const item of groups.trail){
     history.replaceState(null,'','#trail/'+item.id);route()
     for(const study of document.querySelectorAll('.study')){
      document.querySelector('.imageDesk').open=true
      for(const control of study.querySelectorAll('[data-pin]')){
       control.click()
       if(study.querySelector('.plate i').hidden!==(control.dataset.pin==='-1'))throw Error('图中标记错误 '+item.id)
       if(control.dataset.pin!=='-1')pins++
      }
     }
     for(const btn of Array.from(document.querySelectorAll('.pickPiece button'))){
      const s=btn.dataset.pieceIndex
      document.querySelector('[data-piece-index="'+s+'"]').click()
      if(!document.querySelector('.reveal p').textContent||document.querySelector('.specimen').dataset.ink!==s)throw Error(item.id)
      count++
     }
    }
    return {count,pins}
   })
   parts+=viewed.count;markers+=viewed.pins
  }
  console.log('图像观察点',markers)
  assert.equal(markers,13)
  await p.goto(home(3)+'#trail/ticket')
  await tap('[data-hop=".imageDesk"]')
  await tap('[data-pin="1"]')
  await wait('.study .plate i:not([hidden])')
  assert.match(await p.textContent('.study p'),/终点站/)
  await tap('[data-magnify]');await tap('.zoom img')
  await wait('.zoom .enlarged')
  await tap('.zoom .panelTop button')
  console.log('手机导航、导读、检索、分支状态、收藏、排版、'+songs+' 首音乐和 '+parts+' 个支线选项通过')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
