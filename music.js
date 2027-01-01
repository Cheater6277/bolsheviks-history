;(() => {
  'use strict'
  // 唱片随站点发布。用户自行导入的文件留在浏览器的 IndexedDB。
  const bookRoot=document.body.dataset.bookRoot||''
  const mediaPath=file=>file.startsWith('assets/')?bookRoot+file:file
  const fileOf=name=>'assets/records/'+name.slice(name.lastIndexOf('/')+1)
  const songs = [
    {id:'birch', title:'田野里有一棵白桦树', ru:'Во поле берёза стояла',
      credit:'俄罗斯民歌 · 本站器乐编配', length:63, cover:'Б', cues:[[0,'四个同音起句'],[16,'长笛接入'],[31,'舞步加快'],[45,'拉长收尾']],
      question:'白桦树怎样长进了交响乐？',
      story:'先听连续四个同音，接着旋律一步步往下走。把这四个音交给长笛，约十六秒后你就能再认出它。柴可夫斯基在《第四交响曲》终乐章里也请木管乐器奏出了这支民歌。',
      note:'旋律取自里姆斯基－科萨科夫《俄罗斯民歌一百首》第 39 首。听末两句的中间，第二次多拐了一个弯。伴奏另配。',
      links:[['民歌曲谱','https://commons.wikimedia.org/wiki/File:Rimsky-Korsakov_Vo_pole_bereza_stoyala.jpg'],['交响曲中的引句','https://www.deartchaikovsky.com/en/works/th27-symphony-no-4/']]},
    {id:'kalinka', title:'卡林卡', ru:'Калинка',
      credit:'伊万·拉里奥诺夫作曲 · Pracchia-78 制作', length:207, cover:'К', cues:[[44,'听慢段'],[193,'听快段']],
      question:'人人会唱的歌，也能查到它的作者吗？',
      story:'1860 年，伊万·拉里奥诺夫给萨拉托夫的一出业余戏剧写了这首歌。后来，亚历山德罗夫的编曲经红旗歌舞团传向世界。今天人们常把它当作一首古老的民歌。舞台上写出来的曲子，究竟要传唱多久才会变成大家的歌？',
      note:'此处为 Pracchia-78 于 2013 年上传的合成器版，含手风琴音色。制作人将录音献入公有领域。本站调整音量并转为 MP3。',
      links:[['录音与授权','https://commons.wikimedia.org/wiki/File:Kalinka.ogg'],['俄罗斯文化网 · 作者考','https://www.culture.ru/s/vopros/kalinka-malinka/']]},
    {id:'razin', title:'斯坚卡·拉辛', ru:'Стенька Разин',
      credit:'俄罗斯民歌曲调 · Roderich Kahn 器乐短曲', length:27, cover:'Р', cues:[[0,'听开头'],[12,'再听一遍主题']],
      question:'一首歌能给三百年前的人作证吗？',
      story:'十七世纪的哥萨克起义领袖拉辛，隔了两个世纪才走进诗人萨多夫尼科夫笔下那艘顺流而下的船。船上那位波斯公主的遭遇属于传说。听完这一小段，可以再看一只描绘故事的彩绘漆盒。画面里谁能决定船开向哪里？',
      note:'Roderich Kahn，2018 年。取自维基共享资源提供的 MP3，已调整音量并重新编码。本站音频沿用 CC BY-SA 4.0。',
      links:[['原录音','https://commons.wikimedia.org/wiki/File:Stenka_Rasin_01.ogg'],['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],['看彩绘漆盒','https://ar.culture.ru/ru/subject/iz-za-ostrova-na-strezhen']]},
    {id:'boat', title:'伏尔加纤夫歌', ru:'Эй, ухнем!',
      credit:'俄罗斯劳动号子 · 本站器乐编配', length:91, cover:'Э', cues:[[0,'低声呼唤'],[31,'钢琴重述'],[59,'高声应答']],
      question:'一群人怎么知道何时一起用力？',
      story:'在伏尔加河上，一队船工得让彼此听见同一个发力的时刻。试着跟着开头的四个音，找一找你会在哪一拍迈步。等到高音加入，节奏稍稍加快，原来的步子还跟得上吗？',
      note:'这支常见的唱法只用五个不同的音。每次呼号的最后一个音都留足了四拍，像在等下一次合力。这里的快慢是编配时的选择，无法据此推断船工实际的步速。',
      links:[['常见唱法','https://tuttifluty.com/recorder/packs/songs-russian/volga-boatmen/'],['船工与劳动号子','https://mus.academy/archive/number/178/page/33']]},
    {id:'pedlars',title:'货郎',ru:'Коробейники',
      credit:'俄罗斯民歌曲调 · 本站器乐编配',length:80,cover:'К',cues:[[0,'钢琴领奏'],[23,'单簧管加入'],[42,'弦乐拉长旋律'],[61,'回到快板']],
      question:'货郎的箱子里装着什么？',
      story:'一箱印花棉布和锦缎，一枚戒指。涅克拉索夫在 1861 年发表的长诗《货郎》开头，写年轻人到黑麦地里摊开货物，和姑娘卡佳讨价还价。姑娘最后只留下戒指。诗人写的是小贩走村串户的生活，传唱最广的几节，却让人听见了一场求爱。',
      note:'前两遍短句紧凑，临近中段，旋律的节奏忽然放宽，一小节才换一个音。留意钢琴怎样从这些长音里重新带出起初的快板。音乐取自流传的民间舞曲版本，故事据长诗第一章。',
      links:[['俄文原诗','https://ru.wikisource.org/wiki/Коробейники_(Некрасов)'],['民歌曲调与异本','https://thesession.org/tunes/13747']]},
    {id:'eyes',title:'黑眼睛',ru:'Очи чёрные',
      credit:'十九世纪浪漫曲 · 本站器乐编配',length:102,cover:'О',cues:[[0,'半音上行'],[35,'长笛接奏'],[65,'回到钢琴']],
      question:'《黑眼睛》的诗和曲写在同一年吗？',
      story:'格列边卡写下这首俄文情诗是在 1843 年。他用乌克兰语写寓言，也用俄语写诗。数十年后，莫斯科出版的歌集把《黑眼睛》列作吉卜赛浪漫曲，注明采用了赫尔曼的圆舞曲旋律。听开头两个相隔半音的音，低弦先奏一遍，接着把这句交给了笛声。',
      note:'先试着打四拍。第一句唱到下一小节才停，第二句又赶在重拍前起头。这里采用常见教学谱，另配和声。不同歌集对于旋律作者和编曲者的署名有出入。',
      links:[['十九世纪歌集线索','https://musicbrainz.org/work/f12819fc-7f01-3a00-bfa3-ce3ca9774da8'],['旋律谱例','https://tuttifluty.com/recorder/packs/songs-russian/ochi-chyornye/']]},
    {id:'warsaw',title:'华沙歌',ru:'Варшавянка',
      credit:'波兰工人歌曲 · 本站据俄文版曲调编配',length:113,cover:'В',cues:[[0,'钢琴起句'],[38,'圆号与副歌'],[56,'第二段主歌'],[92,'再次进入副歌']],
      question:'华沙的工人歌曲怎么传到了巴塞罗那？',
      story:'波兰社会主义者斯维恩齐茨基写下的歌，后来有了几种不同的政治生命。1900 年刊行的俄文版把进军的号召唱给“劳动人民”。1933 年，巴塞罗那的《土地与自由》刊出同一曲调的新谱，西班牙无政府主义者唱起了《到街垒去》。一首歌能越过国界，唱它的人却未必同意工人应当怎样组织起来。',
      note:'旋律据 1965 年苏联六年级《歌唱》第 68、69 页。主歌里常有一长一短的两个音接得很紧。副歌末尾，有一处换成了均等的两步，像队伍走齐了。可对着两页谱寻找同一行旋律的变化。',
      links:[['波兰歌曲数字馆','https://bibliotekapiosenki.pl/utwory/Warszawianka_(Smialo_podniesmy_sztandar_nasz_w_gore)'],['俄文初期版本','https://ru.wikisource.org/wiki/Варшавянка_(Кржижановский)/1900_(ДО)'],['西班牙工会的版本考','https://cantabria.cnt.es/155/'],['俄文乐谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=69']]},
    {id:'tsar',title:'天佑沙皇',ru:'Боже, Царя храни!',
      credit:'阿列克谢·利沃夫作曲 · 本站器乐编配',length:99,cover:'Б',cues:[[0,'钢琴领奏'],[49,'圆号加入']],
      question:'1899 年，里加学生的歌本从哪一页唱起？',
      story:'翻开里加出版的学校歌集《巴扬》第三册，九十首三声部歌曲里排在第一的，就是这首颂歌。谱面要求“庄严地”唱。朱可夫斯基的词把对沙皇的忠诚写成祈祷，利沃夫 1833 年所作的旋律则取代了俄国宫廷早先借用的英国曲调。歌本留下了学校希望学生学会的东西，至于学生心里怎样想，还得另外寻找证词。',
      note:'取 1899 年第二版歌集第 1 页的高声部。第二段有几处高声部停住，内声部还在往下走。这里请钢琴守住上面那条旋律，另配低音与和声。',
      links:[['里加校本原谱','https://www.digar.ee/arhiiv/en/download/211735#page=4'],['曲调沿革','https://www.hymnary.org/tune/russian_hymn_lvov']]},
    {id:'internationale',title:'国际歌',ru:'Интернационал',
      credit:'托斯卡尼尼指挥 · 1944 年影片俄语合唱',length:74,cover:'И',cues:[[0,'合唱第一段'],[36,'听副歌']],
      question:'美国的战时电影里为什么会响起俄语《国际歌》？',
      story:'意大利指挥家托斯卡尼尼为美国战时情报局的影片《万国颂》指挥威尔第的同名作品。他在原作之外加进《国际歌》和美国国歌，让战时盟国的名字通过曲调被听见。影片在 1944 年问世，恰逢苏联改用亚历山德罗夫作曲的新国歌。银幕上代表苏联的歌，与苏联此后在国家典礼上奏响的歌，就在这一年分开了。',
      note:'演出者为 NBC 交响乐团与威斯敏斯特合唱团。美国政府影片原声选段，取自维基共享资源的 MP3 转码，本站调整响度并重编码。下方另附红旗歌舞团同年录制苏联新国歌的馆藏记录。',
      links:[['影片原声与公版说明','https://commons.wikimedia.org/wiki/File:Toscanini_-_The_Internationale_(Russian_version,_1944).flac'],['影片背景','https://www.bpb.de/mediathek/reihen/504870/toscanini-hymn-of-the-nations-1944/'],['1944 年红旗歌舞团唱片档案','https://www.prlib.ru/item/1947122']]},
    {id:'dubinushka',title:'杜宾努什卡',ru:'Дубинушка',
      credit:'俄罗斯劳动号子 · 本站器乐编配',length:91,cover:'Д',cues:[[0,'低声部领唱'],[31,'副歌应答'],[46,'钢琴接唱'],[73,'高弦应答']],
      question:'劳动号子怎样走上了音乐厅的舞台？',
      story:'合力抬重物，需要有人先起头，等众人一齐应声才好使劲。十九世纪，博格丹诺夫和奥利欣先后为这支曲调写词，把领唱者的见闻换成了对劳作与不公的控诉。男低音歌手夏里亚宾把它唱给音乐厅里的听众时，副歌仍留下了让全场接唱的位置。',
      note:'课本在第一行上方标着“领唱”，到副歌处才换成“合唱”。先听主歌里两个短音怎样把第一句引出来，再听半分钟后副歌开头那个拉长的音。与第 4 首《伏尔加纤夫歌》对照，两曲都有劳动时的呼号，旋律却不同。',
      links:[['俄文曲谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=30'],['歌词和演唱史','https://www.culture.ru/materials/50679/kalinka-malinka-i-drugie-ne-narodnye'],['1917 年在美录音目录','https://www.loc.gov/item/jukebox-22563/']]},
    {id:'oak',title:'平坦的山谷间',ru:'Среди долины ровные',
      credit:'梅尔兹利亚科夫词 · 本站器乐编配',length:100,cover:'С',cues:[[0,'弱拍起句'],[34,'单簧管加入'],[65,'钢琴分解和弦']],
      question:'山谷中一棵高大的橡树，怎么会让人想起新兵？',
      story:'俄国诗人梅尔兹利亚科夫先请人远望山坡上枝叶舒展的橡树。到了第二段，旷野里人人都看得见的孤树，成了一个刚入伍、独自站岗的年轻人。太阳出来，树荫给谁乘凉？天气一变，又有谁能替它挡风？这几句在歌本中被反复唱了两遍。',
      note:'每小节六个八分音符，分成两组，像脚步一来一回。结尾那一拍尤其轻，它已经把下一段的第一个音带出来了。课本把这支曲子列为俄罗斯民歌，也保留了词作者的名字。',
      links:[['俄文歌谱和三段歌词','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=42'],['词作者生平与肖像','https://ar.culture.ru/ba/subject/portret-a-f-merzlyakova']]},
    {id:'khatynka',title:'这是谁家的小屋',ru:'Ой, чия це хатинка',lang:'uk',
      credit:'乌克兰民歌 · 本站器乐编配',length:71,cover:'О',cues:[[0,'钢琴短句'],[19,'长笛重述'],[35,'单簧管接唱'],[52,'最后一段问答']],
      question:'这本俄文课本里，为什么有一段乌克兰语对唱？',
      story:'一边问，谁家的小屋还没打扫，谁家的姑娘还没编好辫子？另一边答，小屋总会扫，辫子也总会编。两句共用同一段曲调，换一个词尾，问话就成了回答。1965 年莫斯科出版的《歌唱》教材把这首乌克兰民歌连同原文印进了六年级课本，学生可以从反复的曲调中听出两种说法的差别。',
      note:'钢琴敲出一串短音，下一遍长笛也加入了。留意后半段问话怎样逐渐落到比开头低了八度的音上。这里沿着原谱的高声部走，唱到最后一个字就停住。',
      links:[['课本中的乌克兰语原谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=98'],['涅克拉索夫图书馆藏谱','https://music.nekrasovka.ru/notes/1/1470.pdf#page=11']]},
    {id:'borodino',title:'博罗季诺',ru:'Бородино',
      credit:'莱蒙托夫诗作 · 本站器乐编配',length:99,cover:'Б',cues:[[0,'圆号发问'],[20,'钢琴应答'],[48,'单簧管发问'],[67,'末段应答']],
      question:'歌里讲起 1812 年的老兵，记得哪些事？',
      story:'博罗季诺一战，俄军同拿破仑的军队血战，随后却让出了莫斯科。这正是莱蒙托夫 1837 年诗中年轻人的疑惑。老兵说起的是连续两天的交火、等着发射霰弹的炮手，还有那位战死的上校。诗人出生在战后。这个老兵的口吻，属于下一代人对战争的想象。',
      note:'1965 年的学生歌本删去了诗中一些段落，却保留了上校既忠于沙皇、又待兵如子的诗句。唱到“全俄都不会忘记”时，课本让学生把这一句连同下一句再唱一次。听那几个长音怎样连过小节线，可与教材第 48、49 页对读。',
      links:[['莱蒙托夫原诗','https://www.culture.ru/poems/36608/borodino'],['诗作背景','https://www.culture.ru/materials/206290/mikhail-lermontov-borodino'],['音乐教材节选','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=49']]},
    {id:'internationale-strings',title:'国际歌 · 弦乐版',ru:'Интернационал',
      credit:'皮埃尔·狄盖特作曲 · 本站器乐编配',length:172,cover:'И',cues:[[0,'大提琴伴随起句'],[44,'小提琴加入副歌'],[85,'第二段主歌'],[126,'末段副歌']],
      question:'没有歌词时，怎样听出合唱进来的地方？',
      story:'十九世纪末，狄盖特为欧仁·鲍狄埃的法文诗谱曲。翻看后来的俄文课本，主歌的长音收住，停顿一下，副歌用两个短音起头，接着才落在下一小节的重拍上。把这两个音和第 9 首战时电影里的合唱对着听，便能听清歌声怎样越过小节线。',
      note:'钢琴奏出俄文课本的主旋律，大提琴从低处跟进。第二遍主歌开始前，前一段的最后一个长音恰好给弱拍上的起句留出了位置。谱据苏联六年级《歌唱》第 20、21 页，伴奏另配。',
      links:[['俄文歌谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=21'],['词曲作者和 1944 年版本','https://commons.wikimedia.org/wiki/File:Toscanini_-_The_Internationale_(Russian_version,_1944).flac']]}
  ]

  songs.push(...window.SONGBOOK)
  // The catalogue describes the default playback. A studio score has its own
  // cue points and running time, independent of the recorded performance.
  // Published recordings. Keep instruments on their original timelines, independent of the performance.
  const additions = [{"id":"kobzon","base":"victory","title":"胜利日","artist":"约瑟夫·科布宗","label":"科布宗合唱","era":"卫国战争","alias":"胜利日 合唱 胜利之日 科布宗 科布松 День Победы хор Kobzon","story":"在一首战后写成的纪念歌曲里，节庆的行进节奏和对未归者的思念同时出现。合唱每次回到副歌时，听听那句独唱还留下多少空间。","tc":[0,17,91,149,194],"album":"Поклонимся великим тем годам","ru":"День победы хор","artistRaw":"Иосиф Кобзон","track":"18","length":231,"file":"assets/pressings/kobzon.mp3"},{"id":"army-song","base":"legend","title":"无敌与传奇","artist":"亚历山德罗夫红旗歌舞团","label":"红旗合唱","era":"卫国战争","alias":"苏军之歌 苏联军队之歌 苏维埃军队之歌 苏联红军之歌 苏军军歌 无敌和传奇 无敌而传奇 Александров Ансамбль Песня о Советской Армии","story":"唱片题名《苏联军队之歌》，也常按副歌称作《无敌与传奇》。专辑名《神圣的战争》指整张唱片，另一首同名歌曲可在卫国战争歌单找到。","tc":[0,10,41,73,115],"album":"Священная война","ru":"Песня о Советской Армии","artistRaw":"俄罗斯军队模范亚历山德罗夫红旗歌舞团","track":"16","length":143,"file":"assets/pressings/army-song.mp3"},{"id":"stalin-choir","base":"stalin-march","title":"伟大的斯大林带领我们走向共产主义","artist":"彼得·基里切克","label":"基里切克","era":"建设","alias":"斯大林带领我们走向共产主义 Stalin 基里切克 Киричек","story":"合奏和钢琴保留了原先的短谱例。三分多钟的声乐录音里，同一段旋律在不同时刻归来。把第一遍与最后一遍对照，能听出一首集体颂歌怎样组织听众的期待。","tc":[0,7,66,126,167],"album":"Дорогой одной (1936 - 1957)","ru":"В коммунизм великий Сталин нас ведёт","artistRaw":"Пётр Киричек","track":"4","length":182,"file":"assets/pressings/stalin-choir.mp3"},{"id":"youth-choir","base":"youth","title":"世界民主青年进行曲","artist":"格奥尔基·潘科夫","label":"潘科夫演唱","era":"国际","alias":"世界民主青年之歌 世界民主青年颂歌 青年进行曲 Панков","story":"唱片把题名简写成《民主青年颂歌》。原来的器乐谱例只留了短短一段，在完整演唱里，听听这段旋律怎样从领唱传到合唱。","tc":[0,4,66,132,194],"album":"Верные друзья (1948 -1961)","ru":"Гимн демократической молодежи","artistRaw":"Георгий Панков","track":"3","length":218,"file":"assets/pressings/youth-choir.mp3"},{"id":"pioneer-march","base":"pioneer-squads","title":"少先大队进行曲","artist":"莫斯科市少年宫歌舞团、波波夫指挥的童声合唱团","label":"少先队合唱","era":"青春","alias":"少先队大队进行曲 少先队进行曲 先锋队进行曲 Виктор Попов","story":"这首歌排在《少先队歌曲》唱片开头。第十五轨《燃烧吧，营火》另有自己的旋律和歌词，两支进行曲可以接着听。","tc":[0,8,38,68,104],"album":"Пионерские песни","ru":"Марш пионерских дружин","artistRaw":"Ансамбль Московского городского Дворца пионеров/Детский хор п/у Виктора Попова","track":"1","length":142,"file":"assets/pressings/pioneer-march.mp3"},{"id":"fire","base":"","title":"燃烧吧，营火","artist":"莫斯科市少年宫歌舞团、波波夫指挥的童声合唱团","label":"少年宫合唱","era":"青春","alias":"燃烧吧营火 燃起篝火 燃起营火 少先队队歌 苏联少先队队歌 先锋队 营火 Взвейтесь кострами синие ночи Попов","story":"同一张《少先队歌曲》里，第一轨和第十五轨都常被译作少先队进行曲。用《Взвейтесь кострами》这几个字就能认出这首较短的营火歌。","tc":[0,4,24,43,63],"album":"Пионерские песни","ru":"Взвейтесь кострами","artistRaw":"Ансамбль Московского городского Дворца пионеров/Детский хор п/у Виктора Попова","track":"15","length":89,"file":"assets/pressings/fire.mp3"},{"id":"good","base":"eh","title":"哎，多么好","artist":"莫斯科市少年宫歌舞团、波波夫指挥的童声合唱团","label":"少年宫合唱","era":"青春","alias":"嗨多么好 啊多么好 Эх хорошо Попов","story":"这份童声合唱在《少先队歌曲》中排第二十四。另一版截取自电影《贝多芬协奏曲》的片尾，保留了银幕上的声音。两份录音的起止位置不同。","tc":[0,48,96,144],"album":"Пионерские песни","ru":"Эх, хорошо!","artistRaw":"Ансамбль Московского городского Дворца пионеров/Детский хор п/у Виктора Попова","track":"24","length":191,"file":"assets/pressings/good.mp3"},{"id":"mama","base":"","title":"共青团员之歌","artist":"伊万·什梅廖夫","label":"什梅廖夫演唱","era":"青春","alias":"共青团行军歌 共青团员之歌 再见吧妈妈 再见妈妈不要悲伤 До свидания мама не горюй До свиданья мама не горюй Комсомольская походная Ivan Shmeljov Иван Шмелев","story":"唱片用拉丁字母写下开头向母亲道别的那一句。行军歌里的出发，在家人的耳朵里也意味着一次可能漫长的离别。","tc":[0,8,39,79,141],"album":"Russian Legends - Ivan Shmeljov","ru":"Do svidan’ja mama, ne gorjuj","artistRaw":"Иван Шмелев","track":"7","length":158,"file":"assets/pressings/mama.mp3"},{"id":"roads","base":"","title":"哎，道路","artist":"奥列格·波古金","label":"波古金演唱","era":"卫国战争","alias":"唉道路 道路 啊道路 哎大路 道路之歌 Эх дороги Олег Погудин Pogudin","story":"这支歌把战场留在身后的道路带回听众眼前。把它放在《胜利日》前面，先听一位歌者延长停顿、反复回望，再听集体纪念里的进行节拍。","tc":[0,7,71,135,233],"album":"От моей негасимой любви: Песни Великой Войны","ru":"Эх, дороги","artistRaw":"Oleg Pogudin","track":"22","length":301,"file":"assets/pressings/roads.mp3"},{"id":"road","base":"","title":"踏上征途","artist":"阿纳托利·普里霍季科、仪仗队军乐团","label":"军乐原声","era":"战后","alias":"出发 踏上征途进行曲 士兵们出发 В путь Солдаты в путь Анатолий Приходченко","story":"这份录音收入军乐专辑《Парад》，曲名下署有仪仗队军乐团。铜管接过歌唱的旋律，留意短短两分钟里低音与打击乐怎样维持队列的脚步。","tc":[0,34,68,102],"album":"Парад. Марши в исполнении духовых оркестров","ru":"В путь","artistRaw":"Анатолий Приходченко/Военный Образцовый оркестр Почётного караула","track":"17","length":136,"file":"assets/pressings/road.mp3"}]
  for(const r of additions)r.file=fileOf(r.file)
  const pressOnly=r=>!r.base||r.id==='good'
  const takeBySong=new Map()
  const sheet={
    'youth-choir':['唱片目录','https://music.mts.ru/artist/2431772/albums/15566265/82967510'],
    'mama':['俄文歌名与作者','https://a-pesni.org/ww2/oficial/komsp.htm'],
    'fire':['少先队歌曲唱片目录','https://melody.su/catalog/estrade/523/']
  }
  function recordingOf(r){
    const source=['fire','good','pioneer-march'].includes(r.id)?sheet.fire:sheet[r.id]
    return {file:r.file,credit:r.artist+' · '+r.artistRaw,question:'听《'+r.title+'》',length:r.length,
      alias:[r.alias,r.artist,r.artistRaw,r.album,r.ru].join(' '),vocal:r.id==='road'?undefined:r.label,takeLabel:r.label,
      note:'收录于《'+r.album+'》第 '+r.track+' 轨。保留原速和完整时长。',story:r.story,
      cues:r.tc.map((t,i)=>[t,i===0?'开头':i===r.tc.length-1?'尾段':'选段 '+(i+1)]),links:source?[source]:[]}
  }
  for(const r of additions)if(!pressOnly(r))takeBySong.set(r.base,recordingOf(r))
  const studio=new Map()
  const filmIds=['internationale','valleys','tomorrow','eh']
  for(const [i,s] of songs.entries()){
    const take=s.id==='comrades'?{file:fileOf('comrades.mp3'),"length":111,"artist":"State Russian Academic Orchestra / State Russian Academic Choir","vocal":"学院合唱","takeLabel":"学院合唱","year":"俄语原声","credit":"国家学院合唱团与乐团 · State Russian Academic Orchestra / State Russian Academic Choir","alias":"Boldly Comarades March Abreast Boldly Comrades March Abreast State Russian Academic Orchestra State Russian Academic Choir 州立合唱团 俄罗斯国家学院合唱团 学院合唱 国家合唱团 苏联广播电视实验合唱团 广播合唱 难忘的歌声 An Anthology of Soviet Songs","question":"第二段的女声怎样接过进行曲？","story":"第一段里，乐队的重拍紧跟着合唱，乐句收束时几乎同时停下。约在第二十八秒，高声部先开口，低声部稍后才加入。第三段反过来，由低声部领起。到最后一段，两边的声音重新聚在一起。","note":"《An Anthology of Soviet Songs》第 2 轨，随盘英文标题为《Boldly Comarades March Abreast》。保留原录音全长与速度，仅校准响度。另一份广播合唱录音约长十四秒，可从头对照。","links":[],"cues":[[0,"开篇合唱"],[28,"高声部领起"],[55,"低声部领起"],[82,"末段合唱"]]}:takeBySong.get(s.id)||window.VOCAL_EDITIONS[s.id]
    if(take){
      studio.set(s.id,s)
      songs[i]={...s,...take,alias:[s.alias,s.ru,take.alias].join(' '),links:[...take.links,...s.links]}
    }else if(filmIds.includes(s.id))s.vocal='电影原声'
  }
  const hasPiano=s=>!s.press&&(!s.vocal||studio.has(s.id))&&!['kalinka','razin'].includes(s.id)
  // The instrumental arrangements share a timeline. The accordion has its own
  // listening notes and cue captions, even for songs whose default is a vocal.
  const instruments={piano:'钢琴',accordion:'手风琴'}
  const accordion=new Map()
  function addAccordion(id,captions,note,story){
    const score=studio.get(id)||songs.find(s=>s.id===id)
    accordion.set(id,{...score,accordion:true,
      credit:'手风琴独奏（采样编配） · '+score.credit.split(' · ')[0],
      cues:score.cues.map(([sec],i)=>[sec,captions[i]]),note,story:story||score.story})
  }
  addAccordion('pedlars',['短句起舞','重音加快','风箱托住长音','快板回归'],
    '开头的短句一句紧接一句。到中段，右手把一个音拖满一小节，左手还在交替按下低音和和弦。听听哪一拍又把舞步带回了快板。')
  addAccordion('birch',['四个同音起句','低音与和弦交替','舞步加快','双音收尾'],
    '旋律取自里姆斯基－科萨科夫《俄罗斯民歌一百首》第 39 首。留意左手怎样交替奏出低音和和弦。末段，右手用双音收尾。',
    '先听连续四个同音，接着旋律一步步往下走。约十六秒后，这四个音又出现了。柴可夫斯基在《第四交响曲》终乐章里也请木管乐器奏出了这支民歌。')
  addAccordion('eyes',['低音区的半音','旋律升高八度','低八度的簧音加入'],
    '开头两个音只差半音。第二遍旋律升高八度，第三遍又叠上低八度的簧音，同一支曲调听起来厚了多少？试着打四拍，听下一句怎样赶在重拍前起头。',
    '格列边卡写下这首俄文情诗是在 1843 年。他用乌克兰语写寓言，也用俄语写诗。数十年后，莫斯科出版的歌集把《黑眼睛》列作吉卜赛浪漫曲，注明采用了赫尔曼的圆舞曲旋律。')
  addAccordion('yablochko',['两短一长','左手开始追赶','短促的和弦','最快的一遍'],
    '开头两个短音接一个长音，每一遍都稍快一点。试着跟左手的低音打拍子，听两拍之间的和弦怎样越收越短。')
  addAccordion('river',['三拍子的弱起','一低两轻的舞步','双音唱回主题'],
    '先等两个弱起的同音过去，再跟左手数三拍。右手把句末的长音拖过小节线，低音和两下轻和弦仍在往前走。')
  addAccordion('red-army',['低音踏步','三个短音带入副歌','主歌转轻','八度齐奏'],
    '先跟着低音数行进的步子。三个短音一起，副歌就到了。再听末段，同一条旋律从高低两个八度同时响起。')
  addAccordion('bella',['三个音弱起','两个相近的句尾','第二遍加快','放慢回到低音'],
    '开头的三个短音反复出现，第三次却转向了另一句。后半段有两个只差半音的句尾，听听手风琴怎样把第二句收得更低。')
  addAccordion('nightingales',['两次呼唤','高处应答','旋律转低'],
    '这段谱例只取歌曲开头。两个短音接一个长音，像在轻声呼唤。第二次呼唤落得更低。再听高处的应答怎样渐渐回落。')
  addAccordion('guard',['弱起','切入第二段','放慢重奏'],
    '第一句从半小节起步。左手等到下一小节才进入。四十秒后，放慢的旋律又给低音让出了同样的空隙。')
  addAccordion('warsaw',['第一段','副歌','主歌重回','末次副歌'],
    '从主歌到副歌，左手仍交替按下低音与和弦，右手下方却添了一排低八度的簧片。末次副歌这排簧片开得更足。')
  addAccordion('shchors',['第一次起句','连续的三个同音','加速重述'],
    '这段主歌谱例只有半分钟。第一句和第三句的起头相同，第二遍拉得更紧，低八度簧片也一起发声。')
  addAccordion('victory',['附点起句','长音下的脚步','三次呼唤'],
    '节选副歌。右手要把长音一直送过去，左手却得收得干净，才会听见另一行脚步。数到末段，三声呼唤逐次升高。')
  addAccordion('tachanka',['快速起步','短音转长音','第二遍提速'],
    '保留主歌谱例的两遍速度。低音和短和弦轮流落下。第二遍右手的低音簧打开，听听短音交界处那一下停顿。')
  addAccordion('boat',['压低声音','上方应答','低音簧回归'],
    '试着只跟每句开头的低音一起呼吸。到中间一段，右手的低音簧几乎全收了起来，最后一遍才又加重。',
    '伏尔加河上的纤夫靠号子把分散的力量用在一起。没有人声的独奏，怎样让人听出领唱和接唱的距离？从三遍旋律里，找找节奏相同而音色改变的地方。')
  addAccordion('comrades',['半音起句','加快脚步','清亮的第三遍','低八度并入'],
    '低音与和弦各占一步。第一遍只听上面的旋律，再从末次重述听低八度怎样和它并行。')
  addAccordion('smiths',['第一遍','低音簧加入','变轻','末段'],
    '每一遍九小节。第二遍音色逐渐加厚，第三遍又突然变薄。留意同一处强拍在这两遍里的分量。')
  addAccordion('tsar',['宽缓的第一遍','低音簧打开'],
    '这首颂歌取自一八九九年的学校歌本。右手托住高声部，中途不换音的地方，左手交替按住低音与和弦。')
  addAccordion('front',['弱起','主歌收束','副歌'],
    '谱例开头留半小节给右手独奏。副歌改用两层簧音，原来的步速却没变。')
  addAccordion('moscow',['主歌','副歌','下行句'],
    '先听短小节怎样接上长小节，再听副歌里低八度的音色。末段旋律往下走，左手的步子还在原地。')
  addAccordion('legend',['两小节引子','主歌','第一遍副歌','第二遍副歌','末次副歌'],
    '引子下方的低音簧到了主歌忽然收住。三次副歌用同一套簧片，越往后低八度的声音越清楚。')
  addAccordion('minka',['第一遍','高处的回答','脚步加快','低音簧并入'],
    '每遍十六小节。第八小节的长音只占一半，留给另一句接话。最后一遍放慢，低音簧与上方的旋律一同走完整个句子。')
  const accordionIds=[...accordion.keys()]
  // Each song remembers its own edition independently of the dedicated queues.
  // A catalogue entry and a playable pressing are distinct. Keep alternate
  // languages visible even when the only available audio is the shared tune.
  const discIndex=[
    ["comrades","同志们勇敢地前进","Смело, товарищи, в ногу!","国家学院合唱团与乐团、苏联广播电视实验合唱团","comrades","学院合唱版收在《An Anthology of Soviet Songs》第 2 轨，广播合唱版收在《难忘的歌声》第 7 轨。两份录音都保留了演唱全长，另有手风琴、钢琴与合奏三种配器。","","同志们勇敢的前进 同志们勇敢前进 同志们勇敢地前进 同志们勇敢向前进 同志们勇敢地迈开步伐 同志们勇敢地迈步 Смело товарищи в ногу Смело товарищи в ногу! Smelo tovarishchi v nogu Brüder zur Sonne zur Freiheit 拉金 Boldly Comarades March Abreast Boldly Comrades March Abreast State Russian Academic Orchestra State Russian Academic Choir 州立合唱团 俄罗斯国家学院合唱团 学院合唱 国家合唱团 苏联广播电视实验合唱团 广播合唱 难忘的歌声 An Anthology of Soviet Songs"],
    ["cossack","哥萨克之歌","Казачья I","彼得·基里切克 · Пётр Киричек","","《Дорогой одной (1936–1957)》第 15 轨，署名彼得·基里切克。男声先唱起一段，接着响起密集的口哨声。听到最后一节，留意口哨和人声比前几节多交替了几次。","https://zvuk.com/release/13102935","哥萨克之歌 哥萨克歌曲 彼得 基里切克 彼得·基里切克 Шли по степи Казачья песня Казачья I Казачья 1 Пётр Киричек Петр Киричек Cossack Song Kirichek The Cossack Song Казачья песня Петр Киричек 哥萨克之歌"],
    ['minka','哥萨克与姑娘','Der Kosak und sein Mädchen','1896 年歌本 · 独立民歌','minka','旧谱第 525 首，德语传本。可选手风琴、钢琴或合奏。基里切克演唱的《哥萨克之歌》另列。','https://commons.wikimedia.org/wiki/File:Sch%C3%B6ne_Minka,_ich_muss_scheiden_(ADK_1896).jpg','Schöne Minka Їхав козак за Дунай'],

    ['ddr','从废墟中崛起','Auferstanden aus Ruinen','Zentrales Orchester der NVA · Live','gdr','东德国家人民军中央乐团的现场演奏只有一遍。对照混声版，听没有歌词的铜管怎样接过合唱的长句。','https://www.hdg.de/lemo/bestand/objekt/dokument-notizen-pieck-nationalhymne.html','德意志民主共和国国歌 Nationalhymne der DDR'],
    ['reizen','肖尔斯之歌','Песня о Щорсе','Марк Рейзен','shchors','赖岑的男低音演唱和站内半分钟器乐谱例时长不同。先听领唱如何讲述骑手的到来，再对照器乐第一段。','https://rusneb.ru/catalog/000199_000009_008226772/','马克·赖岑 雷伊津 Reizen'],
    ['just','我们的力量在于正义','Наша сила в деле правом','皮亚特尼茨基俄罗斯民歌合唱团','','一九五二年的《苏联音乐》评论这支合唱团时提到此曲。专辑《祖国的歌》第二辑也收有同名曲。','https://mus.academy/archive/number/164/page/50','我们在正义事业中 Пятницкого'],
    ['lenin','神圣的列宁旗帜','Святое Ленинское Знамя','亚历山德罗夫红旗歌舞团','','俄总统图书馆著录了亚历山德罗夫作曲、科雷切夫作词的红旗歌舞团录音。目录可以核对作者，尚不能据此辨定另一次演出的年代。','https://www.prlib.ru/item/443354','神圣的列宁旗帜'],
    ['baron','白军与黑男爵','Armée blanche, Baron Noir','Khor Stalikh Bolshevikov','red-army','有些唱片采用俄语开头的法译作曲名，还有些采用副歌的法译。封面语言未必就是演唱语言。','https://fr.wikipedia.org/wiki/L%27Arm%C3%A9e_rouge_est_la_plus_forte','白军队 黑男爵 Белая армия Чёрный барон'],
    ['fire','燃烧吧，营火','Взвейтесь кострами','莫斯科市少年宫歌舞团','','一九二二年扎罗夫和凯丹－杰什金创作的少先队歌曲。站内另有一首《少先大队进行曲》，两曲的作者和曲调都不同。','https://vlpravda.ru/statya/sozdanie-gimna-pionerii-sssr-svidetelstva-avtorov/','蓝色的夜晚 Взвейтесь кострами синие ночи'],
    ['future','最美好的前途','Прекрасное далёко','Группа Малыши','beautiful-future','这条记录对应儿童组合。站内另有一九九八年制作的 MIDI 器乐版本，原曲出自《来自未来的客人》。','','美好的远方'],
    ['kobzon','胜利日','День победы хор','Иосиф Кобзон','victory','一九七五年纪念胜利三十周年的作品。科布宗的演唱与本页保留的副歌谱例分别列出。','','约瑟夫 科布宗'],
    ['young','青年近卫军','Молодая гвардия','全苏广播大合唱团','guard','俄语歌曲从德语工人青年歌曲译来，下方还有以德文起句命名的录音条目。','','Большой хор Всесоюзного радио'],
    ['partisan','俄国游击队之歌',"Russian Partisan’s Song",'The Russian Archives','valleys','随附歌词对应《远东游击队之歌》。可播放 1938 年电影原声节选，英文专辑所列的红旗歌舞团录音未收录。','https://www.youtube.com/watch?v=mS3T8KyY2b0','俄罗斯游击队 Russian Partisan’s Song', '同曲'],
    ['restless','动荡的青春之歌','Песня о тревожной молодости',"Chœurs de l’armée soviétique",'','帕赫穆托娃的作品目录把它列在一九五八年影片《在那一边》的配乐中。后来合唱团的舞台版另有录制。','https://pakhmutova.ru/songs/potus.shtml','不安的青春之歌'],
    ['rouge','红军最强大',"L’armée rouge est la plus forte","Les Chœurs de l’Armée Rouge",'red-army','法语标题直译了歌的副歌。《白军与黑男爵》沿用开头的称呼。两份唱片保留各自的录音位置。','https://fr.wikipedia.org/wiki/L%27Arm%C3%A9e_rouge_est_la_plus_forte','世上只有红军最强大'],
    ['mama','共青团员之歌','До свиданья, мама, не горюй','Иван Шмелёв','','伊万·什梅廖夫的唱片把第一句音译成拉丁字母。也可以用俄文曲名《共青团行军歌》查找。','https://pitzmann.ru/galich2/do-swidania.htm','Комсомольская походная Do svidan’ ja mama ne gorjuj 再见吧妈妈别难过'],
    ['morgen','迎着曙光','Dem Morgenrot entgegen','Chor der Arbeiterfestspiele','guard','一九〇七年艾尔德曼以蒂罗尔歌曲的旋律为工人青年填词。这支歌后来有了俄语《青年近卫军》。','https://www.musicanet.org/robokopp/Lieder/demorgen.html','Die junge Garde','同调'],
    ['warsch','华沙歌','Warschawjanka (Feindliche Stürme)','Chor der Arbeiterfestspiele','warsaw','德文唱片题名附有德语起句。站内保留英语与波兰语合唱及器乐版，西班牙语的《到街垒去》也用了这个曲调。','','华沙曲 Warszawianka','同调'],
    ['wien','维也纳工人之歌','Die Arbeiter von Wien','Commandantes','red-army','维也纳地方史资料把布吕格尔的德文词追溯到一九二六年。旋律沿用一九二〇年的红军进行曲，德语新词写的是奥地利工人的处境。','https://www.dasrotewien.at/seite/die-arbeiter-von-wien','维也纳的工人','同调'],
    ['state','我们的祖国万岁','Да здравствует наша Держава','亚历山德罗夫红旗歌舞团','','专辑《神圣的战争》收录的独立曲目，不能用专辑同名歌代替。','https://music.apple.com/us/song/1113378696','万岁我们的国家 强国万岁'],
    ['good','哎，多么好','Эх, хорошо!','莫斯科市少年宫歌舞团','eh','儿童合唱录音与一九三六年电影《贝多芬协奏曲》片尾节选分开收听。','','哎多么好'],
    ['war','神圣的战争','Swjaschtschennaja Woina','Alexandrow-Ensemble','sacred','这是俄文曲名的德语转写。站内所藏为一九四二年电影版本，唱片所标的演唱场次另需核实。','https://ar.culture.ru/myv/subject/svyashchennaya-voyna','Der Heilige Krieg Swjaschtschennaja Woina Священная война'],
    ['road','踏上征途','В путь','Анатолий Приходько','','索洛维约夫－谢多伊作曲，杜金作词。曲名也常写作《士兵们，出发！》，可在影片《马克西姆·佩列佩利察》的歌曲表中核对。','https://songkino.ru/songs/maksim_p.html','出发 踏上征途进行曲 Солдаты в путь']
  ].map(([key,title,ru,artist,base,detail,url,alias,relation])=>({key,title,ru,artist,base,detail,url,alias,relation}))
  discIndex.push(
    {key:'guard-song',title:'近卫军之歌',ru:'Gardová píseň',artist:'亚历山德罗夫红旗歌舞团',base:'legend',relation:'相关',alias:'Гвардейская песня Пучков Gerasimov Pučkov',detail:'Supraphon 的《1946—1955 年历史录音》列有此曲。这里可听同团的《无敌与传奇》，两首分列。《青年近卫军》也有自己的曲调。',url:'https://www.supraphonline.cz/album/1139-alexandrovci-historicke-nahravky-1946-1955?trackId=16001'},
    {key:'lucky',title:'假如交好运',ru:'А если повезёт',artist:'尤里·博加季科夫',base:'yablochko',relation:'相关',alias:'如果幸运 如果走运 海军 Юрий Богатиков',detail:'这首海军歌曲见《俄罗斯舰队进行曲与歌曲》。另一首水兵题材歌曲《小苹果》可在内战歌单收听。',url:'https://www.qobuz.com/ar-es/album/-/ff20tkctm1e3a'}
  )
  for(const r of additions){
    let d=discIndex.find(d=>d.key===r.id)
    if(!d){d={key:r.id,base:r.base,title:r.title,ru:r.ru};discIndex.push(d)}
    d.artist=r.artist+' · '+r.artistRaw
    d.detail=r.story
    d.alias=[d.alias,r.alias,r.album,r.ru,r.artistRaw].join(' ')
    if(!pressOnly(r))d.bundled=true
    if(sheet[r.id])d.url=sheet[r.id][1]
  }
  // Separate local transfers. Do not claim these as the pictured releases.
  const extraPressings=[
    {key:'baron-alt',from:'baron',title:'白军与黑男爵',ru:'Белая армия, чёрный барон',artist:'老布尔什维克合唱团（据原资料标注）',base:'red-army',
      alias:'Armée blanche Baron Noir Khor Stalikh Bolshevikov 红军最强大 Old Bolshevik Choir',url:'https://archive.org/details/RedArmyIsTheStrongestRareVersion',
      detail:'原录音的说明将演唱团体记作 Old Bolshevik Choir。全曲约一分四十六秒，和法文唱片目录中的两分四十二秒相差近一分钟。没有盘号可以证实它是同一场演出的剪辑。',
      note:'从第一句听到末尾，可对照站内两分三十六秒的男声合唱。原档未注明演唱年代。保留全长与原速，轻度抑制底噪和爆点。',length:106,takeLabel:'旧藏合唱',cues:[[0,'开头'],[38,'中段'],[79,'尾段']]},
    {key:'war-alt',from:'war',title:'神圣的战争',ru:'Священная война',artist:'俄语男声合唱 · 演唱者未详',base:'sacred',
      alias:'神圣的战争 Swjaschtschennaja Woina Der Heilige Krieg',url:'https://commons.wikimedia.org/wiki/File:Svyaschennaya_Voyna_vocal.ogg',
      detail:'当前播放的是读本旧藏的男声合唱，长约两分五十九秒。另有一九四二年《献给前线的音乐会》中的红旗歌舞团演唱，切换到站内版可听。两者都和点唱单所列三分十九秒的唱片时长不同。',
      note:'这次从 Ogg 母文件重新转录，未在旧 MP3 上重复压制。年代与演唱者暂缺，不能当作首演实况。原文件采样率为 16 kHz，仍能听见旧录音的高频局限。',length:179,takeLabel:'旧藏合唱',cues:[[0,'开头重音'],[3,'男声进入'],[22,'副歌'],[151,'尾段']]}
  ]
  const priority=['comrades','cossack','baron','war','ddr','reizen']
  const rank=d=>priority.includes(d.key)?priority.indexOf(d.key):priority.length
  discIndex.sort((a,b)=>rank(a)-rank(b))
  const allEntries=[...discIndex,...extraPressings]
  const recordByKey=key=>allEntries.find(d=>d.key===key)
  const pressId=key=>key==='cossack'?'press-kirichek':'press-'+key
  const baseCount=songs.length
  const baseDisc=d=>songs.find(s=>s.id===d.base)
  for(const d of discIndex){
    const s=baseDisc(d)
    if(s&&(!d.relation||d.key==='partisan'))s.alias=[s.alias,d.title,d.ru,d.alias].join(' ')
  }
  const bundledDiscs=[['ddr',fileOf('ddr.mp3'),56],['reizen',fileOf('reizen.mp3'),227]]
  const installed=new Map()
  function registerDisc(d,file,length,custom=false){
    const ext=custom?/\.(mp3|flac|m4a|wav|ogg|opus|aac|webm)$/i.exec(custom.name)?.[1].toLowerCase()||'audio':'mp3'
    const parent=baseDisc(d)
    const links=d.url?[['查阅曲目资料',d.url]]:parent?.links||[]
    const record={id:pressId(d.key),press:d.key,title:d.title,ru:d.ru,cover:d.ru[0],credit:custom?'本机选录 · '+d.title:d.artist,
      length,ext,era:'点唱',year:custom?'个人曲库':'馆藏录音',file,alias:d.alias,lang:/[а-яё]/i.test(d.ru)?'ru':'und',
      takeLabel:custom?'本机录音':d.key==='ddr'?'军乐现场':'男低音',vocal:!custom&&d.key==='reizen'?'男低音':undefined,story:d.detail,question:'关于这份录音',
      note:custom?'这份音频由本机导入，曲目表上的演出者供辨认版本，播放器未鉴定原唱。':
        d.key==='ddr'?'东德国家人民军中央乐团现场演奏。原文件没有标出演出年份。':'马克·赖岑演唱。保留完整演唱，器乐节选可另选。',
      cues:custom?[[0,'从头听']]:d.key==='ddr'?[[0,'开场'],[26,'后半段'],[48,'尾声']]:[[0,'开场'],[72,'一分十二秒'],[152,'两分三十二秒']],links}
    const i=songs.findIndex(s=>s.id===record.id)
    if(i<0)songs.push(record)
    else songs[i]=record
    installed.set(d.key,record)
  }
  for(const [key,file,length] of bundledDiscs)registerDisc(recordByKey(key),file,length)
  for(const d of extraPressings){
    registerDisc(d,fileOf(d.key+'.mp3'),d.length)
    Object.assign(installed.get(d.key),{vocal:d.vocal||'男声合唱',takeLabel:d.takeLabel,note:d.note,cues:d.cues})
  }

  registerDisc(recordByKey('cossack'),fileOf('kirichek.mp3'),171)
  Object.assign(installed.get('cossack'),{"vocal":"俄语演唱","takeLabel":"基里切克原声","year":"俄语录音","question":"口哨声在什么时候响起来？","note":"曲目原题《Казачья I》，也可按《Казачья песня》检索。保留全长，轻度降噪并校准响度。","cues":[[0,"开场"],[17,"第一段口哨"],[25,"第二节"],[71,"第四节"],[139,"末节"],[156,"尾声"]]})
  registerDisc(recordByKey('comrades'),fileOf('comrades-radio.mp3'),125)
  Object.assign(installed.get('comrades'),{"length":125,"credit":"苏联广播电视实验合唱团 · 《难忘的歌声》","vocal":"广播合唱","takeLabel":"广播合唱","year":"俄语原声","alias":"Boldly Comarades March Abreast Boldly Comrades March Abreast State Russian Academic Orchestra State Russian Academic Choir 州立合唱团 俄罗斯国家学院合唱团 学院合唱 国家合唱团 苏联广播电视实验合唱团 广播合唱 难忘的歌声 An Anthology of Soviet Songs","question":"另一份合唱录音","story":"这一版收在《难忘的歌声——纪念世界反法西斯战争胜利50周年》第 7 轨，演唱者依文件署名。和学院合唱版相比，同一首进行曲在这里多了约十四秒。","note":"两份录音各有自己的速度，切换时会从头播放。下方定位按随附歌词的时间标记设置。","cues":[[0,"从头听"],[33,"第二段"],[62,"第三段"],[90,"末段"]]})
  for(const r of additions)if(pressOnly(r)){
    registerDisc(recordByKey(r.id),r.file,r.length)
    const item=installed.get(r.id),meta=recordingOf(r)
    Object.assign(item,meta,{links:meta.links.length?meta.links:item.links,era:r.era,year:r.id==='road'?'军乐录音':'俄语原声'})
  }
  const settingsKey='reader.music.editions.1'
  let preferences={},edition='vocal'
  try{
    const stored=JSON.parse(localStorage.getItem(settingsKey))
    if(stored&&typeof stored==='object'&&!Array.isArray(stored))preferences=stored
  }catch{}
  const manualOnly=new Set(window.MANUAL_RECORDINGS)
  const instrumentalFirst=new Set(window.INSTRUMENTAL_FIRST)
  // These two film/record transfers have no instrumental counterpart. Leave them in the catalogue for direct selection.
  const skipInBackground=new Set(['horses','barricadas'])
  function supported(s,v){
    if(s.press)return v==='local'
    if(v==='vocal')return !!s.vocal
    if(v==='mix')return !s.vocal||studio.has(s.id)
    if(v==='piano')return hasPiano(s)
    return v==='accordion'&&accordion.has(s.id)
  }
  function preferred(s,group){
    if(s.press)return 'local'
    if(group==='手风琴'&&accordion.has(s.id))return 'accordion'
    if(group==='点唱'&&s.id==='comrades'&&s.vocal)return 'vocal'
    if(group==='演唱'&&s.vocal&&themesById.get(group).ids.includes(s.id))return 'vocal'
    const choice=preferences[s.id]
    if(group==='MIDI'&&hasPiano(s))return choice==='piano'?'piano':'mix'
    if(supported(s,choice)&&!(choice==='vocal'&&manualOnly.has(s.id)))return choice
    return s.vocal&&!instrumentalFirst.has(s.id)?'vocal':'mix'
  }
  const editionInfo=(s,v)=>v==='vocal'?s:v==='accordion'?accordion.get(s.id):studio.get(s.id)||s
  const vocalList='victory legend youth stalin-march pioneer-squads press-roads press-mama press-good press-fire press-road press-kirichek press-reizen press-ddr press-baron-alt press-war-alt comrades press-comrades enthusiasts tankers red-army blue-scarf tachanka bella moscow boat great-wall sacred eh homeland front warsaw gdr valleys tomorrow razin anthem internationale'
  const midiList=songs.filter(hasPiano).map(s=>s.id).join(' ')
  const themes=[
    ['点唱','点唱单',Array.from(installed.values(),s=>s.id).join(' ')],
    ['演唱','原声精选',vocalList.split(' ').filter(id=>songs.some(s=>s.id===id&&(s.vocal||s.press))).join(' ')],
    ['MIDI','MIDI 器乐',midiList],
    ['手风琴','手风琴独奏',accordionIds.join(' ')],
    ['革命','革命前夜','internationale warsaw dubinushka comrades internationale-strings'],
    ['内战','苏俄内战','yablochko river red-army shchors horses valleys tachanka comrades'],
    ['建设','社会主义建设','enthusiasts tankers homeland smiths tomorrow stalin-march dubinushka boat internationale-strings khatynka oak'],
    ['卫国战争','卫国战争','sacred moscow blue-scarf tankers tomorrow legend guard nightingales artillery victory people-army'],
    ['国际','国际主义','bella front youth barricadas great-wall gdr'],
    ['战后','战后传唱','eh pioneer-squads beautiful-future lookout fight-goes-on anthem'],
    ['民歌','民歌与旧俄','birch kalinka razin boat pedlars eyes tsar oak khatynka borodino minka']
  ]
  // The eight shelves give every work exactly one home. Album takes stay with that work.
  const shelfThemes=[
    ['革命','革命歌声','internationale warsaw dubinushka comrades tsar'],
    ['内战','苏俄内战','red-army shchors press-kirichek valleys tachanka horses river yablochko'],
    ['建设','建设岁月','smiths enthusiasts homeland tomorrow tankers stalin-march anthem'],
    ['卫国战争','卫国战争','sacred moscow blue-scarf legend artillery nightingales press-roads victory'],
    ['青春','青春校园','press-fire pioneer-squads eh guard press-mama beautiful-future lookout'],
    ['战后','战后回响','press-road people-army fight-goes-on'],
    ['国际','国际歌声','youth gdr bella front barricadas great-wall'],
    ['民歌','民歌与旧俄','birch kalinka boat pedlars razin eyes khatynka minka oak borodino']
  ]
  const newTitles=additions.map(r=>r.base||pressId(r.id))
  for(const t of shelfThemes){
    t[2]=t[2].split(' ').filter(id=>songs.some(s=>s.id===id)).join(' ')
    const prev=themes.find(row=>row[0]===t[0])
    if(prev)prev.splice(1,2,t[1],t[2])
    else themes.push(t)
  }
  themes.push(['新入藏','新入藏',newTitles.join(' ')])
  const themesById=new Map(themes.map(([key,label,ids])=>[key,{label,ids:ids.split(' ').filter(Boolean)}]))
  const playlists={vocals:'演唱',midi:'MIDI',accordion:'手风琴'}
  const dedicated=group=>group==='点唱'||Object.values(playlists).includes(group)
  const groupSongs=group=>themesById.get(group)?.ids.map(id=>songs[localIndex(id)]).filter(Boolean)||songs
  const localIndex=id=>songs.findIndex(s=>s.id===id)
  // The conclusion retains its original public URL (#chapter/58). Volume VIII runs 59–66.
  // A later recording may offer a retrospective reading, not contemporary testimony.
  const scoreBook={
    1:['warsaw:piano tsar:mix dubinushka:mix','帝国的军令与工厂里的罢工'],
    2:['comrades warsaw dubinushka','从车间走上街头'],
    3:['internationale comrades warsaw','革命政党与土地问题'],
    4:['internationale-strings:piano river:piano birch:piano','战争、停战与归乡'],
    5:['red-army press-reizen tachanka','内战中的行军与骑兵'],
    6:['river:piano oak:piano birch:piano','征粮与饥荒中的乡村'],
    7:['dubinushka smiths boat','工人离厂以后，谁来组织劳动'],
    8:['valleys yablochko red-army','远东战场与撤军'],
    9:['khatynka:piano birch:piano internationale-strings:piano','村庄、语言与联盟的边界'],
    10:['press-fire comrades:accordion smiths','扫盲、合作社与新一代'],
    11:['pedlars:accordion boat:mix dubinushka:mix','市场重新进入工农生活'],
    12:['internationale front:mix comrades','世界革命与一国建设之争'],
    13:['smiths boat:accordion dubinushka:mix','工业积累从哪里来'],
    14:['internationale-strings front:mix great-wall','中国革命与后来的国际声援'],
    15:['oak:piano khatynka:piano river:piano','收购队进入乡村'],
    16:['smiths dubinushka:mix boat:mix','新经济政策的终局'],
    17:['enthusiasts smiths tankers','从后来的银幕回看工业动员'],
    18:['oak:piano birch:piano river:piano','集体化与农户的去留'],
    19:['dubinushka smiths:accordion comrades:mix','纺织工人、工资与定额'],
    20:['khatynka:piano oak:piano birch:piano','草原与乡村，饥荒中的家'],
    21:['oak:piano khatynka:piano river:piano','征粮封锁与救济'],
    22:['enthusiasts smiths homeland','劳动竞赛走进银幕'],
    23:['eyes:piano internationale-strings:piano oak:piano','在审判与恐惧中生活'],
    24:['birch:piano oak:piano river:piano','逮捕令之后的家庭'],
    25:['internationale-strings:piano comrades:piano dubinushka:piano','曾经共同走过革命的人'],
    26:['tankers tomorrow homeland','银幕上的战争准备'],
    27:['tomorrow tankers front','战前外交与备战想象'],
    28:['birch:piano river:piano oak:piano','冬季战场上的普通士兵'],
    29:['sacred blue-scarf moscow','入侵、撤退与动员'],
    30:['moscow sacred tankers','莫斯科城下'],
    31:['smiths:mix enthusiasts:mix blue-scarf','工业东迁与后方的劳动'],
    32:['nightingales:piano birch:piano blue-scarf','围城中的牵挂与等待'],
    33:['khatynka:piano birch:piano bella:mix','遭受占领的家庭与抵抗'],
    34:['legend artillery nightingales','战场转折与前线的夜晚'],
    35:['anthem homeland borodino','苏联国歌与俄国爱国传统'],
    36:['victory press-roads blue-scarf','从战后纪念回望柏林'],
    37:['press-roads blue-scarf nightingales','复员、归途与故乡'],
    38:['oak:piano birch:piano boat:piano','重建与战后的饥饿'],
    39:['press-ddr youth internationale-strings','德国分裂与东欧重组'],
    40:['great-wall youth front','同盟与东亚战场'],
    41:['stalin-march anthem homeland','战后颂歌与晚年干部政治'],
    42:['gdr dubinushka:mix comrades:piano','东柏林工地与工人的申诉'],
    43:['enthusiasts:mix smiths:mix lookout','技术、机器与夜班'],
    44:['internationale-strings:piano comrades:piano anthem','重读党的革命传统'],
    45:['warsaw:piano front:mix internationale-strings:piano','东欧的抗议与干预'],
    46:['birch:accordion oak:mix pedlars','垦荒与城乡供给'],
    47:['dubinushka:piano smiths:piano comrades:piano','工厂里的定额与罢工'],
    48:['youth great-wall internationale-strings','国际主义的语言与中苏论战'],
    49:['front:mix youth:mix internationale-strings:piano','冷战危机中的国际主义'],
    50:['anthem comrades:mix internationale-strings','两次中央全会与权力交接'],
    51:['smiths:accordion enthusiasts:mix dubinushka:mix','企业改革与车间的决定权'],
    52:['boat:mix birch:accordion pedlars:mix','西伯利亚的劳动与家庭供给'],
    53:['internationale-strings:piano front:piano comrades:piano','布拉格工厂里的表决'],
    54:['river:piano great-wall birch:piano','边界冲突与谈判'],
    55:['people-army youth:mix press-road','缓和年代与军备竞赛'],
    56:['press-roads nightingales:piano river:piano','借早年的军歌回望出征与归途'],
    57:['fight-goes-on comrades:piano smiths:mix','革命记忆与干部任期'],
    58:['internationale-strings:piano dubinushka:piano comrades','全书终章，谁能代表劳动者'],
    59:['smiths:mix dubinushka:mix fight-goes-on','安德罗波夫时期的工厂纪律'],
    60:['beautiful-future pedlars:mix lookout','改革的期待与柜台上的价签'],
    61:['birch:piano khatynka:piano oak:piano','切尔诺贝利之后的家园'],
    62:['dubinushka comrades smiths:accordion','矿工、厂长与劳动集体'],
    63:['fight-goes-on internationale-strings:piano comrades:mix','党内不同多数的出现'],
    64:['anthem internationale-strings:piano birch:piano','共和国、联盟与公决'],
    65:['comrades:piano warsaw:piano internationale-strings:piano','八月政变中的指令与选择'],
    66:['beautiful-future:piano birch:piano internationale-strings:piano','工龄、记忆与联盟的终结']
  }
  let chapterNow=null
  function chapterProgram(n){
    const line=scoreBook[n]
    if(!line)return null
    const cuts=line[0].split(' ').map(code=>{
      const [key,mix]=code.split(':')
      const id=key
      const song=songs[localIndex(id)]
      if(!song)return null
      return {root:parentOf(id),id,v:mix&&supported(song,mix)?mix:preferred(song,'')}
    }).filter(Boolean)
    return {n,label:line[1],cuts}
  }
  themesById.set('本章',{label:'本章配乐',ids:[]})
  const context=()=>{
    const path=location.pathname,hash=location.hash.slice(1).split(/[/?]/)
    if(bookRoot){
      // 段落、注释和导读线索只改变锚点，不打断同一篇的播放进度。
      const program=chapterProgram(Number(document.body.dataset.chapter))
      return program?.cuts.length?['archive/'+path,'本章',program.cuts[0].id,program]:['archive','','internationale']
    }
    if(path.endsWith('world.html')){
      const chapter=window.ATLAS?.find(c=>c.id===hash[0])
      const which=chapter?.id||({'country-china':'china-japan','country-germany':'rapallo','country-usa':'united-states','country-turkey':'iran-middle-east'})[hash[0]]||'book'
      const pick=which==='china-japan'?'great-wall':['rapallo','fascism-spain','collective-security'].includes(which)?'front':
        ['united-states','central-asia','iran-middle-east'].includes(which)?'youth':'bella'
      return ['world/'+which,'国际',pick]
    }
    if(path.endsWith('people.html')){
      const tune={lenin:'internationale',trotsky:'red-army',krupskaya:'comrades',kollontai:'warsaw',bukharin:'internationale-strings',stalin:'smiths',zhukov:'moscow'}[hash[0]]
      return tune?['person/'+hash[0],{zhukov:'卫国战争',stalin:'建设',trotsky:'内战'}[hash[0]]||'革命',tune]:['people','','internationale']
    }
    if(hash[0]!=='chapter')return !hash[0]||hash[0]==='home'?['home','','internationale']:null
    const program=chapterProgram(Number(hash[1]))
    return program?.cuts.length?['chapter/'+program.n,'本章',program.cuts[0].id,program]:null
  }
  let follow=true,scope='',station='',lastPage=''
  function routeMusic(init=false){
    const route=context()
    if(!route){
      chapterNow=null
      if(scope==='本章')scope=''
      return
    }
    chapterNow=route[3]||null
    themesById.get('本章').ids=chapterNow?chapterNow.cuts.map(c=>c.id):[]
    const same=route[0]===lastPage
    lastPage=route[0]
    if(!follow){
      if(station==='本章'&&(!same||!chapterNow))station=scope=shelfOf(now().id)
      return
    }
    if(same&&!init)return
    queueCuts=chapterNow?chapterNow.cuts.map(c=>({...c})):null
    scope=station=route[1]
    choose.value=''
    if(same&&init&&(station!=='本章'||queueCuts.some(c=>c.id===now().id)))return
    const choice=localIndex(route[2])
    if(choice<0)return
    const mix=chapterNow?.cuts[0].v||preferred(songs[choice],station)
    if(choice===index&&edition===mix)return
    if(init){index=choice;edition=mix;position=0;return}
    const before=intent
    select(choice,isOn(),true,mix)
    if(before==='blocked'||before==='closed'){intent=before;paint()}
  }
  function queue(){
    return groupSongs(station).map(s=>localIndex(s.id))
  }
  function skip(dir,automatic=false){
    if(playAdjacent(dir,automatic))return
    const order=queue()
    if(!order.length){pause();return}
    let at=order.indexOf(index)
    // Explicit next/previous still visits every track in the displayed list.
    for(let n=0;n<order.length;n++){
      at=at<0?0:(at+dir+order.length)%order.length
      if(!automatic||!skipInBackground.has(songs[order[at]].id))break
    }
    const dest=order[at]
    if(dest===index){position=0;if(loaded)audio.currentTime=0;if(isOn())start()}
    else select(dest,isOn())
  }
  const icons = {
    play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',
    pause:'<path d="M7 5v14m10-14v14" stroke-width="4"/>',
    prev:'<path fill="currentColor" d="M19 5 8 12l11 7z"/><path d="M5 5v14" stroke-width="2.5"/>',
    next:'<path fill="currentColor" d="m5 5 11 7-11 7z"/><path d="M19 5v14" stroke-width="2.5"/>',
    speaker:'<path d="M2.5 9h4l5-4v14l-5-4h-4zM16 9q3 3 0 6m3-9q5 6 0 12"/>',
    mute:'<path d="M2.5 9h4l5-4v14l-5-4h-4zM16 10l5 5m0-5-5 5"/>',
    hide:'<path d="m5 9 7 7 7-7"/>',
    arrow:'<path d="M6 18 18 6M8 6h10v10"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    loop:'<path d="M4 10a4 4 0 0 1 4-4h12l-3-3M20 14a4 4 0 0 1-4 4H4l3 3M17 9l3-3M7 15l-3 3"/>'
  }
  const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
  const key=(name,label,size)=>`<button type="button" data-tune="${name}" aria-label="${label}" title="${label}">${icon(name,size)}</button>`
  const modes=['播完停止','单曲循环','列表循环']
  const opening=songs.findIndex(s=>s.id==='internationale')
  const keyName='reader.music.2'
  const audio=new Audio()
  audio.preload='none'
  let index=opening,mode=2,level=.15,position=0
  let intent='playing',loaded=false,leaving=false,request=0,checkpoint=-1
  const now=()=>editionInfo(songs[index],edition)
  const isOn=()=>intent==='playing'
  const elapsed=()=>loaded&&audio.readyState?audio.currentTime:position
  function save(){
    if(leaving)return
    try{
      sessionStorage.setItem(keyName,JSON.stringify({id:now().id,position:elapsed(),mode,intent,level,muted:audio.muted,follow,station,lastPage,edition,recordings:4}))
    }catch{} // Local file readers may disallow storage.
  }
  function restore(){
    let state
    try{state=JSON.parse(sessionStorage.getItem(keyName))}catch{}
    if(!state)return
    const i=songs.findIndex(s=>s.id===state.id)
    if(i<0)return
    index=i
    edition=state.recordings===4&&supported(songs[i],state.edition)?state.edition:preferred(songs[i],state.station)
    if(state.recordings===4&&Number.isFinite(state.position)&&state.position>=0&&state.position<now().length)position=state.position
    if(Number.isInteger(state.mode)&&modes[state.mode])mode=state.mode
    if(Number.isFinite(state.level)&&state.level>0&&state.level<=1)level=state.level
    if(['playing','paused','blocked','closed'].includes(state.intent))intent=state.intent
    audio.muted=state.muted===true
    follow=state.follow!==false
    station=scope=themesById.has(state.station)?state.station:''
    lastPage=state.lastPage||''
    return true
  }
  const box=document.createElement('dialog')
  box.className='gram'
  box.setAttribute('aria-labelledby','gramTitle')
  box.innerHTML=`<div class="gramInside">
    <div class="gramHead"><h2 id="gramTitle">唱片机 <span>· ${songs.length} 首</span></h2>
      <div class="gramStation"><span></span><button data-tune="follow" type="button" aria-pressed="true">跟随章节</button></div>
      <button data-tune="hide">收起 ${icon('hide',18)}</button></div>
    <div class="gramColumns">
     <div class="gramPanel">
      <section class="gramNow" aria-label="当前曲目">
        <div class="gramDisc" aria-hidden="true"><i></i></div>
        <div aria-live="polite" aria-atomic="true"><h3></h3><p lang="ru"></p><p class="gramCredit"></p></div>
      </section>
      <div class="gramSeek"><span>0:00</span><input type="range" aria-label="播放进度" min="0" step="1" value="0"><span></span></div>
      <div class="gramTransport">
        <button data-tune="mode">${icon('loop',18)}<span></span></button>
        ${key('prev','上一首',22)}${key('play','播放',22)}${key('next','下一首',22)}
        <a class="gramDownload" download><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>MP3</a>
      </div>
      <div class="gramSettings">
        <div class="gramEditions" role="group" aria-label="选择录音或演奏版本"></div>
        <div class="gramVolume">${key('speaker','静音',18)}<input type="range" min="0" max="100" value="15" aria-label="音乐音量"></div>
      </div>
      <p class="gramEditionTip" hidden></p>
      <div class="gramCompanion" hidden></div>
      <p class="gramError" role="status"></p>
      <details class="gramStory"><summary></summary><div class="gramSource"></div><p></p><div class="gramCues"></div><p></p><div class="gramLinks"></div></details>
     </div>
     <div class="gramShelf">
       <div class="gramFilter">
        <label class="gramFind"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
         <input type="search" autocomplete="off" enterkeyhint="search" aria-label="搜索曲名、别名或演唱者" placeholder="歌名、俄文、演唱者">
        </label>
        <select aria-label="筛选版本"><option value="">全部版本</option><option value="vocal">原声录音</option><option value="accordion">手风琴</option><option value="piano">钢琴</option><option value="mix">器乐合奏</option></select>
       </div>
       <nav class="gramTopics" aria-label="音乐主题"></nav>
       <button type="button" class="gramChapter" data-topic="本章" hidden></button>
       <div class="gramTotals"><div class="gramCount" role="status"></div>
         <button type="button" data-play-all>▶ 顺序播放</button>
         <input type="file" hidden data-disc-file accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg">
         ${location.protocol==='file:' ? '' : `<details class="gramOffline">
           <summary>缓存与离线</summary>
           <div>
             <p>已读页面、图片、字体与完整加载的曲目会自动缓存在本机，重访时优先使用。</p>
             <button type="button" data-offline="browse" hidden>清除浏览缓存</button>
             <p>完整离线版约 433 MB，包含全书图片和 137 个音乐版本。建议连接 Wi-Fi 后保存，期间保持本页打开。</p>
             <p role="status"></p>
             <button type="button" data-offline="save">保存完整离线版</button>
             <button type="button" data-offline="pause" hidden>暂停保存</button>
             <button type="button" data-offline="clear" hidden>删除离线版</button>
             <a href="https://github.com/Cheater6277/bolsheviks-history/archive/refs/heads/gh-pages.zip" target="_blank" rel="noopener noreferrer">下载整站 ZIP ↗</a>
             <p>也可将 ZIP 解压到电脑，打开 index.html。参考文献和其他版本的外部链接需要联网。</p>
           </div>
         </details>`}
       </div>
       <div class="gramImportStatus" role="status"></div>
       <div class="gramList" role="group" aria-label="选曲"></div>
     </div>
    </div>
    <div class="gramFooter">
      <button type="button" data-room aria-pressed="false">展开曲库</button>
      <button type="button" data-discs aria-pressed="false">唱片对照</button>
      <button type="button" data-tune="voices">人物原声</button>
      <button data-tune="close">${icon('close',15)} 关闭音乐</button>
    </div>
  </div>`
  const mini=document.createElement('aside')
  mini.className='gramMini'
  mini.setAttribute('aria-label','背景音乐')
  mini.innerHTML=`<div>
    <button type="button" data-tune="resume"><i></i><span></span></button>
    <button type="button" data-tune="expand">${icon('speaker',16)} 唱片机</button>
    ${key('close','关闭背景音乐',16)}
  </div>`
  // The bar occupies a line of its own. Scrolling never pins it over a paragraph.
  const header=document.getElementById('header')
  if(header)header.after(mini)
  else document.body.prepend(mini)
  const el=s=>box.querySelector(s)
  const range=el('.gramSeek input')
  const levelBar=el('.gramVolume input')
  const play=el('[data-tune="play"]')
  const speaker=el('[data-tune="speaker"]')
  const error=el('.gramError')
  const list=el('.gramList')
  const transport=mini.querySelector('[data-tune="resume"]')
  const choose=el('.gramFilter select'),search=el('.gramFilter input')
  const offline=el('.gramOffline')
  if(offline)setupOffline()
  function setupOffline(){
    const saveLocal=el('[data-offline=save]'),clear=el('[data-offline=clear]')
    const label=el('.gramOffline summary'),msg=el('.gramOffline [role=status]')
    const base=new URL(bookRoot||'./',location.href).href
    const bucket='reader:'+base, browse='reader-browse:'+base
    const clearBrowse=el('[data-offline=browse]'),pause=el('[data-offline=pause]')
    const metadata=base+'data/edition.json'
    if(!window.isSecureContext||!('serviceWorker' in navigator)||!('caches' in window)){
      saveLocal.hidden=true
      el('.gramOffline p').textContent='当前浏览器不支持网页离线保存。可以下载整站压缩包。'
      return
    }
    // 注册由页面开头发起。第一次安装的空档中，SW 没有收到 HTML 与首批样式请求。
    const worker=()=>navigator.serviceWorker.register(base+'sw.js',{scope:base})
    function seed(reg){
      if(!reg)throw Error('worker')
      navigator.serviceWorker.addEventListener('message',e=>{
        if(e.data?.type==='reader-ready')document.documentElement.dataset.readerCache='ready'
      })
      const send=()=>{
        const urls=performance.getEntriesByType('resource').filter(r=>!r.workerStart&&r.name.startsWith(base)).map(r=>r.name)
        reg.active.postMessage({type:'reader-seed',urls:[location.href.split('#')[0],...urls]})
      }
      if(document.readyState==='complete')send()
      else window.addEventListener('load',send,{once:true})
    }
    const registration=window.readerRegistration||worker()
    registration.then(reg=>(reg||navigator.serviceWorker.controller)&&navigator.serviceWorker.ready).then(seed).catch(()=>{
      el('.gramOffline p').textContent='本次未能开启浏览缓存，请在联网后重试。'
    })
    function status(saved,partial=false){
      offline.dataset.ready=saved?'yes':'no'
      label.textContent=saved?'已离线保存':'缓存与离线'
      saveLocal.textContent=saved?'更新离线版':partial?'继续保存':'保存完整离线版'
      msg.textContent=saved?'已保存。清理浏览器数据或设备空间不足时，离线文件可能被移除。':partial?'上次未保存完，可接着下载。':''
      clear.hidden=!(partial||saved)
    }
    offline.addEventListener('toggle',async()=>{
      if(!offline.open||saveLocal.disabled)return
      try{
        const count=await caches.has(browse)?(await (await caches.open(browse)).keys()).filter(k=>k.url!==metadata).length:0
        clearBrowse.hidden=!count
        clearBrowse.textContent='清除浏览缓存（'+count+' 个文件）'
        const part=await caches.has(bucket)
        const done=part&&await caches.match(base+'offline.json',{cacheName:bucket})
        const old=done&&done.headers.get('X-Reader-Mix')!=='7'
        const missingVolume=done&&(done.headers.get('X-Reader-Finale')!=='8'||!(await caches.match(base+'volume-8.html',{cacheName:bucket})))
        if(!saveLocal.disabled){
          status(!!done,part)
          if(old){
            label.textContent='更新离线版'
            msg.textContent='此设备仍保存着旧版录音。请联网更新主题曲库和章节配乐。'
          }else if(missingVolume){
            label.textContent='更新离线版'
            msg.textContent='全书终章《谁能以劳动者的名义作决定》现接在第八卷末尾。请联网更新离线版。'
          }
        }
      }catch{msg.textContent='无法读取浏览器存储，可下载 ZIP。'}
    })
    saveLocal.onclick=async()=>{
      const update=offline.dataset.ready==='yes'
      clearBrowse.disabled=clear.disabled=saveLocal.disabled=true
      offline.dataset.ready='no'
      msg.textContent='正在准备离线文件…'
      const controller=new AbortController()
      pause.hidden=false
      pause.onclick=()=>controller.abort()
      try{
        await worker()
        await navigator.serviceWorker.ready
        const res=await fetch(metadata,{cache:'no-cache'})
        if(!res.ok)throw Error('manifest')
        const edition=await res.json()
        const paths=Object.keys(edition).filter(p=>p!=='offline.json')
        if(!edition['index.html']||!edition['music.js'])throw Error('manifest')
        const cached=await caches.match(metadata,{cacheName:browse})
        const local=cached?await cached.json():{}
        const cache=await caches.open(bucket)
        const pending=paths.slice()
        let n=0
        async function download(){
          while(pending.length&&!controller.signal.aborted){
            const path=pending.shift()
            const url=new URL(path,base).href
            if(!url.startsWith(base))throw Error('path')
            const saved=await cache.match(url,{ignoreVary:true})
            const revision=edition[path]
            if(saved?.headers.get('X-Reader-Rev')!==revision){
              for(let attempt=0;;attempt++){
                try{
                  const hit=local[path]===revision&&await caches.match(url,{cacheName:browse,ignoreVary:true})
                  const file=hit||await fetch(url,{cache:'no-cache',headers:{'X-Reader-Save':'1'},signal:controller.signal})
                  if(file.status!==200||file.redirected)throw Error(path)
                  const headers=new Headers(file.headers)
                  headers.set('X-Reader-Rev',revision)
                  headers.delete('Content-Encoding')
                  headers.delete('Content-Length')
                  await cache.put(url,new Response(file.body,{headers}))
                  break
                }catch(e){
                  if(controller.signal.aborted||e.name==='QuotaExceededError'||attempt>=2)throw e
                  await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)))
                }
              }
            }
            if(controller.signal.aborted)return
            label.textContent='保存中 '+Math.floor(100*++n/paths.length)+'%'
            msg.textContent=`已保存 ${n} / ${paths.length} 个文件`
          }
        }
        const slow=window.readerNetwork?.limited||navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType)
        await Promise.all(Array.from({length:slow?2:5},download))
        if(controller.signal.aborted)throw Error('paused')
        await cache.put(base+'offline.json',new Response(JSON.stringify(paths),{headers:{'X-Reader-Mix':'7','X-Reader-Finale':'8'}}))
        const retired=(await cache.keys()).filter(r=>!edition[r.url.slice(base.length)])
        await Promise.all(retired.map(r=>cache.delete(r)))
        navigator.serviceWorker.controller?.postMessage({type:'reader-saved',edition})
        status(true)
      }catch(e){
        const paused=controller.signal.aborted
        controller.abort()
        status(update,true)
        msg.textContent=paused?'已暂停。下次保存会跳过已下载的文件。':e.name==='QuotaExceededError'?'设备空间不足。清理空间后可继续保存。':'未能保存全部文件。请检查网络后重试，或下载 ZIP。'
      }finally{
        pause.hidden=true
        clearBrowse.disabled=clear.disabled=saveLocal.disabled=false
      }
    }
    clearBrowse.onclick=async()=>{
      if(!confirm('清除自动缓存的页面、图片、字体和曲目？已单独保存的离线版、书签和进度会保留。'))return
      try{
        await caches.delete(browse)
        clearBrowse.hidden=true
        msg.textContent='浏览缓存已清除，继续阅读时会重新缓存。'
      }catch{msg.textContent='清除失败，请检查浏览器存储设置。'}
    }
    clear.onclick=async()=>{
      if(!confirm('清除本书保存在浏览器中的离线文件？书签和阅读进度会保留。'))return
      try{
        await caches.delete(bucket)
        // 读者仍可使用自动缓存。
        status(false)
      }catch{msg.textContent='清除失败，请检查浏览器存储设置。'}
    }
  }
  const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’()‑–\-]/g,'').replaceAll('œ','oe').replaceAll('ё','е').replace(/[\s·，,、—！!？?《》]/g,'').replaceAll('的前进','地前进').replaceAll('人们的军队','人民的军队')
  const songFile=s=>s.file?mediaPath(s.file):bookRoot+'assets/'+(s.vocal&&studio.has(s.id)?'vocals':instruments[edition]?edition:'music')+'/'+s.id+'.mp3'
  const links=s=>s.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noreferrer noopener">${label} ${icon('arrow',15)}</a>`).join('')
  function updateMode(){
    el('.gramStation span').textContent=queueCuts&&!follow?(themesById.get(station)?.label||'曲库')+' · '+queueCuts.length+' 首':themesById.get(station)?.label||'全曲库'
    el('[data-tune=follow]').setAttribute('aria-pressed',String(follow))
    el('[data-tune=follow]').title=follow?'关闭跟随，换章时保留曲目':'恢复跟随当前章节'
    for(const b of box.querySelectorAll('[data-disc]'))
      b.setAttribute('aria-pressed',String(b.dataset.disc===now().id&&(!b.dataset.mix||b.dataset.mix===edition)))
    for(const b of list.querySelectorAll('[data-song]'))
      b.setAttribute('aria-pressed',String(b.dataset.root===parentOf(now().id)))
  }
  const isPress=()=>scope==='点唱'
  const discMessage=el('.gramImportStatus')
  const picker=el('[data-disc-file]')
  const trayButton=el('[data-discs]')
  const discKey='reader.pressings.1'
  const pressVersion=(id,label,version='')=>`<button type="button" data-disc="${id}" data-mix="${version}">${label}</button>`
  function companions(s){
    const partner=el('.gramCompanion')
    const entry=recordByKey(s.press)
    const buttons=[]
    if(entry?.key==='comrades'&&baseDisc(entry)?.vocal)buttons.push(pressVersion('comrades','学院合唱 1:51 ↗','vocal'))
    else if(entry?.base)buttons.push(pressVersion(entry.base,entry.relation?entry.relation+' · '+baseDisc(entry).title:'另听站内版 ↗'))
    for(const d of allEntries)if(d.base===s.id&&installed.has(d.key))
      buttons.push(pressVersion(pressId(d.key),d.relation?d.title:installed.get(d.key).takeLabel+' ↗'))
    partner.innerHTML=buttons.join('')
    partner.hidden=!buttons.length
  }
  function renderDiscs(rows){
    const n=rows.filter(d=>installed.has(d.key)||d.bundled).length+rows.filter(d=>d.key==='comrades'&&baseDisc(d)?.vocal).length+extraPressings.filter(a=>rows.some(d=>d.key===a.from)).length
    el('.gramCount').textContent=rows.length+' 条 · 原声 '+n
    list.innerHTML='<div class="gramPress">'+rows.map(d=>{
      const source=installed.get(d.key),base=baseDisc(d)
      const picks=[]
      if(d.key==='comrades'&&base.vocal)picks.push(pressVersion('comrades','▶ 学院合唱 '+clock(base.length),'vocal'))
      if(source)picks.push(pressVersion(source.id,'▶ '+source.takeLabel+' '+clock(source.length)))
      const alt=extraPressings.find(a=>a.from===d.key)
      if(alt)picks.push(pressVersion(pressId(alt.key),'▶ '+'旧藏另版'+' '+clock(alt.length),'local'))
      if(base){
        const hint=d.relation||'站内'
        if(base.vocal&&d.key!=='comrades')picks.push(pressVersion(d.base,d.bundled?'▶ '+base.vocal+' '+clock(base.length):d.key==='partisan'?'电影原声节选':hint+'原声','vocal'))
        if(accordion.has(d.base))picks.push(pressVersion(d.base,'手风琴','accordion'))
        if(hasPiano(base))picks.push(pressVersion(d.base,'钢琴','piano'),pressVersion(d.base,'合奏','mix'))
      }
      const url=d.url||base?.links?.[0]?.[1]
      const info=url?`<a href="${url}" rel="noopener noreferrer" target="_blank">资料 ↗</a>`:''
      const local=source?.file.startsWith('blob:')
      const manage=d.bundled?'':source?(local?`<button data-remove="${d.key}" type="button">移除</button>`:''):
        `<button data-import="${d.key}" type="button" aria-label="导入${d.title}">＋ 导入</button>`
      return `<article data-entry="${d.key}">
        <header><h4>${d.title}</h4>${manage}</header>
        <div lang="und">${d.ru}</div>
        <details><summary>${d.artist}</summary><p>${d.detail} ${info}</p></details>
        ${alt?'<p>另版 · '+alt.artist+'，与点唱版本分列</p>':''}
        ${d.relation?`<p>${d.relation} · ${base.title}</p>`:''}
        ${picks.length?`<div class="gramPicks">${picks.join('')}</div>`:'<p>待导入录音</p>'}
      </article>`
    }).join('')+'</div>'
    if(!rows.length)list.innerHTML='<div class="gramEmpty">点唱单里没有这个曲名。返回曲库可搜索所有歌曲。</div>'
    list.scrollTop=0
    updateMode()
  }
  function refreshDiscs(){
    el('#gramTitle span').textContent='· '+workIndex().size+' 首'
    themesById.get('点唱').ids=discIndex.flatMap(d=>[
      ...(d.bundled?[d.base]:d.key==='comrades'?['comrades']:[]),
      ...(installed.has(d.key)?[pressId(d.key)]:[]),
      ...extraPressings.filter(a=>a.from===d.key).map(a=>pressId(a.key))
    ])
    if(station==='点唱'&&!installed.size)station=''
    companions(now())
    if(box.open&&scope!=='voices'){
      const top=list.scrollTop
      browse()
      list.scrollTop=top
    }
  }
  // Keep the Blob on this origin. No file names, file contents or paths
  // are forwarded to the server, analytics, the service worker or the DOM.
  function localDB(action){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(discKey,1)
      request.onupgradeneeded=()=>request.result.createObjectStore('records',{keyPath:'key'})
      request.onerror=()=>reject(request.error)
      request.onsuccess=()=>{
        const db=request.result,tx=db.transaction('records','readwrite')
        const op=action(tx.objectStore('records'))
        tx.oncomplete=()=>{db.close();resolve(op.result)}
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    })
  }
  async function loadDiscs(){
    try{
      if(!localStorage.getItem(discKey))return
      for(const {key,data,length} of await localDB(store=>store.getAll())){
        const d=recordByKey(key)
        if(!d||d.bundled||installed.has(key)||!(data instanceof Blob)||!(length>0&&isFinite(length)))continue
        registerDisc(d,URL.createObjectURL(data),length,data)
        installed.get(key).saved=true
      }
      refreshDiscs()
    }catch{discMessage.textContent='无法读取浏览器中的唱片。可以重新选择文件。'}
  }
  function probe(file){
    return new Promise((resolve,reject)=>{
      const test=new Audio()
      const stop=()=>{clearTimeout(timeout);test.onerror=test.onloadedmetadata=null;test.removeAttribute('src');test.load()}
      const error=()=>{stop();reject(Error('不能读取这份音频。请换用可播放的 MP3、M4A 或 WAV。'))}
      const timeout=setTimeout(error,12000)
      test.onerror=error
      test.onloadedmetadata=()=>{
        const length=Math.round(test.duration)
        if(!Number.isFinite(length)||length<1)return error()
        stop();resolve(length)
      }
      test.preload='metadata'
      test.src=file
    })
  }
  picker.addEventListener('change',async()=>{
    const data=picker.files[0],d=recordByKey(picker.dataset.key)
    picker.value=''
    if(!d||d.bundled||!data||installed.has(d.key))return
    const file=URL.createObjectURL(data)
    discMessage.textContent='正在读取本机音频…'
    try{
      const length=await probe(file)
      if(installed.has(d.key)){URL.revokeObjectURL(file);return}
      registerDisc(d,file,length,data)
      refreshDiscs()
      try{
        localStorage.setItem(discKey,'1')
        await localDB(store=>store.put({key:d.key,data,length}))
        installed.get(d.key).saved=true
        discMessage.textContent='《'+d.title+'》已保存到本机浏览器。'
      }catch{discMessage.textContent='存储空间或权限不足，本次打开期间可听。'}
    }catch(e){URL.revokeObjectURL(file);discMessage.textContent=e.message}
  })
  async function removeDisc(key){
    const source=installed.get(key)
    if(!source?.file.startsWith('blob:'))return
    try{if(source.saved)await localDB(store=>store.delete(key))}
    catch{discMessage.textContent='无法清理浏览器存储。请检查存储权限。';return}
    const gone=localIndex(source.id)
    if(gone<baseCount)return
    if(index===gone)select(opening,false)
    if(index>gone)index--
    songs.splice(gone,1)
    installed.delete(key)
    URL.revokeObjectURL(source.file)
    refreshDiscs()
    save()
    discMessage.textContent='已从唱片机移除，原文件保留在设备上。'
  }
  function pressAction(b){
    if(b.hasAttribute('data-room')){
      const full=box.classList.toggle('grRoomy')
      b.setAttribute('aria-pressed',String(full));b.textContent=full?'显示唱片':'展开曲库'
      if(!full)followSong()
      return true
    }
    if(b.hasAttribute('data-topic')){
      const key=b.dataset.topic
      if(key==='本章')choose.value=''
      filter(key)
      el('[data-topic="'+key+'"]')?.focus({preventScroll:true})
      return true
    }
    if(b.hasAttribute('data-play-all')){
      if(!shown.length)return true
      mode=2;modeText()
      const t=shown[0].take
      if(t.id===now().id&&t.v===edition){pause();position=0;if(loaded)audio.currentTime=0}
      startShelf(t.id,t.v);list.scrollTop=0
      return true
    }
    if(b.hasAttribute('data-reset-format')){choose.value='';browse();return true}
    if(b.hasAttribute('data-find-disc')){const q=search.value;filter('点唱');search.value=q;browse();return true}
    if(b.dataset.reveal){
      const root=b.dataset.reveal
      openRow=openRow===root?'':root
      showAgain()
      const toggle=list.querySelector('[data-reveal="'+root+'"]')
      if(toggle){
        toggle.focus({preventScroll:true})
        const row=toggle.closest('article')
        const rect=row.getBoundingClientRect(),outer=list.getBoundingClientRect()
        if(rect.bottom>outer.bottom)list.scrollTop+=rect.bottom-outer.bottom+3
        if(rect.top<outer.top)list.scrollTop+=rect.top-outer.top
      }
      return true
    }
    if(b.hasAttribute('data-discs')){
      filter(isPress()?lastScope:'点唱')
      if(isPress())el('.gramFilter').scrollIntoView({block:'nearest'})
      return true
    }
    if(b.dataset.import){
      picker.dataset.key=b.dataset.import
      picker.click()
      return true
    }
    if(b.dataset.remove){removeDisc(b.dataset.remove);return true}
    if(!b.dataset.disc)return false
    const i=localIndex(b.dataset.disc)
    if(i<0)return true
    const s=songs[i],v=b.dataset.mix||preferred(s,'')
    if(!supported(s,v))return true
    if(!isPress()&&scope!=='voices'&&(b.closest('.grAlternates')||b.closest('.gramCompanion'))){startShelf(s.id,v,!!b.closest('.grAlternates'));return true}
    queueCuts=null
    follow=false
    station=s.press||isPress()&&s.id==='comrades'?'点唱':v==='accordion'?'手风琴':v==='piano'||v==='mix'?'MIDI':v==='vocal'&&themesById.get('演唱').ids.includes(s.id)?'演唱':s.era||''
    if(i===index&&v===edition){if(!isOn())start();else pause()}
    else select(i,true,true,v)
    updateMode()
    box.scrollTop=0
    play.focus({preventScroll:true})
    return true
  }

  // One row per work. Keep each recording's duration, cues and download independent.
  const parentOf=id=>{
    if(id==='internationale-strings')return 'internationale'
    const s=songs[localIndex(id)]
    const d=s?.press&&recordByKey(s.press)
    return d?.base&&(!d.relation||d.key==='partisan')?d.base:id
  }
  const shelves=shelfThemes.map(([key,label,ids])=>({key,label,ids:ids.split(' ')}))
  const chaptersById=new Map(shelves.flatMap(g=>g.ids.map(id=>[id,g])))
  const shelfOf=id=>chaptersById.get(parentOf(id))?.key||'自选'
  const topicBar=el('.gramTopics'),allPlay=el('[data-play-all]')
  if(matchMedia('(max-height:690px) and (max-width:819px)').matches){
    box.classList.add('grRoomy');el('[data-room]').textContent='显示唱片';el('[data-room]').setAttribute('aria-pressed','true')
  }
  const topicLabels=[['','全部'],['新入藏','新入藏'],['革命','革命'],['内战','内战'],['建设','建设'],['卫国战争','卫国战争'],['青春','青春'],['战后','战后'],['国际','国际'],['民歌','民歌']]
  const flavor={vocal:'原声录音',piano:'钢琴',accordion:'手风琴',mix:'器乐合奏'}
  const fmtKey={MIDI:'mix',手风琴:'accordion',演唱:'vocal'}
  const topicName=k=>k==='本章'&&chapterNow?'本章选曲':themesById.get(k)?.label||'全部曲目'
  const normText=v=>normal(String(v||'')).replace(/[.:！?，。·/]/g,'')
  const aliases={
    'legend':'苏军之歌 红旗歌舞团 苏联军队之歌',
    'valleys':"Russian Partisan’s Song Russian Partisan's Song 俄国游击队之歌 俄罗斯游击队 穿过高山越过平原 山谷 山岗 远东游击队 远东游击队之歌",
    'internationale':'国际歌 弦乐版 L’Internationale','red-army':'红军最强大 白军黑男爵','press-kirichek':'哥萨克之歌 哥萨克歌曲 Cossack',
    'victory':'胜利日合唱 ДЕНЬ ПОБЕДЫ','eh':'哎多么好 嗨多么好','yablochko':'苹果 小苹果',
    'shchors':'肖尔斯之歌 Щорс','guard':'青年近卫军 Молодая гвардия','beautiful-future':'最美好的前程 最美好的前途'
  }
  const favoriteTake={'eh':'press-good','shchors':'press-reizen'}
  const toTime=s=>s>=3600?Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(Math.floor(s)%60).padStart(2,'0'):clock(s)
  const versionInfo=(s,v)=>{
    const info=editionInfo(s,v)
    const badge=v==='local'?s.takeLabel:v==='vocal'?(s.takeLabel||s.vocal||'录音'):s.id==='internationale-strings'&&v==='mix'?'弦乐版':v==='mix'?(hasPiano(s)?'器乐合奏':'器乐'):flavor[v]
    return {id:s.id,v,info,badge,tone:v==='vocal'||v==='local'?'vocal':v}
  }
  const workIndex=()=>{
    const groups=new Map()
    for(const s of songs){
      const root=parentOf(s.id),primary=songs[localIndex(root)]
      if(!primary)continue
      if(!groups.has(root))groups.set(root,{id:root,main:primary,takes:[],meta:[primary.title,aliases[root],topicName(shelfOf(root))]})
      const w=groups.get(root)
      w.meta.push(s.ru,s.alias,s.credit,s.title,s.year,s.vocal,s.takeLabel)
      const choices=s.press?['local']:['vocal','accordion','piano','mix'].filter(v=>supported(s,v))
      for(const v of choices)w.takes.push(versionInfo(s,v))
    }
    for(const d of discIndex){
      const w=d.base&&groups.get(d.base)
      if(w&&(!d.relation||d.key==='partisan'))w.meta.push(d.title,d.alias,d.ru)
    }
    for(const w of groups.values()){
      const key=favoriteTake[w.id]
      const rank=t=>t.id===key?0:t.id===w.id&&t.v==='vocal'?1:t.v==='local'?2:t.v==='mix'?3:t.v==='accordion'?4:5
      w.takes.sort((a,b)=>rank(a)-rank(b))
      w.text=normText(w.meta.join(' '))
    }
    return groups
  }
  const selection=new Map()
  let shown=[],queueCuts=null,lastScope='',lastFormat='',openRow=''
  const currentFormat=()=>choose.value
  function chooseTake(w,allowed,q,group){
    const current=selection.get(w.id)
    if(group==='本章'&&chapterNow&&!currentFormat()){
      const cut=chapterNow.cuts.find(c=>c.root===w.id)
      const specific=allowed.find(t=>t.id===cut?.id&&t.v===cut.v)
      if(specific)return specific
    }
    if(q){
      const named=allowed.find(t=>normText(t.info.credit+' '+t.info.takeLabel+' '+t.info.ru+' '+t.badge).includes(q))
      if(named)return named
    }
    if(group!=='新入藏'&&current){
      const match=allowed.find(t=>t.id===current.id&&t.v===current.v)
      if(match)return match
    }
    if(group!=='新入藏'&&!currentFormat()&&!favoriteTake[w.id]){
      const match=allowed.find(t=>t.id===w.id&&t.v===preferred(w.main,group))
      if(match)return match
    }
    return allowed[0]
  }
  function makeRows(groups,topic,style,query){
    const found=[]
    const ids=topic==='本章'&&chapterNow?chapterNow.cuts.map(c=>c.root):topic==='新入藏'?newTitles:topic==='自选'?[...groups.keys()].filter(k=>!chaptersById.has(k)):shelves.find(s=>s.key===topic)?.ids||[...chaptersById.keys(),...[...groups.keys()].filter(k=>!chaptersById.has(k))]
    for(const id of ids){
      const w=groups.get(id)
      if(!w)continue
      const allowed=w.takes.filter(t=>!style||t.tone===style)
      if(!allowed.length)continue
      if(query&&!w.text.includes(query)&&!w.takes.some(t=>normText(t.badge).includes(query)))continue
      const take=chooseTake(w,allowed,query,topic)
      found.push({w,take})
    }
    if(query)found.sort((a,b)=>Number([b.w.main.ru,b.w.main.title].some(s=>normText(s)===query))-Number([a.w.main.ru,a.w.main.title].some(s=>normText(s)===query)))
    return found
  }
  const versionGroup=t=>t.tone==='vocal'?'原声':t.badge
  function line(w,take,i){
    const multiple=w.takes.length>1
    const more=multiple&&openRow===w.id
    const cur=parentOf(now().id)===w.id
    const title=w.main.title
    const label=take.id==='valleys'?'1938 年电影节选':take.info.credit.split(' · ')[0]
    const subtitle=take.tone==='vocal'?label:(w.main.ru||label)
    const summary=take.tone==='vocal'&&take.id==='press-road'?'军乐':versionGroup(take)
    const picker=multiple?'<button type="button" class="grVariants" data-reveal="'+w.id+'" aria-label="选择《'+title+'》的版本" aria-expanded="'+more+'">'+w.takes.length+' 版 <i aria-hidden="true">'+(more?'−':'+')+'</i></button>':''
    const cuts=more?'<div class="grAlternates" role="group" aria-label="选择播放版本">'+w.takes.map(t=>pressVersion(t.id,t.badge+' '+clock(t.info.length),t.v)).join('')+'</div>':''
    return '<article class="grRow" data-work="'+w.id+'"><div class="grLine"><button type="button" class="grTrack" data-song="'+localIndex(take.id)+'" data-root="'+w.id+'" data-play-cut="'+take.v+'" aria-pressed="'+cur+'" aria-label="播放《'+title+'》'+take.badge+'"><span class="grNumber">'+String(i+1).padStart(2,'0')+'</span><span class="grWord"><b>'+title+'</b><small><em>'+summary+'</em>'+subtitle+'</small></span><span class="grLength">'+clock(take.info.length)+'</span></button>'+picker+'</div>'+cuts+'</article>'
  }
  function browse(){
    if(scope==='本章'&&!chapterNow)scope=''
    const special=scope==='voices'||isPress()
    const ch=el('.gramChapter')
    ch.hidden=!chapterNow||special||!!search.value
    if(chapterNow&&!ch.hidden){
      ch.setAttribute('aria-pressed',String(scope==='本章'))
      ch.innerHTML='<b>'+(bookRoot?'对应主线 · ':'')+(chapterNow.n===58?'终章':'第 '+chapterNow.n+' 章')+'配乐</b><span>'+chapterNow.label+'</span>'
    }
    const groups=workIndex()
    el('#gramTitle span').textContent='· '+groups.size+' 首'
    trayButton.textContent=isPress()?'返回曲库':'唱片对照'
    trayButton.setAttribute('aria-pressed',String(isPress()))
    el('.gramFooter [data-tune=voices]').setAttribute('aria-pressed',String(scope==='voices'))
    discMessage.hidden=!isPress()
    choose.hidden=special
    search.hidden=scope==='voices'
    topicBar.hidden=special
    allPlay.hidden=special
    el('.gramFilter').hidden=scope==='voices'
    box.classList.toggle('grCompare',isPress())
    box.classList.toggle('grVoices',scope==='voices')
    if(scope==='voices'){
      el('.gramCount').textContent='人物原声 · 录音、节选与译注'
      list.innerHTML=historyVoices.render('archive')
      list.scrollTop=0
      return
    }
    const q=normText(search.value)
    if(isPress()){
      search.placeholder='查唱片、演出者与其他版本'
      renderDiscs(discIndex.filter(d=>normText([d.title,d.ru,d.alias,d.artist].join(' ')).includes(q)))
      return
    }
    search.placeholder='搜全库 · 歌名或演唱者'
    const style=currentFormat()
    const topic=q?'':scope
    const topics=topicLabels.filter(([key])=>key!=='新入藏'||newTitles.length)
    if([...groups.keys()].some(k=>!chaptersById.has(k)))topics.push(['自选','自选'])
    topicBar.innerHTML=topics.map(([key,label])=>'<button type="button" data-topic="'+key+'" aria-pressed="'+(topic===key)+'">'+label+'</button>').join('')
    shown=makeRows(groups,topic,style,q)
    const n=shown.length
    const secs=shown.reduce((sum,r)=>sum+r.take.info.length,0)
    el('.gramCount').textContent=(q?'搜索结果':topicName(topic))+' · '+n+' 首'+(n?'  /  '+toTime(secs):'')
    allPlay.hidden=!n
    let html='',last=''
    shown.forEach(({w,take},i)=>{
      const g=shelfOf(w.id)
      if(!topic&&!q&&last!==g){
        last=g
        html+='<h4 class="grDivider">'+topicName(g)+'<small>'+shown.filter(row=>shelfOf(row.w.id)===g).length+' 首</small></h4>'
      }
      html+=line(w,take,i)
    })
    const other=q?discIndex.filter(d=>normText([d.title,d.ru,d.alias,d.artist].join(' ')).includes(q)):[]
    if(!n)html='<div class="gramEmpty">没有匹配的曲目。'+(style?'<button type="button" data-reset-format>查看全部版本</button>':'')+'</div>'
    if(q&&other.length&&!n)html+='<button class="grMissing" type="button" data-find-disc>查看唱片对照 · '+other.length+' 条</button>'
    list.innerHTML=html
    list.scrollTop=0
    updateMode()
  }
  function showAgain(){
    const pos=list.scrollTop
    browse()
    list.scrollTop=pos
  }
  function filter(next){
    box.classList.remove('grSearching')
    if(scope==='voices'&&next!==scope)historyVoices.release()
    if(next==='voices'||next==='点唱'){if(!isPress()&&scope!=='voices'){lastScope=scope;lastFormat=choose.value}}
    else if(fmtKey[next]){choose.value=fmtKey[next];next=''}
    else if(isPress()||scope==='voices'){choose.value=lastFormat}
    scope=next
    openRow=''
    discMessage.textContent=isPress()?'按唱片核对版本。可播放的曲目都已列入曲库。':''
    search.value=''
    browse()
  }
  choose.addEventListener('change',()=>{openRow='';browse()})
  search.addEventListener('input',()=>{openRow='';browse()})
  search.addEventListener('focus',()=>box.classList.add('grSearching'))
  // Keep the hit target still between touch-down, input blur and click.
  let shelfTouch=false
  box.addEventListener('pointerdown',e=>{shelfTouch=!!e.target.closest('.gramList,.gramTotals,.gramFilter,.gramFooter')},true)
  box.addEventListener('pointercancel',()=>{shelfTouch=false})
  search.addEventListener('blur',()=>{if(!shelfTouch)box.classList.remove('grSearching')})
  box.addEventListener('click',e=>{
    shelfTouch=false
    if(!e.target.closest('.gramFind'))box.classList.remove('grSearching')
  })
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();box.classList.remove('grSearching');search.blur()}})
  function startShelf(id,v,resetList=true){
    const i=localIndex(id),root=parentOf(id)
    if(i<0||!supported(songs[i],v))return
    if(resetList&&shown.some(row=>row.w.id===root)){
      queueCuts=shown.map(({w,take})=>({root:w.id,id:take.id,v:take.v}))
      station=search.value?'':scope
    }
    follow=false
    const choice={id,v}
    selection.set(root,choice)
    const row=queueCuts?.find(c=>c.root===root)
    if(row)Object.assign(row,choice)
    if(i===index&&v===edition){if(!isOn())start();else pause()}
    else select(i,true,true,v)
    if(!isPress()&&scope!=='voices')showAgain()
    updateMode()
    play.focus({preventScroll:true})
    box.scrollTop=0
  }
  function playAdjacent(dir,auto){
    if(!queueCuts?.length)return false
    const k=queueCuts.findIndex(c=>c.root===parentOf(now().id))
    if(k<0)return false
    for(let n=1;n<=queueCuts.length;n++){
      const c=queueCuts[(k+dir*n+queueCuts.length)%queueCuts.length]
      const i=localIndex(c.id)
      if(i<0||(auto&&skipInBackground.has(c.id)&&queueCuts.length>1))continue
      if(i===index&&edition===c.v){position=0;if(loaded)audio.currentTime=0;if(isOn())start();return true}
      select(i,isOn(),true,c.v)
      return true
    }
    return false
  }
  function showSong(){
    const s=now()
    companions(s)
    el('.gramDisc i').textContent=s.cover
    el('h3').textContent=s.title
    const original=el('.gramNow p[lang]')
    original.lang=s.lang||'ru'
    original.textContent=s.ru
    const download=el('.gramDownload')
    download.setAttribute('href',songFile(s))
    const instrument=instruments[edition]
    const extension=s.ext||'mp3'
    download.lastChild.textContent=extension==='audio'?'音频':extension.toUpperCase()
    download.download=s.title+(s.takeLabel?'（'+s.takeLabel+'）':s.vocal?'（'+s.vocal+'）':instrument?'（'+instrument+'独奏）':'')+'.'+extension
    download.setAttribute('aria-label','下载当前版本 '+download.download)
    const editions=el('.gramEditions')
    const version=(id,label)=>`<button type="button" data-version="${id}" aria-pressed="${id===edition}">${label}</button>`
    const both=studio.has(s.id)
    const picks=[]
    const recording=songs[index]
    if(s.id==='internationale-strings')picks.push(version('record-intro','影视原声'))
    if(both)picks.push(version('vocal',/电影|电视|纪录片/.test(recording.vocal)?'<span><span class="gramPrefix">影视</span>原声</span>':'演唱'))
    if(both||hasPiano(s))picks.push(version('mix',hasPiano(s)?'<span><span class="gramPrefix">MIDI </span>合奏</span>':'器乐'))
    for(const [id,label] of Object.entries(instruments))
      if(supported(recording,id))picks.push(version(id,label))
    editions.innerHTML=picks.join('')||(s.id==='internationale'?'<button type="button" data-version="solo-intro">听钢琴版 →</button>':s.takeLabel||s.vocal||'器乐录音')
    const brief=s.credit.split(/\s+·\s+/)[0]
    const tip=el('.gramEditionTip')
    tip.hidden=!both
    if(both){
      if(manualOnly.has(s.id))tip.textContent=recording.year+' · 演唱仅供手动选听'
      else if(s.vocal)tip.textContent=recording.vocal+' · 切到器乐将从头播放'
      else if(s.id==='nightingales')tip.textContent='另可听 1982 年电视演唱选段，转录有轻微杂音'
      else if(s.id==='kalinka')tip.textContent='1931 年男低音录音有沙声，默认播放合成器版'
      else tip.textContent='可选听'+(recording.year||'')+' · '+recording.vocal
    }
    const year=s.year?s.year+'　·　':''
    el('.gramCredit').textContent=(s.accordion?'':year)+(edition==='piano'?'钢琴独奏':brief)
    el('.gramSource').textContent=(s.accordion?year:'')+s.credit+(edition==='piano'?'。正在播放钢琴独奏，下文的乐器说明对应合奏版。':'')
    el('.gramStory summary').textContent=s.question
    el('.gramStory p').textContent=s.story
    el('.gramStory p:last-of-type').textContent=s.note
    el('.gramCues').innerHTML=s.cues.map(([sec,label],i)=>{
      const caption=edition==='piano'?'选段 '+(i+1):label
      return `<button type="button" data-seconds="${sec}" aria-label="从 ${clock(sec)} 播放，${caption}">${icon('play',13)} ${clock(sec)}　${caption}</button>`
    }).join('')
    el('.gramLinks').innerHTML=links(s)
    if(s.id==='minka')el('.gramLinks').insertAdjacentHTML('beforeend','<a download="哥萨克与姑娘.mid" href="'+bookRoot+'assets/music/minka.mid">下载单旋律 MIDI ↓</a>')
    if(s.accordion)el('.gramLinks').insertAdjacentHTML('beforeend','<small>手风琴采样取自 <a href="https://freepats.zenvoid.org/Organ/accordion.html" target="_blank" rel="noreferrer noopener">FreePats · Button Accordion HN</a>。Jeff Stauffer 录制 Hohner 按钮手风琴，michael02022 制作音色库（CC0）。</small>')
    else if(!s.vocal&&hasPiano(s))el('.gramLinks').insertAdjacentHTML('beforeend','<small>钢琴采样由 Alexander Holm 录制，取自 <a href="https://github.com/sfzinstruments/SalamanderGrandPiano" target="_blank" rel="noreferrer noopener">Salamander Grand Piano V3</a>。本站重新调音和编配，采样采用 <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer noopener">CC BY 3.0</a> 许可。</small>')
    updateMode()
    error.textContent=''
    refreshTime()
  }
  let seeking=false
  function refreshTime(){
    if(seeking)return
    const d=loaded&&isFinite(audio.duration)?audio.duration:now().length
    const t=elapsed()
    range.max=Math.ceil(d)
    range.value=Math.floor(t)
    range.setAttribute('aria-valuetext',clock(t)+'，共 '+clock(Math.round(d)))
    range.style.setProperty('--gram-fill',Math.min(100,t/d*100)+'%')
    el('.gramSeek span').textContent=clock(t)
    el('.gramSeek span:last-child').textContent=clock(Math.round(d))
    if(Math.floor(t)!==checkpoint){checkpoint=Math.floor(t);save()}
  }
  function headers(){
    const playing=isOn()&&!audio.paused&&!audio.ended
    for(const b of document.querySelectorAll('[data-action="music"],[data-book-tool="music"]')){
      b.classList.toggle('playing',playing)
      b.classList.toggle('played',playing)
      b.setAttribute('aria-label',playing?'正在播放，'+now().title+'，打开音乐':'打开唱片机')
    }
  }
  function paint(){
    const playing=isOn()&&!audio.paused&&!audio.ended
    const label=isOn()?'暂停':intent==='paused'&&elapsed()>0?'续播':'播放'
    const version=now().takeLabel||now().vocal||instruments[edition]
    const text=label+'《'+now().title+'》'+(version?' · '+version:'')
    play.setAttribute('aria-label',isOn()?'暂停':'播放')
    play.title=play.getAttribute('aria-label')
    play.innerHTML=icon(isOn()?'pause':'play',22)
    box.classList.toggle('isPlaying',playing)
    mini.hidden=intent==='closed'
    mini.classList.toggle('isBlocked',intent==='blocked')
    mini.classList.toggle('isPlaying',playing)
    transport.setAttribute('aria-label',text+(audio.muted?'，当前静音':''))
    transport.querySelector('i').innerHTML=icon(isOn()?'pause':'play',15)
    transport.querySelector('span').textContent=text
    mini.querySelector('[data-tune=expand]').innerHTML=icon(audio.muted?'mute':'speaker',16)+' 唱片机'
    headers()
    save()
  }
  function modeText(){
    el('[data-tune="mode"] span').textContent=modes[mode]
    el('[data-tune="mode"]').setAttribute('aria-label',modes[mode]+'，切换为'+modes[(mode+1)%modes.length])
  }
  function levelText(){
    const muted=audio.muted||audio.volume===0
    const label=muted?'恢复音量':'静音'
    levelBar.value=muted?0:Math.round(100*audio.volume)
    levelBar.style.setProperty('--gram-fill',levelBar.value+'%')
    levelBar.setAttribute('aria-valuetext',levelBar.value+'%')
    speaker.setAttribute('aria-label',label)
    speaker.title=label
    speaker.innerHTML=icon(muted?'mute':'speaker',18)
  }
  function followSong(){
    if(!box.open||list.clientHeight>=list.scrollHeight)return
    const b=list.querySelector('[data-song][aria-pressed=true]')||list.querySelector('[data-disc][aria-pressed=true]')
    if(!b)return
    const row=b.getBoundingClientRect(),view=list.getBoundingClientRect()
    if(row.top<view.top||row.bottom>view.bottom)list.scrollTop+=(row.top-view.top)-(view.height-row.height)/2
  }
  function open(target){
    if(typeof target==='string')target=songs.findIndex(song=>song.id===target)
    if(Number.isInteger(target)&&songs[target]){
      follow=false
      queueCuts=null;choose.value='';station=shelfOf(songs[target].id)
      select(target,false,target===index&&preferred(songs[index],station)!==edition)
    }
    filter(station)
    if(!box.isConnected)document.body.append(box)
    if(!box.open)box.showModal()
    box.scrollTop=0
    followSong()
    play.focus({preventScroll:true})
    paint()
  }
  function pause(next='paused'){
    request++
    intent=next
    audio.pause()
    paint()
  }
  function select(i,resume,reset=false,next=preferred(songs[i],station)){
    if(i===index&&!reset)return
    // Keep the score position across arrangements. A recording has its own timing.
    position=i===index&&edition!==next&&edition!=='vocal'&&next!=='vocal'?elapsed():0
    edition=next
    seeking=false
    request++
    intent='paused'
    loaded=false
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    index=i
    showSong()
    followSong()
    if(resume)start()
    else paint()
  }
  function start(){
    historyVoices.stop()
    error.textContent=''
    if(!loaded||audio.error){
      audio.src=songFile(now())
      loaded=true
      if(position)audio.currentTime=position
    }else if(audio.ended)audio.currentTime=0
    const attempt=++request
    intent='playing'
    audio.play().catch(err=>{
      if(leaving||attempt!==request)return
      if(err.name==='NotAllowedError')pause('blocked')
      else if(err.name==='AbortError')pause()
      else fail()
    })
    paint()
  }
  function fail(){
    pause()
    error.textContent='音乐文件未能打开。请检查网络或离线包，也可改听下一首。'
  }
  audio.addEventListener('error',()=>{if(!leaving&&loaded&&audio.error)fail()})
  audio.addEventListener('playing',paint)
  audio.addEventListener('pause',()=>{
    if(!leaving&&isOn()&&audio.paused&&!audio.ended)pause()
  })
  audio.addEventListener('ended',()=>{
    if(!isOn()||leaving)return
    if(mode===2)skip(1,true)
    else if(mode===1)start()
    else{position=0;audio.currentTime=0;pause();refreshTime()}
  })
  audio.addEventListener('loadedmetadata',refreshTime)
  audio.addEventListener('timeupdate',refreshTime)
  audio.addEventListener('volumechange',()=>{levelText();paint()})
  range.addEventListener('input',()=>{
    seeking=true
    el('.gramSeek span').textContent=clock(+range.value)
    range.style.setProperty('--gram-fill',100*range.value/range.max+'%')
    range.setAttribute('aria-valuetext',clock(+range.value))
  })
  range.addEventListener('pointercancel',()=>{seeking=false;refreshTime()})
  range.addEventListener('change',()=>{
    seeking=false
    position=+range.value
    if(loaded)audio.currentTime=Math.min(position,isFinite(audio.duration)?audio.duration:position)
    refreshTime()
  })
  levelBar.addEventListener('input',()=>{
    const value=+levelBar.value/100
    if(value)level=value
    audio.muted=!value
    audio.volume=value
    levelText()
    save()
  })
  function remember(id,next){
    if(next==='vocal'&&manualOnly.has(id))return
    preferences[id]=next
    try{localStorage.setItem(settingsKey,JSON.stringify(preferences))}catch{}
    window.dispatchEvent(new Event('musiceditionchange'))
  }
  function action(e){
    if(e.target===box){box.close();return}
    const b=e.target.closest('button')
    if(!b)return
    if(pressAction(b))return
    if(b.dataset.version){
      if(['solo-intro','record-intro'].includes(b.dataset.version)){
        const piano=b.dataset.version==='solo-intro'
        follow=false
        if(piano)remember('internationale-strings','piano')
        filter(station='革命')
        select(localIndex(piano?'internationale-strings':'internationale'),true)
        return
      }
      if(b.getAttribute('aria-pressed')==='true')return
      const next=b.dataset.version
      if(!supported(songs[index],next))return
      remember(now().id,next)
      const root=parentOf(now().id),item=queueCuts?.find(c=>c.root===root)
      selection.set(root,{id:now().id,v:next})
      if(item)Object.assign(item,{id:now().id,v:next})
      const top=list.scrollTop
      if(scope!=='voices')browse()
      select(index,isOn()||intent==='blocked',true,next)
      list.scrollTop=top
      el('[data-version="'+b.dataset.version+'"]').focus({preventScroll:true})
      return
    }
    if(b.hasAttribute('data-seconds')){
      position=+b.dataset.seconds
      if(loaded)audio.currentTime=position
      if(!isOn())start()
      refreshTime();return
    }
    if(b.hasAttribute('data-song')){
      startShelf(songs[+b.dataset.song].id,b.dataset.playCut);return
    }
    const playlist=playlists[b.dataset.tune]
    if(playlist){
      filter(scope===playlist?'':playlist)
      list.scrollIntoView({block:'nearest'})
      return
    }
    switch(b.dataset.tune){
      case 'voices':filter(scope==='voices'?lastScope:'voices');list.scrollIntoView({block:'nearest'});break
      case 'follow':
        follow=!follow
        if(follow){
          queueCuts=null;choose.value=''
          lastPage=''
          routeMusic()
          filter(station)
          followSong()
        }
        updateMode();save();break
      case 'hide':box.close();break
      case 'expand':open();break
      case 'close':pause('closed');if(box.open)box.close();break
      case 'mode':mode=(mode+1)%modes.length;modeText();save();break
      case 'speaker':
        if(audio.muted||!audio.volume){audio.muted=false;audio.volume=level}
        else audio.muted=true
        levelText();save();break
      case 'resume':
      case 'play':if(isOn())pause();else start();break
      case 'prev':skip(-1);break
      case 'next':skip(1);break
    }
  }
  box.addEventListener('close',()=>{
    if(box.open)return
    if(scope==='voices')historyVoices.release()
    box.remove()
    paint()
  })
  el('.gramStory').addEventListener('toggle',e=>{
    if(e.target.open&&box.open)el('.gramStory').scrollIntoView({block:'nearest'})
  })
  box.addEventListener('click',action)
  box.addEventListener('keydown',e=>e.stopPropagation())
  mini.addEventListener('click',action)
  function enter(){
    const resumed=restore()
    leaving=false
    routeMusic(true)
    audio.volume=level
    const deviceControls=Math.abs(audio.volume-level)>.01
    if(deviceControls&&!levelBar.hidden){
      levelBar.hidden=true
      levelBar.insertAdjacentHTML('afterend','<span>用设备调音量</span>')
    }
    // 给音频赋 src 后再等待浏览器拦截，部分手机仍会先请求整首曲目。
    const net=navigator.connection
    const deferAudio=location.protocol!=='file:'&&(window.readerNetwork?.limited||net?.saveData||/2g|3g/.test(net?.effectiveType)||net?.downlink<1.6||
      (!resumed&&navigator.getAutoplayPolicy?.('mediaelement')!=='allowed'))
    if(isOn()&&(deviceControls||deferAudio))intent='blocked'
    if(!resumed&&new URLSearchParams(location.search).get('gram')==='pressings'){
      intent='paused';index=localIndex('comrades');edition=preferred(songs[index],'');position=0;follow=false;station=''
    }
    showSong()
    modeText()
    levelText()
    if(isOn())start()
    else paint()
  }
  addEventListener('pagehide',()=>{
    save()
    leaving=true
    request++
    audio.pause()
    if(box.open)box.close()
  })
  addEventListener('pageshow',e=>{
    if(!e.persisted)return
    loaded=false
    audio.removeAttribute('src')
    audio.load()
    enter()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
  addEventListener('hashchange',()=>{if(box.open)box.close();routeMusic();headers()})
  const changed=new MutationObserver(headers)
  for(const area of document.querySelectorAll('#header,#panel,#readDock'))changed.observe(area,{childList:true,subtree:true})
  const main=document.getElementById('main')
  if(main)changed.observe(main,{childList:true})
  refreshDiscs()
  let localCopy=false
  try{localCopy=!!localStorage.getItem(discKey)}catch{}
  function welcome(){
    enter()
    if(new URLSearchParams(location.search).get('gram')==='pressings'){
      if(isOn())pause()
      open()
      filter('')
      if(!queueCuts)queueCuts=shown.map(({w,take})=>({root:w.id,id:take.id,v:take.v}))
      updateMode();followSong()
    }
  }
  if(localCopy)loadDiscs().then(welcome)
  else welcome()
  document.addEventListener('click',e=>{
    const command=e.target.closest('[data-hear],[data-records],[data-vocal-play]')
    if(!command)return
    const id=command.dataset.hear
    if(command.hasAttribute('data-vocal-play')){
      open()
      filter(fmtKey[command.dataset.vocalPlay]?command.dataset.vocalPlay:'演唱')
      if(shown.length)allPlay.click()
      return
    }
    open()
    if(command.dataset.records){choose.value='';filter(command.dataset.records);return}
    if(id==='voices'){filter('voices');list.scrollIntoView({block:'nearest'});return}
    const song=songs.find(s=>s.id===id)
    if(!song)return
    choose.value='';filter(shelfOf(id))
    startShelf(id,preferred(song,scope))
    followSong()
  })
  window.historyMusic={open,songs,catalog:songs,accordionIds,
    works(){return makeRows(workIndex(),'','','').map(({take})=>({song:take.info,index:localIndex(take.id)}))},
    defaultTrack:s=>{
      s=songs[localIndex(s.id)]||s
      const v=preferred(s,'')
      const info=editionInfo(s,v)
      return v==='piano'?{...info,credit:'钢琴独奏 · '+info.credit,piano:true}:info
    },
    pauseForVoice(){if(isOn())pause()},
    resumeAfterVoice(){if(intent==='paused'&&!leaving)start()},
    get state(){return {chapter:chapterNow?.n,program:chapterNow?.cuts.map(c=>({...c})),id:now().id,intent,level,muted:audio.muted,position:elapsed(),mode,follow,station,edition,piano:edition==='piano',accordion:edition==='accordion',vocal:!!now().vocal}}}
  window.dispatchEvent(new Event('historymusicready'))
})()
