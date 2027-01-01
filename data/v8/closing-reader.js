'use strict'
function closingLinks(list){
 return `<div class="closingLinks">${join(list,([title,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ${icon('open',13)}</a>`)}</div>`
}
function closingGuide(c){
 const paths=[[1,'从五十二个签名开始'],[5,'谁来重建工人阶级'],[8,'工业化、饥荒与清洗'],[11,'战争和胜利后的权利'],[15,'计划、自治与党的改革'],[18,'矿工、共和国和联盟'],[20,'信仰与组织的遗产']]
 const ref=n=>c.sources[c.bookRefs[n]-1][1],mp=n=>ref(10).split('#')[0]+'#page='+n
 const books=[
  ['马克思、列宁与公共开支','分配前须扣除什么？谁有能力参与管理？从两本书回看晚年列宁给监督者争取的时间。',[['哥达纲领批判',ref('gotha')],['国家与革命',ref(9)],['改组工农检查院',ref(19)]]],
  ['梅洛庞蒂《辩证法的历险》','从布列斯特的争论开始。第二章问演说者为何也鼓掌。第四章追到少数派服从的限度，第五章让工人干脆缺席。读到尾声，再回序言，看看批判掌权以后能否批判自身。页码依 1955 年法文版。',[
   ['序言全文',ref(29)],['第二章 · 77 页',ref(12)],['第四章 · 116 页',ref(10)],['第五章 · 167 页',ref(37)],['尾声 · 301 页',mp(210)],['结尾 · 337 页',ref(11)],['法文全书目录',ref(10).replace(/\.pdf#.*/,'.html')],['英译本借阅','https://archive.org/details/adventuresofdial00merl']]],
  ['梅洛庞蒂《知觉现象学》','第三部第三章〈自由〉。从 506 页起读雇农和佃农的遭遇，再看作者为什么要写俄国农民在 1917 年能够看见多远。',[['法文 · 自由',ref(4)]]],
  ['列宁的工会争论','先看争论中的即席发言，再看订正，最后读新经济政策下的提纲草案。把第三条一直读到第九条，留意哪一级组织有最后裁决权。',[['1920 · 发言',ref(2)],['中文全篇',c.documents[1].more[0][1]],['1921 · 订正',ref(36)],['1922 · 草案',ref(3)],['中文全篇',c.documents[2].more[0][1]]]],
  ['黑格尔与齐泽克《绝对反冲》','对读《逻辑学》俄译本第 21 页和《绝对反冲》导论开头。回到《精神现象学》第六章，读绝对自由怎样在政府的行动里变成一派。',[['本质论 · 俄译',ref(5)],['英文导论',ref(6)],...c.documents[11].more,['精神现象学 · 俄译',ref(15)]]],
  ['齐泽克《意识形态的崇高客体》','循英文版 164、196、225 页，读“人民”的循环定义、被告的忠诚，再读反官僚的要求如何被官僚接过去。',[['第四章',ref(13)],['信念与委托',ref('belief')],...c.documents[10].more]],
  ['拉康第十六研讨班与齐泽克《剩余享乐》','拉康的两次授课分别讲放弃享乐与阶级意识。齐泽克的英文试读本在序曲第 5—6 页讨论克制带来的满足。',[['1968 年 11 月 13 日',ref(17)],['1969 年 2 月 12 日',ref(14)],['《剩余享乐》试读',ref(18)]]]
 ]
 return `<aside class="closingGuide" aria-label="终章阅读路径">
 <details><summary>从哪一节读起</summary>
 <div>${join(paths,([i,name])=>`<button data-hop="[data-endpart='${i}']"><span>${pad(i)}</span>${name}${icon('down',15)}</button>`)}</div>
 </details>
 <p>从第八卷的末尾回望全书。各节下方可核对原文，或回到<a class="inlineLink" href="data/turn/45.html">《联盟的最后一年》 ↗</a>查阅事件经过。</p></aside>
 <details class="closingShelf"><summary>${icon('book',19)} 读原著 <span>版本与章节定位</span>${icon('down',16)}</summary>
 <p>节末的摘译与导读可以离线阅读。以下链接打开原著，部分站点可能要求验证或登录。若电子本未自动跳页，可按所列纸本页码查找。</p>
 ${join(books,([name,desc,links])=>`<section><strong>${name}</strong><p>${desc}</p>${closingLinks(links)}</section>`)}
 </details>`
}
function closingTexts(c,i){
 const docs=c.documents.map((d,j)=>({...d,key:c.docs[j]})).filter(d=>d.part===i+1)
 const lang={'法文':'fr','俄文':'ru','俄文转引':'ru','英文':'en'}
 return docs.length?`<div class="closingTexts">${join(docs,d=>`
 <details class="closeReading"><summary><b>对读</b><span>${esc(d.name)}</span>${icon('down',16)}</summary>
 <div><small>${esc(d.lang)}摘录</small><blockquote lang="${lang[d.lang]||'und'}">${esc(d.text)}</blockquote>
 <small>中文摘译</small><blockquote>${esc(d.zh)}</blockquote><p>${esc(d.note)}</p>
 ${closingLinks([[d.ref===18?'英文试读':'打开所据文本',c.sources[d.ref-1][1]],...(d.more||[])])}
 <a href="#doc/${d.key}">在文献册中对读 ${icon('book',14)}</a></div>
 </details>`)}</div>`:''
}

function closingReturn(i){
 const rows={
  3:[1,5,'报务员上了战场','内战中的红军与白军'],
  6:[2,9,'谁支配通往巴统的铁路','格鲁吉亚争端'],
  9:[3,24,'地方追加的限额','大清洗的秘密行动'],
  11:[4,30,'没等到车的十一名职工','莫斯科保卫战'],
  12:[5,38,'领到粮卡以后','战后的饥荒'],
  13:[6,47,'谁能把两笔账放在一起','新切尔卡斯克'],
  15:[7,57,'名单外的姓名','干部的任期与工人的代表'],
  18:[8,66,'劳动手册越过国界','工龄比国家长']
 }
 const row=rows[i]
 if(!row)return ''
 const [vol,n,label,title]=row
 return '<a class="finaleBack" href="'+nodeUrl(chapterEntry(n))+'"><span>回读第'+numeral[vol]+'卷　·　'+title+'</span><b>'+label+' '+icon('open',16)+'</b></a>'
}
