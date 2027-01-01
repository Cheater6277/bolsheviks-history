// data/social-reader.js
// 八卷共用同一组专题。章节插页的 section 指向母文章的证据段。
;(()=>{
 const shelves=[
  ['家与街坊','housing women school food civil refugees'],
  ['田地与车间','agriculture tax industry science'],
  ['权力与信念','party justice intel language ideology cinema'],
  ['战线与国界','army navy air mobilization diplomacy comintern']
 ]
 const images={housing:'v4-water',women:'v3-weaver',school:'v2-books',food:'v2-market',civil:'v2-union',refugees:'famine',agriculture:'v3-wagon',tax:'v2-grain',industry:'v3-tractor',science:'v2-exhibition',party:'v2-protest',justice:'v3-troika',intel:'v4-radio',language:'v4-exile',ideology:'v3-tent',cinema:'red',army:'soldiers',navy:'v4-lake',air:'v4-minsk',mobilization:'v4-nurse',diplomacy:'v4-convoy',comintern:'v2-trotsky'}
 window.SOCIAL_BOOK=[]
 const lookup=new Map(window.SOCIAL_SHELF.map(t=>[t.id,t]))
 const books=shelves.flatMap(([,ids],i)=>ids.split(' ').map(k=>lookup.get(k)).filter(Boolean).map(b=>({...b,shelf:i})))
 // Keep the short chapter inserts and shelf titles in the base reader.
 // The searchable full text arrives one subject group at a time.
 function load(group){
  return readerParts.part('social-'+group).then(()=>{
   for(const source of window.SOCIAL_BOOK){
    const book=books.find(b=>b.id===source.id)
    if(book&&!book.sources)Object.assign(book,source)
   }
  })
 }
 function prepare(id){
  const book=books.find(b=>b.id===id)
  if(!book||book.sources&&window.streetPlates)return null
  return Promise.all([load(book.group),readerParts.part('coast'),readerParts.part('plates')])
 }
 let timer
 function searchMore(onLoad){
  clearTimeout(timer)
  const missing=new Set(books.filter(b=>!b.sources).map(b=>b.group))
  if(!missing.size)return
  const hint=document.createElement('p')
  hint.style.cssText='font:14px/1.6 system-ui;padding:10px 0;opacity:.8'
  hint.setAttribute('role','status')
  hint.textContent='正在检索《人间苏联》全文…'
  document.querySelector('#results')?.prepend(hint)
  timer=setTimeout(async()=>{
   if(!hint.isConnected)return
   const results=await Promise.allSettled(Array.from(missing,load))
   if(!hint.isConnected)return
   if(results.some(r=>r.status==='rejected')){
    hint.textContent='网络中断，当前结果仅含已载入的内容。'
    const retry=document.createElement('button')
    retry.textContent='重试'
    retry.onclick=onLoad
    hint.append(retry)
   }else onLoad()
  },250)
 }
 const traces=books.flatMap(book=>book.traces.map(t=>({...t,book})))
 const forChapter=n=>traces.filter(t=>t.chapter===n)
 const url=(b,i)=>'#society/'+b.id+(i?'/'+i:'')
 const photo=b=>findEntry('photo',images[b.id])
 const results=q=>!q.trim()?[]:books.map(b=>{
  const words=q.trim().toLowerCase().split(/\s+/)
  const found=b.sections.findIndex(s=>{
   const text=[s.date,s.title,...(s.body||[]),...(s.refs||[]).map(i=>b.sources[i-1][0])].join(' ').toLowerCase()
   return words.every(w=>text.includes(w))
  })
  return {...b,found}
 }).filter(b=>{
  if(b.found>=0)return true
  const text=[b.name,b.title,b.lead,...b.sections.flatMap(s=>[s.date,s.title,...(s.body||[])]),...b.traces.flatMap(t=>[t.title,t.body])].join(' ').toLowerCase()
  return q.trim().toLowerCase().split(/\s+/).every(w=>text.includes(w))
 })
 const hits=list=>list.map(b=>`<div class="result"><a href="${url(b)}"><span>民间史</span><div><b>${esc(b.title)}</b><p>${esc(b.name)}</p></div>↗</a>${b.found>=0?`<a class="streetHit" href="${url(b,b.sections[b.found].anchor||b.found+1)}"><span>第 ${pad(b.found+1)} 章</span><div>${esc(b.sections[b.found].title)}</div>→</a>`:''}</div>`).join('')
 function invite(){
  const show=['school','tax','industry','housing','science','party','food','party'][current.no-1],b=lookup.get(show)
  return `<div class="wrap streetGate">
    <a href="#society"><span>跨卷专题　/　${books.length} 册</span><h2>人间苏联　↗</h2><p>日记、家书、口述与地方档案</p></a>
    <a href="${url(b)}"><img ${bookImage(photo(b).src)} alt=""><div><span>本卷选读　/　${b.name}</span><h3>${esc(b.title)}</h3></div></a>
   </div>`
 }
 const atlas=(id='daily-kursk')=>`<a class="fieldCover" href="data/field.html#${id}"><img ${bookImage('assets/social-berlin.jpg')} alt=""><div><small>1915 — 1945　/　24 组交互战图</small><b>战地地图室</b><small>四场战役逐日图 · 从战线到街道</small></div><i>↗</i></a>
 <div class="dailyShelf" aria-label="四大战役逐日图">${[
  ['moscow','莫斯科','图拉南郊','1941','10'],
  ['stalingrad','斯大林格勒','一号车站与渡口','1942','15'],
  ['kursk','库尔斯克','普罗霍罗夫卡','1943','12'],
  ['berlin','柏林','从运河到国会大厦','1945','10']
 ].map(([key,name,region,year,days])=>`<a href="data/field.html#daily-${key}"><small>${year}　/　${days} 日</small><b>${name} ↗</b><span>${region}</span></a>`).join('')}</div>`
 function index(group){
  const i=Number(group)-1, selection=shelves[i]?books.filter(b=>b.shelf===i):books
  const cover=findEntry('photo','v4-water')
  return `<div class="streetIndex wrap">
   <a href="#home" class="streetUp">← 回到本卷主线</a>
   <header><div><span>社会生活史　/　${books.length} 册 · ${books.reduce((n,b)=>n+b.sections.length,0)} 章</span><h1>人间苏联</h1>
    <p>列宁格勒解围以后，妮娜回到家门前。房里已经住进了别人。她的妹妹塔尼娅留下过一本日记，市里还留着一本住户登记簿。两本册子记下了这个家不同的结局。</p>
    <a href="#society/housing">从这间房读起　→</a></div>
    <a href="${nodeUrl(cover)}"><img ${bookImage(cover.src,'hero')} alt="${esc(cover.title)}"><small>${esc(cover.title)}　·　${esc(cover.date)} ↗</small></a></header>
   ${!shelves[i]||i===3?atlas():''}
   <nav aria-label="按题材选择">${['全部',...shelves.map(s=>s[0])].map((s,j)=>`<a ${(shelves[i]?i+1:0)===j?'aria-current="page"':''} href="#society${j?'/shelf/'+j:''}">${s}</a>`).join('')}</nav>
   <div class="streetList">${selection.map(b=>`<a href="${url(b)}"><img ${bookImage(photo(b).src)} alt=""><div><span>${pad(books.indexOf(b)+1)}　/　${b.name}　·　${b.sections.length} 章</span><h2>${esc(b.title)}</h2><p>${esc(b.lead)}</p></div></a>`).join('')}</div></div>`
 }
 const sources=(b,s)=>`<details class="streetDocs"><summary>本章依据　${s.refs.length} 项</summary>${s.refs.map(i=>{
  const [title,href,why]=b.sources[i-1]
  return `<div><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a><p>${esc(why)}</p></div>`
 }).join('')}</details>`
 const fragments={
  housing:[3,3,'亚历山大·克鲁特回忆返城','Бабушка и дядя уговаривали его съехать. Но он отказывался.','奶奶和叔叔都劝他搬走，可他不肯。','亲属称谓为便译，俄文未区分父系、母系。拒绝搬走的是孩子父母的朋友。仅凭回忆，无法知道他当初怎样得到钥匙。'],
  diplomacy:[3,5,'瓦莲京娜·К.口述','Все мы рассказывали все тоже самое несколько раз.','同样的事，我们每个人都讲了好几遍。','保留俄文转写的拼写。她记得反复讲述，至于审查员有没有另找证人核实，她用的是推测语气。'],
  cinema:[1,1,'民间笑话，阿普捷卡尔转述','Ждем, когда выплывет.','等着看他游上来。','传记引述的是流传的笑话，没有给第一位说话者安上姓名。'],
  comintern:[2,3,'海伍德回忆国际列宁学校','These discussions brought out our lack of knowledge of our own U.S. history','讨论暴露了我们对自己国家美国的历史了解得多么少。','这里的“我们”指当时参加讨论的学员。自传作者多年以后写下这句话。','en'],
  ideology:[1,3,'斯捷潘·波德卢勃内的日记，访谈转引','Правда, они мелкие, для постороннего человека незаметны','诚然，这些毛病很小，旁人根本看不出来。','“毛病”是按上文补出的指代。他评判自己的尺度比想象中的旁观者更苛刻。'],
  school:[3,5,'伊万写于 1940 年十二月，研究者英译','the quill scratches the paper like a good plough','笔尖刮着纸，像一把好犁。','译自剑桥大学刊出的英文节选。这里可看见乡村劳动如何进入少年的写作。','en']
 }
 function extra(b,n){
  if(b.id==='women'&&n===2)return '<div class="timeUse"><b>1924 年　/　城市工人的工作日</b><div>'+['家务合计','备餐','照料儿童','其他家务','生产劳动','可支配时间','学习与文化'].map((s,i)=>'<button type="button" data-labour="'+i+'" aria-pressed="'+(i===0)+'">'+s+'</button>').join('')+'</div><div aria-live="polite">'+timeRows(0)+'</div><small>满格为 9 小时，差值四舍五入到分钟。备餐和照料儿童已计入家务，学习与文化属于可支配时间，购物与排队另计。见本节联合国统计表 3.5。</small></div>'
  const e=fragments[b.id]
  if(!e||e[0]!==n)return ''
  const [,ref,speaker,words,translation,note,lang='ru']=e
  return '<details class="streetQuote"><summary>对照'+(lang==='ru'?'俄文':'英文')+'　/　'+speaker+'</summary><blockquote lang="'+lang+'">'+words+'</blockquote><p>'+translation+'</p><small>'+note+'</small><a target="_blank" rel="noopener noreferrer" href="'+esc(b.sources[ref-1][1])+'">查阅底本 ↗</a></details>'
 }
 function timeRows(i){
  const values=[[4.8,1.72],[2.56,.48],[.53,.16],[1.71,1.08],[8.21,8.28],[1.83,3.54],[.68,1.86]][i]
  return values.map((v,j)=>'<div class="timeRow">'+(j?'男':'女')+'<div><i style="width:'+v/9*100+'%"></i></div><b>'+v.toFixed(2)+' 小时</b></div>').join('')+'<strong>两组平均相差约 '+Math.round(Math.abs(values[0]-values[1])*60)+' 分钟</strong>'
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-labour]')
  if(!btn)return
  const el=btn.closest('.timeUse')
  el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  el.querySelector('[aria-live]').innerHTML=timeRows(+btn.dataset.labour)
 })
 const partner={party:'ideology',ideology:'party',school:'ideology',housing:'civil',civil:'housing',industry:'women',women:'industry',air:'army',army:'air',navy:'science',science:'navy',tax:'agriculture',agriculture:'food',food:'tax',diplomacy:'refugees',refugees:'diplomacy',language:'school',mobilization:'housing',justice:'party',cinema:'army',comintern:'language',intel:'diplomacy'}
 function article(id,part){
  const b=books.find(x=>x.id===id)
  if(!b)return index(id==='shelf'?part:0)
  const i=books.indexOf(b),other=lookup.get(partner[b.id]),pic=photo(b)
  const next=books[(i+1)%books.length]
  const link=j=>url(b,b.sections[j].anchor||j+1)
  const toc=b.sections.map((s,j)=>`<a href="${link(j)}"><span>${pad(j+1)}</span><div>${esc(s.title)}<small>${esc(s.date)}　·　约 ${Math.ceil(s.body.join('').length/280)} 分钟</small></div>↘</a>`).join('')
  const chapter=(s,j)=>`<section class="prose" data-street-part="${s.anchor||j+1}">
    <span><a href="${link(j)}" aria-label="第 ${j+1} 章链接">第 ${pad(j+1)} 章</a>　/　${esc(s.date)}</span>
    <h2>${esc(s.title)}</h2>${streetPlates.content(b,s,j)}
    ${extra(b,s.anchor||j+1)}${sources(b,s)}
    <nav class="streetTurn">${j?`<a href="${link(j-1)}">← 上章</a>`:'<a href="#society">← 书架</a>'}<button data-action="sections">本册目录</button>${j+1<b.sections.length?`<a href="${link(j+1)}">下章 →</a>`:`<a href="${url(next)}">下册 →</a>`}</nav>
   </section>`
  return `<article class="wrap streetArticle">
   <div class="measure">
    <nav class="streetTop"><a href="#society">← 人间苏联</a><button data-action="sections">分章目录</button><button data-annotations hidden>随文注解</button></nav>
    <header><span>${pad(i+1)}　/　${b.name}　·　${b.sections.length} 章　·　约 ${Math.ceil(b.sections.flatMap(s=>s.body).join('').length/280)} 分钟</span><h1>${esc(b.title)}</h1></header>
    <p class="lead">${esc(b.lead)}</p>
    <figure><a href="${nodeUrl(pic)}"><img ${bookImage(pic.src,'figure')} alt="${esc(pic.title)}"><figcaption>资料图　/　${esc(pic.title)}　${esc(pic.date)}　↗</figcaption></a></figure>
    ${['army','navy','air','mobilization'].includes(b.id)?atlas(({navy:'detail-ladoga',air:'daily-stalingrad',mobilization:'barbarossa'})[b.id]):''}
    <nav class="streetContents" aria-label="本册目录"><b>本册目录</b>${toc}</nav>
    ${streetPlates.land(b)}${b.sections.map(chapter).join('')}
    <section class="streetBack"><h2>回到主线</h2>${chapterOrder.filter(c=>b.traces.some(t=>t.chapter===c.id)).map(c=>`<a href="${nodeUrl(c)}/street-${id}">${chapterLabel(c.id)}　${esc(c.title)}　↗</a>`).join('')}</section>
    <section class="streetBack"><h2>接着读</h2>${[...new Set([other,next])].filter(Boolean).map(j=>`<a href="${url(j)}"><span>${j===other?'对读':'下一册'}　/　${j.name}</span>${esc(j.title)} →</a>`).join('')}<a href="#society">全部专题 →</a></section>
   </div></article><div id="progress"></div>`
 }
 // 每个主线段落最多接一份展开的材料，其他材料可按需展开。
 const after=[0,9,11,13,7,6,3,7,4,5,8,5,10,5,10,3,8,7,8,5,10,9,9,7,7,5,"afterword",12,12,5,7,7,8,10,4,11,10]
 function insert(c,i){
  const items=forChapter(c.id)
  const at=after[c.id]
  if(!items.length||i!==(at==='afterword'?at:Math.min(c.sections.length,at)-1))return ''
  return `<section class="streetNote"><span>民间记录　/　${items.length} 则</span>${items.map((t,j)=>{
   const story=`<p>${esc(t.body)}</p><a href="${url(t.book,t.book.sections[t.section-1].anchor||t.section)}">${esc(t.book.name)}　·　阅读全文与出处 ↗</a>`
   return j?`<details data-street-id="${t.book.id}"><summary>${esc(t.title)}</summary>${story}</details>`:`<div data-street-id="${t.book.id}"><h2>${esc(t.title)}</h2>${story}</div>`
  }).join('')}</section>`
 }
 function locate(page,part){
  const target=page==='chapter'&&part?.startsWith('street-')?Array.from(document.querySelectorAll('[data-street-id]')).find(el=>el.dataset.streetId===part.slice(7)):page==='society'?Array.from(document.querySelectorAll('[data-street-part]')).find(el=>el.dataset.streetPart===part):null
  if(!target)return
  if(target.tagName==='DETAILS')target.open=true
  target.scrollIntoView()
  const y=scrollY
  document.fonts.ready.then(()=>{if(target.isConnected&&Math.abs(scrollY-y)<5)target.scrollIntoView()})
 }
 window.streetBook={prepare,searchMore,books,invite,article,insert,locate,forChapter,results,hits}
})()

;
// experience.js
﻿'use strict'
// 轻量目录只负责导航。人物、事件和所有摘录均回到各卷原页。
const catalogue=window.HISTORY_DIRECTORY
const trips=window.HISTORY_PATHS
const digests=window.HISTORY_GUIDE
const stories=window.HISTORY_TRAILS||[]
const findEntry=(type,id)=>catalogue.find(t=>t.type===type&&t.id==id)
const chapterEntry=n=>findEntry('chapter',n)
// 主目录按各卷源稿排好。永久编号只用于定位，不能拿来推算前后章。
const chapterOrder=catalogue.filter(t=>t.type==='chapter')
const chapterNeighbor=(id,step)=>{
 const at=chapterOrder.findIndex(t=>t.id===Number(id))
 return at<0?undefined:chapterOrder[at+step]
}
const chapterLabel=id=>chapterEntry(id)?.label||'第 '+pad(id)+' 章'
const chapterMarker=id=>chapterEntry(id)?.label||pad(id)
const chapterKeywords=id=>['第'+id+'章','第'+numeral[id]+'章','第 '+id+' 章',
 id===58?'全书终章 哲学终章 谁有权代表劳动者':''].join(' ')
const dest=(v,hash='home')=>(current.no===v?'':volumes[v-1].file)+'#'+hash
const shortVol=n=>'卷'+numeral[n]
const storyUrl=t=>dest(t.vol,'trail/'+t.id)
const nodeUrl=t=>dest(t.vol,t.type+'/'+t.id)
const nodeFrom=key=>findEntry(...key.split('/'))
const listUnique=a=>[...new Set(a)]
const openEntry=(item,label='',thumb='')=>`<a class="nodeLink" href="${nodeUrl(item)}">${thumb?`<img ${bookImage(thumb)} alt="">`:''}<span><small>${label||labels[item.type]}${item.date?'　'+item.date:''}</small><b>${esc(item.title)}</b>${item.role?`<em>${esc(item.role)}</em>`:''}</span>${icon('forward',16)}</a>`
function sceneLink(no){
 const item=chapterEntry(no)
 return openEntry(item,chapterLabel(no),item.src)
}
const signatures={
 grain:'<path d="M16 62Q31 47 50 13M25 48Q11 42 18 27Q30 33 25 48ZM33 36Q22 27 29 17Q39 24 33 36ZM41 25Q35 12 45 6Q50 15 41 25ZM49 15Q49 5 61 3Q60 14 49 15ZM43 25Q51 13 64 18Q58 29 43 25ZM35 38Q44 25 59 30Q50 42 35 38ZM26 50Q35 38 48 45Q41 54 26 50Z"/>',
 voice:'<path d="M6 29L19 24L55 8V54L19 39 6 36ZM19 24V39M13 38L21 58H29L23 41M61 18Q72 31 61 44M49 20V42"/><path d="M2 24V41"/>',
 compass:'<circle cx="34" cy="34" r="26"/><path d="M34 1V13M34 55V67M1 34H13M55 34H67M19 49 28 28 49 19 40 40Z M28 28L40 40M11 11 15 15 M57 57 53 53 M11 57 15 53M57 11 53 15"/>',
 letter:'<path d="M5 15H63V54H5Z M5 15 34 38 63 15 M5 54 25 31 M63 54 43 31 M32 48H47 M40 44H47M10 22V30"/>'
}
const motif=m=>`<svg class="motif" viewBox="0 0 68 68" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${signatures[m]}</svg>`
function argumentHome(){
 const a=window.CORE_ARGUMENT,v=window.VOLUME_ARGUMENTS[current.no]
 return `<section class="wrap coreArgument"><div class="coreEyebrow">本卷论题 · ${years}</div><h2>${v.title}</h2><p class="coreThesis">${v.thesis}</p><p>${v.turn}</p><div class="coreActions"><a href="#guide">先读八卷总论 ${icon('next',17)}</a><a href="#chapter/${current.first}">进入本卷第一章 ${icon('next',17)}</a></div></section>`
}
function secondaryGateways(){
 const faces=['lenin','kollontai','v3-stalin','v4-zhukov'].map(id=>findEntry('person',id))
 return `<section class="wrap secondaryGateways"><div>
 <a class="collectionEntry" href="people.html"><div class="faceStrip">${join(faces,p=>`<img ${bookImage(p.src)} alt="${p.title}">`)}</div>
 <small>人物传记 · 书信、日记与回忆</small><h2>时代人物志 ${icon('open',22)}</h2><p>从普列汉诺夫到曼纳海姆，从矿工到守楼的军士。沿着一场争论、一座城市或一次战役，读同时代人的不同经历。</p></a></div><div>
 <a class="collectionEntry" href="world.html"><div class="faceStrip"><img ${bookImage('assets/world/rapallo.jpg')} alt="拉巴洛会议"></div>
 <small>国际史别册 · 1917 — 1949</small><h2>世界与苏联 ${icon('open',22)}</h2><p>十章专题与十二篇国别史，从基辅、华沙、贝尔格莱德和广州观察革命与国家的选择。</p></a><a class="atlasInvite" href="world.html#countries">国别史　${icon('open',16)}</a> <a class="atlasInvite" href="world.html#routes">外交地图　${icon('open',16)}</a> <a class="atlasInvite" href="${current.no===4?'volume-4.html#chapter/29/map/barbarossa':'index.html#chapter/5/map/east'}">战役地图　${icon('open',16)}</a></div>
 <nav><a href="#society">民间史专题 ↗</a><a href="people.html">人物传记 ${icon('next',17)}</a><a href="world.html">国际史别册 ${icon('next',17)}</a><a href="#sound">声音档案 ${icon('music',17)}</a><a href="#explore">生活与支线 ${icon('fork',17)}</a><a href="#events">关键事件 ${icon('calendar',17)}</a><a href="#people">本卷人物 ${icon('people',17)}</a><a href="#essays">思想专题 ${icon('idea',17)}</a><a href="#archive">原始文献 ${icon('book',17)}</a><a href="#archive/photos">图像档案 ${icon('photo',17)}</a></nav></section>`
}
function paperTrail(ch,part){
 const t=window.PAPER_TRAILS[ch]
 if(!t||t.part!==part)return ''
 const page=(i)=>{
  const [,title,copy,source,url]=t.items[i]
  const jump=url?ext(url,source):`<a class="ext" href="#event/${source}">查看事件与出处 ${icon('next',16)}</a>`
  return `<div data-sheet="${i}" ${i?'hidden':''}><h3>${title}</h3><p>${copy}</p>${jump}</div>`
 }
 return `<details class="paperTrail"><summary><span><small>档案对读　/　${t.date}</small><strong>${t.title}</strong></span>${icon('down',19)}</summary>
 <div role="group" aria-label="按日期查看文件">${join(t.items,([date],i)=>`<button aria-pressed="${i===0}" data-leaf="${i}">${date}</button>`)}</div>
 <div aria-live="polite">${join(t.items,(_,i)=>page(i))}</div></details>`
}
function coreGuide(){
 const a=window.CORE_ARGUMENT
 const cases=[2,4,7,15,19,31]
 return `<article class="wrap coreGuide">${introTop('八卷总论')}
 <h1>${a.title}</h1><p class="coreDek">${a.dek}</p><p class="coreLead">${a.lead}</p>
 <a href="#research" class="studyLink">史学与文献　·　八组对读 ${icon("next",18)}</a>
 <a href="${dest(8,'chapter/59')}" class="studyLink">第八卷　改革与解体 ${icon("next",18)}</a>
 <a href="${nodeUrl(chapterEntry(58))}" class="studyLink">${chapterLabel(58)}　${esc(chapterEntry(58).title)} ${icon("next",18)}</a>
 <div class="propositionList">${join(a.propositions,([title,text],i)=>`<section><span>${pad(i+1)}</span><div><h2>${title}</h2><p>${text}</p>${sceneLink(cases[i])}</div></section>`)}</div>
 <section class="prose reckoning"><h2>革命留下了哪些可以继承的经验</h2>
 <p>早年《火星报》要求一家工厂的通讯员向别处的工人解释本地的斗争。到了 1937 年，织工维诺格拉多娃还能在《真理报》上追究纱线和机修的问题，却抱怨厂里不肯把熟悉故障的工人召集起来。两张报纸之间隔着一次革命。把知识从车间送到全国的能力有了长足进步，组织一次本厂讨论竟成了更困难的事。</p>
 <p>从列宁的实践里，可以分别继承两件事。平时要给处境不同的人留下彼此联络、把争论带到本地以外的办法。到了危急时刻，还要敢于承认自己预期的援军没有来，改变原定的纲领和部署。布列斯特的争论之所以值得反复读，也因为主张革命战争、拒签和约和立即签字的三种意见，都曾经有机会争取多数。</p>
 <p>困难在于，临时放弃一项政策，与夺走别人要求改变政策的能力，后果很不一样。1928 年已有地方干部写信反对把不肯卖粮的农户当作投机犯。1933 年也有人把饥饿和外逃的情形报告中央。批评这些政策，无须要求当事人预知几十年后的结局。只要承认同时代的异议也属于当时已经具备的知识，便得追究谁读到了警告、谁有权改变决定、谁被迫承受等待的代价。</p>
 <p>战后，这个问题从车间跟到了复员站、食堂和矿区。一家工厂有责任给退伍军人安排工作，工人却未必有权离开这家工厂。第五卷追究这种不对称怎样影响人们度过饥荒、参与重建和要求改变劳动条件的机会。</p>
 ${sceneLink(22)}${sceneLink(37)}<p>1956 年的秘密报告承认领导人可能滥权，1964 年的中央全会又让在任第一书记离开了职位。可是，如果一座工厂的工资规定不合理，工人能循着哪一条路去换掉替他们作决定的人？第六卷从这个反差进入解冻年代。</p>${sceneLink(47)}${sceneLink(50)}<p>1966 年，干部轮换不再规定最低比例。此后十多年，苏联与美国坐到一张谈判桌前，也为让商店里有肉卖而在海外筹粮。追踪一个部长能改变什么，再看一名矿工要找谁才能改变自己的处境。</p>${sceneLink(51)}${sceneLink(55)}${sceneLink(57)}
 <p>到了第八卷，矿工自己挑选了代表。代表可以谈下井路上花的时间算不算工时，也得追问谁来兑现谈妥的条件。等到苏联解体，连从前的工龄该由哪个国家承认，都要重新商量。</p>${sceneLink(62)}${sceneLink(66)}${sceneLink(58)}</section>
 <a class="studyLink" href="data/turn/index.html">独立卷　档案长篇 ${icon('next',18)}</a><aside class="methodNote"><small>阅读方法</small><p>${a.method}</p></aside>
 <div class="volumeArguments">${join(volumes,v=>{const x=window.VOLUME_ARGUMENTS[v.no];return `<a href="${dest(v.no)}"><small>第${numeral[v.no]}卷 · ${v.period}</small><h2>${x.title}</h2><p>${x.thesis}</p><strong>进入本卷 ${icon('open',16)}</strong></a>`})}</div></article><div id="progress"></div>`
}
function worldLinks(chapter){
 const items=window.WORLD_DOSSIERS.filter(d=>d.chapters.includes(chapter))
 if(!items.length)return ''
 return `<details class="sources"><summary>世界与苏联 · 相关章节 ${items.length} ${icon('down',16)}</summary>${join(items,t=>`<a class="inlineLink" href="world.html#${t.id}"><span>别册 ${pad(t.order)}</span>${t.title}${icon('open',17)}</a>`)}</details>`
}
function bibliography(detail){
 const studies=window.RESEARCH_READINGS
 const i=Number(detail)-1
 const selected=Number.isInteger(i)&&studies[i]
 const jump=j=>'<a class="studyLink" href="#research/'+(j+1)+'"><small>'+pad(j+1)+'</small><span>'+studies[j].title+'</span>'+icon('next',18)+'</a>'
 return `<article class="wrap coreGuide studyGuide">${introTop('史学与文献')}<h1>${selected?selected.title:'八组史料与研究对读'}</h1>
 ${selected?`<p class="coreDek">${selected.book}</p><section class="prose">${join(selected.body,p=>'<p>'+p+'</p>')}</section>
 <div class="references"><h3>版本与出处</h3>${join(selected.refs,([label,url])=>ext(url,label))}</div>
 <section class="related">${headLine('回到历史现场')}${join(selected.chapters,sceneLink)}</section>
 <a class="studyLink" href="#research">${icon('prev',18)} 查看全部对读</a>`:`
 <p class="coreLead">在工厂里，政治权力表现为谁可以开除谁。在一支溃退的军队里，权力还取决于撤退的命令能否赶在包围圈合拢以前送到。以下六篇短文从统计表、演说、电报和战役地图出发，讨论历史学家怎样处理同一件事留下的不同证据。</p>
 ${join(studies,(_,j)=>jump(j))}
 <aside class="methodNote"><small>关于版本</small><p>书目链接中分别标出出版社简介、摘要、试读与演讲。文中的案例分析由本站撰写，原始文件、研究者的解释与编者的推论分别交代。俄文译文与原文可在各卷的文献档案中对读。</p></aside>`}
 <a class="studyLink" href="#guide">八卷总论 ${icon('next',18)}</a></article><div id="progress"></div>`
}
function soundArchive(){
 const classics=[['《神圣的战争》','Священная война','1941年的动员语言怎样把祖国、人民与反法西斯战争接在一起。'],['《喀秋莎》','Катюша','一首抒情歌怎样在战争经验中获得新的公共生命。'],['《草原啊，草原》','Полюшко-поле','工业化年代的群众歌曲如何把速度、土地与军队组合起来。'],['《道路》','Эх, дороги','胜利叙事之外，歌曲怎样保存普通士兵的疲惫和死亡。'],['《斯拉夫女人的告别》','Прощание славянки','帝俄军乐为什么能穿过革命断裂，在卫国战争中重新出现。'],['《伏尔加船夫曲》','Эй, ухнем!','劳动节奏如何从民歌进入合唱团的国家舞台。']]
 return `<article class="wrap soundArchive">${introTop('音乐与历史')}<h1>声音档案</h1><p class="coreLead">从 1942 年银幕上的《蓝色的头巾》，听到红旗歌舞团唱意大利语的《啊，朋友再见》。在曲名右侧展开版本，可以比较同一首作品的合唱、器乐与手风琴。八卷正文每章有三首配乐，部分选用后来的录音回望当年的故事。点歌后会保留手选曲目，打开「跟随章节」即可回到本章。</p>
 <div class="soundChoices"><button data-vocal-play>${icon('music',22)} 原声精选</button><button data-vocal-play="MIDI">${icon('music',22)} MIDI 器乐</button><button data-vocal-play="手风琴">${icon('music',22)} 手风琴</button><button class="soundOpen" data-records="演唱">选曲</button></div>
 <div class="chapterRecords"><div class="reelTitle">按主题选听</div>
 ${join([['革命','革命与工人运动'],['内战','苏俄内战与红军'],['建设','社会主义建设'],['卫国战争','卫国战争与胜利纪念'],['青春','少年与青春'],['战后','战后传唱的歌曲'],['国际','国际主义'],['民歌','民歌与故乡']],([era,label])=>`<button data-records="${era}"><i aria-hidden="true">♫</i><span>${label}</span><em>选曲 →</em></button>`)}
 </div>
 ${window.historyVoices.render('archive')}
 <div id="soundTracks"></div>
 <h2 class="soundHeading">从民歌到军歌　·　六首作品的背景</h2>
 <div class="soundList">${join(classics,([cn,ru,note],i)=>`<article><span>${pad(i+1)}</span><div><h2>${cn}</h2><p lang="ru">${ru}</p><p>${note}</p></div></article>`)}</div>
 <aside class="methodNote"><small>亚历山德罗夫红旗歌舞团</small><p>同一首民歌，独唱和男声合唱的气息、重音、速度常有很大区别。听《伏尔加纤夫歌》时，留意领唱与齐唱如何交接。这六则短文介绍相关作品，本站收录的音频和版本信息见上方曲库。</p><a class="ext" href="https://redarmychorus.mil.ru/" target="_blank" rel="noopener noreferrer">亚历山德罗夫歌舞团官网 ${icon('open',15)}</a></aside></article>`
}
function renderTracks(){
 const root=document.querySelector('#soundTracks'),tracks=window.historyMusic?.works()
 if(!root||!tracks)return
 root.innerHTML=`<h2 class="soundHeading">站内曲库　·　${tracks.length} 首</h2>`+join(tracks,({song:t,index},i)=>`<button class="soundTrack" data-listen="${index}" aria-label="在唱片机打开${esc(t.title)}"><i>${pad(i+1)}</i><span><b>${esc(t.title)}</b><em lang="${t.lang||'ru'}">${esc(t.ru)}</em><span>${t.vocal?esc(t.vocal)+' · ':window.VOCAL_EDITIONS[t.id]?'器乐优先 · 可听原声 · ':''}${esc(t.credit)}</span></span><time>${Math.floor(t.length/60)}:${pad(t.length%60)}</time>${icon('music',19)}</button>`)
}
window.addEventListener('historymusicready',renderTracks)
window.addEventListener('musiceditionchange',renderTracks)
function pathCard(t){
 return `<a class="pathCard" href="#path/${t.id}"><span class="stampArt">${motif(t.motif)}</span><div><small>${t.tag}　 /　跨越八卷</small><h3>${t.title}</h3></div>${icon('next',18)}</a>`
}
function tripHome(){

 return `<a class="wrap paperInvite" href="#guide"><div class="fanned">${[2,11,22,31].map(n=>`<img ${bookImage(chapterEntry(n).src)} alt="">`).join("")}</div><div><small>八卷导读　 /　1914 — 1991</small><strong>八次转折，读懂历史主线</strong></div>${icon("next",18)}</a><section class="wrap atlasBar"><a href="#guide"><span class="atlasIcon">${icon('map',25)}</span><div><small>1914 — 1991</small><strong>八卷导读</strong><p>八次转折，读懂历史主线</p></div>${icon('next',19)}</a>
 <a href="#explore"><span class="atlasIcon">${icon('fork',24)}</span><div><small>从兴趣出发</small><strong>探索支线</strong><p>从人物、外交到日常生活</p></div>${icon('next',19)}</a>
 <button data-action="music"><span class="vinylMark"></span><div><small>听见俄罗斯</small><strong>民歌唱片</strong><p>边读边听，了解曲中故事</p></div>${icon('play',19)}</button></section>`
}
function tripPreview(){
 const items=stories.filter(x=>x.vol===current.no)
 return `<section class="wrap more">${headLine('另一条路',`<a class="moreLink" href="#explore">探索全部 ${icon('next',18)}</a>`)}<div class="trailGrid">${join(items.slice(0,3),storyCard)}</div></section>`
}
function introTop(word){
 return `<div class="kicker"><b>${word}</b><i></i><span>1914 — 1991</span></div>`
}
function guide(){
 return `<article class="wrap atlasPage">${introTop('八卷导读')}<h1>革命以后，谁做了主人？</h1>
 <p class="atlasSub">从彼得格勒的工厂读到别洛韦日森林。第八卷写到联盟解体和工龄的跨国承认，全书终章回到工人怎样挑选自己的代表。</p>
 <div class="stages" role="group" aria-label="选择时期">${join(volumes,(v,i)=>`<button data-era="${i}" aria-pressed="${!i}"><span>${v.period.slice(0,4)}</span><i></i>${v.title}</button>`)}</div>
 <div id="panorama">${eraBody(0)}</div>
 <section class="more">${headLine('换一条线读')}<div class="pathGrid">${join(trips,pathCard)}</div></section></article>`
}
function eraBody(i){
 const e=digests[i],v=volumes[i],img=chapterEntry(e.photo),p=findEntry('person',e.person)
 return `<div class="panorama"><a href="${nodeUrl(img)}" class="panPhoto"><img ${bookImage(img.src,'figure')} alt=""><div><small>第${numeral[i+1]}卷　/　${v.period}</small><h2>${e.title}</h2><span>${icon('book',16)} 第${pad(img.id)}章 · ${img.title}</span></div></a>
 <section class="panText"><h2 aria-live="polite">${e.hook}</h2><p>${e.lead}</p><p>${e.turn}</p><p>${e.after}</p>
 <div class="panBottom"><a href="${dest(v.no)}">读第${numeral[i+1]}卷 ${icon('open',16)}</a>${i<volumes.length-1?`<button data-next-era="${i+1}">${volumes[i+1].period.slice(0,4)} 年以后 ${icon('next',18)}</button>`:'<a href="#explore">按兴趣探索 '+icon('next',17)+'</a>'}</div></section></div>
 <div class="panEvidence">${openEntry(p,'从人物读',p.src)}${openEntry(findEntry('event',e.event),'一次转折')}${openEntry(findEntry('doc',e.doc),'一份史料')}</div>
 <details class="guideNotes"><summary>${icon('list',18)} 本段涉及的章节 <span>${e.chapters.length}</span>${icon('down',16)}</summary><div class="branches">${join(e.chapters,sceneLink)}</div></details>`
}
function storyCard(t){
 const picItem=findEntry('photo',t.photo)
 const first=window.SIDE_VIEWS[t.id]?.[0]
 const preview=t.id==='odessa'?'assets/sides/boots.jpg':first&&t.id!=='ticket'?'assets/sides/'+first[0]+'.jpg':picItem.src
 return `<a class="trailCard" href="${storyUrl(t)}"><div class="trailPic"><img ${bookImage(preview)} alt=""><span>${shortVol(t.vol)}　/　${t.tag}</span></div><h3>${t.title} ${icon('open',17)}</h3><p>${t.lead}</p></a>`
}
function explore(){
 return `<article class="wrap atlasPage">${introTop('跨卷探索')}<h1>从一件小事读起</h1>
 <p class="atlasSub">选一件东西，沿着它走过八卷。也可以往下翻，从一场谈判、一段见闻进入历史。</p>
 <div class="pathGrid">${join(trips,pathCard)}</div>
 <div class="twoShelves"><a href="#people">${icon('people')} 本卷人物 ${icon('next',17)}</a><a href="#events">${icon('calendar')} 本卷事件 ${icon('next',17)}</a><button data-action="searchAll">${icon('search')} 搜索八卷</button></div>
 <section class="more">${headLine('时代侧面')}<div class="filters" role="group" aria-label="按兴趣选择">${join(['全部',...new Set(stories.map(t=>t.tag))],(label,i)=>`<button data-genre="${label}" aria-pressed="${!i}">${label}</button>`)}</div>
 <div class="trailGrid" id="allTrails">${join(stories,storyCard)}</div></section>
 </article>`
}
function pathScreen(t){
 const seq=trips.indexOf(t)
 return `<article class="wrap detail feature pathStory">${topActions('path',t)}
 <div class="pathIntro"><div class="stampArt">${motif(t.motif)}</div><small>跨卷路线　·　${t.tag}</small><h1>${t.title}</h1><p>${t.lead}</p></div>
 <div class="routeLine">${join(t.steps,([name,ch,story,key],i)=>{
 const entry=chapterEntry(ch),node=nodeFrom(key)
 return `<section class="waypoint"><i>${numeral[i+1]}</i><small>${volumes[i].period}</small><h2>${name}</h2><div class="wayRow"><a href="${nodeUrl(entry)}"><img ${bookImage(entry.src)} alt=""><span>第 ${pad(ch)} 章 ${icon('open',15)}</span></a><p>${story}</p></div>${openEntry(node,'接着读 · '+labels[node.type])}</section>`
 })}</div><div class="routeEnd"><a href="#explore">${icon('back',16)} 全部路线</a>${pathCard(trips[(seq+1)%trips.length])}</div></article><div id="progress"></div>`
}
function storyScreen(t){
 const sheet=window.SIDE_VIEWS[t.id]
 const art=sheet?.[t.id==='odessa'?1:0]
 const imageTitle=art?`<div class="readHead"><img ${bookImage('assets/sides/'+art[0]+'.jpg','hero')} alt="${art[1]}"><div><small>${volumeName}　/　${t.tag}支线</small><h1>${t.title}</h1></div></div>
 <div class="plateCredit"><button data-hop=".imageDesk">${icon('photo',15)} ${art[1]} · 裁切预览 ${icon('down',14)}</button>${t.id==='ticket'?ext('https://www.mos.ru/news/item/123641073/','Mos.ru')+'　'+ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'):''}</div>`:''
 return `<article class="wrap detail feature">${topActions('trail',t)}${imageTitle||`<div class="readHead">${poster(t.photo,'hero')}<div><small>${volumeName}　/　${t.tag}支线</small><h1>${t.title}</h1></div></div>
 <a class="readCredit" href="#photo/${t.photo}">${icon('photo',14)} 背景图 · ${pic(t.photo).title}　${pic(t.photo).date}</a>`}
 <p class="lead">${t.lead}</p>${paperItem(t)}${imageDesk(t)}<div class="trailParts">${join(t.parts,([title,...lines],i)=>`<details ${!i?'open':''}><summary><span>${pad(i+1)}</span><h2>${title}</h2>${icon('down',19)}</summary><div class="prose">${pp(lines)}${i<t.parts.length-1?`<button class="follow" data-part="${i+1}">继续追问 ${icon('down',16)}</button>`:''}</div></details>`)}</div>
 ${relationTree('trail',t)}
 <details class="sources traceRefs"><summary>取材与注释　${t.refs.length} ${icon('down',16)}</summary>${join(t.refs,([label,url,note])=>`<div class="ref">${ext(url,label)}<p>${note}</p></div>`)}</details>
 <div class="routeEnd"><a href="#explore">${icon('back',16)} 探索其他支线</a>${links(t.chapters)}</div></article><div id="progress"></div>`
}

// “直接相关”和“同章背景”各有一条边。仅同章出现不表示其人到场、署名或参与。
function neighbors(type,t){
 const isP=type==='person',isE=type==='event',isStory=type==='trail',isDoc=type==='doc'
 const chapters=(isE?[t.chapter]:type==='chapter'?[t.id]:isDoc?CHAPTERS.filter(c=>c.docs.includes(t.id)).map(c=>c.id):t.chapters||[]).map(n=>get('chapter',n)).filter(Boolean)
 const inRange=ev=>chapters.some(c=>c.id===ev.chapter)
 const directEvents=isP?EVENTS.filter(e=>e.people?.includes(t.id)):isDoc?EVENTS.filter(e=>e.docs?.includes(t.id)):isStory?t.events.map(id=>get('event',id)):[]
 const around=EVENTS.filter(e=>e!==t&&!directEvents.includes(e)&&inRange(e))
 const people=isP?[]:(t.people||[]).map(id=>get('person',id))
 const supporting=listUnique(chapters.flatMap(c=>c.people)).map(id=>get('person',id)).filter(p=>p!==t&&!people.includes(p))
 const specific=listUnique([...(t.docs||[]),...directEvents.flatMap(e=>e.docs||[])]).map(id=>get('doc',id)).filter(d=>d!==t)
 const context=listUnique(chapters.flatMap(c=>c.docs)).map(id=>get('doc',id)).filter(d=>d!==t&&!specific.includes(d))
 const docs=specific.length?specific:context
 const essays=ESSAYS.filter(e=>e!==t&&e.chapters.some(n=>chapters.some(ch=>ch.id===n)))
 const other=isP?catalogue.filter(p=>p.type==='person'&&p.vol!==current.no&&p.ru===t.ru):[]
 const near=stories.filter(s=>s!==t&&s.vol===current.no&&(isP&&s.people.includes(t.id)||isE&&s.events.includes(t.id)||isDoc&&s.docs.includes(t.id)||s.chapters.some(n=>chapters.some(ch=>ch.id===n))))
 const routes=trips.filter(p=>p.steps.some(([,n])=>chapters.some(ch=>ch.id===n)))
 const photos=listUnique(chapters.flatMap(c=>[c.photo,c.other])).filter(id=>id!==t.photo&&pic(id))
 return {chapters,other,directEvents,around,people,supporting,docs,specific,essays,near,routes,photos}
}
function clueCard(type,t){
 const {docs,specific}=neighbors(type,t)
 const d=docs[0]
 if(!d)return ''
 return `<aside class="clue" data-id="${d.id}">
 <div><small>${icon('book',17)}　${specific.length?'相关文献':'时代背景'}　 /　${d.date}</small>
 <h3>${d.title}</h3><p>${d.author}</p></div>
 <div class="clueTabs" role="group" aria-label="选择文献内容">${join(['读摘译','看原文','想一想'],(label,i)=>`<button data-clue="${i}" aria-pressed="${i===0}">${label}</button>`)}</div>
 <blockquote aria-live="polite">${d.zh}</blockquote>
 <a href="#doc/${d.id}">文献卡与出处 ${icon('open',15)}</a></aside>`
}
function branch(title,art,items,render,tip=''){
 if(!items.length)return ''
 return `<details class="branch"><summary>${icon(art,20)}<b>${title}</b><span>${items.length}</span>${icon('down',16)}</summary><div class="twigs">${tip?`<p>${tip}</p>`:''}${join(items,render)}</div></details>`
}
function volumeLine(t){
 const people=catalogue.filter(p=>p.type==='person'&&p.ru===t.ru)
 if(people.length<2)return ''
 return `<div class="personThread" aria-label="跨卷人物经历"><small>${t.name}的几段人生</small><div>${join(people,p=>`<a href="${nodeUrl(p)}" ${p.vol===current.no?'aria-current="page"':''}><i></i>${shortVol(p.vol)}<span>${volumes[p.vol-1].period.slice(0,4)} 起</span></a>`)}</div><p>${join(people.filter(p=>p.vol!==current.no),p=>`<a href="${nodeUrl(p)}">${shortVol(p.vol)} · ${p.question} ${icon('open',14)}</a>`)}</p></div>`
}
function relationTree(type,t){
 const {chapters,directEvents,around,people,supporting,docs,specific,essays,near,routes,photos}=neighbors(type,t)
 const local=(kind,t,thumb='')=>openEntry(findEntry(kind,t.id),labels[kind],thumb)
 const npc=p=>local('person',p,p.src),eventLink=e=>local('event',e,pic(e.photo).src)
 const root=type==='person'?t.name:type==='event'?t.date:t.title
 const body=[
 branch('相关事件','calendar',directEvents,eventLink,'这些事也可能影响当事人的生活和主张，具体参与情况请参照各条记录。'),
 branch('相关人物','people',people,npc),
 branch(specific.length?'相关文献':'同章文献','book',docs,d=>local('doc',d),specific.length?'留意署名和文件日期，相关材料也包括决策前后的记录。':'这些文献提供同期背景。'),
 branch('从另一面看','fork',near,s=>`<a href="${storyUrl(s)}" class="nodeLink"><span><small>${s.tag}</small><b>${s.title}</b></span>${icon('forward',16)}</a>`),
 branch('同章里的其他人','people',supporting,npc,'从同一问题出发，看看其他人的处境。这里的人物未必参与了这件事。'),
 branch('同章事件','calendar',around,eventLink),
 branch('去看老照片','photo',photos,id=>local('photo',pic(id),pic(id).src)),
 branch('思想专题','idea',essays,e=>local('essay',e)),
 branch('跨卷路线','map',routes,pathCard),
 branch('回到历史主线','list',chapters,c=>sceneLink(c.id))
 ].filter(Boolean)
 if(!body.length)return ''
 return `<section class="tree" id="storyTree"><h2>从这里往哪儿走？</h2><p>选择感兴趣的分支，展开后可继续阅读。</p><div class="trunk"><strong>${root}</strong><span>${body.length} 条分支</span></div><div class="limbs">${body.join('')}</div></section>`
}
function dossier(type,t){
 const isP=type==='person',chapters=isP?t.chapters:[t.chapter]
 const title=isP?`<div class="biog"><figure><a href="${esc(t.photoUrl)}" target="_blank" rel="noopener noreferrer"><img alt="${t.name}" ${bookImage(t.src,'portrait')}>${icon('open',16)}</a><figcaption>${t.credit}</figcaption></figure><div><small>${t.group}　/　${t.role}</small><h1>${t.name}</h1><h3>${t.full}</h3><p lang="ru">${t.ru}</p><time>${t.years}</time></div></div>`:
 `<div class="readHead">${poster(t.photo,'hero')}<div><small>${t.date}　${t.old||''}　/　${t.place}</small><h1>${t.title}</h1></div></div><a class="readCredit" href="#photo/${t.photo}">${icon('photo',14)} 关联图像 · ${pic(t.photo).title}　${pic(t.photo).date}</a>`
 return `<article class="wrap detail dossier">${topActions(type,t)}${title}
 <div class="jumpNav">${isP?`<a href="people.html#${t.id.replace(/^v\d-/,'')}">人物传记 ${icon('open',16)}</a>`:''}<button data-hop=".clue">${icon('book',16)} 读一份档案</button><button data-hop=".tree">${icon('fork',16)} 展开线索</button>${isP&&neighbors(type,t).other.length?'<button data-hop=".personThread">跨卷经历 '+icon('next',15)+'</button>':''}</div>
 <div class="prose"><h2>${t.question}</h2>${pp(t.body)}</div>
 ${isP?volumeLine(t):''}${clueCard(type,t)}
 <a class="quickExit" href="#chapter/${chapters[0]}">${icon('book',18)} 回到主线 · ${get('chapter',chapters[0]).title}${icon('next',17)}</a>
 ${relationTree(type,t)}${references(t.refs)}
 </article><div id="progress"></div>`
}
function chapterFork(c){
 const {near,routes}=neighbors('chapter',c)
 const person=c.people.map(id=>get('person',id)).find(Boolean)
 const ev=EVENTS.filter(e=>e.chapter===c.id)
 const e=ev.find(e=>!person||!e.people?.includes(person.id))||ev[0]
 return `<details class="chapterFork"><summary><i>${icon('fork',20)}</i><div><small>顺着线索读</small><strong>${near[0]?.title||person?.name+'的选择'||e.title}</strong></div>${icon('down',17)}</summary>
 <div>${near[0]?`<a class="nodeLink" href="${storyUrl(near[0])}"><span><small>${near[0].tag}支线</small><b>${near[0].lead}</b></span>${icon('next',17)}</a>`:''}${person?openEntry(findEntry('person',person.id),'人物',person.src):''}${openEntry(findEntry('event',e.id),'事件',pic(e.photo).src)}${routes[0]?pathCard(routes[0]):''}</div></details>`
}
function relatedTrails(c){
 const {near,routes}=neighbors('chapter',c)
 if(!(near.length||routes.length))return ''
 return `<section class="related">${headLine('沿支线读','<a class="moreLink" href="#explore">全部支线 '+icon('next',17)+'</a>')}<div class="branchCards">${join(near,storyCard)}${join(routes,pathCard)}</div></section>`
}
function dossierJump(){
 const targets=$$('.lead,.streetArticle section,.reading .scn-block,.reading .recordCabinet,.reading .chapterRecords,.reading .measure>section,.reading .measure>details,.dossier>.prose,.dossier .clue,.personThread,.tree,.imageDesk,.trailParts>details,.waypoint,.original,.photoText,.pairGrid article,article>.references,.coreGuide h1,.propositionList section,.reckoning,.coreGuide>.studyLink,.volumeArguments h2')
 const here=targets.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.35)
 const list=targets.map((el,i)=>{
  const title=el.matches('h1,h2,.studyLink')?el.textContent:el.querySelector('h2,h3,strong,.scn-title,.reelTitle')?.textContent||(el.matches('.imageDesk')?'看图中的细节':el.matches('.lead')?'开篇':el.matches('.original')?'原文与译文':el.matches('.personThread')?'跨卷经历':el.matches('.photoText')?'图像说明':'')
  const serial=el.querySelector('h2[data-serial]')?.dataset.serial
  return title?`<button data-dir="${i}" ${i===here?'aria-current="true"':''}><small>${serial||($('.reading')?'·':pad(i+1))}</small>${esc(title)}${icon('next',17)}</button>`:''
 })
 showPanel('本页目录',`<div class="jumpList">${list.join('')}</div>${activePage==='home'?'<button data-action="toc" class="outline">本卷全部章节</button>':''}`)
 $$('[data-dir]',panel).forEach(b=>b.onclick=()=>{panel.close();const el=targets[b.dataset.dir];if(el.tagName==='DETAILS')el.open=true;hop(el)})
 $('.jumpList [aria-current=true]',panel)?.scrollIntoView({block:'nearest'})
}

function bindIcons(){
 Object.assign(ICONS,{
  map:'<path d="M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16"/>',
  fork:'<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="19" r="2.5"/><path d="M6 8v8m0-1c0-4 12 0 12-6"/>',
  people:'<circle cx="9" cy="8" r="3.7"/><path d="M2 20a7 6 0 0114 0M16 4a4 4 0 010 8M18 15q4 1 4 5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3m2 0h3"/>',
  music:'<path d="M8 17V6l12-3v11M8 9l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.6"/><ellipse cx="17" cy="15" rx="3" ry="2.6"/>',
  idea:'<circle cx="12" cy="12" r="9.5"/><path d="m8 16 2-6 6-2-2 6Z"/>',
  play:'<path d="M6 3v18l14-9Z"/>',
  type:'<path d="m2 20 6-16 6 16M4 14h8M17 10q5-1 5 3v7m0-6q-7-1-6 4t6 0"/>'
 })
}
const uiPreferences={size:1,sans:false,paper:null,space:false,plain:false}
try{Object.assign(uiPreferences,JSON.parse(localStorage.getItem('history-typesetting')||'{}'))}catch{}
// 新读者以书页打开章节，其余界面保留原有底色。
const paperTone=()=>uiPreferences.paper??!!document.querySelector('main>.reading')
function setType(){
 const s=uiPreferences
 document.documentElement.style.setProperty('--body-size',[16,18,20,22,24][s.size]+'px')
 document.documentElement.style.setProperty('--leading',s.space?'2.24':'1.95')
 document.documentElement.classList.toggle('paperReader',paperTone())
 document.documentElement.classList.toggle('bookReader',!s.plain&&!!document.querySelector('main>.reading'))
 document.documentElement.classList.toggle('sansReader',s.sans)
}
function syncBookType(){
 let other
 try{other=JSON.parse(localStorage.getItem('history-typesetting'))}catch{return}
 if(!other||!Object.keys(uiPreferences).some(k=>k in other&&uiPreferences[k]!==other[k]))return
 Object.assign(uiPreferences,other)
 window.readerLayout.keepPlace(setType)
}
window.addEventListener('pageshow',e=>{if(e.persisted)syncBookType()})
window.addEventListener('storage',e=>{if(e.key==='history-typesetting')syncBookType()})
function typePanel(){
 const s={...uiPreferences,paper:paperTone()}
 const switches=[['sans','字体','宋体','黑体'],['space','行距','标准','宽松'],['paper','底色','夜读','暖纸']]
 if($('main>.reading'))switches.unshift(['plain','版式','书页','简洁'])
 showPanel('阅读设置',`<div class="typeDemo"><p>${esc($('.lead,.dossier .prose p,.prose p,.waypoint p,.original blockquote')?.textContent.slice(0,58)||'在一张纸上，读出普通人的选择和一个时代的处境。')}</p></div>
 <div class="adjust"><b>字号</b><div>${join([16,18,20,22,24],(n,i)=>`<button data-size="${i}" aria-pressed="${s.size===i}">${n}</button>`)}</div></div>
 ${join(switches,([key,title,a,b])=>`<div class="adjust"><b>${title}</b><div><button data-set="${key}" data-val="0" aria-pressed="${!s[key]}">${a}</button><button data-set="${key}" data-val="1" aria-pressed="${s[key]}">${b}</button></div></div>`)}
 ${readerLayout.networkOptions()}
 <button data-action="close" class="primary">完成</button>`,'typeset')
}
function typeChange(b){
 if(b.dataset.set)uiPreferences[b.dataset.set]=!!+b.dataset.val
 else uiPreferences.size=+b.dataset.size
 try{localStorage.setItem('history-typesetting',JSON.stringify(uiPreferences))}catch{}
 window.readerLayout.keepPlace(setType)
 updateProgress()
 $$('button',b.parentElement).forEach(el=>el.setAttribute('aria-pressed',el===b))
}
function closestPassage(){
 const all=$$('.lead,.prose>p,.analysis>p,.waypoint p,.original blockquote,.pairGrid article>p,.pairGrid article>blockquote')
 let best
 for(const [index,el] of all.entries()){
  const rect=el.getBoundingClientRect()
  if(rect.height<1)continue
  if(!best||Math.abs(rect.top-70)<Math.abs(best.y-70))best={index,y:rect.top}
 }
 return best
}
function jumpPassage(mark){
 const p=$$('.lead,.prose>p,.analysis>p,.waypoint p,.original blockquote,.pairGrid article>p,.pairGrid article>blockquote')[mark?.index]
 // 图版和人物卡可能占满一屏，最近的正文段落仍在屏外。旧书签也保留了它的实际偏移。
 if(p&&Number.isFinite(mark.y))window.scrollBy(0,p.getBoundingClientRect().top-mark.y)
}
let resumeTimer
function markChapter(){
 if(!$('.reading')||!location.hash.startsWith('#chapter/'))return
 const id=location.hash.split('/')[1]
 if(!get('chapter',id))return
 const mark=closestPassage()
 const ratio=Math.round(progressPercent())
 if(mark&&ratio>1)db.save('progress-'+id,{mark,ratio,y:scrollY})
}
function resumeTag(id){
 if(!id)return ''
 const spot=db.read('progress-'+id,null)
 return spot?.ratio>1&&spot.ratio<98?' · '+spot.ratio+'%':''
}
const hop=el=>{
 if(!el)return
 el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 if(!el.hasAttribute('tabindex'))el.tabIndex=-1
 el.focus({preventScroll:true})
}
function renderBar(page,t){
 setType()
 const dock=$('#readDock'),isRead=document.body.classList.contains('inArticle')
 const btn=(key,label,ic,active=false)=>`<button data-action="${key}" class="${active?'on':''}" aria-label="${label}">${icon(ic,21)}${label}</button>`
 const go=(key,label,ic)=>`<a href="#${key}" ${page===key?'aria-current="page"':''}>${icon(ic,21)}${label}</a>`
 const base=t?paths[page]:page==='society'?'society':page==='guide'?'home':page==='research'?'guide':'archive'
 dock.dataset.return=base||'home'
 dock.className=isRead?'readerTools':'landingTools'
 dock.innerHTML=isRead?
 btn('return','返回','back')+(page==='chapter'?btn('toc','目录','list'):btn('sections','目录','list'))+btn('typeset','排版','type')+btn('music','听歌','music')+
 (t?`<button data-action="quickSave" aria-pressed="${favorites.includes(page+'/'+t.id)}">${icon('bookmark',21)}收藏</button>`:btn('saved','收藏','bookmark')):
 go('home','本卷','book')+(page==='home'?btn('toc','选章','list'):go('guide','八卷导读','map'))+go('explore','探索','idea')+btn('music','听歌','music')+btn('saved','收藏','bookmark')
}
let trackHome=false
function jumpBack(){
 if(history.state?.internal&&history.length>1){history.back();return}
 location.hash=$('#readDock').dataset.return
}
function changeEra(i){
 $$('.stages [data-era]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.era)===i))
 $('#panorama').innerHTML=eraBody(i)
}
function changeGenre(label){
 $$('[data-genre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.genre===label))
 $('#allTrails').innerHTML=join(stories.filter(t=>label==='全部'||t.tag===label),storyCard)
}
function changeClue(i){
 const c=$('.clue'),d=get('doc',c.dataset.id)
 for(const b of $$('button',c))b.setAttribute('aria-pressed',Number(b.dataset.clue)===i)
 const box=$('blockquote',c)
 box.lang=i===1?'ru':'zh-CN'
 box.textContent=[d.zh,d.ru,d.note][i]
}
function customState(){
 return {labour:$('[data-labour][aria-pressed=true]')?.dataset.labour,cases:window.historyCases.remember(),leaf:$('[data-leaf][aria-pressed=true]')?.dataset.leaf,pins:$$('.study [data-pin][aria-pressed=true]').map(b=>+b.dataset.pin),piece:$('.specimen')?.dataset.ink,era:$('[data-era][aria-pressed=true]')?.dataset.era,genre:$('[data-genre][aria-pressed=true]')?.dataset.genre,clue:$('[data-clue][aria-pressed=true]')?.dataset.clue}
}
function useCustom({era,genre,clue,piece,pins,leaf,cases,labour}){
 if(labour)$('[data-labour="'+labour+'"]')?.click()
 window.historyCases.restore(cases)
 if(leaf)$('[data-leaf="'+leaf+'"]')?.click()
 if(pins)$$('.study').forEach((el,i)=>showPin(el,pins[i]??-1))
 if(piece&&$('.specimen'))choosePiece(+piece)
 if(era&&$('#panorama'))changeEra(+era)
 if(genre&&$('#allTrails'))changeGenre(genre)
 if(clue&&$('.clue'))changeClue(+clue)
}
function portraitHits(q){
 const hits=window.historyCases.matches(q)
 return join(hits,p=>`<div class="result"><a href="people.html#${p.id}"><span>人物册</span><div><b>${esc(p.name)}</b><p>${esc(p.years+'　'+p.role)}</p></div>${icon('open',16)}</a></div>`)
}
// 只在主站载入少量人名和别称，正文与史料仍在各篇内。
const turnKeywords={
 901:'战后农村 农业 集体农庄 庄员 农业税 劳动日 护照制度 合庄 合并农庄 斯大林 赫鲁晓夫 米罗诺夫 挽具 维克托罗娃 维里亚季诺 切尔诺科夫 卡拉什尼科娃 织工 纺织工人 集体合同 工会 苏维埃选举',
 902:'苏联原子弹 原子能 核武器 核工业 核污染 辐射 放射性 车里雅宾斯克 库尔恰托夫 季霍米罗娃 尼加马季扬诺夫 佩佩利亚耶夫 扎伊采夫 朝鲜战争 抗美援朝 志愿军 空军 朝鲜半岛 鸭绿江 米格',
 903:'斯大林晚年 犹太人 反犹主义 反犹太主义 马尔基什 米霍埃尔斯 犹太反法西斯委员会 列宁格勒案件 列宁格勒案 巴尔金 拉波波尔特 白大褂案件 医生案件 医生案 被捕 平反',
 904:'古拉格 劳改营 劳动改造 政治犯 特别营 苦役 母婴营 大赦令 诺里尔斯克起义 沃尔库塔起义 河流营 矿工 罢工 囚犯 米利恰科夫 连格尼克 马尔科娃 格里恰克 道格 贝利亚 黑格尔',
 905:'斯大林之死 斯大林逝世 斯大林去世 斯大林死讯 继承 赫鲁晓夫上台 第一书记 马林科夫 贝利亚 米尔斯基 斯塔罗斯京娜 米德采夫 阿基莫夫',
 21:'工业东迁 军工厂 乌拉尔 赖莎 奥格涅托娃 工人 后方',
 22:'列宁格勒围城 里亚宾金 饥饿 拉多加湖冰路',
 23:'哈尔科夫会战 伊久姆 刻赤 克里米亚 米列罗沃 蓝色方案 伊万诺夫 第二二七号命令',
 24:'斯大林格勒保卫战 沃罗宁娜 伏尔加河 227号命令',
 25:'斯大林格勒反攻 天王星行动 保卢斯 梅特尔曼 第6集团军',
 26:'库尔斯克会战 库尔斯克战役 堡垒行动 普罗霍罗夫卡 波内里 布拉托夫 奥廖尔 哈尔科夫',
 27:'第聂伯河战役 强渡第聂伯河 布克林 基辅 曼施泰因 瓦图京 乌克兰',
 28:'列宁格勒解围 列宁格勒保卫战 解除封锁 火花行动 胜利之路 诺夫哥罗德 格拉祖诺夫 安德里延科',
 29:'巴格拉季昂行动 白俄罗斯战役 中央集团军群 明斯克 维捷布斯克 博布鲁伊斯克 卡什普尔',
 30:'收复失地 解放区 返乡 重建 归乡 恢复生产 社会生活 奥廖尔 基辅 博格丹奇科夫 卡诺尼克 科斯坚科 住房 白俄罗斯 集体农庄',
 31:'红军进入东欧 巴尔干 罗马尼亚 布加勒斯特 雅西 基希讷乌 保加利亚 索非亚 南斯拉夫 铁托 贝尔格莱德 匈牙利 布达佩斯围城 马利诺夫斯基 特兰西瓦尼亚 多萝特娅·赫尔曼 拘送 矿井',
 32:'维斯瓦河—奥得河战役 维斯瓦河—奥德河战役 维斯瓦河奥得河战役 维斯瓦河奥德河战役 波兰 华沙起义 国家军 马格努谢夫 桑多梅日 奥斯维辛集中营 比克瑙 科涅夫 舍韦廖夫 谢莱维奇 武尔 上西里西亚 波兹南 库斯特林 解放者与占领者 巴齐克 波美拉尼亚 库亚瓦 波兹南要塞 架桥',
 33:'雅尔塔会议 克里米亚会议 波兰 普鲁什库夫 十六人审判 寇松线 卡廷 斯大林 罗斯福 丘吉尔 联合国 安理会 否决权 利沃夫 迁居 乌克兰 伦巴尔斯基 扎泰 炉头 弗罗茨瓦夫',
 34:'柏林战役 柏林攻坚战 朱可夫 科涅夫 泽洛高地 哈尔贝 库斯特林 国会大厦 涅韦任 兰斯 卡尔斯霍斯特 德国投降 魏德林 德恩贝格 劝降 扩音车',
 35:'柏林军管 苏占区 德国占领区 占领军 解放者与占领者 弗兰肯施泰因 柏林居民 德国妇女与红军 配给 拆迁赔偿 波茨坦会议 多伊特曼 赫尔塔 清墟妇女 粮卡 清运车 安托尼克 政治权利',
 36:'复员法 退伍军人 退役 军人安置 复员列车 伤残军人 残疾人 军属 住房 申诉 就业 女兵 利莫娃 加莉娜 乌拉尔斯克 基涅什马 列宁格勒 利沃夫 卡累利阿 阿尔捷米耶夫',
 37:'斯大林格勒重建 战后重建 恢复生产 住房 住宅 公寓 公共住宅 巴甫洛夫楼 拖拉机厂 西蒙诺夫 第四个五年计划 工业 工会 集体合同 货币改革 储蓄 配给制',
 38:'战后饥荒 大饥荒 1946年 1947年 干旱 征粮 粮食征集 粮食出口 粮票 粮卡 种子 救济 营养不良 儿童院 配给制 货币改革 索罗卡 乌克兰 基辅 摩尔达维亚 摩尔多瓦 沃罗涅日 科瓦利 扎基娅 伊沙里娜 布拉诺娃 马列耶夫 齐马 黑格尔',
 39:'东欧 人民民主 波兰 农民党 匈牙利 小农党 布达佩斯 捷克斯洛伐克 布拉格 二月事件 二月政变 莱萨克 贝奈斯 南斯拉夫 铁托 苏南冲突 共产党情报局 拉伊克',
 40:'柏林封锁 柏林危机 柏林空运 空中走廊 糖果轰炸机 梅赛德斯 维尔德 西柏林 分区占领 铁幕 富尔顿 凯南 长电报 诺维科夫 冷战 马歇尔计划 德国货币改革 美苏关系 萨拉托夫 荣誉法庭 反犹 犹太反法西斯委员会 北约 黑格尔 齐泽克 政治主体性',
 41:'斯大林的最后几年 斯大林晚年 领袖 政治犯 囚犯 劳改营 监狱 给斯大林写信 申诉 米罗诺夫 罗斯托夫 挽具 集体农庄',
 42:'解冻与工厂 赫鲁晓夫 工人 罢工 停工 工资 劳动定额 新切尔卡斯克',
 43:'工厂与石油 勃列日涅夫 经济改革 工人 石油工业 油田 停滞 萨莫特洛尔 波夫赫 谢尔比纳 停工',
 44:'改革年代 戈尔巴乔夫 改革与公开性 民主化 苏联改革 工人 选举',
 45:'联盟的最后一年 1991年 苏联解体 全联盟公投 全民公决 叶利钦 戈尔巴乔夫'
}
let crossVolumeRows
const crossVolumeText=new WeakMap()
function searchOutside(){
 const terms=searchTerm.trim().toLowerCase().split(/\s+/)
 if(!crossVolumeRows)crossVolumeRows=[...catalogue,...stories.map(t=>({...t,type:'trail'}))]
 const items=terms[0]?crossVolumeRows.filter(t=>{
  if(!crossVolumeText.has(t))crossVolumeText.set(t,[t.title,t.role,t.question,t.author,t.place,t.date,t.ru,t.lead,t.tag,t.type==='chapter'?chapterKeywords(t.id):''].join(' ').toLowerCase())
  const text=crossVolumeText.get(t)
  return terms.every(w=>text.includes(w))
 }):crossVolumeRows
 const social=streetBook.results(searchTerm)
 const long=(Array.isArray(window.TURN_BOOK)?window.TURN_BOOK:[]).filter(b=>{
  if(!b||!Number.isInteger(b.i))return false
  if(!crossVolumeText.has(b))crossVolumeText.set(b,[b.date,b.title,b.set,'档案长篇',turnLabel(b),'第'+turnPart(b)+'辑',turnNo(b)==null?'通读篇 胜利者的下一代':'第'+turnNo(b)+'篇 第'+numeral[turnNo(b)]+'篇',turnKeywords[b.i],...(b.topics||[])].join(' ').toLowerCase())
  const text=crossVolumeText.get(b)
  return terms.every(t=>text.includes(t))
 }).sort(turnCompare)
 const hits=join(long,b=>'<div class="result"><a href="data/turn/'+b.i+'.html"><span>档案长篇<br>'+turnLabel(b)+' · '+turnNumber(b)+'</span><div><b>'+esc(b.title)+'</b><p>'+esc(b.set)+'　·　'+b.date+'　·　'+b.count+' 字</p></div>'+icon('open',16)+'</a></div>')+streetBook.hits(social)+portraitHits(searchTerm)
 $('#results').innerHTML=`<small>八卷索引、档案长篇与人物册 · ${items.length+social.length+long.length+window.historyCases.matches(searchTerm).length}</small>`+hits+join(items,item=>`<div class="result"><a href="${nodeUrl(item)}"><span>${shortVol(item.vol)}<br>${item.label||labels[item.type]}</span><div><b>${item.title}</b><p>${[item.date,item.role||item.author||item.place||item.tag].filter(Boolean).join('　')}</p></div>${icon('open',16)}</a></div>`)+(!hits&&!items.length?'<p class="empty">可检索题名、人名、日期、地点，或用“第九辑”“第43篇”查找档案长篇。检索段落原文请切回本卷全文。</p>':'')
}
function discoveryClick(e){
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.hop){
  const where=$(d.hop);if(where?.matches('details'))where.open=true
  hop(where)
 }
 if(d.pin!==undefined)showPin(b.closest('.study'),+d.pin)
 if(d.magnify!==undefined){
  const img=$('img',b.closest('.plate'))
  showPanel('查看原图',`<button data-action="toggleZoom" aria-label="切换原始大小"><img ${bookImage(img.src,'original')} alt="${esc(img.alt)}"></button>`,'zoom')
 }
 if(d.listen!==undefined)window.historyMusic.open(+d.listen)
 if(d.leaf!==undefined){
  const trail=e.target.closest('.paperTrail')
  $$('[data-leaf]',trail).forEach(b=>b.setAttribute('aria-pressed',b.dataset.leaf===d.leaf))
  $$('[data-sheet]',trail).forEach(el=>el.hidden=el.dataset.sheet!==d.leaf)
 }
 if(d.pieceIndex!==undefined)choosePiece(+d.pieceIndex)
 if(d.era!==undefined)changeEra(+d.era)
 if(d.nextEra){changeEra(+d.nextEra);hop($('.stages'))}
 if(d.genre)changeGenre(d.genre)
 if(d.part){
  const el=$$('.trailParts details')[+d.part];el.open=true;hop(el)
 }
 if(d.clue!==undefined)changeClue(+d.clue)
 if(d.set||d.size!==undefined)typeChange(b)
 if(d.scope){
  $$('[data-scope]').forEach(el=>el.setAttribute('aria-pressed',el===b))
  $('input',panel).placeholder=d.scope==='all'?'搜索题名、人名、年份或地点':'搜索本卷人物、事件或俄文原句'
  results('search');$('input',panel).focus()
 }
}
function rememberScreen(){
 const lens=$('[data-lens][aria-pressed=true]')?.dataset.lens
 const count=$('[data-count][aria-pressed=true]')?.dataset.count
 const details=$$('main details').map(d=>d.open)
 const extra=extended?currentChoices():null
 const state={y:scrollY,filter,rail,lens,count,details,extra,custom:customState(),turnOpen:$('#turnDrawer')?.hidden===false,turnSelection:Number($('.turnShelf')?.dataset.issue)||undefined}
 positions.set(activeKey,state)
 return state
}
function prepareExperience(){
 // 跨文件跳转传一次性返回标记，在页面初始化时移除，复制地址只会拿到正文。
 if(location.hash.endsWith('?via=book')){
   history.replaceState({serial:Math.random().toString(36).slice(2),internal:true},'',location.href.slice(0,-9))
 }
 bindIcons()
 const dock=document.createElement('nav')
 dock.id='readDock';dock.setAttribute('aria-label','快捷操作')
 document.body.append(dock)
 document.addEventListener('click',discoveryClick)
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank')return
  const href=a.getAttribute('href')||''
  if(href.startsWith('#')&&a.hash!==location.hash){
   trackHome=true;markChapter()
  }else if(/^(index|volume-[2-8])\.html(#|$)/.test(href)&&!e.defaultPrevented){
   markChapter()
   e.preventDefault()
   location.assign(href+(href.includes('#')?'':'#home')+'?via=book')
  }
 },true)
 window.addEventListener('scroll',()=>{
  clearTimeout(resumeTimer)
  if(location.hash.startsWith('#chapter/'))resumeTimer=setTimeout(markChapter,300)
 },{passive:true})
 window.addEventListener('pagehide',()=>{
  markChapter()
  if(activeKey)try{sessionStorage.setItem(prefix+'resume-'+activeKey,JSON.stringify(rememberScreen()))}catch{}
 })
}
function recallScreen(key){
 try{return JSON.parse(sessionStorage.getItem(prefix+'resume-'+key))}catch{return null}
}
function originBody(page,t,detail,a,b){
 if(page==='society')return streetBook.article(detail,a)
 if(page==='guide')return coreGuide()
 if(page==='research')return bibliography(detail)
 if(page==='sound')return soundArchive()
 if(page==='explore')return explore()
 if(page==='path')return pathScreen(t)
 if(page==='trail')return storyScreen(t)
 if(page==='event'||page==='person')return dossier(page,t)
 if(page==='archive'&&detail==='compare'&&a!==b&&lookupDoc(a)&&lookupDoc(b))return comparison(a,b)
 if(t)return page==='chapter'||page==='essay'?reading(t,page==='chapter'):detailPage(page,t)
 return page==='home'?home():library(page,detail)
}
function initialPhotoChapters(t){
 const sections=CHAPTERS.filter(c=>[c.photo,c.other].includes(t.id)).map(c=>c.id)
 const related=EVENTS.filter(e=>e.photo===t.id).map(e=>e.chapter)
 const essays=ESSAYS.filter(e=>e.photo===t.id).flatMap(e=>e.chapters)
 return listUnique([...sections,...related,...essays,...(t.id==='congress'?[7,8]:[])])
}


// 支线的案头小件是据本篇文末来源绘制的读法示意，不冒充历史原件。
const objects={
 'congress-hall':['1956','一次发言的去向',['发言','实验室里的问题','把报告的推论延伸到现任干部身上，发言的性质就发生了变化。'],['上报','谁摘录，谁定性','口头谈话进入书面报告时，记录者也在选择重音。'],['回忆','多年以后怎样理解','亲历者能补回现场感受，叙述的时间也会改变他对往事的解释。']],
 'square-witness':['1968','证人在哪里',['街上','标语出现的几分钟','想证明妨碍交通，需要说明什么时间、哪条路、哪种车辆受到影响。'],['法庭','正门和后门','庭审笔录能记录谁作证。要知道谁有机会听见证言，还得看法院门口的记录。'],['报告','两份不同日期的文字','比较第一份和补写的报告，区分当晚已经记下的事与事后才补入的细节。']],
 'border-line-call':['1969','一则消息转了几次手',['莫斯科','拨号的一方','柯西金想直接联系中国领导人。我们手中没有这次拨号的完整录音。'],['北京','向同事讲述的代办','苏联代办是叙述链上的一个环节。要区分他自己接的电话和他转述的尝试。'],['东柏林','读到一份电报','这段消息今天能被读到，靠的是另一国使馆把它发回了本国。']],
 'svetlana-dress':['1964','一件卖不掉的裙子',['试衣','顾客的理由','出门做客和每天上班要挑的衣料不一样。问清楚穿去哪儿，才能听懂一声不要。'],['供货','厂里的理由','供应上百家商店，款式和尺码都要考虑。多做同样的衣服，对生产安排最方便。'],['查验','翻过衣领','先核实厂牌，再追究是谁选了不合适的扣子和线。']],
 'samotlor-bus':['1970 年代','油城的三种距离',['举家迁来','一家人前后相隔一年','招工表只需要填报到日。家里还有多少人没能一起动身，要问搬家的人。'],['向上汇报','州府和工地','离上级远，地方可以先作主。要把设备送到手里，又得找管设备的人。'],['调走','留下来的工友','对书记来说，一项任职到了终点。对于在这里安家的建筑工人，油城的日子还会继续。']],
 'farm-sale':['1958','接收一台机器',['购买','谁来挑选','国营站的机器转手，农庄须看成色，还要看自己能付多少钱。'],['使用','谁来掌握农时','谁开拖拉机，与什么时候能用上它，同样决定产量。'],['修理','谁还握着零件','机器已经归了农庄，零件和大修却要靠别的组织。']],
 'plant-gate':['1962','从厂区到市中心',['夜班','过河上班','住宅、工厂与市中心被河隔开，夜班工人要仰仗过河的交通。'],['桥面','一条通勤线','工人走向市中心时，桥梁也成为军队可以把守的要道。'],['广场','进城以后找谁','一次车间里的工资争议，走到这里已经成了要求政府当面作答的政治行动。']],
 'missile-letter':['1962','不留在收件人手中的信',['口头','保密的交换','谈判者口头说明涉及土耳其的安排，不愿把它列入公开条件。'],['落笔','留下承诺','把口头谅解写在纸上，也会改变日后当事人否认这笔交易的余地。'],['退信','谁能保留证据','十月三十日，罗伯特·肯尼迪退回私信。信件的去向本身也是谈判的一部分。']],
 birdwatch:['1915','翻看会议的两个名字',['对外','鸟类学会','先让来自交战国的人，能够平安坐在同一间客栈。'],['对内','反战社会主义者会议','代表们能同意要求和平，是否也赞成立即把战争变成革命？']],
 carriage:['1917','一趟列车，三种角色',['交涉','格里姆','瑞士社会民主党人参与谈判。'],['守门','普拉滕','能不能上车，须经负责这趟行程的普拉滕许可。'],['回国后','车上乘客','他们同意为交换相应人数的被拘禁者奔走。这项承诺还得有人去实现。']],
 calendar:['1918','试算改历当月的薪水',...[30,60,90].map(n=>[n+' 卢布',n*17/30+' 卢布','以月末发薪为例，月薪 '+n+' 卢布，扣去全额的 13/30，也就是 '+(n*13/30)+' 卢布。金额是算例。'])],
 parcel:['1922','打开食品包 · 按重量查看',['主食','74 磅','49 磅面粉，25 磅大米。'],['其他食品','43 磅','3 磅茶，油脂和糖各 10 磅，另有 20 磅奶制品。'],['合上包裹','117 磅','合计约 53 公斤。寄出十美元的人，真的得把这么重的东西搬到邮局吗？']],
 oneword:['1923','同一个 order，换一种译法',['组织','共产组织','若这样理解，读者容易把宣言读成中国能否有一个共产党的问题。'],['制度','共产制度','换一个词，问题转向中国当时具不具备实行一种社会制度的条件。']],
 megaphone:['1920 年代','拆读海报上的俄文',['她喊什么','КНИГИ','书。海报把这个词放进向外张开的形状里。'],['谁在喊','ЛЕНГИЗ','这里写的是出版社的简称。再到文末打开印刷品图版，看看字和嘴之间隔了多远。']],
 odessa:['1925–29','一份拷贝的三站',['苏联','1925','影片取材于二十年前的水兵起义。'],['柏林','1926 年春','在德国的受欢迎程度，不能告诉我们英国什么时候允许放映。'],['伦敦','1929 年 11 月','电影协会的会员终于能看了。这就等于人人都买得到票吗？']],
 boycott:['1926','换一件事，换一条约定',['军事进攻','第二条','缔约一方采取和平态度而遭第三国进攻，另一方承担中立义务。'],['经济抵制','第三条','在约定的情形下，一方不能参加针对另一方的抵制联盟。再读全文，看这条延伸到哪些和平时期的情形。']],
 moorgate:['1927','核对英国下院的两笔记录',['搜查的目标','没有找到','议员问的是搜查令指向的那份文件。'],['警方带走的','有待检查','搜出的其他文件需要核查。发现了一批纸，并没有回答第一问。']],
 assembly:['1930–32','为什么有两个起点？',['莫斯科','1930','一张 A 型车照片留下的是莫斯科装配的记录。'],['下诺夫哥罗德','1932 年 12 月','当地的生产史讲的是另一家工厂。比较“第一辆”之前，先看看地名。']],
 ticket:['1935','检票 · 示意票面',['红票','往索科利尼基','下一步还得看售票员标的时间。'],['黄票','相反方向','换个方向，票色也要换。票看起来相似，却不能任意调换。'],['看时间','35 分钟','假设 08:10 计时，35 分钟后是 08:45。这个时间是为了说明计时规则而举的例子。']],
 scarf:['1937','换个位置看雕塑',['正面','向前迈步','先找出人物举起的两只手，再看他们脚下的步幅。'],['背面','几乎在奔跑','目光跟随飘向身后的钢围巾，会感到另一种速度。'],['走到近处','不超过 0.5 毫米','这是外层钢板的厚度。谁让这层薄皮在高处迎风站住？']],
 stamps:['1937','一封信的两端',['寄出','莫斯科','早餐里有面包和黄油。弟弟记下了食物，还请人画了自己的像。'],['收件地','毕尔巴鄂附近','哥哥还在西班牙。寄出的信和确知对方收到的信，不能混算成一叠。']],
 airmail:['1939','两张不同的运输单',['航空邮件','哈密与阿拉木图','邮政通告说明可以邮寄什么、怎样付费。它能证明民用航空业务。'],['军用物资','霍尔果斯一线','一部分物资经陆路入境。研究军援的实际运输，还得另查交通线和交货记录。']],
 whitepaint:['1942','7 月 4 日 · 按发报时间看',['21:11','巡洋舰向西','命令巡洋舰队高速西撤。'],['21:23','商船分散','十二分钟后，要求商船分散前往苏联港口。'],['21:36','催促散开','从第一封到这里过了二十五分钟。刷白船身的照片只标到月，不能排进这个分钟表。']],
 score:['1942','一张海报之前',['7 月 2 日','总谱抵城','乐谱靠飞机运进城。把五线谱变成声音，接下来要找到能演奏的人。'],['7 月 10 日','广播预告','别尔戈利茨请听众等一等，演出海报会贴上街头。'],['8 月 9 日','列宁格勒首演','这是这座城市第一次听到本地乐团演奏这部交响曲。']],
 'pavlov-wall':['1943—1946','怎样让一幢楼重新住人',['墙面','改写墙上的字','战时的守城标语成了重建的起点。'],['砖块','挑出能用的旧砖','在资源不足时，清理废墟也是寻找建材。'],['工时','星期日的劳动','重建者把本来可以休息的时间留在了工地上。']],
 'bread-counter':['1947','核对柜台两边的账',['配给','纸上的一格','票面规定了领购的日期，柜台上还得有货。'],['换币','钞票和存折','同样的旧卢布按不同办法折算，手里的现金和储蓄不能相加后再折算。'],['排队','火车到站以后','车站旁的商店还要为外地来客供货。观察一天之中队伍最长的时候。']],
 'port-railway':['1950—1954','一条支线与两个期限',['协定','铁路和军港','中苏最初在同一份协定里写下两种交接。'],['照会','要求延长驻军','1952 年中方提出延长驻军，援引了日本与美国等国的单独媾和。'],['移交','开到旅顺的列车','铁路管理权转交中国，旅顺的基地仍有苏军。']],
 'east-berlin-wages':['1953','定额怎样进了工资袋',['工地','工长先计算','工长按原来的定额列出工资。'],['工资科','再扣一成','据代表的说法，结算时重新扣减。工人从工资袋里才感受到新定额。'],['秘书处','谁能改回来','秘书处听取意见。工人需要的还有能让工资科重新结算的人。']],
 seats:['1945','一把椅子，三道手续',['承诺','支持创始会员资格','英美答应支持乌克兰和白俄罗斯两个加盟共和国取得创始会员资格。'],['邀请','能否预先与会','支持会员资格，是否等于已经邀请它们出席旧金山会议？看看美国外交官怎样区别这件事。'],['入场','4 月 30 日','会议开幕后，代表团主席会议的报告建议准许两个共和国的代表入席。']]
}
function paperItem(t,index=0){
 const [year,caption,...choices]=objects[t.id]
 const [name,big,line]=choices[index]
 return `<aside class="specimen" data-piece="${t.id}" data-ink="${index}"><header><b>${year}</b><span>据史料绘制 · 示意</span></header><h2>${caption}</h2>
 <div class="pickPiece" role="group" aria-label="${caption}">${join(choices,([label],i)=>`<button data-piece-index="${i}" aria-pressed="${index===i}">${label}</button>`)}</div>
 <div class="reveal" aria-live="polite"><strong>${big}</strong><p>${line}</p></div></aside>`
}
function choosePiece(index){
 const item=$('.specimen')
 const t=get('trail',item.dataset.piece)
 const prior=item.contains(document.activeElement)
 item.outerHTML=paperItem(t,index)
 if(prior)$('.pickPiece [aria-pressed=true]').focus({preventScroll:true})
}

function imageDesk(t){
 const sides=window.SIDE_VIEWS[t.id]
 if(!sides)return t.id==='megaphone'?`<div class="seePlate">${ext(t.refs[0][1],'看俄罗斯国家电子图书馆的海报原件')}</div>`:''
 return `<details class="imageDesk"><summary>${icon("photo",18)} ${sides.length===2?"对照两幅图，找到画面里的细节":"放大原图，找到画面里的细节"} ${icon("down",16)}</summary>${join(sides,([file,label,credit,url,pins])=>`<figure class="study" data-plate="${file}"><div class="plate"><img ${bookImage('assets/sides/'+file+'.jpg','figure')} alt="${label}"><i hidden></i><button data-magnify aria-label="放大原图">${icon('expand',18)}</button></div>
 <div class="glass" aria-label="选择观察点"><button data-pin="-1" aria-pressed="true">原图</button>${join(pins,([label],i)=>`<button data-pin="${i}" aria-pressed="false">${label}</button>`)}</div><p aria-live="polite"></p><figcaption>${ext(url,label)}<br>${credit}${file==='ticket'?'　'+ext('https://www.mos.ru/news/item/123641073/','Mos.ru')+'　'+ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'):''}${file==='whitepaint'?'　'+ext('https://www.history.navy.mil/about-us/services-and-policies/scan-copyright.html','使用说明'):''}</figcaption></figure>`)}</details>`
}
function showPin(el,i){
 const side=Object.values(window.SIDE_VIEWS).flat().find(x=>x[0]===el.dataset.plate),spot=side[4][i]
 const marker=$('.plate i',el)
 marker.hidden=!spot
 if(spot){
  marker.style.left=spot[1]+'%';marker.style.top=spot[2]+'%'
 }
 $$('[data-pin]',el).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.pin)===i))
 $('p',el).textContent=spot?.[3]||''
}
function listenShelf(){
 return `<section class="wrap more listenShelf">${headLine('听见俄罗斯','<button data-action="music" class="moreLink">打开唱片机 '+icon('music',17)+'</button>')}
 <div class="playlist">${join([['田野里有一棵白桦树','民歌怎样走进交响乐？'],['卡林卡','是谁写下了这首“民歌”？'],['斯坚卡·拉辛','能用一首歌为三百年前的人作证吗？'],['伏尔加纤夫歌','一群人怎么知道何时一起用力？']],([title,q],i)=>`<button data-listen="${i}"><i class="vinylMark"></i><div><strong>${title}</strong><span>${q}</span></div>${icon('open',16)}</button>`)}</div></section>`
}

;
// app.js
'use strict';
const $ = (s,scope=document) => scope.querySelector(s)
const $$ = (s,scope=document) => Array.from(scope.querySelectorAll(s))
const join = (arr,fn) => arr.map(fn).join('')
const pad = n => String(n).padStart(2,'0')
const esc = t => String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ICONS={
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  bookmark:'<path d="M5.5 4q0-1 1-1h11q1 0 1 1v17l-6.5-4.5L5.5 21Z"/>',
  next:'<path d="M3 12H21m-7-7 7 7-7 7"/>',
  prev:'<path d="M21 12H3m7 7-7-7 7-7"/>',
  back:'<path d="m15 5-7 7 7 7"/>',forward:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  open:'<path d="M6 18 18 6M7 6h11v11"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  book:'<path d="M12 6C8 3 5 3.5 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-.5-6-1-10 2v14"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="9" cy="9" r="1.5"/><path d="m3 17 4-4 3 3 5-6 6 7"/>',
  expand:'<path d="M4 10V4h6M4 14v6h6M20 10V4h-6M20 14v6h-6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
}
const icon=(type,n=20)=>'<svg class="icon" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[type]+'</svg>'
const numeral=['','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','二十一','二十二','二十三','二十四','二十五','二十六','二十七','二十八','二十九','三十','三十一','三十二','三十三','三十四','三十五','三十六','三十七','三十八','三十九','四十','四十一','四十二','四十三','四十四','四十五','四十六','四十七','四十八','四十九','五十','五十一','五十二','五十三','五十四','五十五','五十六','五十七','五十八','五十九','六十','六十一','六十二','六十三','六十四','六十五','六十六']
const volumes=[
 {no:1,title:'革命与生存',period:'1914 — 1922',file:'index.html',first:1,featured:['war','brest','declass']},
 {no:2,title:'一国与世界',period:'1922 — 1928',file:'volume-2.html',first:9,featured:['v2-letter','v2-first','v2-village']},
 {no:3,title:'钢铁与面包',period:'1928 — 1939',file:'volume-3.html',first:17,featured:['v3-speed','v3-exit','v3-bukharin']},
 {no:4,title:'人民与祖国',period:'1939 — 1945',file:'volume-4.html',first:27,featured:['v4-alert','v4-diary','v4-letter']},
 {no:5,title:'胜利以后',period:'1945 — 1954',file:'volume-5.html',first:37,featured:['v5-37-1','v5-38-1','v5-42-1']},
 {no:6,title:'解冻与权力',period:'1954 — 1964',file:'volume-6.html',first:44,featured:['v6-44-1','v6-47-1','v6-50-1']},
 {no:7,title:'鼎盛与停滞',period:'1964 — 1982',file:'volume-7.html',first:51,featured:['v7-51-1','v7-53-1','v7-57-1']},
 {no:8,title:'改革与解体',period:'1982 — 1991',file:'volume-8.html',first:59,featured:['v8-59-1','v8-63-1','v8-66-1']}
]
const current=volumes.find(v=>v.first===CHAPTERS[0].id)
const offset=current.first-1,extended=current.no>1
const volumeTitle=current.title,years=current.period,volumeName='第'+numeral[current.no]+'卷'
const prefix='bolsheviks-v'+current.no+'-'
const previousVol=volumes[current.no-2],followingVol=volumes[current.no]
const otherVolume='<div class="volumes" role="group" aria-label="切换卷次">'+join(volumes,v=>{
 const label='第'+numeral[v.no]+'卷'
 return v===current?'<span aria-current="true" aria-label="'+label+'" data-no="'+numeral[v.no]+'">'+label+'</span>':'<a class="switchVolume" aria-label="'+label+' · '+v.title+'" data-no="'+numeral[v.no]+'" href="'+v.file+'" title="'+label+' · '+v.title+'">'+label+'</a>'
})+'</div>'
const bridges=window['VOL'+current.no+'_BRIDGES']||[]
const collections=volumes.slice(0,current.no).reverse().map(v=>({v,items:v===current?DOCS:window['VOL'+v.no+'_DOCS']}))
const comparePool=collections.flatMap(s=>s.items)
const docOrigins=new Map(collections.flatMap(s=>s.items.map(d=>[d.id,s.v])))
const fromVolume=id=>docOrigins.get(id)
const lookupDoc=id=>comparePool.find(d=>d.id===id)
const docLink=id=>(get('doc',id)?'':fromVolume(id).file)+'#doc/'+id
function partner(t){
 const selected=PAIRS.find(pair=>pair.slice(0,2).includes(t.id))
 if(selected)return selected.slice(0,2).find(id=>id!==t.id)
 const chapter=CHAPTERS.find(c=>c.docs.includes(t.id))
 return chapter?.docs.find(d=>d!==t.id)||DOCS.find(d=>d.id!==t.id).id
}
const groups={chapter:CHAPTERS,person:PEOPLE,event:EVENTS,doc:DOCS,photo:PHOTOS,essay:ESSAYS,path:trips,trail:stories.filter(t=>t.vol===current.no),world:window.WORLD_DOSSIERS||[]}
const labels={chapter:'历史主线',person:'历史人物',event:'关键事件',doc:'原始文献',photo:'图像档案',essay:'思想专题',trail:'时代侧面',path:'跨卷路线',world:'国际专题'}
const paths={chapter:'home',person:'people',event:'events',doc:'archive',photo:'archive/photos',essay:'essays',trail:'explore',path:'explore',world:'world'}
const nav={home:'主线',guide:'总论',world:'世界与苏联',sound:'声音',people:'人物',archive:'史料'}
const validPages=new Set([...Object.keys(nav),'explore','events','essays','research','society'])
const pageNames={...nav,society:'人间苏联',people:'历史人物',events:'关键事件',essays:'思想专题',archive:'史料档案',research:'史学与文献'}
const get=(type,id)=>groups[type]?.find(i=>i.id==id)
const pic=id=>get('photo',id)
function poster(id,role='card'){
  const p=pic(id)
  const src=role==='hero'&&p.fullSrc||p.src
  return `<img ${bookImage(src,role)} alt="${esc(p.title)}">`
}
const ext=(url,text)=>`<a href="${esc(url)}" class="ext" rel="noopener noreferrer" target="_blank">${esc(text)} ${icon('open',15)}</a>`
const brand='<a href="#home" class="brand" aria-label="布尔什维克，返回首页"><img alt="" src="assets/star.svg"><strong>布尔什维克</strong><span>1914 — 1991</span></a>'
const main=$('#main'),panel=$('#panel')
const db={
  data:{}, ephemeral:false,
  read(k,d){try{return JSON.parse(localStorage.getItem(prefix+k))??d}catch{return this.data[k]??d}},
  save(k,v){this.data[k]=v;try{localStorage.setItem(prefix+k,JSON.stringify(v))}catch{this.ephemeral=true}}
}
let favorites=db.read('saved',[]),last=db.read('last',null),timer,rail=0,activePage,filter='',searchTerm=''
// 旧设备偶尔留下格式错误的收藏项。读取时容错，不改写本地记录。
if(!Array.isArray(favorites))favorites=[]
if(last&&!get('chapter',last))last=null
const available=Object.entries(groups).flatMap(([type,items])=>items.map(item=>({type,item,key:type+'/'+item.id})))
prepareExperience()
const headNav=active=>join(Object.entries(nav),([key,label])=>`<a href="${key==='world'?'world.html':'#'+key}" ${active===key?'class="active" aria-current="page"':''}>${label}</a>`)
function refreshHeader(active){
  $('#header').innerHTML=`<div class="wrap top"><div class="series">${brand}${otherVolume}<button class="volumePicker" data-action="volumes" aria-label="切换卷次，当前${volumeName}">${volumeName}${icon('down',15)}</button></div><nav aria-label="主导航">${headNav(active)}<a class="archiveVolume" href="data/turn/index.html">档案卷</a></nav><div class="tools"><button data-action="music" aria-label="听歌" title="声音档案与唱片机">${icon("music",21)}</button><button data-action="search" aria-label="搜索" title="搜索 ( / )">${icon('search',22)}</button><i></i><button data-action="saved" title="我的收藏" aria-label="我的收藏">${icon('bookmark',21)}<span>我的收藏</span></button><button class="mobile" data-action="menu" aria-label="菜单">${icon('menu',23)}</button></div></div>`
}
$('#footer').innerHTML=`<div class="wrap foot">${brand}<span>${volumeName} · ${volumeTitle}</span>${otherVolume}<button data-action="intro">卷首导言</button><a href="#archive/refs">参考资料</a><button data-action="about">编写说明</button></div>`
function headLine(title,right=''){
  return `<div class="lineTitle"><h2>${title}</h2>${right}</div>`
}
const turnIssues=[
 {photo:'v2/archive/rub',alt:'1928 年 1 月，斯大林在鲁布佐夫斯克',years:'1927 — 1930',
  description:'一家人留下的过冬粮，到了收购站的账上，怎样成了应当上交的余粮？从政治局的速记、法庭的判决和村民的家书，追踪一场收购危机怎样改变苏联。'},
 {photo:'v3/archive/giant',alt:'马格尼托哥尔斯克钢铁厂的工人',years:'1931 — 1933',
  description:'一名女学生带着证明四处求粮，一位有二十年工龄的女工出院后仍在挨饿。从库班的家书到维丘加的罢工，追问工人阶级壮大以后，谁能代表它作决定。',
  voices:'家书、申诉与回忆'},
 {photo:'v3/archive/miner',alt:'斯达汉诺夫向同伴讲解采煤方法',years:'1934 — 1939',
  description:'井下的采煤纪录由谁创造，工厂里谁敢说新定额办不到？从矿工、女车工和教师家属的记录，读到基洛夫遇刺后布尔什维克对自己人的清洗。',
  voices:'工人、干部与家属证言'},
 {photo:'v4/archive/volunteer',alt:'1941 年 6 月 23 日，莫斯科十月区兵役机关登记志愿者',years:'1939 — 1941',
  description:'十年备战，为什么没能挡住边境上的溃败？从布列斯特没有拉出要塞的炮，到图拉卸车就参战的坦克，再到莫斯科没赶上疏散列车的两名司机，追踪一支军队和一座城市怎样重新组织抵抗。',
  voices:'平民与军人的战争经历',credit:'volume-4.html#photo/v4-volunteer'},
 {photo:'v4/archive/factory',alt:'1941 年 11 月，莫斯科弹药厂的四位女工',years:'1941 — 1943',
  description:'下塔吉尔的车间里，刚念完六年级的赖莎开始做记录员。列宁格勒的尤拉还想念海军中学。读两个孩子的战时生活，再沿着红军撤退的路线，走到伏尔加河边，看守城的人怎样等来反攻。',
  voices:'工厂、围城与前线的证言',credit:'volume-4.html#photo/v4-factory'},
 {photo:'v4/archive/kursk',alt:'1943 年，苏军机枪组与远处的烟柱',years:'1943 — 1944',
  description:'从库尔斯克的工兵到白俄罗斯沼泽里的报务员，红军怎样一步步夺得选择战场的主动权？在列宁格勒，铁路兵冒着炮火抢通的那条路上，有人得躲进车厢长凳底下，才有希望回到自己的家。',
  voices:'官兵、居民与归乡者的证言',credit:'volume-4.html#photo/v4-kursk'},
 {photo:'v4/archive/berlin',alt:'1945 年 5 月，红军在柏林勃兰登堡门前集会',years:'1944 — 1945',
  description:'坦克上的步兵记得，波兰人把鲜花投向车队。华沙人从废墟中掘出家当，过河却要先让苏联内务部队查验证件。从多瑙河到柏林，苏联怎样把击败德国的力量用在了决定邻国的未来上？',
  voices:'解放与占领的亲历者',credit:'volume-4.html#photo/v4-berlin'},
 {photo:'v5/37',alt:'1945 年 8 月 25 日，莫斯科勒热夫车站迎接复员军人',years:'1945 — 1949',
  description:'通信兵利莫娃下了复员列车，想躲在门后给母亲一个惊喜。巴什基尔乡下的扎基娅瞒着母亲申请进儿童院，想给家里省下一份口粮。从回家的路走到布拉格的街头和封锁中的柏林，战时许下的承诺，到了和平年代由谁兑现？',
  voices:'归乡者、建设者与平民的证言',credit:'volume-5.html#photo/v5-plate-37'},
 {photo:'turn9/t903b',alt:'1952 年，莫斯科斯大林汽车厂的装配线',years:'1949 — 1953',
  description:'约八十匹马，挽具只够五匹用。米罗诺夫写信给斯大林，追问秋收为什么一再耽搁。斯大林去世后，北极圈内的囚犯停下凿岩机，要求莫斯科派人来听他们申诉。在农庄、保密工厂和矿井里，一封信能走多远？',
  voices:'农户、医生、囚犯与工人的证言',credit:'data/turn/903.html#s4'},
 {photo:'v6/47',alt:'1959 年，莫斯科住宅工地',years:'1953 — 1964',
  description:'一名军官的遗孀要为丈夫讨回名誉，一个农户得重新计算菜地的税。莫斯科承认往日犯了错，哪些事能在一家人有生之年改过来？',
  voices:'申诉人与工人的回忆',credit:'volume-6.html#photo/v6-plate-47'},
 {photo:'v7/52',alt:'1976 年，奥伦堡至苏联西部边界输气管线工地',years:'1964 — 1982',
  description:'井口传出好消息，开井的人却从别处的无线电听见了压力读数。跟着西西伯利亚的钻井队，看看一口井的油、工资和功劳分别流向哪里。',
  voices:'石油工人与工程师的记述',credit:'volume-7.html#photo/v7-plate-52'},
 {photo:'v5/44',alt:'1989 年，莫斯科普希金广场的“民主联盟”集会',years:'1982 — 1990',
  description:'普里皮亚季的家庭临时登车离家，库兹巴斯停工的矿工接手了城里的供煤。事故和罢工让人们看见了哪些平日无从过问的决定？',
  voices:'工人和代表的发言',credit:'volume-8.html#photo/v8-plate-58'},
 {photo:'turn9/t45a',alt:'1991 年 8 月 20 日，莫斯科白宫入口附近的坦克',years:'1990 — 1991',
  description:'春天，同意保留一个革新过的联盟。冬天，赞成乌克兰独立。两次投票之间，这个国家能给选民的许诺发生了什么变化？',
  voices:'选民与亲历者的回忆',credit:'data/turn/45.html'}
]
// 保留旧版离线目录的题名与图版。新版永久地址与展示篇号独立。
const legacyTurnIssue={photo:'v5/44',alt:'1989 年 10 月 20 日，莫斯科普希金广场的“民主联盟”集会',years:'1949 — 1991',
  description:'一个农庄约有八十匹马，挽具只够五匹用。米罗诺夫为此写信给斯大林。十七年后，西伯利亚的两班工人面对同一场严寒，却对是否停工作出了相反的判断。从申诉信到投票站，普通人能够决定什么？',
  voices:'工人、囚犯与选民的证言',credit:'volume-8.html#photo/v8-plate-58'}
const turnPart=b=>Number.isInteger(b.part)&&b.part>0?b.part:b.i>=900?Math.floor(b.i/100):Math.ceil(b.i/5)
const turnNo=b=>b.no!==undefined?b.no:b.i>=900?5*(turnPart(b)-1)+b.i%100:b.i
const turnNumber=b=>turnNo(b)==null?'通读':pad(turnNo(b))
const turnCompare=(a,b)=>turnPart(a)-turnPart(b)||(turnNo(a)??Infinity)-(turnNo(b)??Infinity)||a.i-b.i
const turnMeta=g=>g.part===9&&!g.entries.some(b=>b.part||b.i>=900)?legacyTurnIssue:turnIssues[g.part-1]
const turnRoot='data/turn/'
const turnLabel=b=>'第'+numeral[turnPart(b)]+'辑'
let turnIndex
function turnCatalogue(){
 const books=window.TURN_BOOK
 if(!Array.isArray(books))return []
 if(turnIndex?.books===books&&turnIndex.length===books.length)return turnIndex.groups
 const map=new Map()
 for(const b of books){
  if(!b||!Number.isInteger(b.i)||b.i<1)continue
  const part=turnPart(b)
  if(!map.has(part))map.set(part,{part,set:b.set,entries:[]})
  map.get(part).entries.push(b)
 }
 const groups=Array.from(map.values()).sort((a,b)=>b.part-a.part)
 for(const group of groups)group.entries.sort(turnCompare)
 turnIndex={books,length:books.length,groups}
 return groups
}
function turnGuide(part){
 return part>=7&&part<=turnIssues.length?turnRoot+'guide'+part+'.html':''
}
function turnFront(){
 return '<div class="turnFront"><a href="'+turnRoot+'index.html">档案长篇 '+icon('open',15)+'</a><a href="'+turnRoot+'index.html#paths">专题选读 '+icon('open',15)+'</a></div>'
}
function turnReading({entries}){
 const start=entries[0]
 let last
 try{last=Number(localStorage.getItem('turn-last'))}catch{}
 const resume=entries.find(b=>b.i===last)
 const link=turnRoot+(resume||start).i+'.html'+(resume?'#resume':'')
 const action=resume?(turnNo(resume)==null?'续读通读篇':'续读第 '+turnNumber(resume)+' 篇'):(turnNo(start)==null?'阅读通读篇':'从第 '+turnNumber(start)+' 篇读起')
 return {link,action}
}
function turnCoverInfo(group){
 const {entries,part}=group
 const start=entries[0],issue=turnMeta(group)
 const {link,action}=turnReading(group)
 const guide=turnGuide(part)?'<a class="turnGuide" href="'+turnGuide(part)+'">'+turnLabel(start)+'导读 '+icon('open',15)+'</a>':''
 const testimony=issue?.voices?'<a href="'+turnRoot+'archive.html#voices'+(part===2?'':part)+'">'+issue.voices+' ↗</a>':''
 const sources='<a href="'+turnRoot+'archive.html#set'+part+'">本辑史料索引 ↗</a>'+(part>=9&&start.part?'<a href="'+turnRoot+'overview.html">战后五辑通读 ↗</a>':'')
 const credit=issue?.credit?'<a href="'+issue.credit+'">封面照片与署名 ↗</a>':''
 const cover=issue?'<a class="turnCover" href="'+link+'"><img '+bookImage('assets/'+issue.photo+'.jpg')+' alt="'+issue.alt+'"><span>'+issue.years+'</span></a>':''
 return {link,action,guide,testimony,sources,credit,cover,description:issue?.description||''}
}
// 从本卷抵达档案卷。正文题号不等于永久网址，换辑时只替换一份预览。
const turnPrompts=[
 '从过冬粮到收购站账上的余粮，一家人的口粮是怎样算出来的？',
 '从库班的求粮家书到维丘加的罢工，工厂里的人能替谁说话？',
 '一个采煤班打破了纪录，第二天轮班的矿工该完成多少？',
 '从布列斯特没拉出要塞的炮，到莫斯科没赶上疏散列车的司机。',
 '列宁格勒的尤拉还想念海军中学。围城中的孩子怎样度过这个冬天？',
 '铁路兵抢通了归途，有人却要躲进车厢长凳底下，才能回到家。',
 '波兰人向坦克上的步兵献花。华沙人过河回家时，谁在桥头查验证件？',
 '通信兵利莫娃下了复员列车，想躲在门后给母亲一个惊喜。',
 '农庄有八十匹马，挽具只够五匹用。米罗诺夫为此写信给斯大林。',
 '一名军官的遗孀要为丈夫讨回名誉。承认冤案之后，谁能把日子还给她？',
 '钻井工人从别处的无线电听到了自己井里的压力读数。',
 '库兹巴斯的矿工停了工，又接手了城里的供煤。',
 '从春天的联盟公投到冬天的独立公投，选民的选择发生了什么变化？'
]
function turnPreview(group){
 const {entries,set,part}=group
 const {link,action,guide,testimony,sources,credit,cover,description}=turnCoverInfo(group)
 const context=current.no===1&&part===1?'内战结束后，余粮征集改为粮食税。几年后，村里的粮食怎样又成了一场危机？':turnPrompts[part-1]||description
 const articles=join(entries,b=>{
  const related=b.chapters?.some(c=>get('chapter',c))
  return '<a href="'+turnRoot+b.i+'.html"><small>'+turnNumber(b)+'</small><span>'+esc(b.title)+'</span>'+(related?'<i>本卷</i>':'')+icon('next',16)+'</a>'
 })
 return {
   intro:'<div class="turnIntro">'+cover+'<div class="turnCaption"><small><a href="'+turnRoot+'index.html">档案长篇 '+icon('open',14)+'</a><i></i>'+turnLabel(entries[0])+'</small><h3><a href="'+link+'">'+esc(set)+'</a></h3><p>'+esc(context)+'</p></div></div>'+
      '<div class="turnPrimary"><a href="'+link+'">'+action+icon('next',17)+'</a><button type="button" aria-controls="turnDrawer" aria-expanded="false">篇目与换辑 '+icon('down',16)+'</button></div>',
   body:'<nav aria-label="'+esc(set)+' · 全文">'+articles+'</nav><div class="turnRefs">'+guide+testimony+sources+credit+'</div>'
 }
}
let turnSelection
function turnShelf(groups){
 const order=groups.slice().reverse()
 const active=order.find(g=>g.part===turnSelection)||order.find(g=>g.part===[1,1,2,4,9,10,11,12][current.no-1])||order[0]
 const menu=join(order,g=>'<button type="button" data-turn-issue="'+g.part+'" aria-pressed="'+(g===active)+'" aria-controls="turnPreview"><small>'+pad(g.part)+'</small><span>'+esc(g.set)+'</span></button>')
 const options=join(order,g=>'<option value="'+g.part+'"'+(g===active?' selected':'')+'>'+turnLabel(g.entries[0])+'　'+esc(g.set)+'</option>')
 const view=turnPreview(active)
 return '<section class="wrap turnShelf" data-issue="'+active.part+'" aria-label="档案长篇">'+
 '<div id="turnPreview"><div class="turnStrip">'+view.intro+'</div>'+
 '<div id="turnDrawer" hidden><div class="turnLayout"><div class="turnMenu" role="group" aria-label="切换辑次">'+menu+'</div><label class="turnSelect"><select aria-label="切换辑次" aria-controls="turnEntries">'+options+'</select>'+icon('down',17)+'</label>'+
 '<div class="turnContents" id="turnEntries" aria-live="polite">'+view.body+'</div></div>'+
 '<div class="turnEnd"><a href="'+turnRoot+'index.html">档案全卷 · '+numeral[order.length]+'辑 '+icon('open',16)+'</a><a href="'+turnRoot+'index.html#paths">专题选读 '+icon('next',16)+'</a><button type="button" data-fold-turn>收起 '+icon('down',16)+'</button></div></div></div></section>'
}
function foldTurn(open,focus=false){
 const drawer=$('#turnDrawer')
 if(!drawer)return
 const trigger=$('[aria-controls="turnDrawer"]',main)
 drawer.hidden=!open
 trigger.setAttribute('aria-expanded',String(open))
 if(focus)trigger.focus()
}
function selectTurnIssue(part){
 const shelf=$('.turnShelf'),group=turnCatalogue().find(g=>g.part===part)
 if(!group||!shelf||part===+shelf.dataset.issue)return
 shelf.dataset.issue=part
 for(const b of $$('[data-turn-issue]',shelf))b.setAttribute('aria-pressed',+b.dataset.turnIssue===part)
 $('.turnSelect select',shelf).value=part
 const view=turnPreview(group)
 $('.turnStrip',shelf).innerHTML=view.intro
 $('#turnEntries',shelf).innerHTML=view.body
 foldTurn(true)
}
main.addEventListener('change',e=>{
 if(e.target.matches('.turnSelect select'))selectTurnIssue(+e.target.value)
})
main.addEventListener('click',e=>{
 const trigger=e.target.closest('[aria-controls="turnDrawer"]')
 if(trigger)foldTurn(trigger.getAttribute('aria-expanded')!=='true')
 if(e.target.closest('[data-fold-turn]'))foldTurn(false,true)
})
function longRead(ch){
 const groups=turnCatalogue()
 if(!groups.length)return ch?'':'<nav class="wrap turnIn"><a href="'+turnRoot+'index.html">档案长篇 · 史料与目录 '+icon('open',16)+'</a></nav>'
 if(ch){
  const matches=[]
  for(const {entries} of groups)for(const b of entries)if(b.chapters?.includes(ch))matches.push(b)
  if(!matches.length)return ''
  matches.sort(turnCompare)
  let lastPart=0
  return '<nav class="turnIn" aria-label="档案长篇">'+join(matches,b=>{
   const part=turnPart(b)
   const heading=part!==lastPart?'<small>档案长篇　/　'+turnLabel(b)+' · '+esc(b.set)+'</small>':''
   lastPart=part
   return heading+'<a href="'+turnRoot+b.i+'.html"><small>'+turnNumber(b)+'</small><span>'+esc(b.title)+'</span>'+icon('next',16)+'</a>'
  })+'</nav>'
 }
 return turnShelf(groups)
}
// 两份附件共用定稿正文的版本标识，分别提供安卓安装和浏览器阅读。
function offlineEdition(){
  const revision='aa1484b'
  const releases='https://github.com/Cheater6277/bolsheviks-history/releases/'
  const tag='offline-'+revision
  const file='bolsheviks-history-'+tag+'.zip'
  const apk='bolsheviks-history-android-'+revision+'.apk'
  return `<aside class="wrap bookDownload" aria-label="全书离线版">
    <a class="bookApk" href="${releases}download/${tag}/${apk}" download="${apk}">
      <svg class="icon" viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 7v7m-3-3 3 3 3-3m-4 7h2"/></svg>
      <strong>下载安卓版</strong>
      <small>APK · 414 MB · v1.0.2</small>
      ${icon('next',18)}
    </a>
    <a class="bookZip" href="${releases}download/${tag}/${file}" download="${file}">
      <svg class="icon" viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
      <strong>下载全书离线版</strong>
      <span>解压后用浏览器打开</span>
      <small>定稿 · ZIP · 408 MB · ${revision}</small>
    </a>
    <a class="bookHelp" href="${releases}tag/${tag}" target="_blank" rel="noopener noreferrer">使用说明 ${icon('open',15)}</a>
  </aside>`
}
function home(){
  return (extended?volumeHero(last):`<section class="hero">
    <div class="art" aria-hidden="true">
      <div class="sky"><img ${bookImage('assets/archive/speech.png','hero')} alt=""></div><div class="sun"></div><div class="crowd"></div>
      <img class="speaker" ${bookImage('assets/archive/speech.png','hero')} alt="">
      <div class="fade"></div>
    </div>
    <div class="wrap heroIn">
      <div class="heroText">
        <div class="kicker"><b>${volumeName}</b><i></i><span>${years}</span></div>
        <h1>革命与生存</h1>
        <h2>从第一次世界大战到俄国内战</h2>
        <p>世界革命迟迟未至，布尔什维克如何熬过战争与饥荒？当工人纷纷离厂，以工人名义建立的政权又将依靠谁？</p>
        <div class="heroActions"><a class="primary" href="#chapter/${last||1}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
        ${turnFront()}
      </div>
      <a class="credit" href="#photo/speech" aria-label="查看封面拼贴的原始照片及说明" title="查看封面拼贴的原始照片及说明">${icon('photo',16)}封面原图 · 莫斯科，1920 年 5 月${icon('open',13)}</a>
    </div></section>
    ${offlineEdition()}`) + `
    ${argumentHome()}
    <section class="wrap timeline">
      ${headLine('历史主线',`<button data-action="toc" class="toc">${icon('list',17)}全部章节</button><div class="transit"><button data-action="earlier" aria-label="上一组章节">${icon('prev')}</button><button data-action="later" aria-label="下一组章节">${icon('next')}</button></div>`)}
      <div class="rail">${join(CHAPTERS,c=>`<a class="chapterTile" href="#chapter/${c.id}">
        <div class="stamp"><i></i>${c.date}</div><div class="cover">${poster(c.photo)}
        <div class="tileIn"><small>${chapterEntry(c.id)?.label||'第'+numeral[c.id]+'章'}</small><h3>${c.title}</h3></div></div>
      </a>`)}</div>
    </section>
    ${longRead()}
    ${streetBook.invite()}
    ${secondaryGateways()}
    ${extended?debate():''}
    `
}
function essayCard(t){
  return `<a class="essayCard" href="#essay/${t.id}">${poster(t.photo)}<div><small>${t.tag}</small><h3>${t.title}</h3><p>${t.sub}</p></div>${icon('open')}</a>`
}
function personCard(t){
  return `<a class="personCard" href="#person/${t.id}"><div><img ${bookImage(t.src)} alt="${t.name}"></div><h3>${t.name}</h3><p>${t.role}</p></a>`
}
function docRow(t){
  return `<a class="docRow" href="#doc/${t.id}"><time>${t.date}</time><div><h3>${t.title}</h3><p>${t.author}</p></div>${icon('open')}</a>`
}
function eventRow(t){
  return `<a class="eventRow" href="#event/${t.id}"><time>${t.date}<small>${t.old||''}</small></time>${poster(t.photo)}<div><h3>${t.title}</h3><p>${t.question}</p></div>${icon('forward')}</a>`
}
function photoCard(t){
  return `<a class="photoCard" href="#photo/${t.id}"><div>${poster(t.id)}${icon('expand')}</div><p>${t.date}</p><h3>${t.title}</h3></a>`
}
function library(page,detail){
  let msg={people:'从个人的分歧与选择，走进他们未能预知的历史。',events:'按公历排列。二月与十月革命沿用俄历旧称。',essays:'从战争、劳动和政治代表的难题出发，重读彼此冲突的史料。',archive:'在多语种原文、中文摘译与历史影像之间，对照当时的说法和后来的解释。'}
  if(current.no===4)Object.assign(msg,{events:'以欧洲战场为时间线，区分文件署日、行动发生和命令生效的日期。',essays:'从一份命令、一本劳动手册和一封家书，追问普通人如何重新成为历史的行动者。'})
  else if(extended)Object.assign(msg,{events:'按公历排列。区分口授、刊行、会议表决与政策生效的日期。',essays:'从日常劳动、历史时间与政治代表三个角度，追问谁能决定共同的未来。'})
  const key=page==='archive'?(detail||'docs'):page
  const views={people:[PEOPLE,personCard,'peopleGrid'],events:[EVENTS,eventRow,'eventList'],essays:[ESSAYS,essayCard,'essayGrid'],photos:[PHOTOS,photoCard,'photoGrid'],docs:[DOCS,docRow,'docList'],refs:[Object.keys(REFS),refLine,'allRefs']}
  const [items,card,cls]=Object.hasOwn(views,key)?views[key]:views.docs
  const getFilter=t=>key==='people'?t.group:t.date?.slice(0,4)
  const filters=['people','events','docs'].includes(key)?['全部',...new Set(items.map(getFilter))]:[]
  const selected=items.filter(t=>!filter||filter==='全部'||getFilter(t)===filter)
  return `<div class="wrap library"><div class="kicker"><b>${volumeName}</b><i></i><span>${years}</span></div>
    <h1>${pageNames[page]}</h1><p class="sub">${msg[page]}</p>
    ${page==='people'?'<a class="pairStart" href="people.html">'+icon('people',19)+' 人物传记 · 跨八卷读人物生平 '+icon('next',16)+'</a>':''}
    ${page==='archive'?`<div class="archiveLinks">${join([['docs','文献摘译',DOCS.length],['photos','图像档案',PHOTOS.length],['refs','参考资料',Object.keys(REFS).length]],([id,label,n])=>`<a class="${key===id?'selected':''}" href="#archive${id==='docs'?'':'/'+id}">${label} <sub>${n}</sub></a>`)}</div>`:''}
    ${key==='docs'?'<a class="pairStart" href="#archive/compare/'+PAIRS[0].slice(0,2).join('/')+'">'+icon('book',19)+' 文献对读 · '+(extended?'跨卷选读':'任选两篇')+' '+icon('next',16)+'</a>':''}
    ${filters.length?`<div class="filters">${join(filters,v=>`<button data-filter="${v}" aria-pressed="${(filter||'全部')===v}">${v}</button>`)}</div>`:''}
    <div class="${cls}">${join(selected,card)}</div>
    ${key==='essays'?method():''}
  </div>`
}
function refLine(id){
 if(!Array.isArray(REFS[id]))return '<p>本条注释尚未载入。请重新打开本章查阅。</p>'
 const [who,title,url,note]=REFS[id]
 const doc=current.no===4?get('doc','v4-'+id):null
 const local=doc?'<a class="localText" href="#doc/'+doc.id+'">查看俄中摘译 '+icon('next',14)+'</a>':''
 return `<div class="ref"><div><small>${esc(who)}</small>${ext(url,title)}${local}</div>${doc?`<div><p>${esc(note)}</p>${sourceCaution(doc.id)}</div>`:`<p>${esc(note)}</p>`}</div>`
}
function method(){
 return '<aside class="method"><h2>解释的边界</h2><p>专题采用今天的理论语言提出问题。文中关于知觉、政治代表或历史回溯的判断，均为编者的解释。它们无法代替当事人的证言，也无法证明某个选择不可避免。</p>'+join([...(extended?['sorge']:[]),'body','hegel','lacan','zizek','repeat'],refLine)+'</aside>'
}
function saveButton(type,t){
  const key=type+'/'+t.id,saved=favorites.includes(key)
  return `<button class="save" aria-pressed="${saved}" data-key="${key}">${icon('bookmark',18)}${saved?'已收藏':'收藏'}</button>`
}
function topActions(type,t){
  let base=paths[type],link=type==='chapter'?'历史主线':type==='doc'?'文献摘译':['path','trail'].includes(type)?'探索支线':labels[type]
  return `<div class="actions"><a href="#${base}">${icon('back',16)}${link}</a>${type==='chapter'?'<button data-action="toc">'+icon('list',17)+'章节目录</button>':''}<button class="fontSet" data-action="typeset">${icon('type',17)}排版</button>${saveButton(type,t)}</div>`
}
const fig=(id,label='')=>`<figure><a href="#photo/${id}">${poster(id,'figure')}${icon('expand')}</a><figcaption>${label}${pic(id).title}　·　${pic(id).date}</figcaption>${id==='kalganov'?'<p class="imageProof">馆藏的俄文题名特意注明，右边两位是老卡尔加诺夫的儿子和孙女，都在工厂的车间工作。大战爆发前，乌拉尔的兵工厂已经可以见到几代人接续做工。<a href="#photo/kalganov">查阅原图与题记 ↗</a></p>':''}</figure>`
const sources=refs=>`<details class="sources"><summary>资料与注释　${refs.split(' ').length} ${icon('down',16)}</summary>${join(refs.split(' '),refLine)}</details>`
const proseParagraphs=text=>join(text.split('\n'),p=>'<p>'+p+'</p>')
const figureAfter={1:2,2:6,3:8,4:7,5:13,6:5,8:9,9:8,10:5,11:4,12:2,13:4,14:1,15:5,16:8,17:8,18:5,19:4,20:6,21:4,22:2,23:3,24:5,25:10,26:10,27:7,28:6,29:9,30:9,31:6,32:6,33:7,34:8,35:7,36:9}
function archiveParallel({parallel:t}){
 if(!t)return ''
 return `<a class="archiveParallel" href="${turnRoot}${t.i}.html#s${t.n}"><small>档案对读　/　${t.i>=900?`${turnLabel(t)}第${numeral[t.i%100]}篇`:`第${t.i}篇`} · 第${t.n}节</small><strong>${esc(t.title)}</strong><span>${esc(t.question)}</span>${icon('next',21)}</a>`
}
function sectionEvidence(refs,origins){
 const links=origins.map(([n,s])=>`<a class="extractLink" href="${turnRoot}${n}.html#s${s}" aria-label="选编自《档案长篇》第${n}篇第${s}节">档案长篇 · 第${n}篇第${s}节 ↗</a>`).join("")
 return `<div class="sectionEvidence">${sources(refs)}${links}</div>`
}
const textSections=([title,a,b,refs],i,origins=[])=>`<section class="prose"><h2 data-serial="${pad(i+1)}">${title}</h2>${proseParagraphs(a)}${proseParagraphs(b)}${sectionEvidence(refs,origins)}</section>`
function lens(c){
 return `<section class="lens" aria-label="切换视角"><small>不同立场</small><h2>${c.lens[0]}</h2><div class="filters">${join(c.lens.slice(1),([label],i)=>`<button aria-pressed="${!i}" data-lens="${i+1}">${label}</button>`)}</div><p aria-live="polite" id="lensText">${c.lens[1][1]}</p></section>`
}
function chart(){
  return `<section class="chart"><small>读统计表　/　1917 — 1922</small><h2>工业企业工人年平均人数</h2><p>单位为万人。选择年份，查看与 1917 年的比较。</p><div class="bars">${join([259.64,201.11,133.45,122.28,118.55,109.62],(v,i)=>`<button data-count="${v}" aria-label="${1917+i} 年，${v} 万人" aria-pressed="${i===5}"><span style="--h:${100*v/259.64}%"><b>${v}</b></span>${1917+i}</button>`)}</div><div id="compare" aria-live="polite">${compare(109.62,1922)}</div><p>苏联统计所称的“цензовая промышленность”有企业规模门槛，一般为有动力机械至少 16 名工人、无动力机械至少 30 名，部分行业例外。表中包括初级勤杂人员。年平均人数的变化不能直接当作死亡人数，比例按原表人数复算。</p>${sources('workers')}</section>`
}
function compare(v,y){return '<strong>'+y+' 年</strong>　'+v+' 万人，约为 1917 年的 <strong>'+(v/259.64*100).toFixed(1)+'%</strong>'}
const links=ids=>join(ids,id=>{
 const c=chapterEntry(id)
 return `<a class="inlineLink" href="${nodeUrl(c)}"><span>${chapterMarker(id)}</span>${c.title}${icon('next',17)}</a>`
})
function docExcerpt(id){
 const d=get('doc',id)
 return `<a class="quote" href="#doc/${id}"><small>文献摘译 · ${d.date}${icon('open',16)}</small><blockquote>${d.zh}</blockquote><p>${d.author}　《${d.title}》</p></a>`
}
function reading(c,isCh){
 if(isCh&&current.no>=5)return afterReading(c)
 const type=isCh?'chapter':'essay'
 const [theory,title,words,refs]=c.reading||[]
 const related=EVENTS.filter(t=>t.chapter===c.id)
 const next=isCh?get('chapter',c.id+1):null
 const prevUrl=c.id>offset+1?'#chapter/'+(c.id-1):previousVol?previousVol.file+'#chapter/'+offset:'#home'
 const nextUrl=next?'#chapter/'+next.id:followingVol?followingVol.file+'#chapter/'+followingVol.first:'#essays'
 const prevLabel=c.id>offset+1?'上一章':previousVol?'上一卷':'卷首页'
 const nextLabel=next?'下一章':followingVol?'下一卷':'读专题'
 const sections=c.sections||c.body
 const minutes=Math.ceil([c.lead,...(isCh?[streetBook.forChapter(c.id)[0]?.body]:[]),...sections.flatMap(p=>p.slice(1,3)),words,isCh?window.historyCases.rows.find(r=>r[0]===c.id)?.[4]:''].join('').length/280)
 const turn=isCh?`<nav class="endNav" aria-label="接续主线"><a href="${prevUrl}">${icon('prev',18)}${prevLabel}</a><a href="${nextUrl}"><span><small>${nextLabel}</small>${next?.title||followingVol?.title||'思想专题'}</span>${icon('next',22)}</a></nav>`:''
 return `<article class="reading wrap">
 ${topActions(type,c)}
 <div class="readHead">${poster(c.photo,'hero')}<div><small><b>${isCh?'第'+pad(c.id)+'章':'思想专题'}</b><i>${isCh?c.range:c.tag}</i><span>约 ${minutes} 分钟</span></small><h1>${c.title}</h1><p>${c.question||c.sub}</p></div></div>
 <a class="readCredit" href="#photo/${c.photo}">${icon('photo',14)}配图 · ${pic(c.photo).title}　${pic(c.photo).date}</a>
 <div class="measure">
 ${isCh?`<nav class="pageTurns" aria-label="翻章"><a href="${prevUrl}">${icon('prev',16)}${prevLabel}</a><button data-action="sections" aria-label="第 ${pad(c.id)} 章小节目录"><span>第 ${pad(c.id)} 章 · </span>小节目录<small class="pagePercent" aria-hidden="true"></small></button><button data-annotations hidden>本章注解</button><a href="${nextUrl}">${nextLabel}${icon('next',16)}</a></nav>`:''}
 <p class="lead">${c.lead}</p>
 ${isCh?window.battleLinks?.launch(c.id)||'':''}
 ${join(sections,(part,i)=>textSections(part,i,c.extracts?.[i])+(isCh?window.battleLinks?.passage(c.id,i+1)||'':'')+(i+1===(figureAfter[c.id]||2)?((c.id===7||c.id==='class')?chart():isCh?fig(c.other):docExcerpt(c.docs[0])):'')+(isCh?streetBook.insert(c,i)+paperTrail(c.id,i)+window.historyCases.insert(c.id,i):''))}
 ${isCh?window.historyScenes.render('chapter',c.id):''}
 ${isCh?`<section class="analysis"><small>历史阐释　/　${theory}</small><h2>${title}</h2>${proseParagraphs(words)}${sources(refs)}</section>`:''}
 ${turn}
 ${isCh?`<div class="afterword"><b>延伸阅读</b><span>第 ${pad(c.id)} 章</span></div>`+longRead(c.id)+archiveParallel(c)+streetBook.insert(c,'afterword')+lens(c)+(extended?join(sections,(_,i)=>chapterTool(c.id,i)):''):c.id==='class'?docExcerpt(c.docs[0]):''}
 ${isCh?window.historyVoices.render('chapter',c.id,window.historyCases.audioIds(c.id)):''}
 <section class="related">${headLine('文献对读', '<a class="moreLink" href="#archive/compare/'+(isCh?PAIRS[c.id-1-offset]:c.docs).slice(0,2).join('/')+'">并排阅读 '+icon('book',17)+'</a>')}${join(c.docs.map(id=>get('doc',id)),docRow)}${join(bridges.filter(b=>b[4]===c.id),([a,b,q])=>`<a class="inlineLink across" href="#archive/compare/${a}/${b}"><span>跨卷对读</span>${q}${icon('next',17)}</a>`)}</section>
 ${isCh?`<section class="related">${headLine('关联人物')}<div class="miniPeople">${join(c.people.map(id=>get('person',id)),p=>`<a href="#person/${p.id}"><img ${bookImage(p.src)} alt="">${p.name}</a>`)}</div></section>
 <section class="related">${headLine('本章事件')}${join(related,eventRow)}</section>
 <section class="related">${headLine('相关专题')}${join(ESSAYS.filter(e=>e.chapters.includes(c.id)),e=>`<a class="inlineLink" href="#essay/${e.id}"><span>${e.tag}</span>${e.title}${icon('next',17)}</a>`)}</section>
 <a href="#research/${current.no}" class="studyLink"><small>史学与文献</small><span>${window.RESEARCH_READINGS[current.no-1].title}</span>${icon('next',18)}</a>
 ${worldLinks(c.id)}
 `:`<section class="related">${headLine('回到主线')}${links(c.chapters)}</section>`}
 </div></article><div id="progress"></div>`
}
const references=refs=>'<div class="references"><h3>资料来源</h3>'+join(refs,r=>ext(r.url,r.title))+'</div>'
const pp=arr=>join(arr,t=>'<p>'+t+'</p>')
const sourceCaution=id=>['v4-babyn','v4-witness'].includes(id)?'<p class="caution">阅读提示　外部原件含反犹侮辱、死亡威胁或屠杀细节。本站节录聚焦证件与身份辨认。</p>':''
const docSources=t=>sourceCaution(t.id)+ext(t.url,t.source)+(t.backup?ext(t.backup,t.backupTitle):'')
function detailPage(type,t){
 let content='',back=t.chapters||[t.chapter]
 if(type==='doc'){
  content=`<small>${t.date}　/　${t.author}</small><h1>${t.title}</h1><div class="ruTitle" lang="ru">${t.ruTitle}</div><a class="pairStart" href="#archive/compare/${t.id}/${partner(t)}">${icon('book',18)} 对读另一篇 ${icon('next',16)}</a><div class="original"><small>${esc(t.language||"俄文")} · 原文摘录</small><blockquote lang="${t.language?"":"ru"}">${t.ru}</blockquote><small>中文译释</small><blockquote>${t.zh}</blockquote></div><div class="prose"><h2>史料细读</h2><p>${t.note}</p></div><div class="references">${docSources(t)}</div>`
 }else if(type==='photo'){
   let index=PHOTOS.indexOf(t)
   back=initialPhotoChapters(t)
   content=`<button class="fullPhoto" data-action="zoom" aria-label="放大图像">${poster(t.id,'hero')}${icon('expand')}</button><div class="photoNav"><a href="#photo/${PHOTOS.at(index-1).id}" aria-label="上一图">${icon('prev')}</a>${pad(index+1)}　/　${PHOTOS.length}<a href="#photo/${PHOTOS[(index+1)%PHOTOS.length].id}" aria-label="下一图">${icon('next')}</a></div><div class="measure photoText"><small>${t.date}</small><h1>${t.title}</h1><div class="prose"><p>${t.note}</p>${current.no===4&&t.id==='v4-factory'?'<p>本站第四卷封面采用当代拼贴，保留此图中的四位女工，以<a href="#photo/v4-march">乌斯季诺夫摄于莫斯科高尔基大街的行军照</a>作背景，另加红色圆形。两张照片记录不同场合。封面拼贴按 CC BY-SA 3.0 共享，以下为女工原片的署名与许可。</p>':''}${current.no===3&&t.id==='v3-miner'?'<p>封面将此图前景和<a href="#photo/v3-giant">马格尼托哥尔斯克的厂区</a>作了拼贴，红色圆形是当代设计。两张照片并非同一地点，不能把合影当作破纪录当班的实录。</p>':''}${t.id==='v2-gorki'?'<p>本卷封面是当代拼贴。人物取自这张合影，背景取自<a href="#photo/v2-construction">1926 年哈尔科夫的工地</a>。红色圆形为设计元素，原片没有工地。</p>':''}${t.id==='speech'?'<p>首页是当代封面拼贴。演讲台取自上图，背景人群取自<a href="#photo/puti">普梯洛夫工厂集会</a>，红色圆形为设计元素。两处人群不在同一现场。</p>':''}</div><div class="references">${ext(t.url,t.credit)}<p>${t.rights}</p>${join(t.related||[],([url,title])=>ext(url,title))}</div></div>`
 }
 return `<article class="wrap detail ${type==='photo'?'wide':''}">${topActions(type,t)}${content}${type==='doc'?relationTree('doc',t):''}${back?.length?`<section class="related measure">${headLine('相关章节')}${links(back)}</section>`:''}</article>`
}
function hint(str){
 const msg=$('#notice');msg.textContent=str;msg.classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>msg.classList.remove('show'),2200)
}
function toggleFav(btn){
 const key=btn.dataset.key
 if(favorites.includes(key)) favorites=favorites.filter(k=>k!==key)
 else favorites.unshift(key)
 db.save('saved',favorites)
 const [type,id]=key.split('/')
 const quick=$('[data-action=quickSave]')
 if(quick&&$('.actions .save')?.dataset.key===key)quick.setAttribute('aria-pressed',favorites.includes(key))
 const other=$('.actions .save')
 if(other&&other!==btn&&other.dataset.key===key)other.outerHTML=saveButton(type,get(type,id))
 btn.outerHTML=saveButton(type,get(type,id))
 hint((favorites.includes(key)?'已添加到我的收藏':'已取消收藏')+(db.ephemeral?' · 仅本次浏览有效':''))
 if(panel.open)results('saved')
}
function showPanel(name,html,cls=''){
 panel.className=cls
 panel.setAttribute('aria-label',name)
 panel.innerHTML=`<div class="panelIn"><div class="panelTop"><h2>${name}</h2><button aria-label="关闭" data-action="close">${icon('close',24)}</button></div>${html}</div>`
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function intro(){
 if(extended)return volumeIntro()
 showPanel('卷首导言',`<div class="prose"><small>第一卷　1914 — 1922</small><h2>谁的生存，谁的革命？</h2>
 <p>一名工人回乡找粮，可能救活了一家人。对停工的工厂，他却又是一个失去的熟练工。一个以工人阶级的名义执政的党，要让他回来，需要什么？他回来以后，还有没有权力反对这个党？</p>
 <p>黑海船厂的加薪公告、斯维亚日斯克站的夜班、坦波夫人质营里一份加不拢的清册，记下了同一段历史的不同代价。读到彼得格勒的学徒学校，问题又推进一步。让下一代工人学会造船，和让他们学会为自己选代表，靠的是什么样的组织？</p>
 <p>阅读时可以在每章中切换不同立场，逐段展开资料，或直接进入档案对读原文和译文。最后一节的理论阐释来自编者，欢迎带着反例返回史料。</p>
 </div><a href="#chapter/1" class="primary">进入第一章${icon('next')}</a>`)
}
function about(){
 if(extended)return volumeNotes()
 showPanel('编写说明',`<div class="prose"><h2>时间和边界</h2><p>总题覆盖 1914—1991 年。第一卷的战前部分只作序曲。1920 年南部主要白军撤退，1921 年反抗与镇压持续，1922 年远东战事收束。各地终点有别，本卷以 1922 年 12 月成立苏联作尾声。</p>
 <p>二月、十月革命沿用俄历旧称，事件索引采用公历。本时段两历相差十三天。主线按问题分章，部分时段重叠。</p>
 <h2>怎样核对判断</h2><p>法令显示权力要求什么，证词记录具体遭遇，统计表依赖口径。不要把一个政党的自述当作所有工人的声音，也不要用政权后来存活替伤害辩护。</p><p>俄文摘录由本项目翻译，省略处以省略号标示。文献、人物和图片各附来源，章节附有研究链接。配图保留单独的日期和图注，同一时期的环境照片不等同于某一事件的现场记录。封面为现代拼贴。</p>
 <p>资料和字体保存在本地。外部原件需联网访问。阅读章节和收藏保存在当前浏览器，本页不上传记录。</p></div><a class="outline" href="#archive/refs">浏览参考资料 ${icon('next')}</a>`)
}
function results(mode){
 renderResults(mode)
 if(mode==='search'&&searchTerm.trim())streetBook.searchMore(()=>{
  if(panel.open&&$('#results')&&$('input',panel))results('search')
 })
}
const localSearchText=new WeakMap()
function renderResults(mode){
 if(mode==='search'&&$('[data-scope=all][aria-pressed=true]',panel))return searchOutside()
 const saved=mode==='saved',q=searchTerm.toLocaleLowerCase().trim()
 const terms=q.split(/\s+/)
 const records=saved?favorites.map(k=>available.find(r=>r.key===k)).filter(Boolean):!q?available:available.filter(({item,type})=>{
  if(!localSearchText.has(item)){
   const extra=type==='chapter'?[chapterKeywords(item.id),...item.sections.flatMap(s=>s.body?[s.title,...s.body]:[])]:[]
   localSearchText.set(item,[...Object.values(item).flat(3),...extra].join(' ').toLocaleLowerCase())
  }
  const text=localSearchText.get(item)
  return terms.every(w=>text.includes(w))
 })
 const social=saved?[]:streetBook.results(q)
 const relatedPeople=saved?[]:window.historyCases.matches(q)
 $('#results').innerHTML=`<small>${saved?'本地收藏':q?'匹配结果':'全部条目'} · ${records.length+relatedPeople.length+social.length}</small>`+streetBook.hits(social)+(relatedPeople.length?portraitHits(q):'')+join(records,({type,item:t,key})=>`<div class="result"><a href="${type==='world'?'world.html#'+t.id:'#'+key}"><span>${type==='chapter'&&chapterEntry(t.id)?.label||labels[type]}</span><div><b>${t.title||t.name}</b><p>${[t.date||t.years,t.role||t.author||t.place||t.sub||t.topic].filter(Boolean).join('　')}</p></div>${!saved?icon('open',16):''}</a>${saved?saveButton(type,t):''}</div>`)+(!social.length&&!relatedPeople.length&&!records.length?`<p class="empty">${saved?'还没有收藏。打开章节、人物或史料，点击书签即可收录。':'没有找到相关条目，请试试更短的词。'}</p>`:'')
}
// 每一次只导航一个层级。章节正文由两代模板生成，共用实际可见的小节标题。
function bookDirectory(view){
 const reading=$('.reading .pageTurns',main)
 const chapter=reading&&get('chapter',location.hash.split('/')[1])
 const inside=!!chapter
 const tabs=[['volumes','全书分卷'],['toc','本卷章节'],...(inside?[['sections','本章小节']]:[]),['materials',inside?'本章资料':'本卷资料']]
 if(!tabs.some(([key])=>view===key))view='toc'
 const tabsHtml='<div class="dirTabs" role="group" aria-label="切换目录">'+join(tabs,([key,label])=>'<button data-directory="'+key+'" aria-pressed="'+(key===view)+'">'+label+'</button>')+'</div>'
 const label=chapter?.id===58?'全书终章':'第 '+pad(chapter?.id)+' 章'
 const scope=view==='volumes'?'八卷主线　1914 — 1991':view==='toc'||!inside?volumeName+'　'+volumeTitle:label+'　'+chapter.title
 const jumps=[]
 function item(el,title,number,here=false){
   const i=jumps.push(el)-1
   return '<button data-dir="'+i+'"'+(here?' aria-current="true"':'')+'><small>'+esc(number)+'</small><span>'+esc(title)+'</span>'+icon('forward',16)+'</button>'
 }
 function group(name,html){
   return html?'<h3>'+name+'</h3>'+html:''
 }
 const link=(href,name,detail='')=>'<a href="'+esc(href)+'"><span>'+esc(name)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':'')+icon('forward',16)+'</a>'
 let contents=''
 if(view==='volumes'){
  contents='<div class="dirVolumes">'+join(volumes,v=>'<a href="'+(v===current?'#home':v.file)+'"'+(v===current?' aria-current="page"':'')+'><em>'+pad(v.no)+'</em><b>'+v.title+'</b><small>'+v.period+'</small>'+icon('forward',16)+'</a>')+'</div>'
 }else if(view==='toc'){
  contents='<div class="tocList">'+join(CHAPTERS,t=>'<a href="#chapter/'+t.id+'"'+(chapter?.id===t.id?' aria-current="page"':'')+'><span>'+chapterMarker(t.id)+'</span><div><b>'+esc(t.title)+'</b><p>'+esc(t.range)+'</p></div>'+icon('forward',16)+'</a>')+'</div>'
 }else if(view==='sections'){
  const targets=$$('.reading .measure > :is(.lead,.prose,.analysis)',main)
  let here=0
  targets.forEach((el,i)=>{if(el.getBoundingClientRect().top<=innerHeight*.32)here=i})
  const search=targets.length>22?'<input type="search" class="dirSearch" aria-label="查找小节" placeholder="按序号或标题查找小节">':''
  contents=search+'<div class="jumpList">'+join(targets,(el,i)=>{
   const heading=$('h2',el)
   return item(el,heading?.textContent||'开篇',heading?.dataset.serial||(el.matches('.analysis')?'阐释':'序'),i===here)
  })+'<p hidden class="dirEmpty">没有匹配的小节</p></div>'
 }else{
  let extras=''
  if(inside){
   const parts=$$('.reading .measure > *',main)
   const long=$$('.reading .turnIn a',main)
   const topic=el=>el.querySelector('h2,h3,.scn-title,.reelTitle,summary,strong')?.textContent.trim()
   const collect=sel=>join(parts.filter(el=>el.matches(sel)),el=>{
    const title=topic(el)
    return title?item(el,title,el.matches('.battleInvite')?'地图':el.matches('.recordCabinet,.chapterRecords')?'声音':''):''})
   extras=group('文献与线索',collect('.related,.archiveParallel,.paperTrail,.closingShelf'))+
    group('档案长篇',join(long,a=>link(a.getAttribute('href'),$('span',a).textContent,(/^\d+$/.test($('small',a).textContent)?'第 '+$('small',a).textContent+' 篇':'通读'))))+
    group('随章阅读',collect('.battleInvite,.scn-block,.recordCabinet,.chapterRecords,.caseInsert,.streetNote,.lens,.chart,.chapterFork,.postCalc,.partyDebate,.sources'))
  }
  contents='<div class="dirMaterials">'+extras+group('查阅本卷',link('#archive','原始文献')+link('#archive/photos','图像档案')+link('#archive/refs','参考资料')+link('#people','历史人物')+link('#events','关键事件')+link('#essays','思想专题'))+'</div>'
 }
 showPanel('阅读目录',tabsHtml+'<div class="dirScroll"><div class="dirScope">'+esc(scope)+'</div>'+contents+'</div>','bookDirectory')
 const scroller=$('.dirScroll',panel)
 $$('[data-directory]',panel).forEach(btn=>btn.onclick=()=>{
   bookDirectory(btn.dataset.directory)
   $('[data-directory][aria-pressed=true]',panel).focus({preventScroll:true})
 })
 $$('[data-dir]',panel).forEach(btn=>btn.onclick=()=>{
   const el=jumps[btn.dataset.dir]
   panel.close()
   if(el.tagName==='DETAILS')el.open=true
   hop(el)
 })
 const active=$('[aria-current]',scroller)
 if(active&&active.getBoundingClientRect().bottom>scroller.getBoundingClientRect().bottom){
   scroller.scrollTop=active.getBoundingClientRect().top-scroller.getBoundingClientRect().top-scroller.clientHeight*.4
 }
 const input=$('.dirSearch',panel)
 if(input)input.oninput=()=>{
   const q=input.value.trim().toLowerCase()
   const rows=$$('[data-dir]',scroller)
   for(const btn of rows)btn.hidden=!btn.textContent.toLowerCase().includes(q)
   $('.dirEmpty',panel).hidden=rows.some(btn=>!btn.hidden)
 }
}
function siteMenu(){
 const action=(id,label)=>'<button data-action="'+id+'">'+label+'</button>'
 const link=(id,label)=>'<a href="'+id+'">'+label+'</a>'
 const section=(label,html)=>'<section><h3>'+label+'</h3><nav>'+html+'</nav></section>'
 showPanel('全书导航',
   section(volumeName+' · '+volumeTitle,link('#home','本卷首页')+action('toc','本卷章节')+action('intro','卷首导言')+action('volumes','切换卷次'))+
   section('全书与别册',link('#guide','八卷导读')+link('data/turn/index.html','档案长篇')+link('people.html','人物传记')+link('world.html','世界与苏联')+link('#society','人间苏联')+link('data/field.html','战地地图'))+
   section('查阅与收藏',link('#people','本卷人物')+link('#archive','史料档案')+link('#sound','声音档案')+action('music','唱片机')+action('saved','我的收藏')+action('searchAll','全书搜索')),'siteMenu')
}
function show(name){
 switch(name){
 case 'music':if(panel.open)panel.close();window.historyMusic?.open();break
 case 'quickSave':$('.actions .save')?.click();break
 case 'return':jumpBack();break
 case 'sections':if($('.reading .pageTurns',main))bookDirectory(name);else dossierJump();break
 case 'typeset':typePanel();break
 case 'searchAll':show('search');$('[data-scope=all]',panel).click();break
 case 'menu':siteMenu();break
 case 'search':
   searchTerm=''
   showPanel('搜索',`<div class="filters scope"><button data-scope="local" aria-pressed="true">本卷全文</button><button data-scope="all" aria-pressed="false">八卷索引</button></div><label class="query">${icon('search')}<input aria-label="输入关键词" placeholder="搜索人物、事件、章节或俄文原句" type="search"></label><div id="results"></div>`);results(name);$('input',panel).focus();break
 case 'saved': showPanel(volumeName+' · 我的收藏','<div id="results"></div>');results(name);break
 case 'intro':intro();break
 case 'about':about();break
 case 'zoom':showPanel('查看图像',`<button data-action="toggleZoom" aria-label="切换原始大小"><img ${bookImage($('.fullPhoto img').src,'original')} alt="${esc($('.fullPhoto img').alt)}"></button>`,'zoom');break
 case 'toggleZoom':$('.zoom [data-action="toggleZoom"]').classList.toggle('enlarged');break
 case 'close':panel.close();break
 case 'volumes':case 'toc':bookDirectory(name);break
 case 'earlier':case 'later':{
  const el=$('.rail'),dist=$('.chapterTile').getBoundingClientRect().width+parseFloat(getComputedStyle(el).columnGap)
  el.scrollBy({left:dist*Math.max(1,Math.floor((el.clientWidth+24)/dist))*(name==='later'?1:-1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  break
 }
 }
}
function updateRail(){
 const el=$('.rail')
 if(!el)return
 rail=el.scrollLeft
 $('[data-action=earlier]').disabled=rail<2
 $('[data-action=later]').disabled=el.scrollWidth-el.clientWidth-rail<2
}
function progressPercent(){
 const end=$('.endNav')
 const limit=end ? end.getBoundingClientRect().bottom+scrollY+92 : document.documentElement.scrollHeight
 return Math.max(0,Math.min(100,scrollY/Math.max(1,limit-innerHeight)*100))
}
function updateProgress(){
 const el=$('#progress')
 if(!el)return
 const value=progressPercent()
 el.style.width=value+'%'
 const percent=$('.pagePercent')
 if(percent&&percent.textContent!==Math.round(value)+'%')percent.textContent=Math.round(value)+'%'
}
const positions=new Map(),stateKey=()=>Math.random().toString(36).slice(2)
history.scrollRestoration='manual'
let activeKey
function route(){
 try{renderRoute()}
 catch(error){
  const chapter=location.hash.match(/^#chapter\/(\d+)/)
  if(!chapter||!get('chapter',chapter[1]))throw error
  // 损坏的旧注释或附图不能把读者困在前一章。保留目标章节及浏览器的返回记录。
  console.error(error)
  location.replace('data/text/book-'+current.no+'.html#chapter-'+chapter[1])
 }
}
function renderRoute(){
 if([5,6,7].includes(current.no)&&forwardEpilogue())return
 const [type,id,mode]=location.hash.slice(1).split('/')
 const battle=type==='chapter'&&mode==='map'&&window.battleLinks&&!window.battleReader
 const wait=type==='society'?streetBook.prepare(id):null
 if(readerParts.open('分册',wait,route))return
 window.battleReader?.leave()
 if(panel.open)panel.close()
 if(activeKey)rememberScreen()
 if(!history.state?.serial)history.replaceState({serial:stateKey(),internal:trackHome||!!activeKey},'')
 trackHome=false
 activeKey=history.state.serial
 const restore=positions.get(activeKey)||recallScreen(activeKey)
 filter=restore?.filter||''
 let [page,detail,a,b]=location.hash.slice(1).split('/')
 let t=Object.hasOwn(groups,page)?get(page,detail):null
 if(!t&&!validPages.has(page))page='home'
 if(page==='world'){
   location.replace('world.html'+(t?'#'+t.id:''))
   return
 }
 activePage=(paths[page]||page).split('/')[0]
 refreshHeader(activePage)
 document.title=(t?.title||t?.name||(page==='home'?volumeTitle:pageNames[page]||'生活与支线'))+' · 布尔什维克 1914—1991'
 if(page==='archive'&&detail==='compare')document.title='文献对读 · '+document.title
 if(page==='chapter'){
   last=t.id
   db.save('last',last)
 }
 turnSelection=restore?.turnSelection
 main.innerHTML=originBody(page,t,detail,a,b)
 if(page==='society'&&$('.streetArticle'))document.title=$('.streetArticle h1').textContent+' · 人间苏联'
 if(page==='sound')renderTracks()
 window.readingNotes.attach(main,current.no,t?.id)
 document.body.classList.toggle('inArticle',!!t||!!$('.comparison,.coreGuide,.streetArticle'))
 renderBar(page,t)
 if(page==='home'&&last&&get('chapter',last)){
   const resume=resumeTag(last)
   if(resume){
    const link=$('.heroActions a')
    link.href='#chapter/'+last+'/resume'
    link.firstChild.textContent='继续阅读'+resume
   }
 }
 if(restore?.custom)useCustom(restore.custom)
 if(page==='home'){
   if(restore?.turnOpen)foldTurn(true)
   $('.rail').scrollLeft=restore?.rail||0;updateRail()
   $('.rail').addEventListener('scroll',updateRail,{passive:true})
 }
 if(restore?.extra)restoreChoices(restore.extra)
 if(restore?.details){
   $$('main details').forEach((d,i)=>d.open=restore.details[i]??d.open)
   if(restore.lens) $('[data-lens="'+restore.lens+'"]')?.click()
   if(restore.count) $('[data-count="'+restore.count+'"]')?.click()
 }
 main.focus({preventScroll:true})
 const marker=restore?.custom?.cases?.marker
 window.historyCases.returnTo(restore?.y||0,marker)
 if(marker){
  const key=activeKey,y=scrollY
  document.fonts.ready.then(()=>{if(key===activeKey&&Math.abs(scrollY-y)<4)window.historyCases.returnTo(y,marker)})
 }
 if(!restore&&a)streetBook.locate(page,a)
 if(!restore&&page==='chapter'&&a==='resume'){
  const spot=db.read('progress-'+t.id,null)
  if(spot?.mark)jumpPassage(spot.mark)
 }
 updateProgress()
 // A bookmark may link to a map whose data has never been cached. Always show the chapter first.
 if(battle&&page==='chapter'){
  const layers=Promise.all([readerParts.part('coast'),readerParts.part('battle')])
  readerParts.open('战役地图',layers,()=>window.battleReader.mount(t.id))
 }else window.battleReader?.mount(page==='chapter'?t.id:null)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a?.getAttribute('href')?.startsWith('#')){
   if(panel.open)panel.close()
   if(a.hash===location.hash){e.preventDefault();window.scrollTo(0,0)}
   return
 }
 if(e.target===panel){panel.close();return}
 const b=e.target.closest('button');if(!b)return
 const {action,key,lens,count,filter:value}=b.dataset
 if(b.dataset.turnIssue)selectTurnIssue(+b.dataset.turnIssue)
 if(action)show(action)
 if(key)toggleFav(b)
 if(lens||count){
   for(const btn of $$('button',b.parentElement))btn.setAttribute('aria-pressed',btn===b)
   if(lens)$('#lensText').textContent=get('chapter',location.hash.split('/')[1]).lens[+lens][1]
   if(count)$('#compare').innerHTML=compare(+count,b.textContent.slice(-4))
 }
 if(value){
    filter=value
    const [page,detail]=location.hash.slice(1).split('/')
    main.innerHTML=library(page,detail)
    $('[data-filter][aria-pressed=true]').focus({preventScroll:true})
 }
})
panel.addEventListener('input',e=>{if(!e.target.closest('.query'))return;searchTerm=e.target.value; results('search')})
document.addEventListener('keydown',e=>{
 if(($('dialog[open]')&&!panel.open)||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea'))return
 if(e.key==='/'&&!panel.open){e.preventDefault();show('search')}
 if($('dialog[open]')||e.target.matches('select'))return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
    const direction=e.key==='ArrowLeft'?0:1
    if($('.photoNav'))$$('.photoNav a')[direction].click()
    else if($('.rail'))$$('.transit button')[direction].click()
 }
})
addEventListener('hashchange',route)
addEventListener('scroll',updateProgress,{passive:true})
addEventListener('resize',()=>{updateRail();updateProgress()})
route()


function comparison(a,b) {
 const ids = [a,b]
 const idx=PAIRS.findIndex(([x,y])=>ids.includes(x)&&ids.includes(y))
 const cross=bridges.find(([x,y])=>ids.includes(x)&&ids.includes(y))
 const pair=PAIRS[idx]||cross
 const destination=cross?cross[4]:CHAPTERS[idx]?.id
 return `<section class="wrap comparison"><div class="actions"><a href="#archive">${icon('back',16)}史料档案</a></div>
   <h1>文献对读</h1><p>选择一组问题，或在下方分别选取两份文献。</p>
   <div class="pairLinks">${join(PAIRS,([x,y,title],i)=>`<a href="#archive/compare/${x}/${y}" class="${i===idx?'selected':''}">${title}</a>`)}</div>
   ${extended?`<div class="crossPairs"><small>跨卷对读　/　第一卷至${volumeName}</small><div class="pairLinks">${join(bridges,item=>`<a href="#archive/compare/${item[0]}/${item[1]}" class="${cross===item?'selected':''}">${item[2]}</a>`)}</div></div>`:''}
   ${pair?`<div class="guidance"><small>编者提示 · ${chapterLabel(destination)}</small><p>${pair[3]}</p><a href="${nodeUrl(chapterEntry(destination))}">阅读本章 ${icon('next',16)}</a></div>`:''}
   <div class="pairGrid">${join(ids,(id,i)=>'<label>文献 '+(i?'乙':'甲')+'<select data-side="'+i+'">'+join(comparePool,d=>'<option value="'+d.id+'" '+(id===d.id?'selected':ids[1-i]===d.id?'disabled':'')+'>'+(extended?'卷'+numeral[fromVolume(d.id).no]+'　':'')+d.date.slice(0,4)+' · '+d.title+'</option>')+'</select></label>')}
   ${join(ids,id=>{
      const t=lookupDoc(id)
      return `<article><small>${extended?'第'+numeral[fromVolume(id).no]+'卷　':''}${t.date}　/　${t.author}</small><h2><a href="${docLink(t.id)}">${t.title} ${icon('open',17)}</a></h2>${t.language?"<small>"+esc(t.language)+"</small>":""}<blockquote lang="${t.language?"":"ru"}">${t.ru}</blockquote><p>${t.zh}</p><details open><summary>细读与出处</summary><p>${t.note}</p>${docSources(t)}</details></article>`
   })}</div></section>`
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-side]'))return
 const top=scrollY
 const pair=$$('[data-side]').map(el=>el.value)
 const k=stateKey()
 history.pushState({serial:k,internal:true},'','#archive/compare/'+pair.join('/'))
 positions.set(k,{y:top,filter:'',rail:0})
 const side=e.target.dataset.side
 route()
 $('[data-side="'+side+'"]').focus({preventScroll:true})
})

;
// music.js
;(() => {
  'use strict'
  // 唱片随站点发布。用户自行导入的文件留在浏览器的 IndexedDB。
  const bookRoot=document.body.dataset.bookRoot||''
  const mediaPath=file=>file.startsWith('assets/')?bookRoot+file:file
  const fileOf=name=>'assets/records/'+name.slice(name.lastIndexOf('/')+1)
  const songs = [
    {id:'birch', title:'田野里有一棵白桦树', ru:'Во поле берёза стояла',
      credit:'俄罗斯民歌 · 本站器乐编配', length:63, cover:'Б', cues:[[0,'四个同音起句'],[16,'长笛接入'],[31,'舞步加快'],[45,'拉长收尾']],
      question:'白桦树怎样长进了交响乐？',
      story:'先听连续四个同音，接着旋律一步步往下走。把这四个音交给长笛，约十六秒后你就能再认出它。柴可夫斯基在《第四交响曲》终乐章里也请木管乐器奏出了这支民歌。',
      note:'旋律取自里姆斯基－科萨科夫《俄罗斯民歌一百首》第 39 首。听末两句的中间，第二次多拐了一个弯。伴奏另配。',
      links:[['民歌曲谱','https://commons.wikimedia.org/wiki/File:Rimsky-Korsakov_Vo_pole_bereza_stoyala.jpg'],['交响曲中的引句','https://www.deartchaikovsky.com/en/works/th27-symphony-no-4/']]},
    {id:'kalinka', title:'卡林卡', ru:'Калинка',
      credit:'伊万·拉里奥诺夫作曲 · Pracchia-78 制作', length:207, cover:'К', cues:[[44,'听慢段'],[193,'听快段']],
      question:'人人会唱的歌，也能查到它的作者吗？',
      story:'1860 年，伊万·拉里奥诺夫给萨拉托夫的一出业余戏剧写了这首歌。后来，亚历山德罗夫的编曲经红旗歌舞团传向世界。今天人们常把它当作一首古老的民歌。舞台上写出来的曲子，究竟要传唱多久才会变成大家的歌？',
      note:'此处为 Pracchia-78 于 2013 年上传的合成器版，含手风琴音色。制作人将录音献入公有领域。本站调整音量并转为 MP3。',
      links:[['录音与授权','https://commons.wikimedia.org/wiki/File:Kalinka.ogg'],['俄罗斯文化网 · 作者考','https://www.culture.ru/s/vopros/kalinka-malinka/']]},
    {id:'razin', title:'斯坚卡·拉辛', ru:'Стенька Разин',
      credit:'俄罗斯民歌曲调 · Roderich Kahn 器乐短曲', length:27, cover:'Р', cues:[[0,'听开头'],[12,'再听一遍主题']],
      question:'一首歌能给三百年前的人作证吗？',
      story:'十七世纪的哥萨克起义领袖拉辛，隔了两个世纪才走进诗人萨多夫尼科夫笔下那艘顺流而下的船。船上那位波斯公主的遭遇属于传说。听完这一小段，可以再看一只描绘故事的彩绘漆盒。画面里谁能决定船开向哪里？',
      note:'Roderich Kahn，2018 年。取自维基共享资源提供的 MP3，已调整音量并重新编码。本站音频沿用 CC BY-SA 4.0。',
      links:[['原录音','https://commons.wikimedia.org/wiki/File:Stenka_Rasin_01.ogg'],['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],['看彩绘漆盒','https://ar.culture.ru/ru/subject/iz-za-ostrova-na-strezhen']]},
    {id:'boat', title:'伏尔加纤夫歌', ru:'Эй, ухнем!',
      credit:'俄罗斯劳动号子 · 本站器乐编配', length:91, cover:'Э', cues:[[0,'低声呼唤'],[31,'钢琴重述'],[59,'高声应答']],
      question:'一群人怎么知道何时一起用力？',
      story:'在伏尔加河上，一队船工得让彼此听见同一个发力的时刻。试着跟着开头的四个音，找一找你会在哪一拍迈步。等到高音加入，节奏稍稍加快，原来的步子还跟得上吗？',
      note:'这支常见的唱法只用五个不同的音。每次呼号的最后一个音都留足了四拍，像在等下一次合力。这里的快慢是编配时的选择，无法据此推断船工实际的步速。',
      links:[['常见唱法','https://tuttifluty.com/recorder/packs/songs-russian/volga-boatmen/'],['船工与劳动号子','https://mus.academy/archive/number/178/page/33']]},
    {id:'pedlars',title:'货郎',ru:'Коробейники',
      credit:'俄罗斯民歌曲调 · 本站器乐编配',length:80,cover:'К',cues:[[0,'钢琴领奏'],[23,'单簧管加入'],[42,'弦乐拉长旋律'],[61,'回到快板']],
      question:'货郎的箱子里装着什么？',
      story:'一箱印花棉布和锦缎，一枚戒指。涅克拉索夫在 1861 年发表的长诗《货郎》开头，写年轻人到黑麦地里摊开货物，和姑娘卡佳讨价还价。姑娘最后只留下戒指。诗人写的是小贩走村串户的生活，传唱最广的几节，却让人听见了一场求爱。',
      note:'前两遍短句紧凑，临近中段，旋律的节奏忽然放宽，一小节才换一个音。留意钢琴怎样从这些长音里重新带出起初的快板。音乐取自流传的民间舞曲版本，故事据长诗第一章。',
      links:[['俄文原诗','https://ru.wikisource.org/wiki/Коробейники_(Некрасов)'],['民歌曲调与异本','https://thesession.org/tunes/13747']]},
    {id:'eyes',title:'黑眼睛',ru:'Очи чёрные',
      credit:'十九世纪浪漫曲 · 本站器乐编配',length:102,cover:'О',cues:[[0,'半音上行'],[35,'长笛接奏'],[65,'回到钢琴']],
      question:'《黑眼睛》的诗和曲写在同一年吗？',
      story:'格列边卡写下这首俄文情诗是在 1843 年。他用乌克兰语写寓言，也用俄语写诗。数十年后，莫斯科出版的歌集把《黑眼睛》列作吉卜赛浪漫曲，注明采用了赫尔曼的圆舞曲旋律。听开头两个相隔半音的音，低弦先奏一遍，接着把这句交给了笛声。',
      note:'先试着打四拍。第一句唱到下一小节才停，第二句又赶在重拍前起头。这里采用常见教学谱，另配和声。不同歌集对于旋律作者和编曲者的署名有出入。',
      links:[['十九世纪歌集线索','https://musicbrainz.org/work/f12819fc-7f01-3a00-bfa3-ce3ca9774da8'],['旋律谱例','https://tuttifluty.com/recorder/packs/songs-russian/ochi-chyornye/']]},
    {id:'warsaw',title:'华沙歌',ru:'Варшавянка',
      credit:'波兰工人歌曲 · 本站据俄文版曲调编配',length:113,cover:'В',cues:[[0,'钢琴起句'],[38,'圆号与副歌'],[56,'第二段主歌'],[92,'再次进入副歌']],
      question:'华沙的工人歌曲怎么传到了巴塞罗那？',
      story:'波兰社会主义者斯维恩齐茨基写下的歌，后来有了几种不同的政治生命。1900 年刊行的俄文版把进军的号召唱给“劳动人民”。1933 年，巴塞罗那的《土地与自由》刊出同一曲调的新谱，西班牙无政府主义者唱起了《到街垒去》。一首歌能越过国界，唱它的人却未必同意工人应当怎样组织起来。',
      note:'旋律据 1965 年苏联六年级《歌唱》第 68、69 页。主歌里常有一长一短的两个音接得很紧。副歌末尾，有一处换成了均等的两步，像队伍走齐了。可对着两页谱寻找同一行旋律的变化。',
      links:[['波兰歌曲数字馆','https://bibliotekapiosenki.pl/utwory/Warszawianka_(Smialo_podniesmy_sztandar_nasz_w_gore)'],['俄文初期版本','https://ru.wikisource.org/wiki/Варшавянка_(Кржижановский)/1900_(ДО)'],['西班牙工会的版本考','https://cantabria.cnt.es/155/'],['俄文乐谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=69']]},
    {id:'tsar',title:'天佑沙皇',ru:'Боже, Царя храни!',
      credit:'阿列克谢·利沃夫作曲 · 本站器乐编配',length:99,cover:'Б',cues:[[0,'钢琴领奏'],[49,'圆号加入']],
      question:'1899 年，里加学生的歌本从哪一页唱起？',
      story:'翻开里加出版的学校歌集《巴扬》第三册，九十首三声部歌曲里排在第一的，就是这首颂歌。谱面要求“庄严地”唱。朱可夫斯基的词把对沙皇的忠诚写成祈祷，利沃夫 1833 年所作的旋律则取代了俄国宫廷早先借用的英国曲调。歌本留下了学校希望学生学会的东西，至于学生心里怎样想，还得另外寻找证词。',
      note:'取 1899 年第二版歌集第 1 页的高声部。第二段有几处高声部停住，内声部还在往下走。这里请钢琴守住上面那条旋律，另配低音与和声。',
      links:[['里加校本原谱','https://www.digar.ee/arhiiv/en/download/211735#page=4'],['曲调沿革','https://www.hymnary.org/tune/russian_hymn_lvov']]},
    {id:'internationale',title:'国际歌',ru:'Интернационал',
      credit:'托斯卡尼尼指挥 · 1944 年影片俄语合唱',length:74,cover:'И',cues:[[0,'合唱第一段'],[36,'听副歌']],
      question:'美国的战时电影里为什么会响起俄语《国际歌》？',
      story:'意大利指挥家托斯卡尼尼为美国战时情报局的影片《万国颂》指挥威尔第的同名作品。他在原作之外加进《国际歌》和美国国歌，让战时盟国的名字通过曲调被听见。影片在 1944 年问世，恰逢苏联改用亚历山德罗夫作曲的新国歌。银幕上代表苏联的歌，与苏联此后在国家典礼上奏响的歌，就在这一年分开了。',
      note:'演出者为 NBC 交响乐团与威斯敏斯特合唱团。美国政府影片原声选段，取自维基共享资源的 MP3 转码，本站调整响度并重编码。下方另附红旗歌舞团同年录制苏联新国歌的馆藏记录。',
      links:[['影片原声与公版说明','https://commons.wikimedia.org/wiki/File:Toscanini_-_The_Internationale_(Russian_version,_1944).flac'],['影片背景','https://www.bpb.de/mediathek/reihen/504870/toscanini-hymn-of-the-nations-1944/'],['1944 年红旗歌舞团唱片档案','https://www.prlib.ru/item/1947122']]},
    {id:'dubinushka',title:'杜宾努什卡',ru:'Дубинушка',
      credit:'俄罗斯劳动号子 · 本站器乐编配',length:91,cover:'Д',cues:[[0,'低声部领唱'],[31,'副歌应答'],[46,'钢琴接唱'],[73,'高弦应答']],
      question:'劳动号子怎样走上了音乐厅的舞台？',
      story:'合力抬重物，需要有人先起头，等众人一齐应声才好使劲。十九世纪，博格丹诺夫和奥利欣先后为这支曲调写词，把领唱者的见闻换成了对劳作与不公的控诉。男低音歌手夏里亚宾把它唱给音乐厅里的听众时，副歌仍留下了让全场接唱的位置。',
      note:'课本在第一行上方标着“领唱”，到副歌处才换成“合唱”。先听主歌里两个短音怎样把第一句引出来，再听半分钟后副歌开头那个拉长的音。与第 4 首《伏尔加纤夫歌》对照，两曲都有劳动时的呼号，旋律却不同。',
      links:[['俄文曲谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=30'],['歌词和演唱史','https://www.culture.ru/materials/50679/kalinka-malinka-i-drugie-ne-narodnye'],['1917 年在美录音目录','https://www.loc.gov/item/jukebox-22563/']]},
    {id:'oak',title:'平坦的山谷间',ru:'Среди долины ровные',
      credit:'梅尔兹利亚科夫词 · 本站器乐编配',length:100,cover:'С',cues:[[0,'弱拍起句'],[34,'单簧管加入'],[65,'钢琴分解和弦']],
      question:'山谷中一棵高大的橡树，怎么会让人想起新兵？',
      story:'俄国诗人梅尔兹利亚科夫先请人远望山坡上枝叶舒展的橡树。到了第二段，旷野里人人都看得见的孤树，成了一个刚入伍、独自站岗的年轻人。太阳出来，树荫给谁乘凉？天气一变，又有谁能替它挡风？这几句在歌本中被反复唱了两遍。',
      note:'每小节六个八分音符，分成两组，像脚步一来一回。结尾那一拍尤其轻，它已经把下一段的第一个音带出来了。课本把这支曲子列为俄罗斯民歌，也保留了词作者的名字。',
      links:[['俄文歌谱和三段歌词','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=42'],['词作者生平与肖像','https://ar.culture.ru/ba/subject/portret-a-f-merzlyakova']]},
    {id:'khatynka',title:'这是谁家的小屋',ru:'Ой, чия це хатинка',lang:'uk',
      credit:'乌克兰民歌 · 本站器乐编配',length:71,cover:'О',cues:[[0,'钢琴短句'],[19,'长笛重述'],[35,'单簧管接唱'],[52,'最后一段问答']],
      question:'这本俄文课本里，为什么有一段乌克兰语对唱？',
      story:'一边问，谁家的小屋还没打扫，谁家的姑娘还没编好辫子？另一边答，小屋总会扫，辫子也总会编。两句共用同一段曲调，换一个词尾，问话就成了回答。1965 年莫斯科出版的《歌唱》教材把这首乌克兰民歌连同原文印进了六年级课本，学生可以从反复的曲调中听出两种说法的差别。',
      note:'钢琴敲出一串短音，下一遍长笛也加入了。留意后半段问话怎样逐渐落到比开头低了八度的音上。这里沿着原谱的高声部走，唱到最后一个字就停住。',
      links:[['课本中的乌克兰语原谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=98'],['涅克拉索夫图书馆藏谱','https://music.nekrasovka.ru/notes/1/1470.pdf#page=11']]},
    {id:'borodino',title:'博罗季诺',ru:'Бородино',
      credit:'莱蒙托夫诗作 · 本站器乐编配',length:99,cover:'Б',cues:[[0,'圆号发问'],[20,'钢琴应答'],[48,'单簧管发问'],[67,'末段应答']],
      question:'歌里讲起 1812 年的老兵，记得哪些事？',
      story:'博罗季诺一战，俄军同拿破仑的军队血战，随后却让出了莫斯科。这正是莱蒙托夫 1837 年诗中年轻人的疑惑。老兵说起的是连续两天的交火、等着发射霰弹的炮手，还有那位战死的上校。诗人出生在战后。这个老兵的口吻，属于下一代人对战争的想象。',
      note:'1965 年的学生歌本删去了诗中一些段落，却保留了上校既忠于沙皇、又待兵如子的诗句。唱到“全俄都不会忘记”时，课本让学生把这一句连同下一句再唱一次。听那几个长音怎样连过小节线，可与教材第 48、49 页对读。',
      links:[['莱蒙托夫原诗','https://www.culture.ru/poems/36608/borodino'],['诗作背景','https://www.culture.ru/materials/206290/mikhail-lermontov-borodino'],['音乐教材节选','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=49']]},
    {id:'internationale-strings',title:'国际歌 · 弦乐版',ru:'Интернационал',
      credit:'皮埃尔·狄盖特作曲 · 本站器乐编配',length:172,cover:'И',cues:[[0,'大提琴伴随起句'],[44,'小提琴加入副歌'],[85,'第二段主歌'],[126,'末段副歌']],
      question:'没有歌词时，怎样听出合唱进来的地方？',
      story:'十九世纪末，狄盖特为欧仁·鲍狄埃的法文诗谱曲。翻看后来的俄文课本，主歌的长音收住，停顿一下，副歌用两个短音起头，接着才落在下一小节的重拍上。把这两个音和第 9 首战时电影里的合唱对着听，便能听清歌声怎样越过小节线。',
      note:'钢琴奏出俄文课本的主旋律，大提琴从低处跟进。第二遍主歌开始前，前一段的最后一个长音恰好给弱拍上的起句留出了位置。谱据苏联六年级《歌唱》第 20、21 页，伴奏另配。',
      links:[['俄文歌谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=21'],['词曲作者和 1944 年版本','https://commons.wikimedia.org/wiki/File:Toscanini_-_The_Internationale_(Russian_version,_1944).flac']]}
  ]

  songs.push(...window.SONGBOOK)
  // The catalogue describes the default playback. A studio score has its own
  // cue points and running time, independent of the recorded performance.
  // Published recordings. Keep instruments on their original timelines, independent of the performance.
  const additions = [{"id":"kobzon","base":"victory","title":"胜利日","artist":"约瑟夫·科布宗","label":"科布宗合唱","era":"卫国战争","alias":"胜利日 合唱 胜利之日 科布宗 科布松 День Победы хор Kobzon","story":"在一首战后写成的纪念歌曲里，节庆的行进节奏和对未归者的思念同时出现。合唱每次回到副歌时，听听那句独唱还留下多少空间。","tc":[0,17,91,149,194],"album":"Поклонимся великим тем годам","ru":"День победы хор","artistRaw":"Иосиф Кобзон","track":"18","length":231,"file":"assets/pressings/kobzon.mp3"},{"id":"army-song","base":"legend","title":"无敌与传奇","artist":"亚历山德罗夫红旗歌舞团","label":"红旗合唱","era":"卫国战争","alias":"苏军之歌 苏联军队之歌 苏维埃军队之歌 苏联红军之歌 苏军军歌 无敌和传奇 无敌而传奇 Александров Ансамбль Песня о Советской Армии","story":"唱片题名《苏联军队之歌》，也常按副歌称作《无敌与传奇》。专辑名《神圣的战争》指整张唱片，另一首同名歌曲可在卫国战争歌单找到。","tc":[0,10,41,73,115],"album":"Священная война","ru":"Песня о Советской Армии","artistRaw":"俄罗斯军队模范亚历山德罗夫红旗歌舞团","track":"16","length":143,"file":"assets/pressings/army-song.mp3"},{"id":"stalin-choir","base":"stalin-march","title":"伟大的斯大林带领我们走向共产主义","artist":"彼得·基里切克","label":"基里切克","era":"建设","alias":"斯大林带领我们走向共产主义 Stalin 基里切克 Киричек","story":"合奏和钢琴保留了原先的短谱例。三分多钟的声乐录音里，同一段旋律在不同时刻归来。把第一遍与最后一遍对照，能听出一首集体颂歌怎样组织听众的期待。","tc":[0,7,66,126,167],"album":"Дорогой одной (1936 - 1957)","ru":"В коммунизм великий Сталин нас ведёт","artistRaw":"Пётр Киричек","track":"4","length":182,"file":"assets/pressings/stalin-choir.mp3"},{"id":"youth-choir","base":"youth","title":"世界民主青年进行曲","artist":"格奥尔基·潘科夫","label":"潘科夫演唱","era":"国际","alias":"世界民主青年之歌 世界民主青年颂歌 青年进行曲 Панков","story":"唱片把题名简写成《民主青年颂歌》。原来的器乐谱例只留了短短一段，在完整演唱里，听听这段旋律怎样从领唱传到合唱。","tc":[0,4,66,132,194],"album":"Верные друзья (1948 -1961)","ru":"Гимн демократической молодежи","artistRaw":"Георгий Панков","track":"3","length":218,"file":"assets/pressings/youth-choir.mp3"},{"id":"pioneer-march","base":"pioneer-squads","title":"少先大队进行曲","artist":"莫斯科市少年宫歌舞团、波波夫指挥的童声合唱团","label":"少先队合唱","era":"青春","alias":"少先队大队进行曲 少先队进行曲 先锋队进行曲 Виктор Попов","story":"这首歌排在《少先队歌曲》唱片开头。第十五轨《燃烧吧，营火》另有自己的旋律和歌词，两支进行曲可以接着听。","tc":[0,8,38,68,104],"album":"Пионерские песни","ru":"Марш пионерских дружин","artistRaw":"Ансамбль Московского городского Дворца пионеров/Детский хор п/у Виктора Попова","track":"1","length":142,"file":"assets/pressings/pioneer-march.mp3"},{"id":"fire","base":"","title":"燃烧吧，营火","artist":"莫斯科市少年宫歌舞团、波波夫指挥的童声合唱团","label":"少年宫合唱","era":"青春","alias":"燃烧吧营火 燃起篝火 燃起营火 少先队队歌 苏联少先队队歌 先锋队 营火 Взвейтесь кострами синие ночи Попов","story":"同一张《少先队歌曲》里，第一轨和第十五轨都常被译作少先队进行曲。用《Взвейтесь кострами》这几个字就能认出这首较短的营火歌。","tc":[0,4,24,43,63],"album":"Пионерские песни","ru":"Взвейтесь кострами","artistRaw":"Ансамбль Московского городского Дворца пионеров/Детский хор п/у Виктора Попова","track":"15","length":89,"file":"assets/pressings/fire.mp3"},{"id":"good","base":"eh","title":"哎，多么好","artist":"莫斯科市少年宫歌舞团、波波夫指挥的童声合唱团","label":"少年宫合唱","era":"青春","alias":"嗨多么好 啊多么好 Эх хорошо Попов","story":"这份童声合唱在《少先队歌曲》中排第二十四。另一版截取自电影《贝多芬协奏曲》的片尾，保留了银幕上的声音。两份录音的起止位置不同。","tc":[0,48,96,144],"album":"Пионерские песни","ru":"Эх, хорошо!","artistRaw":"Ансамбль Московского городского Дворца пионеров/Детский хор п/у Виктора Попова","track":"24","length":191,"file":"assets/pressings/good.mp3"},{"id":"mama","base":"","title":"共青团员之歌","artist":"伊万·什梅廖夫","label":"什梅廖夫演唱","era":"青春","alias":"共青团行军歌 共青团员之歌 再见吧妈妈 再见妈妈不要悲伤 До свидания мама не горюй До свиданья мама не горюй Комсомольская походная Ivan Shmeljov Иван Шмелев","story":"唱片用拉丁字母写下开头向母亲道别的那一句。行军歌里的出发，在家人的耳朵里也意味着一次可能漫长的离别。","tc":[0,8,39,79,141],"album":"Russian Legends - Ivan Shmeljov","ru":"Do svidan’ja mama, ne gorjuj","artistRaw":"Иван Шмелев","track":"7","length":158,"file":"assets/pressings/mama.mp3"},{"id":"roads","base":"","title":"哎，道路","artist":"奥列格·波古金","label":"波古金演唱","era":"卫国战争","alias":"唉道路 道路 啊道路 哎大路 道路之歌 Эх дороги Олег Погудин Pogudin","story":"这支歌把战场留在身后的道路带回听众眼前。把它放在《胜利日》前面，先听一位歌者延长停顿、反复回望，再听集体纪念里的进行节拍。","tc":[0,7,71,135,233],"album":"От моей негасимой любви: Песни Великой Войны","ru":"Эх, дороги","artistRaw":"Oleg Pogudin","track":"22","length":301,"file":"assets/pressings/roads.mp3"},{"id":"road","base":"","title":"踏上征途","artist":"阿纳托利·普里霍季科、仪仗队军乐团","label":"军乐原声","era":"战后","alias":"出发 踏上征途进行曲 士兵们出发 В путь Солдаты в путь Анатолий Приходченко","story":"这份录音收入军乐专辑《Парад》，曲名下署有仪仗队军乐团。铜管接过歌唱的旋律，留意短短两分钟里低音与打击乐怎样维持队列的脚步。","tc":[0,34,68,102],"album":"Парад. Марши в исполнении духовых оркестров","ru":"В путь","artistRaw":"Анатолий Приходченко/Военный Образцовый оркестр Почётного караула","track":"17","length":136,"file":"assets/pressings/road.mp3"}]
  for(const r of additions)r.file=fileOf(r.file)
  const pressOnly=r=>!r.base||r.id==='good'
  const takeBySong=new Map()
  const sheet={
    'youth-choir':['唱片目录','https://music.mts.ru/artist/2431772/albums/15566265/82967510'],
    'mama':['俄文歌名与作者','https://a-pesni.org/ww2/oficial/komsp.htm'],
    'fire':['少先队歌曲唱片目录','https://melody.su/catalog/estrade/523/']
  }
  function recordingOf(r){
    const source=['fire','good','pioneer-march'].includes(r.id)?sheet.fire:sheet[r.id]
    return {file:r.file,credit:r.artist+' · '+r.artistRaw,question:'听《'+r.title+'》',length:r.length,
      alias:[r.alias,r.artist,r.artistRaw,r.album,r.ru].join(' '),vocal:r.id==='road'?undefined:r.label,takeLabel:r.label,
      note:'收录于《'+r.album+'》第 '+r.track+' 轨。保留原速和完整时长。',story:r.story,
      cues:r.tc.map((t,i)=>[t,i===0?'开头':i===r.tc.length-1?'尾段':'选段 '+(i+1)]),links:source?[source]:[]}
  }
  for(const r of additions)if(!pressOnly(r))takeBySong.set(r.base,recordingOf(r))
  const studio=new Map()
  const filmIds=['internationale','valleys','tomorrow','eh']
  for(const [i,s] of songs.entries()){
    const take=s.id==='comrades'?{file:fileOf('comrades.mp3'),"length":111,"artist":"State Russian Academic Orchestra / State Russian Academic Choir","vocal":"学院合唱","takeLabel":"学院合唱","year":"俄语原声","credit":"国家学院合唱团与乐团 · State Russian Academic Orchestra / State Russian Academic Choir","alias":"Boldly Comarades March Abreast Boldly Comrades March Abreast State Russian Academic Orchestra State Russian Academic Choir 州立合唱团 俄罗斯国家学院合唱团 学院合唱 国家合唱团 苏联广播电视实验合唱团 广播合唱 难忘的歌声 An Anthology of Soviet Songs","question":"第二段的女声怎样接过进行曲？","story":"第一段里，乐队的重拍紧跟着合唱，乐句收束时几乎同时停下。约在第二十八秒，高声部先开口，低声部稍后才加入。第三段反过来，由低声部领起。到最后一段，两边的声音重新聚在一起。","note":"《An Anthology of Soviet Songs》第 2 轨，随盘英文标题为《Boldly Comarades March Abreast》。保留原录音全长与速度，仅校准响度。另一份广播合唱录音约长十四秒，可从头对照。","links":[],"cues":[[0,"开篇合唱"],[28,"高声部领起"],[55,"低声部领起"],[82,"末段合唱"]]}:takeBySong.get(s.id)||window.VOCAL_EDITIONS[s.id]
    if(take){
      studio.set(s.id,s)
      songs[i]={...s,...take,alias:[s.alias,s.ru,take.alias].join(' '),links:[...take.links,...s.links]}
    }else if(filmIds.includes(s.id))s.vocal='电影原声'
  }
  const hasPiano=s=>!s.press&&(!s.vocal||studio.has(s.id))&&!['kalinka','razin'].includes(s.id)
  // The instrumental arrangements share a timeline. The accordion has its own
  // listening notes and cue captions, even for songs whose default is a vocal.
  const instruments={piano:'钢琴',accordion:'手风琴'}
  const accordion=new Map()
  function addAccordion(id,captions,note,story){
    const score=studio.get(id)||songs.find(s=>s.id===id)
    accordion.set(id,{...score,accordion:true,
      credit:'手风琴独奏（采样编配） · '+score.credit.split(' · ')[0],
      cues:score.cues.map(([sec],i)=>[sec,captions[i]]),note,story:story||score.story})
  }
  addAccordion('pedlars',['短句起舞','重音加快','风箱托住长音','快板回归'],
    '开头的短句一句紧接一句。到中段，右手把一个音拖满一小节，左手还在交替按下低音和和弦。听听哪一拍又把舞步带回了快板。')
  addAccordion('birch',['四个同音起句','低音与和弦交替','舞步加快','双音收尾'],
    '旋律取自里姆斯基－科萨科夫《俄罗斯民歌一百首》第 39 首。留意左手怎样交替奏出低音和和弦。末段，右手用双音收尾。',
    '先听连续四个同音，接着旋律一步步往下走。约十六秒后，这四个音又出现了。柴可夫斯基在《第四交响曲》终乐章里也请木管乐器奏出了这支民歌。')
  addAccordion('eyes',['低音区的半音','旋律升高八度','低八度的簧音加入'],
    '开头两个音只差半音。第二遍旋律升高八度，第三遍又叠上低八度的簧音，同一支曲调听起来厚了多少？试着打四拍，听下一句怎样赶在重拍前起头。',
    '格列边卡写下这首俄文情诗是在 1843 年。他用乌克兰语写寓言，也用俄语写诗。数十年后，莫斯科出版的歌集把《黑眼睛》列作吉卜赛浪漫曲，注明采用了赫尔曼的圆舞曲旋律。')
  addAccordion('yablochko',['两短一长','左手开始追赶','短促的和弦','最快的一遍'],
    '开头两个短音接一个长音，每一遍都稍快一点。试着跟左手的低音打拍子，听两拍之间的和弦怎样越收越短。')
  addAccordion('river',['三拍子的弱起','一低两轻的舞步','双音唱回主题'],
    '先等两个弱起的同音过去，再跟左手数三拍。右手把句末的长音拖过小节线，低音和两下轻和弦仍在往前走。')
  addAccordion('red-army',['低音踏步','三个短音带入副歌','主歌转轻','八度齐奏'],
    '先跟着低音数行进的步子。三个短音一起，副歌就到了。再听末段，同一条旋律从高低两个八度同时响起。')
  addAccordion('bella',['三个音弱起','两个相近的句尾','第二遍加快','放慢回到低音'],
    '开头的三个短音反复出现，第三次却转向了另一句。后半段有两个只差半音的句尾，听听手风琴怎样把第二句收得更低。')
  addAccordion('nightingales',['两次呼唤','高处应答','旋律转低'],
    '这段谱例只取歌曲开头。两个短音接一个长音，像在轻声呼唤。第二次呼唤落得更低。再听高处的应答怎样渐渐回落。')
  addAccordion('guard',['弱起','切入第二段','放慢重奏'],
    '第一句从半小节起步。左手等到下一小节才进入。四十秒后，放慢的旋律又给低音让出了同样的空隙。')
  addAccordion('warsaw',['第一段','副歌','主歌重回','末次副歌'],
    '从主歌到副歌，左手仍交替按下低音与和弦，右手下方却添了一排低八度的簧片。末次副歌这排簧片开得更足。')
  addAccordion('shchors',['第一次起句','连续的三个同音','加速重述'],
    '这段主歌谱例只有半分钟。第一句和第三句的起头相同，第二遍拉得更紧，低八度簧片也一起发声。')
  addAccordion('victory',['附点起句','长音下的脚步','三次呼唤'],
    '节选副歌。右手要把长音一直送过去，左手却得收得干净，才会听见另一行脚步。数到末段，三声呼唤逐次升高。')
  addAccordion('tachanka',['快速起步','短音转长音','第二遍提速'],
    '保留主歌谱例的两遍速度。低音和短和弦轮流落下。第二遍右手的低音簧打开，听听短音交界处那一下停顿。')
  addAccordion('boat',['压低声音','上方应答','低音簧回归'],
    '试着只跟每句开头的低音一起呼吸。到中间一段，右手的低音簧几乎全收了起来，最后一遍才又加重。',
    '伏尔加河上的纤夫靠号子把分散的力量用在一起。没有人声的独奏，怎样让人听出领唱和接唱的距离？从三遍旋律里，找找节奏相同而音色改变的地方。')
  addAccordion('comrades',['半音起句','加快脚步','清亮的第三遍','低八度并入'],
    '低音与和弦各占一步。第一遍只听上面的旋律，再从末次重述听低八度怎样和它并行。')
  addAccordion('smiths',['第一遍','低音簧加入','变轻','末段'],
    '每一遍九小节。第二遍音色逐渐加厚，第三遍又突然变薄。留意同一处强拍在这两遍里的分量。')
  addAccordion('tsar',['宽缓的第一遍','低音簧打开'],
    '这首颂歌取自一八九九年的学校歌本。右手托住高声部，中途不换音的地方，左手交替按住低音与和弦。')
  addAccordion('front',['弱起','主歌收束','副歌'],
    '谱例开头留半小节给右手独奏。副歌改用两层簧音，原来的步速却没变。')
  addAccordion('moscow',['主歌','副歌','下行句'],
    '先听短小节怎样接上长小节，再听副歌里低八度的音色。末段旋律往下走，左手的步子还在原地。')
  addAccordion('legend',['两小节引子','主歌','第一遍副歌','第二遍副歌','末次副歌'],
    '引子下方的低音簧到了主歌忽然收住。三次副歌用同一套簧片，越往后低八度的声音越清楚。')
  addAccordion('minka',['第一遍','高处的回答','脚步加快','低音簧并入'],
    '每遍十六小节。第八小节的长音只占一半，留给另一句接话。最后一遍放慢，低音簧与上方的旋律一同走完整个句子。')
  const accordionIds=[...accordion.keys()]
  // Each song remembers its own edition independently of the dedicated queues.
  // A catalogue entry and a playable pressing are distinct. Keep alternate
  // languages visible even when the only available audio is the shared tune.
  const discIndex=[
    ["comrades","同志们勇敢地前进","Смело, товарищи, в ногу!","国家学院合唱团与乐团、苏联广播电视实验合唱团","comrades","学院合唱版收在《An Anthology of Soviet Songs》第 2 轨，广播合唱版收在《难忘的歌声》第 7 轨。两份录音都保留了演唱全长，另有手风琴、钢琴与合奏三种配器。","","同志们勇敢的前进 同志们勇敢前进 同志们勇敢地前进 同志们勇敢向前进 同志们勇敢地迈开步伐 同志们勇敢地迈步 Смело товарищи в ногу Смело товарищи в ногу! Smelo tovarishchi v nogu Brüder zur Sonne zur Freiheit 拉金 Boldly Comarades March Abreast Boldly Comrades March Abreast State Russian Academic Orchestra State Russian Academic Choir 州立合唱团 俄罗斯国家学院合唱团 学院合唱 国家合唱团 苏联广播电视实验合唱团 广播合唱 难忘的歌声 An Anthology of Soviet Songs"],
    ["cossack","哥萨克之歌","Казачья I","彼得·基里切克 · Пётр Киричек","","《Дорогой одной (1936–1957)》第 15 轨，署名彼得·基里切克。男声先唱起一段，接着响起密集的口哨声。听到最后一节，留意口哨和人声比前几节多交替了几次。","https://zvuk.com/release/13102935","哥萨克之歌 哥萨克歌曲 彼得 基里切克 彼得·基里切克 Шли по степи Казачья песня Казачья I Казачья 1 Пётр Киричек Петр Киричек Cossack Song Kirichek The Cossack Song Казачья песня Петр Киричек 哥萨克之歌"],
    ['minka','哥萨克与姑娘','Der Kosak und sein Mädchen','1896 年歌本 · 独立民歌','minka','旧谱第 525 首，德语传本。可选手风琴、钢琴或合奏。基里切克演唱的《哥萨克之歌》另列。','https://commons.wikimedia.org/wiki/File:Sch%C3%B6ne_Minka,_ich_muss_scheiden_(ADK_1896).jpg','Schöne Minka Їхав козак за Дунай'],

    ['ddr','从废墟中崛起','Auferstanden aus Ruinen','Zentrales Orchester der NVA · Live','gdr','东德国家人民军中央乐团的现场演奏只有一遍。对照混声版，听没有歌词的铜管怎样接过合唱的长句。','https://www.hdg.de/lemo/bestand/objekt/dokument-notizen-pieck-nationalhymne.html','德意志民主共和国国歌 Nationalhymne der DDR'],
    ['reizen','肖尔斯之歌','Песня о Щорсе','Марк Рейзен','shchors','赖岑的男低音演唱和站内半分钟器乐谱例时长不同。先听领唱如何讲述骑手的到来，再对照器乐第一段。','https://rusneb.ru/catalog/000199_000009_008226772/','马克·赖岑 雷伊津 Reizen'],
    ['just','我们的力量在于正义','Наша сила в деле правом','皮亚特尼茨基俄罗斯民歌合唱团','','一九五二年的《苏联音乐》评论这支合唱团时提到此曲。专辑《祖国的歌》第二辑也收有同名曲。','https://mus.academy/archive/number/164/page/50','我们在正义事业中 Пятницкого'],
    ['lenin','神圣的列宁旗帜','Святое Ленинское Знамя','亚历山德罗夫红旗歌舞团','','俄总统图书馆著录了亚历山德罗夫作曲、科雷切夫作词的红旗歌舞团录音。目录可以核对作者，尚不能据此辨定另一次演出的年代。','https://www.prlib.ru/item/443354','神圣的列宁旗帜'],
    ['baron','白军与黑男爵','Armée blanche, Baron Noir','Khor Stalikh Bolshevikov','red-army','有些唱片采用俄语开头的法译作曲名，还有些采用副歌的法译。封面语言未必就是演唱语言。','https://fr.wikipedia.org/wiki/L%27Arm%C3%A9e_rouge_est_la_plus_forte','白军队 黑男爵 Белая армия Чёрный барон'],
    ['fire','燃烧吧，营火','Взвейтесь кострами','莫斯科市少年宫歌舞团','','一九二二年扎罗夫和凯丹－杰什金创作的少先队歌曲。站内另有一首《少先大队进行曲》，两曲的作者和曲调都不同。','https://vlpravda.ru/statya/sozdanie-gimna-pionerii-sssr-svidetelstva-avtorov/','蓝色的夜晚 Взвейтесь кострами синие ночи'],
    ['future','最美好的前途','Прекрасное далёко','Группа Малыши','beautiful-future','这条记录对应儿童组合。站内另有一九九八年制作的 MIDI 器乐版本，原曲出自《来自未来的客人》。','','美好的远方'],
    ['kobzon','胜利日','День победы хор','Иосиф Кобзон','victory','一九七五年纪念胜利三十周年的作品。科布宗的演唱与本页保留的副歌谱例分别列出。','','约瑟夫 科布宗'],
    ['young','青年近卫军','Молодая гвардия','全苏广播大合唱团','guard','俄语歌曲从德语工人青年歌曲译来，下方还有以德文起句命名的录音条目。','','Большой хор Всесоюзного радио'],
    ['partisan','俄国游击队之歌',"Russian Partisan’s Song",'The Russian Archives','valleys','随附歌词对应《远东游击队之歌》。可播放 1938 年电影原声节选，英文专辑所列的红旗歌舞团录音未收录。','https://www.youtube.com/watch?v=mS3T8KyY2b0','俄罗斯游击队 Russian Partisan’s Song', '同曲'],
    ['restless','动荡的青春之歌','Песня о тревожной молодости',"Chœurs de l’armée soviétique",'','帕赫穆托娃的作品目录把它列在一九五八年影片《在那一边》的配乐中。后来合唱团的舞台版另有录制。','https://pakhmutova.ru/songs/potus.shtml','不安的青春之歌'],
    ['rouge','红军最强大',"L’armée rouge est la plus forte","Les Chœurs de l’Armée Rouge",'red-army','法语标题直译了歌的副歌。《白军与黑男爵》沿用开头的称呼。两份唱片保留各自的录音位置。','https://fr.wikipedia.org/wiki/L%27Arm%C3%A9e_rouge_est_la_plus_forte','世上只有红军最强大'],
    ['mama','共青团员之歌','До свиданья, мама, не горюй','Иван Шмелёв','','伊万·什梅廖夫的唱片把第一句音译成拉丁字母。也可以用俄文曲名《共青团行军歌》查找。','https://pitzmann.ru/galich2/do-swidania.htm','Комсомольская походная Do svidan’ ja mama ne gorjuj 再见吧妈妈别难过'],
    ['morgen','迎着曙光','Dem Morgenrot entgegen','Chor der Arbeiterfestspiele','guard','一九〇七年艾尔德曼以蒂罗尔歌曲的旋律为工人青年填词。这支歌后来有了俄语《青年近卫军》。','https://www.musicanet.org/robokopp/Lieder/demorgen.html','Die junge Garde','同调'],
    ['warsch','华沙歌','Warschawjanka (Feindliche Stürme)','Chor der Arbeiterfestspiele','warsaw','德文唱片题名附有德语起句。站内保留英语与波兰语合唱及器乐版，西班牙语的《到街垒去》也用了这个曲调。','','华沙曲 Warszawianka','同调'],
    ['wien','维也纳工人之歌','Die Arbeiter von Wien','Commandantes','red-army','维也纳地方史资料把布吕格尔的德文词追溯到一九二六年。旋律沿用一九二〇年的红军进行曲，德语新词写的是奥地利工人的处境。','https://www.dasrotewien.at/seite/die-arbeiter-von-wien','维也纳的工人','同调'],
    ['state','我们的祖国万岁','Да здравствует наша Держава','亚历山德罗夫红旗歌舞团','','专辑《神圣的战争》收录的独立曲目，不能用专辑同名歌代替。','https://music.apple.com/us/song/1113378696','万岁我们的国家 强国万岁'],
    ['good','哎，多么好','Эх, хорошо!','莫斯科市少年宫歌舞团','eh','儿童合唱录音与一九三六年电影《贝多芬协奏曲》片尾节选分开收听。','','哎多么好'],
    ['war','神圣的战争','Swjaschtschennaja Woina','Alexandrow-Ensemble','sacred','这是俄文曲名的德语转写。站内所藏为一九四二年电影版本，唱片所标的演唱场次另需核实。','https://ar.culture.ru/myv/subject/svyashchennaya-voyna','Der Heilige Krieg Swjaschtschennaja Woina Священная война'],
    ['road','踏上征途','В путь','Анатолий Приходько','','索洛维约夫－谢多伊作曲，杜金作词。曲名也常写作《士兵们，出发！》，可在影片《马克西姆·佩列佩利察》的歌曲表中核对。','https://songkino.ru/songs/maksim_p.html','出发 踏上征途进行曲 Солдаты в путь']
  ].map(([key,title,ru,artist,base,detail,url,alias,relation])=>({key,title,ru,artist,base,detail,url,alias,relation}))
  discIndex.push(
    {key:'guard-song',title:'近卫军之歌',ru:'Gardová píseň',artist:'亚历山德罗夫红旗歌舞团',base:'legend',relation:'相关',alias:'Гвардейская песня Пучков Gerasimov Pučkov',detail:'Supraphon 的《1946—1955 年历史录音》列有此曲。这里可听同团的《无敌与传奇》，两首分列。《青年近卫军》也有自己的曲调。',url:'https://www.supraphonline.cz/album/1139-alexandrovci-historicke-nahravky-1946-1955?trackId=16001'},
    {key:'lucky',title:'假如交好运',ru:'А если повезёт',artist:'尤里·博加季科夫',base:'yablochko',relation:'相关',alias:'如果幸运 如果走运 海军 Юрий Богатиков',detail:'这首海军歌曲见《俄罗斯舰队进行曲与歌曲》。另一首水兵题材歌曲《小苹果》可在内战歌单收听。',url:'https://www.qobuz.com/ar-es/album/-/ff20tkctm1e3a'}
  )
  for(const r of additions){
    let d=discIndex.find(d=>d.key===r.id)
    if(!d){d={key:r.id,base:r.base,title:r.title,ru:r.ru};discIndex.push(d)}
    d.artist=r.artist+' · '+r.artistRaw
    d.detail=r.story
    d.alias=[d.alias,r.alias,r.album,r.ru,r.artistRaw].join(' ')
    if(!pressOnly(r))d.bundled=true
    if(sheet[r.id])d.url=sheet[r.id][1]
  }
  // Separate local transfers. Do not claim these as the pictured releases.
  const extraPressings=[
    {key:'baron-alt',from:'baron',title:'白军与黑男爵',ru:'Белая армия, чёрный барон',artist:'老布尔什维克合唱团（据原资料标注）',base:'red-army',
      alias:'Armée blanche Baron Noir Khor Stalikh Bolshevikov 红军最强大 Old Bolshevik Choir',url:'https://archive.org/details/RedArmyIsTheStrongestRareVersion',
      detail:'原录音的说明将演唱团体记作 Old Bolshevik Choir。全曲约一分四十六秒，和法文唱片目录中的两分四十二秒相差近一分钟。没有盘号可以证实它是同一场演出的剪辑。',
      note:'从第一句听到末尾，可对照站内两分三十六秒的男声合唱。原档未注明演唱年代。保留全长与原速，轻度抑制底噪和爆点。',length:106,takeLabel:'旧藏合唱',cues:[[0,'开头'],[38,'中段'],[79,'尾段']]},
    {key:'war-alt',from:'war',title:'神圣的战争',ru:'Священная война',artist:'俄语男声合唱 · 演唱者未详',base:'sacred',
      alias:'神圣的战争 Swjaschtschennaja Woina Der Heilige Krieg',url:'https://commons.wikimedia.org/wiki/File:Svyaschennaya_Voyna_vocal.ogg',
      detail:'当前播放的是读本旧藏的男声合唱，长约两分五十九秒。另有一九四二年《献给前线的音乐会》中的红旗歌舞团演唱，切换到站内版可听。两者都和点唱单所列三分十九秒的唱片时长不同。',
      note:'这次从 Ogg 母文件重新转录，未在旧 MP3 上重复压制。年代与演唱者暂缺，不能当作首演实况。原文件采样率为 16 kHz，仍能听见旧录音的高频局限。',length:179,takeLabel:'旧藏合唱',cues:[[0,'开头重音'],[3,'男声进入'],[22,'副歌'],[151,'尾段']]}
  ]
  const priority=['comrades','cossack','baron','war','ddr','reizen']
  const rank=d=>priority.includes(d.key)?priority.indexOf(d.key):priority.length
  discIndex.sort((a,b)=>rank(a)-rank(b))
  const allEntries=[...discIndex,...extraPressings]
  const recordByKey=key=>allEntries.find(d=>d.key===key)
  const pressId=key=>key==='cossack'?'press-kirichek':'press-'+key
  const baseCount=songs.length
  const baseDisc=d=>songs.find(s=>s.id===d.base)
  for(const d of discIndex){
    const s=baseDisc(d)
    if(s&&(!d.relation||d.key==='partisan'))s.alias=[s.alias,d.title,d.ru,d.alias].join(' ')
  }
  const bundledDiscs=[['ddr',fileOf('ddr.mp3'),56],['reizen',fileOf('reizen.mp3'),227]]
  const installed=new Map()
  function registerDisc(d,file,length,custom=false){
    const ext=custom?/\.(mp3|flac|m4a|wav|ogg|opus|aac|webm)$/i.exec(custom.name)?.[1].toLowerCase()||'audio':'mp3'
    const parent=baseDisc(d)
    const links=d.url?[['查阅曲目资料',d.url]]:parent?.links||[]
    const record={id:pressId(d.key),press:d.key,title:d.title,ru:d.ru,cover:d.ru[0],credit:custom?'本机选录 · '+d.title:d.artist,
      length,ext,era:'点唱',year:custom?'个人曲库':'馆藏录音',file,alias:d.alias,lang:/[а-яё]/i.test(d.ru)?'ru':'und',
      takeLabel:custom?'本机录音':d.key==='ddr'?'军乐现场':'男低音',vocal:!custom&&d.key==='reizen'?'男低音':undefined,story:d.detail,question:'关于这份录音',
      note:custom?'这份音频由本机导入，曲目表上的演出者供辨认版本，播放器未鉴定原唱。':
        d.key==='ddr'?'东德国家人民军中央乐团现场演奏。原文件没有标出演出年份。':'马克·赖岑演唱。保留完整演唱，器乐节选可另选。',
      cues:custom?[[0,'从头听']]:d.key==='ddr'?[[0,'开场'],[26,'后半段'],[48,'尾声']]:[[0,'开场'],[72,'一分十二秒'],[152,'两分三十二秒']],links}
    const i=songs.findIndex(s=>s.id===record.id)
    if(i<0)songs.push(record)
    else songs[i]=record
    installed.set(d.key,record)
  }
  for(const [key,file,length] of bundledDiscs)registerDisc(recordByKey(key),file,length)
  for(const d of extraPressings){
    registerDisc(d,fileOf(d.key+'.mp3'),d.length)
    Object.assign(installed.get(d.key),{vocal:d.vocal||'男声合唱',takeLabel:d.takeLabel,note:d.note,cues:d.cues})
  }

  registerDisc(recordByKey('cossack'),fileOf('kirichek.mp3'),171)
  Object.assign(installed.get('cossack'),{"vocal":"俄语演唱","takeLabel":"基里切克原声","year":"俄语录音","question":"口哨声在什么时候响起来？","note":"曲目原题《Казачья I》，也可按《Казачья песня》检索。保留全长，轻度降噪并校准响度。","cues":[[0,"开场"],[17,"第一段口哨"],[25,"第二节"],[71,"第四节"],[139,"末节"],[156,"尾声"]]})
  registerDisc(recordByKey('comrades'),fileOf('comrades-radio.mp3'),125)
  Object.assign(installed.get('comrades'),{"length":125,"credit":"苏联广播电视实验合唱团 · 《难忘的歌声》","vocal":"广播合唱","takeLabel":"广播合唱","year":"俄语原声","alias":"Boldly Comarades March Abreast Boldly Comrades March Abreast State Russian Academic Orchestra State Russian Academic Choir 州立合唱团 俄罗斯国家学院合唱团 学院合唱 国家合唱团 苏联广播电视实验合唱团 广播合唱 难忘的歌声 An Anthology of Soviet Songs","question":"另一份合唱录音","story":"这一版收在《难忘的歌声——纪念世界反法西斯战争胜利50周年》第 7 轨，演唱者依文件署名。和学院合唱版相比，同一首进行曲在这里多了约十四秒。","note":"两份录音各有自己的速度，切换时会从头播放。下方定位按随附歌词的时间标记设置。","cues":[[0,"从头听"],[33,"第二段"],[62,"第三段"],[90,"末段"]]})
  for(const r of additions)if(pressOnly(r)){
    registerDisc(recordByKey(r.id),r.file,r.length)
    const item=installed.get(r.id),meta=recordingOf(r)
    Object.assign(item,meta,{links:meta.links.length?meta.links:item.links,era:r.era,year:r.id==='road'?'军乐录音':'俄语原声'})
  }
  const settingsKey='reader.music.editions.1'
  let preferences={},edition='vocal'
  try{
    const stored=JSON.parse(localStorage.getItem(settingsKey))
    if(stored&&typeof stored==='object'&&!Array.isArray(stored))preferences=stored
  }catch{}
  const manualOnly=new Set(window.MANUAL_RECORDINGS)
  const instrumentalFirst=new Set(window.INSTRUMENTAL_FIRST)
  // These two film/record transfers have no instrumental counterpart. Leave them in the catalogue for direct selection.
  const skipInBackground=new Set(['horses','barricadas'])
  function supported(s,v){
    if(s.press)return v==='local'
    if(v==='vocal')return !!s.vocal
    if(v==='mix')return !s.vocal||studio.has(s.id)
    if(v==='piano')return hasPiano(s)
    return v==='accordion'&&accordion.has(s.id)
  }
  function preferred(s,group){
    if(s.press)return 'local'
    if(group==='手风琴'&&accordion.has(s.id))return 'accordion'
    if(group==='点唱'&&s.id==='comrades'&&s.vocal)return 'vocal'
    if(group==='演唱'&&s.vocal&&themesById.get(group).ids.includes(s.id))return 'vocal'
    const choice=preferences[s.id]
    if(group==='MIDI'&&hasPiano(s))return choice==='piano'?'piano':'mix'
    if(supported(s,choice)&&!(choice==='vocal'&&manualOnly.has(s.id)))return choice
    return s.vocal&&!instrumentalFirst.has(s.id)?'vocal':'mix'
  }
  const editionInfo=(s,v)=>v==='vocal'?s:v==='accordion'?accordion.get(s.id):studio.get(s.id)||s
  const vocalList='victory legend youth stalin-march pioneer-squads press-roads press-mama press-good press-fire press-road press-kirichek press-reizen press-ddr press-baron-alt press-war-alt comrades press-comrades enthusiasts tankers red-army blue-scarf tachanka bella moscow boat great-wall sacred eh homeland front warsaw gdr valleys tomorrow razin anthem internationale'
  const midiList=songs.filter(hasPiano).map(s=>s.id).join(' ')
  const themes=[
    ['点唱','点唱单',Array.from(installed.values(),s=>s.id).join(' ')],
    ['演唱','原声精选',vocalList.split(' ').filter(id=>songs.some(s=>s.id===id&&(s.vocal||s.press))).join(' ')],
    ['MIDI','MIDI 器乐',midiList],
    ['手风琴','手风琴独奏',accordionIds.join(' ')],
    ['革命','革命前夜','internationale warsaw dubinushka comrades internationale-strings'],
    ['内战','苏俄内战','yablochko river red-army shchors horses valleys tachanka comrades'],
    ['建设','社会主义建设','enthusiasts tankers homeland smiths tomorrow stalin-march dubinushka boat internationale-strings khatynka oak'],
    ['卫国战争','卫国战争','sacred moscow blue-scarf tankers tomorrow legend guard nightingales artillery victory people-army'],
    ['国际','国际主义','bella front youth barricadas great-wall gdr'],
    ['战后','战后传唱','eh pioneer-squads beautiful-future lookout fight-goes-on anthem'],
    ['民歌','民歌与旧俄','birch kalinka razin boat pedlars eyes tsar oak khatynka borodino minka']
  ]
  // The eight shelves give every work exactly one home. Album takes stay with that work.
  const shelfThemes=[
    ['革命','革命歌声','internationale warsaw dubinushka comrades tsar'],
    ['内战','苏俄内战','red-army shchors press-kirichek valleys tachanka horses river yablochko'],
    ['建设','建设岁月','smiths enthusiasts homeland tomorrow tankers stalin-march anthem'],
    ['卫国战争','卫国战争','sacred moscow blue-scarf legend artillery nightingales press-roads victory'],
    ['青春','青春校园','press-fire pioneer-squads eh guard press-mama beautiful-future lookout'],
    ['战后','战后回响','press-road people-army fight-goes-on'],
    ['国际','国际歌声','youth gdr bella front barricadas great-wall'],
    ['民歌','民歌与旧俄','birch kalinka boat pedlars razin eyes khatynka minka oak borodino']
  ]
  const newTitles=additions.map(r=>r.base||pressId(r.id))
  for(const t of shelfThemes){
    t[2]=t[2].split(' ').filter(id=>songs.some(s=>s.id===id)).join(' ')
    const prev=themes.find(row=>row[0]===t[0])
    if(prev)prev.splice(1,2,t[1],t[2])
    else themes.push(t)
  }
  themes.push(['新入藏','新入藏',newTitles.join(' ')])
  const themesById=new Map(themes.map(([key,label,ids])=>[key,{label,ids:ids.split(' ').filter(Boolean)}]))
  const playlists={vocals:'演唱',midi:'MIDI',accordion:'手风琴'}
  const dedicated=group=>group==='点唱'||Object.values(playlists).includes(group)
  const groupSongs=group=>themesById.get(group)?.ids.map(id=>songs[localIndex(id)]).filter(Boolean)||songs
  const localIndex=id=>songs.findIndex(s=>s.id===id)
  // The conclusion retains its original public URL (#chapter/58). Volume VIII runs 59–66.
  // A later recording may offer a retrospective reading, not contemporary testimony.
  const scoreBook={
    1:['warsaw:piano tsar:mix dubinushka:mix','帝国的军令与工厂里的罢工'],
    2:['comrades warsaw dubinushka','从车间走上街头'],
    3:['internationale comrades warsaw','革命政党与土地问题'],
    4:['internationale-strings:piano river:piano birch:piano','战争、停战与归乡'],
    5:['red-army press-reizen tachanka','内战中的行军与骑兵'],
    6:['river:piano oak:piano birch:piano','征粮与饥荒中的乡村'],
    7:['dubinushka smiths boat','工人离厂以后，谁来组织劳动'],
    8:['valleys yablochko red-army','远东战场与撤军'],
    9:['khatynka:piano birch:piano internationale-strings:piano','村庄、语言与联盟的边界'],
    10:['press-fire comrades:accordion smiths','扫盲、合作社与新一代'],
    11:['pedlars:accordion boat:mix dubinushka:mix','市场重新进入工农生活'],
    12:['internationale front:mix comrades','世界革命与一国建设之争'],
    13:['smiths boat:accordion dubinushka:mix','工业积累从哪里来'],
    14:['internationale-strings front:mix great-wall','中国革命与后来的国际声援'],
    15:['oak:piano khatynka:piano river:piano','收购队进入乡村'],
    16:['smiths dubinushka:mix boat:mix','新经济政策的终局'],
    17:['enthusiasts smiths tankers','从后来的银幕回看工业动员'],
    18:['oak:piano birch:piano river:piano','集体化与农户的去留'],
    19:['dubinushka smiths:accordion comrades:mix','纺织工人、工资与定额'],
    20:['khatynka:piano oak:piano birch:piano','草原与乡村，饥荒中的家'],
    21:['oak:piano khatynka:piano river:piano','征粮封锁与救济'],
    22:['enthusiasts smiths homeland','劳动竞赛走进银幕'],
    23:['eyes:piano internationale-strings:piano oak:piano','在审判与恐惧中生活'],
    24:['birch:piano oak:piano river:piano','逮捕令之后的家庭'],
    25:['internationale-strings:piano comrades:piano dubinushka:piano','曾经共同走过革命的人'],
    26:['tankers tomorrow homeland','银幕上的战争准备'],
    27:['tomorrow tankers front','战前外交与备战想象'],
    28:['birch:piano river:piano oak:piano','冬季战场上的普通士兵'],
    29:['sacred blue-scarf moscow','入侵、撤退与动员'],
    30:['moscow sacred tankers','莫斯科城下'],
    31:['smiths:mix enthusiasts:mix blue-scarf','工业东迁与后方的劳动'],
    32:['nightingales:piano birch:piano blue-scarf','围城中的牵挂与等待'],
    33:['khatynka:piano birch:piano bella:mix','遭受占领的家庭与抵抗'],
    34:['legend artillery nightingales','战场转折与前线的夜晚'],
    35:['anthem homeland borodino','苏联国歌与俄国爱国传统'],
    36:['victory press-roads blue-scarf','从战后纪念回望柏林'],
    37:['press-roads blue-scarf nightingales','复员、归途与故乡'],
    38:['oak:piano birch:piano boat:piano','重建与战后的饥饿'],
    39:['press-ddr youth internationale-strings','德国分裂与东欧重组'],
    40:['great-wall youth front','同盟与东亚战场'],
    41:['stalin-march anthem homeland','战后颂歌与晚年干部政治'],
    42:['gdr dubinushka:mix comrades:piano','东柏林工地与工人的申诉'],
    43:['enthusiasts:mix smiths:mix lookout','技术、机器与夜班'],
    44:['internationale-strings:piano comrades:piano anthem','重读党的革命传统'],
    45:['warsaw:piano front:mix internationale-strings:piano','东欧的抗议与干预'],
    46:['birch:accordion oak:mix pedlars','垦荒与城乡供给'],
    47:['dubinushka:piano smiths:piano comrades:piano','工厂里的定额与罢工'],
    48:['youth great-wall internationale-strings','国际主义的语言与中苏论战'],
    49:['front:mix youth:mix internationale-strings:piano','冷战危机中的国际主义'],
    50:['anthem comrades:mix internationale-strings','两次中央全会与权力交接'],
    51:['smiths:accordion enthusiasts:mix dubinushka:mix','企业改革与车间的决定权'],
    52:['boat:mix birch:accordion pedlars:mix','西伯利亚的劳动与家庭供给'],
    53:['internationale-strings:piano front:piano comrades:piano','布拉格工厂里的表决'],
    54:['river:piano great-wall birch:piano','边界冲突与谈判'],
    55:['people-army youth:mix press-road','缓和年代与军备竞赛'],
    56:['press-roads nightingales:piano river:piano','借早年的军歌回望出征与归途'],
    57:['fight-goes-on comrades:piano smiths:mix','革命记忆与干部任期'],
    58:['internationale-strings:piano dubinushka:piano comrades','全书终章，谁能代表劳动者'],
    59:['smiths:mix dubinushka:mix fight-goes-on','安德罗波夫时期的工厂纪律'],
    60:['beautiful-future pedlars:mix lookout','改革的期待与柜台上的价签'],
    61:['birch:piano khatynka:piano oak:piano','切尔诺贝利之后的家园'],
    62:['dubinushka comrades smiths:accordion','矿工、厂长与劳动集体'],
    63:['fight-goes-on internationale-strings:piano comrades:mix','党内不同多数的出现'],
    64:['anthem internationale-strings:piano birch:piano','共和国、联盟与公决'],
    65:['comrades:piano warsaw:piano internationale-strings:piano','八月政变中的指令与选择'],
    66:['beautiful-future:piano birch:piano internationale-strings:piano','工龄、记忆与联盟的终结']
  }
  let chapterNow=null
  function chapterProgram(n){
    const line=scoreBook[n]
    if(!line)return null
    const cuts=line[0].split(' ').map(code=>{
      const [key,mix]=code.split(':')
      const id=key
      const song=songs[localIndex(id)]
      if(!song)return null
      return {root:parentOf(id),id,v:mix&&supported(song,mix)?mix:preferred(song,'')}
    }).filter(Boolean)
    return {n,label:line[1],cuts}
  }
  themesById.set('本章',{label:'本章配乐',ids:[]})
  const context=()=>{
    const path=location.pathname,hash=location.hash.slice(1).split(/[/?]/)
    if(bookRoot){
      // 段落、注释和导读线索只改变锚点，不打断同一篇的播放进度。
      const program=chapterProgram(Number(document.body.dataset.chapter))
      return program?.cuts.length?['archive/'+path,'本章',program.cuts[0].id,program]:['archive','','internationale']
    }
    if(path.endsWith('world.html')){
      const chapter=window.ATLAS?.find(c=>c.id===hash[0])
      const which=chapter?.id||({'country-china':'china-japan','country-germany':'rapallo','country-usa':'united-states','country-turkey':'iran-middle-east'})[hash[0]]||'book'
      const pick=which==='china-japan'?'great-wall':['rapallo','fascism-spain','collective-security'].includes(which)?'front':
        ['united-states','central-asia','iran-middle-east'].includes(which)?'youth':'bella'
      return ['world/'+which,'国际',pick]
    }
    if(path.endsWith('people.html')){
      const tune={lenin:'internationale',trotsky:'red-army',krupskaya:'comrades',kollontai:'warsaw',bukharin:'internationale-strings',stalin:'smiths',zhukov:'moscow'}[hash[0]]
      return tune?['person/'+hash[0],{zhukov:'卫国战争',stalin:'建设',trotsky:'内战'}[hash[0]]||'革命',tune]:['people','','internationale']
    }
    if(hash[0]!=='chapter')return !hash[0]||hash[0]==='home'?['home','','internationale']:null
    const program=chapterProgram(Number(hash[1]))
    return program?.cuts.length?['chapter/'+program.n,'本章',program.cuts[0].id,program]:null
  }
  let follow=true,scope='',station='',lastPage=''
  function routeMusic(init=false){
    const route=context()
    if(!route){
      chapterNow=null
      if(scope==='本章')scope=''
      return
    }
    chapterNow=route[3]||null
    themesById.get('本章').ids=chapterNow?chapterNow.cuts.map(c=>c.id):[]
    const same=route[0]===lastPage
    lastPage=route[0]
    if(!follow){
      if(station==='本章'&&(!same||!chapterNow))station=scope=shelfOf(now().id)
      return
    }
    if(same&&!init)return
    queueCuts=chapterNow?chapterNow.cuts.map(c=>({...c})):null
    scope=station=route[1]
    choose.value=''
    if(same&&init&&(station!=='本章'||queueCuts.some(c=>c.id===now().id)))return
    const choice=localIndex(route[2])
    if(choice<0)return
    const mix=chapterNow?.cuts[0].v||preferred(songs[choice],station)
    if(choice===index&&edition===mix)return
    if(init){index=choice;edition=mix;position=0;return}
    const before=intent
    select(choice,isOn(),true,mix)
    if(before==='blocked'||before==='closed'){intent=before;paint()}
  }
  function queue(){
    return groupSongs(station).map(s=>localIndex(s.id))
  }
  function skip(dir,automatic=false){
    if(playAdjacent(dir,automatic))return
    const order=queue()
    if(!order.length){pause();return}
    let at=order.indexOf(index)
    // Explicit next/previous still visits every track in the displayed list.
    for(let n=0;n<order.length;n++){
      at=at<0?0:(at+dir+order.length)%order.length
      if(!automatic||!skipInBackground.has(songs[order[at]].id))break
    }
    const dest=order[at]
    if(dest===index){position=0;if(loaded)audio.currentTime=0;if(isOn())start()}
    else select(dest,isOn())
  }
  const icons = {
    play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',
    pause:'<path d="M7 5v14m10-14v14" stroke-width="4"/>',
    prev:'<path fill="currentColor" d="M19 5 8 12l11 7z"/><path d="M5 5v14" stroke-width="2.5"/>',
    next:'<path fill="currentColor" d="m5 5 11 7-11 7z"/><path d="M19 5v14" stroke-width="2.5"/>',
    speaker:'<path d="M2.5 9h4l5-4v14l-5-4h-4zM16 9q3 3 0 6m3-9q5 6 0 12"/>',
    mute:'<path d="M2.5 9h4l5-4v14l-5-4h-4zM16 10l5 5m0-5-5 5"/>',
    hide:'<path d="m5 9 7 7 7-7"/>',
    arrow:'<path d="M6 18 18 6M8 6h10v10"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    loop:'<path d="M4 10a4 4 0 0 1 4-4h12l-3-3M20 14a4 4 0 0 1-4 4H4l3 3M17 9l3-3M7 15l-3 3"/>'
  }
  const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
  const key=(name,label,size)=>`<button type="button" data-tune="${name}" aria-label="${label}" title="${label}">${icon(name,size)}</button>`
  const modes=['播完停止','单曲循环','列表循环']
  const opening=songs.findIndex(s=>s.id==='internationale')
  const keyName='reader.music.2'
  const audio=new Audio()
  audio.preload='none'
  let index=opening,mode=2,level=.15,position=0
  let intent='playing',loaded=false,leaving=false,request=0,checkpoint=-1
  const now=()=>editionInfo(songs[index],edition)
  const isOn=()=>intent==='playing'
  const elapsed=()=>loaded&&audio.readyState?audio.currentTime:position
  function save(){
    if(leaving)return
    try{
      sessionStorage.setItem(keyName,JSON.stringify({id:now().id,position:elapsed(),mode,intent,level,muted:audio.muted,follow,station,lastPage,edition,recordings:4}))
    }catch{} // Local file readers may disallow storage.
  }
  function restore(){
    let state
    try{state=JSON.parse(sessionStorage.getItem(keyName))}catch{}
    if(!state)return
    const i=songs.findIndex(s=>s.id===state.id)
    if(i<0)return
    index=i
    edition=state.recordings===4&&supported(songs[i],state.edition)?state.edition:preferred(songs[i],state.station)
    if(state.recordings===4&&Number.isFinite(state.position)&&state.position>=0&&state.position<now().length)position=state.position
    if(Number.isInteger(state.mode)&&modes[state.mode])mode=state.mode
    if(Number.isFinite(state.level)&&state.level>0&&state.level<=1)level=state.level
    if(['playing','paused','blocked','closed'].includes(state.intent))intent=state.intent
    audio.muted=state.muted===true
    follow=state.follow!==false
    station=scope=themesById.has(state.station)?state.station:''
    lastPage=state.lastPage||''
    return true
  }
  const box=document.createElement('dialog')
  box.className='gram'
  box.setAttribute('aria-labelledby','gramTitle')
  box.innerHTML=`<div class="gramInside">
    <div class="gramHead"><h2 id="gramTitle">唱片机 <span>· ${songs.length} 首</span></h2>
      <div class="gramStation"><span></span><button data-tune="follow" type="button" aria-pressed="true">跟随章节</button></div>
      <button data-tune="hide">收起 ${icon('hide',18)}</button></div>
    <div class="gramColumns">
     <div class="gramPanel">
      <section class="gramNow" aria-label="当前曲目">
        <div class="gramDisc" aria-hidden="true"><i></i></div>
        <div aria-live="polite" aria-atomic="true"><h3></h3><p lang="ru"></p><p class="gramCredit"></p></div>
      </section>
      <div class="gramSeek"><span>0:00</span><input type="range" aria-label="播放进度" min="0" step="1" value="0"><span></span></div>
      <div class="gramTransport">
        <button data-tune="mode">${icon('loop',18)}<span></span></button>
        ${key('prev','上一首',22)}${key('play','播放',22)}${key('next','下一首',22)}
        <a class="gramDownload" download><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>MP3</a>
      </div>
      <div class="gramSettings">
        <div class="gramEditions" role="group" aria-label="选择录音或演奏版本"></div>
        <div class="gramVolume">${key('speaker','静音',18)}<input type="range" min="0" max="100" value="15" aria-label="音乐音量"></div>
      </div>
      <p class="gramEditionTip" hidden></p>
      <div class="gramCompanion" hidden></div>
      <p class="gramError" role="status"></p>
      <details class="gramStory"><summary></summary><div class="gramSource"></div><p></p><div class="gramCues"></div><p></p><div class="gramLinks"></div></details>
     </div>
     <div class="gramShelf">
       <div class="gramFilter">
        <label class="gramFind"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
         <input type="search" autocomplete="off" enterkeyhint="search" aria-label="搜索曲名、别名或演唱者" placeholder="歌名、俄文、演唱者">
        </label>
        <select aria-label="筛选版本"><option value="">全部版本</option><option value="vocal">原声录音</option><option value="accordion">手风琴</option><option value="piano">钢琴</option><option value="mix">器乐合奏</option></select>
       </div>
       <nav class="gramTopics" aria-label="音乐主题"></nav>
       <button type="button" class="gramChapter" data-topic="本章" hidden></button>
       <div class="gramTotals"><div class="gramCount" role="status"></div>
         <button type="button" data-play-all>▶ 顺序播放</button>
         <input type="file" hidden data-disc-file accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg">
         ${location.protocol==='file:' ? '' : `<details class="gramOffline">
           <summary>缓存与离线</summary>
           <div>
             <p>已读页面、图片、字体与完整加载的曲目会自动缓存在本机，重访时优先使用。</p>
             <button type="button" data-offline="browse" hidden>清除浏览缓存</button>
             <p>完整离线版约 433 MB，包含全书图片和 137 个音乐版本。建议连接 Wi-Fi 后保存，期间保持本页打开。</p>
             <p role="status"></p>
             <button type="button" data-offline="save">保存完整离线版</button>
             <button type="button" data-offline="pause" hidden>暂停保存</button>
             <button type="button" data-offline="clear" hidden>删除离线版</button>
             <a href="https://github.com/Cheater6277/bolsheviks-history/archive/refs/heads/gh-pages.zip" target="_blank" rel="noopener noreferrer">下载整站 ZIP ↗</a>
             <p>也可将 ZIP 解压到电脑，打开 index.html。参考文献和其他版本的外部链接需要联网。</p>
           </div>
         </details>`}
       </div>
       <div class="gramImportStatus" role="status"></div>
       <div class="gramList" role="group" aria-label="选曲"></div>
     </div>
    </div>
    <div class="gramFooter">
      <button type="button" data-room aria-pressed="false">展开曲库</button>
      <button type="button" data-discs aria-pressed="false">唱片对照</button>
      <button type="button" data-tune="voices">人物原声</button>
      <button data-tune="close">${icon('close',15)} 关闭音乐</button>
    </div>
  </div>`
  const mini=document.createElement('aside')
  mini.className='gramMini'
  mini.setAttribute('aria-label','背景音乐')
  mini.innerHTML=`<div>
    <button type="button" data-tune="resume"><i></i><span></span></button>
    <button type="button" data-tune="expand">${icon('speaker',16)} 唱片机</button>
    ${key('close','关闭背景音乐',16)}
  </div>`
  // The bar occupies a line of its own. Scrolling never pins it over a paragraph.
  const header=document.getElementById('header')
  if(header)header.after(mini)
  else document.body.prepend(mini)
  const el=s=>box.querySelector(s)
  const range=el('.gramSeek input')
  const levelBar=el('.gramVolume input')
  const play=el('[data-tune="play"]')
  const speaker=el('[data-tune="speaker"]')
  const error=el('.gramError')
  const list=el('.gramList')
  const transport=mini.querySelector('[data-tune="resume"]')
  const choose=el('.gramFilter select'),search=el('.gramFilter input')
  const offline=el('.gramOffline')
  if(offline)setupOffline()
  function setupOffline(){
    const saveLocal=el('[data-offline=save]'),clear=el('[data-offline=clear]')
    const label=el('.gramOffline summary'),msg=el('.gramOffline [role=status]')
    const base=new URL(bookRoot||'./',location.href).href
    const bucket='reader:'+base, browse='reader-browse:'+base
    const clearBrowse=el('[data-offline=browse]'),pause=el('[data-offline=pause]')
    const metadata=base+'data/edition.json'
    if(!window.isSecureContext||!('serviceWorker' in navigator)||!('caches' in window)){
      saveLocal.hidden=true
      el('.gramOffline p').textContent='当前浏览器不支持网页离线保存。可以下载整站压缩包。'
      return
    }
    // 注册由页面开头发起。第一次安装的空档中，SW 没有收到 HTML 与首批样式请求。
    const worker=()=>navigator.serviceWorker.register(base+'sw.js',{scope:base})
    function seed(reg){
      if(!reg)throw Error('worker')
      navigator.serviceWorker.addEventListener('message',e=>{
        if(e.data?.type==='reader-ready')document.documentElement.dataset.readerCache='ready'
      })
      const send=()=>{
        const urls=performance.getEntriesByType('resource').filter(r=>!r.workerStart&&r.name.startsWith(base)).map(r=>r.name)
        reg.active.postMessage({type:'reader-seed',urls:[location.href.split('#')[0],...urls]})
      }
      if(document.readyState==='complete')send()
      else window.addEventListener('load',send,{once:true})
    }
    const registration=window.readerRegistration||worker()
    registration.then(reg=>(reg||navigator.serviceWorker.controller)&&navigator.serviceWorker.ready).then(seed).catch(()=>{
      el('.gramOffline p').textContent='本次未能开启浏览缓存，请在联网后重试。'
    })
    function status(saved,partial=false){
      offline.dataset.ready=saved?'yes':'no'
      label.textContent=saved?'已离线保存':'缓存与离线'
      saveLocal.textContent=saved?'更新离线版':partial?'继续保存':'保存完整离线版'
      msg.textContent=saved?'已保存。清理浏览器数据或设备空间不足时，离线文件可能被移除。':partial?'上次未保存完，可接着下载。':''
      clear.hidden=!(partial||saved)
    }
    offline.addEventListener('toggle',async()=>{
      if(!offline.open||saveLocal.disabled)return
      try{
        const count=await caches.has(browse)?(await (await caches.open(browse)).keys()).filter(k=>k.url!==metadata).length:0
        clearBrowse.hidden=!count
        clearBrowse.textContent='清除浏览缓存（'+count+' 个文件）'
        const part=await caches.has(bucket)
        const done=part&&await caches.match(base+'offline.json',{cacheName:bucket})
        const old=done&&done.headers.get('X-Reader-Mix')!=='7'
        const missingVolume=done&&(done.headers.get('X-Reader-Finale')!=='8'||!(await caches.match(base+'volume-8.html',{cacheName:bucket})))
        if(!saveLocal.disabled){
          status(!!done,part)
          if(old){
            label.textContent='更新离线版'
            msg.textContent='此设备仍保存着旧版录音。请联网更新主题曲库和章节配乐。'
          }else if(missingVolume){
            label.textContent='更新离线版'
            msg.textContent='全书终章《谁能以劳动者的名义作决定》现接在第八卷末尾。请联网更新离线版。'
          }
        }
      }catch{msg.textContent='无法读取浏览器存储，可下载 ZIP。'}
    })
    saveLocal.onclick=async()=>{
      const update=offline.dataset.ready==='yes'
      clearBrowse.disabled=clear.disabled=saveLocal.disabled=true
      offline.dataset.ready='no'
      msg.textContent='正在准备离线文件…'
      const controller=new AbortController()
      pause.hidden=false
      pause.onclick=()=>controller.abort()
      try{
        await worker()
        await navigator.serviceWorker.ready
        const res=await fetch(metadata,{cache:'no-cache'})
        if(!res.ok)throw Error('manifest')
        const edition=await res.json()
        const paths=Object.keys(edition).filter(p=>p!=='offline.json')
        if(!edition['index.html']||!edition['music.js'])throw Error('manifest')
        const cached=await caches.match(metadata,{cacheName:browse})
        const local=cached?await cached.json():{}
        const cache=await caches.open(bucket)
        const pending=paths.slice()
        let n=0
        async function download(){
          while(pending.length&&!controller.signal.aborted){
            const path=pending.shift()
            const url=new URL(path,base).href
            if(!url.startsWith(base))throw Error('path')
            const saved=await cache.match(url,{ignoreVary:true})
            const revision=edition[path]
            if(saved?.headers.get('X-Reader-Rev')!==revision){
              for(let attempt=0;;attempt++){
                try{
                  const hit=local[path]===revision&&await caches.match(url,{cacheName:browse,ignoreVary:true})
                  const file=hit||await fetch(url,{cache:'no-cache',headers:{'X-Reader-Save':'1'},signal:controller.signal})
                  if(file.status!==200||file.redirected)throw Error(path)
                  const headers=new Headers(file.headers)
                  headers.set('X-Reader-Rev',revision)
                  headers.delete('Content-Encoding')
                  headers.delete('Content-Length')
                  await cache.put(url,new Response(file.body,{headers}))
                  break
                }catch(e){
                  if(controller.signal.aborted||e.name==='QuotaExceededError'||attempt>=2)throw e
                  await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)))
                }
              }
            }
            if(controller.signal.aborted)return
            label.textContent='保存中 '+Math.floor(100*++n/paths.length)+'%'
            msg.textContent=`已保存 ${n} / ${paths.length} 个文件`
          }
        }
        const slow=window.readerNetwork?.limited||navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType)
        await Promise.all(Array.from({length:slow?2:5},download))
        if(controller.signal.aborted)throw Error('paused')
        await cache.put(base+'offline.json',new Response(JSON.stringify(paths),{headers:{'X-Reader-Mix':'7','X-Reader-Finale':'8'}}))
        const retired=(await cache.keys()).filter(r=>!edition[r.url.slice(base.length)])
        await Promise.all(retired.map(r=>cache.delete(r)))
        navigator.serviceWorker.controller?.postMessage({type:'reader-saved',edition})
        status(true)
      }catch(e){
        const paused=controller.signal.aborted
        controller.abort()
        status(update,true)
        msg.textContent=paused?'已暂停。下次保存会跳过已下载的文件。':e.name==='QuotaExceededError'?'设备空间不足。清理空间后可继续保存。':'未能保存全部文件。请检查网络后重试，或下载 ZIP。'
      }finally{
        pause.hidden=true
        clearBrowse.disabled=clear.disabled=saveLocal.disabled=false
      }
    }
    clearBrowse.onclick=async()=>{
      if(!confirm('清除自动缓存的页面、图片、字体和曲目？已单独保存的离线版、书签和进度会保留。'))return
      try{
        await caches.delete(browse)
        clearBrowse.hidden=true
        msg.textContent='浏览缓存已清除，继续阅读时会重新缓存。'
      }catch{msg.textContent='清除失败，请检查浏览器存储设置。'}
    }
    clear.onclick=async()=>{
      if(!confirm('清除本书保存在浏览器中的离线文件？书签和阅读进度会保留。'))return
      try{
        await caches.delete(bucket)
        // 读者仍可使用自动缓存。
        status(false)
      }catch{msg.textContent='清除失败，请检查浏览器存储设置。'}
    }
  }
  const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’()‑–\-]/g,'').replaceAll('œ','oe').replaceAll('ё','е').replace(/[\s·，,、—！!？?《》]/g,'').replaceAll('的前进','地前进').replaceAll('人们的军队','人民的军队')
  const songFile=s=>s.file?mediaPath(s.file):bookRoot+'assets/'+(s.vocal&&studio.has(s.id)?'vocals':instruments[edition]?edition:'music')+'/'+s.id+'.mp3'
  const links=s=>s.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noreferrer noopener">${label} ${icon('arrow',15)}</a>`).join('')
  function updateMode(){
    el('.gramStation span').textContent=queueCuts&&!follow?(themesById.get(station)?.label||'曲库')+' · '+queueCuts.length+' 首':themesById.get(station)?.label||'全曲库'
    el('[data-tune=follow]').setAttribute('aria-pressed',String(follow))
    el('[data-tune=follow]').title=follow?'关闭跟随，换章时保留曲目':'恢复跟随当前章节'
    for(const b of box.querySelectorAll('[data-disc]'))
      b.setAttribute('aria-pressed',String(b.dataset.disc===now().id&&(!b.dataset.mix||b.dataset.mix===edition)))
    for(const b of list.querySelectorAll('[data-song]'))
      b.setAttribute('aria-pressed',String(b.dataset.root===parentOf(now().id)))
  }
  const isPress=()=>scope==='点唱'
  const discMessage=el('.gramImportStatus')
  const picker=el('[data-disc-file]')
  const trayButton=el('[data-discs]')
  const discKey='reader.pressings.1'
  const pressVersion=(id,label,version='')=>`<button type="button" data-disc="${id}" data-mix="${version}">${label}</button>`
  function companions(s){
    const partner=el('.gramCompanion')
    const entry=recordByKey(s.press)
    const buttons=[]
    if(entry?.key==='comrades'&&baseDisc(entry)?.vocal)buttons.push(pressVersion('comrades','学院合唱 1:51 ↗','vocal'))
    else if(entry?.base)buttons.push(pressVersion(entry.base,entry.relation?entry.relation+' · '+baseDisc(entry).title:'另听站内版 ↗'))
    for(const d of allEntries)if(d.base===s.id&&installed.has(d.key))
      buttons.push(pressVersion(pressId(d.key),d.relation?d.title:installed.get(d.key).takeLabel+' ↗'))
    partner.innerHTML=buttons.join('')
    partner.hidden=!buttons.length
  }
  function renderDiscs(rows){
    const n=rows.filter(d=>installed.has(d.key)||d.bundled).length+rows.filter(d=>d.key==='comrades'&&baseDisc(d)?.vocal).length+extraPressings.filter(a=>rows.some(d=>d.key===a.from)).length
    el('.gramCount').textContent=rows.length+' 条 · 原声 '+n
    list.innerHTML='<div class="gramPress">'+rows.map(d=>{
      const source=installed.get(d.key),base=baseDisc(d)
      const picks=[]
      if(d.key==='comrades'&&base.vocal)picks.push(pressVersion('comrades','▶ 学院合唱 '+clock(base.length),'vocal'))
      if(source)picks.push(pressVersion(source.id,'▶ '+source.takeLabel+' '+clock(source.length)))
      const alt=extraPressings.find(a=>a.from===d.key)
      if(alt)picks.push(pressVersion(pressId(alt.key),'▶ '+'旧藏另版'+' '+clock(alt.length),'local'))
      if(base){
        const hint=d.relation||'站内'
        if(base.vocal&&d.key!=='comrades')picks.push(pressVersion(d.base,d.bundled?'▶ '+base.vocal+' '+clock(base.length):d.key==='partisan'?'电影原声节选':hint+'原声','vocal'))
        if(accordion.has(d.base))picks.push(pressVersion(d.base,'手风琴','accordion'))
        if(hasPiano(base))picks.push(pressVersion(d.base,'钢琴','piano'),pressVersion(d.base,'合奏','mix'))
      }
      const url=d.url||base?.links?.[0]?.[1]
      const info=url?`<a href="${url}" rel="noopener noreferrer" target="_blank">资料 ↗</a>`:''
      const local=source?.file.startsWith('blob:')
      const manage=d.bundled?'':source?(local?`<button data-remove="${d.key}" type="button">移除</button>`:''):
        `<button data-import="${d.key}" type="button" aria-label="导入${d.title}">＋ 导入</button>`
      return `<article data-entry="${d.key}">
        <header><h4>${d.title}</h4>${manage}</header>
        <div lang="und">${d.ru}</div>
        <details><summary>${d.artist}</summary><p>${d.detail} ${info}</p></details>
        ${alt?'<p>另版 · '+alt.artist+'，与点唱版本分列</p>':''}
        ${d.relation?`<p>${d.relation} · ${base.title}</p>`:''}
        ${picks.length?`<div class="gramPicks">${picks.join('')}</div>`:'<p>待导入录音</p>'}
      </article>`
    }).join('')+'</div>'
    if(!rows.length)list.innerHTML='<div class="gramEmpty">点唱单里没有这个曲名。返回曲库可搜索所有歌曲。</div>'
    list.scrollTop=0
    updateMode()
  }
  function refreshDiscs(){
    el('#gramTitle span').textContent='· '+workIndex().size+' 首'
    themesById.get('点唱').ids=discIndex.flatMap(d=>[
      ...(d.bundled?[d.base]:d.key==='comrades'?['comrades']:[]),
      ...(installed.has(d.key)?[pressId(d.key)]:[]),
      ...extraPressings.filter(a=>a.from===d.key).map(a=>pressId(a.key))
    ])
    if(station==='点唱'&&!installed.size)station=''
    companions(now())
    if(box.open&&scope!=='voices'){
      const top=list.scrollTop
      browse()
      list.scrollTop=top
    }
  }
  // Keep the Blob on this origin. No file names, file contents or paths
  // are forwarded to the server, analytics, the service worker or the DOM.
  function localDB(action){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(discKey,1)
      request.onupgradeneeded=()=>request.result.createObjectStore('records',{keyPath:'key'})
      request.onerror=()=>reject(request.error)
      request.onsuccess=()=>{
        const db=request.result,tx=db.transaction('records','readwrite')
        const op=action(tx.objectStore('records'))
        tx.oncomplete=()=>{db.close();resolve(op.result)}
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    })
  }
  async function loadDiscs(){
    try{
      if(!localStorage.getItem(discKey))return
      for(const {key,data,length} of await localDB(store=>store.getAll())){
        const d=recordByKey(key)
        if(!d||d.bundled||installed.has(key)||!(data instanceof Blob)||!(length>0&&isFinite(length)))continue
        registerDisc(d,URL.createObjectURL(data),length,data)
        installed.get(key).saved=true
      }
      refreshDiscs()
    }catch{discMessage.textContent='无法读取浏览器中的唱片。可以重新选择文件。'}
  }
  function probe(file){
    return new Promise((resolve,reject)=>{
      const test=new Audio()
      const stop=()=>{clearTimeout(timeout);test.onerror=test.onloadedmetadata=null;test.removeAttribute('src');test.load()}
      const error=()=>{stop();reject(Error('不能读取这份音频。请换用可播放的 MP3、M4A 或 WAV。'))}
      const timeout=setTimeout(error,12000)
      test.onerror=error
      test.onloadedmetadata=()=>{
        const length=Math.round(test.duration)
        if(!Number.isFinite(length)||length<1)return error()
        stop();resolve(length)
      }
      test.preload='metadata'
      test.src=file
    })
  }
  picker.addEventListener('change',async()=>{
    const data=picker.files[0],d=recordByKey(picker.dataset.key)
    picker.value=''
    if(!d||d.bundled||!data||installed.has(d.key))return
    const file=URL.createObjectURL(data)
    discMessage.textContent='正在读取本机音频…'
    try{
      const length=await probe(file)
      if(installed.has(d.key)){URL.revokeObjectURL(file);return}
      registerDisc(d,file,length,data)
      refreshDiscs()
      try{
        localStorage.setItem(discKey,'1')
        await localDB(store=>store.put({key:d.key,data,length}))
        installed.get(d.key).saved=true
        discMessage.textContent='《'+d.title+'》已保存到本机浏览器。'
      }catch{discMessage.textContent='存储空间或权限不足，本次打开期间可听。'}
    }catch(e){URL.revokeObjectURL(file);discMessage.textContent=e.message}
  })
  async function removeDisc(key){
    const source=installed.get(key)
    if(!source?.file.startsWith('blob:'))return
    try{if(source.saved)await localDB(store=>store.delete(key))}
    catch{discMessage.textContent='无法清理浏览器存储。请检查存储权限。';return}
    const gone=localIndex(source.id)
    if(gone<baseCount)return
    if(index===gone)select(opening,false)
    if(index>gone)index--
    songs.splice(gone,1)
    installed.delete(key)
    URL.revokeObjectURL(source.file)
    refreshDiscs()
    save()
    discMessage.textContent='已从唱片机移除，原文件保留在设备上。'
  }
  function pressAction(b){
    if(b.hasAttribute('data-room')){
      const full=box.classList.toggle('grRoomy')
      b.setAttribute('aria-pressed',String(full));b.textContent=full?'显示唱片':'展开曲库'
      if(!full)followSong()
      return true
    }
    if(b.hasAttribute('data-topic')){
      const key=b.dataset.topic
      if(key==='本章')choose.value=''
      filter(key)
      el('[data-topic="'+key+'"]')?.focus({preventScroll:true})
      return true
    }
    if(b.hasAttribute('data-play-all')){
      if(!shown.length)return true
      mode=2;modeText()
      const t=shown[0].take
      if(t.id===now().id&&t.v===edition){pause();position=0;if(loaded)audio.currentTime=0}
      startShelf(t.id,t.v);list.scrollTop=0
      return true
    }
    if(b.hasAttribute('data-reset-format')){choose.value='';browse();return true}
    if(b.hasAttribute('data-find-disc')){const q=search.value;filter('点唱');search.value=q;browse();return true}
    if(b.dataset.reveal){
      const root=b.dataset.reveal
      openRow=openRow===root?'':root
      showAgain()
      const toggle=list.querySelector('[data-reveal="'+root+'"]')
      if(toggle){
        toggle.focus({preventScroll:true})
        const row=toggle.closest('article')
        const rect=row.getBoundingClientRect(),outer=list.getBoundingClientRect()
        if(rect.bottom>outer.bottom)list.scrollTop+=rect.bottom-outer.bottom+3
        if(rect.top<outer.top)list.scrollTop+=rect.top-outer.top
      }
      return true
    }
    if(b.hasAttribute('data-discs')){
      filter(isPress()?lastScope:'点唱')
      if(isPress())el('.gramFilter').scrollIntoView({block:'nearest'})
      return true
    }
    if(b.dataset.import){
      picker.dataset.key=b.dataset.import
      picker.click()
      return true
    }
    if(b.dataset.remove){removeDisc(b.dataset.remove);return true}
    if(!b.dataset.disc)return false
    const i=localIndex(b.dataset.disc)
    if(i<0)return true
    const s=songs[i],v=b.dataset.mix||preferred(s,'')
    if(!supported(s,v))return true
    if(!isPress()&&scope!=='voices'&&(b.closest('.grAlternates')||b.closest('.gramCompanion'))){startShelf(s.id,v,!!b.closest('.grAlternates'));return true}
    queueCuts=null
    follow=false
    station=s.press||isPress()&&s.id==='comrades'?'点唱':v==='accordion'?'手风琴':v==='piano'||v==='mix'?'MIDI':v==='vocal'&&themesById.get('演唱').ids.includes(s.id)?'演唱':s.era||''
    if(i===index&&v===edition){if(!isOn())start();else pause()}
    else select(i,true,true,v)
    updateMode()
    box.scrollTop=0
    play.focus({preventScroll:true})
    return true
  }

  // One row per work. Keep each recording's duration, cues and download independent.
  const parentOf=id=>{
    if(id==='internationale-strings')return 'internationale'
    const s=songs[localIndex(id)]
    const d=s?.press&&recordByKey(s.press)
    return d?.base&&(!d.relation||d.key==='partisan')?d.base:id
  }
  const shelves=shelfThemes.map(([key,label,ids])=>({key,label,ids:ids.split(' ')}))
  const chaptersById=new Map(shelves.flatMap(g=>g.ids.map(id=>[id,g])))
  const shelfOf=id=>chaptersById.get(parentOf(id))?.key||'自选'
  const topicBar=el('.gramTopics'),allPlay=el('[data-play-all]')
  if(matchMedia('(max-height:690px) and (max-width:819px)').matches){
    box.classList.add('grRoomy');el('[data-room]').textContent='显示唱片';el('[data-room]').setAttribute('aria-pressed','true')
  }
  const topicLabels=[['','全部'],['新入藏','新入藏'],['革命','革命'],['内战','内战'],['建设','建设'],['卫国战争','卫国战争'],['青春','青春'],['战后','战后'],['国际','国际'],['民歌','民歌']]
  const flavor={vocal:'原声录音',piano:'钢琴',accordion:'手风琴',mix:'器乐合奏'}
  const fmtKey={MIDI:'mix',手风琴:'accordion',演唱:'vocal'}
  const topicName=k=>k==='本章'&&chapterNow?'本章选曲':themesById.get(k)?.label||'全部曲目'
  const normText=v=>normal(String(v||'')).replace(/[.:！?，。·/]/g,'')
  const aliases={
    'legend':'苏军之歌 红旗歌舞团 苏联军队之歌',
    'valleys':"Russian Partisan’s Song Russian Partisan's Song 俄国游击队之歌 俄罗斯游击队 穿过高山越过平原 山谷 山岗 远东游击队 远东游击队之歌",
    'internationale':'国际歌 弦乐版 L’Internationale','red-army':'红军最强大 白军黑男爵','press-kirichek':'哥萨克之歌 哥萨克歌曲 Cossack',
    'victory':'胜利日合唱 ДЕНЬ ПОБЕДЫ','eh':'哎多么好 嗨多么好','yablochko':'苹果 小苹果',
    'shchors':'肖尔斯之歌 Щорс','guard':'青年近卫军 Молодая гвардия','beautiful-future':'最美好的前程 最美好的前途'
  }
  const favoriteTake={'eh':'press-good','shchors':'press-reizen'}
  const toTime=s=>s>=3600?Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(Math.floor(s)%60).padStart(2,'0'):clock(s)
  const versionInfo=(s,v)=>{
    const info=editionInfo(s,v)
    const badge=v==='local'?s.takeLabel:v==='vocal'?(s.takeLabel||s.vocal||'录音'):s.id==='internationale-strings'&&v==='mix'?'弦乐版':v==='mix'?(hasPiano(s)?'器乐合奏':'器乐'):flavor[v]
    return {id:s.id,v,info,badge,tone:v==='vocal'||v==='local'?'vocal':v}
  }
  const workIndex=()=>{
    const groups=new Map()
    for(const s of songs){
      const root=parentOf(s.id),primary=songs[localIndex(root)]
      if(!primary)continue
      if(!groups.has(root))groups.set(root,{id:root,main:primary,takes:[],meta:[primary.title,aliases[root],topicName(shelfOf(root))]})
      const w=groups.get(root)
      w.meta.push(s.ru,s.alias,s.credit,s.title,s.year,s.vocal,s.takeLabel)
      const choices=s.press?['local']:['vocal','accordion','piano','mix'].filter(v=>supported(s,v))
      for(const v of choices)w.takes.push(versionInfo(s,v))
    }
    for(const d of discIndex){
      const w=d.base&&groups.get(d.base)
      if(w&&(!d.relation||d.key==='partisan'))w.meta.push(d.title,d.alias,d.ru)
    }
    for(const w of groups.values()){
      const key=favoriteTake[w.id]
      const rank=t=>t.id===key?0:t.id===w.id&&t.v==='vocal'?1:t.v==='local'?2:t.v==='mix'?3:t.v==='accordion'?4:5
      w.takes.sort((a,b)=>rank(a)-rank(b))
      w.text=normText(w.meta.join(' '))
    }
    return groups
  }
  const selection=new Map()
  let shown=[],queueCuts=null,lastScope='',lastFormat='',openRow=''
  const currentFormat=()=>choose.value
  function chooseTake(w,allowed,q,group){
    const current=selection.get(w.id)
    if(group==='本章'&&chapterNow&&!currentFormat()){
      const cut=chapterNow.cuts.find(c=>c.root===w.id)
      const specific=allowed.find(t=>t.id===cut?.id&&t.v===cut.v)
      if(specific)return specific
    }
    if(q){
      const named=allowed.find(t=>normText(t.info.credit+' '+t.info.takeLabel+' '+t.info.ru+' '+t.badge).includes(q))
      if(named)return named
    }
    if(group!=='新入藏'&&current){
      const match=allowed.find(t=>t.id===current.id&&t.v===current.v)
      if(match)return match
    }
    if(group!=='新入藏'&&!currentFormat()&&!favoriteTake[w.id]){
      const match=allowed.find(t=>t.id===w.id&&t.v===preferred(w.main,group))
      if(match)return match
    }
    return allowed[0]
  }
  function makeRows(groups,topic,style,query){
    const found=[]
    const ids=topic==='本章'&&chapterNow?chapterNow.cuts.map(c=>c.root):topic==='新入藏'?newTitles:topic==='自选'?[...groups.keys()].filter(k=>!chaptersById.has(k)):shelves.find(s=>s.key===topic)?.ids||[...chaptersById.keys(),...[...groups.keys()].filter(k=>!chaptersById.has(k))]
    for(const id of ids){
      const w=groups.get(id)
      if(!w)continue
      const allowed=w.takes.filter(t=>!style||t.tone===style)
      if(!allowed.length)continue
      if(query&&!w.text.includes(query)&&!w.takes.some(t=>normText(t.badge).includes(query)))continue
      const take=chooseTake(w,allowed,query,topic)
      found.push({w,take})
    }
    if(query)found.sort((a,b)=>Number([b.w.main.ru,b.w.main.title].some(s=>normText(s)===query))-Number([a.w.main.ru,a.w.main.title].some(s=>normText(s)===query)))
    return found
  }
  const versionGroup=t=>t.tone==='vocal'?'原声':t.badge
  function line(w,take,i){
    const multiple=w.takes.length>1
    const more=multiple&&openRow===w.id
    const cur=parentOf(now().id)===w.id
    const title=w.main.title
    const label=take.id==='valleys'?'1938 年电影节选':take.info.credit.split(' · ')[0]
    const subtitle=take.tone==='vocal'?label:(w.main.ru||label)
    const summary=take.tone==='vocal'&&take.id==='press-road'?'军乐':versionGroup(take)
    const picker=multiple?'<button type="button" class="grVariants" data-reveal="'+w.id+'" aria-label="选择《'+title+'》的版本" aria-expanded="'+more+'">'+w.takes.length+' 版 <i aria-hidden="true">'+(more?'−':'+')+'</i></button>':''
    const cuts=more?'<div class="grAlternates" role="group" aria-label="选择播放版本">'+w.takes.map(t=>pressVersion(t.id,t.badge+' '+clock(t.info.length),t.v)).join('')+'</div>':''
    return '<article class="grRow" data-work="'+w.id+'"><div class="grLine"><button type="button" class="grTrack" data-song="'+localIndex(take.id)+'" data-root="'+w.id+'" data-play-cut="'+take.v+'" aria-pressed="'+cur+'" aria-label="播放《'+title+'》'+take.badge+'"><span class="grNumber">'+String(i+1).padStart(2,'0')+'</span><span class="grWord"><b>'+title+'</b><small><em>'+summary+'</em>'+subtitle+'</small></span><span class="grLength">'+clock(take.info.length)+'</span></button>'+picker+'</div>'+cuts+'</article>'
  }
  function browse(){
    if(scope==='本章'&&!chapterNow)scope=''
    const special=scope==='voices'||isPress()
    const ch=el('.gramChapter')
    ch.hidden=!chapterNow||special||!!search.value
    if(chapterNow&&!ch.hidden){
      ch.setAttribute('aria-pressed',String(scope==='本章'))
      ch.innerHTML='<b>'+(bookRoot?'对应主线 · ':'')+(chapterNow.n===58?'终章':'第 '+chapterNow.n+' 章')+'配乐</b><span>'+chapterNow.label+'</span>'
    }
    const groups=workIndex()
    el('#gramTitle span').textContent='· '+groups.size+' 首'
    trayButton.textContent=isPress()?'返回曲库':'唱片对照'
    trayButton.setAttribute('aria-pressed',String(isPress()))
    el('.gramFooter [data-tune=voices]').setAttribute('aria-pressed',String(scope==='voices'))
    discMessage.hidden=!isPress()
    choose.hidden=special
    search.hidden=scope==='voices'
    topicBar.hidden=special
    allPlay.hidden=special
    el('.gramFilter').hidden=scope==='voices'
    box.classList.toggle('grCompare',isPress())
    box.classList.toggle('grVoices',scope==='voices')
    if(scope==='voices'){
      el('.gramCount').textContent='人物原声 · 录音、节选与译注'
      list.innerHTML=historyVoices.render('archive')
      list.scrollTop=0
      return
    }
    const q=normText(search.value)
    if(isPress()){
      search.placeholder='查唱片、演出者与其他版本'
      renderDiscs(discIndex.filter(d=>normText([d.title,d.ru,d.alias,d.artist].join(' ')).includes(q)))
      return
    }
    search.placeholder='搜全库 · 歌名或演唱者'
    const style=currentFormat()
    const topic=q?'':scope
    const topics=topicLabels.filter(([key])=>key!=='新入藏'||newTitles.length)
    if([...groups.keys()].some(k=>!chaptersById.has(k)))topics.push(['自选','自选'])
    topicBar.innerHTML=topics.map(([key,label])=>'<button type="button" data-topic="'+key+'" aria-pressed="'+(topic===key)+'">'+label+'</button>').join('')
    shown=makeRows(groups,topic,style,q)
    const n=shown.length
    const secs=shown.reduce((sum,r)=>sum+r.take.info.length,0)
    el('.gramCount').textContent=(q?'搜索结果':topicName(topic))+' · '+n+' 首'+(n?'  /  '+toTime(secs):'')
    allPlay.hidden=!n
    let html='',last=''
    shown.forEach(({w,take},i)=>{
      const g=shelfOf(w.id)
      if(!topic&&!q&&last!==g){
        last=g
        html+='<h4 class="grDivider">'+topicName(g)+'<small>'+shown.filter(row=>shelfOf(row.w.id)===g).length+' 首</small></h4>'
      }
      html+=line(w,take,i)
    })
    const other=q?discIndex.filter(d=>normText([d.title,d.ru,d.alias,d.artist].join(' ')).includes(q)):[]
    if(!n)html='<div class="gramEmpty">没有匹配的曲目。'+(style?'<button type="button" data-reset-format>查看全部版本</button>':'')+'</div>'
    if(q&&other.length&&!n)html+='<button class="grMissing" type="button" data-find-disc>查看唱片对照 · '+other.length+' 条</button>'
    list.innerHTML=html
    list.scrollTop=0
    updateMode()
  }
  function showAgain(){
    const pos=list.scrollTop
    browse()
    list.scrollTop=pos
  }
  function filter(next){
    box.classList.remove('grSearching')
    if(scope==='voices'&&next!==scope)historyVoices.release()
    if(next==='voices'||next==='点唱'){if(!isPress()&&scope!=='voices'){lastScope=scope;lastFormat=choose.value}}
    else if(fmtKey[next]){choose.value=fmtKey[next];next=''}
    else if(isPress()||scope==='voices'){choose.value=lastFormat}
    scope=next
    openRow=''
    discMessage.textContent=isPress()?'按唱片核对版本。可播放的曲目都已列入曲库。':''
    search.value=''
    browse()
  }
  choose.addEventListener('change',()=>{openRow='';browse()})
  search.addEventListener('input',()=>{openRow='';browse()})
  search.addEventListener('focus',()=>box.classList.add('grSearching'))
  // Keep the hit target still between touch-down, input blur and click.
  let shelfTouch=false
  box.addEventListener('pointerdown',e=>{shelfTouch=!!e.target.closest('.gramList,.gramTotals,.gramFilter,.gramFooter')},true)
  box.addEventListener('pointercancel',()=>{shelfTouch=false})
  search.addEventListener('blur',()=>{if(!shelfTouch)box.classList.remove('grSearching')})
  box.addEventListener('click',e=>{
    shelfTouch=false
    if(!e.target.closest('.gramFind'))box.classList.remove('grSearching')
  })
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();box.classList.remove('grSearching');search.blur()}})
  function startShelf(id,v,resetList=true){
    const i=localIndex(id),root=parentOf(id)
    if(i<0||!supported(songs[i],v))return
    if(resetList&&shown.some(row=>row.w.id===root)){
      queueCuts=shown.map(({w,take})=>({root:w.id,id:take.id,v:take.v}))
      station=search.value?'':scope
    }
    follow=false
    const choice={id,v}
    selection.set(root,choice)
    const row=queueCuts?.find(c=>c.root===root)
    if(row)Object.assign(row,choice)
    if(i===index&&v===edition){if(!isOn())start();else pause()}
    else select(i,true,true,v)
    if(!isPress()&&scope!=='voices')showAgain()
    updateMode()
    play.focus({preventScroll:true})
    box.scrollTop=0
  }
  function playAdjacent(dir,auto){
    if(!queueCuts?.length)return false
    const k=queueCuts.findIndex(c=>c.root===parentOf(now().id))
    if(k<0)return false
    for(let n=1;n<=queueCuts.length;n++){
      const c=queueCuts[(k+dir*n+queueCuts.length)%queueCuts.length]
      const i=localIndex(c.id)
      if(i<0||(auto&&skipInBackground.has(c.id)&&queueCuts.length>1))continue
      if(i===index&&edition===c.v){position=0;if(loaded)audio.currentTime=0;if(isOn())start();return true}
      select(i,isOn(),true,c.v)
      return true
    }
    return false
  }
  function showSong(){
    const s=now()
    companions(s)
    el('.gramDisc i').textContent=s.cover
    el('h3').textContent=s.title
    const original=el('.gramNow p[lang]')
    original.lang=s.lang||'ru'
    original.textContent=s.ru
    const download=el('.gramDownload')
    download.setAttribute('href',songFile(s))
    const instrument=instruments[edition]
    const extension=s.ext||'mp3'
    download.lastChild.textContent=extension==='audio'?'音频':extension.toUpperCase()
    download.download=s.title+(s.takeLabel?'（'+s.takeLabel+'）':s.vocal?'（'+s.vocal+'）':instrument?'（'+instrument+'独奏）':'')+'.'+extension
    download.setAttribute('aria-label','下载当前版本 '+download.download)
    const editions=el('.gramEditions')
    const version=(id,label)=>`<button type="button" data-version="${id}" aria-pressed="${id===edition}">${label}</button>`
    const both=studio.has(s.id)
    const picks=[]
    const recording=songs[index]
    if(s.id==='internationale-strings')picks.push(version('record-intro','影视原声'))
    if(both)picks.push(version('vocal',/电影|电视|纪录片/.test(recording.vocal)?'<span><span class="gramPrefix">影视</span>原声</span>':'演唱'))
    if(both||hasPiano(s))picks.push(version('mix',hasPiano(s)?'<span><span class="gramPrefix">MIDI </span>合奏</span>':'器乐'))
    for(const [id,label] of Object.entries(instruments))
      if(supported(recording,id))picks.push(version(id,label))
    editions.innerHTML=picks.join('')||(s.id==='internationale'?'<button type="button" data-version="solo-intro">听钢琴版 →</button>':s.takeLabel||s.vocal||'器乐录音')
    const brief=s.credit.split(/\s+·\s+/)[0]
    const tip=el('.gramEditionTip')
    tip.hidden=!both
    if(both){
      if(manualOnly.has(s.id))tip.textContent=recording.year+' · 演唱仅供手动选听'
      else if(s.vocal)tip.textContent=recording.vocal+' · 切到器乐将从头播放'
      else if(s.id==='nightingales')tip.textContent='另可听 1982 年电视演唱选段，转录有轻微杂音'
      else if(s.id==='kalinka')tip.textContent='1931 年男低音录音有沙声，默认播放合成器版'
      else tip.textContent='可选听'+(recording.year||'')+' · '+recording.vocal
    }
    const year=s.year?s.year+'　·　':''
    el('.gramCredit').textContent=(s.accordion?'':year)+(edition==='piano'?'钢琴独奏':brief)
    el('.gramSource').textContent=(s.accordion?year:'')+s.credit+(edition==='piano'?'。正在播放钢琴独奏，下文的乐器说明对应合奏版。':'')
    el('.gramStory summary').textContent=s.question
    el('.gramStory p').textContent=s.story
    el('.gramStory p:last-of-type').textContent=s.note
    el('.gramCues').innerHTML=s.cues.map(([sec,label],i)=>{
      const caption=edition==='piano'?'选段 '+(i+1):label
      return `<button type="button" data-seconds="${sec}" aria-label="从 ${clock(sec)} 播放，${caption}">${icon('play',13)} ${clock(sec)}　${caption}</button>`
    }).join('')
    el('.gramLinks').innerHTML=links(s)
    if(s.id==='minka')el('.gramLinks').insertAdjacentHTML('beforeend','<a download="哥萨克与姑娘.mid" href="'+bookRoot+'assets/music/minka.mid">下载单旋律 MIDI ↓</a>')
    if(s.accordion)el('.gramLinks').insertAdjacentHTML('beforeend','<small>手风琴采样取自 <a href="https://freepats.zenvoid.org/Organ/accordion.html" target="_blank" rel="noreferrer noopener">FreePats · Button Accordion HN</a>。Jeff Stauffer 录制 Hohner 按钮手风琴，michael02022 制作音色库（CC0）。</small>')
    else if(!s.vocal&&hasPiano(s))el('.gramLinks').insertAdjacentHTML('beforeend','<small>钢琴采样由 Alexander Holm 录制，取自 <a href="https://github.com/sfzinstruments/SalamanderGrandPiano" target="_blank" rel="noreferrer noopener">Salamander Grand Piano V3</a>。本站重新调音和编配，采样采用 <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer noopener">CC BY 3.0</a> 许可。</small>')
    updateMode()
    error.textContent=''
    refreshTime()
  }
  let seeking=false
  function refreshTime(){
    if(seeking)return
    const d=loaded&&isFinite(audio.duration)?audio.duration:now().length
    const t=elapsed()
    range.max=Math.ceil(d)
    range.value=Math.floor(t)
    range.setAttribute('aria-valuetext',clock(t)+'，共 '+clock(Math.round(d)))
    range.style.setProperty('--gram-fill',Math.min(100,t/d*100)+'%')
    el('.gramSeek span').textContent=clock(t)
    el('.gramSeek span:last-child').textContent=clock(Math.round(d))
    if(Math.floor(t)!==checkpoint){checkpoint=Math.floor(t);save()}
  }
  function headers(){
    const playing=isOn()&&!audio.paused&&!audio.ended
    for(const b of document.querySelectorAll('[data-action="music"],[data-book-tool="music"]')){
      b.classList.toggle('playing',playing)
      b.classList.toggle('played',playing)
      b.setAttribute('aria-label',playing?'正在播放，'+now().title+'，打开音乐':'打开唱片机')
    }
  }
  function paint(){
    const playing=isOn()&&!audio.paused&&!audio.ended
    const label=isOn()?'暂停':intent==='paused'&&elapsed()>0?'续播':'播放'
    const version=now().takeLabel||now().vocal||instruments[edition]
    const text=label+'《'+now().title+'》'+(version?' · '+version:'')
    play.setAttribute('aria-label',isOn()?'暂停':'播放')
    play.title=play.getAttribute('aria-label')
    play.innerHTML=icon(isOn()?'pause':'play',22)
    box.classList.toggle('isPlaying',playing)
    mini.hidden=intent==='closed'
    mini.classList.toggle('isBlocked',intent==='blocked')
    mini.classList.toggle('isPlaying',playing)
    transport.setAttribute('aria-label',text+(audio.muted?'，当前静音':''))
    transport.querySelector('i').innerHTML=icon(isOn()?'pause':'play',15)
    transport.querySelector('span').textContent=text
    mini.querySelector('[data-tune=expand]').innerHTML=icon(audio.muted?'mute':'speaker',16)+' 唱片机'
    headers()
    save()
  }
  function modeText(){
    el('[data-tune="mode"] span').textContent=modes[mode]
    el('[data-tune="mode"]').setAttribute('aria-label',modes[mode]+'，切换为'+modes[(mode+1)%modes.length])
  }
  function levelText(){
    const muted=audio.muted||audio.volume===0
    const label=muted?'恢复音量':'静音'
    levelBar.value=muted?0:Math.round(100*audio.volume)
    levelBar.style.setProperty('--gram-fill',levelBar.value+'%')
    levelBar.setAttribute('aria-valuetext',levelBar.value+'%')
    speaker.setAttribute('aria-label',label)
    speaker.title=label
    speaker.innerHTML=icon(muted?'mute':'speaker',18)
  }
  function followSong(){
    if(!box.open||list.clientHeight>=list.scrollHeight)return
    const b=list.querySelector('[data-song][aria-pressed=true]')||list.querySelector('[data-disc][aria-pressed=true]')
    if(!b)return
    const row=b.getBoundingClientRect(),view=list.getBoundingClientRect()
    if(row.top<view.top||row.bottom>view.bottom)list.scrollTop+=(row.top-view.top)-(view.height-row.height)/2
  }
  function open(target){
    if(typeof target==='string')target=songs.findIndex(song=>song.id===target)
    if(Number.isInteger(target)&&songs[target]){
      follow=false
      queueCuts=null;choose.value='';station=shelfOf(songs[target].id)
      select(target,false,target===index&&preferred(songs[index],station)!==edition)
    }
    filter(station)
    if(!box.isConnected)document.body.append(box)
    if(!box.open)box.showModal()
    box.scrollTop=0
    followSong()
    play.focus({preventScroll:true})
    paint()
  }
  function pause(next='paused'){
    request++
    intent=next
    audio.pause()
    paint()
  }
  function select(i,resume,reset=false,next=preferred(songs[i],station)){
    if(i===index&&!reset)return
    // Keep the score position across arrangements. A recording has its own timing.
    position=i===index&&edition!==next&&edition!=='vocal'&&next!=='vocal'?elapsed():0
    edition=next
    seeking=false
    request++
    intent='paused'
    loaded=false
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    index=i
    showSong()
    followSong()
    if(resume)start()
    else paint()
  }
  function start(){
    historyVoices.stop()
    error.textContent=''
    if(!loaded||audio.error){
      audio.src=songFile(now())
      loaded=true
      if(position)audio.currentTime=position
    }else if(audio.ended)audio.currentTime=0
    const attempt=++request
    intent='playing'
    audio.play().catch(err=>{
      if(leaving||attempt!==request)return
      if(err.name==='NotAllowedError')pause('blocked')
      else if(err.name==='AbortError')pause()
      else fail()
    })
    paint()
  }
  function fail(){
    pause()
    error.textContent='音乐文件未能打开。请检查网络或离线包，也可改听下一首。'
  }
  audio.addEventListener('error',()=>{if(!leaving&&loaded&&audio.error)fail()})
  audio.addEventListener('playing',paint)
  audio.addEventListener('pause',()=>{
    if(!leaving&&isOn()&&audio.paused&&!audio.ended)pause()
  })
  audio.addEventListener('ended',()=>{
    if(!isOn()||leaving)return
    if(mode===2)skip(1,true)
    else if(mode===1)start()
    else{position=0;audio.currentTime=0;pause();refreshTime()}
  })
  audio.addEventListener('loadedmetadata',refreshTime)
  audio.addEventListener('timeupdate',refreshTime)
  audio.addEventListener('volumechange',()=>{levelText();paint()})
  range.addEventListener('input',()=>{
    seeking=true
    el('.gramSeek span').textContent=clock(+range.value)
    range.style.setProperty('--gram-fill',100*range.value/range.max+'%')
    range.setAttribute('aria-valuetext',clock(+range.value))
  })
  range.addEventListener('pointercancel',()=>{seeking=false;refreshTime()})
  range.addEventListener('change',()=>{
    seeking=false
    position=+range.value
    if(loaded)audio.currentTime=Math.min(position,isFinite(audio.duration)?audio.duration:position)
    refreshTime()
  })
  levelBar.addEventListener('input',()=>{
    const value=+levelBar.value/100
    if(value)level=value
    audio.muted=!value
    audio.volume=value
    levelText()
    save()
  })
  function remember(id,next){
    if(next==='vocal'&&manualOnly.has(id))return
    preferences[id]=next
    try{localStorage.setItem(settingsKey,JSON.stringify(preferences))}catch{}
    window.dispatchEvent(new Event('musiceditionchange'))
  }
  function action(e){
    if(e.target===box){box.close();return}
    const b=e.target.closest('button')
    if(!b)return
    if(pressAction(b))return
    if(b.dataset.version){
      if(['solo-intro','record-intro'].includes(b.dataset.version)){
        const piano=b.dataset.version==='solo-intro'
        follow=false
        if(piano)remember('internationale-strings','piano')
        filter(station='革命')
        select(localIndex(piano?'internationale-strings':'internationale'),true)
        return
      }
      if(b.getAttribute('aria-pressed')==='true')return
      const next=b.dataset.version
      if(!supported(songs[index],next))return
      remember(now().id,next)
      const root=parentOf(now().id),item=queueCuts?.find(c=>c.root===root)
      selection.set(root,{id:now().id,v:next})
      if(item)Object.assign(item,{id:now().id,v:next})
      const top=list.scrollTop
      if(scope!=='voices')browse()
      select(index,isOn()||intent==='blocked',true,next)
      list.scrollTop=top
      el('[data-version="'+b.dataset.version+'"]').focus({preventScroll:true})
      return
    }
    if(b.hasAttribute('data-seconds')){
      position=+b.dataset.seconds
      if(loaded)audio.currentTime=position
      if(!isOn())start()
      refreshTime();return
    }
    if(b.hasAttribute('data-song')){
      startShelf(songs[+b.dataset.song].id,b.dataset.playCut);return
    }
    const playlist=playlists[b.dataset.tune]
    if(playlist){
      filter(scope===playlist?'':playlist)
      list.scrollIntoView({block:'nearest'})
      return
    }
    switch(b.dataset.tune){
      case 'voices':filter(scope==='voices'?lastScope:'voices');list.scrollIntoView({block:'nearest'});break
      case 'follow':
        follow=!follow
        if(follow){
          queueCuts=null;choose.value=''
          lastPage=''
          routeMusic()
          filter(station)
          followSong()
        }
        updateMode();save();break
      case 'hide':box.close();break
      case 'expand':open();break
      case 'close':pause('closed');if(box.open)box.close();break
      case 'mode':mode=(mode+1)%modes.length;modeText();save();break
      case 'speaker':
        if(audio.muted||!audio.volume){audio.muted=false;audio.volume=level}
        else audio.muted=true
        levelText();save();break
      case 'resume':
      case 'play':if(isOn())pause();else start();break
      case 'prev':skip(-1);break
      case 'next':skip(1);break
    }
  }
  box.addEventListener('close',()=>{
    if(box.open)return
    if(scope==='voices')historyVoices.release()
    box.remove()
    paint()
  })
  el('.gramStory').addEventListener('toggle',e=>{
    if(e.target.open&&box.open)el('.gramStory').scrollIntoView({block:'nearest'})
  })
  box.addEventListener('click',action)
  box.addEventListener('keydown',e=>e.stopPropagation())
  mini.addEventListener('click',action)
  function enter(){
    const resumed=restore()
    leaving=false
    routeMusic(true)
    audio.volume=level
    const deviceControls=Math.abs(audio.volume-level)>.01
    if(deviceControls&&!levelBar.hidden){
      levelBar.hidden=true
      levelBar.insertAdjacentHTML('afterend','<span>用设备调音量</span>')
    }
    // 给音频赋 src 后再等待浏览器拦截，部分手机仍会先请求整首曲目。
    const net=navigator.connection
    const deferAudio=location.protocol!=='file:'&&(window.readerNetwork?.limited||net?.saveData||/2g|3g/.test(net?.effectiveType)||net?.downlink<1.6||
      (!resumed&&navigator.getAutoplayPolicy?.('mediaelement')!=='allowed'))
    if(isOn()&&(deviceControls||deferAudio))intent='blocked'
    if(!resumed&&new URLSearchParams(location.search).get('gram')==='pressings'){
      intent='paused';index=localIndex('comrades');edition=preferred(songs[index],'');position=0;follow=false;station=''
    }
    showSong()
    modeText()
    levelText()
    if(isOn())start()
    else paint()
  }
  addEventListener('pagehide',()=>{
    save()
    leaving=true
    request++
    audio.pause()
    if(box.open)box.close()
  })
  addEventListener('pageshow',e=>{
    if(!e.persisted)return
    loaded=false
    audio.removeAttribute('src')
    audio.load()
    enter()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
  addEventListener('hashchange',()=>{if(box.open)box.close();routeMusic();headers()})
  const changed=new MutationObserver(headers)
  for(const area of document.querySelectorAll('#header,#panel,#readDock'))changed.observe(area,{childList:true,subtree:true})
  const main=document.getElementById('main')
  if(main)changed.observe(main,{childList:true})
  refreshDiscs()
  let localCopy=false
  try{localCopy=!!localStorage.getItem(discKey)}catch{}
  function welcome(){
    enter()
    if(new URLSearchParams(location.search).get('gram')==='pressings'){
      if(isOn())pause()
      open()
      filter('')
      if(!queueCuts)queueCuts=shown.map(({w,take})=>({root:w.id,id:take.id,v:take.v}))
      updateMode();followSong()
    }
  }
  if(localCopy)loadDiscs().then(welcome)
  else welcome()
  document.addEventListener('click',e=>{
    const command=e.target.closest('[data-hear],[data-records],[data-vocal-play]')
    if(!command)return
    const id=command.dataset.hear
    if(command.hasAttribute('data-vocal-play')){
      open()
      filter(fmtKey[command.dataset.vocalPlay]?command.dataset.vocalPlay:'演唱')
      if(shown.length)allPlay.click()
      return
    }
    open()
    if(command.dataset.records){choose.value='';filter(command.dataset.records);return}
    if(id==='voices'){filter('voices');list.scrollIntoView({block:'nearest'});return}
    const song=songs.find(s=>s.id===id)
    if(!song)return
    choose.value='';filter(shelfOf(id))
    startShelf(id,preferred(song,scope))
    followSong()
  })
  window.historyMusic={open,songs,catalog:songs,accordionIds,
    works(){return makeRows(workIndex(),'','','').map(({take})=>({song:take.info,index:localIndex(take.id)}))},
    defaultTrack:s=>{
      s=songs[localIndex(s.id)]||s
      const v=preferred(s,'')
      const info=editionInfo(s,v)
      return v==='piano'?{...info,credit:'钢琴独奏 · '+info.credit,piano:true}:info
    },
    pauseForVoice(){if(isOn())pause()},
    resumeAfterVoice(){if(intent==='paused'&&!leaving)start()},
    get state(){return {chapter:chapterNow?.n,program:chapterNow?.cuts.map(c=>({...c})),id:now().id,intent,level,muted:audio.muted,position:elapsed(),mode,follow,station,edition,piano:edition==='piano',accordion:edition==='accordion',vocal:!!now().vocal}}}
  window.dispatchEvent(new Event('historymusicready'))
})()
