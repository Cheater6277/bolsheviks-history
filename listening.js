;(()=>{
  const escape=v=>String(v).replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const names={roosevelt:'罗斯福',hirohito:'裕仁',lenin:'列宁',trotsky:'托洛茨基',kerensky:'克伦斯基',stalin:'斯大林',zhukov:'朱可夫',kollontai:'柯伦泰',krupskaya:'克鲁普斯卡娅',bukharin:'布哈林'}
  const filter=(kind,id)=>(window.HISTORY_VOICES||[]).filter(v=>kind==='archive'||(kind==='person'?v.person===id:kind==='chapter'?v.chapters.includes(+id):v.world?.includes(id)))
  const out=(url,label)=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`
  function record(v){
    const title=names[v.person]&&!v.title.includes(names[v.person])?names[v.person]+' · '+v.title:v.title
    return `<details class="soundReel" data-reel="${escape(v.id)}">
      <summary><i aria-hidden="true"></i><span><time>${escape(v.date)}　/　${v.src?'站内原声 · '+Math.round(v.length)+' 秒':'馆藏与节目'}</time><b>${escape(title)}</b></span></summary>
      <div class="reelBody">
       ${v.src?`<audio controls preload="none" src="${escape((document.body.dataset.bookRoot||'')+v.src)}" aria-label="${escape(title)}"></audio>`:out(v.url,'前往原站收听')}
       ${v.ru?`<div class="reelTranscript"><span lang="${v.lang||'ru'}">${escape(v.ru)}</span>${escape(v.zh)}</div>`:''}
       <div>${escape(v.context)}</div>
       <small>${escape(v.credit)}</small>
       <div>${out(v.url,'录音出处')} ${v.document?out(v.document[1],v.document[0]):''} ${v.license?out(v.license,'使用说明'):''}</div>
      </div>
    </details>`
  }
  function songInfo(track){
    const take=window.VOCAL_EDITIONS[track.id]
    const s=window.historyMusic?.defaultTrack({...track,...take})||
      (window.INSTRUMENTAL_FIRST.includes(track.id)?track:{...track,...take})
    const label=s.vocal||(s.piano?'钢琴':s.accordion?'手风琴':take?'器乐与原声':'')
    return `<i aria-hidden="true">▶</i><span>${escape(s.title)}<small>${escape(s.year)}${label?' · '+escape(label):''}</small></span><em>${Math.floor(s.length/60)}:${String(s.length%60).padStart(2,'0')}</em>`
  }
  function updateTracks(){
    for(const row of document.querySelectorAll('.chapterRecords button[data-hear]')){
      const track=window.SONGBOOK.find(s=>s.id===row.dataset.hear)
      if(track)row.innerHTML=songInfo(track)
    }
  }
  addEventListener('historymusicready',updateTracks)
  addEventListener('musiceditionchange',updateTracks)
  function render(kind,id,omit=[]){
    const items=filter(kind,id).filter(v=>!omit.includes(v.id))
    const audio=items.length?`<div class="recordCabinet" data-place="recordings"><div class="reelTitle">历史原声　/　${String(items.length).padStart(2,'0')} 段</div>${items.map(record).join('')}</div>`:''
    if(kind!=='chapter'&&kind!=='world')return audio
    const listening=kind==='world'?(id==='china-japan'?['great-wall','front','youth']:
      id==='fascism-spain'?['front','barricadas','bella']:id==='united-states'?['gdr','front','youth']:['front','bella','youth']):{
      2:['comrades'],3:['comrades','yablochko'],4:['red-army','yablochko'],
      5:['red-army','shchors','horses','tachanka'],6:['river'],7:['comrades','smiths'],8:['valleys','river'],
      10:['pioneer-squads','beautiful-future'],12:['stalin-march','fight-goes-on'],14:['youth'],
      16:['smiths'],17:['enthusiasts','smiths'],19:['smiths','enthusiasts'],22:['enthusiasts','eh'],23:['homeland'],
      25:['stalin-march'],26:['tankers','tomorrow'],27:['front','tankers','tomorrow'],28:['tomorrow'],29:['sacred','moscow'],
      30:['moscow','legend'],31:['enthusiasts','artillery'],32:['nightingales','blue-scarf'],33:['guard','bella'],
      34:['legend','artillery'],35:['nightingales','anthem'],36:['victory','people-army','nightingales']
    }[id]

    if(!listening)return audio
    const rows=listening.map(k=>window.SONGBOOK.find(s=>s.id===k)).filter(Boolean).map(s=>
      `<button type="button" data-hear="${s.id}">${songInfo(s)}</button>`)
    return audio+`<div class="chapterRecords"><div class="reelTitle">本章选听　/　创作与流传年代</div>${rows.join('')}</div>`
  }
  let current=null,wasPlaying=false
  const isRecord=el=>el?.matches?.('.soundReel audio')
  function finish(resume){
    const el=current,play=wasPlaying
    current=null
    wasPlaying=false
    el?.pause()
    el?.closest('.soundReel')?.classList.remove('onAir')
    if(play&&resume)window.historyMusic?.resumeAfterVoice()
  }
  document.addEventListener('play',e=>{
    const el=e.target
    if(!isRecord(el)||el.paused)return
    const playing=wasPlaying||window.historyMusic?.state.intent==='playing'
    if(current!==el)finish(false)
    current=el
    wasPlaying=playing
    el.closest('.soundReel').classList.add('onAir')
    window.historyMusic?.pauseForVoice()
  },true)
  document.addEventListener('pause',e=>{
    if(current===e.target&&current.paused){
      current.closest('.soundReel').classList.remove('onAir')
      if(current.ended)finish(true)
    }
  },true)
  document.addEventListener('ended',e=>{if(current===e.target)finish(true)},true)
  document.addEventListener('error',e=>{
    if(!isRecord(e.target))return
    if(current===e.target)finish(true)
    e.target.replaceWith('这段声音暂时无法播放，可访问下方的录音出处。')
  },true)
  document.addEventListener('toggle',e=>{
    if(current&&e.target===current.closest('.soundReel')&&!e.target.open)finish(true)
  },true)
  document.addEventListener('click',e=>{
    if(e.target.closest('.soundReel a,.gramStory a:not([download])')){
      finish(false)
      window.historyMusic?.pauseForVoice()
    }
  })
  addEventListener('hashchange',()=>finish(true))
  addEventListener('pagehide',()=>finish(false))
  window.historyVoices={filter,render,excerpt:id=>{
    const v=window.HISTORY_VOICES.find(r=>r.id===id)
    return v?'<div class="recordCabinet inStory">'+record(v)+'</div>':''
  },stop:()=>finish(false),release:()=>finish(true)}
})()
