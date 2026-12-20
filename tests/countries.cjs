// Run against the working tree or an unpacked reader via file:///.../
const fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
global.window=global
for(const name of ['dnieper','parties','west','baltic','straits'])require('../data/countries-'+name)
const expected='ukraine yugoslavia china poland belarus estonia latvia lithuania finland germany usa turkey'.split(' ')
assert.deepEqual(COUNTRY_BOOK.map(c=>c.id).sort(),expected.slice().sort())
const total=k=>COUNTRY_BOOK.flatMap(c=>c[k]).length
for(const c of COUNTRY_BOOK){
 const refs=new Set()
 assert.ok(c.sections.length>=(expected.indexOf(c.id)<4?7:4),c.name)
 const note=n=>{assert.ok(c.sources[n-1],c.id+' ref '+n);refs.add(n)}
 for(const [name,link] of c.sources)assert.ok(name.length>3&&new URL(link).protocol==='https:',link)
 for(const s of c.sections){
  const [name,x,y,desc]=s.place
  assert.ok(name&&x>-155&&x<159&&y>10&&y<71&&desc.length>12,s.title)
  assert.ok(/^\d{4}/.test(s.years)&&s.body.length>1,s.title)
  for(const p of s.body){
   const ids=Array.from(p.matchAll(/\[(\d+)\]/g),m=>+m[1])
   assert.ok(ids.length,c.name+' 缺少引注 '+p.slice(0,18))
   ids.forEach(note)
  }
 }
 assert.ok(c.documents.length)
 for(const d of c.documents){
  assert.ok(d.name&&d.original&&d.translation&&d.note,c.name)
  note(d.ref)
 }
 assert.equal(refs.size,c.sources.length,c.name)
}
console.log('十二篇国别史，'+total('sections')+' 节，'+total('documents')+' 份原件选读，'+total('sources')+' 项逐章出处')
async function test(browser,width){
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height:width===320?640:848},reducedMotion:'reduce'})
 if(base.startsWith('file:'))await p.context().setOffline(true)
 p.setDefaultTimeout(6500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.stack))
 const tap=selector=>p.locator(selector).first().tap()
 const check=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,p.url())
 await p.goto(base+'world.html#countries')
 await p.waitForSelector('.cnLong')
 assert.equal(await p.locator('#countries .cnLong a,#countries .cnShort a').count(),12)
 assert.equal(await p.locator('#countries .cnPaths details').count(),4)
 await check()
 await tap('#countries .cnPaths summary')
 await tap('#countries a[href="#country-ukraine/12"]')
 await p.waitForSelector('.countryArticle')
 assert.ok(await p.locator('[data-part="12"] h2').isVisible())
 assert.match(await p.innerText('[data-part="12"]'),/2022 年 2 月 21 日/)
 await tap('[data-part="12"] .cnCite')
 assert.ok(await p.locator('#panel[open] .reference a').isVisible())
 await tap('#panel [data-action=close]')
 await tap('[data-action=search]')
 await p.fill('#panel input','卡廷')
 await tap('#results a[href^="#country-poland/"]')
 await p.waitForFunction(()=>location.hash.startsWith('#country-poland/'))
 await tap('.cnMapNav [data-loc-shift="1"]')
 assert.match(await p.getAttribute('.cnMapNav a','href'),/poland\/2$/)
 await tap('.cnChart')
 await p.waitForSelector('#mapPanel[open]')
 assert.equal(await p.inputValue('#chapterMap .geoChapter'),'country-poland')
 await tap('#chapterMap .geoLinks a')
 await p.waitForFunction(()=>location.hash==='#country-poland/2')
 await tap('[data-action=type]')
 await tap('[data-theme=night]')
 await tap('[data-size="4"]')
 await tap('#panel [data-action=close]')
 for(const c of COUNTRY_BOOK){
  await p.evaluate(k=>{location.hash='#country-'+k},c.id)
  await p.waitForFunction(t=>document.querySelector('.opener h1')?.textContent===t,c.title)
  await p.evaluate(()=>document.fonts.ready)
  assert.equal(await p.locator('.countryArticle .geoPlaces button').count(),c.sections.length)
  assert.equal(await p.locator('.cnLetter').count(),c.documents.length)
  assert.equal(await p.locator('.more .reference').count(),c.sources.length)
  assert.ok(await p.locator('.cnCite').count()>=c.sections.length)
  await check()
  const problems=await p.evaluate(()=>{
   const invalid=[]
   const cover=document.querySelector('.cnChart')
   cover.click()
   const root=document.querySelector('#chapterMap'),input=root.querySelector('input[type=range]')
   for(let i=0;i<=+input.max;i++){
    input.value=i;input.dispatchEvent(new Event('input'))
    const a=root.querySelector('.geoLinks a')
    if(!a||!a.hash.startsWith(location.hash+'/')||!root.querySelector('.geoPin[aria-pressed=true]')||!root.querySelector('.reference a'))invalid.push(location.hash+' map '+input.value)
   }
   const d=document.querySelector('#mapPanel')
   if(d.scrollWidth>d.clientWidth+2)invalid.push('map overflow')
   d.close()
   for(const el of document.querySelectorAll('.copy details'))el.open=true
   return invalid
  })
  assert.deepEqual(problems,[],c.id+': '+problems.join())
  await check()
 }
 assert.deepEqual(errors,[])
 console.log(width+' px · 国别目录、史料、全文搜索、夜读、地图标注和正文跳转通过')
 await p.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const w of [320,390,768,1366])await test(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
