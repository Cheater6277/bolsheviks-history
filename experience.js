'use strict'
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
