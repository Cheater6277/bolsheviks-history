// The independent volume has a complete catalogue even with no script, network or storage.
const fs=require('node:fs')
const read=f=>fs.readFileSync('tests/turn-volume.'+f,'utf8').replaceAll('\r','').trim()
const blurbs=[
 '一封送进赦免委员会的信，把西伯利亚的粮仓和莫斯科的争论连在了一起。',
 '农家的儿女走进钢厂，留在村里的人，靠多少劳动日才能分到一年的口粮？',
 '矿井里创下的纪录变成了全厂的定额。审查党员的会议上，旧日的分歧又有了新的罪名。',
 '从谈判桌上的国境到布列斯特的铁路桥，追查一封动员电报能走多远。',
 '坦克厂搬到乌拉尔，列宁格勒人在冰上运粮。一张饭票能让谁熬过这个冬天？',
 '跟着渡河的侦察员和返乡的居民，走进刚刚收复的基辅和明斯克。',
 '当部队开进布加勒斯特、华沙和柏林，谁能让面包房重新开门？',
 '报务员下了复员列车。从找工作到领面包，胜利以后的生活该从哪里开始？',
 '家属等候一张证明，农户算着去年欠下的税。斯大林去世后，谁来答复那些信？',
 '一位军官的遗孀追索丈夫的名誉，一群工人要求重新商定工资。',
 '钻台上出了险情，化工厂里有人要兼两份工。停下来的一班，算谁的损失？',
 '矿工选出代表走进会场。写进协议的休息日，能不能排进下个月的班表？',
 '从年初的换钞到十二月的签字，煤矿、选民和共和国把自己的将来托付给了谁？'
]
// Pair the printed section name with its anchor. Fail the build on a shifted passage.
const routes=[
 ['一家人的口粮','从村里的分粮簿读到围城里的工人卡。家里有几个人吃饭，账上就有几份口粮吗？',
  [[3,7,'清点'],[6,5,'两笔粮'],[22,5,'工人卡'],[38,1,'沃罗涅日'],[901,3,'秋后']]],
 ['一天的工钱','同一台机器，两班人交接。沿着工时和工资的争执，追问谁能替一个车间说话。',
  [[10,3,'机床'],[12,8,'工资单'],[21,7,'交班'],[43,4,'工资'],[44,12,'代表']]],
 ['回家要走多远','一路追到疏散列车、房管科和职工住宅。战争结束了，一间旧屋还有几户人家的钥匙？',
  [[21,5,'一间房'],[26,18,'孩子'],[30,4,'申诉'],[36,7,'房管科'],[42,11,'住房']]],
 ['命令抵达以前','电报会迟到，弹药车也会迷路。把地图上的箭头放回送信人、侦察员和居民脚下的路。',
  [[19,4,'弹药车'],[24,3,'机枪连'],[27,5,'电台'],[33,5,'面包房'],[35,3,'街上']]],
 ['信寄到哪里','写给军营、报社和最高苏维埃的信。有的换回了答复，有的成了卷宗里留下的唯一声音。',
  [[10,5,'四封信'],[30,3,'基辅'],[36,8,'斯大林'],[903,16,'信'],[904,12,'来信']]]
]
const deck=[
 [36,0,'莫斯科，复员列车到站','1945','八月，莫斯科车站上挤满了迎接亲人的人。三个月后，通信兵利莫娃决定悄悄回家。她不愿让母亲提前知道。'],
 [9,'v3-giant','马格尼托哥尔斯克，钢厂工地','1930 年代','照片没有留下举锹人的姓名。另一个在这里做木工班长的人，还记得故乡那三公顷土地。'],
 [21,0,'莫斯科，弹药厂的女工','1941','照片拍在莫斯科。在乌拉尔的另一家工厂里，工人怎样安排孩子和夜班？'],
 [27,1,'基辅，带着家什返乡','1943','照片里的包袱和炊具随主人一起回到了基辅。另一户人家写进日记的那本相册，在楼梯下被偷走了。'],
 [901,1,'加里宁格勒州，收音机旁的一家','1950','农庄里，许多工种的报酬按劳动日计算。从合影走进分粮的账本，看看家里的一年是怎样过的。'],
 [45,0,'莫斯科，白宫附近的坦克','1991','八月，儿子先到白宫，母亲随后赶到。同一年里，三月的选票和十二月的协议把联盟带往不同的方向。']
]
const covers=['v2-market','v3-tent','v3-miner','v4-march','v4-factory','t29b','t31a','t36a','t901b','t42a','t43a','t44a','t45a']
const svg=(d,s=20)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+d+'</svg>'
const right=svg('<path d="M2 12h20m-8-8 8 8-8 8"/>'),down=svg('<path d="M12 2v19m-7-7 7 7 7-7"/>',17)
const zoom=svg('<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>')
const saved=svg('<path d="M5 3h14v18l-7-5-7 5z"/>',17)
const pad=n=>String(n).padStart(2,'0')
module.exports=(generate,{photos,images,index,h,issue,sets,periods})=>{
 const photo=id=>{
  const p=photos.find(p=>p.id===id)
  if(!p?.src||!p.url||!fs.existsSync(p.src))throw Error('档案卷缺图 '+id)
  const small=p.src.replace('assets/','assets/thumbs/480/').replace(/\.(jpg|png)$/i,'.webp')
  return {...p,thumb:'../../'+(fs.existsSync(small)?small:p.src)}
 }
 const album=deck.map(([id,side,caption,year,about])=>{
  const p=photo(typeof side==='string'?side:images[id-1][side])
  const scaled=p.thumb.replace('thumbs/480/','thumbs/1280/')
  const preview=fs.existsSync(scaled.slice('../../'.length))?scaled:p.thumb
  return {id,caption,year,about,title:p.title,src:preview,thumb:p.thumb,full:'../../'+(p.fullSrc||p.src),date:p.date,url:p.url,by:[p.note,...[p.credit,p.rights].filter(v=>v&&!p.note?.includes(v))].filter(Boolean).join('　'),creditUrl:p.creditUrl,creditLabel:p.creditLabel}
 })
 const paper=photo('t905b')
 const label=b=>b.no?'第 '+pad(b.no)+' 篇':'通读篇'
 const ids=new Map(index.map(b=>[b.i,b]))
 const bind=b=>'<a class="entry" data-essay="'+b.i+'" href="'+b.i+'.html"><small>'+label(b)+'</small><b>'+h(b.title)+'</b><span>约 '+Math.ceil(b.count/300)+' 分钟</span>'+right+'</a>'
 const shelf=sets.map((set,k)=>{
  const p=photo(covers[k]),entries=index.filter(b=>b.part===k+1)
  const n=entries.filter(b=>b.no).length
  const kind=[n&&n+' 篇',n<entries.length&&'通读篇'].filter(Boolean).join(' ＋ ')
  const by=p.creditUrl?' · <a href="'+h(p.creditUrl)+'">'+h(p.creditLabel)+'</a>':''
  return '<details class="issue" id="issue'+(k+1)+'"><summary><i>'+pad(k+1)+'</i><img src="'+p.thumb+'" loading="lazy" alt=""><span class="blurb"><small><span class="compactNo">'+issue(k)+'　</span>'+periods[k]+'</small><strong>'+h(set)+'</strong><span>'+h(blurbs[k])+'</span></span><span class="qty">'+kind+'</span><span class="plus" aria-hidden="true"></span></summary><div class="leaves">'+entries.map(bind).join('')+
   '<div class="sources">'+(k>=6?'<a href="guide'+(k+1)+'.html">'+issue(k)+'导读 ↗</a>':'')+'<a href="archive.html#set'+(k+1)+'">本辑史料 ↗</a></div><div class="credit">配图　<a href="'+h(p.url)+'">'+h(p.title)+' · '+h(p.date)+' ↗</a>　'+h(p.credit||p.note||'')+by+'</div></div></details>'
 }).join('\n')
 const tracks=routes.map(([name,question,passages],k)=>'<details class="track"><summary><i>'+pad(k+1)+'</i><span class="blurb"><strong>'+name+'</strong><span>'+question+'</span></span><span class="plus" aria-hidden="true"></span></summary><div class="leaves">'+passages.map(([id,j,test])=>{
  const b=ids.get(id),heading=b.topics[j-1]
  if(!heading?.includes(test))throw Error('专题选读小节变动 '+id+' '+j)
  return '<a class="entry" href="'+id+'.html#s'+j+'"><small>'+b.date+'</small><b>'+h(heading)+'</b><span>'+issue(b.part-1)+' · 第 '+j+' 节</span>'+right+'</a>'
 }).join('')+'</div></details>').join('')
 const initial=album[0],long=index.filter(b=>b.no).length
 const search=index.map(({i,topics,title,part,no,date,set})=>({i,topics,title,part,no,date,set}))
 const seal='<svg class="seal" aria-hidden="true" viewBox="0 0 150 150"><defs><path id="topArc" d="M18 75a57 57 0 0 1 114 0"/><path id="lowArc" d="M9 75a66 66 0 0 0 132 0"/></defs><g fill="none" stroke="currentColor"><circle cx="75" cy="75" r="71" stroke-width="3"/><circle cx="75" cy="75" r="50" stroke-width="1.5"/><path d="M32 86h86M38 91h74" stroke-width="2"/></g><g fill="currentColor" text-anchor="middle" font-family="Georgia,serif" font-weight="bold"><text letter-spacing="2" font-size="14"><textPath href="#topArc" startOffset="50%">ИСТОРИЯ</textPath></text><text letter-spacing="2" font-size="14"><textPath href="#lowArc" startOffset="50%">1927 — 1991</textPath></text><text x="75" y="81" font-size="24">АРХИВ</text><text x="75" y="57" font-size="31">★</text><text x="75" y="110" font-size="14">СССР</text><text x="14" y="80" font-size="14">★</text><text x="136" y="80" font-size="14">★</text></g></svg>'
 const clip='<svg viewBox="0 0 36 102" class="clip" aria-hidden="true"><defs><linearGradient id="wire"><stop stop-color="#665f52"/><stop offset=".33" stop-color="#ddd5ba"/><stop offset=".7" stop-color="#938878"/><stop offset="1" stop-color="#4e463b"/></linearGradient></defs><path d="M32 20V13A11 11 0 0 0 10 13v73a9 9 0 0 0 18 0V35a5.4 5.4 0 0 0-10.8 0v40" stroke="url(#wire)" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>'
 generate('data/turn/index.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>档案长篇 · 1927—1991 · 布尔什维克</title><meta name="description" content="从一封申诉信到一张选票，沿着工人、军人和家属的经历，读苏联的六十四年。">
<link rel="icon" href="../../assets/star.svg"><link rel="preload" href="../../assets/fonts/folio.woff2" as="font" type="font/woff2" crossorigin><style>${read('css')}</style></head>
<body id="top">
<header><div class="wrap"><a class="brand" href="../../index.html"><b>★</b>布尔什维克</a><div class="divider"></div><span class="kind">档案卷</span>
<nav aria-label="卷外与检索"><a href="../../index.html">八卷主线</a><a href="archive.html">史料索引</a><button id="find" aria-label="搜索全卷" hidden>${zoom}<span>搜索</span></button></nav></div></header>
<main><div class="cover"><div class="wrap spread">
<div class="intro"><div class="kicker">苏联史　 /　 独立卷</div>
<h1>档案长篇</h1><div class="years">1927 <span></span> 1991</div>
<p>一封寄往军营的家书，一张围城里的粮卡，一份矿工代表带进会场的提案。沿着普通人留下的记录，重读苏联的六十四年。</p>
<div class="cta"><a class="primary" id="read" href="1.html"><span>从第一篇读起</span>${right}</a><a href="#catalog">全卷目录 ${down}</a></div>
<a id="last" hidden></a></div>
<section class="gallery" aria-label="从历史照片进入故事">
<div class="stage">
<div class="folder" aria-hidden="true"><i></i></div>
<div class="paper" aria-hidden="true"><img src="${paper.thumb}" alt=""></div>
<div class="under" aria-hidden="true"></div>
<a id="photo" href="${initial.full}" aria-label="放大照片与查看出处" draggable="false"><img id="print" src="${initial.src}" srcset="${initial.thumb} 480w, ${initial.src} 1280w" sizes="(max-width: 780px) 69vw, 480px" alt="${h(initial.title)}" draggable="false" fetchpriority="high">
<span class="printLine"><b id="year">${initial.year}</b><span id="place">${initial.caption}</span></span>${clip}<span class="enlarge">${svg('<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',18)}</span></a>${seal}
</div>
<div class="controls"><button id="prev" hidden aria-label="上一张照片">${right}</button><output id="position" hidden>01 <span>/ ${pad(album.length)}</span></output><button id="next" hidden aria-label="下一张照片">${right}</button>
<a id="related" href="${initial.id}.html">读这段历史 ↗</a></div></section></div></div>
<section class="wrap" id="catalog" aria-labelledby="contentsLabel">
<div class="heading"><div><h2 id="contentsLabel">全卷目录</h2><span>${sets.length} 辑　·　${long} 篇长文　·　${index.length-long} 篇通读</span></div>
<nav id="modes" aria-label="浏览方式" hidden><button data-view="list" aria-pressed="true">按年代</button><button data-view="paths">专题选读</button><button data-view="marks">${saved}书签</button></nav></div>
<form id="search" role="search" hidden>${zoom}<input id="query" autocomplete="off" type="search" placeholder="搜篇名、小节、地点或年份" aria-label="搜索本卷篇名、小节、地点或年份"><button type="button" id="cancel">收起 ×</button></form>
<div id="list">${shelf}</div><div id="paths" hidden>${tracks}</div><div id="marks" hidden></div><div id="results" hidden aria-live="polite"></div>
</section>
<div class="wrap extra"><a href="overview.html">战后五辑通读　/　胜利者的下一代 ${right}</a><a href="archive.html">查阅史料与人物证言 ${right}</a></div>
</main>
<footer><div class="wrap"><a href="../../index.html">← 返回八卷主线</a><a href="${h(paper.url)}">封面拼贴　·　《真理报》1953.03.04 ↗</a><a href="#top">页首 ↑</a></div></footer>
<dialog id="viewer"><div class="panel"><div class="bar"><span>历史照片</span><button id="close" aria-label="关闭照片">关闭 ×</button></div>
<a id="original" target="_blank" rel="noopener"><img id="scan" alt=""></a><h2 id="caption"></h2><p id="story"></p><a id="photoStory"></a><small id="credit"></small></div></dialog>
<script id="metadata" type="application/json">${JSON.stringify({album,search}).replaceAll('<','\\u003c')}</script>
<script>${read('js')}</script>
</body></html>\n`)
}
