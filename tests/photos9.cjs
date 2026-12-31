// Reuse the source volume's credit and local image when the photograph recurs.
module.exports = photos => {
 const reuse=(id,ch)=>{
  const p=photos.find(p=>p.id.endsWith('-plate-'+ch))
  if(!p?.url)throw Error('缺少原图出处 '+ch)
  const [creditUrl,creditLabel]=p.related?.find(([url])=>url.includes('creativecommons.org'))||[]
  return {...p,id,creditUrl,creditLabel,note:p.note+' '+p.credit+' · '+p.rights}
 }
 return [
  {
   id:'t901a',title:'“共同劳动”集体农庄收马铃薯，叶尔莫洛沃村',date:'约 1950',
   src:'assets/turn9/t901a.jpg',url:'https://commons.wikimedia.org/wiki/File:Миронова_М.П._1947.jpg',
   note:'卡车停在地里，庄员正把马铃薯从桶里装进麻袋。右下题记称左一为玛尔法·巴甫洛夫娜·米罗诺娃。文件名有 1947，题记和日期栏均作 1950。署名 54 Миронов В。网页缩放。',creditLabel:'CC BY-SA 4.0',creditUrl:'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  {
   id:'t901b',title:'收音机旁的斯塔罗夫一家，加里宁格勒州“胜利”集体农庄',date:'1950',
   src:'assets/turn9/t901b.jpg',url:'https://commons.wikimedia.org/wiki/File:Семья_колхозника_Старова_В.В._в_своем_доме.jpg',
   note:'父亲和儿子分站在收音机两边。塔斯社把这台电器放在一幅农家合影的中心，照片没有注明型号和售价。亚历山大·季特洛夫摄，俄国家博物馆藏品目录 22852303。维基共享资源标为公有领域。'
  },
  {
   id:'t902a',title:'美军照相枪拍到的米格－15，朝鲜上空',date:'1953.04',
   src:'assets/turn9/t902a.jpg',url:'https://commons.wikimedia.org/wiki/File:MiG-15_Over_Korea.jpg',
   note:'连续画面留下了机身和曳烟。仅凭机型认不出驾驶员是哪一国派来的。美国陆军遗产与教育中心藏，维基共享资源标为美国公有领域。'
  },
  {
   id:'t902b',title:'美军飞机投弹后拉起，鸭绿江双桥朝鲜一端',date:'1950.11.15',
   src:'assets/turn9/t902b.jpg',url:'https://commons.wikimedia.org/wiki/File:Yalu_bridges_AD-3_Nov1950.jpg',
   note:'照片上方可见刚刚结束俯冲的 AD-3 攻击机。桥头靠新义州一岸，江对面是中国。美国海军照片 80-G-422112，美国国家档案馆 520776。维基共享资源标为美国公有领域。'
  },
  {
   id:'t903a',title:'费费尔等苏联犹太代表团成员在蒙特利尔',date:'1943.09.17',
   src:'assets/turn9/t903a.jpg',url:'https://commons.wikimedia.org/wiki/File:Itzik_Feffer_&_co.jpg',
   note:'拍摄于战时赴北美争取援助期间。News Picture Canada，《新闻报》图片档案，魁北克国家图书档案馆 4000684。维基共享资源标为公有领域。'
  },
  {
   id:'t903b',title:'斯大林汽车厂的 ЗИС-150 卡车装配线，莫斯科',date:'1952.09.13',
   src:'assets/turn9/t903b.jpg',url:'https://commons.wikimedia.org/wiki/File:ZIS-150_in_September_1952.jpg',
   note:'横幅号召用生产上的新胜利迎接联共（布）第十九次代表大会。摄影署名 В. Янкова、В. Мастюкова，莫斯科档案总局（Главархив Москвы）。网页压缩、缩放。',creditLabel:'CC BY 4.0',creditUrl:'https://creativecommons.org/licenses/by/4.0/'
  },
  {
   id:'t904a',title:'诺里尔斯克中央百货商店，列宁大街十号',date:'1957',
   src:'assets/turn9/t904a.jpg',url:'https://commons.wikimedia.org/wiki/File:Central_shop_in_Norilsk_in_1957.jpg',
   note:'馆藏说明记载，这座商店由诺里尔斯克劳改营的在押人员建造。镜头留下了四年后的街景。考纳斯第九堡博物馆（Kauno IX forto muziejus），Europeana 裁切版，网页缩放。',creditLabel:'CC BY 4.0',creditUrl:'https://creativecommons.org/licenses/by/4.0/'
  },
  {
   id:'t904b',title:'沃尔库塔的德俄双语纪念碑',date:'1995',
   src:'assets/turn9/t904b.jpg',url:'https://commons.wikimedia.org/wiki/File:Gedenkstein_Workuta.jpg',
   note:'资料页将此碑系于营中的德国囚犯，碑面可见柏林和沃尔库塔两个地名。Horst Hennig 摄，收入 Gerald Wiemers 编《Erinnern statt Verdrängen》，2016 年。网页缩放。',creditLabel:'CC BY-SA 3.0 DE',creditUrl:'https://creativecommons.org/licenses/by-sa/3.0/de/'
  },
  {
   id:'t905a',title:'斯大林葬礼当天，莫斯科红场入口',date:'1953.03.09',
   src:'assets/turn9/t905a.jpg',url:"https://commons.wikimedia.org/wiki/File:Stalin's_funeral.jpg",
   note:'从美国使馆望去，通向红场的路上拉起了人墙。这幅远景只覆盖了中心区的一个入口。美国陆军少校 Martin Manhoff 摄，Manhoff 档案。维基共享资源标为美国公有领域。'
  },
  {
   id:'t905b',title:'《真理报》刊登斯大林病情公告',date:'1953.03.04',
   src:'assets/turn9/t905b.jpg',url:'https://commons.wikimedia.org/wiki/File:Stalin_funeral._Stalin_disease_first_reported_by_Pravda.jpg',
   note:'报头下方是星期三，三月四日。苏共中央和苏联部长会议署名的公告，落款却在前一天。《真理报》当年第 63 号头版局部，摄影者未署名。维基共享资源标为公有领域。'
  },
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
