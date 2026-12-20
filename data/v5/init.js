'use strict'
window.POSTWAR=[]
;(()=>{
 const pages={"1":"https://commons.wikimedia.org/wiki/File%3ARIAN_archive_62167_Meeting_of_demobees_at_the_Rzhevsky_Railway_Station.jpg","2":"https://commons.wikimedia.org/wiki/File%3A%D0%A5%D0%BB%D0%B5%D0%B1%D0%BD%D1%8B%D0%B5_%D0%BA%D0%B0%D1%80%D1%82%D0%BE%D1%87%D0%BA%D0%B8._%D0%94%D0%BE%D0%BD%D0%B1%D0%B0%D1%81%D1%81.1947_%D0%B3..jpg","3":"https://commons.wikimedia.org/wiki/File%3AC-54_landing_at_Tempelhof.jpg","4":"https://commons.wikimedia.org/wiki/File%3AKorean_War_armistice_agreement_1953.jpg","5":"https://commons.wikimedia.org/wiki/File%3AStalin%27s_funeral.jpg","6":"https://commons.wikimedia.org/wiki/File%3ABundesarchiv_Bild_146-2003-0031%2C_Berlin%2C_Aufstand%2C_Bauarbeiter.jpg","7":"https://commons.wikimedia.org/wiki/File%3AStamp_of_USSR_1954.jpg","8":"https://commons.wikimedia.org/wiki/File%3ARIAN_archive_476913_Rally_of_%22Democratic_Union%22_in_Pushkin_Square.jpg"}
 const photos=[
 ['迎接复员军人的莫斯科勒热夫车站','1945.08.25','RIA Novosti archive, image #62167 / Morozov / CC-BY-SA 3.0','CC BY-SA 3.0','人群迎上前，士兵还戴着勋章。照片结束在团聚的那一刻。要知道谁给他们安排工作、谁能拿到冬衣，还得跟着他们离开车站。'],
 ['顿巴斯的面包票','1947.12','Henezis · 2020 年摄影','CC BY-SA 4.0','票上的十二月格子并未全部剪去。废票证使剩余的格子突然失去用途。票面能告诉人们凭证领购的规则，却不能告诉我们那天商店是否有足够的面包。'],
 ['滕珀尔霍夫机场外观看空运的孩子','1948','Henry Ries / USAF · 美国国会图书馆','美国公有领域','柏林空运期间，一架 C-54 从孩子头顶掠过。空中走廊是西方占领区维持补给的通路，也把封锁的政治后果变成每天都能看见的景象。'],
 ['板门店停战协定签字现场','1953.07.27','F. Kazukaitis / U.S. Navy · 美国国防部','美国公有领域','左侧为联合国军代表哈里森，右侧为朝鲜人民军与中国人民志愿军代表南日。苏联没有坐到这两张桌子前。判断谁能决定战争持续多久，还要读谈判代表与后方之间的电报。'],
 ['从美国使馆一侧拍摄的斯大林葬礼','1953.03.09','Martin Manhoff / U.S. Army · Manhoff Archive','美国公有领域','远处排开的人群与封闭的街道同属这场仪式。相机在楼上，无法替在街上等候的人说明，他们因何而来。'],
 ['东柏林莱比锡大街与威廉大街交叉口的建筑工人','1953.06.17','Bundesarchiv, Bild 146-2003-0031 / CC-BY-SA 3.0 DE','CC BY-SA 3.0 DE','联邦档案馆把画面中的人辨认为示威的建筑工人。有关劳动定额的争执从工地走进街道。照片并不提供每一个参加者的政治主张。'],
 ['苏联“建设者日”邮票','1956','苏联邮政 · Post of USSR','苏联官方邮票，维基共享资源标为公有领域','这枚邮票发行于本卷时限以后，用作战后工业形象的回望。画面把建设者的节日表现为工地、起重机与设备。它没有记录本章的电站或计算机实验室。'],
 ['莫斯科普希金广场的“民主联盟”集会','1989.10.20','RIA Novosti archive, image #476913 / Alexei Boitsov / CC-BY-SA 3.0','CC BY-SA 3.0','示威者举着一幅指斥共青团干部靠青年供养的标语，背后是带有领袖肖像的墙面。档案把场合标为“民主联盟”未经批准的集会。这里呈现一种政治语言，不宜据此断言全体青年都这样想。']
 ]
 window.VOL5_PHOTOS=photos.map(([title,date,credit,rights,note],i)=>({
  id:'v5-plate-'+(37+i),title,date,credit,rights,note,src:'assets/v5/'+(37+i)+'.jpg',
  url:pages[i+1].replace('File%3A','File:'),
  related:rights.startsWith('CC')?[['https://creativecommons.org/licenses/by-sa/'+(i===1?'4.0/':i===5?'3.0/de/':'3.0/'),'授权说明 · '+rights]]:[]
 }))
})()
