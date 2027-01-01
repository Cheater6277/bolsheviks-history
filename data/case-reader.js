// 卷内插页与人物册共用。列表次序是历史时间，章号是对读位置。
;(()=>{
 const rows=[
  [1,'1914','柏林与彼得堡','战争拨款拆散了国际主义者',
   '德国社会民主党掌握了帝国议会中最大的党团，却没有任命宰相的权力。1914 年 8 月，党团同意战争拨款，一个曾被政府镇压的政党获得了参与保卫国家的资格。俄国社会民主党人中，普列汉诺夫也主张抵抗德军。敌对国家的社会主义者都能把自己的战争说成防御，战前关于共同制止战争的决议，便失去了执行它的组织。',
   'bernstein kautsky liebknecht plekhanov wilhelm'],
  [3,'1917','彼得格勒','离开苏维埃大会的代价',
   '孟什维克内部并没有一个共同的战争立场。反对继续战争的马尔托夫，在十月起义时也反对一个党单独接收国家权力。他希望不同的社会主义政党回来谈判。退出会场可以拒绝替武装夺权背书，却把继续表决、争夺新政府席位的机会留给了在场的人。一个在程序上有理由的抗议，转过来改变了抗议者此后所能使用的程序。',
   'martov dan plekhanov lenin trotsky'],
  [4,'1918','布列斯特与柏林','德国东线胜利与西线的时限',
   '俄国代表团拖延签约，寄望于德国工人的行动。德国最高统帅部也在计算时间。美国的军队正陆续到达欧洲，鲁登道夫急于在西线取得突破。把师团调往法国和在东欧攫取粮食与地盘都能服务战争，却也相互争夺军队和列车。二月重新发动进攻后，德军能迫使苏俄签字，仍无法把东欧的全部收获按期送到西线。',
   'ludendorff hindenburg wilhelm trotsky'],
  [5,'1919','乌法与凡尔赛','一条战线上的几种胜利',
   '乌法方向的白军希望协约国的物资帮助他们重建统一的俄罗斯。协约国内部却在争论究竟要为此承担多大的代价。刚刚打完世界大战的政府得让本国士兵复员，又想阻断革命的传播。支持白军的供应与白军自己能否在俄国农村征到兵粮，是两件事。恰巴耶夫能把当地的武装编入一个向东推进的师，正切入了这道裂缝。',
   'chapaev kolchak churchill lloyd-george wilson'],
  [8,'1920','华沙与基辅','波兰的东界和苏俄的西界',
   '毕苏斯基想在波兰与俄国之间建立一个由多个国家构成的政治空间。他与彼得留拉的乌克兰人民共和国结盟，向基辅出兵。红军反攻进入波兰后，布尔什维克指望西进可以帮助革命越过国境。对许多刚经历过瓜分统治的波兰人，首先映入眼帘的却是一支从东面开来的军队。里加和约最后划出边界，乌克兰与白俄罗斯的居民被分在两边。',
   'pilsudski sikorski lenin'],
  [12,'1918—1919','柏林','德国革命留下的议会和军队',
   '柏林的工兵代表会曾经能够决定谁组阁。德国社会民主党领导人艾伯特希望迅速举行国民议会选举，并保住能把几百万前线士兵送回家的行政和军事机构。卢森堡则担心旧军官团一旦恢复指挥权，工人就失去了迫使国家改组的力量。1919 年一月，军队与自由军团参与镇压，卢森堡和李卜克内西遭杀害。莫斯科期待中的工业强国革命，留下了一个必须与它谈判的共和国。',
   'ebert luxemburg liebknecht kautsky'],
  [18,'1933','斯塔罗别舍沃','农庄、机站与女拖拉机队',
   '农庄土地连成大片，让一台机器连续耕作成为可能。村里人要使用这台机器，却要同掌握它的国营机器拖拉机站打交道。女队长可以教会新手操作，可以在驾驶室里取得过去只属于男人的位置。机器在哪块地先开工、作业如何结算，仍得由机站同农庄安排。妇女在职业上的独立与村庄对国家的依赖，就这样通过同一台机器增长。',
   'angelina vinogradova stakhanov'],
  [22,'1935','顿巴斯与维丘加','纪录簿上少了谁的名字',
   '利夫内和利西昌斯克两份地方史都记载，谢戈列夫在斯达汉诺夫身后做支护。另一名工人的名字在前者写作鲍里先科，后者却写作加里宁。两份记录都能给出精确到吨的产量，却难以凭它们复原一份完整的点名册。署名影响的不只有荣誉，还影响后人究竟能复原哪一套劳动过程。',
   'stakhanov petrov vinogradova angelina'],
  [26,'1933—1936','柏林与东京','魏玛共和国是怎样失去政府的',
   '纳粹党在议会选举中取得最多席位，并没有因此自动取得总理职位。1933 年 1 月，兴登堡接受保守派政治家的组阁安排，任命希特勒。政府很快利用紧急命令拘捕共产党人，继而摧毁独立工会，社会民主党也遭禁止。三年后里宾特洛甫与日本方面把反对共产国际写进协定。原先在德国街头用来划分敌我的语言，有了跨国的外交用途。',
   'hindenburg hitler ribbentrop mussolini'],
  [27,'1939','莫斯科与华沙','秘密议定书里的波兰',
   '德国谈判代表可以拿承认苏联在东欧的势力范围，换取进攻波兰时苏联暂不参加对德作战。苏联可以把预期中的战线往西推。两国计算各自的安全时，地图上被划线的国家却没有席位。波兰军队先后遭到德苏两面进攻。两年后，流亡政府的西科尔斯基又必须同莫斯科谈判，争取从苏联境内释放波兰公民、组建军队。',
   'ribbentrop molotov sikorski hitler'],
  [28,'1939—1944','赫尔辛基','谈判代表和军队统帅的判断',
   '巴锡基维到莫斯科谈交换领土时，曼纳海姆关心的是芬军究竟有多少储备，能支撑多长的战争。两人都曾主张在谈判中留下让步余地。把冬季战争中的抵抗意志投射回谈判桌上，会遮住这种顾虑。1941 年芬军又同德国并肩进攻并越过旧国界。到 1944 年，如何让德国部队离开芬兰，已成了对苏停战的条件。',
   'mannerheim paasikivi kollontai stalin'],
  [29,'1941','东京与莫斯科','日本军部的北方与南方',
   '松冈洋右四月在莫斯科签下中立条约，德国侵苏以后却又主张抓住时机向北开战。陆军在满洲扩兵，东京同时考虑南进所需的石油。一个外相改变主张，不能自动把整个军队的运输、补给和作战计划掉转方向。莫斯科必须在无法预知日军决策的情况下，决定从远东调走哪些部队，留下哪些部队。',
   'matsuoka tojo hirohito sorge'],
  [30,'1941.12','莫斯科与华盛顿','两场战争接到一起的那一周',
   '苏军在莫斯科城外开始反攻时，美国还没有对德宣战。日本袭击珍珠港后，罗斯福先到国会要求对日作战。德国随后对美宣战。苏联已在接受美国援助，却继续维持对日中立。同一组国家在欧洲成了并肩作战的盟国，在太平洋却仍有不同的参战时间表。',
   'roosevelt churchill tojo','fdr-1941'],
  [31,'1941—1942','从顿巴斯到哈萨克斯坦','随设备一起撤走的人',
   '一台车床运抵后方，重新开工之前还得有人找厂房、接电、校准。粮食同样如此。女拖拉机队长安格林娜和队伍向东疏散，到哈萨克斯坦继续耕作。统计运走的设备时，容易把调试、维修、安排换班的知识归在机器本身的名下。真正能在陌生地方重新开工的，是一群知道怎样与旁人配合的人。',
   'angelina stakhanov vinogradova'],
  [34,'1942','斯大林格勒','军士先占楼，排长来增援',
   '奔萨街六十九号是一栋可以俯瞰空地的住宅。军士巴甫洛夫带小组先进楼，机枪排长阿法纳西耶夫随后负责守备。电话线、供餐和疏散居民让一个侦察组临时占住的房间变成了一个能长期留人的据点。守军需要不断同外界发生联系，才有可能被后人记作一座孤立的堡垒。',
   'pavlov afanasiev zhukov'],
  [36,'1944.06','诺曼底与白俄罗斯','从登陆日到巴格拉季昂行动',
   '六月初，盟军在法国北部登陆。六月下旬，苏军向德国中央集团军群发动进攻。西线桥头堡需要尽快接收后续部队，东线部队则得在道路和桥梁遭到破坏的地方维持推进。德国统帅部失去的是可以从一个战场抽调预备队、再运往另一个战场的时间。盟军在两条战线上相互帮助，靠的是德国已经无法从容轮换的同一批资源。',
   'roosevelt gaulle rokossovsky zhukov','fdr-1944']
 ]
 const persons=new Map(window.CROSS_PEOPLE.map(p=>[p.id,p]))
 const byId=new Map(rows.map(r=>[r[0],r]))
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const chapter=n=>(n<9?'index':'volume-'+(n<17?2:n<27?3:4))+'.html#chapter/'+n
 const shortTopics={1:'战争拨款',3:'大会退席',4:'布列斯特和约',5:'乌法战役',8:'波苏战争',12:'德国革命',18:'女拖拉机队',22:'采煤纪录',26:'希特勒上台',27:'瓜分波兰',28:'芬苏谈判',29:'日本的北进计划',30:'珍珠港',31:'工业东迁',34:'守卫住宅楼',36:'盟军登陆'}
 const stories=rows.slice().sort((a,b)=>parseInt(a[1])-parseInt(b[1])||a[0]-b[0])
 const people=ids=>ids.split(' ').map(k=>persons.get(k)).filter(Boolean)
 const link=p=>'<a class="caseLink" href="people.html#'+p.id+'"><img '+bookImage(p.src)+' alt=""><span>'+esc(p.name)+'</span><i>↗</i></a>'
 const audioIds=n=>({4:['lenin-3rd-international'],5:['lenin-red-army'],12:['lenin-bela-kun'],31:['zhukov-parade']})[n]||(byId.get(n)?.[6]?[byId.get(n)[6]]:[])
 const voices=(ids)=>ids.map(id=>window.historyVoices.excerpt(id)).join('')
 function content(r,home){
  const [n,date,place,title,text,ids]=r
  const team=people(ids)
  return `<div class="caseCopy">
    <div class="caseDateline"><time>${date}</time><span>${place}</span></div>
    <h3>${title}</h3><p>${text}</p>
    ${home?'<a class="caseChapter" href="'+chapter(n)+'">回到第 '+n+' 章　→</a>':''}
    <div class="casePeople">${team.map(link).join('')}</div>
    <details class="caseRefs"><summary>随人物查史料</summary>${team.map(p=>'<a href="people.html#'+p.id+'/sources">'+esc(p.name)+' · 史料与相关章节 ↗</a>').join('')}</details>
   </div>`
 }
 function picture(r){
  const team=people(r[5]).slice(0,2)
  return `<div class="casePrints" aria-hidden="true">${team.map(p=>'<figure><img '+bookImage(p.src)+' alt=""><figcaption>'+esc(p.imageLabel||p.name)+'</figcaption></figure>').join('')}<time>${r[1].slice(0,4)}</time></div>`
 }
 function deck(){
  const r=byId.get(22)
  return `<div class="caseDeck">
   <div class="casePicker"><button data-case-step="-1" aria-label="上一个事件">←</button>
   <select aria-label="选择历史事件" data-case-select>${stories.map(a=>'<option value="'+a[0]+'" '+(a===r?'selected':'')+'>'+a[1]+'　'+shortTopics[a[0]]+'</option>').join('')}</select>
   <button data-case-step="1" aria-label="下一个事件">→</button></div>
   <div class="caseSpread" aria-live="polite">${picture(r)+content(r,true)}</div></div>`
 }
 const calculations=[
  ['个人纪录','102','吨','报表把全班产量列在采煤工名下。按一名采煤工原定额 7 吨折算，102 ÷ 7 约为 14.6。这个倍数比较了两套不同的分工。'],
  ['三人平均','34','吨／人','把一名采煤工和两名支护工都计入，102 ÷ 3 为 34。这是按三个岗位平分的算术示例。各人实际报酬、出力和工时不能这样平分。'],
  ['全矿工时','？','','把运煤、压风、备料、设备维护也算进去，就得知道每道工序投入的工时和旧法对应的总工时。两份地方记录没有提供这些数据，不能给出全矿劳动生产率提高了几倍。']
 ]
 const math=i=>`<div class="caseResult"><strong>${calculations[i][1]}<small>${calculations[i][2]}</small></strong><p>${calculations[i][3]}</p></div>`
 const mine=()=>`<div class="caseMine"><div class="caseRule">1935.08.31　/　同一班煤的三种算法</div>
  <div class="caseMeasures">${calculations.map((v,i)=>'<button data-counting="'+i+'" aria-pressed="'+(i===0)+'">'+v[0]+'</button>').join('')}</div>
  <div aria-live="polite" class="caseMath">${math(0)}</div>
  <a href="people.html#petrov/2">核对两份下井名单 ↗</a></div>`
 const readInternational=(n,title)=>'<a class="readInter" href="people.html#international/'+n+'"><small>第二国际的分裂　/　比较史</small><span>'+title+' →</span></a>'
 function insert(n,part){
  if(n===1&&part===6)return (window.partyDebate?.render()||'')+readInternational(4,'战争拨款怎样分裂了欧洲社会主义者')
  const r=byId.get(n)
  if(!r||part!==({3:5,4:13,5:12,12:3,18:12,22:2,26:8,27:6,28:3,29:6,30:12,31:2,34:5,36:0}[n]??1))return ''
  return '<aside class="caseInsert" aria-label="人物与现场">'+(n===22?mine():'')+content(r,false)+voices(audioIds(n))+(n===3?readInternational('compare','对照彼得格勒与柏林'):n===12?readInternational(7,'德国革命为何没能走上俄国的道路'):'')+'</aside>'
 }
 const extra=k=>window.BORDER_TEXT?.[k]||window.EMPIRE_TEXT?.[k]
 const worldIds=k=>({'china-japan':['hirohito-1945'],'united-states':['fdr-1941'],'collective-security':['fdr-1944']})[k]||[]
 function worldClip(k,index){
  const section={'china-japan':7,'united-states':3,'collective-security':5}
  return section[k]===index?voices(worldIds(k)):''
 }
 function companion(k){
  const data=extra(k)
  if(!data)return ''
  const cast={'rapallo':'wilhelm ludendorff ebert luxemburg','east-europe':'pilsudski mannerheim paasikivi sikorski','fascism-spain':'hitler mussolini ribbentrop','collective-security':'clemenceau lloyd-george churchill gaulle','united-states':'wilson roosevelt churchill','china-japan':'matsuoka tojo hirohito'}
  return `<section class="caseExtra" data-part="peoples"><div class="caseRule">国家与人物　/　补叙</div><h2>${esc(data.title)}</h2>
    ${data.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')}
    ${k==='rapallo'?readInternational(6,'柏林的工兵代表为什么同意普选'):''}
    <div class="casePeople">${people(cast[k]).map(link).join('')}</div>
    <details class="caseRefs"><summary>本节史料与出处</summary>${[data.source,...(data.moreSources||[])].map(([label,url])=>`<a class="caseSource" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)} ↗</a>`).join('')}</details></section>`
 }
 function change(sel,manual=false){
  const r=byId.get(+sel.value)
  sel.closest('.caseDeck').querySelector('.caseSpread').innerHTML=picture(r)+content(r,true)
  if(manual)history.replaceState(history.state,'','#meetings/'+r[0])
 }
 document.addEventListener('change',e=>{if(e.target.matches('[data-case-select]'))change(e.target,true)})
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-case-step],[data-counting]')
  if(!el)return
  if(el.hasAttribute('data-counting')){
   const host=el.closest('.caseMine')
   for(const b of host.querySelectorAll('button'))b.setAttribute('aria-pressed',b===el)
   host.querySelector('.caseMath').innerHTML=math(+el.dataset.counting)
  }else{
   const sel=el.parentElement.querySelector('select')
   sel.selectedIndex=(sel.selectedIndex+stories.length+Number(el.dataset.caseStep))%stories.length
   change(sel,true)
  }
 })
 function matches(q){
  if(!q.trim())return []
  const terms=q.trim().toLowerCase().split(/\s+/)
  const essay={id:'international',name:'第二国际的分裂',years:'1889–1923',role:'修正主义论战、战争拨款与德俄革命比较史',intro:'彼得格勒与柏林的两条革命道路',headings:['德国革命 俄国革命 工兵代表会 立宪会议 爱尔福特纲领']}
  return [essay,...window.CROSS_PEOPLE].filter(p=>p.intro&&terms.every(w=>[p.name,p.full,p.ru,p.intro,p.years,p.role,p.group,p.keywords,...p.headings].join(' ').toLowerCase().includes(w)))
 }
 // 用浏览器历史记录还原对读视角，保留读者跳去查传记前正在比较的选项。
 // 续读入口随阅读记录出现，封面高度会改变。用正在看的插页作定位基准。
 function landmark(){
  const y=innerHeight/2
  for(const selector of ['.caseSpread','.partyDebate','.caseMine','.caseInsert','.caseExtra','#faces']){
   const box=document.querySelector(selector)?.getBoundingClientRect()
   if(box&&box.top<y&&box.bottom>y)return {selector,top:box.top}
  }
 }
 function returnTo(y,marker){
  const node=marker&&document.querySelector(marker.selector)
  if(node)scrollBy(0,node.getBoundingClientRect().top-marker.top)
  else scrollTo(0,y)
 }
 function remember(){
  const selected=k=>document.querySelector('[data-'+k+'][aria-pressed=true]')?.getAttribute('data-'+k)
  return {marker:landmark(),event:document.querySelector('[data-case-select]')?.value,year:selected('debate-year'),side:selected('debate-side'),count:selected('counting')}
 }
 function restore(state){
  if(!state)return
  const select=document.querySelector('[data-case-select]')
  if(select&&state.event&&select.value!==state.event){
   select.value=state.event
   change(select)
  }
  for(const [k,v] of [['debate-year',state.year],['debate-side',state.side],['counting',state.count]]){
   if(v!=null)document.querySelector('[data-'+k+'="'+v+'"]')?.click()
  }
 }
 window.historyCases={deck,insert,extra,companion,audioIds,worldIds,worldClip,rows,matches,remember,restore,landmark,returnTo}
})()
