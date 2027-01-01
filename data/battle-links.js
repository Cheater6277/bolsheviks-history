'use strict'
// Reading links and static previews don't require interactive map geometry.
window.battleLinks=(()=>{
 const campaigns=window.BATTLE_LIST
 const find=id=>campaigns.find(c=>c.id===id)
 const forChapter=id=>campaigns.filter(c=>c.chapter===id)
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const icon=(path,size=22)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
 const mapSymbol=icon('M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',19)
 const url=(chapter,c,i=0)=>'#chapter/'+chapter+'/map/'+c.id+'/'+(i+1)
 const launch=(id)=>{
  const group=forChapter(id)
  if(!group.length)return ''
  const first=group[0]
  const title=({5:'从伏尔加河到克里米亚',34:'斯大林格勒与库尔斯克',36:'从白俄罗斯到柏林'})[id]||first.name
  return `<section class="battleInvite">
   <a class="battleEntry" href="${url(id,first)}" data-battle-link>
    <div><small>${mapSymbol} 战役地图　/　${group.reduce((n,c)=>n+c.count,0)} 个阶段</small>
     <h2>${clean(title)}</h2><span>${['moscow','stalingrad'].includes(first.id)?'沿时间轴追踪战线，点番号查部队档案':'拖动时间轴，查看部队调动'}　↗</span>
    </div><img alt="" loading="lazy" decoding="async" src="assets/battles/${id}.webp">
   </a>
   ${group.length>1?`<nav aria-label="选择本章战场">${group.map(c=>`<a href="${url(id,c)}" data-battle-link>${clean(c.name)} ↗</a>`).join('')}</nav>`:''}
  </section>`
 }
 // Reading links follow the actual section order of each chapter.
 const related={
  1:{9:['retreat']},4:{5:['brest']},5:{2:['east'],13:['east','south','petrograd'],18:['warsaw','crimea']},
  8:{2:['warsaw'],4:['primorye']},28:{7:['winter-war']},
  29:{9:['barbarossa'],13:['barbarossa']},30:{5:['moscow'],14:['moscow']},31:{1:['barbarossa','moscow']},
  32:{1:['leningrad'],5:['leningrad'],13:['leningrad']},33:{1:['barbarossa']},34:{2:['stalingrad'],9:['stalingrad'],11:['kursk'],14:['kursk']},36:{1:['bagration'],4:['bagration'],6:['berlin'],9:['berlin'],12:['berlin']}
 }
 const phaseAt={'5/3/east':3,'5/5/warsaw':4,'8/1/warsaw':4,'8/3/primorye':3,'29/9/barbarossa':2,'29/13/barbarossa':3,
  '30/5/moscow':2,'30/14/moscow':4,'31/1/barbarossa':3,'32/1/leningrad':2,'32/5/leningrad':3,'32/13/leningrad':5,
  '33/1/barbarossa':5,'34/2/stalingrad':2,'34/9/stalingrad':3,'34/14/kursk':3,'36/4/bagration':5,'36/9/berlin':4,'36/12/berlin':5}
 const passage=(chapter,n)=>{
  const list=(related[chapter]?.[n]||[]).map(find).filter(Boolean)
  return list.length?`<nav class="battleHere" aria-label="相关战役">${list.map(c=>`<a href="${url(chapter,c,(phaseAt[chapter+'/'+n+'/'+c.id]||1)-1)}" data-battle-link>${mapSymbol} ${clean(c.name)}　↗</a>`).join('')}</nav>`:''
 }
 let previousHash
 document.addEventListener('click',ev=>{
  if(!ev.ctrlKey&&!ev.shiftKey&&!ev.metaKey&&ev.target.closest('[data-battle-link]'))previousHash=location.hash
 },true)
 return {launch,passage,from(){const hash=previousHash;previousHash=null;return hash}}
})()
