// Produce one independent, script-optional reading document per chapter.
const fs=require('node:fs')
const {loadVolume}=require('./build-index.cjs')
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','').trim()
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>('0'+n).slice(-2)
const count=s=>(s.match(/\p{Script=Han}/gu)||[]).length
const dates=['1927','1925—1928','1928','1928—1929','1929—1930','1931—1933','1928—1933','1932—1933','1931—1933','1931—1933','1933—1937','1935—1939','1934—1936','1935—1938','1937—1939','1939—1941','1939—1941','1940—1941','1941.06—09','1941.10—12',
 '1941—1942','1941—1942','1941.12—1942.07','1942','1942—1943',
 '1943','1943','1943—1944','1944.06—08','1943—1944',
 '1944—1945','1945.01—02','1945.02—06','1945.04—05','1945—1946',
 '1945—1949','1945—1949','1946—1947','1944—1949','1945—1949',
 '1949—1953','1953—1964','1964—1982','1982—1990','1990—1991']
const links=[14,15,15,16,18,18,20,21,19,19,19,22,23,25,24,27,28,29,29,30,31,32,34,34,34,35,35,32,36,36,36,36,36,36,36,37,38,38,39,39,41,47,52,57,58]
const parts=require('./turn-parts.cjs')
const sets=['新经济政策的终局','集体化、饥荒与新工人阶级','工业化、战争威胁与大清洗','从边境到莫斯科','工厂、围城与斯大林格勒','从库尔斯克到明斯克','红军越过国境','胜利以后的生活','斯大林的最后几年','赫鲁晓夫改革','勃列日涅夫时期','戈尔巴乔夫改革','苏联解体']
const periods=['1927—1930','1931—1933','1934—1939','1939—1941','1941—1943','1943—1944','1944—1945','1945—1949','1949—1953','1953—1964','1964—1982','1982—1990','1990—1991']
const issue=n=>'第'+('一二三四五六七八九'[n]||'十'+('一二三'[n-10]||''))+'辑'
const voices=['','家书、申诉与回忆','工人、干部与家属证言','平民与军人的战争经历','工人、居民与前线官兵','官兵、居民与归乡者的证言','解放与占领的亲历者','归乡者、建设者与平民的证言','农户、医生、囚犯与工人的证言','申诉人与工人的回忆','石油工人与工程师的记述','工人和代表的发言','选民与亲历者的回忆']
const witnessLink=part=>voices[part]?'<a href="archive.html#voices'+(part===1?'':part+1)+'">'+voices[part]+'</a>':''
// 41–45 are permanent addresses of the five original survey articles.
// Expanded essays have independent route / progress IDs, so old bookmarks and section hashes survive.
const group=i=>i>=900?Math.floor(i/100)-1:i>40?i-33:Math.floor((i-1)/5)
const ordinal=i=>i>=900?5*group(i)+i%100:i<=40?i:null
const partLabel=i=>ordinal(i)?'第 '+pad(ordinal(i))+' 篇':'通读篇'
const images=[['v2-protest','v2-left'],['v2-market','v2-cooperative'],['v2-rub','v2-grain'],['v2-workers','v2-dam'],['v3-exile','v3-kulak'],['v3-wagon','v3-tractor'],['v3-steppe','v3-turk'],['v3-forced','v3-odessa'],['v3-ore','v3-tent'],['v3-weaver','v3-queue'],['v3-giant','v3-paris'],['v3-miner','v3-weaver'],['v3-kirov','v3-cell'],['v3-radek','v3-sentence'],['v3-order','v3-troika'],
 // Cover, plate and (where the record belongs to one particular event) section number.
 ['v4-pact','v4-map',7],['v4-winter','v4-airport',2],['v4-radio','v4-volunteer',9],['v4-border','v4-captive',13],['v4-march','v4-moscow',8],
 ['v4-factory','v4-denisov',6],['v4-water','v4-bread',4],['t23a','t23b','last'],['t24a','v4-nurse',8],['t25a','t25b','last'],
 ['t26a','t26b',10],['t27a','t27b',14],['t28a','t28b',14],['t29a','t29b',12],['t30a','t30b',8],
 ['t31a','t31b',15],['t32a','t32b',13],['t33a','t33b',19],['t34a','t34b',14],['t35a','t35b',14],
 ['t36a','t36b',16],['t37a','t37b',14],['t38a','t38b',10],['t39a','t39b',7],['t40a','t40b',16],
 ['t41a','t41b',8],['t42a','t42b',8],['t43a','t43b',9],['t44a','t44b',11],['t45a','t45b',12]]
const stats=[
 ['米高扬向费希尔谈美国设备','从美国进口设备 · 万卢布',[['1924/25',268.5,'全年'],['1925/26',435.6,'全年'],['1926/27',1902.6,'仅头九个月']],'前两个数字是全年，第三项只到第九个月。谈话中的全年预估未列入。',20,'米高扬向美国'],
 ['冬季到货以前','7月至11月集中收购谷物 · 百万普特',[['1926 年',340.1,'其中黑麦、小麦 274.3'],['1927 年',265.8,'其中黑麦、小麦 220.5'],['1928 年',296.5,'初步统计']],'这里只计算进入集中采购体系的粮食。同期收购量少了多少，不能直接用来衡量全国减产多少。',7,'十二月一日'],
 ['第107条下的追诉','截至1928年4月的司法统计 · 人',[['富农及商人',3691],['富裕农民',601],['中农',1038],['贫农',61],['工人及职员',18],['其他',188]],'共 5,597 名被追究责任者。分类沿用司法机关的称谓，无法由此得出被判刑或获释的比例。',9,'五月的粮食'],
 ['三台新机组','第一莫斯科国家电站 · 汽轮机功率（千瓦）',[['移去三台',8000,'旧机组合计'],['单台新机',17500,'额定功率'],['装入三台',52500,'按三台相加']],'比较的是机组功率。实际能送出去多少电，还受供水、锅炉与电网的限制。',2,'大口径水管'],
 ['没收财产的去向','截至1930年6月25日已报部分 · 万卢布',[['登记估值',11136,'涉及 191,035 户'],['不可分基金',8450,'约占 75.9%']],'2,801 个区中只有 1,269 个区提供了不完整的资料。两项均不代表全苏总额。',22,'三类处置'],
 ['尼古拉耶夫的两笔粮','普加乔夫区，1931 年结算 · 公斤',[['109 个劳动日',80,'按劳动日分得'],['无劳动能力者',250,'基金补助']],'全庄450户中有95户领过这种补助。报告特意选出这一例批评分配办法，不能用它估算一般庄员的收入。',12,'尼古拉耶夫的两笔粮'],
 ['雷斯库洛夫笔下的牲畜存数','哈萨克自治共和国 · 万头',[['1928 年',3200,'报告采用的基数'],['1932 年',539.7,'参考当年二月普查']],'报告另提到地方把起点估至四千万头。总头数包括多种牲畜，减少量包括调出、宰杀、死亡等，不能折作死亡数。',16,'两笔牲畜账'],
 ['供春季田间作业的口粮贷款','1933 年 2 月 18 日决定第五条 · 万普特',[['第聂伯罗彼得罗夫斯克州',100],['敖德萨州',80],['哈尔科夫州',30],['预留机动',20]],'合计230万普特。这里只列这次批准的黑麦、玉米口粮，不含种子和马料。不能据此推定实际发放数。',21,'基辅饥民表'],
 ['平炉的砌砖工期','马格尼托哥尔斯克，1933 年 · 天',[['1号 · 六月',30],['2号 · 八月',28],['3号 · 十月',16],['4号 · 十一月',14]],'斯科特说砌砖人数相同。缺少总工时、返工和炉衬规格，不能直接换算为人均产量。',2,'砌一座平炉'],
 ['大工业里的工人和职员','苏联 · 万人',[['1928 年',309.6],['1932 年',648.1]],'工人和职员合计。两个年份的差额不能用来估计期间所有进过厂的人数。',3,'两种工人统计'],
 ['货物上了多少辆车','1935 年全路日均装车 · 千辆',[50.7,56.1,59.2,62,69.2,72.7,73,73.6,74.7,75.2,75.7,74.6].map((v,k)=>[(k+1)+' 月',v]),'各月均为每天装车的平均量，不能同一台机车一天行驶的里程比较。',8,'图拉司机'],
 ['一班煤，多少双手','中央伊尔米诺矿 · 单班报出的吨数',[['8 月 31 日',102,'斯达汉诺夫，另有两人支护'],['9 月 3 日',115,'久卡诺夫'],['随后',125,'孔采达洛夫'],['9 月 9 日',175,'斯达汉诺夫'],['其后',227,'斯达汉诺夫']],'五次单班纪录，日期参照后出报道。缺各工种总工时，不能换算人均产量。',[2,5],'九月的纪录'],
 ['电力机械厂招来了多少工人','列宁格勒莫斯科区 · 人',[['五年前',2867],['1934 年',6361]],'按区史所列两个时点计算，净增3,494人，不能据此推算住房增量。',7,'电力机械厂招来'],
 ['被除名的工人和技术人员','雅科夫列夫调查三家企业 · 人',[['检查的个案',155],['其中因消极',62,'占所查个案四成']],'党纪处理含取消预备党员资格。这里没有被捕人数，也不能据此推算全厂的开除率。',18,'莫斯科的女车工'],
 ['三月一日，三栏人数','1938 年第33号汇报 · 人',[['已捕',606240],['已判',612472,'其中第一类 270,656 人'],['原在押送审',19610,'从监狱与劳动营移交三人小组']],'原先在押者无需重新逮捕就能送审。三栏有重叠，已判与已捕之差也不能当作新增死者。',15,'叶若夫看到'],
 ['新国境上的五项国防工程','1940 年西乌克兰、西白俄罗斯 · 计划投资，百万卢布',[['防御工事',290,'计划交用 125'],['驻地等建设',237,'计划交用 200'],['储油设施',52,'计划交用 52'],['作战机场',42,'计划交用 42'],['专用通信',10,'计划交用 8']],'五项安排投资 631，计划交付使用的工程价值合计 427。交用项目可能在往年开工，两栏相除不能得到当年工程完成率。',48,'新国境线上的建设预算'],
 ['第九集团军中路的预定日进度','1939 年 11 月 25 日作战计划 · 公里／昼夜',[['第一程',14,'70 公里，预留 5 个行动日'],['第二程',25,'65 公里，预留 3 个行动日'],['第三程',30,'90 公里，预留 3 个行动日']],'日进度照录第 0010 号报告。第二程所列速度与按路程、天数算出的均值有出入。另有休整、抵海和机动时间。图中未列实际进度。',10,'第九集团军的二十天行程'],
 ['两种战斗机的订货与交付','1941 年全行业向军方交付 · 架',[['首季米格三',485,'计划'],['首季米格三',481,'实交'],['首季拉格三',280,'计划'],['首季拉格三',42,'实交'],['四月米格三',230,'计划'],['四月米格三',249,'实交'],['四月拉格三',182,'计划'],['四月拉格三',69,'实交']],'据 5 月 27 日报告。首季为三个月合计，四月只计一个月。交货涉及多家工厂，不能据此推算第三十一号厂的月产量。',20,'第三十一号工厂'],
 ['五个军区第一梯队的火炮','1941 年 6 月 22 日配属数 · 件，含迫击炮',[['列宁格勒',7750],['波罗的海',5573],['西部',13045],['基辅',13634],['敖德萨',5554]],'五区第一梯队合计 45,556 件。编入第一梯队的部队未必都已进入阵地，配属数不能说明开战时有多少火炮能够射击。',10,'比亚韦斯托克突出部'],
 ['红丘联合厂的波士顿呢发给了谁','1941 年 10 月莫斯科内务局报告 · 人',[['厂长批准',15,'每人三至四米'],['实际领取',50]],'报告没有说明另外 35 人按什么名单领取，也没有交代每个人领到了几米。不能按批准的定额推算实际发出的布料总量。',8,'发薪日'],
 ['第183厂随迁人员来自哪些岗位','1941 年秋从哈尔科夫迁到下塔吉尔 · 人',[['工人',2859],['工程技术人员',1456],['职员',119],['附属厂校学生',800]],'合计 5,234 人。未计其他厂派来的人和随迁家属。1940 年的在册人数不能直接当作撤运前夕的在岗人数。',5,'十月七日以后'],
 ['列宁格勒的面包供应标准','1941 年普通工人卡 · 克／人日，另列其他三类定量',[['9 月 2 日',600,'职员 400，家属 300，儿童 300'],['9 月 11 日',500,'职员 300，家属 250，儿童 300'],['10 月 1 日',400,'职员 200，家属 200，儿童 200'],['11 月 13 日',300,'职员 150，家属 150，儿童 150'],['11 月 20 日',250,'职员 125，家属 125，儿童 125']],'家属指受扶养者。普通卡规定的供应量与实际到手的面包重量有别，不含军人及特殊补助。',3,'一张工人卡'],
 ['刻赤与哈尔科夫的苏军损失','1942 年 5 月 · 人，红色为不可恢复损失，灰色为卫生减员',[['刻赤防御',176566,'8—19 日，不可恢复 162,282 人，卫生减员 14,284 人',162282],['哈尔科夫',277190,'12—29 日，不可恢复 170,958 人，卫生减员 106,232 人',170958]],'刻赤计克里米亚方面军及参战海军，哈尔科夫计西南方面军及南方面军第九、第五十七集团军。不可恢复损失含失踪和被俘，不能据此认定死亡人数。',[20,30],'迈达尼克的马'],
 ['近卫第十三师还能直接参加步兵战斗的人数','1942 年 9 月 23 日十时 · 人',[['第三十四团',48],['第三十九团',135],['第四十二团',298]],'战报中的“活跃刺刀”与各团实有总员额有别。三团合计 481 人，不能拿来倒算全师伤亡。',17,'第二条滨河街'],
 ['罗马尼亚第四集团军部分师的人员充实率','各师实有人数占应有员额的比例 · %',[['第十八步兵师',73],['第八骑兵师',64],['第五骑兵师',57],['第一步兵师',25]],'罗马尼亚战史按各自应有员额折算。这里只比较城南各师的员额情况，不能推算当天战损率，也不代表北面的第三集团军。',5,'罗马尼亚',100],
 ['库尔斯克北翼的九十五公里','中央方面军重点地段占全方面军的比重 · %',[['正面长度',31,'306 公里中约 95 公里'],['步兵师',58],['炮兵',70],['坦克与自行火炮',87]],'罗科索夫斯基所记兵力配置。各项分别以全方面军的正面长度、师数或同类兵器为基数。',15,'一条到七月中旬才通车的铁路',100],
 ['第聂伯河东岸的粮食去了哪里','德军南方集团军群地带 · 吨',[['运过河',268000],['毁掉',941000],['留在原地',1656233,'包括尚未收割的庄稼']],'齐姆克所引德方统计。留在原地的数字不能用作收复当地时仓内的实存量。',2,'曼施泰因的撤运清单'],
 ['在冰上把打桩机挪到下一个位置','列宁格勒铁路兵 · 移动一次所需分钟数',[['原来',20,'用 18 人'],['改用钢索后',5,'用 5 至 6 人']],'据马约罗夫回忆，科兹洛夫斯基用远处的卷扬机拖动打桩机。省下的是移机时间，打桩、供料与架梁另计。',13,'在涅瓦河上造桥'],
 ['德军把多少兵力调给了邻军','1944 年 5 月中央集团军群防区调整 · %',[['正面缩短',6],['调出的师',15],['调出的坦克',88],['调出的突击炮',23],['调出的重炮',33,'约三分之一']],'各项分别以调整前的长度、师数或装备数为基数。部队交接时调出的装备仍在德军手里。这里没有六月交战双方的兵力对比。',5,'普里皮亚季沼泽',100],
 ['要求清退占房者的申请','基辅，1944 年 5 月 · 件，红色为军人递交的申请',[['收到申请',2364,'其中军人申请 784 件',784],['已经审查',188,'据报告引出 155 次清退']],'图中第二行没有区分申请人的身份。已办的 188 件中有多少来自军人，报告没有说明。',6,'基辅检察官收到的两千多份申诉'],
 ['边防支队到了哪里','贝利亚 1944 年 7 月 29 日报告 · 支队',[['已经组建',34,'下列三地已执勤的 5 个支队都在其中'],['切尔诺夫策州',1],['普鲁特河沿岸',2,'摩尔达维亚加盟共和国境内'],['黑海沿岸',2]],'其余支队中有多少已经准备好接防，报告没有说明。',6,'普鲁特河两岸'],
 ['维斯瓦河西岸的两个桥头堡','1945 年一月攻势前，炮弹和迫击炮弹的储备 · 万发',[['马格努谢夫',250],['普瓦维',130]],'据齐姆克引述的攻势前储备，两处合计 380 万发。各阵地实际领到和发射了多少，另须查阅部队的收发记录。',7,'从两个渡口'],
 ['内务部队六个师的编成期限','1944 年 12 月 18 日国防委员会决议 · 按编制累计人数',[['1945 年 1 月 15 日前',15000,'第一批三个师'],['2 月 15 日前',30000,'两批合计六个师']],'每师定员 5,000 人，辖三个团，不配炮兵。第二行已经包括第一批，实际到队情况尚须另查。',11,'六个没有炮兵的师'],
 ['朱可夫申请增拨的迫击炮弹','白俄罗斯第一方面军 1945 年 2 月 10 日计划 · 万发',[['82 毫米',50],['120 毫米',10],['160 毫米',2]],'只列三种口径的追加申请。已经拨给方面军的弹药另计，仅凭这份计划无法知道四月进攻前各部队的库存。',2,'库斯特林桥头堡'],
 ['柏林居民的面包定量','1945 年 5 月 15 日起 · 克／人日',[['重体力或有害工种',600],['其他工人',500],['职员',400],['儿童及其他居民',300,'包括未就业的家属']],'按配给类别列出一天的标准。居民能否换到足量的面包，还要看运粮、烘烤和发售情况。',14,'一张面包卡的四档定量']
]
const extra=[
 [8,['北高加索儿童之家','1933 年 5 月报告 · 人',[['定员',15000],['实收超过',17500,'超额至少 2,500 人']],'只计已开办的儿童之家。实收人数取下限，临时需要食品援助者和新增计划不在内。',27,'离家的孩子']],
 [10,['工人和家属的肉类定量','1931 年每月每人 · 公斤',[['特殊 · 工人',4.4],['职员及家属',2.2],['第一 · 工人',2.6],['职员及家属',1.3],['第二 · 工人',1],['职员及家属',1]],'相邻两行同属一个名单。第三名单没有这项凭票供应。表为规定定量，个别工种另计。',10,'定量供应怎样']],
 [6,['叶兰区马匹存数变化','下伏尔加叶兰区 · 匹',[['1930 年',16500],['1931 年',15173],['1932 年',7432],['1933 年',3981,'3 月 1 日']],'前三年没有注明统计月日。马匹存数还包括不能上犁的马。',30,'叶兰区']],
 [7,['新收成以前能调到多少粮','1932 年 5 月哈萨克斯坦追加征购 · 吨',[['中央任务',16380,'100万普特，约数'],['地方争取',6000,'含磨粉实物征收'],['中央预列',4000,'供给平衡的预计收入']],'同时存在的三种数字，均非最终入库量。', [7,8,9],'三天里的三份电文']],
 [9,['重工业的基本建设支出','1932 年全苏重工业 · 百万卢布',[['初定',7828.8],['调整',8247.2],['实际完成',7315.5]],'同一年度的两次计划与实绩，不能当作连续三年的增长率。',7,'财政人民委员部']],
 [11,['国家预算中有多少拨给国防人民委员部','按当年价格计的实际支出份额 · %',[['1934 年',10.4],['1935 年',12.3],['1936 年',18.2],['1937 年',18.6]],'只计国防人民委员部。工业、内务等另列，不能据此推算苏联军费全额。',[17,18,19,28],'才满期的公债']],
 [12,['飞机和发动机交足了吗','航空工业当月计划完成率 · %',[['8 月 · 飞机',42],['8 月 · 发动机',68],['9 月 · 飞机',73],['9 月 · 发动机',53],['10 月 · 飞机',82],['10 月 · 发动机',80]],'1936年全行业汇报。两种产品各有计划，不能相加，也不能当成七家工厂的交付量。',19,'七座飞机厂',100]],
 [13,['内务机关怎样给户主分类','列宁格勒，1935 年 3 月 21 至 27 日 · 人',[['原贵族',474],['工厂主',56],['大地主',78],['大商人',299],['房主',102],['各部官员',50],['旧军高级军官',383,'沙皇军队或白军'],['宪兵与政治警察',146],['教职人员',49]],'这一周被处置的3,627人中，1,637名户主按旧身份分类。它与当前职业、较长时段的汇总均须分开。',31,'电力机械厂的工程师']],
 [14,['申诉交到复核机关以后','1938 年一月决议所举三地 · 撤销原处分的人数',[['奥尔忠尼启则',101,'复查 160 件'],['新西伯利亚',51,'复查 80 件'],['罗斯托夫',43,'复查 66 件']],'仅包括所列复核批次。各地保留和撤销处分的比例不能外推至没有机会申诉的人。',34,'还有多少人能回来']],
 [15,['最高刑罚的年度统计','政治案件 · 按宣判年度计人',[['1936 年',1118],['1937 年',353074],['1938 年',328618],['1939 年',2552]],'1937与1938年共判处最高刑罚681,692人。年度统计与单项行动重叠，不能相加。',[29,30],'在党史上留下名字']],
 [16,['苏联答应向德国交付的三类原料','1940 年 2 月协定首年清单 · 德方估值，百万帝国马克',[['饲料粮及豆类',120,'100 万吨'],['矿物油',115,'90 万吨'],['棉花',90,'10 万吨']],'只列德国外交部备忘录中的三项。柱长表示估值，重量另注。跨年度统计的实际收货量不能用来核算这份清单的履约率。',49,'德国订粮']],
 [17,['尤扎营的 5,468 名归国人员','1940 年 7 月 29 日贝里亚报告 · 人',[['已经逮捕',414],['拟另送审',250],['拟送劳改营',4354],['拟释交军方',450]],'后三项为处置建议。已经逮捕的 414 人中有 232 人被判死刑，其中 158 人已遭枪决，均包括在第一栏内。',38,'战俘交换以后']],
 [18,['基辅特别军区的六个机械化军','1941 年 6 月开战时实有坦克 · 辆，另列实有人数',[['第四军',979,'28,097 人'],['第八军',932,'31,927 人'],['第九军',316,'28,762 人'],['第十五军',749,'33,935 人'],['第十六军',608,'26,380 人'],['第十九军',454,'22,654 人']],'按统计汇编附表 5.2.3 列示，第八军也采用表内数字。这里只列六个军。登记有车，仍须查明车辆能否出动。',27,'骑兵第四军']],
 [19,['白俄罗斯战略防御作战的苏军损失','1941 年 6 月 22 日至 7 月 9 日 · 人次',[['不可恢复损失',341073,'含阵亡、失踪和被俘'],['卫生减员',76717,'含伤病']],'全役合计 417,790 人次，范围比西方面军单列的数字略宽。被俘人员已计入，德军公布的俘虏数不能再加一次。',15,'从旧国境']],
 [20,['图拉城南的三个来袭方向','1941 年 10 月 30 日中午以前 · 苏军估计的德军坦克数，辆',[['奥廖尔公路',40,'40 至 50，柱长取下限'],['戈斯捷耶夫卡',30],['斯大林诺戈尔斯克公路',18]],'第 41 号战报按方向记下苏军观察到的坦克数。各方向的估计不能相加当成德军总兵力，也不能当成被击毁的坦克数。',13,'图拉城南']],
 [21,['有多少人擅自离厂','1942 年坦克工业人民委员部各厂登记 · 人',[['5 月',849],['6 月',973],['7 月',1826],['8 月',1668],['9 月',1706]],'各厂合计，不能当作第183厂的人数或法院定罪数。各月在岗人数和查报情况不同，无法直接换算擅离比例。',22,'一次提前回家']],
 [22,['冰路运到拉多加湖西岸的面粉','1941 年 11 月 · 吨／日',[['25 日',70],['26 日',124.8],['27 日',126],['28 日',164.7],['29 日',128.3]],'五天合计 613.8 吨，只计这条路在湖西岸的到货。尚未扣除后续运输损耗，不能直接折作送到居民手中的面包重量。',18,'第一趟运粮车']],
 [23,['哈尔科夫的死亡登记','1942 年各月下半月 · 人，红色为其中登记死于饥饿的部分',[['一月下半月',1012,'其中饥饿死亡 334 人',334],['三月下半月',1439,'其中饥饿死亡 1,039 人',1039],['五月下半月',1450,'其中饥饿死亡 1,035 人',1035]],'各取半个月，所列为登记总数，已包含饥饿死亡。登记表没有涵盖全部死者。',26,'城里的死亡登记']],
 [24,['十月下半月的双向渡运','1942 年 10 月 14 至 31 日 · 人',[['入城官兵',15868],['出城伤员和居民',12068]],'伏尔加河区舰队所报。这两路客流占用同一批船，都没有涵盖全部渡江人员。',15,'浮冰']],
 [25,['俘虏的口粮标准与当时估计的需要量','千卡／人日',[['规定口粮',1945],['室内静养',2000],['轻劳动',2400],['重劳动',3000]],'贝利亚 1942 年 11 月 17 日呈文所引营养研究机构估计。规定供应量与实际领到的口粮有别。',30,'战俘营']],
 [26,['七月十二日的装甲损失','近卫第五坦克集团军 · 辆，红色为其中不可恢复的损失',[['坦克',340,'其中不可恢复 194 辆',194],['自行火炮',19,'其中不可恢复 14 辆',14]],'只计七月十二日当天。军、旅的损失已经包括在集团军统计内。',30,'七月十二日损失了多少辆坦克']],
 [27,['瓦图京申请的铁路运力','1943 年 9 月 · 列车对／日',[['后勤机关初准',2,'9 月 26 日的答复'],['方面军初请',4,'先通至普里卢基'],['延长后申请',8,'预计通至格列边卡时，每天合计 8 对']],'据莫斯卡连科所录呈报斯大林的文件。申请和批准各有条件，不能相加，也未说明列车实际抵达的班次。',17,'瓦图京要借几对列车']],
 [28,['列宁格勒重新向外发货','国家银行列宁格勒市分行，1944 年 · 百万卢布',[['1 月 1 日',391.3,'投向经济部门的贷款余额'],['7 月 1 日',573.1,'投向经济部门的贷款余额'],['1 月 1 日',63.3,'在途结算单据项下贷款'],['7 月 1 日',195.9,'在途结算单据项下贷款']],'两类金额不能相加。货物发出以后等待收款的时间长短，也会影响后一项贷款的余额。',39,'国家银行的菜园']],
 [29,['白俄罗斯战略进攻战役的苏军损失','1944 年 6 月 23 日至 8 月 29 日 · 人',[['不可恢复损失',178507,'包括失踪等项'],['卫生减员',587308,'伤病者中有人随后归队']],'两项合计 765,815 人。合计数不能当作阵亡人数。',36,'战役的终点']],
 [30,['农庄数量与劳动力的恢复','白俄罗斯，1944 年相当于战前的比例 · %',[['农庄劳动力',62.2,'战前 1,479,400 人，1944 年 920,000 人'],['集体农庄数',94.2,'1940 年末 10,165 个，1944 年末 9,577 个']],'劳动力指集体农庄中有劳动能力的人口。庄数不含渔业农庄。两个百分比的基数不同，登记恢复的比例不能直接折算为生产能力。',17,'地界重划',100]],
 [31,['两份停战协定中的赔款','六年内应交付的实物作价 · 亿美元，红色为其中付给苏联的部分',[['罗马尼亚',3,'全部付给苏联',3],['匈牙利',3,'苏联 2 亿，捷克斯洛伐克和南斯拉夫合计 1 亿',2]],'据罗马尼亚停战协定第十一条、匈牙利停战协定第十二条。这里只计算协定义务，实物交割和收讫还须查账。',[15,39],'到哪一天才算走出了包围圈']],
 [32,['四个方面军应向波兰交出的卡车','1945 年 3 月 1 日至 20 日 · 辆',[['白俄罗斯第一方面军',600,'在罗兹交车'],['白俄罗斯第二方面军',500,'在华沙交车'],['白俄罗斯第三方面军',500,'在华沙交车'],['乌克兰第一方面军',400,'在克拉科夫交车']],'共 2,000 辆，要求能够行驶，不带司机。电文规定了交车期限，无法据此推算如期交付的数量。',23,'华沙的冰上检查站']],
 [33,['战后在哪些地方留下内务部队','贝利亚 1945 年 6 月 22 日呈文 · 拟留团数',[['波兰',15],['德国',10],['奥地利等三国',6,'奥地利、匈牙利和捷克斯洛伐克合计'],['罗马尼亚与保加利亚',4,'两国合计']],'这是请斯大林批示的改组建议。按团计数，不能直接折算为各地实驻的军人总数。',54,'波兰的独立怎样成为邻国安全的条件']],
 [34,['第五突击集团军的探照灯','两个军约五公里的进攻正面 · 盏',[['部署总数',26],['遭机枪击坏',5],['灯具故障',1],['军官督导不力',6,'集团军作战处对其余六盏的解释']],'后三项共 12 盏，都计在部署总数内。即使通了电、亮了灯，烟尘也可能挡住光束。',18,'泽洛高地下的二十分钟']],
 [35,['大柏林市议会选举','1946 年 10 月 20 日 · 各党得票率，%',[['社民党',48.7],['基民盟',22.2],['统一社会党',19.8],['自民党',9.3]],'英国、美国、法国和苏联四个占领区合计。全市各党得票率无法说明某个选民投票的动机。',35,'投票站里的柏林人',100]]
]
;[...require('./turn-stats8.cjs'),...require('./turn-stats9a.cjs'),...require('./turn-stats9b.cjs'),...require('./turn-stats9c.cjs')].forEach(([main,second],offset)=>{
 stats.push(main)
 extra.push([36+offset,second])
})
const lateIds=[901,902,903,904,905]
for(const [j,i] of lateIds.entries()){
 const [main,second]=require('./stats-9-'+(j+1)+'.cjs')
 stats[i-1]=main
 extra.push([i,second])
 links[i-1]=[40,40,41,42,43][j]
 images[i-1]=['t'+i+'a','t'+i+'b',[15,12,4,9,3][j]]
}
const cite=i=>'<sup><a href="#n'+i+'" data-note="'+i+'" aria-label="注 '+i+'">'+i+'</a></sup>'
function parse(i){
 const raw=read('notes/turn/'+(i>=900?Math.floor(i/100)+'-'+(i%100):i)+'.md')
 const [story,bib,...err]=raw.split(/^## 史料\s*$/m)
 if(!bib||err.length)throw Error('缺少书目 '+i)
 const notes={}
 for(const line of bib.split('\n').map(l=>l.trim()).filter(Boolean)){
  const [id,label,url,why,...bad]=line.split('|').map(t=>t.trim())
  if(!/^\d+$/.test(id)||notes[id]||!why||bad.length||!/^https?:\/\//.test(url))throw Error(line)
  new URL(url)
  notes[id]={label,url,why}
 }
 const sections=[],refs=new Set()
 let title,words=0,lead=''
 const mark=t=>{if(!notes[t])throw Error('无出处 '+i+' '+t);refs.add(t);return cite(t)}
 for(const line of story.split('\n').map(l=>l.trim()).filter(Boolean)){
  if(line.startsWith('# ')){title=line.slice(2);continue}
  if(line.startsWith('## ')){sections.push({name:line.slice(3),body:'',size:0});continue}
  const s=sections.at(-1)
  if(line.startsWith('> ')){
   const [ru,zh,id,language="ru",...extra]=line.slice(2).split('|').map(t=>t.trim())
   if(!ru||!zh||!id||!['ru','uk'].includes(language)||extra.length)throw Error('俄文引文格式 '+line)
   const uk=language==="uk"
   const quote='<details class="parallel"><summary>'+(uk?'乌克兰文':'俄文')+'对读</summary><blockquote lang="'+(uk?'uk':'ru')+'">'+h(ru)+'</blockquote>'+h(zh)+mark(id)+'</details>'
   if(s)s.body+=quote
   else lead+=quote
   continue
  }
  if(/[\[\]]/.test(line.replace(/\[\d+\]/g,'')))throw Error('注释格式 '+line.slice(-70))
  const html=h(line).replace(/\[(\d+)\]/g,(_,t)=>mark(t))
  words+=count(line)
  if(!s)lead+='<p>'+html+'</p>'
  else{s.body+='<p>'+html+'</p>\n';s.size+=count(line)}
 }
 if(!title||!lead||sections.length<8||words<14000)throw Error('检查篇幅 '+i+' '+words)
 for(const k of Object.keys(notes))if(!refs.has(k))throw Error('未引用 '+i+' '+k)
 return {i,title,words,lead,sections,notes,date:i>=900?['1949—1953','1949—1953','1948—1953','1953.03—08','1952.10—1953.09'][i-901]:dates[i-1],back:links[i-1]}
}
function graph([title,unit,values,why,ref,section,base=0]){
 const max=Math.max(base,...values.map(v=>v[1]))
 const wide=values.some(v=>v[1].toLocaleString('en-US').length>6)
 return '<figure class="chart"'+(wide?' data-wide':'')+'><h3>'+title+'</h3><small>'+unit+'</small>'+
 values.map(([label,v,n,subset])=>{
  // A subset (e.g. reported deaths from hunger) is already included in the total.
  const split=subset==null?'':';background:linear-gradient(to right,var(--red) '+subset/v*100+'%,var(--dim) 0)'
  return '<div class="bar"><span>'+label+'</span><span class="scale"><i style="width:'+v/max*100+'%'+split+'"></i></span><b>'+v.toLocaleString('en-US')+'</b>'+(n?'<small>'+n+'</small>':'')+'</div>'
 }).join('')+
 '<figcaption>'+why+[ref].flat().map(cite).join('')+'</figcaption></figure>'
}
// 独立文档仍可无脚本阅读。共用主线播放器，沿用每篇已经校订的回读章号。
const companionAssets=[
 'data/voices.js','listening.js','data/songs.js','data/songs-civil.js','data/songs-build.js',
 'data/songs-late.js','data/songs-vocal.js','music.js','data/companion.js'
]
function withReader(file,html){
 if(!file.startsWith('data/turn/')||!file.endsWith('.html'))return html
 const chapter=html.match(/<header>[\s\S]*?<\/header>/)?.[0].match(/#chapter\/(\d+)/)?.[1]
 const page=file.split('/').at(-1).split('.')[0]
 const mode=/^\d+$/.test(page)?'story':page==='index'?'shelf':page==='archive'?'sources':'guide'
 const css=['music.css','listening.css','data/companion.css'].map(f=>'<link rel="stylesheet" href="../../'+f+'">')
 const js=companionAssets.map(f=>'<script defer src="../../'+f+'"></script>')
 return html.replace('</head>',css.concat(js).join('\n')+'\n</head>')
  .replace('<body id="top"','<body id="top" data-library="'+mode+'" data-book-root="../../"'+(chapter?' data-chapter="'+chapter+'"':''))
  .replace('<header>','<header id="header">')
  .replace('width=device-width,initial-scale=1"','width=device-width,initial-scale=1,viewport-fit=cover"')
}
module.exports=function build(output){
 const generate=(file,contents)=>output(file,withReader(file,contents))
 const stories=[...dates.slice(0,40).map((_,i)=>parse(i+1)),...lateIds.map(parse),...dates.slice(40).map((_,j)=>parse(j+41))]
 const order=stories.filter(b=>b.i!==41).map(b=>b.i)
 const firstIn=sets.map((_,k)=>stories.find(b=>group(b.i)===k).i)
 const volumes=[2,3,4,5,6,7,8].map(n=>loadVolume('volume-'+n+'.html'))
 const photos=[...volumes.flatMap(v=>v.PHOTOS),...require('./turn-photos.cjs'),...require('./photos8a.cjs'),...require('./photos8b.cjs'),
  ...require('./photos9.cjs')(volumes.flatMap(v=>v.PHOTOS)),
  ...volumes[3].PHOTOS.slice(0,3).map((p,j)=>({...p,id:['t36a','t38a','t40a'][j],note:p.note+' '+p.credit.replace(/ \/ CC-BY-SA 3\.0$/,'')+' · '+p.rights}))]
 const resume=volumes.at(-1).CHAPTERS.find(c=>c.id===links[44])
 const css=read('tests/turn.css'),js=read('tests/turn.js'),bookCss=read('tests/turn-book.css')
 require('./turn-archive.cjs')(generate,stories,css,h,{sets,periods,issue,voices,group,partLabel,firstIn})
 const path=n=>'../../volume-'+(n<17?2:n<27?3:n<37?4:n<44?5:n<51?6:n<58?7:8)+'.html#chapter/'+n
 const storyLinks=current=>stories.filter(b=>group(current)===group(b.i)).map(b=>'<a href="'+b.i+'.html"'+(current===b.i?' aria-current="page"':'')+'><i>'+(ordinal(b.i)?pad(ordinal(b.i)):'通读')+'</i><span>'+h(b.title)+'</span></a>').join('')
 const photo=(id,inline=false)=>{
  const p=photos.find(img=>img.id===id)
  if(!p?.url||!p.src||!fs.existsSync(p.src))throw Error('缺少档案插图或来源 '+id)
  const thumb=p.src.replace('assets/','assets/thumbs/480/').replace(/\.(jpg|png)$/i,'.webp')
  const src=fs.existsSync(thumb)?thumb:p.src
  const credit=p.creditUrl?' <a href="'+h(p.creditUrl)+'" target="_blank" rel="noopener">'+h(p.creditLabel)+' ↗</a>':''
  const caption=inline||/^t\d+[ab]$/.test(p.id)?'<p>'+h(p.note)+credit+'</p>':''
  return '<figure class="'+(inline?'plate':'hero')+'"><a href="../../'+(p.fullSrc||p.src)+'" target="_blank" rel="noopener"><img '+(inline?'loading="lazy" ':'')+'src="../../'+src+'" alt="'+h(p.title)+'"></a><figcaption><a target="_blank" rel="noopener" href="'+h(p.url)+'">'+h(p.title)+'　'+'<span class="plateDate">'+h(p.date)+' ↗</span></a>'+caption+'</figcaption></figure>'
 }
 const index=stories.map(b=>({i:b.i,part:group(b.i)+1,no:ordinal(b.i),set:sets[group(b.i)],chapters:Object.keys(parts).filter(ch=>parts[ch].includes(b.i)).map(Number),title:b.title,date:b.date,count:b.words,topics:b.sections.map(s=>s.name)}))
 generate('data/turn-index.js','window.TURN_BOOK='+JSON.stringify(index)+'\n')
 require('./turn-volume.cjs')(generate,{photos,images,index,h,issue,sets,periods})
 const passages=require('./turn-guide.cjs')(generate,stories,css,photo,h)
 for(const b of stories){
  const {title,i,words,sections,notes,lead,date,back}=b
  const pos=order.indexOf(i),prev=i===41?40:order[pos-1],next=stories.find(s=>s.i===(i===41?42:order[pos+1]))
  const image=images[i-1],part=group(i),name=sets[part],collection=part<8?'本辑五篇':part===8?'五篇长文与通读篇':'本辑通读'
  const graphs=new Map()
  for(const stat of [stats[i-1],...extra.filter(([no])=>no===i).map(([,stat])=>stat)]){
   const graphNo=sections.findIndex(s=>s.name.includes(stat[5]))
   if(graphNo<0||graphs.has(graphNo)||[stat[4]].flat().some(r=>!notes[r]))throw Error('检查统计表 '+i+' '+stat[5])
   graphs.set(graphNo,graph(stat))
  }
  // Keep the subject in one line on narrow screens.
  const split=i>=11?title.search(/[，与]|军队与/):-1
  const subtitle=split<0?'':h(title.slice(split+Number(title[split]==='，')))
  const heading=split<0?h(title):'<span class="line">'+h(title.slice(0,split))+(title[split]==='，'?'<span>，</span>':'')+'</span>'+subtitle
  const menu=sections.map((s,j)=>'<a href="#s'+(j+1)+'"><i>'+pad(j+1)+'</i>'+h(s.name)+'</a>').join('')
  const refs=Object.entries(notes).map(([num,n])=>'<li value="'+num+'" id="n'+num+'"><a target="_blank" rel="noopener" href="'+h(n.url)+'">'+h(n.label)+' ↗</a><p>'+h(n.why)+'</p></li>').join('')
  const plateSection=image[2]==='last'?sections.length:image[2]||(graphs.has(3)?6:4)
  if(plateSection>sections.length)throw Error('图版指定的小节不存在 '+i+' '+plateSection)
  const guided=part>=6
  const guideLink=guided?'<a href="guide'+(part+1)+'.html">'+issue(part)+'导读 ↗</a>':''
  const prose=sections.map((s,j)=>'<section id="s'+(j+1)+'"><small>'+pad(j+1)+'　/　'+pad(sections.length)+'　　 约 '+Math.ceil(s.size/300)+' 分钟</small><h2>'+h(s.name)+'</h2>'+s.body+(graphs.get(j)||'')+(j+1===plateSection?photo(image[1],true):'')+(passages.get(i+'.html#s'+(j+1))||'')+'</section>').join('\n')
  const forward=next?next.i+'.html':path(resume.id)
  const forwardText=next?h(next.title):h(resume.title)
  const nav='<nav class="turn"><a href="'+(i===1?path(14):prev+'.html')+'">← '+(i===1?'第14章':'上一篇')+'</a><a class="paperToc" href="#contents">小节目录</a><a href="#bibliography" aria-label="资料与注释">注释</a><a href="'+forward+'">'+(next?'下一篇':'全书终章')+' →</a></nav>'
  const book=storyLinks(i)
  const summary='<strong>'+partLabel(i)+'</strong><span>'+date+'</span><span>'+words.toLocaleString('en-US')+' 字</span><span>约 '+Math.ceil(words/300)+' 分钟</span>'
  generate('data/turn/'+i+'.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(title)} · 布尔什维克</title><link rel="icon" href="../../assets/star.svg">
<style>${css}${bookCss}${guided?read('tests/turn-path.css'):''}</style></head><body id="top" data-story="${i}">
<header><div><a class="logo" href="../../index.html"><b>★</b> 布尔什维克</a><a href="${path(back)}">主线 · ${back===58?'全书终章':`第${back}章`}</a>
<a class="tocLink" href="#contents">目录</a><button id="type" hidden>Aa <span>阅读</span></button></div><i id="progress"></i></header>
<main><div class="front"><div class="title"><small><a href="index.html#issue${part+1}">档案长篇 · ${issue(part)} ↖</a>　/　${name}</small><h1>${heading}</h1><p>${summary}</p>
<a href="#start" id="continue">开始阅读 ↓</a>${guided?'<a href="guide'+(part+1)+'.html">导读与选篇 ↗</a>':'<a href="#series">浏览五篇</a>'}</div>${photo(image[0])}</div>
<div class="layout"><aside id="contents"><details open><summary>篇内目录</summary><a href="index.html#issue${part+1}">档案卷 · 全卷目录 ↗</a>${guideLink}${menu}<a href="#bibliography">资料与注释　${Object.keys(notes).length}</a><a href="#series">${collection}</a>${witnessLink(part)}<a href="archive.html#set${part+1}">史料索引 ↗</a></details></aside>
<article id="start">${nav}<div class="lead">${lead}</div>${prose}
<a class="next" href="${forward}"><small>${next?(group(next.i)!==part?'进入'+issue(group(next.i)):'下一篇')+'　/　'+next.date:'接读　/　全书终章'} →</small><b>${forwardText}</b></a>
<section id="bibliography"><h2>资料与注释</h2><a href="archive.html#set${part+1}">按人物、机构或文献检索全辑 →</a><ol>${refs}</ol></section>
<section id="series"><small>${issue(part)}　/　${periods[part]}</small><h2>${name}</h2>${book}<details class="storyVolumes"><summary>浏览其他各辑</summary>${sets.map((s,k)=>k===part?'':'<a href="'+firstIn[k]+'.html#series">'+issue(k)+'　'+h(s)+' →</a>').join('')}</details></section>${nav}</article></div></main>
<footer><a href="${path(back)}">回到${back===58?'全书终章':`第${back}章`}</a><a href="index.html#issue${part+1}">档案卷目录</a><a href="#top">页首 ↑</a></footer>
<dialog id="panel"><div class="panelHead"><b></b><button id="close">关闭 ×</button></div><div id="panelBody"></div></dialog>
<script>${js}</script></body></html>\n`)
 }
 if(!process.argv.includes('--check')) console.log('档案长篇',stories.map(b=>b.words).join(' / '),'汉字')
}
