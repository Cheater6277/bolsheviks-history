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
