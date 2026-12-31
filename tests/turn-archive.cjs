// Shared finding aid. Keep each note associated with the interpretation that cites it.
module.exports=(generate,stories,css,h,{sets,periods,issue,voices,group,partLabel,firstIn})=>{
 // A deliberately selective guide. The label identifies whose words survived and how.
 const witnesses={
  ...require('./late-witness.cjs'),
  '6.1':'农民投书 · 托普基村三人联名要求另办农庄',
  '6.8':'家书摘抄 · 妻子写给丈夫的信',
  '6.15':'申诉摘要 · 库贝申讲述房屋被毁的经过',
  '6.18':'家书摘抄 · 罗戈娃的儿子从军营寄来剪报',
  '7.12':'报刊节录 · 拜谢伊托夫与舅舅梅萨加利',
  '8.1':'军邮摘报 · 寄给巴拉杜林与茹科夫的家乡消息',
  '8.2':'报纸内参 · 利特维诺夫看见的换粮车队',
  '8.3':'报纸内参 · 莫斯科匿名来信谈车站上的饥民',
  '8.26':'童年回忆 · 帕夫利奇卡与母亲藏起的玉米',
  '9.1':'申诉摘要 · 木工班长斯皮里多诺夫的家产',
  '9.2':'工人回忆 · 美国焊工约翰·斯科特在钢厂的见闻',
  '9.26':'口述与回忆转引 · 薇拉和古多夫的经历',
  '10.6':'回忆录节引 · 红色普梯洛夫工厂的公开信',
  '10.9':'工人回忆 · 罗伯特·罗宾逊的续约经历',
  '10.11':'军邮摘报 · 维丘加装卸工写给兄弟的信',
  '11.1':'焊工回忆 · 约翰·斯科特在电车上遇见老上司',
  '11.11':'机关转报 · 轧机电工加夫里洛夫算面包钱',
  '11.14':'地方报告 · 安费罗夫发放限购单',
  '12.2':'大会发言 · 斯达汉诺夫谈井下支护工',
  '12.21':'署名来信 · 维诺格拉多娃重回织机旁',
  '12.26':'会议转述 · 第一七二厂工长谈升职后的降薪',
  '13.20':'特报 · 萨利斯克装卸工和苏林厂工长的议论',
  '13.21':'内务局报告 · 莫斯科印刷工谈基洛夫遇害',
  '13.37':'工人回忆 · 科辛斯基母子离开列宁格勒',
  '14.18':'全会转述 · 女车工季亚琴科要求继续参加公共工作',
  '14.19':'干部发言 · 波斯特舍夫收回对绳索厂长的举荐',
  '14.39':'狱中求赦 · 布哈林愿意改名继续工作',
  '15.1':'家庭申诉 · 列维娜为教师丈夫作证',
  '15.7':'地方调查 · 切尔尼亚科夫谈退回区里的花名册',
  '15.10':'儿子回忆 · 瓦季姆·奥尔洛夫追查父亲的案卷',
  '16.38':'难民口述 · 苏珊向父亲许下归期',
  '16.41':'迁徙证言 · 贡谢夫斯基记下伐木定额',
  '16.47':'战俘日记 · 索尔斯基在林中记下两种时间',
  '17.17':'童年回忆 · 安妮在空袭中祈祷',
  '17.25':'问讯记录 · 维诺格拉多夫谈第四十四师的给养',
  '17.36':'童年回忆 · 彭蒂·佩萨里同母亲登上疏散列车',
  '18.8':'老兵口述 · 阿卜迪尔达耶夫从吉尔吉斯前往远东',
  '18.23':'来信 · 鲁达科夫谈装甲和发言机会',
  '18.43':'童年口述 · 瓦瑟尔曼家在六月深夜接到迁移通知',
  '19.1':'使馆日记 · 施塔克记录六月二十二日的清晨',
  '19.7':'士兵口述 · 科瓦连科谈布列斯特要塞里取水的危险',
  '19.27':'干部日记 · 波普德连科在切尔尼戈夫的空袭之夜',
  '20.1':'市民日记 · 米勒在莫斯科等电车',
  '20.17':'职工联署 · 没赶上列车的两名司机',
  '20.18':'工人团回忆 · 连长图尔金和地下室里的战士',
  '21.1':'女工手稿 · 赖莎和同伴的面包卡',
  '21.11':'车工手稿 · 克拉拉的换班日程',
  '21.38':'工人回忆 · 尼娜·佩尔纳奇在严寒中卸机床',
  '22.1':'学生日记 · 尤拉坚持给以后的人留几句话',
  '22.14':'馆员日记 · 奥尔加·胡泽记母亲去世的那天',
  '22.40':'司令员回忆 · 梅列茨科夫在指挥所等候突围消息',
  '23.15':'报务员回忆 · 柳德米拉过刻赤海峡',
  '23.23':'通信班长回忆 · 迈达尼克和突围路上的伤员',
  '23.36':'水兵回忆 · 姐姐玛丽亚最后一次发薪',
  '25.1':'德军坦克兵追忆 · 梅特尔曼和身后的呼喊',
  '25.10':'旅长回忆 · 菲利彭科在卡拉奇过河',
  '25.27':'德军日记 · 第七十九师运输队的食物和马匹',
  '24.1':'居民日记 · 安尼娅与谢拉菲玛的避弹壕',
  '24.14':'德军口述 · 明希和地下室里的红军',
  '24.19':'机枪手回忆 · 别洛夫记渡船上分信的人',
  '26.1':'工兵口述 · 布拉托夫没赶到斯大林格勒',
  '26.12':'筑路人口述 · 玛丽娅挥手送弹药列车',
  '26.36':'机枪手口述 · 绍伊赫特和副射手拖着马克沁撤退',
  '27.1':'游击队日记 · 舒卡耶夫记渡河的十一条船',
  '27.6':'居民日记 · 霍罗舒诺娃失窃的家庭相册',
  '27.11':'通信兵口述 · 科尔切姆金过河时小艇翻覆',
  '28.1':'通信兵口述 · 新兵格拉祖诺夫在康复营',
  '28.13':'日记节抄 · 维谢洛夫上士一周的党务工作',
  '28.37':'疏散居民来信 · 安德里延科愿做粗活换取返城机会',
  '29.1':'报务员口述 · 卡什普尔背着电台过德鲁季河',
  '29.14':'副官口述 · 库兹缅科遇到拒绝前进的自行火炮指挥员',
  '29.18':'坦克兵口述 · 涅恰耶夫记Ｔ七十履带下的沼泽',
  '30.1':'家书 · 弗拉基米尔·博格丹奇科夫写给家人的信',
  '30.2':'家庭回忆 · 伊戈尔·卡诺尼克记父亲和祖母回家',
  '30.3':'家属返城申诉 · 科斯坚科写给乌克兰领导人的信',
  '31.1':'坦克营长口述 · 奥特罗先科夫在布加勒斯特城外等候入城',
  '31.2':'工兵口述 · 达尼奇陪罗马尼亚军官布若尔回家',
  '31.45':'居民口述 · 耶诺·迪克把苏军领上楼去看父母',
  '32.1':'军人口述 · 舍韦廖夫搭乘坦克经过波兰',
  '32.2':'通信员回忆 · 谢莱维奇在格但斯克车站遇见的男子',
  '32.36':'团干部回忆 · 伊奥西夫·武尔在桥头堡借出的一本书',
  '33.2':'被捕者回忆 · 巴金斯基认出了卢比扬卡的院子',
  '33.12':'政治部转述 · 面包房工人斯捷普涅夫斯基想参加哪支军队',
  '33.1':'外交函件 · 波兰驻美大使切哈诺夫斯基追问谈判代表下落',
  '34.1':'报务员口述 · 涅韦任在国会大厦的墙上替战友签名',
  '34.34':'居民回忆 · 彼得·奥布斯特记母亲劝邻居们留下',
  '34.35':'幸存者访谈 · 拉赫尔·曼藏在衣柜后面的童年',
  '35.1':'幸存者访谈 · 瓦尔特·弗兰肯施泰因一家走出防空掩体',
  '35.2':'美国籍居民日记 · 玛格丽特·科彭家门上的国旗',
  '35.3':'少尉口述 · 乌斯秋戈夫回忆营里多出来的饭',
  '31.63':'被拘送者回忆 · 多萝特娅·赫尔曼在井下推煤车',
  '32.47':'报纸节引 · 莱昂纳德·库亚瓦在波兹南要塞架桥',
  '33.58':'家庭口述 · 扎泰家的煤气炉头从利沃夫带到弗罗茨瓦夫',
  '34.64':'翻译回忆 · 德恩贝格在柏林用扩音车传达投降消息',
  '35.47':'居民日记 · 卡尔·多伊特曼记下街上的清理队伍',
  '36.1':'通信兵口述 · 利莫娃躲在门后等母亲回家',
  '36.12':'报务员口述 · 季霍诺娃带妹妹一起去儿童之家',
  '36.24':'伤员口述 · 尤季茨基在医院借了一条马裤',
  '36.34':'步兵口述 · 阿尔捷米耶夫躺上兄弟的病床',
  '37.1':'童年回忆 · 斯大林格勒的孩子给布娃娃盖房子',
  '37.12':'设计师来信 · 西蒙诺夫为设计人员争取住房',
  '37.14':'工会会议报道 · 戈尔东要求修通往菜地的路',
  '37.23':'日记 · 沙波林娜去邮局领一笔汇款',
  '38.2':'邮件摘报 · 科瓦利算矿上的工资和伙食费',
  '38.12':'内务部转报 · 基尔索沃村妇女相约去要粮',
  '38.15':'童年回忆 · 兹翁斯基记得母亲换回的小面包',
  '38.35':'幸存者口述 · 扎基娅给自己办证明',
  '39.1':'组织者口述 · 莱萨克记布拉格学生走上街头',
  '39.16':'致总理信 · 科瓦奇为自己在土地改革中的工作辩护',
  '39.35':'学生回忆 · 洛茨基跟着队伍走上聂鲁达街',
  '39.48':'被囚者回忆 · 克内热维奇戴着学生帽登上裸岛',
  '40.1':'儿童来信 · 梅赛德斯·维尔德请飞行员认准花园里的白鸡',
  '40.6':'申诉信 · 米利恰科夫从诺里尔斯克请求重审',
  '40.20':'致斯大林信 · 勒尔纳少校质疑人事任免中的民族歧视',
  '40.21':'致斯大林信 · 梅利尼科夫中校检举分房舞弊时流露的反犹偏见',
  '41.1':'致斯大林信 · 米罗诺夫说一个农庄约有八十匹马，挽具只够五匹用',
  '41.21':'飞行员访谈 · 克拉马连科在空中听到朝鲜语的回答',
  '41.28':'医生回忆录 · 拉波波尔特夫妇准备入狱用的换洗衣物',
  '41.33':'服刑者口述 · 亚历山大·朱可夫指认哈巴罗夫斯克的营中合影',
  '42.1':'囚犯回忆 · 科斯京斯基记营里的罢工',
  '42.5':'机关转述 · 钳工阿基莫夫谈贝利亚倒台',
  '42.6':'内务部转报 · 基辅的布尔甘斯基担心重演大清洗',
  '42.8':'复查报告转述 · 波涅杰林娜为丈夫提出申诉',
  '43.2':'领班回忆 · 伊斯兰古洛夫封住井口后仍被免职',
  '43.15':'致报社信 · 戈尔巴涅夫斯卡娅记红场上被折坏的旗帜',
  '43.28':'地下刊物转述 · 库科巴卡去信向勃列日涅夫反映违反安全规程的事',
  '43.33':'军官访谈 · 津法在喀布尔汽车营接手几本账簿',
  '44.1':'居民口述 · 加琳娜和母亲乘疏散车离开普里皮亚季',
  '44.2':'值长访谈 · 特列古布回忆切尔诺贝利四号机组交班',
  '44.27':'人民代表大会发言 · 萨哈罗夫提议苏联法律须经共和国批准',
  '44.30':'工段长回忆 · 基斯利岑遇见邻矿来劝停工的人',
  '45.5':'作家回忆 · 伊利切夫斯基采蘑菇归来遇见坦克',
  '45.6':'展览采访摘录 · 母亲接到儿子的电话后赶往白宫',
  '45.8':'致党中央的建议书 · 克留奇科夫提议撤销国家安全委员会第五局',
  '45.20':'政府决议转述 · 拉斯帕茨卡亚矿等企业劳动集体要求改隶'
 }
 const records=new Map()
 for(const book of stories)for(const [id,n] of Object.entries(book.notes)){
  const entry=records.get(n.url)||{url:n.url,source:new URL(n.url).hostname.replace(/^www\./,''),rows:[]}
  const key='data-note="'+id+'"'
  const places=book.sections.flatMap((s,j)=>s.body.includes(key)?[[j+1,s.name]]:[])
  if(book.lead.includes(key))places.unshift([0,'开篇'])
  if(!places.length)throw Error('缺失档案正文位置 '+n.label)
  entry.rows.push({...n,id,book:book.i,places,witness:witnesses[book.i+'.'+id]})
  records.set(n.url,entry)
 }
 const list=[...records.values()],local=list.filter(r=>r.source==='sorgesu.com')
 const linked=new Set(list.flatMap(r=>r.rows.filter(n=>n.witness).map(n=>n.book+'.'+n.id)))
 const missing=Object.keys(witnesses).filter(k=>!linked.has(k))
 if(missing.length)throw Error('证言索引找不到对应注号 '+missing.join('、'))
 const range=periods[0].split('—')[0]+'—'+periods.at(-1).split('—')[1]
 const heading=issue(sets.length-1).slice(1)+'史料索引'
 const links=sets.map((name,i)=>'<a href="'+firstIn[i]+'.html#series" title="'+h(name)+'" aria-label="'+issue(i)+' · '+h(name)+'" data-short="'+issue(i).slice(1)+'" data-issue="'+(i+1)+'">'+issue(i)+'</a>').join('')
 const series=sets.map((name,i)=>'<option value="set'+(i+1)+'">'+issue(i)+' · '+h(name)+'</option>').join('')
 const readings=voices.map((name,i)=>name?'<option value="voices'+(i===1?'':i+1)+'">'+issue(i)+'选读 · '+h(name)+'</option>':'').reverse().join('')
 const refTitle=i=>(i>40?issue(group(i))+' · ':'')+partLabel(i)
 const bookPart=Object.fromEntries(stories.map(b=>[b.i,group(b.i)+1]))
 const options=stories.map(b=>'<option value="'+b.i+'">'+refTitle(b.i)+'　'+h(b.title)+'</option>').join('')
 const cards=list.map(r=>'<li data-books="'+r.rows.map(n=>n.book).join(' ')+'" data-site="'+r.source+'"><small>'+r.source+'　'+h(r.url.match(/ISTMAT-\d+/)?.[0]||r.url.match(/istmat\.org\/node\/(\d+)/)?.[1]||'')+'</small><h2><a target="_blank" rel="noopener" href="'+h(r.url)+'">'+h(r.rows[0].label)+' ↗</a></h2>'+
 r.rows.map(n=>'<div data-part="'+n.book+'" data-label="'+h(n.label)+'">'+(n.witness?'<strong>'+h(n.witness)+'</strong>':'')+'<p>'+h(n.why)+'</p>'+n.places.map(([k,t])=>'<a href="'+n.book+'.html#'+(k?'s'+k:'start')+'">'+refTitle(n.book)+' · '+h(t)+' →</a>').join('')+'</div>').join('')+'</li>').join('\n')
 generate('data/turn/archive.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${heading} · 布尔什维克</title>
<style>${css}
main{max-width:880px;padding:44px 0}h1{margin:8px 0 20px}
form{display:grid;gap:12px;grid-template-columns:minmax(0,1.5fr) 1fr;align-items:center;margin-block:30px 8px}
input,select{max-width:100%;min-width:0;font:inherit;padding:10px;background:var(--panel);color:var(--ink);border:1px solid var(--rule)}
input[type=search]{grid-column:1/-1}
label{padding:12px 0;cursor:pointer}
ol{list-style:none;padding:0}
li{border-top:1px solid var(--rule);padding:20px 0}
h2{margin:.24em 0;font-size:22px;text-wrap:balance}
li strong{display:block;color:var(--red);font:600 16px/1.6 var(--sans);margin-top:12px}
li p{color:var(--dim);margin:4px 0}
li div a{display:inline-block;font-size:15px;padding:10px 16px 4px 0}
header div{justify-content:space-between;gap:clamp(6px,.85vw,16px);height:auto;min-height:60px}
header a{min-width:44px;min-height:44px;display:grid;place-items:center;padding-block:10px;white-space:nowrap}
header a[aria-current]{box-shadow:inset 0 -2px currentColor;font-weight:700}
header .logo{display:flex;align-items:center;margin-right:auto;gap:6px}
@media(max-width:1190px){
 header div{display:grid;grid-template-columns:repeat(${sets.length+1},minmax(0,1fr));min-height:48px;gap:0;padding-inline:2vw}
 header a:not(.logo){font-size:14px;min-width:0;line-height:20px;padding-block:12px}
 .logo span{display:none}
 header .logo{margin:0;font-size:22px;line-height:44px;padding-block:0;justify-content:center}
}
@media(max-width:940px){
 :root{scroll-padding-top:101px}
 header div{grid-template-columns:repeat(7,minmax(0,1fr));padding-inline:1vw}
 header a:nth-child(n+8){border-top:1px solid var(--rule)}
 header a:not(.logo){padding-block:10px}
}
@media(max-width:670px){
 main{padding-block:25px}
 #period span{display:block}
 #period i{display:none}
 form{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin:18px 0 8px}
 select,input[type=search]{width:100%;min-height:46px;font-size:16px;text-overflow:ellipsis}
 label{display:flex;align-items:center;gap:6px;padding:8px 0;min-height:44px}
 input[type=checkbox]{width:18px;height:18px}
 li div a{display:block;min-height:44px;padding:10px 0}
}
@media(max-width:470px){
 header a:not(.logo){display:flex;align-items:center;justify-content:center;font-size:0}
 header a[data-short]::after{content:attr(data-short);font-size:clamp(12px,3.8vw,14px)}
}
</style></head><body id="top">
<header><div><a class="logo" href="../../index.html" aria-label="布尔什维克首页"><b>★</b><span> 布尔什维克</span></a>${links}</div></header>
<main><small id="period">${range}　 /　 档案长篇</small><h1>${heading}</h1>
<p>按链接合并为 ${list.length} 条，其中 ${local.length} 条来自苏俄历史原始文献库。点击题名查阅外站材料，点击节名回到用过这份材料的正文。书目信息可离线查看。</p>
<form hidden style="display:none"><input type="search" placeholder="查题名、机构、年份或档号" aria-label="查找史料"><select aria-label="按篇筛选"><option value="">${issue(sets.length-1).slice(1)} · 全部文章</option>${series}${readings}${options}</select><label><input type="checkbox"> 仅苏俄历史原始文献库</label></form>
<p id="voicesNote" hidden>选读收录当时的发言、书信、日记、机关转述与事后回忆。各条注明记录形式，机关转述的措辞可能与当事人的原话有出入。点击节名可读中文叙述，点击题名可核对来源。</p><output aria-live="polite"></output><ol>${cards}</ol></main>
<script>
const form=document.querySelector('form')
const rows=Array.from(document.querySelectorAll('li'),item=>{
 const source=item.querySelector('small').textContent
 const parts=Array.from(item.querySelectorAll('[data-part]'),part=>({
  part,personal:!!part.querySelector('strong'),
  text:(source+' '+part.dataset.label+' '+part.textContent).toLowerCase()
 }))
 return {item,parts,heading:item.querySelector('h2 a')}
})
form.hidden=false
form.style.display=''
form.onsubmit=e=>e.preventDefault()
const scope=form.querySelector('select')
const fromHash=()=>{
 const value=location.hash.slice(1)
 scope.value=Array.from(scope.options).some(o=>o.value===value)?value:''
 filter()
}
const partsForBook=${JSON.stringify(bookPart)}
const chosen=(value,no,personal)=>{
 const part=partsForBook[no]
 if(value.startsWith('voices'))return personal&&part===Number(value.slice(6)||2)
 return !value||value==='set'+part||value===no
}
function filter(){
 const [q,book,source]=form.elements
 const issue=Number(book.value.replace(/^voices$/, 'voices2').replace(/^(?:set|voices)/,''))
 const part=book.value===String(issue)?partsForBook[issue]:issue
 const label=scope.querySelector('option[value="set'+part+'"]')
 const dates=${JSON.stringify(periods)}
 for(const link of document.querySelectorAll('header [data-issue]')){
  if(Number(link.dataset.issue)===part)link.setAttribute('aria-current','true')
  else link.removeAttribute('aria-current')
 }
 const period=document.getElementById('period')
 if(label){
  const [issue,title]=label.textContent.split(' · ')
  const name=document.createElement('span'),dot=document.createElement('i')
  name.textContent=title
  dot.textContent=' · '
  period.textContent=dates[part-1]+'　 /　 '+issue
  period.append(dot,name)
 }else period.textContent='${range}　 /　 档案长篇'
 document.getElementById('voicesNote').hidden=!book.value.startsWith('voices')
 const words=q.value.trim().toLowerCase().split(/\\s+/).filter(Boolean)
 let found=0
 for(const {item,parts,heading} of rows){
  if(source.checked&&item.dataset.site!=='sorgesu.com'){if(!item.hidden)item.hidden=true;continue}
  let label=''
  for(const {part,personal,text} of parts){
   const hidden=!chosen(book.value,part.dataset.part,personal)||!words.every(word=>text.includes(word))
   if(part.hidden!==hidden)part.hidden=hidden
   if(!hidden&&!label)label=part.dataset.label
  }
  const hidden=!label
  if(item.hidden!==hidden)item.hidden=hidden
  if(label){
   if(heading.textContent!==label+' ↗')heading.textContent=label+' ↗'
   found++
  }
 }
 document.querySelector('output').textContent=found?'找到 '+found+' 条材料':'未找到匹配的材料，请更换关键词或取消筛选。'
}
form.querySelector('input[type=search]').addEventListener('input',filter)
form.addEventListener('change',event=>{
 if(event.target.type==='search')return
 filter()
 if(event.target!==scope)return
 if(/^https?:$/.test(location.protocol))history.replaceState(null,'',location.pathname+location.search+(scope.value?'#'+scope.value:''))
})
window.addEventListener('hashchange',fromHash)
fromHash()
</script></body></html>\n`)
}
