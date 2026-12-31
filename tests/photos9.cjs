// Reuse the source volume's credit and local image when the photograph recurs.
module.exports = photos => {
 const reuse=(id,ch)=>{
  const p=photos.find(p=>p.id.endsWith('-plate-'+ch))
  if(!p?.url)throw Error('缺少原图出处 '+ch)
  const [creditUrl,creditLabel]=p.related?.find(([url])=>url.includes('creativecommons.org'))||[]
  return {...p,id,creditUrl,creditLabel,note:p.note+' '+p.credit+' · '+p.rights}
 }
 return [
  reuse('t41a',41),reuse('t41b',40),reuse('t42a',44),reuse('t42b',42),
  reuse('t43a',52),reuse('t43b',51),reuse('t44a',58),
  {
   id:'t44b',title:'顿涅茨克州党委附近的矿工与鲁赫运动集会',date:'约 1990',
   src:'assets/turn9/t44b.jpg',url:'https://commons.wikimedia.org/wiki/File:Шахтарсько-Рухівський_мітинг_біля_Донецького_обкому_КПУ._1990.JPG',
   note:'资料页题名把这次集会系于 1990 年，日期栏另载 2010 年 11 月 8 日。不能据此确认某一天的停工人数。М. Яковенко、В. Білецький，维基共享资源标为公有领域。'
  },
  {
   id:'t45a',title:'白宫入口附近的坦克，莫斯科红普列斯尼亚河岸',date:'1991.08.20',
   src:'assets/turn9/t45a.jpg',url:"https://commons.wikimedia.org/wiki/File:Yeltsin's_tanks_(8000380340).jpg",
   note:'从这里可以看清装甲车辆与人行道的距离。照片无法说明车内的人接到了哪一方的命令。摄影 Ole Husby。网页采用缩略图。',creditLabel:'CC BY-SA 2.0',creditUrl:'https://creativecommons.org/licenses/by-sa/2.0/'
  },
  {
   id:'t45b',title:'白宫附近驼背桥上的路障',date:'1991.08.22',
   src:'assets/turn9/t45b.jpg',url:'https://commons.wikimedia.org/wiki/File:1991-Barrikad-BelyDom.jpg',
   note:'摄于莫斯科撤军命令下达的次日。修筑路障留下的痕迹，与二十日夜间守卫者所面对的现场有时间差。摄影 Ivan Petrovich Vtorov。网页采用缩略图。',creditLabel:'CC BY-SA 4.0',creditUrl:'https://creativecommons.org/licenses/by-sa/4.0/'
  }
 ]
}
