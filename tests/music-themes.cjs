// All 17 included recordings must travel with the static reader.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const file=name=>pathToFileURL(path.resolve(__dirname,'..',name)).href

async function check(browser,width){
  const p=await browser.newPage({viewport:width===390?{width:390,height:844}:{width:320,height:568},
    hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.context().setOffline(true)
  p.on('request',r=>{if(r.url().includes('/local-records/'))errors.push('unpublished file '+r.url())})
  p.setDefaultTimeout(9000)
  const page=(vol,id)=>p.goto(file((vol===1?'index':'volume-'+vol)+'.html')+'#chapter/'+id)
  const change=async n=>{
    await p.evaluate(i=>{location.hash='chapter/'+i},n)
    await p.waitForFunction(i=>window.historyMusic?.state.chapter===i,n)
  }
  const current=()=>p.evaluate(()=>historyMusic.state)
  const open=async()=>{
    await p.evaluate(()=>historyMusic.open())
    await p.waitForSelector('dialog.gram[open] .grTrack')
  }
  const tap=sel=>p.locator('dialog.gram '+sel).first().tap()
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll(
    '.gram,.gramHead,.gramFilter,.gramTopics,.gramPanel,.gramShelf,.gramList,.gramFooter,.gramChapter,.grLine'
  )].filter(x=>x.scrollWidth>x.clientWidth+3).map(x=>x.className)),[])
  const seen=new Set()
  for(const [ix,[start,end]] of [[1,8],[9,16],[17,26],[27,36],[37,43],[44,50],[51,57],[59,66]].entries()){
    await page(ix+1,start)
    await p.waitForFunction(n=>window.historyMusic?.state.chapter===n,start)
    for(const n of Array.from({length:end-start+1},(_,i)=>start+i).concat(ix===7?[58]:[])){
      if(n!==start)await change(n)
      const s=await current()
      assert.equal(s.program.length,3,'chapter '+n)
      assert.equal(new Set(s.program.map(t=>t.root)).size,3,'duplicate work in chapter '+n)
      assert.equal(s.id,s.program[0].id)
      assert.equal(s.edition,s.program[0].v)
      assert.ok(s.follow)
      seen.add(n)
    }
  }
  assert.equal(seen.size,66)
  await open()
  await fits()
  assert.equal(await p.locator('.grRow').count(),3)
  assert.match(await p.locator('.gramChapter').innerText(),/终章/)
  await tap('[data-topic=""]')
  const counts=await p.evaluate(()=>{const rows=[...document.querySelectorAll('.grRow')]
    return [new Set(rows.map(x=>x.dataset.work)).size,rows.reduce((n,r)=>n+(parseInt(r.querySelector('.grVariants')?.innerText)||1),0)]})
  assert.deepEqual(counts,[54,137])
  await tap('[data-topic="本章"]')
  if((await current()).intent!=='playing')await tap('[data-tune=play]')
  await p.waitForFunction(()=>historyMusic.state.position>0)
  const expected=(await current()).program
  for(const i of [1,2,0]){
    await tap('[data-tune=next]')
    assert.equal((await current()).id,expected[i].id)
    assert.equal((await current()).edition,expected[i].v)
  }
  await tap('[data-topic="内战"]')
  const chosen=width===390?'press-kirichek':'tachanka'
  await tap('[data-root="'+chosen+'"]')
  await p.waitForFunction(()=>historyMusic.state.position>0)
  await change(60)
  assert.equal((await current()).id,chosen)
  assert.equal((await current()).follow,false)
  await open()
  await tap('[data-tune=follow]')
  assert.equal((await current()).id,'beautiful-future')
  await change(61)
  assert.equal((await current()).edition,'piano')
  assert.equal((await current()).id,'birch')
  await p.goto(file('index.html')+'#sound')
  await p.waitForSelector('#soundTracks .soundTrack')
  assert.equal(await p.locator('#soundTracks .soundTrack').count(),counts[0])
  await p.locator('[data-vocal-play="手风琴"]').first().tap()
  assert.equal((await current()).edition,'accordion')
  await fits()
  assert.deepEqual(errors,[])
  await p.close()
  console.log(width+'px',seen.size,'chapters',counts.join(' / '),'works / versions')
}

;(async()=>{
  const b=await chromium.launch({channel:'chrome'})
  try{
    const files=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../offline.json')))
    assert.equal(files.filter(f=>f.startsWith('assets/records/')&&f.endsWith('.mp3')).length,17)
    await check(b,320)
    await check(b,390)
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
