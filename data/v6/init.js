'use strict'
window.SIXTH=[]
;(()=>{
 const pages=["https://commons.wikimedia.org/wiki/File:1956_Press_Photo_Communist_Party_Secretary_Nikita_S._Khrushchev_in_Moscow_%28cropped%29.jpg",null,null,null,null,null,null]
 const albums=[
 ['赫鲁晓夫的报刊肖像','1954 年原照，1956 年版','塔斯社 TASS','公有领域','这幅供报刊刊载的肖像经过修饰。档案保留了不止一个版本。二十大报告在闭门会上作出，照片没有记录报告现场。'],
 ['布达佩斯街头的斯大林像残件','1956.10.23','Fortepan / Hofbauer Róbert · 93004','CC BY-SA 3.0','大环路和拉科齐路交叉口。铜像被拆解之后，人们怎样处理那座城里的警察、工厂和政府，远没有达成一致。现场原片由 Fortepan 提供。'],
 ['东哈萨克斯坦州先进国营农场的拖拉机队','1955.04.17','Г. Емельянов / ТАСС · 110937','公有领域','照片拍摄于乌兰区。画面里有拖拉机和可耕的平地。粮食收获后还有多远才到粮库，照片没有告诉我们。'],
 ['莫斯科住宅工地','1959.04.14','莫斯科市档案总局 · Mos.ru','CC BY 4.0','楼体已经成排，工地上还能看到堆放的构件。建成面积、交钥匙和一家人第一次有自己的厨房，是三种不同的时间记录。'],
 ['毛泽东与赫鲁晓夫在北京','1958','摄影者未署名 · UPI / 美国国会图书馆，3c11093','美国公有领域','两人坐得很近，赫鲁晓夫手里还拿着折扇。谈一座电台由谁出钱、谁来管理，要另查谈话记录。'],
 ['圣克里斯托瓦尔一号导弹阵地的航空照片','1962.10.25','美国国防部 / 肯尼迪总统图书馆','美国公有领域','分析人员已经给影像加上题签和标识。此图摄于美国宣布海上隔离以后，不能用来替代十月十四日那批最初引起华盛顿警觉的底片。'],
 ['赫鲁晓夫与捷列什科娃等航天员在列宁墓观礼台','1963.06.22','RIA Novosti archive, image #159271 / V. Malyshev / CC-BY-SA 3.0','CC BY-SA 3.0','画面还有波波维奇和加加林。捷列什科娃完成太空飞行三天后，国家领导人与航天员共同在公众面前出现。本卷封面使用这张照片。']
 ]
 window.VOL6_PHOTOS=albums.map(([title,date,credit,rights,note],i)=>({
  id:'v6-plate-'+(44+i),title,date,credit,rights,note,url:pages[i],src:'assets/v6/'+(44+i)+'.jpg',
  related:i===1||i===6?[['https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0'],...(i===1?[['https://fortepan.hu/en/photos/?id=93004','Fortepan 馆藏']]:[])]:i===3?[['https://creativecommons.org/licenses/by/4.0/','CC BY 4.0']]:[]
 }))
 window.VOL6_PHOTOS.push({...window.VOL5_PHOTOS.at(-1),id:'v6-plate-51'})
})()
