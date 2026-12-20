'use strict'
window.SEVENTH=[]
;(()=>{
 const pages=[
 "https://commons.wikimedia.org/wiki/File:A._Kosygin_1967.jpg",
 "https://commons.wikimedia.org/wiki/File:RIAN_archive_30624_Orenburg-Western_Border_Pipeline.jpg",
 "https://commons.wikimedia.org/wiki/File:Prague-1968-street-scene.jpg",
 "https://commons.wikimedia.org/wiki/File:Zhenbao_island.png",
 "https://www.nasa.gov/history/45-years-ago-historic-handshake-in-space/",
 "https://commons.wikimedia.org/wiki/File:RIAN_archive_664363_Afghan_War_of_1979-88.jpg",
 "https://commons.wikimedia.org/wiki/File:Brezhnev_1973.jpg"
]
 const albums=[
 ['格拉斯伯勒会晤期间的柯西金','1967.06','Kevin Smith · LBJ Library，Santiago Casuriaga 裁切','公有领域','1967 年访美时的影像，2012 年为裁切版上传年份。'],
 ['奥伦堡至苏联西部边界输气管线工地','1976.08.29','RIA Novosti archive, image #30624 / E. Kotliakov / CC-BY-SA 3.0','CC BY-SA 3.0','两名工人踩在尚未焊接的管段上。这条线运送天然气。文中还涉及西西伯利亚的原油生产，两项工程须区分。'],
 ['布拉格街头燃烧的坦克与人群','1968.08','Reijo Nikkilä · 芬兰广播公司','公有领域','芬兰记者镜头里的街道。拍摄者的位置能看清坦克周围的人，却不能回答城外各支军队收到了什么命令。'],
 ['乌苏里江与珍宝岛位置示意','2005 年上传','Zhuwq · 中文维基百科','CC BY-SA 3.0','后绘位置图。地名和画法沿用制作者标法，不能据此复原 1969 年双方巡逻范围、河道位置或确定当时的法律边界。请放大查看。'],
 ['从阿波罗飞船拍摄对接前的联盟号','1975.07.17','NASA · AST-01-056','NASA 公开影像','美苏在轨道上共同试验对接。地球上，两国仍在谈判如何核实对方是否遵守武器限制。'],
 ['喀布尔的苏军士兵','1986.10.01','RIA Novosti archive, image #664363 / Alexandr Graschenkov / CC-BY-SA 3.0','CC BY-SA 3.0','照片拍于本卷时间范围之后，记录延续到八十年代后半期的驻军生活。无法据此辨认 1979 年参加行动的人。'],
 ['访美期间的勃列日涅夫','1973.06.19','Robert L. Knudsen · 美国国家档案馆','公有领域','勃列日涅夫访美第二天的肖像。封面另用了本卷奥伦堡管线工地与阿波罗拍摄的联盟号，三幅照片分别摄于不同年份。']
 ]
 window.VOL7_PHOTOS=albums.map(([title,date,credit,rights,note],i)=>({
  id:'v7-plate-'+(51+i),title,date,credit,rights,note,url:pages[i],src:'assets/v7/'+(51+i)+(i===3?'.png':'.jpg'),
  related:rights==='CC BY-SA 3.0'?[['https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0']]:[]
 }))
 window.VOL7_PHOTOS.push({...window.VOL5_PHOTOS.at(-1),id:'v7-plate-58'})
})()
