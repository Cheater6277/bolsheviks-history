// 四卷共用同一组专题。章节插页的 section 指向母文章的证据段。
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
    <section class="streetBack"><h2>回到主线</h2>${b.traces.slice().sort((x,y)=>x.chapter-y.chapter).map(t=>{const c=chapterEntry(t.chapter);return `<a href="${nodeUrl(c)}/street-${id}">第 ${pad(c.id)} 章　${esc(c.title)}　↗</a>`}).join('')}</section>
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
