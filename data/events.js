// 日期以公历排序。俄国改历前的本地事件另列俄历，持续性事件标明开端。
// 图像用于呈现同一议题或历史环境，拍摄地点和年代以图档为准。
{
  const cite = (key) => ({title: window.REFS[key][1], url: window.REFS[key][2]})
  const link = (title, url) => ({title, url})
  const archive = (title, id) => link(title, 'https://docs.historyrussia.org/ru/nodes/' + id)
  // 人物和文献按议题关联。请以正文核实当事人的位置和文件日期，不据此推断本人到场。
  window.EVENTS = [
    {
      id: 'war-begins', date: '1914.08.01', old: '俄历 7 月 19 日', title: '德国对俄宣战', place: '柏林、圣彼得堡', chapter: 1, photo: 'trench',
      people: ['lenin'], docs: ['war'],
      question: '一纸动员令怎样改变了工厂和农家的时间？',
      body: [
        '奥匈帝国向塞尔维亚宣战后，俄国扩大军事动员。德国要求俄方停止动员，随后宣战。对一个征兵家庭来说，国家决定何时出发，家人却得自己解决接下来的收割、抚养和收入问题。',
        '军工生产又把更多女性吸纳到有工资的工作里。前线和后方因而很难分开。士兵家属要为丈夫的归期、工厂的班次和孩子的食物同时打算。后来在首都汇合的几类抗议者，可能本来就是同一个人。'
      ],
      refs: [link('俄罗斯总统图书馆 · 俄国参战日期与动员', 'https://www.prlib.ru/node/619424'), cite('women'), cite('labor')]
    },
    {
      id: 'zimmerwald', date: '1915.09.05', old: '', title: '齐美尔瓦尔德会议开幕', place: '瑞士·齐美尔瓦尔德', chapter: 1, photo: 'trench',
      people: ['lenin','trotsky','martov'], docs: ['war'],
      question: '同意反战的人，能否同意下一步做什么？',
      body: [
        '9 月 5 日至 8 日，来自交战国和中立国的社会主义者在瑞士集会。德国和法国的代表作出共同声明。俄国方面，列宁、马尔托夫和托洛茨基各自代表不同的政治主张，会议通过的共同宣言由托洛茨基起草。放在两国士兵仍在相互射击的处境里，能够在一份文件上署名，本身已是政治行动。',
        '列宁等左派要求在各国推动革命，未能让会议全盘采纳自己的主张，仍支持共同宣言。布尔什维克既要同反战者维持联络，又在这个圈子里争取少数派的独立组织。国际主义也有它的妥协史。'
      ],
      refs: [link('《齐美尔瓦尔德宣言》俄文及编者导言','https://iskra-research.org/Trotsky/sochineniia/1915/19150909.html'), link('托洛茨基回忆与俄国代表名单，见《莫斯科》杂志相关文章','https://moskvam.ru/publications/publication_3453.html'), link('《齐美尔瓦尔得宣言》中译，1915', 'https://www.marxists.org/chinese/document/2/bu001.htm'), link('《列宁全集》第 27 卷 · 会议文献及编注','https://www.marxists.org/chinese/lenin-cworks/27/002.htm'), cite('party')]
    },
    {
      id: 'february', date: '1917.03.08', old: '俄历 2 月 23 日', title: '二月革命爆发', place: '彼得格勒·维堡区', chapter: 2, photo: 'barricades',
      people: ['shliapnikov'], docs: [],
      question: '工厂大门先被谁关上？',
      body: [
        '妇女节示威的前一天，普梯洛夫大厂资方已停工闭厂，把工人挡在门外。第二天，纺织女工和家庭妇女为面包走上街头。厂方让工人不得入厂，罢工者则要求别厂工人主动走出来。两种停工在城里相遇。',
        '施略普尼柯夫编入《一九一七年》的一则记录，还提到彼得格勒一家车辆制造厂。约两千名工人三天前要求加薪一半，得不到答复，当天也没有开工。全城罢工的人数里，藏着一家家工厂自己的日历。',
        '据历史学家史密斯的估计，到次日已有二十多万工人罢工。单凭人数还不能推定人群已认同同一种政体。要求面包、要求复工、要求结束战争的人，先有了让全城听见彼此的机会。'
      ],
      refs: [link('施略普尼柯夫《一九一七年》，见俄历二月二十三日所引厂情','https://revarchiv.narod.ru/shliapnikov/oeuvre/1917.html'), link('S. A. Smith · 《剑桥俄国史》1917—1918 年革命章节摘要','https://www.cambridge.org/core/books/abs/cambridge-history-of-russia/revolutions-of-19171918/858CA1E87FF489B55546B959E5A12138'), cite('feb'), cite('food')]
    },
    {
      id: 'order-one', date: '1917.03.14', old: '俄历 3 月 1 日', title: '彼得格勒苏维埃发布第一号命令', place: '彼得格勒军区', chapter: 2, photo: 'soldiers',
      people: [], docs: ['order'],
      question: '下了岗还要向军官敬礼吗？',
      body: [
        '命令一面要求执勤时保持严格纪律，一面取消非执勤时立正敬礼的义务。武器交由连、营等单位的士兵委员会掌管。礼节与枪支写进同一份命令，分别处理军官怎样对待士兵、士兵有何力量抵抗。',
        '把命令的抬头读完很重要。它首先针对彼得格勒军区驻军。文本流传到其他地方，与各部队实际如何执行，是两个有待逐地查明的问题。用它单独解释整条前线的瓦解，会漏掉此前几年的伤亡和逃亡。'
      ],
      refs: [archive('彼得格勒苏维埃第一号命令 · 俄文', 80176), cite('dual'), cite('revolution')]
    },
    {
      id: 'april-theses', date: '1917.04.17', old: '俄历 4 月 4 日', title: '列宁宣读《四月提纲》', place: '彼得格勒', chapter: 2, photo: 'soviet',
      people: ['lenin','krupskaya'], docs: ['april'],
      question: '为什么要把同一份提纲慢慢读两遍？',
      body: [
        '前一晚，同克鲁普斯卡娅一起回到彼得格勒的列宁，在芬兰车站受到军乐队欢迎。次日交出提纲时，他却先申明自己刚到，只能代表个人发言。他先给布尔什维克读了一遍，又在有孟什维克参加的会上重读，把书面文本交给了政治对手策列铁里。',
        '这个程序留下了提纲尚未成为集体决议的证据。列宁反对支持临时政府，又反对立刻把实行社会主义定为当前任务。他要求先让苏维埃监督生产和分配。代表机构能否实际管到粮仓和账本，成了检验新权力的尺度。'
      ],
      refs: [link('《革命的彼得格勒》，见俄历四月三日一节','https://djvu.online/file/P3jssRvfnevZi'), cite('april'), link('《论无产阶级在这次革命中的任务》中译节选', 'https://www.marxists.org/chinese/pdf/lenin/20190529b.pdf#page=30')]
    },
    {
      id: 'kornilov', date: '1917.09.07', old: '俄历 8 月 25 日', title: '科尔尼洛夫调兵进京', place: '莫吉廖夫至彼得格勒', chapter: 2, photo: 'rail',
      people: ['kerensky'], docs: [],
      question: '克伦斯基亲自任命的最高总司令，为什么不到两个月就成了他口中的叛将？',
      body: [
        '拉夫尔·格奥尔基耶维奇·科尔尼洛夫出身西伯利亚哥萨克家庭，走的是正规军军官的晋升道路。二月革命后，他一度主管彼得格勒军区。六月攻势中，他指挥第八集团军，随后升任西南方面军司令。在主张恢复死刑、限制士兵大会的军官和军工企业家看来，他有希望制止部队溃散和工厂停工。',
        '克伦斯基也急需一位能恢复军纪的将领。俄历七月任命科尔尼洛夫为最高总司令后，两人围绕谁有权管辖首都驻军、铁路和军工厂发生争执。八月，德军攻下里加，保卫首都和防备左派再起恰好都可以成为把第三骑兵军调向彼得格勒的理由。二十五日，科尔尼洛夫下令进军。',
        '前临时政府成员弗拉基米尔·利沃夫居中传话。克伦斯基听到的要求包括移交军政大权、前往莫吉廖夫大本营。二十六日，两人用电传核实，统帅确实坚持总理到大本营去。这个答复是否等于承认中间人所传的全部条件，是争议所在。克伦斯基认定自己面临军事政变，随即下令解除统帅职务、停止调兵。科尔尼洛夫拒绝了。',
        '铁路工人阻滞列车，苏维埃派出代表接触士兵，彼得格勒工人编组赤卫队。军队在接近首都前瓦解，科尔尼洛夫被捕。八月三十一日，彼得格勒苏维埃通过布尔什维克提出的政权问题决议。总理摆脱了统帅的威胁，给他解围的武装工人却有了要求更换政府的实际力量。'
      ],
      refs: [cite('kornilov17'), cite('kornilovRu'), cite('kerensky17'), cite('sept17')]
    },
    {
      id: 'october', date: '1917.11.07', old: '俄历 10 月 25 日', title: '军事革命委员会宣布接管政权', place: '彼得格勒·斯莫尔尼宫', chapter: 3, photo: 'smolny',
      people: ['lenin','trotsky','martov','kerensky'], docs: [],
      question: '一份已经宣布胜利的传单，为什么早于冬宫陷落？',
      body: [
        '《告俄国公民书》落款上午十时，宣告临时政府已被推翻。此时起义部队已掌握若干重要节点，冬宫里的部长们却到次日凌晨才被捕。一份宣告和一次拘捕，标出了政权易手的不同时间。',
        '把宣告印出来，也是让车站、部委和驻军开始向另一个中心请示的尝试。当晚开会的全俄苏维埃代表大会还得决定是否承认这种转移。传单可以把一场正在进行的行动写成过去时，却不能替代表投票。'
      ],
      refs: [link('《列宁全集》第 33 卷 · 告俄国公民书', 'https://www.marxists.org/chinese/pdf/lenin/collectext/J73.pdf#page=33'), link('俄罗斯总统图书馆 · 军事革命委员会传单目录','https://www.prlib.ru/node/2080002'), cite('revolution')]
    },
    {
      id: 'soil-decree', date: '1917.11.08', old: '俄历 10 月 26 日', title: '第二次苏维埃代表大会通过土地法令', place: '彼得格勒及各地乡村', chapter: 3, photo: 'peasant',
      people: ['lenin'], docs: ['land'],
      question: '收回地主的土地之后，马匹和犁归谁管？',
      body: [
        '法令把庄园里的耕畜、农具、建筑和土地一并交由地方土地委员会与农民代表苏维埃处置，又明文保护普通农民和普通哥萨克的土地。能否在下一季开耕，同谁拿着钥匙、谁能分配牲口一样要紧。',
        '法令把最终解决土地问题的权力留给了制宪会议。会议在一九一八年一月通过了取消土地私有制等条款，随即遭解散。六月，萨马拉的制宪会议成员委员会仍要求按前十条办。争议还包括哪一个政府能在乡村执行这些决定。'
      ],
      refs: [link('中国人民大学出版社 · 《经济问题决议汇编》第一卷，土地法令','https://www.marxists.org/chinese/pdf/archives_of_russia/2-01.pdf#page=28'), cite('land'), cite('party')]
    },
    {
      id: 'constituent', date: '1918.01.18', old: '俄历 1 月 5 日', title: '制宪会议举行唯一一次会议', place: '彼得格勒·塔夫利达宫', chapter: 3, photo: 'soviet',
      people: ['spiridonova','lenin'], docs: ['assembly','land'],
      question: '一场选举能代表投票以后发生的变化吗？',
      body: [
        '选主席时，社会革命党人切尔诺夫击败了左翼社会革命党人斯皮里多诺娃。两人原来同属一个党，如今却要在会场上争夺同一个席位。选举时的名单没有充分反映这个党后来公开的左右分裂，布尔什维克据此质疑代表构成，又要求会议承认苏维埃政权及其法令。',
        '通宵会议在武装压力下结束，原定续会未能举行。名单落后于形势的确可能扭曲代表性。这个理由可以用来主张重选，也可以用来否决整套民选程序。掌握警卫和会场的一方，最终决定了哪条路还能走。'
      ],
      refs: [link('托木斯克国立大学数字馆藏，俄历 1918 年 1 月 9 日报纸所载主席选举消息','https://sun.tsu.ru/mminfo/000349025/1918/1918_005.pdf#page=4'), link('俄罗斯总统图书馆 · 制宪会议选举与会议经过','https://www.prlib.ru/history/619753'), link('列宁《解散立宪会议的法令草案》及编注','https://www.marxists.org/chinese/lenin-cworks/33/088.htm'), cite('party')]
    },
    {
      id: 'red-army', date: '1918.01.28', old: '俄历 1 月 15 日', title: '人民委员会颁布组建工农红军法令', place: '彼得格勒', chapter: 5, photo: 'red',
      people: ['lenin','trotsky'], docs: ['draft'],
      question: '最初加入红军，为什么还要找人推荐？',
      body: [
        '第一份建军法令列出入伍所需的推荐，可以来自军队委员会、支持苏维埃的社会组织、政党或工会，也可以由至少两名这类组织的成员提供。一个志愿者走进营房，还得带上别人对他的政治信任。',
        '这种办法依靠既有组织辨认可靠的人，却很难短期覆盖大量分散的农户。志愿招募达不到预期，政府随后扩大征兵。怎样证明一个人忠诚，逐渐变成怎样让未曾自愿加入的人留在队伍里。'
      ],
      refs: [archive('组建工农红军法令 · 俄文原件目录', 9832), link('俄文维基文库 · 建军法令全文','https://ru.wikisource.org/wiki/Декрет_СНК_РСФСР_от_15.01.1918_О_Рабоче-Крестьянской_Красной_армии'), cite('military')]
    },
    {
      id: 'neither-war-nor-peace', date: '1918.02.10', old: '俄历 1 月 28 日', title: '苏俄代表团宣布停止作战，拒签和约', place: '布列斯特－立陶夫斯克', chapter: 4, photo: 'brest',
      people: ['trotsky','lenin','bukharin'], docs: ['brest','treaty'],
      question: '宣布军队复员，能否让对方也停下来？',
      body: [
        '托洛茨基向谈判政治委员会提交声明，宣布停止战争状态、复员军队，同时拒签兼并性的和约。前一天，乌克兰人民共和国已单独与同盟国订约。俄方不能再假定所有东线事务都只能经自己谈判。',
        '2 月 18 日，德军恢复进攻。对外宣告可以让欧洲报纸刊登苏俄的抗议，却也向德军公开了俄国不准备继续作战的打算。等到列宁争取到签约多数，原先的条件已经作废。'
      ],
      refs: [link('托洛茨基在俄共（布）七大上讨论战争与和平的发言及编注','https://www.marxists.org/chinese/trotsky/mia-chinese-trotsky-19180307.htm'), cite('peace')]
    },
    {
      id: 'brest-treaty', date: '1918.03.03', old: '', title: '布列斯特和约签署', place: '布列斯特－立陶夫斯克', chapter: 4, photo: 'brest',
      people: ['lenin','trotsky','bukharin','spiridonova'], docs: ['treaty','brest'],
      question: '同一份和约，给谁带来了撤军，给谁带来了驻军？',
      body: [
        '第六条要求俄方与乌克兰人民共和国媾和，从乌克兰撤出军队与赤卫队。条文还规定俄军撤离爱斯特兰和利沃尼亚，德国警察部队进驻当地，直至条约所说的安全与秩序恢复。',
        '莫斯科或彼得格勒的政府可以把这段时期记作喘息。对撤军线另一边的居民，问题却变成明日由谁发通行证、谁来征用房舍。11 月苏俄宣布废除和约，期间发生的占领与强制并不会随文件失效而消失。'
      ],
      refs: [link('耶鲁大学阿瓦隆文库 · 和约英译，见第六条','https://avalon.law.yale.edu/20th_century/brest.asp'), link('《和平谈判纲要》编注 · 谈判与废约日期','https://www.marxists.org/chinese/lenin-cworks/33/037.htm'), cite('peace')]
    },
    {
      id: 'chelyabinsk', date: '1918.05.14', old: '', title: '车里雅宾斯克车站发生冲突', place: '南乌拉尔·车里雅宾斯克', chapter: 5, photo: 'rail',
      people: ['trotsky','kolchak'], docs: ['treaty'],
      question: '一场车站冲突为何能牵动几千公里的战线？',
      body: [
        '捷克斯洛伐克军团士兵与匈牙利战俘在车站发生冲突，后续调查加剧了军团与苏维埃当局之间的紧张。当时军团正准备经海参崴撤往西线，各部已分散在奔萨、车里雅宾斯克、新尼古拉耶夫斯克等铁路沿线城市。',
        '双方此前谈过交出部分武器的办法。局部冲突一旦演变为大规模解除武装的争执，沿途各支部队都有理由抢先控制车站。托洛茨基在 5 月 25 日下令解除军团武装。军团接连占领车站，给反布尔什维克力量提供了据点。',
        '后来，高尔察克登上一列由捷克斯洛伐克军人守卫的协约国列车。1920 年 1 月 15 日，捷克斯洛伐克军人把这位曾经的白军最高执政官交给伊尔库茨克一带的地方政权。曾经要保住自己通行权的军队，此时能决定谁得下车。'
      ],
      refs: [link('南乌拉尔历史博物馆，车里雅宾斯克事件与铁路沿线的行动','https://chelmuseum.ru/science/articles/k-105-letiyu-chehoslovatskogo-myatezha-v-chelyabinske/'), link('南乌拉尔历史博物馆会议文集，第 81 页，5 月 25 日的命令','https://chelmuseum.ru/wp-content/uploads/2024/07/Gorohovskie-chteniya-materialy-devyatoj-regionalnoj-muzejnoj-konferentsii.pdf#page=81'), link('俄罗斯历史文献电子图书馆，注 1 所列高尔察克移交经过','https://docs.historyrussia.org/ru/nodes/30922'), link('国际一战百科全书 · 捷克斯洛伐克军团','https://encyclopedia.1914-1918-online.net/article/czechoslovak-legions-russian-empire/?format=pdf#page=4'), cite('civil')]
    },
    {
      id: 'red-terror', date: '1918.09.05', old: '', title: '人民委员会通过红色恐怖决议', place: '莫斯科', chapter: 6, photo: 'patrol',
      people: ['lenin'], docs: ['terror'],
      question: '文件要求公布死者姓名，谁先决定谁该死？',
      body: [
        '8 月 30 日，列宁在莫斯科遭枪击。当天全俄中央执行委员会已发出号召群众性恐怖的呼吁。9 月 5 日，人民委员会决议要求用集中营隔离被认定为阶级敌人的人，并枪决被指与白卫组织、阴谋或叛乱有牵连者。',
        '决议末尾要求公布被枪决者的姓名和处决理由。事后列出理由，不能替代当事人生前质证和申辩的机会。刺杀造成的现实危险，无法证明每个被列入这些类别的人都参与了刺杀。'
      ],
      refs: [link('全俄中央执行委员会关于列宁遇刺的呼吁书 · 1918 年 8 月 30 日','https://www.marxists.org/chinese/reference-books/lenin-19180830/00b.htm'), cite('red'), link('《关于红色恐怖》俄文全文 · 法令汇编第 710 项','https://www.istmat.org/node/31100')]
    },
    {
      id: 'requisition', date: '1919.01.11', old: '', title: '人民委员会制定粮食摊派法令', place: '苏俄各产粮省', chapter: 6, photo: 'peasant',
      people: ['lenin'], docs: ['grain'],
      question: '法令中的百分之七十，究竟是谁的百分之七十？',
      body: [
        '人民委员会法令规定，各省承担的粮食和饲料定额，七成要在 3 月 1 日前交齐，全数要在 6 月 15 日前交齐。七成指一省的交付进度。把它读成每家农户被取走收成的七成，便误解了统计口径。',
        '按规定农户以固定价格交售，逾期未交者被查出的库存却可遭无偿强征。法令把申诉办法交给粮食人民委员部制定。军队的需求与一家人必须留下的口粮发生冲突时，负责征收的机关也掌握了安排申诉的权力。'
      ],
      refs: [link('粮食与饲料摊派法令 · 俄文第 6 至 10 条','https://www.istmat.org/node/35464'), cite('warcom'), cite('food')]
    },
    {
      id: 'kyiv', date: '1919.08.31', old: '', title: '南俄白军进入基辅', place: '乌克兰·基辅', chapter: 5, photo: 'white',
      people: ['denikin','makhno'], docs: ['witness'],
      question: '两支反对布尔什维克的军队，为什么在同一座城市对峙？',
      body: [
        '邓尼金麾下布列多夫的部队进入基辅时，乌克兰人民共和国的部队已经在那里。双方险些交火。9 月 24 日，乌克兰人民共和国向邓尼金军宣战。反对同一个对手，无法解决乌克兰有没有独立国家地位的问题。',
        '到 9 月底，另一支武装又从南方改变了战局。马赫诺的部队在佩列戈诺夫卡一带反击，突入邓尼金军后方。进城那一天控制了车站的人，未必有力量保护通往下一座城市的道路。',
        '战线反复移动给居民带来另一种危险。包括邓尼金部属在内的多支武装在乌克兰犯下反犹暴行，犹太居民在每一次换防中都可能重新遭遇危险。'
      ],
      refs: [link('亚历山大·舒宾，马赫诺运动与民族问题，第 29 页','https://itha-iath.org/wp-content/uploads/2024/01/aleksandr-shubin-the-makhnovist-movement.pdf#page=29'), link('《乌克兰百科全书》邓尼金条 · 进入基辅与对峙','https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CE%5CDenikinAnton.htm'), link('《乌克兰百科全书》反犹暴行条','https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CP%5CO%5CPogrom.htm'), cite('violence')]
    },
    {
      id: 'warsaw', date: '1920.08.13', old: '', title: '华沙近郊战役打响', place: '波兰·拉济明、华沙', chapter: 5, photo: 'speech',
      people: ['stalin'], docs: [],
      question: '进军的红军和它期待的工人起义，能否约好日期？',
      body: [
        '8 月 5 日，波兰临时革命委员会在比亚韦斯托克发出致华沙无产阶级的呼吁，要求工人夺取政权。八天后，苏俄第十六集团军进攻华沙外围的拉济明。波军在激战中夺回阵地，并从侧翼反击。',
        '红军自己的两支部队也难以约好时间。8 月 13 日，红军总指挥部发出将第十二集团军和第一骑兵集团军编入西方面军的指令。斯大林当时在西南方面军革命军事委员会任职。隶属关系能在纸上改动，从原来的战斗中撤出、转向、抵达，却要另算时间。',
        '红军败退，呼吁中的政权转移没有发生。苏俄军人可以把进军理解为支援阶级同伴，波兰居民也可以把同一支军队视为跨境而来的威胁。战场结果不能替所有工人陈述立场，却暴露了替他们安排革命日程的风险。'
      ],
      refs: [link('红军总指挥部 1920 年 8 月 13 日调动指令，俄文题录','https://docs.historyrussia.org/ru/nodes/190854'), link('布琼尼回忆录节选，关于斯大林在西南方面军的任职','https://russianway.rhga.ru/upload/main/39%29%20%D0%A1.%20%D0%9C.%20%D0%91%D1%83%D0%B4%D1%91%D0%BD%D0%BD%D1%8B%D0%B9.pdf#page=2'), link('俄罗斯历史文献电子图书馆 · 波兰临时革命委员会文件，见 8 月 5 日呼吁','https://docs.historyrussia.org/ru/indexes/values/480109'), link('波兰政府文献展 · 华沙郊外的战斗','https://www.gov.pl/attachment/3e3857d0-b874-4a7c-8a28-aab6f8f0fef7#page=11')]
    },
    {
      id: 'tambov', date: '1920.08.19', old: '', title: '坦波夫农民抗粮起义扩大', place: '坦波夫省·卡缅卡村一带', chapter: 6, photo: 'peasant',
      people: ['antonov'], docs: ['grain','tax'],
      question: '为什么不能等到白军败退，就说乡村战争已经结束？',
      body: [
        '坦波夫地方纪年把 8 月 19 日卡缅卡村一带的反抗列作起义开端。其实早在 6 月，省内已有农民持草叉和斧头反抗征粮队。后来劳动农民联盟建立村级组织，起义者要求召开立宪会议，冲突越出了粮额争议。',
        '1921 年苏俄转向粮食税，军事镇压仍在继续。全俄中央执行委员会派出的全权委员会还得专门处理儿童人质问题。改变征粮办法与追究连坐造成的伤害，是两件时间不同、责任也不同的事。'
      ],
      refs: [link('坦波夫州普希金图书馆 · 起义纪年及书目','https://dates.tambovlib.ru/?id=date.eitem.119'), link('坦波夫地方史年鉴 · 1920 年 6 月与 8 月的冲突','https://www.tambovlib.ru/?view=editions.bibliograf.date.1995'), link('国际一战百科全书 · 农民起义与坦波夫运动','https://encyclopedia.1914-1918-online.net/article/peasant-uprisingstambovshchina/?format=pdf#page=3'), cite('hostage')]
    },
    {
      id: 'kronstadt', date: '1921.03.01', old: '', title: '喀琅施塔得群众大会通过决议', place: '芬兰湾·喀琅施塔得', chapter: 7, photo: 'soldiers',
      people: ['trotsky'], docs: ['kronstadt'],
      question: '要求平等配给的人，为什么又给某些工种留下例外？',
      body: [
        '前一天在“彼得罗巴甫洛夫斯克”号上形成的决议，获当地大会通过。它要求以无记名投票重选苏维埃，也要求劳动者配给平等，却给危害健康的工种留了例外。争点既有吃多少，也有谁能决定差别待遇。',
        '政府把这场挑战视为反革命威胁，红军越过冰面进攻，至 3 月 18 日镇压起义。读决议能辨认出与革命同源的民主要求。单凭这份共同文本，也无法判定每名参加者的动机和预期。'
      ],
      refs: [link('“彼得罗巴甫洛夫斯克”号决议 · 见第 1、9 条','https://www.marxists.org/history/ussr/events/kronstadt/1921/02/28.htm'), archive('俄文文献集《喀琅施塔得 1921》',360508), cite('kron'), link('托洛茨基军事文集 · 政府方的定性与进攻记述','https://www.marxists.org/archive/trotsky/1921/military/ch59.htm')]
    },
    {
      id: 'tax-in-kind', date: '1921.03.15', old: '', title: '俄共十大决定以实物税取代摊派', place: '莫斯科', chapter: 7, photo: 'peasant',
      people: ['lenin'], docs: ['tax','declass'],
      question: '农户在播种以前，能不能算清多种一亩地的收益？',
      body: [
        '3 月 15 日是党代表大会作出决议的日子。六天后，全俄中央执行委员会颁布法令。改变农村交粮办法经过了两个程序，前一个约束党员，后一个才向全国规定征收办法。',
        '农户交税后可以自行支配剩余产品。对仍要决定播种面积的家庭，关键在于相信秋收时这条界线还会有效。对需要恢复大工业的政府，承认农民的交易空间，成了让工人重新有粮可吃的一条迂回道路。'
      ],
      refs: [archive('俄共（布）十大关于实物税的决议 · 3 月 15 日',354756), archive('全俄中央执行委员会实物税法令 · 3 月 21 日',354761), cite('tax'), cite('china')]
    },
    {
      id: 'party-unity', date: '1921.03.16', old: '', title: '俄共十大通过《关于党的统一》决议', place: '莫斯科', chapter: 7, photo: 'puti',
      people: ['shliapnikov','kollontai','lenin'], docs: ['unions'],
      question: '可以保留批评，同时解散组织批评的人吗？',
      body: [
        '决议要求解散围绕不同纲领形成的党内派别，其中包括工人反对派。同时，它还要求更经常地出版讨论材料，让党员批评党内缺点。批评可以印在纸上，围绕共同提案建立持续组织的空间却被压缩。',
        '就在前一天，大会放宽了农户支配产品的条件。这两项决定没有相互抵消。一个在国营工厂上班的党员，回乡时可能看到家人有了更多交易选择，回厂后却发现同伴难以结成质疑管理办法的派别。'
      ],
      refs: [cite('unity'), cite('opposition'), link('列宁《俄共（布）第十次代表大会文献》','https://www.marxists.org/chinese/lenin-cworks/41/001.htm')]
    },
    {
      id: 'relief', date: '1921.08.20', old: '', title: '饥荒救济协议在里加签订', place: '里加、伏尔加河流域等灾区', chapter: 6, photo: 'ration',
      people: [], docs: ['hunger'],
      question: '外国运来的粮食，怎样从港口到达一个孩子手里？',
      body: [
        '在高尔基等人呼吁国际援助后，美国救济署与苏俄方面签订协议。苏俄须承担内地仓储和转运费用，给予救济物资运输优先待遇。港口卸下粮食之后，仍要使用那套已经被战争消耗多年的铁路和仓库。',
        '协议第 24 条规定，向儿童和病人分发救济时不得按种族、宗教、社会或政治身份区别对待。把这条写进协议，意味着口粮的分配应当有一道界限。至于每个村子的儿童是否都领到了食物，协议本身无法作答。'
      ],
      refs: [link('美国外交文献 · 里加救济协议，见第 5、6、24 条','https://history.state.gov/historicaldocuments/frus1921v02/d786'), cite('aid'), cite('nansen')]
    },
    {
      id: 'vladivostok', date: '1922.10.25', old: '', title: '远东共和国军队进入海参崴', place: '符拉迪沃斯托克（海参崴）', chapter: 8, photo: 'east',
      people: [], docs: [],
      question: '内战收尾时，为什么进城的是另一个共和国的军队？',
      body: [
        '日本军队最后一批人员撤出海参崴数小时后，远东共和国人民革命军进城。此前布尔什维克支持建立这个名义上独立的缓冲国家，给对日谈判留下余地，降低苏俄与日本直接开战的风险。',
        '11 月 15 日，全俄中央执行委员会颁令将远东共和国并入苏俄。进城和并入相隔三周。把 10 月 25 日作为内战的军事终点，是着眼于远东主要战场的易手。地方抵抗、流亡与家庭离散并没有一个共同的结束日期。'
      ],
      refs: [cite('east'), link('国际一战百科全书 · 西伯利亚干涉，1918—1922','https://encyclopedia.1914-1918-online.net/article/siberian-intervention-1918-1922/?format=pdf#page=3'), archive('全俄中央执行委员会关于远东共和国并入苏俄的法令摘录',158411)]
    },
    {
      id: 'ussr-founded', date: '1922.12.30', old: '', title: '苏维埃社会主义共和国联盟成立', place: '莫斯科', chapter: 8, photo: 'union',
      people: ['stalin','lenin'], docs: ['union','autonomy'],
      question: '当共和国保留退出权，铁路和电报又归谁管？',
      body: [
        '苏联第一次苏维埃代表大会原则通过成立宣言和条约，并交各加盟共和国中央执行委员会继续审议。俄罗斯、乌克兰、白俄罗斯和外高加索联邦作为四个创始成员，组成新的联盟国家。',
        '同一份文件既保留各共和国自由退出的权利，又把运输和邮电管理等职能交给联盟。谁调动火车、谁传递命令，内战中关系到一座城市能否守住，此时写进国家制度。形式平等能否成为可行使的权利，要在这种日常权力分配中检验。'
      ],
      refs: [cite('ussr'), link('苏联第一次苏维埃代表大会第 1 号决议、宣言与条约 · 俄文','https://ru.wikisource.org/wiki/Постановление_I_съезда_Советов_СССР_от_30.12.1922_№_1'), cite('national')]
    }
  ]
}
