// 章内图版。编号是分册中的阅读顺序，和旧链接分开维护。
;window.streetPlates=(()=>{
 const photos={
 science:'v2-exhibition v2-sow v4-water',tax:'peasant v2-market v4-bread',industry:'kalganov v3-tractor v3-miner v4-factory',agriculture:'v2-fruit v3-forced v3-odessa v3-wagon',food:'v2-market v2-cooperative v3-queue v4-bread',
 navy:'east - v4-lake',army:'trench white v4-moscow v4-armour v4-berlin',air:'- - v4-border v4-factory',mobilization:'speech v4-volunteer v4-nurse v4-sign',refugees:'trench rail famine v4-minsk',party:'congress v2-leadership v3-leaders v3-list',justice:'soviet v3-wagon v3-troika v4-factory',civil:'v2-union v3-canal v3-constitution v4-exile',intel:'patrol v3-order v4-radio v4-berlin',language:'union v3-steppe - v4-exile',women:'protest puti v3-tent v3-weaver v4-factory',
 diplomacy:'brest v2-construction v3-protocol v4-convoy v4-captive v4-map v4-berlin',school:'v2-books v2-literacy v3-exile v3-tent v4-factory',ideology:'rail v2-congress v3-miner v3-cell v4-nurse v4-surrender',comintern:'v2-trotsky v2-canton - v3-sign v4-partisan v4-berlin',cinema:'v2-cooperative - red v3-paris v4-march',housing:'barricades v2-workers v4-volunteer v4-water v4-lake v4-factory'}
 const prints={
  diplomacy4:['iran','1943 · 伊朗装配场的援苏卡车','尼克·帕里诺摄。馆藏没有注明城镇，不能据此认定是安迪梅什克厂。','https://commons.wikimedia.org/wiki/File%3AAssembling_American_trucks_destined_for_Russia_somewhere_in_Iran%2C_1943_%2824502108514%29.jpg','为免把运输'],
  diplomacy7:['berlin','1948 · 在滕珀尔霍夫机场附近看 C-54 降落的孩子','亨利·里斯，美国空军。美国国会图书馆 CPH 3c36389。','https://commons.wikimedia.org/wiki/File:C-54_landing_at_Tempelhof.jpg','德国占领区的货币改革']
 }
 const charts={
 'diplomacy6':['返苏人员的登记去向 · 1946 年三月一日','人',[['登记回家',2427906],['征入军队',801152],['劳动营队',608095],['交内务机关',272867],['中转及留用',89468]],'据泽姆斯科夫表 5。共 4,199,488 人。首项含部分特别安置者，交内务机关不等于已判刑。'],
 'school2':['雅罗斯拉夫尔省扫盲学校','所',[['1924 年初',130],['1925 年初',328]],'省档案馆按两年年初统计。后来的 85 所指计划长期保留的教学点，口径不同。'],
 'school3':['科米彼尔米亚克专区准备怎样分粮','普特',[['粮贷总额',27000],['拟拨学校',600]],'档案第 308 件。校餐拨粮决定已撤销，第二项约为 9.8 吨，不能当作实发量。'],
 'school5':['坦波夫“共青团员”厂晚校 · 1943 至 1944','人',[['开学时',72],['学年末',18]],'厂校两个时点的登记数。全州完成学习的 174 人另计。'],
 'school6':['坦波夫州农村青年晚校 · 1944 至 1945','人',[['秋季登记',2769],['冬末在学',4779],['年末在学',2353],['春考通过',713]],'前三项是不同时间在册人数，学年中还有人入学。末项为通过人数，相对秋季人数的比例不是考试及格率。'],
 'ideology1':['莫斯科至喀山铁路 · 1919 年 5 月','工时',[['报表总计',1014],['机车总厂',323],['客运机务段',130],['编组站',144],['车辆部门',72],['佩罗沃',345]],'依据列宁转录的俄文表。总厂含三组，佩罗沃含星期日，按首项比较查看各处工时占比。'],
 'food3':['伊万诺沃外汇商店 · 1934 年初','专用戈比',[['一普特黑麦粉',96],['一双胶鞋',95]],'奥列什金整理的托尔格辛价目。一普特约 16.38 公斤。标价无法直接与普通工资比较。'],
 'mobilization2':['红十字会的青年学员','人',[['留下的学生',19],['拟做地下工作',11],['随少校离开',3]],'按当事人回忆。后两项是不同时间的安排，不能作为互斥去向相加。'],
 'party1':['工人集体捐款 · 1913','笔',[['《真理报》',2180],['《光线报》',660]],'巴达耶夫回忆。班组可反复捐款，不能把笔数当人数或支持率。'],
 'civil2':['纳济诺岛上的两批人 · 1933','人',[['两次合计',6114],['5 月 18 日',5070],['5 月 26 日',1044]],'据韦利奇科报告，不含同期经托木斯克转往其他地点的人。'],
 'civil3':['皮斯卡廖夫案的抚养费账','卢布',[['每月工资标准',160],['月抚养费',20],['四个月欠款',80]],'当月抚养费与累计欠账分别对照一个月的工资标准。'],
 'language2':['按授课语言划分的乌克兰语学校 · 1925 至 1926','占当地学校总数（%）',[['乡村',81.9],['城市',43.8]],'据《乌克兰百科全书》。按首项比较，显示城市占比相当于乡村占比的几成。这里不统计学生人数。'],
 'justice4':['两宗涉及两公斤食物的判例','年',[['港口小麦案',10],['面包房案',7]],'据司法材料所列个案。两人处境和案情各异，不能由此推定一般量刑或实际服刑年限。'],
 'comintern2':['邓希贤的四天活动表 · 1926','分钟',[['1 月 19 日',720],['1 月 20 日',765],['1 月 21 日',810],['1 月 22 日',780]],'原表包括谈话、搬家、洗被子和集体会议，不能当作听课时长。'],
 'credit':['1926 年三亿马克的风险分担','百万马克',[['中央政府',105],['各邦政府',75],['供货人',120]],'按阿赫塔姆江所列 35%、25%、40% 折算。政府承担的两项合计六成，不等于已支付款项。'],
 'tax1':['沃罗涅日省地方自治机关收入 · 1913','千卢布',[['不动产',5869],['补助及偿还',2925],['许可证',50],['其他收入',420]],'合计 9,264 千卢布。其他收入为总额扣除图中前三项所得。地方自治机关与市政府分账。'],
 'tax3':['围城中的列宁格勒 · 1943','百万卢布',[['市财政收入',1100],['市财政支出',953],['其中医疗卫生',254]],'医疗卫生已包含于支出，按 26.7% 折算。数值为约数，预算余额无法直接折算成药品。'],
 'agriculture2':['国家征购粮食','万吨',[['1928',1080],['1929',1610],['1930',2210]],'含境内供应和储备等用途。征购总量中只有一部分运往国外。'],
 'agriculture3':['苏联粮食出口量','万吨',[['1931',520],['1932',173],['1933',168]],'外贸统计约数。出口下降与饥荒加深同时发生，不能据此推算某个村庄手里的余粮。'],
 'agriculture4':['战争前后的全苏粮食收成','万吨',[['1940',9550],['1945',4730],['1946',3960]],'三个年份为抽样比较，间隔不等。收成中尚未扣除种子、损耗和外调。'],
 'army2':['夏坚科报告中的干部离册 · 1938','人',[['离册总数',16362],['其中政治工作',3282]],'政治工作人员包含在总数内。统计范围不含空军，不能从人事异动直接读出处决数。'],
 'air2':['利佩茨克基地 · 至 1933 年','人',[['战斗机飞行员',120],['观察员',100]],'据德国联邦档案馆估计的累计培养人数。两个专业的在校时长和飞行时数可能不同。'],
 'diplomacy2':['1933 年二月过渡信贷','百万帝国马克',[['第一笔',90],['第二笔',50]],'两笔合计一亿四千万，期限十四个月。这是带担保和用途限制的信贷。'],
 'cinema6':['外国影片发行净收入指标 · 1948—1949','百万卢布',[['国家指标',750],['其中工会渠道',250]],'两年合计最低目标，含工会电影网承担的部分。文件没有给出最终票房结算。']
 }
 const points={
 鄂木斯克:[73.37,54.99],塔什干:[69.24,41.3],托木斯克:[84.97,56.5],诺夫哥罗德:[31.28,58.52],彼得堡:[30.32,59.94],图尔:[.69,47.39],莫扎伊斯克:[36.03,55.51],
 莫斯科:[37.62,55.75],列宁格勒:[30.32,59.94],渥太华:[-75.7,45.42],柏林:[13.4,52.52],利佩茨克:[39.6,52.61],喀山:[49.12,55.8],库尔斯克:[36.19,51.73],明斯克:[27.57,53.9],华沙:[21.01,52.23],维尔纳:[25.28,54.69],利沃夫:[24,49.84],巴黎:[2.35,48.86],伦敦:[-.12,51.5],拉帕洛:[9.23,44.35],布列斯特:[23.69,52.1],沃罗涅日:[39.2,51.66],哈尔科夫:[36.23,49.99],底特律:[-83.05,42.33],雅尔塔:[34.16,44.5],日内瓦:[6.14,46.2],贝尔格莱德:[20.46,44.81],摩尔曼斯克:[33.08,68.97],阿尔汉格尔斯克:[40.54,64.54],雅罗斯拉夫尔:[39.89,57.63],丘帕:[33.05,66.27],奔萨:[45,53.2],萨马拉:[50.1,53.2],乌拉尔斯克:[51.37,51.23],罗加乔夫:[30.05,53.09],博布鲁伊斯克:[29.23,53.14],斯大林格勒:[44.51,48.71],苏梅:[34.8,50.91],拉多加湖:[31.5,60.8]
 }
 const maps={
 science1:['彼得堡与外地试验站','彼得堡|应用植物学机构在各地组织试种和观察。','诺夫哥罗德|北方生长季短。地方人员连续观察返青和收割时间。','沃罗涅日|南方草原站。两站以所在地区中心示意。'],
 refugees2:['战时向东迁徙的三个节点','萨马拉|辅祭记下队伍经过伏尔加河沿岸。','鄂木斯克|部分队伍又被折回。','塔什干|记录里的中亚地名。几经改道，同行者仍不知道在哪里过冬。'],
 civil2:['被拦下的人与开出的列车','莫斯科|测量工程师在波克罗夫门一带被捕。','列宁格勒|韦利奇科报告中另一列车的始发城市。','托木斯克|从铁路转至水运。材料不能确定每个人乘过哪条驳船。'],
 party3:['两份关于出身的材料','莫斯科|斯捷潘记下自己担心身世败露的处境。','雅罗斯拉夫尔|本地核查党员证件的文书也问到亲人的职业和财产。两地材料分属不同的人。'],
 ideology3:['一家人的居住登记','莫斯科|1933 年 4 月，母子领到新证件。','莫扎伊斯克|被要求离开首都后，母亲住在限制居住区的边缘。','雅罗斯拉夫尔|父亲迁到伏尔加河边，儿子继续替母亲写申请。'],
 comintern1:['法国党代表的选择','巴黎|1920 年 8 月，弗罗萨尔和加香回到北站。','图尔|12 月，代表大会争论是否接受加入条件。'],

 diplomacy1:['谁能发旅行证件','布列斯特|1918 · 和约把战俘归还列为国家义务。','日内瓦|1922 · 国际联盟推动俄国难民身份证件。','拉帕洛|1922 · 缔约国另行解决彼此承认问题。'],
 diplomacy3:['过境许可的三处关口','莫斯科|1939 年八月，军事代表询问苏军从哪里进入战场。','维尔纳|苏方提出的北部通道，今维尔纽斯。','利沃夫|南部通道，当时两地均在波兰境内。','华沙|波兰政府不愿接受过境安排。两条通道都停留在谈判中。'],
 diplomacy4:['北极航线的决定与接收','伦敦|海军部判断水面舰艇威胁，向护航部队下达指令。','摩尔曼斯克|科拉湾的不冻港，接收盟国援助的北方港口之一。','阿尔汉格尔斯克|白海港口，PQ 17 的目的地。船只抵达后还要卸载转运。'],
 diplomacy7:['战后谈判的距离','雅尔塔|1945 · 盟国商议战后德国的占领安排。','柏林|1948 · 西方占领区依靠空运补给。','莫斯科|苏联的谈判授权涉及交通与德国货币问题。'],
 intel2:['一份警报怎样抵达领导层','柏林|不同抵抗小组接触经济和航空部门的消息，来源各有局限。','莫斯科|驻外站汇报后，还要经过机关筛选，再由负责人呈报。'],
 intel4:['盟国之间的信任危机','渥太华|1945 · 古琴科先走进报社，加拿大政府随后给予庇护。','莫斯科|1947 · 对外情报机构尝试合并。两地的事件没有简单的直接因果关系。'],
 army5:['白俄罗斯第一方面军的作战空间','罗加乔夫|靠近第聂伯河，第 3、第 48 集团军从这一带出发。','博布鲁伊斯克|两路突击争取在该地周边完成合围。','明斯克|战役背景 · 更大范围内各方面军的协同目标。'],
 air2:['德苏航空合作的地理条件','柏林|德国军方需要在境外延续军用航空训练。','莫斯科|1925 · 双方约定合作条件。','利佩茨克|训练和试验实际展开的基地，后勤人员也要长期在此生活。'],
 navy3:['拉多加湖与围城','列宁格勒|城市需要食物，伤员和平民还要撤离。','拉多加湖|夏季船运与冬季冰上交通都要面对季节转换时的中断。'],
 tax3:['围城预算的审批','列宁格勒|财政人员编制预算，战时需要把文件带出围城。','莫斯科|预算在中央报批。文件能送达，实际物资却未必能同步进城。'],
 industry1:['合同两端','底特律|福特的工厂提供图纸、设备和学习现场。','莫斯科|苏方要把订货、翻译、人员训练和工厂建设组织起来。'],
 agriculture3:['两地的粮食账','哈尔科夫|战前乌克兰共和国首府。市场与家庭记录能显示获得口粮的门槛。','莫斯科|全国征购、出口数据采用另一种尺度，无法直接代替一户的食物账。'],
 school6:['三段学制的地理跨度','雅罗斯拉夫尔|1920 · 地方扫盲点，先解决成人识字。','丘帕|1944 · 区执委会决定为农村青年开晚班。','奔萨|1949 · 州执委会安排普及七年教育。'],
 cinema1:['影像和放映的组织者','莫斯科|1919 · 教育人民委员部接管电影业。','萨马拉|1926 · 流动放映队依靠基层消费合作社召集观众。'],
 comintern6:['国际机构与地方党','莫斯科|1943 · 共产国际执委会主席团提出解散。','贝尔格莱德|1947 · 新成立的情报局最初设在这里，次年即与东道主发生决裂。'],
 housing4:['撤离时的交接','列宁格勒|离城儿童原来的家庭地址记在城内的住户登记簿。','拉多加湖|水陆转运后改乘列车，生病离队的孩子可能从此与原来同行的人失散。']
 }

 const key=(b,j)=>b.id+(j+1)
 function chart(id){
  const [title,unit,rows,note]=charts[id],max=Math.max(...rows.map(r=>r[1]))
  return `<aside class="streetPlate" data-bars="${id}"><small>数字档案　/　${unit}</small><strong>${title}</strong><div class="streetBars">${rows.map(([name,value])=>`<div><b>${name}</b><i style="--w:${100*value/max}%"></i><output>${value.toLocaleString('zh-CN')}</output></div>`).join('')}</div><button data-ratio aria-pressed="false">按首项比例比较</button><footer>${note}</footer></aside>`
 }
 const dates={
  science1:['1914-07-01','大战前的俄国。这里用城市标记试验站服务的区域。'],
  refugees2:['1915-08-01','按帝俄疆域读向东迁移。塔什干当时属突厥斯坦总督辖区。'],
  civil2:['1933-05-01','改乘驳船的地方仍在苏联境内。国家边界没有显示出强制迁移的距离。'],
  party3:['1935-06-01','两处党组织在同一国家内进行审查。'],
  ideology3:['1933-04-01','限制居住区是国内行政措施，地图上的边线不表示户籍限制。'],
  comintern1:['1920-12-25','巴黎和图尔同属法兰西第三共和国。'],
  diplomacy1:['1922-07-05','以难民证件协定时为准。对照 1918 年，留意布列斯特所处的国家发生了什么变化。'],
  diplomacy3:['1939-08-22','波兰境内的维尔纳和利沃夫是谈判的关键。向后切到 1945 年 5 月，可见战后边界。'],
  diplomacy4:['1942-07-04','PQ 17 遭袭时挪威在德国占领下，法理国界没有表示沿海的德军基地。'],
  diplomacy7:['1948-06-24','柏林由四国分区占领。德国苏占区与西部占领区分列，未细分柏林市内四区和空中走廊。'],
  intel2:['1941-06-21','德军已经占领波兰西部，苏联控制东部。图中仍可见战前波兰轮廓。'],
  intel4:['1947-06-01','选取战后机构合并时期，古琴科出走发生在此之前。'],
  army5:['1944-06-24','当天德军仍控制博布鲁伊斯克。要看两翼如何推进，打开下方战役图。'],
  air2:['1925-04-15','魏玛德国与苏联不接壤。观察两国之间的波兰与东普鲁士。'],
  navy3:['1942-01-01','拉多加湖西岸的疆界在冬季战争后改变。冰上车队的通道另见战役图。'],
  tax3:['1942-01-01','围城时的通行条件由前线决定，行政联系依旧通向首都。'],
  industry1:['1929-05-31','跨洋的合同连起两座工业城市。缩放后点地名定位。'],
  agriculture3:['1933-01-01','哈尔科夫在乌克兰苏维埃社会主义共和国境内。图中只画苏联对外国界。'],
  school6:['1949-01-01','以战后普及七年教育时为准，三个地点对应不同年代的办学经历。'],
  cinema1:['1926-07-01','按萨马拉流动放映时期显示。'],
  comintern6:['1947-10-01','贝尔格莱德为南斯拉夫首都。1948 年两党关系破裂时，国界并未随之改动。'],
  housing4:['1942-02-01','湖上撤离要衔接两岸交通。参看拉多加湖战图中的冰路。']
 }
 const battles={army5:'detail-bobruisk',navy3:'detail-ladoga',tax3:'detail-ladoga',housing4:'detail-ladoga',refugees2:'retreat',diplomacy1:'brest',intel2:'barbarossa',diplomacy7:'detail-berlin'}
 const m=window.periodMap
 let shore
 function map(id){
  const [title,...steps]=maps[id],names=steps.map(s=>s.split('|')[0])
  const [date,note]=dates[id]
  const all=[...new Set([...PERIOD_GEO.dates,date,'1945-05-08'])].sort()
  return `<aside class="streetPlate" data-atlas="${id}"><small>历史地图　/　${steps.length} 处</small><strong>${title}</strong>
    <period-plate data-id="${id}">
    <div class="eraBar"><label>国界　<select aria-label="政治国界日期">${all.map(d=>`<option ${d===date?'selected':''} value="${d}">${d}</option>`).join('')}</select></label>
    <button data-tool="open">全屏看图</button></div>
    <div class="eraSurface"><canvas tabindex="0" aria-label="${names.join('、')}的历史地图，方向键移动，加减号缩放"></canvas>
    <div><button data-tool="in" aria-label="放大">＋</button><button data-tool="out" aria-label="缩小">−</button><button data-tool="home">复位</button></div>
    <output>北 ↑</output></div>
    <div>${names.map((n,i)=>`<button data-place="${i}" aria-pressed="${i===0}">${n}</button>`).join('')}</div>
    <div aria-live="polite">${steps[0].split('|')[1]}</div>
    <div class="eraNote">${note}</div>
    </period-plate>
    ${battles[id]?`<a class="toField" href="data/field.html#${battles[id]}">查看相关战役与交通线 →</a>`:''}
    <footer>棕线为所选日期的政治疆界。战时占领、内战控制区与小范围变更可能未反映。点击国土查看名称，切换日期可比较同一地点。<br>${m.credit()}</footer></aside>`
 }
 if(typeof customElements!=='undefined')customElements.define('period-plate',class extends HTMLElement{
  connectedCallback(){
   // The element is also moved into a native dialog for touch navigation.
   queueMicrotask(()=>{
    if(!this.isConnected)return
    if(!this.observer)this.init()
    this.observer.observe(this.querySelector('canvas'))
   })
  }
  disconnectedCallback(){this.observer?.disconnect()}
  init(){
   const root=this,canvas=this.querySelector('canvas'),id=this.dataset.id,select=this.querySelector('select')
   const [date,note]=dates[id],steps=maps[id].slice(1).map(t=>t.split('|')),coords=steps.map(([n])=>points[n])
   const status=this.querySelector('[aria-live]'),tip=this.querySelector('output')
   let i=0,hits=[],land=[],dlg
   const api={draw,pan:()=>!!dlg,tap(x,y){
    const spot=hits.find(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)
    if(spot){choose(spot[4]);return}
    const ctx=canvas.getContext('2d'),c=api.cam
    ctx.save();ctx.resetTransform()
    const X=100*(c.x+(x-canvas.clientWidth/2)/(c.k*c.cos)),Y=100*(-c.y+(y-canvas.clientHeight/2)/c.k)
    const country=m.regions(c,canvas.clientWidth,canvas.clientHeight,select.value).flat().reverse().find(r=>ctx.isPointInPath(m.path(r),X,Y,'evenodd'))
    ctx.restore();tip.textContent=(country?.name||'水域或未收录区域')+'　↑ 北'
   }}
   const zoom=m.interact(canvas,api)
   function home(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
    const c=api.cam=m.fit([Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],w,h,Math.min(56,w*.18))
    c.k=Math.min(c.k,h/8)
    api.base=c.k;draw()
   }
   function draw(){
    const {ctx,w,h}=m.prepare(canvas),c=api.cam
    const project=m.project(c,w,h)
    ctx.fillStyle='#abcbd1';ctx.fillRect(0,0,w,h)
    shore = shore || new Path2D(window.MAP_COASTLINE)
    ctx.save();ctx.translate(w/2-c.x*c.k*c.cos,h/2+c.y*c.k);ctx.scale(c.k*c.cos/100,c.k/100)
    ctx.fillStyle='#e2decd';ctx.fill(shore,'evenodd');ctx.restore()
    land=m.paint(ctx,c,w,h,select.value)
    const {place,boxes}=m.labels(ctx,w,h)
    hits=[]
    boxes.push([0,0,135,31])
    const dots=coords.map(project)
    dots.forEach(([x,y])=>boxes.push([x-6,y-6,x+6,y+6]))
    for(const j of [i,...coords.map((_,a)=>a).filter(a=>a!==i)]){
     const [x,y]=dots[j],color=i===j?'#a0271b':'#1e3638'
     const rect=place(steps[j][0],x,y,{color,size:w>520?16:14})
     if(rect)hits.push([...rect,j])
     hits.push([x-15,y-15,x+15,y+15,j])
     ctx.beginPath();ctx.arc(x,y,i===j?7:4.5,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke()
    }
    for(const r of land)if(r.label)place(r.name,...project(r.label),{soft:true,color:'#625841',size:13})
    m.scale(ctx,w,h,c)
   }
   function choose(j){
    i=j;status.textContent=steps[i][1]
    root.querySelectorAll('[data-place]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
    const [x,y]=m.project(api.cam,canvas.clientWidth,canvas.clientHeight)(coords[i])
    if(x<35||x>canvas.clientWidth-35||y<28||y>canvas.clientHeight-28)[api.cam.x,api.cam.y]=coords[i]
    tip.textContent='北 ↑';draw()
   }
   select.onchange=()=>{
    root.querySelector('.eraNote').textContent=select.value===date?note:'跨期对照 · 原图日期 '+date+'。只改变政治疆界，保留原文地名与史事。'
    tip.textContent='北 ↑';draw()
   }
   this.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-place'))return choose(+b.dataset.place)
    switch(b.dataset.tool){
     case 'home':home();break
     case 'in':zoom(1.55);break
     case 'out':zoom(.65);break
     case 'open':{
      if(dlg){dlg.close();return}
      const host=this.parentElement
      dlg=document.createElement('dialog');dlg.className='eraDialog';dlg.setAttribute('aria-label',maps[id][0])
      host.append(dlg);dlg.append(this);b.textContent='退出全屏'
      dlg.onclose=()=>{host.insertBefore(this,dlg);dlg.remove();dlg=null;b.textContent='全屏看图';b.focus({preventScroll:true});home()}
      dlg.showModal();b.focus();home()
     }
    }
   }
   this.observer=new ResizeObserver(home)
  }
 })
 function plate(b,j){
  const id=key(b,j),image=photos[b.id].split(' ')[j],pic=image&&image!=='-'?findEntry('photo',image):null
  if(maps[id]&&charts[id])return [map(id),chart(id)]
  if(id==='diplomacy6')return ['',chart(id)]
  if(id==='diplomacy2')return [chart('credit'),chart(id)]
  return [pic?`<figure class="streetImage"><a href="${nodeUrl(pic)}"><img ${bookImage(pic.src,'figure')} alt="${esc(pic.title)}"><figcaption>时代资料　/　${esc(pic.title)}　·　${esc(pic.date)}　查图源 ↗</figcaption></a></figure>`:'',maps[id]?map(id):charts[id]?chart(id):'']
 }
 const idForConvoy=(b,j,p)=>b.id==='diplomacy'&&j===3&&p.startsWith('另一张照片里')
 function content(b,s,j){
  const print=prints[key(b,j)]
  const pars=s.body,media=plate(b,j),breaks=pars.map((p,i)=>p.startsWith('## ')?i:-1).filter(i=>i>=0)
  const position=q=>{
   const i=Math.max(1,Math.round(pars.length*q))
   return pars[i-1].startsWith('## ')?i-1:i
  }
  const jumps=breaks.length<2?'':`<details class="streetOutline"><summary>章内导航　·　${breaks.length} 节</summary>${breaks.map((i,n)=>`<button data-subhead="${n}">${String(n+1).padStart(2,'0')}　${esc(pars[i].slice(3))}</button>`).join('')}</details>`
  const related={army1:['east','红军东线与伏尔加河'],army2:['winter-war','冬季战争'],army3:['daily-moscow','莫斯科战役 · 图拉'],army4:['daily-kursk','库尔斯克南翼'],army5:['daily-berlin','柏林市区'],air3:['daily-stalingrad','斯大林格勒中心区'],air4:['bagration','巴格拉季昂行动'],navy1:['petrograd','彼得格勒保卫战'],mobilization2:['barbarossa','巴巴罗萨行动'],refugees4:['leningrad','列宁格勒围城']}[key(b,j)]
  const link=related?`<a class="toField" href="data/field.html#${related[0]}">战地地图室　/　${related[1]} ↗</a>`:''
  return jumps+link+pars.map((p,i)=>{
   const heading=breaks.indexOf(i)
   const node=heading>=0?`<h3>${esc(p.slice(3))}</h3>`:`<p>${esc(p)}</p>`
   const image=print&&p.startsWith(print[4])?`<figure class="streetImage"><a href="${esc(print[3])}" target="_blank" rel="noopener noreferrer"><img ${bookImage('assets/social-'+print[0]+'.jpg','figure')} alt="${print[1]}"><figcaption>${print[1]}　/　${print[2]}　公有领域 · 图源 ↗</figcaption></a></figure>`:''
   const convoy=idForConvoy(b,j,p)?'<figure class="streetImage"><a href="volume-4.html#trail/whitepaint"><img '+bookImage('assets/sides/whitepaint.jpg','figure')+' alt="船员给船身刷上白漆"><figcaption>1942 年七月　/　霍华德·卡拉韦摄，美国海军 NH 61807。查看原图与三封电文 ↗</figcaption></a></figure>':''
   return convoy+image+(i===position(.34)?media[0]:'')+(i===position(.68)?media[1]:'')+node
  }).join('')
 }
 function land(){return ""}
 if(typeof document!=='undefined')document.addEventListener('click',event=>{
  const jump=event.target.closest('[data-subhead]')
  if(jump){
   const target=jump.closest('[data-street-part]').querySelectorAll('h3')[+jump.dataset.subhead]
   jump.closest('details').open=false
   if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView()}
   return
  }
  const btn=event.target.closest('[data-ratio]')
  if(!btn)return
  const el=btn.closest('.streetPlate')
  if(el.dataset.bars){
   const rows=charts[el.dataset.bars][2],rel=btn.getAttribute('aria-pressed')!=='true'
   btn.setAttribute('aria-pressed',String(rel))
   btn.textContent=rel?'显示原数':'按首项比例比较'
   el.querySelectorAll('output').forEach((v,i)=>v.textContent=rel?(rows[i][1]/rows[0][1]*100).toFixed(1)+'%':rows[i][1].toLocaleString('zh-CN'))
  }
 })
 // Keep the playing record and the current paragraph while reading a map.
 if(typeof document!=='undefined')document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="data/field.html#"]')
  if(!link||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!window.HTMLDialogElement)return
  e.preventDefault()
  const d=document.createElement('dialog'),pane=document.createElement('iframe')
  d.className='fieldDialog';pane.title='战地地图室';pane.src='data/field.html?reader'+link.hash
  d.setAttribute('aria-label',pane.title)
  const loading=document.createElement('div')
  loading.className='fieldLoading'
  loading.innerHTML='<span role="status">正在载入战图…</span><button type="button">返回阅读</button>'
  loading.querySelector('button').onclick=()=>d.close()
  const timeout=setTimeout(()=>{
   loading.firstChild.textContent='连接较慢，请稍候或重新载入'
   const retry=document.createElement('button')
   retry.textContent='重试';retry.onclick=()=>{pane.src=pane.src}
   loading.append(retry)
  },12000)
  const close=event=>{
   if(event.source!==pane.contentWindow)return
   if(event.data==='close-field-map')d.close()
   if(event.data==='field-ready'){
    clearTimeout(timeout);loading.remove();pane.focus({preventScroll:true})
   }
  }
  window.addEventListener('message',close)
  d.onclose=()=>{clearTimeout(timeout);window.removeEventListener('message',close);d.remove();link.focus({preventScroll:true})}
  d.append(loading,pane);document.body.append(d);d.showModal()
 })
 return {content,land}
})()
