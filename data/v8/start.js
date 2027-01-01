'use strict'
;(()=>{
 const chapters=window.EIGHTH
 const img=(id,title,date,src,file,credit,rights,note)=>({
  id:'v8-plate-'+id,title,date,credit,rights,note,src:src.includes('/')?src:'assets/v8/'+src+'.jpg',
  url:'https://commons.wikimedia.org/wiki/File:'+file,related: rights.startsWith('CC ')?[['https://creativecommons.org/licenses/'+(rights.includes('SA')?'by-sa':'by')+'/'+rights.slice(-3)+'/','授权说明 · '+rights]]:[]
 })
 const g=VOL5_PEOPLE.find(p=>p.id==='v5-gorbachev')
 const tass=img(59,'塔斯社的安德罗波夫肖像','1982','59','Yuri_Andropov.jpg','塔斯社，1982 年 11 月《真理报》等报刊使用','共享资源标注美国公有领域','报刊公开的领导人肖像。正文的机床厂谈话在次年。')
 window.PHOTOS=window.VOL8_PHOTOS=[
  tass,
  img(60,'出访美国的戈尔巴乔夫','1987',g.src,'Mikhail_Gorbachev_1987_Cropped.jpg',g.credit,'公有领域','采用书中既有肖像。此时党内已在讨论扩大候选人名单。'),
  img(61,'雷克雅未克会晤，霍夫迪楼外的里根与戈尔巴乔夫','1986.10.12','61','Gorbachev_and_Reagan_1986-4.jpg','美国里根总统图书馆，C37435-18','公有领域','核事故过去近半年。两人的会晤和谈判进程不能用一张握手照概括。'),
  img(62,'顿涅茨克州党委附近的矿工与鲁赫运动集会','约 1990','assets/turn9/t44b.jpg','Шахтарсько-Рухівський_мітинг_біля_Донецького_обкому_КПУ._1990.JPG','М. Яковенко、В. Білецький','共享资源标注公有领域','这是另一个煤区的集会。题名与日期栏不完全相符，不能当作库兹巴斯七月罢工的现场。'),
  {...VOL5_PHOTOS.at(-1),id:'v8-plate-63'},
  img(64,'波罗的海之路，维尔纽斯绿桥附近','1989.08.23','64','A_segment_of_the_Baltic_Way_at_the_Green_Bridge_in_Vilnius.jpg','Jonas Kernagis，立陶宛国家中央档案馆','CC BY 4.0','人链沿街展开。画面无法说明在场者各自赞成何种联盟安排。'),
  img(65,'莫斯科白宫入口附近的坦克','1991.08.20','assets/turn9/t45a.jpg',"Yeltsin's_tanks_(8000380340).jpg",'Ole Husby','CC BY-SA 2.0','红普列斯尼亚河岸。看得见军车离人行道多近，看不见车内接到了哪一方的命令。'),
  img(66,'纳扎尔巴耶夫与阿拉木图议定书','1991.12.21','66','Nazarbayev_Alma-Ata_Protocol.jpg','俄新社档案 #41059，Dmitryi Donskoy','CC BY-SA 3.0','留意文件上要容纳多少个签字。签字和各国分别批准有时间差。'),
  {...VOL5_PHOTOS.at(-1),id:'v8-plate-58'}
 ]
 const ref=(title,url)=>({title,url})
 const pick=(id,k)=>ref(...chapters.find(c=>c.id===id).sources[k-1])
 window.PEOPLE=window.VOL8_PEOPLE=[
 {...VOL5_PEOPLE.find(p=>p.id==='v5-lenin'),id:'v8-lenin',chapters:[58],role:'布尔什维克组织者，苏维埃政府首任主席',question:'要把一个工人培养成职业革命家，得从谁手里替他争取时间？',body:[
 '在彼得堡，乌里扬诺夫同工人巴布什金合作，写给一家工厂的传单只有手抄的几份。后来在国外办报，他希望每一处参与递送的人都能成为长期联系的起点。',
 '一九二〇年围绕工会的争论把他带回工厂。一个工会既要组织劳动者保卫新国家，又得保护他们免受新国家的侵犯。最后应当由谁裁决两者的分歧，列宁仍然寄望于党。',
 '病中改组工农检查院的建议里，列宁连文件应提前多久送到监督者手上也作了交代。终章从这二十四小时回看他的组织生涯。'],refs:[2,3,19,35].map(n=>pick(58,n))},
 {id:'v8-andropov',name:'安德罗波夫',full:'尤里·弗拉基米罗维奇·安德罗波夫',ru:'Юрий Владимирович Андропов',years:'1914—1984',group:'苏联',role:'苏共中央总书记，曾任苏联国家安全委员会主席',chapters:[59,60,65],src:tass.src,photoUrl:tass.url,credit:tass.credit,question:'整顿纪律的人，为什么还要给厂长增加权限？',body:[
 '在共青团和地方党组织工作后，他当过驻匈牙利大使，1967 年接掌国家安全委员会。观察社会不满，在他那里既是治理的需要，也是安全工作的对象。两者会给同一句牢骚带来很不一样的后果。',
 '1982 年 11 月接任总书记。他在机床厂追问新工人的待遇，向地方物色能处理积弊的干部。后来推动公开性的戈尔巴乔夫和力主维护党内纪律的利加乔夫，都曾经是这条干部路线上的合作者。',
 '病使他很快远离日常办事的地点。他去世时一些企业试验才开头。把继任者后来赞成的改革都记在他名下，会把彼此意见已经不同的合作者重新写成一个人。'],refs:[pick(59,1),pick(59,5),ref('俄罗斯总统图书馆，安德罗波夫生平','https://www.prlib.ru/history/619315'),ref('安德罗波夫与国家安全机关','https://istmat.org/node/66979')]},
 {...g,id:'v8-gorbachev',chapters:[59,60,61,62,63,64,65,66,58],role:'从斯塔夫罗波尔州委到苏联总统',question:'要让人民重新信任党，他为什么要给人民拒绝党的机会？',body:[
 '他受过莫斯科大学法律教育，回乡后在共青团工作，再到州委处理争抢农机和收成的事。把相互等候的几支队伍叫到一起重新排班，是他很早学会的一种政治。',
 '到中央后，他先寄望于加快技术改造和更新干部，继而鼓励新闻界揭开主管机关不愿承认的困难。等到地方代表也有理由拒绝党委推荐的人选，总书记的身份再难替他解决政府间的冲突。',
 '1990 年他借苏联人民代表大会的选举成为总统。次年八月他失去了总书记职位，十二月又失去了赖以开出命令的联盟机关。到最后他仍争取用一份新约保全共同国家。'],refs:[...g.refs,pick(60,1),ref('辞去总书记职务的声明','https://www.doc20vek.ru/node/4247')]},
 {id:'v8-yeltsin',name:'叶利钦',full:'鲍里斯·尼古拉耶维奇·叶利钦',ru:'Борис Николаевич Ельцин',years:'1931—2007',group:'苏联',role:'斯维尔德洛夫斯克州委第一书记、俄罗斯总统',chapters:[63,64,65,66,58],src:'assets/v8/yeltsin.jpg',photoUrl:'https://commons.wikimedia.org/wiki/File:RIAN_archive_422801_Boris_Yeltsin.jpg',credit:'俄新社 #422801，Vladimir Vyatkin / CC BY-SA 3.0，1991.03.17',question:'失去首都市委职务的人，从哪里重新取得发令的资格？',body:[
 '建筑行业和州委的经历使他熟悉在部门间争取资源的办法。被调进莫斯科后，他很快发现，当年的提拔者也能够叫他退出首都的领导层。',
 '他从苏共中央全会的发言人变成了莫斯科选民送到会场里的代表。1990 年先当选俄罗斯最高苏维埃主席，随后宣布退党。1991 年 6 月当选俄罗斯总统。这三个决定来自不同的会议或选票。',
 '八月他以保卫合法政权为理由反对政变。十二月他签了结束联盟的协定。把他看成从未改变过目的的人，很难解释他的权力基础如何在这几次选择中改变。'],refs:[ref('叶利钦中心，生平与年表','https://yeltsin.ru/news/biografiya-boris-nikolaevich-elcin-prezident-rossii-19911999/'),ref('叶利钦中心，1987年发言','https://yeltsin.ru/archive/audio/64784/'),ref('1990年俄罗斯主席选举','https://yeltsin.ru/news/chetvert-veka-novoy-rossii/'),ref('宣布退出苏共','https://yeltsin.ru/archive/audio/8949/'),ref('俄罗斯与另两国签订的协定','https://www.lex.uz/en/acts/2656688')]}
 ]
 window.VOL8_DOCS=window.DOCS=[]
 window.PAIRS=[]
 window.REFS=window.VOL8_REFS=Object.fromEntries(['sorge','body','hegel','lacan','zizek','repeat'].map(k=>[k,VOL4_REFS[k]]))
 for(const [id,i,n,title,question] of [
  [59,44,1,"一九八三年，工人离开车间的三个钟头","工人离开岗位几小时要受处分，工厂让他空等时怎样算？"],
  [60,44,2,"从加速生产到容许人说出耽误生产的事","为什么改革者要让公开批评成为生产制度的一部分？"],
  [61,44,10,"撤军以前的九个月","撤军日期能够约定，阿富汗盟友的生活又靠什么保障？"],
  [62,44,18,"工资从井筒还是从工作面算起","从井口走到工作面，哪一段时间应有人付钱？"],
  [63,44,21,"在场的人能把意见带回去吗","选出一批代表以后，议场里的争论怎样回到日常生活？"],
  [64,45,5,"宪法准许退出，谁有权划定投票的地方","若加盟共和国决定退出，境内少数居民还能怎样选择？"],
  [65,45,9,"紧急状态委员会给收割机找零件","紧急状态委员会在广播里答应了什么，又准备让谁执行？"],
  [66,45,18,"报社楼上的排字工场","给报纸排字的人能否决定明天印什么？"]
 ])chapters.find(c=>c.id===id).parallel={i,n,title,question}
 installChapters(8,chapters,chapters.map(c=>c.pair),chapters.map(c=>c.event),REFS)
 window.VOL8_BRIDGES=[
 ['v4-diary','v8-58-1','日记与矿工的集体来信','谁会看到日常生活的记录，谁须作出答复？',58],
 ['v7-57-1','v8-60-1','选谁接班，谁能提名','轮换的比例和提名的资格改变了哪一道手续？',60],
 ['v7-57-3','v8-62-2','矿工的代表','从要求自己组织工会到井下路程得到补贴，谁来谈，谁来兑现？',62],
 ['v7-57-2','v8-63-2','党员和选民','一张党员证和一张选票各能委托谁？',63],
 ['v5-37-1','v8-66-2','回家以后由谁负责','复员者的工作和退休者的养老金，各由哪个地方承担？',66]]
 const essay=(n,title,sub,lead,one,two)=>{const c=CHAPTERS[n-59];return {id:'v8-case-'+n,photo:c.photo,tag:'制度与生活',title,sub,lead,chapters:[n,n+1],docs:c.docs,body:[one,two].map(([heading,a,b],i)=>[heading,a,b,'p'+n+'n'+c.documents[i].ref])}}
 window.ESSAYS=[
 essay(62,'班后的一段路','矿井里的两种下班时间','从最后一次落镐到站在地面，劳动者还要走多远？',
 ['先得洗净手','工人提到肥皂、毛巾和浴室。回家以前要洗去井下的煤尘。','没有提供清洁条件，节省下来的开支会落到下班以后的家庭里。'],
 ['再翻工资单','政府后来承认一段往来的标准时间。取得这一条，需要有人把各人的经历改写成可以共同核算的办法。','还要有人核对标准路程同每一班人真正走过的路。']),
 essay(65,'谁在办公室里守电话','八月的两套指挥','一封中央密电把一项政变带进远离莫斯科的州委。',
 ['收到指示','卢科夫身在接收命令的位置，也在州与市的会议上听取意见。','四天后他列出的时间表具有辩护性质。每一个时间点如果都有其他与会者的记录，就可以同他的说法互校。'],
 ['留下来办事','总书记辞职时提出地方组织自己决定命运，地方的上级却已经消失。','这个组织是否还可以使用昨天的办公室，决定权又移到国家机关去。'])]
})()
