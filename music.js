// 一份页面只保留一个音源。目录、专题和章节之间往返时保留播放位置。
;(() => {
  'use strict'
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
  const studio=new Map()
  const filmIds=['internationale','valleys','tomorrow','eh']
  for(const [i,s] of songs.entries()){
    const take=window.VOCAL_EDITIONS[s.id]
    if(take){
      studio.set(s.id,s)
      songs[i]={...s,...take,alias:[s.alias,s.ru,take.alias].join(' '),links:[...take.links,...s.links]}
    }else if(filmIds.includes(s.id))s.vocal='电影原声'
  }
  const hasPiano=s=>(!s.vocal||studio.has(s.id))&&!['kalinka','razin'].includes(s.id)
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
  const accordionIds=[...accordion.keys()]
  // Each song remembers its own edition independently of the dedicated queues.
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
    if(v==='vocal')return !!s.vocal
    if(v==='mix')return !s.vocal||studio.has(s.id)
    if(v==='piano')return hasPiano(s)
    return v==='accordion'&&accordion.has(s.id)
  }
  function preferred(s,group){
    if(group==='手风琴'&&accordion.has(s.id))return 'accordion'
    if(group==='演唱'&&s.vocal&&themesById.get(group).ids.includes(s.id))return 'vocal'
    const choice=preferences[s.id]
    if(group==='MIDI'&&hasPiano(s))return choice==='piano'?'piano':'mix'
    if(supported(s,choice)&&!(choice==='vocal'&&manualOnly.has(s.id)))return choice
    return s.vocal&&!instrumentalFirst.has(s.id)?'vocal':'mix'
  }
  const editionInfo=(s,v)=>v==='vocal'?s:v==='accordion'?accordion.get(s.id):studio.get(s.id)||s
  const vocalList='enthusiasts tankers red-army blue-scarf tachanka bella moscow boat great-wall sacred eh homeland front warsaw gdr valleys tomorrow razin anthem internationale'
  const midiList=songs.filter(hasPiano).map(s=>s.id).join(' ')
  const themes=[
    ['演唱','原声精选',vocalList],
    ['MIDI','MIDI 器乐',midiList],
    ['手风琴','手风琴独奏',accordionIds.join(' ')],
    ['革命','革命前夜','internationale warsaw dubinushka comrades internationale-strings'],
    ['内战','苏俄内战','yablochko river red-army shchors horses valleys tachanka comrades'],
    ['建设','社会主义建设','enthusiasts tankers homeland smiths tomorrow stalin-march dubinushka boat internationale-strings khatynka oak'],
    ['卫国战争','卫国战争','sacred moscow blue-scarf tankers tomorrow legend guard nightingales artillery victory people-army'],
    ['国际','国际主义','bella front youth barricadas great-wall gdr'],
    ['战后','战后传唱','eh pioneer-squads beautiful-future lookout fight-goes-on anthem'],
    ['民歌','民歌与旧俄','birch kalinka razin boat pedlars eyes tsar oak khatynka borodino']
  ]
  const themesById=new Map(themes.map(([key,label,ids])=>[key,{label,ids:ids.split(' ').filter(Boolean)}]))
  const playlists={vocals:'演唱',midi:'MIDI',accordion:'手风琴'}
  const dedicated=group=>Object.values(playlists).includes(group)
  const groupSongs=group=>themesById.get(group)?.ids.map(id=>songs[localIndex(id)]).filter(Boolean)||songs
  const localIndex=id=>songs.findIndex(s=>s.id===id)
  const context=()=>{
    const path=location.pathname,hash=location.hash.slice(1).split(/[/?]/)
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
    if(+hash[1]>=51){
      const n=+hash[1],tunes=['fight-goes-on','eh','gdr','great-wall','anthem','pioneer-squads','beautiful-future','internationale']
      return ['chapter/'+n,n===58?'革命':[53,54,55,56].includes(n)?'国际':'建设与生活',tunes[n-51]]
    }
    if(+hash[1]>=44){
      const n=+hash[1],tunes=['fight-goes-on','gdr','eh','pioneer-squads','great-wall','anthem','beautiful-future','internationale']
      return ['chapter/'+n,[45,48,49].includes(n)?'国际':'解冻年代',tunes[n-44]]
    }
    if(+hash[1]>=37){
      const n=+hash[1],tunes=['eh','pioneer-squads','gdr','great-wall','anthem','fight-goes-on','beautiful-future']
      return ['chapter/'+n,n===39||n===40?'国际':'战后',tunes[n-37]]
    }
    const n=+hash[1],group=n<5?'革命':n<=8?'内战':n<27?'建设':'卫国战争'
    const chapterSongs=['','warsaw','comrades','internationale','internationale-strings',
      'red-army','river','comrades','valleys','internationale-strings','dubinushka','boat',
      'internationale-strings','smiths','internationale-strings','boat','smiths','enthusiasts',
      'boat','dubinushka','khatynka','oak','enthusiasts','homeland','oak','boat','tankers',
      'tomorrow','moscow','sacred','moscow','legend','nightingales','guard','artillery','nightingales','victory']
    return ['chapter/'+n,group,chapterSongs[n]]
  }
  let follow=true,scope='',station='',lastPage=''
  function routeMusic(init=false){
    const route=context()
    if(!route||route[0]===lastPage)return
    lastPage=route[0]
    if(!follow)return
    scope=station=route[1]
    const choice=localIndex(route[2])
    if(choice<0||choice===index&&edition===preferred(songs[index],station))return
    if(init){index=choice;edition=preferred(songs[index],station);position=0;return}
    const before=intent
    select(choice,isOn(),true)
    if(before==='blocked'||before==='closed'){intent=before;paint()}
  }
  function queue(){
    return groupSongs(station).map(s=>localIndex(s.id))
  }
  function skip(dir,automatic=false){
    const order=queue()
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
      <p class="gramError" role="status"></p>
      <details class="gramStory"><summary></summary><div class="gramSource"></div><p></p><div class="gramCues"></div><p></p><div class="gramLinks"></div></details>
     </div>
     <div class="gramShelf">
       <div class="gramFilter">
        <select aria-label="筛选歌单"><option value="">全部曲目</option>${themes.map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}<option value="voices">人物原声</option></select>
        <input type="search" autocomplete="off" aria-label="搜曲名或演唱者" placeholder="中文或原文检索">
       </div>
       <div class="gramTotals"><div class="gramCount" role="status"></div>
         ${location.protocol==='file:' ? '<span>本机离线版</span>' : `<details class="gramOffline">
           <summary>缓存与离线</summary>
           <div>
             <p>已读页面、图片、字体与完整加载的曲目会自动缓存在本机，重访时优先使用。</p>
             <button type="button" data-offline="browse" hidden>清除浏览缓存</button>
             <p>完整离线版约 280 MB，含全书图片和 ${songs.length} 首曲目的所有版本。建议连接 Wi-Fi 后保存，期间保持本页打开。</p>
             <p role="status"></p>
             <button type="button" data-offline="save">保存完整离线版</button>
             <button type="button" data-offline="pause" hidden>暂停保存</button>
             <button type="button" data-offline="clear" hidden>删除离线版</button>
             <a href="https://github.com/Cheater6277/bolsheviks-history/archive/refs/heads/gh-pages.zip" target="_blank" rel="noopener noreferrer">下载整站 ZIP ↗</a>
             <p>也可将 ZIP 解压到电脑，打开 index.html。参考文献和其他版本的外部链接需要联网。</p>
           </div>
         </details>`}
       </div>
       <div class="gramList" role="group" aria-label="选曲"></div>
     </div>
    </div>
    <div class="gramFooter">
      <button type="button" data-tune="vocals">原声精选</button>
      <button type="button" data-tune="midi">MIDI</button>
      <button type="button" data-tune="accordion">手风琴</button>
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
    const base=new URL('./',location.href).href
    const bucket='reader:'+base, browse='reader-browse:'+base
    const clearBrowse=el('[data-offline=browse]'),pause=el('[data-offline=pause]')
    const metadata=base+'data/edition.json'
    if(!window.isSecureContext||!('serviceWorker' in navigator)||!('caches' in window)){
      saveLocal.hidden=true
      el('.gramOffline p').textContent='当前浏览器不支持网页离线保存。可以下载整站压缩包。'
      return
    }
    // 注册由页面开头发起。第一次安装的空档中，SW 没有收到 HTML 与首批样式请求。
    const worker=()=>navigator.serviceWorker.register('sw.js',{scope:'./'})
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
        const old=done&&done.headers.get('X-Reader-Mix')!=='5'
        const missingVolume=done&&(done.headers.get('X-Reader-Finale')!=='8'||!(await caches.match(base+'volume-8.html',{cacheName:bucket})))
        if(!saveLocal.disabled){
          status(!!done,part)
          if(old){
            label.textContent='更新离线版'
            msg.textContent='此设备仍保存着旧版录音。联网更新后即可离线收听手风琴版。'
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
        await cache.put(base+'offline.json',new Response(JSON.stringify(paths),{headers:{'X-Reader-Mix':'5','X-Reader-Finale':'8'}}))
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
  const normal=s=>s.toLowerCase().replaceAll('ё','е').replace(/[\s·，,、—！!？?《》]/g,'').replaceAll('的前进','地前进').replaceAll('人们的军队','人民的军队')
  const songFile=s=>'assets/'+(s.vocal&&studio.has(s.id)?'vocals':instruments[edition]?edition:'music')+'/'+s.id+'.mp3'
  const links=s=>s.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noreferrer noopener">${label} ${icon('arrow',15)}</a>`).join('')
  function updateMode(){
    el('.gramStation span').textContent=themesById.get(station)?.label||'全曲库'
    el('[data-tune=follow]').setAttribute('aria-pressed',String(follow))
    el('[data-tune=follow]').title=follow?'关闭跟随，换章时保留曲目':'恢复跟随当前章节'
    for(const b of list.querySelectorAll('[data-song]'))
      b.setAttribute('aria-pressed',String(+b.dataset.song===index))
  }
  const searchGroup=()=>scope||(/手风琴|accordion/i.test(search.value)?'手风琴':'')
  function browse(){
    choose.value=scope
    for(const button of box.querySelectorAll('.gramFooter [data-tune]:not([data-tune=close])'))
      button.setAttribute('aria-pressed',String(scope===(playlists[button.dataset.tune]||'voices')))
    if(scope==='voices'){
      search.hidden=true
      el('.gramCount').textContent='录音、节选与译注'
      list.innerHTML=historyVoices.render('archive')
      return
    }
    search.hidden=false
    search.placeholder=dedicated(scope)?'歌单内检索':'中文或原文检索'
    const group=searchGroup()
    const q=group==='手风琴'?normal(search.value).replace(/手风琴(独奏|版)?|accordion/g,''):normal(search.value)
    const rows=groupSongs(group).filter(s=>!q||normal([s.title,s.ru,s.credit,s.year,s.alias,s.vocal,studio.get(s.id)?.credit,hasPiano(s)?'MIDI 钢琴 合奏':''].join(' ')).includes(q))
      .map(s=>{
        const v=preferred(s,group)
        const info=editionInfo(s,v)
        const badge=info.vocal||instruments[v]||(hasPiano(s)?'MIDI':'器乐')
        return {...info,badge:badge+(!info.vocal&&s.vocal?' · 可听原声':'')}
      })
    el('.gramCount').textContent=`${rows.length} 首　·　${clock(rows.reduce((total,s)=>total+s.length,0))}`
    list.innerHTML=rows.map((s,i)=>`<button type="button" data-song="${localIndex(s.id)}"><span>${String(i+1).padStart(2,'0')}</span><span>${s.title}<em class="gramVocal">${s.badge}</em><small lang="${s.lang||'ru'}">${s.ru}</small>${s.year?`<small class="gramDate">${s.year}</small>`:''}</span><span>${clock(s.length)}</span></button>`).join('')||'<div class="gramEmpty">没有找到曲目，请试试中文或原文歌名。</div>'
    list.scrollTop=0
    updateMode()
  }
  function filter(next){
    if(scope==='voices'&&next!==scope)historyVoices.release()
    scope=next
    search.value=''
    browse()
  }
  choose.addEventListener('change',()=>filter(choose.value))
  search.addEventListener('input',()=>{
    if(scope&&search.value&&!dedicated(scope))scope=''
    browse()
  })
  function showSong(){
    const s=now()
    el('.gramDisc i').textContent=s.cover
    el('h3').textContent=s.title
    const original=el('.gramNow p[lang]')
    original.lang=s.lang||'ru'
    original.textContent=s.ru
    const download=el('.gramDownload')
    download.setAttribute('href',songFile(s))
    const instrument=instruments[edition]
    download.download=s.title+(s.vocal?'（'+s.vocal+'）':instrument?'（'+instrument+'独奏）':'')+'.mp3'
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
    editions.innerHTML=picks.join('')||(s.id==='internationale'?'<button type="button" data-version="solo-intro">听钢琴版 →</button>':s.vocal||'器乐录音')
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
    for(const b of document.querySelectorAll('[data-action="music"]')){
      b.classList.toggle('playing',playing)
      b.classList.toggle('played',playing)
      b.setAttribute('aria-label',playing?'正在播放，'+now().title+'，打开音乐':'打开唱片机')
    }
  }
  function paint(){
    const playing=isOn()&&!audio.paused&&!audio.ended
    const label=isOn()?'暂停':intent==='paused'&&elapsed()>0?'续播':'播放'
    const version=now().vocal||instruments[edition]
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
    const b=list.querySelector('[aria-pressed=true]')
    if(!b)return
    if(b.offsetTop<list.scrollTop||b.offsetTop+b.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=Math.max(0,b.offsetTop-(list.clientHeight-b.offsetHeight)/2)
  }
  function open(target){
    if(typeof target==='string')target=songs.findIndex(song=>song.id===target)
    if(Number.isInteger(target)&&songs[target]){
      follow=false
      station=songs[target].era||''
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
      follow=false
      station=searchGroup()
      if(+b.dataset.song===index&&preferred(songs[index],station)!==edition)select(index,true,true)
      else if(+b.dataset.song===index){updateMode();if(!isOn())start();else save()}
      else select(+b.dataset.song,true)
      if(box.scrollTop>0){box.scrollTop=0;play.focus({preventScroll:true})}
      return
    }
    const playlist=playlists[b.dataset.tune]
    if(playlist){
      filter(scope===playlist?'':playlist)
      list.scrollIntoView({block:'nearest'})
      return
    }
    switch(b.dataset.tune){
      case 'voices':filter(scope==='voices'?station:'voices');list.scrollIntoView({block:'nearest'});break
      case 'follow':
        follow=!follow
        if(follow){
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
  enter()
  document.addEventListener('click',e=>{
    const command=e.target.closest('[data-hear],[data-records],[data-vocal-play]')
    if(!command)return
    const id=command.dataset.hear
    if(command.hasAttribute('data-vocal-play')){
      follow=false
      station=dedicated(command.dataset.vocalPlay)?command.dataset.vocalPlay:'演唱'
      mode=2
      modeText()
      select(queue()[0],true,true)
      open()
      return
    }
    open()
    if(command.dataset.records){filter(command.dataset.records);return}
    if(id==='voices'){filter('voices');list.scrollIntoView({block:'nearest'});return}
    const song=songs.find(s=>s.id===id)
    if(!song)return
    filter(song.era||'')
    list.querySelector('[data-song="'+localIndex(id)+'"]')?.click()
    followSong()
  })
  window.historyMusic={open,songs,catalog:songs,accordionIds,
    defaultTrack:s=>{
      const v=preferred(s,'')
      const info=editionInfo(s,v)
      return v==='piano'?{...info,credit:'钢琴独奏 · '+info.credit,piano:true}:info
    },
    pauseForVoice(){if(isOn())pause()},
    resumeAfterVoice(){if(intent==='paused'&&!leaving)start()},
    get state(){return {id:now().id,intent,level,muted:audio.muted,position:elapsed(),mode,follow,station,edition,piano:edition==='piano',accordion:edition==='accordion',vocal:!!now().vocal}}}
  window.dispatchEvent(new Event('historymusicready'))
})()
