// 依公历排列。口授、刊行、议决和执行分别标明。配图的拍摄时间以图档为准。
{
  const cite = key => {
    const [, title, url] = window.VOL2_REFS[key]
    return { title, url }
  }
  const link = (title, url) => ({ title, url })
  const archive = (title, id) => link('俄罗斯历史文献电子图书馆 · ' + title, 'https://docs.historyrussia.org/ru/nodes/' + id)
  // 人物和文献按议题关联。请以正文核实当事人的位置和文件日期，不据此推断本人到场。
  window.VOL2_EVENTS = [
    {
      id: 'v2-union-treaty', date: '1922.12.30', old: '', title: '四个共和国缔结联盟', place: '莫斯科', chapter: 9, photo: 'v2-union',
      people: ['v2-lenin','v2-stalin'], docs: ['v2-equality'],
      question: '一个联邦从哪里进入日常生活？',
      body: [
        '第一次全苏苏维埃代表大会原则通过建盟宣言和条约。俄罗斯、乌克兰、白俄罗斯和外高加索联邦是四个缔约方。格鲁吉亚经外高加索联邦加入。',
        '条约第一条把交通、邮政和电报的管理列入联盟权限。共和国边界仍在，隔着边界发一封电报，线路的安排已成为新联盟有权过问的事。'
      ],
      refs: [cite('ussr'), cite('national')]
    },
    {
      id: 'v2-diary-table', date: '1923.01.02', old: '', title: '列宁口授完《日记摘录》', place: '莫斯科', chapter: 10, photo: 'v2-literacy',
      people: ['v2-lenin'], docs: ['v2-culture','v2-sequence'],
      question: '一张识字统计表为什么要分男女两栏？',
      body: [
        '列宁在元旦和次日口授文章，抄入一张据人口调查编制的表。表中1920 年俄国欧洲部分每千名男性有 422 人识字，每千名女性只有 255 人。',
        '同一张传单落在一家人手里，有人能逐字核对，有人得等别人讲给自己听。这两栏的差距，也是接触新政权时有多少人得依赖转述的线索。'
      ],
      refs: [cite('diary'), cite('chron')]
    },
    {
      id: 'v2-congress-addendum', date: '1923.01.04', old: '', title: '给代表大会的补记', place: '莫斯科', chapter: 9, photo: 'v2-gorki',
      people: ['v2-lenin','v2-stalin'], docs: ['v2-letter'],
      question: '为什么在一封信写完十余天后，还要补上几行？',
      body: [
        '在 1922 年 12 月 24 日的口授记录里，列宁已提醒代表注意总书记集中的权力。如今他又为这段话加上补记，请代表考虑换人，并列出耐心、礼貌、关心同志等要求。',
        '最值得留意的是那个比较的尺度。两人若在别的方面都相仿，待人的差异就足以左右选择。职位让原先尚可容忍的一件小事有了影响全党的分量。'
      ],
      refs: [cite('last'), link('《给代表大会的信》中译，见 1 月 4 日补充', 'https://www.marxists.org/chinese/lenin-cworks/43/096.htm')]
    },
    {
      id: 'v2-count-officials', date: '1923.01.10', old: '', title: '向统计局索要机关人员普查数', place: '莫斯科', chapter: 10, photo: 'v2-books',
      people: ['v2-lenin'], docs: ['v2-office','v2-less'],
      question: '一个政府知道有多少人在替它办事吗？',
      body: [
        '列宁请人民委员会的办事负责人向中央统计局索取苏维埃机关职员的普查数字。前一天，他刚开始口授改组工农检查院的第一稿。第二稿要到月底前才交付刊印。',
        '人数可以从表上读出，办一件事来回要盖几个章却很难从中看出。后来列宁要求检查人员学习具体工作方法，正好补上一次普查够不到的地方。'
      ],
      refs: [cite('chron'), cite('inspect'), cite('fewer')]
    },
    {
      id: 'v2-georgia-note', date: '1923.03.06', old: '', title: '一封抄送两人的格鲁吉亚短信', place: '莫斯科', chapter: 9, photo: 'v2-lenin',
      people: ['v2-lenin','v2-trotsky','v2-kamenev'], docs: ['v2-equality'],
      question: '一句尚未兑现的许诺能给申诉者多少支持？',
      body: [
        '列宁给姆迪瓦尼、马哈拉泽等人的短信标了绝密，另抄送托洛茨基和加米涅夫。他对奥尔忠尼启则的粗暴表示愤慨，并告诉收信人，正在为他们准备笔记和发言。',
        '几天后他的病情急剧恶化，预告的发言没有完成。这张纸足以证明申诉已经到达最高层，却没能给当事人带来一次由写信人出席的辩论。'
      ],
      refs: [cite('geo'), cite('chron'), cite('auto')]
    },
    {
      id: 'v2-coop-print', date: '1923.05.26', old: '', title: '《真理报》开始刊登《论合作社》', place: '莫斯科', chapter: 10, photo: 'v2-cooperative',
      people: ['v2-lenin'], docs: ['v2-coop','v2-culture'],
      question: '有一块合作社的招牌，就该多得一笔贷款吗？',
      body: [
        '列宁 1 月口授的两篇文字到 5 月 26、27 日才刊出。他主张在信贷上优待合作社，哪怕利率只优惠一点，也要使参加者感到好处。',
        '同一篇文章紧接着给出了核查的办法。考察交易时，要看普通社员是否真正参与。倘若只凭商店的名称发放优待，合作社的账面扩张就会掩盖社员的缺席。'
      ],
      refs: [cite('coop'), cite('chron')]
    },
    {
      id: 'v2-forty-six', date: '1923.10.15', old: '', title: '四十六人向政治局递交声明', place: '莫斯科', chapter: 11, photo: 'v2-market',
      people: ['v2-preobrazhensky','v2-trotsky'], docs: ['v2-forty'],
      question: '为什么一份党内异议书开头要写银行？',
      body: [
        '声明把国家银行能否同时给工业、工业品流通和出口粮采购提供贷款列为紧急问题。货物价高卖不动，压在仓库里的货款也无法周转到下一个需要借钱的人手里。',
        '署名者对病因和批评的强度各有保留。能在危机逼近的判断下联名，不表示四十六人已经同意同一套处方。托洛茨基此前另写过信，未列在这份名单里。'
      ],
      refs: [link('《四十六人声明》及签名附言，英译', 'https://www.marxists.org/history/etol/document/ilo/1923-lo/ch02.htm'), cite('forty')]
    },
    {
      id: 'v2-hamburg', date: '1923.10.23', old: '', title: '汉堡起义与萨克森的驻军', place: '汉堡、萨克森', chapter: 11, photo: 'v2-trotsky',
      people: ['v2-zetkin'], docs: [],
      question: '革命的全国时刻能由一个城市单独兑现吗？',
      body: [
        '德国国防军进入萨克森。同一天，汉堡爆发武装起义。德国共产党领导层已经判断全国响应不足，停止准备全国起义。孤立的汉堡战斗持续到 25 日。',
        '汉堡的行动从警察哨所开始。几处哨所被突然攻占，武器落到起义者手里。拿到枪是一回事，能否说服街坊在警方增援到来前加入又是一回事。四个月前，蔡特金已在讨论一个相关的问题。靠工资生存的人在危机中失去依靠，为什么可能转向法西斯主义？',
        '据德国历史博物馆估计，约百人在战斗中死亡。萨克森的左翼联合政府也被解除职务。莫斯科期待的德国革命没有到来，起义者却已在当地付出代价。'
      ],
      refs: [cite('german'), cite('abroad'), link('汉堡地方史教材，附 10 月 23 日《汉堡新闻》当晚报道', 'https://geschichtsbuch.hamburg.de/wp-content/uploads/sites/255/2018/05/AB-SEK-II-Hamburger-Aufstand.pdf#page=4'), link('蔡特金在共产国际执委会扩大全会上的报告，1923 年 6 月，英译', 'https://www.marxists.org/archive/zetkin/1923/06/struggle-against-fascism.html')]
    },
    {
      id: 'v2-new-course', date: '1923.12.08', old: '', title: '托洛茨基写下《新方针》来信', place: '莫斯科', chapter: 11, photo: 'v2-trio',
      people: ['v2-trotsky'], docs: ['v2-new'],
      question: '一份决议得到拥护，为什么争论才刚开始？',
      body: [
        '托洛茨基本想亲自参加讨论，病期却比医生预计的长，只得写信。他一开头就肯定政治局关于党组织的决议，并记下有人担心这份决议许下了办不到的事。',
        '党组织可以要求党员发挥主动性。可年轻党员第一次批评老干部时，老干部会把发言当作判断力的练习，还是一次失敬？决议的含义要在那一刻才看得清。'
      ],
      refs: [cite('course'), cite('forty')]
    },
    {
      id: 'v2-death-at-gorki', date: '1924.01.21', old: '', title: '列宁在高尔基庄园去世', place: '莫斯科近郊', chapter: 12, photo: 'v2-funeral',
      people: ['v2-lenin','v2-krupskaya','v2-stalin'], docs: ['v2-vow'],
      question: '从这一晚起，谁有资格替列宁把话说完？',
      body: [
        '列宁在莫斯科近郊去世。上一年 5 月他移居高尔基，10 月还曾短暂回到莫斯科，去过自己的办公室，返程时看了农业展览。此后他再也没有主持中央的日常工作。',
        '争论者早已习惯在他缺席时作决定。死亡带来的变化更彻底。今后有人引述列宁来裁断新问题，当事人永远不可能再补写一段，说明条件已经变了。'
      ],
      refs: [cite('calendar'), cite('chron'), cite('will')]
    },
    {
      id: 'v2-transfer', date: '1924.05.18', old: '', title: '克鲁普斯卡娅向中央移交札记', place: '莫斯科', chapter: 12, photo: 'v2-leadership',
      people: ['v2-krupskaya','v2-lenin','v2-stalin'], docs: ['v2-letter'],
      question: '能听一遍和手里留有一份，差别有多大？',
      body: [
        '十三大开幕前，克鲁普斯卡娅正式交出列宁在 1922 年 12 月 24、25 日和次年 1 月 4 日所作的记录。她说列宁希望把札记送达代表大会。怎样让代表读到这些话，仍待商议。',
        '最后采用的办法是向各代表团分别宣读，限制复制。代表能记住对某人的评价，却很难拿出同一页纸，同别的代表团逐字核对前后两段究竟有什么联系。'
      ],
      refs: [link('《给代表大会的信》中译，参看编者注释', 'https://www.marxists.org/chinese/lenin-cworks/43/096.htm'), cite('will')]
    },
    {
      id: 'v2-october-preface', date: '1924.12.17', old: '', title: '斯大林为《走向十月革命的道路》作序', place: '莫斯科', chapter: 12, photo: 'v2-coalition',
      people: ['v2-stalin','v2-trotsky'], docs: ['v2-first','v2-dec'],
      question: '一本回忆十月革命的书，怎样改变对未来的承诺？',
      body: [
        '斯大林这篇序言署期 12 月 17 日。他从十月革命胜利的条件谈到工人与农民能否共同建设。一年多以后回看自己的论战时，他特意点出这篇序言对早先提法的改动。',
        '建设社会主义和抵御外来复辟从此可以分开衡量。这个划分也改变了国际革命在论证中的位置。即使不能指望明年就有盟国，党仍然可以许诺完成国内建设。'
      ],
      refs: [link('斯大林《十月革命和俄国共产党人的策略》，1924 年序言，英译', 'https://www.marxists.org/reference/archive/stalin/works/1924/12.htm'), cite('revise'), cite('home')]
    },
    {
      id: 'v2-farm-labour', date: '1925.04.18', old: '', title: '农家雇工有了书面规则', place: '莫斯科', chapter: 13, photo: 'v2-sow',
      people: ['v2-chayanov','v2-bukharin'], docs: ['v2-rich'],
      question: '农民也会是另一位农民的雇主吗？',
      body: [
        '苏联人民委员会颁布关于农户使用辅助雇工的暂行规则。雇用男女农工，双方须签书面协议，写明干哪些活、雇多久、每天的工时和以什么方式付多少报酬。',
        '从户主看，收获季多一双手能保住庄稼。从雇工看，秋收过后能否讨回说定的报酬同样要紧。国家鼓励农家生产时，也得规定同一块地上谁对谁负有义务。',
        '一天前，布哈林刚在演说中鼓励各阶层农民积累。用恰亚诺夫研究家庭劳动的方法追问一句，多收的那一袋粮，是自家人延长了劳动时间，还是另一个家庭派人过来帮忙？这两种做法都能使一家人增产，后一种却牵连着两家人的生计。'
      ],
      refs: [
        archive('《关于农户使用辅助雇工条件的暂行规则》原刊', 394764),
          link('布哈林 1925 年 4 月 17 日演说，俄文，参本卷摘译', 'https://journals.mosgu.ru/zpu/article/viewFile/2059/2455#page=6'),
          link('恰亚诺夫《农民经济的组织》，见第一、二章', 'https://istmat.org/node/21902'),
        link('规则俄文转录，见第二条，所列版本含 1929 年修订', 'https://meganorm.ru/mega_doc/dop1/49/postanovlenie_vtsik_ot_30_10_1922_red_ot_27_12_1926_o/0/postanovlenie_snk_sssr_ot_18_04_1925_red_ot_21_05_1929.html')
      ]
    },
    {
      id: 'v2-machinery', date: '1925.12.18', old: '', title: '十四大开幕，报告谈到德国机器', place: '莫斯科', chapter: 13, photo: 'v2-congress',
      people: ['v2-stalin','v2-kamenev'], docs: ['v2-tempo'],
      question: '卖出粮食买回机器，怎样才算摆脱依赖？',
      body: [
        '斯大林在中央政治报告里谈到德国的战后经济安排，随即讲到苏联自身的前途。他担心苏联长期供应农产品，再靠别人提供设备，结果成了别国工业的附属。',
        '衡量工业化于是多了一道标准。国内工厂能织出更多布还不够，制造织机的能力也要留在国内。可要建起机器厂，最初一批设备仍须从国外取得。'
      ],
      refs: [cite('xiv'), cite('abroad')]
    },
    {
      id: 'v2-july-plenum', date: '1926.07.14', old: '', title: '联合反对派亮相七月全会', place: '莫斯科', chapter: 13, photo: 'v2-trio',
      people: ['v2-trotsky','v2-zinoviev','v2-kamenev'], docs: ['v2-world'],
      question: '曾经互相指责的几个人，可以共同签下什么？',
      body: [
        '中央委员会和中央监察委员会的联席全会从 14 日开到 23 日。会议期间，反对派拿出十三人声明。托洛茨基同加米涅夫、季诺维也夫已经站到了一起。',
        '他们把党内民主和工人在经济生活中的地位写进同一场争论。如果实际工资落后于生产，工人通过什么渠道要求重新分配工业增长的收益？这让工资单成了检验党内发言权的地方。'
      ],
      refs: [
        link('俄国政治百科出版社，1926 年 7 月联席全会文献集，见十三人声明目录', 'https://rosspen.su/index.php?product_id=1995&route=product%2Fproduct'),
        cite('united'), cite('debate')
      ]
    },
    {
      id: 'v2-shanghai', date: '1927.04.12', old: '', title: '上海工人纠察队遭袭和缴械', place: '上海', chapter: 14, photo: 'v2-canton',
      people: ['v2-chen','v2-stalin','v2-trotsky'], docs: ['v2-china','v2-opposition'],
      question: '谁在现场拥有把袭击定性为“内讧”的权力？',
      body: [
        '4 月 12 日凌晨，青帮武装袭击上海工人纠察队。第二十六军所属部队以调解工人冲突为名介入，强行收走纠察队的枪械。蒋介石一方在上海展开清党。',
        '当天，工人集会要求归还枪械、保护总工会。次日，请愿队伍行至宝山路遭军队开枪。再读国共合作的文件，先问纸上的联盟还能为这两项要求提供什么保障。'
      ],
      refs: [
        link('中国共产党新闻网，四一二经过与次日游行', 'https://cpc.people.com.cn/GB/33837/2534011.html'),
        cite('front'), cite('cnDate')
      ]
    },
    {
      id: 'v2-rupture', date: '1927.05.27', old: '', title: '英国同苏联断交', place: '伦敦', chapter: 14, photo: 'v2-trotsky',
      people: ['v2-stalin'], docs: [],
      question: '一项外交危机如何变成估算工业速度的理由？',
      body: [
        '5 月 12 日，英国警方搜查伦敦的阿尔科斯公司及苏联贸易机构。24 日英国首相在下院为终止贸易协定、断绝外交关系陈述理由。27 日断交。议会档案呈现的是英方的指控和决定过程。',
        '十二月斯大林在十五大报告中把断交列入军事威胁的迹象，也承认英国未能组成统一战线，一些国家仍需与苏联交易。设备依赖在这个背景下兼有生产与防务两层含义。外交危机能解释紧迫感，不能据此推定只有一种安全的建设速度。'
      ],
      refs: [cite('arcos'), cite('relations'), cite('xv')]
    },
    {
      id: 'v2-wuhan', date: '1927.07.15', old: '', title: '武汉国民党中央决定分共', place: '武汉', chapter: 14, photo: 'v2-canton',
      people: ['v2-mao','v2-chen','v2-stalin','v2-trotsky'], docs: ['v2-china','v2-opposition'],
      question: '退出政府、退出政党和结束合作是同一件事吗？',
      body: [
        '7 月 13 日，中共中央宣布撤回参加国民政府的共产党员。苏兆征、谭平山等辞去政府职务。共产国际此前仍要求中共党员留在国民党内，政府职位和党籍各有一套安排。',
        '15 日，武汉国民党中央作出分共决定。上海事变后，莫斯科还设想以武汉为依托继续合作。如今决定党员能否留下来的另一方，已经撤去了这套方案赖以成立的条件。',
        '同年春天，毛泽东主持的武昌农民运动讲习所还在国民党的名义下授课。学员要学怎样在乡村办合作社。两党分裂以后，主办讲习所的机关、讲课的人和回乡办事的学生，还能向彼此求助吗？'
      ],
      refs: [
        link('中共中央党史和文献研究院《国共危机恶化过程与最后决裂》', 'https://www.dswxyjy.org.cn/BIG5/n/2013/0625/c244516-21962184.html'),
          link('中国供销合作网，农民运动讲习所的主办名义与课程', 'https://www.chinacoop.gov.cn/HTML/2008/08/29/15171.html'),
          link('《毛泽东生平年表》，见 1926 年 11 月与 1927 年在武汉的活动', 'https://news.12371.cn/2013/12/20/ARTI1387527068354535.shtml'),
        cite('wuhan'), cite('cnDate')
      ]
    },
    {
      id: 'v2-expulsions', date: '1927.11.14', old: '', title: '托洛茨基和季诺维也夫被开除出党', place: '莫斯科', chapter: 14, photo: 'v2-protest',
      people: ['v2-trotsky','v2-zinoviev','v2-stalin'], docs: ['v2-purge'],
      question: '从离开中央到丧失党籍，少了哪一种发言资格？',
      body: [
        '两人在 10 月已被撤出中央委员会。十月革命十周年纪念日，反对派又在街头打出自己的标语。11 月 14 日，他们被开除出党。12 月的十五大随后确认了处置。',
        '撤出中央，理论上仍可在基层以党员身份要求讨论。开除党籍之后，同一份纲领再送进支部，就成了来自组织外部的材料。这道界线是用一次纪律决定划出的。'
      ],
      refs: [
        link('库德里亚夫采夫编，1927 年联席全会文献集第一册，编者对后续处分的说明', 'https://djvu.online/file/Z3zpeeaQoe471'),
        cite('xv'), cite('joint')
      ]
    },
    {
      id: 'v2-directives', date: '1927.12.19', old: '', title: '十五大通过编制五年计划的指示', place: '莫斯科', chapter: 16, photo: 'v2-construction',
      people: ['v2-kondratiev'], docs: [],
      question: '代表大会已经表决，计划为什么还得继续编？',
      body: [
        '联共（布）十五大在闭幕日通过关于编制国民经济五年计划的决议，要求工业内部增加积累，也要把一部分国民收入重新分配给工业，用于扩大和改造生产。',
        '指示规定了资金应往哪里去。至于一座新厂要排在哪座旧厂改建之前，所需设备、原料和资金是否同时备齐，还得经过编制和审议。排列建设的先后次序成了下一场争论。',
        '康德拉季耶夫同年发表《计划与预见》。借他的区分来看一张表，给工厂拨多少钱，管理者可以作出决定。拨款以后，车间在冬天能交出几台合格机器，却有一部分得靠预测。两栏都填上数字，事后该由谁解释误差？'
      ],
      refs: [
        archive('十五大《关于编制国民经济五年计划的指示》', 354875),
          link('康德拉季耶夫著作年表，1927 年《计划与预见》', 'https://ss.xsp.ru/ck/work.php'),
          link('弗拉基米尔·毛《改革与教条，1914—1929》第 129—130 页，俄文', 'https://ru.djvu.online/file/xEZtsYCFCbc0e'),
        link('《第一个国民经济五年计划的编制》文献选录，第 28 号', 'https://istmat.org/node/6178'), cite('approval')
      ]
    },
    {
      id: 'v2-grain-order', date: '1928.01.05', old: '', title: '中央拟定加紧收粮的指令', place: '莫斯科', chapter: 15, photo: 'v2-grain',
      people: ['v2-stalin'], docs: ['v2-grain','v2-village'],
      question: '粮食收购指令为什么写到一台还没到货的农机？',
      body: [
        '中央 1 月 5 日拟定、6 日发往各地的指令，除了要求加紧收取农业税、保险费和种子贷款，还让各地为即将运到的工业品和农业机器预收货款。',
        '一台农机尚在路上，购买它的现金就得先备好。设法使未来的开销提前到今天，是让农户赶在收购期限内卖粮的一种办法。交粮的压力由此绕过收购站进入家庭账本。'
      ],
      refs: [cite('jan'), cite('goods')]
    },
    {
      id: 'v2-siberia-letter', date: '1928.01.19', old: '', title: '西伯利亚会议次日的异议信', place: '西伯利亚边疆区', chapter: 15, photo: 'v2-rub',
      people: ['v2-stalin'], docs: ['v2-grain','v2-abuse'],
      question: '有粮没卖，足够证明恶意抬价吗？',
      body: [
        '扎古缅内给斯大林和瑟尔佐夫写信，补述自己在前一天会议上的异议。按他的转述，斯大林提醒地方领导人注意刑法第 107 条里不把商品投放市场的字眼。',
        '法条同时写到恶意抬价。粮还在仓里，检查人员进门就能看见。持粮有什么用意，却得另找证据。写信人也主张打击富农，他的不同意见恰好出自执行政策的人中间。'
      ],
      refs: [cite('siberia'), cite('jan')]
    },
    {
      id: 'v2-bazaars', date: '1928.06.05', old: '', title: '司法人民委员部通令制止封闭集市', place: '俄罗斯联邦', chapter: 15, photo: 'v2-fruit',
      people: [], docs: ['v2-village'],
      question: '封住一个集市，为什么国家反而要多供一份粮？',
      body: [
        '俄罗斯联邦司法人民委员部在通令中点出，一些地方关闭集市、禁止在集市上向农民卖粮，已经妨碍本区流通，增加了人们对国家掌握的粮食的需求。',
        '乡村里也有人得买粮度日。原先能从邻村买到粮食的家庭，一旦断了这条路，就要另找供应。收购机关设法减少一个买家，供应机关却可能多出许多张嘴。'
      ],
      refs: [cite('june'), cite('august')]
    },
    {
      id: 'v2-tribute', date: '1928.07.09', old: '', title: '斯大林在中央全会谈“贡赋”', place: '莫斯科', chapter: 16, photo: 'v2-dam',
      people: ['v2-stalin','v2-bukharin'], docs: ['v2-tribute','v2-notes'],
      question: '大坝的经费能在一袋粮食的售价里找到吗？',
      body: [
        '斯大林谈国内积累，先列举正在修建的铁路和第聂伯河水电站，强调不愿靠带有奴役条件的外债筹款。随后，他把来自农民的城乡价格差额称作一笔额外的税。',
        '他说工业将使农村也过得更好，终能撤销这种负担。对现在出售粮食的人，难题是怎样跨过中间这段时间。未来的电力要经过几年建设才能抵达，少得的粮款本季就要用。'
      ],
      refs: [cite('july'), cite('balance')]
    },
    {
      id: 'v2-price-change', date: '1928.07.19', old: '', title: '提高谷物及饲料作物收购价', place: '莫斯科', chapter: 16, photo: 'v2-grain',
      people: ['v2-rykov'], docs: ['v2-rates'],
      question: '宣布提高价格以后，谁能按新价成交？',
      body: [
        '根据 8 月 15 日总局经济管理局通令的追述，苏联人民委员会 7 月 19 日决定上调谷物和饲料作物收购价。文件列举的小麦提价幅度因地区而异，地方还要考虑作物间比价和粮食品质。',
        '国家承认需要改变价格条件。决定仍通过监控收购的机关层层转达。要判断农户有没有多得钱，还要检查实际收粮时怎样验质、划等、结算和供货。'
      ],
      refs: [cite('rates'), cite('plenary')]
    },
    {
      id: 'v2-release', date: '1928.08.07', old: '', title: '通令释放因收粮案获刑的中贫农', place: '俄罗斯联邦', chapter: 15, photo: 'v2-market',
      people: [], docs: ['v2-grain','v2-abuse'],
      question: '一次纠偏把哪些人留在了门外？',
      body: [
        '司法人民委员部依据 8 月 2 日的决议下达通令，要求立即释放按刑法第 107 条判刑并在押的中农和贫农。文件还要求遏止再度封锁集市和强迫农民向指定机关卖粮。',
        '同一条法律下，农户被归入哪个阶层，竟关系到能否适用这道释放令。通令能告诉我们上级要求释放谁。真有多少人已经回家，还得找到监所和地方的执行记录。'
      ],
      refs: [cite('august'), cite('siberia')]
    },
    {
      id: 'v2-economist', date: '1928.09.30', old: '', title: '布哈林发表《经济学家札记》', place: '莫斯科', chapter: 16, photo: 'v2-workers',
      people: ['v2-bukharin'], docs: ['v2-notes'],
      question: '工厂在增长，为什么柜台前仍然缺货？',
      body: [
        '新经济年度开始前一天，布哈林在《真理报》上用一面凹镜作比。资本主义危机里，许多商品找不到买主。苏联出现的失衡仿佛把图像倒过来，有钱要买的人面对商品荒。',
        '建设拨款一经发成工资，工人就能走进商店。新厂提供的商品却要等到建成后才会出现。拿两个时点之间的空缺去问计划者，是布哈林留给新年度的一道实务问题。'
      ],
      refs: [
        cite('notes'), link('《经济学家札记》俄文转录，关于凹镜和商品荒的段落', 'https://cyber-lenin.com/commulingo/docs/bukharin-1928-notes-of-an-economist/original')
      ]
    },
    {
      id: 'v2-plan-year', date: '1928.10.01', old: '', title: '第一个五年计划的首个年度起算', place: '苏联', chapter: 16, photo: 'v2-construction',
      people: ['v2-bukharin'], docs: ['v2-notes'],
      question: '能否从一个后来才获批准的计划，倒推出这一天的选择？',
      body: [
        '1928 至 1929 经济年度从 10 月 1 日起算，后来成为第一个五年计划的首年。到次年 5 月 28 日，苏联第五次苏维埃代表大会才作出批准计划的决议。',
        '后来统计首年支出，要从 10 月 1 日这天算起。当时领工资、排队买货的人却还不知道最后获准的指标。给一段历史标出开端，也要给当时尚未解决的争论留下位置。'
      ],
      refs: [cite('plan'), cite('ratify'), cite('approval')]
    }
  ]
}
