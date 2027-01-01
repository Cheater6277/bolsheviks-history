// 以真实的 file: 地址验收，测试只加载本地资源。
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const second=process.argv.includes('--second')
const third=process.argv.includes('--third')
const fourth=process.argv.includes('--fourth')
assert.ok([second,third,fourth].filter(Boolean).length<=1,'一次仅验收一卷')
const volume=fourth?4:third?3:second?2:1
const {pages:files}=require('./build-index.cjs')
const titles=['革命与生存','一国与世界','钢铁与面包','人民与祖国']
const file=files[volume-1]
const home=pathToFileURL(process.cwd()+'/'+file).href
async function check(browser,width) {
 const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>{console.error(e);errors.push(String(e))})
 p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url())})
 const click=s=>p.locator(s).first().click()
 const waitFor=s=>p.waitForSelector(s)
 const jump=async id=>{await p.evaluate(id=>{location.hash=id},id);await p.waitForFunction(id=>location.hash==='#'+id&&document.querySelector('main h1'),id)}
 await p.goto(home)
 await waitFor('.hero')
 assert.equal(await p.textContent('.hero h1'),titles[volume-1])
 const zip=p.locator('.bookDownload .bookZip')
 assert.equal(await zip.count(),volume===1?1:0)
 if(volume===1){
  const href=await zip.getAttribute('href')
  const release='https://github.com/Cheater6277/bolsheviks-history/releases/'
  const tag=href.split('/').at(-2)
  assert.match(tag,/^offline-[a-f0-9]{7,40}$/)
  assert.equal(href,release+'download/'+tag+'/bolsheviks-history-'+tag+'.zip')
  assert.equal(await zip.getAttribute('download'),href.split('/').at(-1))
  assert.equal(await p.locator('.bookDownload .bookHelp').getAttribute('href'),release+'tag/'+tag)
  const android=p.locator('.bookDownload .bookApk')
  const apk='bolsheviks-history-android-'+tag.slice(8)+'.apk'
  assert.equal(await android.getAttribute('href'),release+'download/'+tag+'/'+apk)
  assert.equal(await android.getAttribute('download'),apk)
  assert.match(await android.innerText(),/下载安卓版/)
  const label=await zip.innerText()
  assert.ok(label.includes(tag.slice(8))&&/\d+ MB/.test(label))
  for(const a of await p.locator('.bookDownload a').all()){
   const box=await a.boundingBox()
   assert.ok(box&&box.height>=44&&box.x>=0&&box.x+box.width<=width,'离线下载入口超出屏幕或不便触摸')
  }
 }
 const switches=await p.locator('#header .switchVolume').evaluateAll(links=>links.map(a=>a.getAttribute('href')))
 assert.deepEqual(switches,files.filter(name=>name!==file))
 assert.equal(await p.locator('#header .volumes [aria-current=true]').count(),1)
 await p.evaluate(()=>document.fonts.ready)
 await click('[data-action=intro]');await waitFor('dialog[open]');await p.keyboard.press('Escape')
 await click('[data-action=later]');await p.waitForFunction(()=>document.querySelector('.rail').scrollLeft>30)
 await click('[data-action=earlier]');await p.waitForFunction(()=>document.querySelector('.rail').scrollLeft<2)
 if(volume>1){
   const debateChapters=fourth?[32,31,33,36]:third?[19,22,22,26]:[12,13,14,14]
   const debateDocs=fourth?['diary','labour','witness','letter']:['strike','record','rights','labour']
   const lastDoc='#doc/v'+volume+'-'+debateDocs.at(-1)
   const states=new Set()
   for(let i=0;i<4;i++){
    await click('[data-choice=debate][data-option="'+i+'"]')
    assert.equal(await p.locator('.debate [aria-pressed=true]').getAttribute('data-option'),String(i))
    const href=await p.locator('.debate .ruling a[href^="#chapter/"]').getAttribute('href')
    assert.equal(href,'#chapter/'+debateChapters[i])
    if(third||fourth){
      const doc=await p.locator('.debate .ruling a[href^="#doc/"]').getAttribute('href')
      assert.equal(doc,'#doc/v'+volume+'-'+debateDocs[i])
      assert.match(await p.textContent('.debate .readPair [lang=ru]'),/[а-я]/i)
    }
    states.add(await p.textContent('.debate .change'))
   }
   assert.equal(states.size,4)
   if(second)await click('.debate summary')
   if(third||fourth){
    await click('.debate .ruling a[href^="#doc/"]');await waitFor('.original')
    await p.goBack();await waitFor('.debate .ruling a[href="'+lastDoc+'"]')
   }
   await click('.debate .ruling a[href^="#chapter/"]');await waitFor('.reading')
   await p.goBack();await waitFor('.debate')
   assert.equal(await p.locator('[data-choice=debate][aria-pressed=true]').getAttribute('data-option'),'3')
   if(second)assert.ok(await p.locator('.debate details[open]').count())
   const previous=files[volume-2]
   const first=[1,9,17,27][volume-1]
   const switchBook=async file=>{
    if(await p.locator('.volumePicker').isVisible()){
     await click('.volumePicker');await click('.dirVolumes a[href="'+file+'"]')
    }else await click('#header .switchVolume[href="'+file+'"]')
   }
   await switchBook(previous);await waitFor('.hero')
   assert.equal(await p.textContent('.hero h1'),titles[volume-2])
   await jump('chapter/'+(first-1));await waitFor('.endNav')
   await click('.endNav a:last-child');await waitFor('button[data-key="chapter/'+first+'"]')
   await click('.endNav a:first-child');await waitFor('button[data-key="chapter/'+(first-1)+'"]')
   await switchBook(file);await waitFor('.hero')
   assert.equal(await p.locator('.heroActions a').getAttribute('href'),'#chapter/'+first)
 }
 await click('.heroActions a');await waitFor('.reading')
 await click('.actions .save');await p.reload();await waitFor('.save[aria-pressed=true]')
 if(!await p.locator('#header [data-action=saved]').isVisible())await click('#header [data-action=menu]')
 await click('[data-action=saved]:visible');await waitFor('.result')
 await click('.result .save');await waitFor('.empty');await p.keyboard.press('Escape')
 if(third||fourth){
  const expected={
    metal:['1770','1450','1300'],
    rolls:['60.2%','30.9%','6.0%'],
    jobs:['740','1011.2','329.80'],
    loss:['390 万','三分之一','下伏尔加'],
    intercept:['219,460','47,217','65,238'],
    routes:['地方三人小组','相册','138 人']
  }
  const widgets=fourth
   ?[[27,'boundary'],[29,'alarm'],[31,'industry'],[32,'ration'],[34,'learning'],[36,'loss']]
   :[[17,'metal'],[18,'rolls'],[19,'jobs'],[20,'loss'],[21,'intercept'],[24,'routes']]
  if(fourth){
   const {ration,industry,loss}=await p.evaluate(()=>({ration:workshop.ration.series,industry:workshop.industry.series,loss:workshop.loss.sums}))
   assert.deepEqual(ration[2].values,[400,300,300,200,150,125,200])
   assert.deepEqual(ration[2].more,[400,300,250,200,150,125,200])
   assert.deepEqual(industry[2].ticks,['1940.01','1942.10','1943.10','1944.10'])
   for(const line of [...ration,...industry]){
    assert.equal(line.values.length,line.ticks.length)
    if(line.more)assert.equal(line.more.length,line.values.length)
   }
   for(const [a,b,c,d,e] of loss){
    assert.ok(Math.abs(a-b-c)<1e-6 && Math.abs(c-d-e)<1e-6,'死亡人数估算不平衡')
   }
   for(const [i,total] of loss[2].entries())assert.ok(Math.abs(loss[0][i]+loss[1][i]-total)<1e-6)
  }
  for(const [chapter,key] of widgets){
   await click('[data-action=toc]');await click('.tocList a[href="#chapter/'+chapter+'"]')
   const button='.record [data-choice="'+key+'"]'
   await waitFor(button)
   assert.equal(await p.locator(button).count(),3)
   const states=new Set()
   for(let i=0;i<3;i++){
    await click(button+'[data-option="'+i+'"]')
    assert.equal(await p.locator(button+'[aria-pressed=true]').getAttribute('data-option'),String(i))
    const text=await p.textContent('.record .change')
    assert.ok(text.trim(),key+' 选项 '+i+' 为空')
    if(third)assert.ok(text.includes(expected[key][i]),key+' 选项 '+i+' 缺少 '+expected[key][i])
    if(key==='routes'){
      const target=['#photo/v3-troika','#doc/v3-polish','#photo/v3-list'][i]
      assert.equal(await p.locator('.record .moreLink').getAttribute('href'),target)
    }
    assert.doesNotMatch(text,/undefined|\[object Object\]|NaN/)
    states.add(text)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' 选项溢出 '+i)
   }
   assert.equal(states.size,3,key+' 选项内容重复')
  }
  await click('[data-lens="3"]')
  const lens=await p.textContent('#lensText')
  const notes=fourth?'.prose':'.record'
  await click(notes+' summary');await waitFor(notes+' details[open] .ref')
  await click('.related .moreLink');await waitFor('.guidance')
  const [lastChapter,lastWidget]=widgets.at(-1)
  assert.equal(await p.locator('.guidance a').getAttribute('href'),'#chapter/'+lastChapter)
  for(const side of [0,1]){
    assert.equal(await p.locator('[data-side="'+side+'"] option').count(),fourth?102:72)
  }
  assert.equal(await p.locator('.crossPairs a').count(),5)
  assert.equal(await p.locator('[data-side="0"]').inputValue(),fourth?'v4-surrender':'v3-order')
  assert.equal(await p.locator('[data-side="1"]').inputValue(),fourth?'v4-victory':'v3-polish')
  await p.goBack();await waitFor('.record')
  assert.equal(await p.textContent('#lensText'),lens)
  assert.equal(await p.locator('[data-choice='+lastWidget+'][aria-pressed=true]').getAttribute('data-option'),'2')
  assert.ok(await p.locator(notes+' details[open]').count())
  await click('.related .moreLink');await waitFor('.pairGrid')
  const crossPairs=fourth
   ?[['unions','v4-labour',files[0],31],['v2-equality','v4-exile',files[1],35],['v3-protocol','v4-frontier',files[2],27]]
   :[['unions','v3-strike',files[0],19],['v2-tribute','v3-plan',files[1],17]]
  for(const [left,right,source,chapter] of crossPairs){
   await click('.crossPairs a[href="#archive/compare/'+left+'/'+right+'"]')
   const target='.pairGrid h2 a[href="'+source+'#doc/'+left+'"]'
   await waitFor(target)
   assert.equal(await p.locator('.guidance a').getAttribute('href'),'#chapter/'+chapter)
   await click(target);await waitFor('button[data-key="doc/'+left+'"]')
   await p.goBack();await waitFor('.crossPairs')
  }
 }
 if(fourth){
  await p.selectOption('[data-side="0"]','v4-babyn')
  await waitFor('.pairGrid a[href="#doc/v4-babyn"]')
  await p.selectOption('[data-side="1"]','v4-witness')
  await waitFor('.guidance a[href="#chapter/33"]')
  assert.equal(await p.locator('.pairGrid details a').count(),3)
  await click('.pairGrid h2 a[href="#doc/v4-witness"]');await waitFor('.original')
  assert.match(await p.textContent('.original'),/劳动手册/)
  await click('[data-action=search]')
  for(const [term,chapter] of [['苏德互不侵犯',27],['卡廷',28],['巴巴罗萨',29],['莫斯科保卫战',30]]){
   await p.fill('dialog input',term)
   await waitFor('#results a[href="#chapter/'+chapter+'"]')
  }
  await p.fill('dialog input','бомбоубежище')
  await click('.result a[href="#doc/v4-diary"]');await waitFor('button[data-key="doc/v4-diary"]')
  assert.match(await p.textContent('.original'),/防空洞/)
  await jump('people');await waitFor('.peopleGrid');await click('[data-filter="占领区与抵抗"]')
  assert.equal(await p.locator('.personCard').count(),4)
  await click('.personCard[href="#person/v4-jalil"]');await waitFor('.biog')
  assert.match(await p.textContent('.biog'),/Джалиль/)
  await p.goBack();await waitFor('.peopleGrid')
  assert.equal(await p.locator('.personCard').count(),4)
  await jump('events');await waitFor('.eventList');await click('[data-filter="1945"]')
  const lastEvent=await p.evaluate(()=>EVENTS.at(-1).id)
  await click('.eventRow[href="#event/'+lastEvent+'"]');await waitFor('.detail')
  assert.match(await p.textContent('.detail'),/1945\.05\.09/)
  await jump('archive/photos');await waitFor('.photoGrid')
  const photos=await p.evaluate(()=>PHOTOS.slice(0,2).map(t=>t.id))
  await click('.photoCard[href="#photo/'+photos[0]+'"]');await waitFor('.fullPhoto')
  await click('.fullPhoto');await waitFor('.zoom img');await p.keyboard.press('Escape')
  await p.keyboard.press('ArrowRight')
  await p.waitForFunction(id=>location.hash==='#photo/'+id,photos[1])
 }else if(third){
  await p.selectOption('[data-side="0"]','v3-pact')
  await waitFor('.pairGrid a[href="#doc/v3-pact"]')
  await p.selectOption('[data-side="1"]','v3-protocol')
  await waitFor('.guidance a[href="#chapter/26"]')
  assert.equal(await p.locator('.pairGrid details a').count(),4)
  await click('.pairGrid h2 a');await waitFor('.original')
  assert.equal(await p.locator('main .references a').count(),2)
  await click('[data-action=search]');for(const [term,chapter] of [['强制农业集体化',18],['工业无产阶级',19],['大饥荒',20],['大清洗',25],['二战爆发',26]]){
   await p.fill('dialog input',term)
   await waitFor('#results a[href="#chapter/'+chapter+'"]')
  }
  await p.fill('dialog input','пробежать')
  await click('.result a[href="#doc/v3-speed"]');await waitFor('button[data-key="doc/v3-speed"]')
  assert.match(await p.textContent('.original'),/十年/)
  await jump('people');await waitFor('.peopleGrid');await click('[data-filter="劳动与教育"]')
  assert.equal(await p.locator('.personCard').count(),4)
  await click('.personCard[href="#person/v3-vinogradova"]');await waitFor('.biog')
  assert.match(await p.textContent('.biog'),/Виноградова/)
  await p.goBack();await waitFor('.peopleGrid')
  assert.equal(await p.locator('.personCard').count(),4)
  await jump('events');await waitFor('.eventList');await click('[data-filter="1939"]')
  await click('.eventRow[href="#event/v3-poland-invasion"]');await waitFor('.detail')
  assert.match(await p.textContent('.detail'),/1939\.09\.01/)
  await jump('archive/photos');await waitFor('.photoGrid');await click('.photoCard[href="#photo/v3-giant"]')
  await click('.fullPhoto');await waitFor('.zoom img');await p.keyboard.press('Escape')
  await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>location.hash==='#photo/v3-tractor')
 }else if(second){
  await jump('chapter/9');await waitFor('.archiveParallel')
  assert.match(await p.textContent('.archiveParallel small'),/第九辑第五篇/)
  assert.equal(await p.getAttribute('.archiveParallel','href'),'data/turn/905.html#s7')
  await click('[data-action=toc]');await click('.tocList a[href="#chapter/10"]')
  await waitFor('.record')
  await click('[data-choice=school][data-option="1"]')
  assert.match(await p.textContent('.record .remark'),/215/)
  await click('[data-choice=school][data-option="2"]')
  assert.match(await p.textContent('.record .remark'),/307/)
  await jump('chapter/15');await waitFor('[data-choice=grain]')
  await click('[data-choice=grain][data-option="1"]')
  assert.deepEqual(await p.locator('.paired > div:last-child b').allTextContents(),['1926 年274.3','1927 年220.5'])
  await click('[data-lens="3"]')
  const reviewer=await p.textContent('#lensText')
  assert.match(reviewer,/复审|撤销处分/)
  await click('summary');await waitFor('details[open] .ref')
  await click('.related .moreLink');await waitFor('.guidance')
  assert.equal(await p.locator('.guidance a').getAttribute('href'),'#chapter/15')
  await p.goBack();await waitFor('.record')
  assert.match(await p.textContent('.remark'),/19.6%/)
  assert.equal(await p.textContent('#lensText'),reviewer)
  await click('.related .moreLink');await waitFor('.pairGrid')
  await click('.crossPairs a[href="#archive/compare/tax/v2-grain"]')
  await waitFor('.pairGrid h2 a[href="index.html#doc/tax"]')
  assert.equal(await p.locator('.guidance a').getAttribute('href'),'#chapter/15')
  assert.equal(await p.locator('[data-side="0"] option').count(),43)
  assert.match(await p.textContent('.pairGrid article>p'),/全权支配/)
  await click('.pairGrid h2 a');await waitFor('button[data-key="doc/tax"]')
  await p.goBack();await waitFor('.crossPairs')
  await p.selectOption('[data-side="0"]','v2-opposition')
  await waitFor('.pairGrid a[href="#doc/v2-opposition"]')
  assert.ok(await p.locator('.pairGrid details a').count()===3)
  await click('.pairGrid h2 a');await waitFor('.original')
  assert.equal(await p.locator('main .references a').count(),2)
  await click('[data-action=search]');await p.fill('dialog input','трактор')
  await click('.result a[href="#doc/v2-village"]');await waitFor('.original')
  await jump('people');await waitFor('.peopleGrid');await click('[data-filter="经济学家"]')
  assert.equal(await p.locator('.personCard').count(),3)
  await click('.personCard');await waitFor('.biog')
  await p.goBack();await waitFor('.peopleGrid')
  assert.equal(await p.locator('.personCard').count(),3)
  await jump('archive/photos');await waitFor('.photoGrid');await click('.photoCard')
  await click('.fullPhoto');await waitFor('.zoom img');await p.keyboard.press('Escape')
  await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>location.hash==='#photo/v2-lenin')
 }else{
 await click('[data-action=toc]');await click('.tocList a[href="#chapter/7"]')
 await waitFor('.chart');await click('[data-count="133.45"]')
 assert.match(await p.textContent('#compare'),/1919.*51.4%/)
 await click('[data-lens="3"]');assert.match(await p.textContent('#lensText'),/代表能否被改选/)
 await click('summary');await waitFor('details[open] .ref')
 await click('.related .moreLink');await waitFor('.pairGrid')
 await p.goBack();await waitFor('.lens')
 assert.match(await p.textContent('#compare'),/1919.*51.4%/)
 assert.match(await p.textContent('#lensText'),/代表能否被改选/)
 assert.ok(await p.locator('details[open]').count()>0)
 await click('.related .moreLink');await waitFor('.pairGrid')
 await p.selectOption('[data-side="0"]','order')
 await p.waitForFunction(()=>location.hash.includes('/order/')&&document.querySelector('.pairGrid h2').innerText.includes('第一号'))
 await click('.pairGrid h2 a');await waitFor('.original')
 await p.goBack();await waitFor('.pairGrid')
 await click('[data-action=search]');await p.fill('dialog input','喀琅施塔得')
 await click('.result a[href="#doc/kronstadt"]');await waitFor('.original')
 assert.match(await p.textContent('.detail h1'),/喀琅施塔得/)
 if(width<780)await click('.tools .mobile')
 await click(width<780?'dialog a[href="#people"]':'#header a[href="#people"]')
 await waitFor('.peopleGrid');await click('[data-filter="白军"]')
 assert.equal(await p.locator('.personCard').count(),2)
 await click('.personCard');await waitFor('.biog')
 await p.goBack();await waitFor('.peopleGrid')
 assert.equal(await p.locator('.personCard').count(),2)
 await jump('archive/photos');await waitFor('.photoGrid')
 await click('.photoCard[href="#photo/speech"]');await waitFor('.fullPhoto')
 await click('.fullPhoto');await waitFor('.zoom img');await click('.zoom img')
 await waitFor('.zoom .enlarged');await p.keyboard.press('Escape')
 await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>location.hash==='#photo/red')
 }
 await jump(fourth?'chapter/32':third?'chapter/21':second?'chapter/12':'chapter/4');await waitFor('.lens')
 await p.evaluate(()=>document.querySelector('.related').scrollIntoView())
 const pos=await p.evaluate(()=>scrollY)
 await click('.docRow')
 await waitFor('.original')
 await p.goBack();await waitFor('.lens');await p.waitForTimeout(220)
 const restored=await p.evaluate(()=>scrollY)
 console.log(width,'scroll restoration:',pos,'->',restored)
 assert.ok(Math.abs(restored-pos)<20,'阅读位置未恢复')
 const issues=await p.evaluate(async()=>{
  const issues=[]
   const set=new Set(['guide','research',...RESEARCH_READINGS.map((_,i)=>'research/'+(i+1)),'sound','explore','home','people','archive','events','essays','archive/photos','archive/refs',...available.filter(t=>t.type!=='world').map(t=>t.key),...[...PAIRS,...bridges].map(p=>'archive/compare/'+p.slice(0,2).join('/'))])
  set.add('society')
  for(let n=1;n<=4;n++)set.add('society/shelf/'+n)
  // The exhaustive link walk needs every on-demand chapter and campaign.
  if(window.battleLinks)await Promise.all([readerParts.part('coast'),readerParts.part('battle')])
  await Promise.all(streetBook.books.map(b=>streetBook.prepare(b.id)))
  if(SOCIAL_BOOK.length!==streetBook.books.length)issues.push('分册未全部加载')
  for(const b of SOCIAL_BOOK){
   set.add('society/'+b.id)
   b.sections.forEach((s,i)=>set.add('society/'+b.id+'/'+(s.anchor||i+1)))
   for(const t of b.traces){
    if(CHAPTERS.some(c=>c.id===t.chapter))set.add('chapter/'+t.chapter+'/street-'+b.id)
   }
  }
  for(const href of set){
   history.replaceState(null,'','#'+href);route()
   if(!document.querySelector('#header a[href="world.html"]'))issues.push('missing companion link '+href)
   if(/^chapter\/\d+$/.test(href)){
    if(!document.querySelector('.analysis + .endNav + .afterword'))issues.push('正文后缺少翻章入口 '+href)
    if(!document.querySelector('.pageTurns [data-annotations]:not([hidden])'))issues.push('正文缺少注解 '+href)
    if(document.querySelector('.pageTurns a:last-child').hash!==document.querySelector('.endNav a:last-child').hash)issues.push('翻章去向不符 '+href)
    const expected=WORLD_DOSSIERS.filter(t=>t.chapters.includes(Number(href.split('/')[1])))
    for(const c of expected)if(!document.querySelector('main a[href="world.html#'+c.id+'"]'))issues.push('missing '+c.id+' '+href)
   }
   if(href.startsWith('event/')||href.startsWith('person/')){
     if(!document.querySelector('.tree .branch:nth-child(3)')||!document.querySelector('.clue blockquote'))issues.push('线索不足 '+href)
   }
   if(!document.querySelector('#main h1'))issues.push('no title '+href)
   if(document.documentElement.scrollWidth>innerWidth+1)issues.push('横向溢出 '+href)
   for(const a of document.querySelectorAll('a[href^="#"]')){
     if(a.hasAttribute('data-battle-link')){
       const [,chapter,kind,id,step]=a.hash.split('/')
       const battle=window.CAMPAIGNS?.find(c=>c.id===id)
       if(a.hash!=='#chapter/'+chapter+'/map/'+id+'/'+step||kind!=='map'||!CHAPTERS.some(c=>c.id==chapter)||!battle?.frames[+step-1])
         issues.push(href+' invalid campaign '+a.hash)
       continue
     }
     if(!set.has(a.hash.slice(1).replace(/\/resume$/,''))&&!a.hash.startsWith('#archive/compare/'))issues.push(href+' bad href '+a.hash)
   }
   if(/undefined|\[object Object\]|NaN/.test(document.querySelector('main').textContent))issues.push('bad data '+href)
  }
  if(current.no===3){
   const [total,...parts]=tables3.intercept.sets
   for(const col of [1,2]){
    if(parts.flat().reduce((sum,row)=>sum+row[col],0)!==total[0][col])issues.push('拦截表合计不符')
   }
  }
  if(extended){
   for(const left of comparePool)for(const right of comparePool){
    if(left===right)continue
    const html=comparison(left.id,right.id)
    if(!html.includes('href="'+docLink(left.id)+'"')||!html.includes('href="'+docLink(right.id)+'"'))issues.push('对读链接有误')
   }
  }
  for(const item of [...PHOTOS,...PEOPLE,...PHOTOS.filter(t=>t.fullSrc).map(t=>({src:t.fullSrc}))]){
    const img=new Image();img.src=item.src
    try{await img.decode()}catch{issues.push('missing '+item.src)}
  }
  return {issues,count:set.size}
 })
 console.log(file,'Width',width,'checked pages',issues.count,issues.issues,errors)
 await p.close()
 assert.deepEqual(issues.issues,[]);assert.deepEqual(errors,[])
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome'})
 try{for(const width of [1366,390])await check(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
