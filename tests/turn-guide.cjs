// The reading paths point to the same sections used by bookmarks, notes and the archive.
const seventh={
 number:7,series:'第七辑',first:31,volume:4,volumeName:'第四卷',chapter:36,
 title:'红军越过国境',years:'1944 — 1945',cover:'t31b',caption:'工兵口述未注明桥名。',
 intro:[
  '布达佩斯，德军仍守着一座断桥。四名苏军工兵冒险乘船去察看，带回一句话，坦克过不去，什么装备都过不去。',
  '红军一路向西，身后的桥梁、铁路和城市该交给谁？这个战场上的问题，后来摆到了雅尔塔的会议桌上。'
 ],
 routes:[
 {id:'book',label:'五篇全文',heading:'从多瑙河到柏林',lead:'按篇顺读，先跟随军队越过国境，再看进城以前许下的承诺，怎样落在一户人家的门口。',rows:[
  [31,0,'一名罗马尼亚军官已经到了自家门口，却想请一位红军工兵陪他进屋。从这次还乡读到布达佩斯被围。'],
  [32,0,'红军越过维斯瓦河，进军的速度超过了铁路修复的速度。在大军身后，还有一座孤立的要塞等着人去攻。'],
  [33,0,'雅尔塔许给波兰人一次自由选举。一批准备参加谈判的人，却在莫斯科的一座监狱里下了车。'],
  [34,0,'从奥得河畔校准炮兵和步兵的表，到让最后一批守军知道停火，命令走过的路远比地图上的箭头曲折。'],
  [35,0,'红军到来让一户犹太人结束了两年躲藏。就在同一天，柏林另一户人家有人被开枪打死。战胜国须向两户人家作怎样的交代？']
 ]},
 {id:'front',label:'战役',heading:'谁有权决定进退',lead:'从元帅请求多等五天，到平民举着劝降的口信走进火线。沿途注意每一道命令到达时，接令的人还来得及做什么。',rows:[
  [31,13,'布达佩斯城外，马利诺夫斯基向斯大林要时间。等待增援和立即突击各有代价。'],
  [32,16,'波兹南要塞拖住了进攻部队。波兰人架的桥怎样让重武器接近城堡？'],
  [33,2,'罗斯福与红军总参谋部在雅尔塔谈起铁路。前线的补给难题也决定了谁能在波兰境内调动车皮。'],
  [34,6,'泽洛高地下，炮火开始转移。步兵能不能越过自己人打出的那条火线？'],
  [34,16,'柏林卫戍司令签了字，城市各处还得有人穿过封锁，把投降的消息送到对面。']
 ]},
 {id:'home',label:'迁居',heading:'过了国境，何时才算到家',lead:'同一趟列车，在调度簿里运送劳动力，在家庭记忆中却带走了女儿。沿着五件日常物品，读战争怎样改变了人们能去的地方。',rows:[
  [31,18,'一根铁棍。特兰西瓦尼亚的多萝特娅被送往苏联，在井下学着推车。'],
  [32,11,'一辆卡车。在华沙，政府的车辆和带着家当回城的人，谁能通过河面上的检查站？'],
  [33,9,'一个炉头。从利沃夫带来的旧东西，在弗罗茨瓦夫的新厨房里派上了用场。'],
  [35,17,'一双小靴子。弟弟还赤着脚，十四岁的赫尔穆特得先说服守卫，才能走回自家的门。'],
  [35,10,'一列玩具火车。柏林的母子住在半毁的顶楼，买下了每天从窗外开过的清运车的缩影。']
 ]},
 {id:'rights',label:'政治权利',heading:'被解放的人能否另作决定',lead:'从谁任命地方官，到谁可以召集第二次会议。每一处都有人替大家说话，也有人想保留自己组织起来的权利。',rows:[
  [31,9,'南斯拉夫的地方委员会在红军进来以前已经办事。与苏军并肩作战，地方行政归谁？'],
  [33,18,'一纸安全保证使波兰地下组织的代表走出隐蔽处。保证失效后，谁有力量要求履约？'],
  [35,12,'柏林反法西斯团体主动挨户造册，军管部门却担心他们接手发粮。'],
  [34,19,'莫斯科的伤残军人拿不出原部队的证明，转而用最高统帅庆功时的祝词替自己申辩。'],
  [35,21,'复员者重新编入地方选民名册。曾经共同作战的人，还能不能作为一个团体推举自己的代表？']
 ]}
 ]
}
const eighth=require('./turn-guide8.cjs')
const overview={...require('./turn-guide9.cjs'),overview:true,series:'战后五辑通读'}
const postwar=[require('./turn-stalin.cjs'),...require('./turn-later.cjs')]
const surveySeries=i=>postwar[i-41].series+'通读篇'
const pad=n=>String(n).padStart(2,'0')
function renderGuide(config,generate,stories,css,photo,h,passages){
 const {number,series,volume,volumeName,chapter,title,years,cover,caption,intro,routes}=config
 const page=config.overview?'overview.html':'guide'+number+'.html'
 const articles=new Map(stories.map(article=>[article.i,article]))
 const destinations=[['overview.html','战后五辑通读',overview.title],...postwar.map(p=>['guide'+p.number+'.html',p.series,p.title])]
 const jump=number<9?'':'<div class="postwar" role="navigation" aria-label="战后五辑导读">'+destinations.map(([href,label,desc])=>
  '<a href="'+href+'" aria-label="'+h(label)+' · '+h(desc)+'" title="'+h(desc)+'"'+(href===page?' aria-current="page"':'')+'>'+h(label)+'</a>').join('')+'</div>'
 const archive=config.overview?'archive.html':'archive.html#set'+number
 const research=config.overview?'<a href="archive.html">全书史料索引 ↗</a>':'<a href="archive.html#voices'+number+'">亲历者证言 ↗</a><a href="'+archive+'">本辑史料索引 ↗</a>'
 const mainLinks=(config.volumes||[[volume,volumeName+'首页']]).map(([no,label,title])=>
  '<a href="../../volume-'+no+'.html"'+(title?' aria-label="'+h(label)+' · '+h(title)+'首页"':'')+'>'+h(label)+'</a>').join('')
 const picture=photo(cover)
 const hero=caption?picture.replace('</figcaption>','<p>'+h(caption)+'</p></figcaption>'):picture
 const choices=routes.map(({id,label})=>'<a href="#'+id+'">'+label+'</a>').join('')
 const panes=routes.map(({id,heading,lead,rows})=>{
  const stops=rows.map(([part,target,note])=>{
   const article=articles.get(part)
   let no=target
   if(typeof target==='string'){
    const matches=article?.sections.filter(s=>s.name.includes(target))
    if(matches?.length!==1)throw Error('导读章节标题缺失或重复 '+part+' / '+target)
    no=article.sections.indexOf(matches[0])+1
   }
   const s=no?article?.sections[no-1]:null
   if(!article||(no&&!s))throw Error('导读所指的原文缺失 '+part+' / '+no)
   const title=no?s.name:article.title
   const url=part+'.html'+(no?'#s'+no:'')
   return {part,no,note,title,url,time:Math.ceil((s?s.size:article.words)/300)}
  })
  const items=stops.map(({part,no,note,title,url,time},j)=>{
   if(no&&!config.overview){
    const next=stops[j+1]
    if(passages.has(url))throw Error('选读重复 '+url)
    const forward=next?'<a href="'+next.url+'">接读　'+h(next.title)+' →</a>':''
    passages.set(url,'<details class="pathway"><summary>选读　'+h(heading)+'　·　'+(j+1)+' / '+stops.length+'</summary>'+forward+'<a href="'+page+'#'+id+'">返回'+h(series)+'导读 ↗</a></details>')
   }
   const survey=part>=41&&part<=45, displayed=part>=900?5*(Math.floor(part/100)-1)+part%100:part
   const label=survey?surveySeries(part):'第 '+displayed+' 篇'
   const source=no?label+'　·　第 '+no+' 节':(survey?label+'　·　':'')+articles.get(part).date
   return '<li><a href="'+url+'"><i>'+pad(no||survey?j+1:displayed)+'</i><div><small>'+h(source)+'　/ <span>约 '+time+' 分钟</span></small><h3>'+h(title)+'</h3><p>'+h(note)+'</p></div><b aria-hidden="true">↗</b></a></li>'
  }).join('')
  return '<section id="'+id+'"><div class="intro"><h2>'+h(heading)+'</h2><p>'+h(lead)+'</p></div><ol>'+items+'</ol></section>'
 }).join('')
 generate('data/turn/'+page,`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(title)} · ${h(series)}导读 · 布尔什维克</title><link rel="icon" href="../../assets/star.svg">
<style>${css}
main{max-width:1040px}.front{padding:40px 0 32px;gap:32px}.front h1{font-size:clamp(36px,5vw,64px);margin:10px 0 16px}
.front .hero img{height:auto;max-height:330px}.front>div>p{font:var(--font)/1.85 var(--serif)}.front small{letter-spacing:.08em}
.front>div>p+p{margin-top:.6em}.hero figcaption p{line-height:1.58}.hero figcaption{font-size:12px}${config.portrait?'\n.front .hero img{object-fit:contain;height:auto;max-height:348px}.front .hero{max-width:340px;justify-self:center}':''}
@media(prefers-reduced-motion:no-preference){section:not([hidden]){animation:reveal .16s ease-out}@keyframes reveal{from{opacity:.64;transform:translateY(4px)}to{opacity:1;transform:none}}}
nav{display:flex;scroll-margin-top:0;gap:4%;margin-bottom:10px;border-bottom:1px solid var(--rule)}
nav a{padding:16px 3px 14px;min-width:44px;text-align:center;font-weight:bold;border-bottom:3px solid transparent}
nav a[aria-current]{border-color:currentColor}
.postwar{display:flex;align-items:center;gap:1.6em;border-bottom:1px solid var(--rule);font-size:14px}
.postwar a{display:flex;align-items:center;min-height:44px;justify-content:center}
.postwar a:first-child{margin-right:auto;font-weight:bold;color:var(--red)}
.postwar a[aria-current]{box-shadow:inset 0 -2px currentColor;font-weight:bold}
@media(max-width:640px){
.postwar{display:grid;grid-template-columns:repeat(5,1fr);font-size:13px;gap:0}
.postwar a:first-child{grid-column:1/-1;margin-right:0;justify-self:start}
}
section{margin:22px auto 50px;display:grid;grid-template-columns:30% 1fr;gap:5%;align-items:start;text-align:left}
section[hidden]{display:none}.intro{position:sticky;top:94px}.intro h2{font-size:1.42em;margin:0 0 .5em;text-wrap:balance}
.intro p,li p{margin:.3em 0;font-size:.95em;line-height:1.8}
.intro p{color:var(--dim)}ol{margin:0;padding:0;list-style:none}
li{padding:0;border-bottom:1px solid var(--rule)}li a{text-decoration:none;display:grid;grid-template-columns:auto 1fr auto;gap:16px;padding:16px 0 18px}
li:first-child a{padding-top:0}li h3{line-height:1.45;font-size:1.24em;margin:.2em 0}li p{color:var(--dim)}
li small span,.hero figcaption p a{white-space:nowrap}li i{font-size:24px}li b{font:22px var(--sans)}.research{border-block:1px solid var(--rule);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.research a{padding:14px 0}footer a{display:flex;align-items:center;justify-content:center;min-height:44px;min-width:44px}
@media(max-width:760px){section{display:block;margin:18px 0 28px}.intro{position:static;margin:0 0 22px}.intro h2{font-size:1.25em}
.front{grid-template-columns:1fr;gap:16px;padding:23px 0 16px}.front .hero img{max-height:41vw}
:root{scroll-padding-top:54px}nav{font-size:14px;justify-content:space-between;gap:0}li a{gap:10px}li i{font-size:20px}li h3{font-size:1.13em}
.research{font-size:13px}li small{font-size:12px}.front h1{font-size:clamp(32px,9vw,46px)}.intro p{font-size:.9em}}
${config.portrait?`@media(max-width:760px){
.front .hero{display:grid;grid-template-columns:minmax(0,45%) minmax(0,1fr);gap:15px;align-items:center;max-width:460px;justify-self:start}
.front .hero img{max-height:none}.front figcaption{margin:0;overflow-wrap:anywhere}
.front .plateDate{display:block;margin-top:4px}.front figcaption p{margin-top:7px}
li h3{text-wrap:balance}
}`:''}
@media print{section[hidden]{display:block}nav{display:none}}
</style></head><body id="top">
<header><div><a class="logo" href="index.html"><b>★</b> 档案长篇</a><a href="../../volume-${volume}.html#chapter/${chapter}">主线 · ${chapter===58?'全书终章':`第${chapter}章`}</a><a href="${archive}">史料</a></div></header>
<main>${jump}<div class="front"><div><small>${h(series)}导读　 /　${h(years)}</small><h1>${h(title)}</h1>
${intro.map(p=>'<p>'+h(p)+'</p>').join('\n')}</div>${hero}</div>
<nav aria-label="选择阅读线索">${choices}</nav>${panes}
<div class="research">${research}</div></main>
<footer>${mainLinks}<a href="#top">页首 ↑</a></footer>
<script>
try{
 if(localStorage.getItem('turn-theme')==='dark')document.documentElement.dataset.theme='dark'
 const size=Number(localStorage.getItem('turn-size'))
 if(size>=16&&size<=24)document.documentElement.style.setProperty('--font',size+'px')
}catch{}
const links=Array.from(document.querySelectorAll('nav a'))
function selectReadingPath(){
 const chosen=links.find(a=>a.hash===location.hash)||links[0]
 for(const a of links){
  document.getElementById(a.hash.slice(1)).hidden=a!==chosen
  if(a===chosen)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 }
}
selectReadingPath()
function focusList(){
 if(links.some(a=>a.hash===location.hash))document.querySelector('nav').scrollIntoView()
}
addEventListener('hashchange',()=>{selectReadingPath();focusList()})
addEventListener('load',focusList)
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('../../sw.js',{scope:'../../'}).then(()=>navigator.serviceWorker.ready).then(r=>{
  r.active.postMessage({type:'reader-seed',urls:[location.href.split('#')[0],document.querySelector('img').src]})
 }).catch(()=>{})
}
</script></body></html>\n`)
}

module.exports=function guide(generate,stories,css,photo,h){
 const passages=new Map()
 for(const config of [seventh,eighth,...postwar,overview]){
  renderGuide(config,generate,stories,css,photo,h,passages)
 }
 return passages
}
