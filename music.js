// 一份页面只保留一个音源。目录、专题和章节之间往返时保留播放位置。
;(() => {
  'use strict'
  const songs = [
    {id:'birch', title:'田野里有一棵白桦树', ru:'Во поле берёза стояла',
      credit:'俄罗斯民歌 · 本站器乐编配', length:94, cover:'Б', cues:[[5,'听拨弦'],[25,'听笛声']],
      question:'白桦树怎样长进了交响乐？',
      story:'听过开头的引子，试着记住连续四个同音，接着旋律一步步往下走。柴可夫斯基把这支民歌放进了《第四交响曲》的终乐章，交给木管乐器。这里让拨弦和笛声轮流接过那四个音。换了音色，你在第几秒又听见了它？',
      note:'依传统旋律重新配器，用程序合成乐器音色。未使用交响曲录音。',
      links:[['民歌曲谱','https://commons.wikimedia.org/wiki/File:Rimsky-Korsakov_Vo_pole_bereza_stoyala.jpg'],['交响曲中的引句','https://www.deartchaikovsky.com/en/works/th27-symphony-no-4/']]},
    {id:'kalinka', title:'卡林卡', ru:'Калинка',
      credit:'伊万·拉里奥诺夫作曲 · Pracchia-78 制作', length:212, cover:'К', cues:[[47,'听慢段'],[196,'听快段']],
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
      credit:'俄罗斯劳动号子 · 本站器乐编配', length:98, cover:'Э', cues:[[6,'听低声呼唤'],[34,'听高音加入']],
      question:'一群人怎么知道何时一起用力？',
      story:'在伏尔加河上，一队船工得让彼此听见同一个发力的时刻。试着跟着开头的四个音，找一找你会在哪一拍迈步。等到高音加入，节奏稍稍加快，原来的步子还跟得上吗？',
      note:'依俄罗斯传统劳动号子的旋律编写器乐慢板，用程序合成音色。高低声部的变化是本次编配的听觉提示，无法据此推断船工实际的步速。',
      links:[['常见唱法','https://tuttifluty.com/recorder/packs/songs-russian/volga-boatmen/'],['船工与劳动号子','https://mus.academy/archive/number/178/page/33']]},
    {id:'pedlars',title:'货郎',ru:'Коробейники',
      credit:'俄罗斯民歌曲调 · 本站器乐编配',length:87,cover:'К',cues:[[6,'拨弦奏出曲调'],[48,'簧片接奏']],
      question:'货郎的箱子里装着什么？',
      story:'一箱印花棉布和锦缎，一枚戒指。涅克拉索夫在 1861 年发表的长诗《货郎》开头，写年轻人到黑麦地里摊开货物，和姑娘卡佳讨价还价。姑娘最后只留下戒指。诗人写的是小贩走村串户的生活，传唱最广的几节，却让人听见了一场求爱。',
      note:'取民间流传的快板曲调，用合成拨弦、笛声和簧片音色编成四段，逐次加快。这里没有人声，故事依据长诗第一章。',
      links:[['俄文原诗','https://ru.wikisource.org/wiki/Коробейники_(Некрасов)'],['民歌曲调与异本','https://thesession.org/tunes/13747']]},
    {id:'eyes',title:'黑眼睛',ru:'Очи чёрные',
      credit:'十九世纪浪漫曲 · 本站器乐编配',length:103,cover:'О',cues:[[0,'低弦起句'],[37,'笛声重奏主题']],
      question:'《黑眼睛》的诗和曲写在同一年吗？',
      story:'格列边卡写下这首俄文情诗是在 1843 年。他用乌克兰语写寓言，也用俄语写诗。数十年后，莫斯科出版的歌集把《黑眼睛》列作吉卜赛浪漫曲，注明采用了赫尔曼的圆舞曲旋律。听开头两个相隔半音的音，低弦先奏一遍，接着把这句交给了笛声。',
      note:'按流传曲调重新配和声，以合成音色演奏。不同歌集对于旋律作者和编曲者的署名有出入。',
      links:[['十九世纪歌集线索','https://musicbrainz.org/work/f12819fc-7f01-3a00-bfa3-ce3ca9774da8'],['旋律谱例','https://tuttifluty.com/recorder/packs/songs-russian/ochi-chyornye/']]},
    {id:'warsaw',title:'华沙歌',ru:'Варшавянка',
      credit:'波兰工人歌曲 · 本站据俄文版曲调编配',length:115,cover:'В',cues:[[0,'低声部伴奏'],[39,'副歌齐奏']],
      question:'华沙的工人歌曲怎么传到了巴塞罗那？',
      story:'波兰社会主义者斯维恩齐茨基写下的歌，后来有了几种不同的政治生命。1900 年刊行的俄文版把进军的号召唱给“劳动人民”。1933 年，巴塞罗那的《土地与自由》刊出同一曲调的新谱，西班牙无政府主义者唱起了《到街垒去》。一首歌能越过国界，唱它的人却未必同意工人应当怎样组织起来。',
      note:'旋律据 1965 年苏联六年级《歌唱》课本第 68、69 页，另写伴奏。第一遍的副歌加入高八度笛声，第二遍转为簧片与圆号音色合奏。录音为本站合成。',
      links:[['波兰歌曲数字馆','https://bibliotekapiosenki.pl/utwory/Warszawianka_(Smialo_podniesmy_sztandar_nasz_w_gore)'],['俄文初期版本','https://ru.wikisource.org/wiki/Варшавянка_(Кржижановский)/1900_(ДО)'],['西班牙工会的版本考','https://cantabria.cnt.es/155/'],['俄文乐谱','https://api.unilibrary.uz/storage/PublisherResourceFile/260060/images/1679563273.pdf#page=69']]},
    {id:'tsar',title:'天佑沙皇',ru:'Боже, Царя храни!',
      credit:'阿列克谢·利沃夫作曲 · 本站器乐编配',length:100,cover:'Б',cues:[[0,'木管独奏主题'],[51,'圆号与簧片合奏']],
      question:'1899 年，里加学生的歌本从哪一页唱起？',
      story:'翻开里加出版的学校歌集《巴扬》第三册，九十首三声部歌曲里排在第一的，就是这首颂歌。谱面要求“庄严地”唱。朱可夫斯基的词把对沙皇的忠诚写成祈祷，利沃夫 1833 年所作的旋律则取代了俄国宫廷早先借用的英国曲调。歌本留下了学校希望学生学会的东西，至于学生心里怎样想，还得另外寻找证词。',
      note:'按 1899 年第二版歌集第 1 页的高声部编写。低音、和声、器乐与速度变化由本站另配，未使用历史唱片。',
      links:[['里加校本原谱','https://www.digar.ee/arhiiv/en/download/211735#page=4'],['曲调沿革','https://www.hymnary.org/tune/russian_hymn_lvov']]},
    {id:'internationale',title:'国际歌',ru:'Интернационал',
      credit:'托斯卡尼尼指挥 · 1944 年影片俄语合唱',length:74,cover:'И',cues:[[0,'合唱第一段'],[36,'听副歌']],
      question:'美国的战时电影里为什么会响起俄语《国际歌》？',
      story:'意大利指挥家托斯卡尼尼为美国战时情报局的影片《万国颂》指挥威尔第的同名作品。他在原作之外加进《国际歌》和美国国歌，让战时盟国的名字通过曲调被听见。影片在 1944 年问世，恰逢苏联改用亚历山德罗夫作曲的新国歌。银幕上代表苏联的歌，与苏联此后在国家典礼上奏响的歌，就在这一年分开了。',
      note:'演出者为 NBC 交响乐团与威斯敏斯特合唱团。美国政府影片原声选段，取自维基共享资源的 MP3 转码，本站调整响度并重编码。下方另附红旗歌舞团同年录制苏联新国歌的馆藏记录。',
      links:[['影片原声与公版说明','https://commons.wikimedia.org/wiki/File:Toscanini_-_The_Internationale_(Russian_version,_1944).flac'],['影片背景','https://www.bpb.de/mediathek/reihen/504870/toscanini-hymn-of-the-nations-1944/'],['1944 年红旗歌舞团唱片档案','https://www.prlib.ru/item/1947122']]}
  ]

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
  let index=0, mode=0, intended=false, hidden=false, loaded=false, position=0, level=.48
  const audio=new Audio()
  audio.preload='none'
  const box=document.createElement('dialog')
  box.className='gram'
  box.setAttribute('aria-labelledby','gramTitle')
  box.innerHTML=`<div class="gramInside">
    <div class="gramHead"><h2 id="gramTitle">唱片机 <span>· ${songs.length} 首</span></h2><button data-tune="hide">收起 ${icon('hide',18)}</button></div>
    <section class="gramNow" aria-label="当前曲目">
      <div class="gramDisc" aria-hidden="true"></div>
      <div aria-live="polite" aria-atomic="true"><h3></h3><p lang="ru"></p><p class="gramCredit"></p></div>
    </section>
    <div class="gramSeek"><span>0:00</span><input type="range" aria-label="播放进度" min="0" step="1" value="0"><span></span></div>
    <div class="gramTransport">${key('prev','上一首',22)}${key('play','播放',22)}${key('next','下一首',22)}</div>
    <div class="gramSettings"><button data-tune="mode">${icon('loop',17)}<span></span></button>
      <div class="gramVolume">${key('speaker','静音',18)}<input type="range" min="0" max="100" value="48" aria-label="音乐音量"></div>
    </div>
    <p class="gramError" role="status"></p>
    <details class="gramStory"><summary></summary><p></p><div class="gramCues"></div><p></p><div class="gramLinks"></div></details>
    <div class="gramList" role="group" aria-label="选曲">${songs.map((s,i)=>`<button data-song="${i}"><span>${String(i+1).padStart(2,'0')}</span><span>${s.title}</span><span>${clock(s.length)}</span></button>`).join('')}</div>
  </div>`
  const mini=document.createElement('aside')
  mini.className='gramMini'
  mini.hidden=true
  mini.setAttribute('aria-label','正在播放')
  mini.innerHTML=`<button data-tune="expand" title="展开音乐"><i aria-hidden="true"><b></b><b></b><b></b></i><span></span></button>${key('pause','暂停音乐',16)}${key('close','隐藏播放条，继续播放',16)}`
  document.body.append(mini)
  const el=s=>box.querySelector(s)
  const range=el('.gramSeek input')
  const levelBar=el('.gramVolume input')
  const play=el('[data-tune="play"]')
  const speaker=el('[data-tune="speaker"]')
  const error=el('.gramError')
  const showSong=()=>{
    const s=songs[index]
    el('.gramDisc').textContent=s.cover
    el('h3').textContent=s.title
    el('[lang="ru"]').textContent=s.ru
    el('.gramCredit').textContent=s.credit
    el('summary').textContent=s.question
    el('.gramStory p').textContent=s.story
    el('.gramStory p:last-of-type').textContent=s.note
    el('.gramCues').innerHTML=s.cues.map(([sec,label])=>`<button type="button" data-seconds="${sec}" aria-label="从 ${clock(sec)} 播放，${label}">${icon('play',13)} ${clock(sec)}　${label}</button>`).join('')
    el('.gramLinks').innerHTML=s.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noreferrer noopener">${label} ${icon('arrow',15)}</a>`).join('')
    mini.querySelector('span').textContent=s.title
    mini.querySelector('[data-tune="expand"]').setAttribute('aria-label','展开音乐，'+s.title)
    box.querySelectorAll('[data-song]').forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===index))
    })
    error.textContent=''
    refreshTime()
  }
  function refreshTime(){
    const d=loaded&&isFinite(audio.duration)?audio.duration:songs[index].length
    const t=loaded?audio.currentTime:position
    range.max=Math.ceil(d)
    range.value=Math.floor(t)
    range.setAttribute('aria-valuetext',clock(t)+'，共 '+clock(Math.round(d)))
    range.style.setProperty('--gram-fill',Math.min(100,t/d*100)+'%')
    el('.gramSeek span').textContent=clock(t)
    el('.gramSeek span:last-child').textContent=clock(Math.round(d))
  }
  function headers(){
    const playing=!audio.paused&&!audio.ended
    for(const b of document.querySelectorAll('[data-action="music"]')){
      b.classList.toggle('playing',playing)
      b.classList.toggle('played',playing)
      b.setAttribute('aria-label',playing?'正在播放，'+songs[index].title+'，打开音乐':'打开唱片机')
    }
  }
  function paint(){
    const playing=!audio.paused&&!audio.ended
    const on=playing||intended
    play.setAttribute('aria-label',on?'暂停':'播放')
    play.title=on?'暂停':'播放'
    play.innerHTML=icon(on?'pause':'play',22)
    box.classList.toggle('isPlaying',playing)
    mini.hidden=!playing||box.open||hidden
    headers()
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
  function open(target){
    if(typeof target==='string')target=songs.findIndex(song=>song.id===target)
    if(Number.isInteger(target)&&songs[target]&&target!==index)select(target,false)
    hidden=false
    if(!box.isConnected)document.body.append(box)
    if(!box.open)box.showModal()
    box.scrollTop=0
    play.focus({preventScroll:true})
    paint()
  }
  function pause(){
    intended=false
    audio.pause()
    paint()
  }
  function select(i,resume){
    if(i===index)return
    pause()
    loaded=false
    position=0
    audio.removeAttribute('src')
    audio.load()
    index=i
    showSong()
    if(resume)start()
  }
  function start(){
    error.textContent=''
    if(!loaded||audio.error){
      audio.src='assets/music/'+songs[index].id+'.mp3'
      loaded=true
      if(position)audio.currentTime=position
    }else if(audio.ended)audio.currentTime=0
    intended=true
    const song=index
    audio.play().catch(err=>{
      if(err.name==='AbortError'||!intended||index!==song)return
      fail(err.name==='NotAllowedError'?'浏览器需要你再按一次播放。':'未能播放。请检查是否已完整解压音乐文件，或选另一首。')
    })
    paint()
  }
  function fail(message){
    pause()
    error.textContent=message
  }
  audio.addEventListener('error',()=>{
    if(loaded&&audio.error)fail('音乐文件无法打开。请检查离线包是否已完整解压。')
  })
  audio.addEventListener('playing',()=>{intended=false;paint()})
  audio.addEventListener('pause',()=>{if(audio.paused){intended=false;paint()}})
  audio.addEventListener('ended',()=>{
    if(mode===2)select((index+1)%songs.length,true)
    else if(mode===1)start()
    else{position=0;audio.currentTime=0;paint()}
  })
  audio.addEventListener('loadedmetadata',refreshTime)
  audio.addEventListener('timeupdate',refreshTime)
  audio.addEventListener('volumechange',levelText)
  range.addEventListener('input',()=>{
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
  })
  if(audio.volume!==level)audio.volume=level
  if(Math.abs(audio.volume-level)>.01){
    levelBar.hidden=true
    levelBar.insertAdjacentHTML('afterend','<span>用设备调音量</span>')
  }
  function action(e){
    if(e.target===box){box.close();return}
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-seconds')){
      position=+b.dataset.seconds
      if(loaded)audio.currentTime=position
      if(audio.paused)start()
      refreshTime();return
    }
    if(b.hasAttribute('data-song')){
      select(+b.dataset.song,!audio.paused)
      if(box.scrollTop>0){box.scrollTop=0;play.focus({preventScroll:true})}
      return
    }
    switch(b.dataset.tune){
      case 'hide':box.close();break
      case 'expand':open();break
      case 'close':hidden=true;paint();break
      case 'mode':mode=(mode+1)%modes.length;modeText();break
      case 'speaker':
        if(audio.muted||!audio.volume){audio.muted=false;audio.volume=level}
        else audio.muted=true
        levelText();break
      case 'play':if(!audio.paused||intended)pause();else start();break
      case 'pause':pause();break
      case 'prev':select((index+songs.length-1)%songs.length,!audio.paused);break
      case 'next':select((index+1)%songs.length,!audio.paused);break
    }
  }
  let fold
  function foldOnRead(){
    if(!mini.hidden&&!mini.matches(':focus-within')&&matchMedia('(max-width:1170px)').matches){
      hidden=true
      mini.hidden=true
    }
  }
  addEventListener('scroll',foldOnRead,{passive:true})
  box.addEventListener('close',()=>{
    if(box.open)return
    box.remove()
    paint()
    clearTimeout(fold)
    if(!mini.hidden)fold=setTimeout(foldOnRead,4800)
  })
  el('.gramStory').addEventListener('toggle',e=>{
    if(e.target.open&&box.open)el('.gramStory').scrollIntoView({block:'nearest'})
  })
  box.addEventListener('click',action)
  box.addEventListener('keydown',e=>e.stopPropagation())
  mini.addEventListener('click',action)
  addEventListener('pagehide',()=>{pause();if(box.open)box.close()})
  addEventListener('hashchange',()=>{if(box.open)box.close();headers();foldOnRead()})
  const changed=new MutationObserver(headers)
  for(const area of document.querySelectorAll('#header,#panel,#readDock'))changed.observe(area,{childList:true,subtree:true})
  const main=document.getElementById('main')
  if(main)changed.observe(main,{childList:true})
  showSong()
  modeText()
  levelText()
  headers()
  window.historyMusic={open,songs}
  window.dispatchEvent(new Event('historymusicready'))
})()
