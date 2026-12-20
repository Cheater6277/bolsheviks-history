// 第四卷。重访人物只沿用姓名、年代与肖像来源。
{
  const visit = key => {
    const base = window.PEOPLE.find(p=>p.id===key) || window.VOL2_PEOPLE.find(p=>p.id==='v2-'+key) || window.VOL3_PEOPLE.find(p=>p.id==='v3-'+key)
    const { name, full, ru, years, src, credit, photoUrl } = base
    return {id:'v4-'+key,name,full,ru,years,src,credit,photoUrl}
  }
  const files={
    "beria": "Lavrentiy Beria leader of NKVD.jpg",
    "zhukov": "Georgy Zhukov 8.jpg",
    "vasilevsky": "Aleksandr Vasilevsky 4.jpg",
    "sorge": "R Sorge.jpg",
    "savicheva": "Tanya Savicheva.jpg",
    "berggolts": "Olga Bergholz.jpg",
    "bielski": "Tuvia Bielski.jpg",
    "jalil": "Муса Джалиль 1.jpg",
    "oktyabrskaya": "Mariya Oktyabrskaya em seu tanque.jpg",
    "sergius": "Епископ Сергий (Страгородский).jpg",
    "kovpak": "Sydir Artemovych Kovpak, 1944.jpg",
    "rokossovsky": "Konstanty Rokossowski face detail, from- Zhukov 1945 E010750410-v8 (cropped).jpg",
    "moldagulova": "Sniper Aliya Nurmuhametqyzy Moldagulova.jpg"
}
  const portrait=(key,name,full,ru,years,caption,license='据维基共享资源公共领域标记，适用范围与依据见原页。')=>({
    id:'v4-'+key,name,full,ru,years,src:'assets/v4/people/'+key+'.jpg',
    photoUrl:'https://commons.wikimedia.org/wiki/File:'+files[key].replaceAll(' ','_'),
    credit:caption+'。'+license
  })
  const by='据俄国防部网站，按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> 使用。'
  const share='按 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> 使用，沿用共享资源缩图。'
  const refs = {
    resign: ["斯大林 · 1945 年 5 月 24 日，克里姆林宫招待会上的祝酒词","https://www.marxists.org/reference/archive/stalin/works/1945/05/24.htm"],
    headoffice: ["最高统帅部 · 1941 年 9 月 17 日，第 002087 号指令 · 允许撤出基辅","https://docs.historyrussia.org/ru/nodes/198617"],
    winter: ["俄罗斯总统图书馆，莫斯科会战中的反攻","https://www.prlib.ru/history/2002744"],
    summer3: ["俄罗斯总统图书馆，库尔斯克会战开始","https://www.prlib.ru/node/619359"],
    sparks: ["戴维·格兰茨 · 克莱姆森大学讲演，2001 年，冬季战局中的“火星”和“天王星”","https://www.glscott.org/uploads/2/1/3/3/21330938/soviet-german-war_1941-45.pdf#page=50"],
    plan: ["斯大林 · 1942 年 12 月，俄总统图书馆，改变“土星”行动目标并改称“小土星”的指示","https://www.prlib.ru/item/1944652"],
    bela: ["俄罗斯总统图书馆，白俄罗斯战役七十五周年 · 巴格拉季昂行动","https://www.prlib.ru/news/1271398"],
    troops: ["俄罗斯总统图书馆，维斯瓦河至奥得河攻势结束","https://www.prlib.ru/history/2022945"],
    troops2: ["俄罗斯总统图书馆，苏军和美军在易北河会师","https://www.prlib.ru/history/619192"],
    churchWar: ["俄罗斯总统图书馆，战时俄国东正教会的文告和往来电报","https://www.prlib.ru/news/1181254"],
    wars: ["德俄合作项目《一千份重要文献》，季米特洛夫日记，1939 年 9 月及编者导读","https://www.1000dokumente.de/Dokumente/Aus_dem_Tagebuch_des_Generalsekret%C3%A4rs_des_Exekutivkomitees_der_Kommunistischen_Internationale_G._M._Dimitrov"],
    trans: ["德国外交部经济政策部门 · 耶鲁大学阿瓦隆项目，关于 1940 年 2 月苏德贸易协定的备忘录","https://avalon.law.yale.edu/20th_century/ns120.asp"],
    coercion: ["苏联最高苏维埃主席团 · 1941 年 12 月 26 日，军工企业职工擅自离厂的责任","https://docs.historyrussia.org/ru/nodes/131191"],
    pact: ["美国大屠杀纪念馆，苏德互不侵犯条约及秘密附加议定书","https://encyclopedia.ushmm.org/content/en/article/german-soviet-pact"],
    air: ["梅尔库洛夫呈斯大林关于德国军事准备的特别报告，1941 年 6 月 17 日","https://docs.historyrussia.org/ru/nodes/330427-spetssoobschenie-v-n-merkulova-i-v-stalinu-o-voennyh-prigotovleniyah-germanii-17-iyunya-1941-g"],
    gko: ["俄罗斯总统图书馆，国防委员会的成立及成员","https://www.prlib.ru/history/2127276"],
    july: ["斯大林 1941 年 7 月 3 日广播讲话，俄罗斯总统图书馆","https://www.prlib.ru/item/1355388"],
    tatars: ["苏联国防委员会关于克里米亚鞑靼人的第 5859сс 号决议，1944 年 5 月 11 日","https://docs.historyrussia.org/ru/nodes/165620-postanovlenie-gko-5859ss-o-krymskih-tatarah-moskva-kreml-ot-11-maya-1944-g"],
    poland: ["波兰驻华使馆，1939 年 9 月两次入侵的中文说明","https://www.gov.pl/web/zhongguo/80th-anniversary-of-the-outbreak-of-2-war"],
    border: ["俄罗斯历史文献电子图书馆，1939 年 9 月 28 日苏德边界条约","https://docs.historyrussia.org/ru/nodes/111880"],
    mol: ["莫洛托夫 1941 年 6 月 22 日广播声明稿，俄罗斯总统图书馆","https://www.prlib.ru/node/456566"],
    koll: ["柯伦泰致莫洛托夫的密电，1944 年 9 月 1 日，俄罗斯总统图书馆","https://www.prlib.ru/item/2005589"],
    fin: ["俄罗斯总统图书馆，苏芬莫斯科和约","https://www.prlib.ru/history/619090"],
    moven: ["俄罗斯联邦国家档案馆，疏散委员会全宗指南","https://guides.rusarchives.ru/funds/sovet-po-evakuacii-pri-sovete-narodnyh-komissarov-sssr-1941"],
    moves: ["国防委员会关于疏散委员会组成的决定，1941 年 7 月 16 日，俄文转录","https://www.hrono.ru/dokum/194_dok/19410716gko.php"],
    kagaprev: ["卡冈诺维奇关于北高加索征粮的电报与编者注，1932 年 11 月 4 日","https://istmat.org/node/26864"],
    katyn: ["波兰国家记忆研究院，贝利亚建议处决波兰战俘与被拘押者的文件","https://edukacja.ipn.gov.pl/download/210/406836/OperationABKATYNENG.pdf#page=37"],
    katyn2: ["波兰国家记忆研究院，卡廷屠杀的决策与执行","https://eng.ipn.gov.pl/en/digital-resources/articles/7850%2CThe-Katyn-Massacre.html"],
    exile: ["贝利亚致斯大林关于开始迁移车臣人和印古什人的电报，1944 年 2 月 23 日","https://docs.historyrussia.org/ru/nodes/362324-telegramma-narkoma-nkvd-l-p-berii-i-v-stalinu-o-nachale-operatsii-po-pereseleniyu-chechentsev-i-ingushey-23-fevralya-1944-g"],
    nations: ["巴黎政治学院，车臣人和印古什人的强制迁徙、参战与幸存者记忆","https://www.sciencespo.fr/mass-violence-war-massacre-resistance/en/document/massive-deportation-chechen-people-how-and-why-chechens-were-deported.html"],
    sorge: ["佐尔格自东京发回的有关德国在六月下半月进攻的情报，1941 年 5 月 30 日","https://docs.historyrussia.org/nodes/51644"],
    japan: ["佐尔格关于日本当年进攻计划变化的报告，1941 年 9 月 14 日","https://docs.historyrussia.org/ru/nodes/227436-donesenie-r-zorge-ob-otkaze-yaponskogo-pravitelstva-ot-plana-napadeniya-na-sssr-v-1941-g-o-sostoyanii-yapono-amerikanskih-otnosheniy-i-strategicheskih-planah-nemetskogo-komandovaniya-ot-14-sentyabrya-1941-g"],
    spy: ["俄罗斯军事历史学会，佐尔格生平","https://history.ru/teacher/historical-calendar/80-let-nazad-v-tokiyskoy-tyurme-sugamo-byl-kaznen-sovetskiy-razvedchik-rihard-zorge"],
    intelligence: ["新华社《环球》，从中国发出的预警与跨国情报活动","https://www.news.cn/globe/20250908/ea26492558c34ca4829382a1d6bd41a3/c.html"],
    dir: ["关于防备德国突然进攻的战备指令，俄方馆藏编号为第 1 号","https://www.prlib.ru/item/1323727"],
    stavka: ["俄罗斯总统图书馆，大本营的成立与改组","https://www.prlib.ru/history/619333"],
    zhukov: ["俄罗斯总统图书馆，朱可夫经历与馆藏","https://www.prlib.ru/Great_Russia/military_XX/Zhukov"],
    capit: ["俄罗斯总统图书馆，德国投降与苏联胜利日","https://www.prlib.ru/history/619229"],
    rokossovsky: ["俄罗斯总统图书馆，罗科索夫斯基生平","https://www.prlib.ru/history/619828"],
    roko: ["俄罗斯历史学会，罗科索夫斯基被羁押的起止年月","https://historyrussia.org/index.php?catid=86&id=4238&option=com_content&view=article"],
    vas: ["斯大林格勒战役博物馆，华西列夫斯基在前线的工作","https://stalingrad-battle.ru/history/people-time/4355/"],
    vas2: ["华西列夫斯基在斯大林格勒的作用，俄罗斯学术期刊平台","https://journals.rcsi.science/2075-3608/article/view/439228"],
    vas3: ["俄罗斯总统图书馆，华西列夫斯基生平与馆藏目录","https://www.prlib.ru/Great_Russia/military_XX/Vasilevsky"],
    tanya: ["佩乔拉历史地方博物馆，塔尼娅的日记与保存地点","https://muzeum-pechora.ru/?p=16103"],
    family: ["地方图书馆萨维切娃传记，记事本和家人的去向","https://old.bibliopskov.ru/savicheva.htm"],
    tanyanames: ["圣彼得堡《世界》电视台，萨维切娃家人的姓名与日记背景","https://spb.mir24.tv/articles/16623163/ostalas-odna-tanya%3A-istoriya-devochki-napisavshej-blokadnyj-dnevnik"],
    tanya2: ["下诺夫哥罗德州儿童图书馆，塔尼娅的疏散","https://xn--90add8ag.xn--p1ai/?p=26828"],
    olga: ["俄罗斯总统图书馆，列宁格勒电台的别尔戈利茨","https://www.prlib.ru/news/1879153"],
    arrest: ["俄文《公开名单》，别尔戈利茨被捕日期与档案线索","https://ru.openlist.wiki/%D0%91%D0%B5%D1%80%D0%B3%D0%B3%D0%BE%D0%BB%D1%8C%D1%86_%D0%9E%D0%BB%D1%8C%D0%B3%D0%B0_%D0%A4%D0%B5%D0%B4%D0%BE%D1%80%D0%BE%D0%B2%D0%BD%D0%B0_%281910%29"],
    ali: ["哈萨克斯坦历史门户，阿莉娅入学、参军与最后一战","https://e-history.kz/ru/prominent-figures/show/12669"],
    ali2: ["哈萨克斯坦历史门户，莫尔达古洛娃所在的部队与授勋记录","https://e-history.kz/ru/calendar/show/27098"],
    ali3: ["哈萨克斯坦历史门户所收纪念文集，“哈萨克姑娘，列宁格勒的女儿”","https://e-history.kz/storage/upload/library_kk_files/iblock/9c9/9c9cdb203669ea9982c1b91df3171232.pdf#page=133"],
    hospital: ["哈萨克斯坦历史门户，阿莉娅在寄宿学校与 1942 年疏散的经历","https://e-history.kz/ru/amp/news/show/6443"],
    tom: ["托木斯克州议会，“战友号”坦克的乘员","https://www.duma.tomsk.ru/news/news_zdto/ee_tank_khranil_zhivoe_dykhanie_ljubvi"],
    okt: ["托木斯克现代史文献中心，1943 年 3 月后方纪事","https://cdnito.tomsk.ru/2023/03/03/%D1%85%D1%80%D0%BE%D0%BD%D0%B8%D0%BA%D0%B0-%D1%82%D1%8B%D0%BB%D0%BE%D0%B2%D0%BE%D0%B9-%D0%B6%D0%B8%D0%B7%D0%BD%D0%B8-%D1%82%D0%BE%D0%BC%D1%81%D0%BA%D0%B0-1943-%D0%B3%D0%BE%D0%B4-%D0%BC%D0%B0%D1%80/"],
    birth2: ["托木斯克图书馆传记资料，按 1905 年登记","https://elib.odub.tomsk.ru/metodichki/2015/Letopis_mugestva.pdf#page=12"],
    birth: ["托木斯克第 24 学校的纪念材料，两种出生年并存","https://moy-narod.ru/files/moynarod_019.pdf#page=21"],
    tuvia: ["美国大屠杀纪念馆，图维亚·别尔斯基传记","https://encyclopedia.ushmm.org/content/en/article/tuvia-bielski"],
    partisans: ["美国大屠杀纪念馆，别尔斯基游击队的营地与救援","https://encyclopedia.ushmm.org/content/en/article/the-bielski-partisans"],
    jewish: ["犹太游击队员教育基金会，图维亚·别尔斯基传记","https://www.jewishpartisans.org/partisans/tuvia-bielski"],
    kov: ["《现代乌克兰百科全书》，科夫帕克生平","https://esu.com.ua/pdf/file/7328.pdf#page=1"],
    raid: ["《现代乌克兰百科全书》，喀尔巴阡远征","https://esu.com.ua/pdf/file/9970.pdf#page=1"],
    partis: ["1942 年 5 月 30 日成立游击运动中央司令部的国防委员会决议","https://www.prlib.ru/item/1347207"],
    musa: ["鞑靼百科全书，贾利勒的写作和囚禁","https://tatarica.org/ru/razdely/kultura/literatura/personalii/dzhalil-musa"],
    musa2: ["鞑靼斯坦卫国战争虚拟博物馆，诗稿的流转","https://tatfrontu.ru/content/dzhalil-zalilov-musa-mustafovich"],
    musa3: ["鞑靼斯坦国家博物馆，两本《莫阿比特笔记》分别怎样保存下来","https://tatmuseum.ru/news/v-moskve-pokazhut-moabitskie-tetradi/"],
    pat: ["俄罗斯正教会，谢尔吉的战时文告与任职","https://new-sobor.patriarchia.ru/db/text/50857"],
    pat2: ["俄罗斯总统图书馆，1943 年宗主教选举","https://www.prlib.ru/history/619526"],
    sholo: ["肖洛霍夫国家博物馆，《仇恨的科学》发表七十周年与作品原型","https://sholokhov.ru/museum/News/2012/n711/"],
    sholo2: ["肖洛霍夫国家博物馆，费尔德曼的被俘经历与小说发表","https://www.sholokhov.ru/museum/News/2022/n3636/"]
  }
  const cite = keys => keys.split(" ").map(k => {const [title,url]=refs[k]; return {title, url}})
  window.VOL4_PEOPLE = [
    {
      ...visit('stalin'),group:'国家与外交',role:'国防委员会主席、最高统帅',chapters:[27,28,29,30,31,32,33,34,35,36],
      question:'斯大林怎样对待一份同自己判断相反的报告？',
      body:[
        '1939 年 9 月 7 日，战争刚打了一星期，斯大林在克里姆林宫见了共产国际领导人季米特洛夫。客人要知道各国共产党接下来该怎样解释德国入侵波兰。他在日记里记下斯大林的打算，让两个资本主义集团交战，彼此削弱。斯大林在这里有两重权力。他能让莫洛托夫同希特勒的外长签订条约，还能改变各国党员公开反对谁、联合谁的方针。',
        '1941 年六月，德国早已打垮法国。斯大林收到一份关于德国军事准备已告完成的特别报告，在上面亲笔斥责消息来源。战前他担心过早调兵给德国人开战的借口，入侵后又迟迟不同意放弃基辅。两次判断方向不同，后果却很相似。部队最需要时间去疏散和机动的时候，能够准许它们这样做的人仍在莫斯科等待。',
        '开战八天后，斯大林成为国防委员会主席，随后又任国防人民委员和最高统帅。前线将领能同他争论的事情逐渐多起来。1942 年十二月，德军企图解救斯大林格勒的被围部队，他向方面军司令员下令缩小原订攻势目标。改动计划依然要由最高统帅背书，允许计划因敌情改变而改变，却已能使几十万人的命运不同。',
        '1944 年，他领导的国防委员会又决定把克里米亚鞑靼人整族逐出故乡。到 1945 年 5 月 24 日，斯大林在胜利宴会上承认政府犯过错误，同时感谢俄罗斯人民仍然信任这个政府。将领能够争取到的修正机会，普通居民远未同样取得。一个被迫离乡的人，要到哪里去提出他的异议？'
      ],refs: cite('pact wars air gko july headoffice plan tatars resign')
    },
    {
      ...visit('molotov'),group:'国家与外交',role:'外交人民委员，1941 年 6 月 22 日向全国宣布战事',chapters:[27,28,29,30,31,36],
      question:'1939 年同德国签字的人，两年后怎样向听众解释战争的到来？',
      body:[
        '莫洛托夫在苏德互不侵犯条约和秘密附加议定书上代表苏联签字。德国入侵波兰后，苏军也从东面进入。9 月 28 日他又签署苏德边界和友好条约。公开的互不进攻义务和背着第三方安排那片土地的决定，分别留下了文件。',
        '1941 年 6 月 22 日，由莫洛托夫广播德国已经进攻的消息。他以对方破坏条约来解释苏联的处境。对收音机旁的人，战争从这个早晨进入家门。对在波兰失去家园的人，它已经持续近两年。两种时间都该进入这篇广播的阅读背景。',
        '三年后，苏联驻瑞典使节向他发来密电，转达芬兰对停战条件的疑问。外交工作又要把一个同德国并肩作战的邻国从战争中分离出来。'
      ],refs: cite('pact poland border mol koll')
    },
    {
      ...visit('kollontai'),group:'国家与外交',role:'苏联驻瑞典外交官，传递苏芬交涉条件',chapters:[27,28,36],
      question:'敌对双方还没有坐到同一张桌前，谁能把一句要求问清楚？',
      body:[
        '第一卷里，科伦泰为工人反对派发声。战时她在斯德哥尔摩代表苏联政府。1940 年 3 月苏芬签订莫斯科和约。两国后来重启战事，到 1944 年，芬兰如何退出对苏战争又成了紧迫的外交问题。',
        '9 月 1 日她向莫洛托夫报告同瑞典外交部秘书长博赫曼的谈话。芬兰方面要问，苏方要求芬兰先同德国断绝关系，究竟怎样做才算满足了开始谈判的条件？这份密电记下中间人怎样转达一个疑问。由此能确定她参与了沟通，难以将停战归功于某一个人。'
      ],refs: cite('fin koll')
    },
    {
      ...visit('kaganovich'),group:'后方与城市',role:'交通人民委员，首任疏散委员会主席',chapters:[30,31,32],
      question:'当车站缺少车皮，谁可以决定哪一列车先走？',
      body:[
        '德国入侵两天后，苏联成立疏散委员会，首任主席卡冈诺维奇兼管铁路运输。7 月改组后的新名单由什维尔尼克居首，卡冈诺维奇仍是成员。把整个战时转运工程都记在第一位主席的名下，会把组织调整和地方调度删掉。',
        '委员会档案里有列车行进情况的报告，也有索要车皮、追问设备运到哪里的电报。一座工厂只有拆成一节节货车的载重才上得了路。到站后还要重新找到工人、住处和电源。换下一个主席并不会使正在路上的人立刻有地方落脚。',
        '第三卷中，他曾到产粮区督促征购。在这里他参与安排人和物撤离。沿着同一个干部的履历可以追问，国家识别、集中和运走资源的本领，在不同时刻是怎样作用于人的。'
      ],refs: cite('moven moves kagaprev')
    },
    {
      ...portrait('beria','贝利亚','拉夫连季·帕夫洛维奇·贝利亚','Лаврентий Павлович Берия','1899–1953','1939 年肖像，摄影者不详'),
      group:'国家与外交',role:'内务人民委员、国防委员会成员',chapters:[28,29,30,31,35],
      question:'在一份呈报里把人列入同一类，会给机关怎样的处置权？',
      body:[
        '1940 年 3 月，贝利亚向政治局提出，把一批波兰战俘和监狱在押者送交特别程序处理，并建议枪决。按群体先行定性，个体反驳指控的机会就消失了。卡廷是执行地点之一，后来成为多地屠杀的合称。',
        '1941 年他列名首届国防委员会。1944 年 2 月 23 日，他又向斯大林报告已着手强迁车臣人和印古什人。电报中的“迁移”可以由一行字写完，一户人家随之失去的是住处、牲畜、邻居以及决定何时归来的权利。',
        '从呈请处决到报告驱逐，两份文件对行动的描述不同。追责时既要分辨谁提出、谁批准和谁执行，也要看到被归在同一类的人始终没有取得相互作证的机会。'
      ],refs: cite('katyn katyn2 gko exile nations')
    },
    {
      ...portrait('sorge','佐尔格','理查德·佐尔格','Рихард Зорге','1895–1944','1941 年以前，作者不详'),
      group:'国家与外交',role:'在东京工作的苏联军事情报人员',chapters:[29,30],
      question:'他给莫斯科报过一个可以照着翻日历的开战日吗？',
      body:[
        '1941 年 5 月 30 日由东京发出的情报把德国可能动手的时间放在六月下半月。报告有日期，报告中的预报却是一段时间。把两个日期混在一起，就容易把军政领导如何评估风险的问题写成是否相信一个神奇预言。',
        '9 月 14 日，佐尔格又送出日本政府打算当年不对苏开战的消息。两次报告的对象不同。前一份涉及已经集结的德军，后一份关系到红军能从远东抽出多少兵力。兵力调整还受运输、日军部署和西线损失制约，单凭一份电报无法解释莫斯科保卫战。',
        '佐尔格在日本被捕，1944 年 11 月 7 日被处决。今天读到以他命名的情报时，也要给在东京接触消息、辨别可靠性和传递情报的人留下位置。'
      ],refs: cite('sorge japan spy intelligence')
    },
    {
      ...portrait('zhukov','朱可夫','格奥尔基·康斯坦丁诺维奇·朱可夫','Георгий Константинович Жуков','1896–1974','1941 年，朱可夫在画面中部俯身看图',by),
      group:'前线与指挥',role:'战争初期的总参谋长，后任多个方面军司令员',chapters:[29,30,32,34,36],
      question:'朱可夫从下令立即反攻到主张先守后攻，经历了哪些失败？',
      body:[
        '1941 年春天的朱可夫已经因在蒙古指挥苏蒙军击败日军而享有声望。德国进攻前夕，他任红军总参谋长，同国防人民委员铁木辛哥一道发出边境战备指令。文件要求防备突然袭击，也要求避免挑衅。等部队译出指令，许多地方已经来不及照办。22 日晚，莫斯科又想让几个方面军立即转入反攻。当初的总参谋长同后来赢得战争的元帅是同一个人。',
        '到十月，斯大林从列宁格勒召回朱可夫。接管西方面军时，维亚济马的合围已使首都西面的防御几乎失去骨架。朱可夫只能把陆续赶来的预备队分配到几条主要公路上，由各路守军争取时间。等德国南北两翼的进攻接近枯竭，西方面军才在十二月同相邻方面军一起反攻。',
        '一年之后，朱可夫参与协调莫斯科以西的“火星”行动，未能歼灭勒热夫突出部的德国第 9 集团军。这场失败在斯大林格勒胜利的光彩下长期少有人提。1943 年 4 月 8 日他建议斯大林先让德国装甲部队在库尔斯克撞上准备好的防线，再动用生力军。报告的价值在于给出了何时才值得投入预备队的判断，后来还得由前线证明。',
        '1945 年他指挥白俄罗斯第 1 方面军从维斯瓦河推进到柏林，五月代表苏联最高统帅部接受德国投降。从战前指令到投降书，签字者的职位和他能动用的力量都已经改变。'
      ],refs: cite('dir stavka zhukov winter sparks summer3 troops capit')
    },
    {
      ...portrait('rokossovsky','罗科索夫斯基','康斯坦丁·康斯坦丁诺维奇·罗科索夫斯基','Константин Константинович Рокоссовский','1896–1968','加拿大国家图书档案馆，政府雇员摄于 1945 年 7 月 12 日，原图局部'),
      group:'前线与指挥',role:'从被捕的军官到顿河、中央和白俄罗斯第 1 方面军司令员',chapters:[29,30,34,36],
      question:'被关押近三年的军官，获释十六个月后如何又被派去挽救一条战线？',
      body:[
        '1937 年 8 月，红军骑兵将领罗科索夫斯基在清洗中被捕，受到同日本和波兰情报机关有联系的指控。直到 1940 年 3 月才获释，春天又被派到朱可夫所在的基辅特别军区。那时战争已经在欧洲展开，红军正在匆忙扩充坦克部队。被捕时需要回答的忠诚问题，在他的任命书上变成了指挥一个机械化军的资格。',
        '1941 年六月，罗科索夫斯基带第 9 机械化军在乌克兰参加边境作战。七月中旬又奉调北上，去斯摩棱斯克以东的亚尔采沃指挥临时集群。那里是德军装甲部队企图切断苏军退路的方向。一位军长通常能带上熟悉的参谋和部属，临危接管集群却得先查清有谁可用，再把正在路上的人变成能互相掩护的部队。八月，他接掌第 16 集团军，随后防守通往莫斯科的西北道路。',
        '斯大林格勒最后阶段，他的顿河方面军从外围压缩德军袋形阵地。库尔斯克会战时，他用多道阵地保卫突出部北面。到 1944 年六月，白俄罗斯第 1 方面军又由他率领，以两路突击包围博布鲁伊斯克的德军。同一名军官先后承担阻止合围、收紧合围和发起合围的任务。1937 年的指控如果早一步变成死刑，这条后来写进纪念馆的履历便会停在战前。'
      ],refs: cite('rokossovsky roko stavka summer3 bela')
    },
    {
      ...portrait('vasilevsky','华西列夫斯基','亚历山大·米哈伊洛维奇·华西列夫斯基','Александр Михайлович Василевский','1895–1977','1945 年以后的肖像，摄影者不详',by),
      group:'前线与指挥',role:'总参谋长，战时往返于大本营与前线之间',chapters:[29,30,34,36],
      question:'守军急需增援时，总参谋长为什么还要把部队留在几百公里以外？',
      body:[
        '华西列夫斯基战前已在总参谋部工作。1942 年夏，他接任总参谋长，正赶上德军在南方突破。这个职位通常要向斯大林解释整条战线的情况。他却不得不一再离开莫斯科，同方面军、当地党政机关和国防委员会代表一起处理斯大林格勒的防务。电话那头说缺兵，只有到了渡口才知道，即使把一个师交过去，今晚究竟能过河几个营。',
        '筹划“天王星”反攻时，前线各部都能说出自己为什么需要下一批增援。城里的守军要保住登陆点，准备从顿河桥头堡进攻的部队却需要事先集中坦克、火炮和车辆。华西列夫斯基在几个方面军之间奔走，必须把一支部队说的“已经准备好”同邻军的进度放在一起判断。任何一面晚几天，另一面可能就要单独承受德国预备队的反击。',
        '十一月的合围刚完成，德国解围部队又从西南逼来。大本营把近卫第 2 集团军调去迎击，同时缩小原订“土星”攻势的目标。从地图上看，苏军主动放弃了一次深入敌后的机会。从伏尔加河边的处境看，已经围住的德国军队能否同援兵会合，仍是一个可能推翻整个胜利的问题。这正是总参谋长在前方必须替最高统帅算清的代价。'
      ],refs: cite('vas vas2 vas3 plan')
    },
    {
      ...portrait('savicheva','塔尼娅·萨维切娃','塔季扬娜·尼古拉耶芙娜·萨维切娃','Татьяна Николаевна Савичева','1930–1944','约 1936 年，据图录为母亲玛丽娅拍摄，后收入米克松所著《从前有个女孩》'),
      group:'后方与城市',role:'列宁格勒学生，在小记事本里记下亲人离世的时刻',chapters:[31,32],
      question:'家人一个个去世，一个孩子为什么还要逐次记下时间？',
      body:[
        '从 1941 年 12 月到次年 5 月，塔尼娅在姐姐的记事本上写下家人的死亡。九页字里，有六页是这样的记录。姐姐热尼娅、哥哥廖卡、瓦夏叔叔和廖沙叔叔在本子里各有一页。日期把每个人从“全家”这一个词里分出来。',
        '在她知道的范围内，最后只剩下自己。后来人知道，还有姐姐妮娜、哥哥米哈伊尔活了下来。被围困的孩子没有后来核对全家下落的条件。不妨保留她当时所能知道的边界。',
        '塔尼娅后来被疏散到高尔基州，1944 年 7 月 1 日在沙特基去世。一个孩子出了包围圈，并不意味着饥饿和疾病从此停止作用。'
      ],refs: cite('tanya family tanyanames tanya2')
    },
    {
      ...portrait('berggolts','别尔戈利茨','奥尔加·费奥多罗夫娜·别尔戈利茨','Ольга Фёдоровна Берггольц','1910–1975','1930 年，作者不详'),
      group:'后方与城市',role:'围城期间在列宁格勒电台工作的诗人',chapters:[32,35],
      question:'曾经被迫沉默的人，用谁的声音向被围困的城说话？',
      body:[
        '1938 年 12 月，别尔戈利茨遭逮捕。获释后不久战争来临。她进入列宁格勒电台文学戏剧编辑部，在封锁中面对的是成千上万不能当面相见的听众。',
        '收音机里的一个声音之所以能传到屋里，还依赖电台工作人员、线路和供电。听众辨认出说话者也生活在围城里，这和得知一条作战消息有不同的意义。自己的寒冷与哀痛可以被别人说出，说明这座城市仍有人在相互倾听。',
        '这一读法无法替她断言，保卫城市时她已原谅逮捕她的人。承认她对这个共同体的贡献，也要保留她受迫害的经历。'
      ],refs: cite('olga arrest')
    },
    {
      ...portrait('moldagulova','莫尔达古洛娃','阿莉娅·努尔穆罕别托夫娜·莫尔达古洛娃','Алия Нурмухамбетовна Молдагулова','1925–1944','《哈萨克斯坦真理报》1944 年 6 月 25 日所刊照片，作者不详'),
      group:'前线与指挥',role:'哈萨克族女狙击手，曾在列宁格勒生活',chapters:[30,32,35,36],
      question:'人们为什么同时称她为哈萨克姑娘和列宁格勒的女儿？',
      body:[
        '阿莉娅生于哈萨克草原，少年时到了列宁格勒。1942 年 3 月，她随儿童院疏散到雅罗斯拉夫尔州。此后她一度在雷宾斯克航空技术学校求学。1942 年底她申请参军，次年接受女子狙击训练，后来在独立第 54 步兵旅服役。',
        '1944 年 1 月 14 日，她在波罗的海沿岸第 2 方面军作战中牺牲，年仅十八岁。关于她的纪念文字把哈萨克身份和列宁格勒的经历放在同一句里。两者没有互相抵消。',
        '要理解一个苏联人保卫的祖国究竟是什么，可以先把她待过的村庄、学校和部队放回地图。把所有这些联系都译成对俄罗斯民族的忠诚，会抹去她的许多归属。'
      ],refs: cite('ali ali2 ali3 hospital')
    },
    {
      ...portrait('oktyabrskaya','奥克佳布里斯卡娅','玛丽亚·瓦西里耶芙娜·奥克佳布里斯卡娅','Мария Васильевна Октябрьская','1905–1944','1943 年“战友号”坦克上的玛丽亚，作者不详',share),
      group:'后方与城市',role:'由疏散人员成为“战友号”坦克驾驶员',chapters:[31,34,36],
      question:'捐款、参军、学会驾驶坦克，哪一步使她的位置发生了变化？',
      body:[
        '玛丽亚疏散到托木斯克，丈夫在前线阵亡。她筹款捐造坦克，提出自己也要驾驶的请求。从把钱交出去，到获准训练并进入乘员组，中间有一道决定女性能做什么的门槛。',
        '1943 年 9 月组成的车组里，玛丽亚负责驾驶，还有车长、炮手和无线电员。纪念文章常用丈夫牺牲解释她的选择。真正把坦克开到前线，靠的还有她掌握的技术和车组配合。1944 年她负伤后去世。',
        '她的出生年份有异说。此处采用托木斯克馆藏资料所列的 1905 年，当地学校的纪念文字另提 1902 年。'
      ],refs: cite('tom okt birth2 birth')
    },
    {
      ...portrait('bielski','别尔斯基','图维亚·别尔斯基','Тувья Бельский','1906–1987','1945 年以前，作者不详，原图经《明镜》转载'),
      group:'占领区与抵抗',role:'在今白俄罗斯西部与兄弟们组织犹太游击队和家庭营',chapters:[33,36],
      question:'为什么拒绝把家庭营里的战士抽调出去？',
      body:[
        '在家乡易手以前，图维亚·别尔斯基是波兰军队的退伍兵。兄弟们出身于一个犹太农家，知道附近村落里谁可信任，哪片树林可以藏人。德国入侵后，他们靠当地非犹太朋友的帮助取得枪支。最初躲在一起的约三十名亲友推举图维亚领队，他让弟弟阿萨埃尔做副手，祖斯负责侦察。',
        '图维亚把少数有武器、认得路的人派进隔离区去带人。1942 年底，仅从伊维一次就救出一百多人。到次年夏天，约七百人靠这支队伍保护，德方却调动军警在当地大举搜捕。苏联游击力量希望从营里抽调战斗人员另编分队，图维亚拒绝了这个要求。他知道自己若把能战斗的人交出去，留下的家庭就难以逃过下一次搜捕。',
        '队伍在纳利博基森林建起固定营地。鞋匠、裁缝和铁匠能替附近的苏联游击队干活，苏方也因此愿意保留这个维修基地。名义上营地分成两个支队，实际仍由图维亚统率。红军到来时，一千二百三十人中七成以上是妇女、老人和儿童。使他们得到庇护的条件之一，是图维亚把一群最难转移的人组织成了别人也离不开的邻居。'
      ],refs: cite('tuvia partisans jewish')
    },
    {
      ...portrait('kovpak','科夫帕克','西多尔·阿尔捷米耶维奇·科夫帕克','Сидор Артемьевич Ковпак','1887–1967','《星火》1944 年第 22 期第 7 页，作者不详'),
      group:'占领区与抵抗',role:'普季夫利游击队和苏梅游击队联合部队指挥员',chapters:[33,34,36],
      question:'从保卫家乡到穿越陌生村庄，游击队还靠谁行动？',
      body:[
        '在乌克兰的普季夫利，科夫帕克组织了当地游击队。到 1942 年，队伍发展成苏梅游击队联合部队，行动范围越过原来的行政区划。1943 年向喀尔巴阡山地进发的行动，已经纳入中央批准的计划。',
        '在熟悉的村庄，走哪条路能找到食物、谁的亲戚可以带路，可能是战前就知道的事。在陌生地区，这种知识要重新取得。上级赋予的任务与村民希望家人平安度过一夜的愿望，有时会发生冲突。战果统计很难把这种冲突留下来。'
      ],refs: cite('kov raid partis')
    },
    {
      ...portrait('jalil','穆萨·贾利勒','穆萨·穆斯塔法耶维奇·扎利洛夫','Муса Джалиль · Муса Мустафович Залилов','1906–1944','1941 年肖像，见《星火》1960 年第 21 期'),
      group:'占领区与抵抗',role:'鞑靼诗人、前线记者，在德国囚禁中写作',chapters:[30,33,35],
      question:'一个落入敌手的人，如何让自己的同伴和后来人听到他的声音？',
      body:[
        '贾利勒是用鞑靼语写作的诗人。1942 年在前线负伤被俘，后来参与反纳粹地下活动。他把许多诗写在小小的本子里。1944 年他在柏林被处决。',
        '两本《莫阿比特笔记》走了两条路。据鞑靼斯坦国家博物馆介绍，1946 年，捷列古洛夫把从沙里波夫那里接到的第一本带回喀山。次年，比利时人安德烈·蒂默曼斯把第二本交给苏联驻布鲁塞尔大使馆。诗人已无法回家，读者却能听到他在囚室里写下的话。',
        '被俘描述了某个时刻人身自由的丧失。此后他同谁结成联系、反对什么、以哪种语言写作，不能从那一刻直接推出。'
      ],refs: cite('musa3 musa musa2')
    },
    {
      ...portrait('sergius','谢尔吉','莫斯科及全罗斯牧首谢尔吉（斯特拉戈罗茨基）','Патриарх Сергий (Страгородский)','1867–1944','1917 年以前的主教照，战时已是年长的教会领袖'),
      group:'后方与城市',role:'俄罗斯正教会牧首代理，1943 年当选牧首',chapters:[29,30,35],
      question:'教会只有在国家改变政策之后才能号召抵抗吗？',
      body:[
        '1941 年 6 月 22 日，谢尔吉以牧首代理身份向神职人员和信众发出牧函，号召保卫祖国。那天莫洛托夫已广播战争消息，斯大林本人直到 7 月 3 日才在电台讲话。教会有自己的听众，也有自己动员信徒的时间。',
        '1943 年 9 月，斯大林接见三位高级教士。8 日主教会议选举谢尔吉为牧首。从战争第一天的牧函到恢复选举，隔着两年多。要把一位神职人员的公开呼吁同教会重新取得的组织空间分开考察。',
        '过去受迫害的团体同样能够选择保卫自己的城市。国家后来承认这份贡献，并不能代替对先前迫害的追问。'
      ],refs: cite('pat pat2 mol july')
    },
    {
      ...visit('sholokhov'),group:'占领区与抵抗',role:'作家和战地记者，把一名脱险者的叙述写进小说',chapters:[30,33,34,35],
      question:'士兵讲给记者的一次被俘经历，怎样变成动员全国读者的故事？',
      body:[
        '第三卷里，肖洛霍夫曾把顿河村庄的逼粮情形写进给斯大林的信。卫国战争中，他又以战地记者身份到过斯摩棱斯克和斯大林格勒等地。这次听他讲述的人包括读报的士兵和后方家庭。',
        '1942 年 6 月 22 日，《真理报》刊出他的小说《仇恨的科学》。博物馆的材料将人物经历追溯到费尔德曼。这位政治指导员曾在乌克兰被俘，随后逃脱。个人的遭遇经过作家的取舍，成了一种关于仇恨的公共语言。',
        '读者可以据此追问一名被俘者怎样进入战时舆论，仍须保留文学加工的边界。小说里的每一句话都不能直接记在那名士兵的名下。'
      ],refs: cite('sholo sholo2')
    }
  ]
}
