// Render the selected studio scores with a new accordion part.
// Node + FFmpeg + FreePats Button Accordion HN. See notes/手风琴.md.
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const scratch='tmp/accordion'
const library=process.env.ACCORDION_SAMPLES||scratch+'/button-accordion-HN-2024-03-29'
const dest=process.env.RENDER_DIR||'assets/accordion'
process.env.PCM_CACHE=scratch
const {sr,keys,clamp}=require('./studio.cjs')

// One step is an eighth. Each row of the left hand can repeat, with a
// separate cadence. R V T = root, fifth and third bass buttons. c = chord,
// + = bass and chord together, _ = hold, . = lift. The original harmonies
// move under these rhythms, including mid-bar dominant changes.
// Additional registrations use ONLY existing local score events. The paired
// numbers control the lower reed and the bellows for each existing section.
const register=(title,score,style,...layers)=>({title,score,style,
  parts:layers.map(([low,gain])=>['',0,low,gain])})
const settings={
  minka:register('哥萨克与姑娘','minka','slow',[0,.9],[.16,1],[.42,.96]),
  guard:register('青年近卫军','reader-songs','pickup',[.09,.86],[.31,1],[0,.81],[.51,1.03]),
  warsaw:register('华沙歌','arrange','march',[0,.87],[.35,.98],[.12,.92],[.52,1.02]),
  shchors:register('肖尔斯之歌','civil-offline','march',[.03,.88],[.38,1]),
  victory:register('胜利日','war-offline','lift',[.12,.96],[.32,1.06]),
  tachanka:register('搭枪卡','civil-offline','run',[0,.9],[.37,1]),
  boat:register('伏尔加纤夫歌','arrange','slow',[.43,.81],[.03,.99],[.46,1.05]),
  comrades:register('同志们勇敢地前进','civil','march',[0,.86],[.23,.94],[.07,.98],[.46,1.05]),
  smiths:register('我们是铁匠','civil','run',[.14,.84],[.31,.94],[0,.96],[.19,1],[.44,1.02]),
  tsar:register('天佑沙皇','arrange','slow',[.09,.86],[.35,1]),
  front:register('统一战线之歌','reader-songs','pickup',[0,.9],[.36,1]),
  moscow:register('莫斯科保卫者之歌','reader-songs','march',[.16,.94],[.42,1.02]),
  legend:register('无敌与传奇','civil','march',[.32,.96],[0,.83],[.24,.94],[.11,.9],[.38,1],[.02,.87],[.5,1.03]),
  birch:{
    title:'田野里有一棵白桦树',score:'arrange',
    parts:[
      ['R_c_ R_R_ R_c_ V_c_ R_R_ R_c. R_c_ R_R_ R_c_ R_c. R_R_ R_+_',0,0,.85],
      ['RcVc RcRc RcRc RcVc RcRc RcR. RcVc RcRc RcRc VcRc RcRc Rc+_',0,.17,1],
      ['RcVc RcRc RcRc RcVc RcRc RcR. RcVc RcRc RcRc RcVc RcRc Rc+_',0,.43,1.08],
      ['R_c_ R_R_ R_+_ R_c_ R_R_ R_+_ R_c_ R_R_ R_+_ V_c_ R_R_ R_+_',0,.27,.94]
    ]
  },
  pedlars:{
    title:'货郎',score:'arrange',
    parts:[
      ['R_c. V_c. R_c. V_c. R_c. V_c. TcR. +_..',0,.05,.94],
      ['RcVc RcVc RcVc VcRc RcVc RcVc RcVc +.c.',0,.36,1.02],
      ['R_c_ V_c_ R_c_ R_c_ R_c_ R_c_ R_c_ V_.. R_c_ V_c_ R_c_ R_c_ R_c_ RcRc V_c.',-12,0,.77],
      ['RcVc VcRc RcVc VcRc RcVc VcRc RcVc +.c.',0,.49,1.1]
    ]
  },
  eyes:{
    title:'黑眼睛',score:'arrange',
    parts:[
      ['....R_c_ V_c_+___ R_c_V_c_ R___V_c_ R_c_R___ V_c_R_.. R_c_V_c_ R_c_R_c_ V_c_R___ ....R_c_ V_c_+___ R_c_+___',-12,0,.78],
      ['R_c_V_c_ R_c.Vc.c Rc.cV_c_ R_c_V_c_ R_c_R_c_ R_c_R_c. Rc.cV_c_ R_c_R_c_ V_c_R_c_ R_c_V_c_ R_c.Vc.c R_c_+__.',0,.04,1.02],
      ['R___V_c_ T_c_+___ R_c_V_c_ R___R_c_ R_c_R___ V_c_R_.. R_c_V_c_ R_c_R_c_ V_c_R___ R___V_c_ R_c_+___ R_c_+___',0,.53,.95]
    ]
  },
  bella:{
    title:'啊，朋友再见',score:'reader-songs',
    parts:[
      ['.... R_c. V_.. R_c. V_c. R_c. V_c. R_c. RcVc R_c. V_c. R_c. V_c. R_c. V_c. +__.',0,0,.85],
      ['RcVc VcRc RcVc VcRc RcVc VcRc RcVc +.c.',0,.15,.98],
      ['.... RcV. .... VcR. RcVc VcRc RcVc R_c. RcVc R_c. VcRc R_c. VcRc R_c. VcRc +_..',12,0,.85],
      ['RcVc VcRc RcVc VcRc RcVc VcRc RcVc +_c.',0,.53,1.08],
      ['.... R_c. .... V_c. R_c. V_c. R_c. +__. R_c. R_c_ V_c_ R_c_ V_c_ R_c_ V_c_ +___',-12,0,.82]
    ]
  },
  yablochko:{
    title:'小苹果',score:'civil',
    parts:[
      ['R_c. R_c. R_c. R_c. R_c. R_c. R_R_ R_R_ R_c. R_c. R_c. +_..',0,0,.86],
      ['RcVc RcVc RcVc RcVc RcVc RcVc RcRc RcRc RcVc RcVc RcVc +_c.',0,.23,.94],
      ['RcVc RcVc RcVc RcV. RcVc RcVc RcRc RcRc RcVc RcVc RcVc +.c.',-12,0,.95],
      ['RcVc RcVc RcVc +.c. RcVc RcVc RcRc RcRc RcVc RcVc RcVc +.c.',0,.19,1],
      ['RcVc RcVc RcVc +.c. RcVc RcVc RcRc RcRc RcVc RcVc RcVc +___',0,.55,1.11]
    ]
  },
  river:{
    title:'远在小河对岸',score:'civil',
    parts:[
      ['R__c__ R_c___ R_c_c_ R___R_',0,.11,.8],
      ['R_c_c_ R_c_c. V_c_c_ R_c_c_',0,.35,1],
      ['R_c_c_ R_c_c_ R_c___ R_c_c_',0,.19,.94]
    ]
  },
  'red-army':{
    title:'红军最强大',score:'civil',
    parts:[
      ['R_c_V_c. R_c_R_c_ R_R_R_c. R_R_+_..',0,.31,.98],
      ['R___V_c. R_c_R_c_ R_R_R_c. R_R_+_..',0,0,.82],
      ['R_c_V_c. R_c_R_c_ R_R_R_c. R_R_+_..',0,.67,1.09]
    ]
  },
  nightingales:{
    title:'夜莺',score:'war-offline',
    parts:[
      ['.... R___c___ V___c___ R___c_c_ R_c___..',0,.07,.82],
      ['R_c_V___ R___c_c_ R_c_V_c_ R___c___ R_c_V___ R_c_V_c_ +_______',0,.34,.98]
    ]
  }
}

// Each entry addresses one eighth of the original bar. Short upbeats
// are left exposed. In slower pieces the chord can carry past a bass attack.
function registration(style,p,i,final,chords){
  const size=chords.length
  if(!i&&size===4&&['pickup','lift'].includes(style))return '....'
  let row=style==='slow'?['R___c___','R_c_V___','R___c_c_','R_c_R_c.'][(i+p)%4]:
    style==='run'?['R_c_V_c.','R_c_R_c.','R_c_V_c_','R_c_+_..'][(i+p)%4]:
    style==='lift'?['R_c_V_c.','R_c_R_c_','R___c_c.','R_c_+_..'][i%4]:
    ['R_c_V_c_','R_c_R_c.','R___c_c_','R_c_V_c.','R_c_V_c_','R_c_R_c.','R_c_V_c_','R_c_+_..'][(i+2*p)%8]
  if(p===0&&i%4===0&&style!=='run')row='R___c_..'
  if(final)row='+_______'
  return [...row.slice(0,size)].map((key,j)=>
    j&&chords[j]!==chords[j-1]?(key==='_'||key==='.'?'c':key==='V'?'R':key):key).join('')
}

function pattern(id,p,i,last,final){
  const part=settings[id].parts[p], row=part[0].split(' ')
  if(id==='birch')return row[i]
  if(final&&id!=='eyes')return id==='river'?'+___..':id==='red-army'?'+_____..':
    id==='nightingales'?'+_______':'+___'
  if(id==='river'){
    if(!i)return '..'
    if(last)return '+___..'
    if(i===4||i===8||i===16)return p?'R_c_R_':'R___R_'
    if(i===15||i===23)return 'R_+___'
    return row[(i-1)%row.length]
  }
  if(id==='red-army'&&i>=8){
    const refrain=['R_c_V_c.','R_c_V_c.','R_c_R_c.','R_c_V_c.','R_c_V_c.','R_c_V_c.','R_c_R_c_','+__...c.']
    if(last)return '+____...'
    if(p===1&&i<16)return i%8===7?'+___....':'R___c_c.'
    if(p===2&&i>=16)return i%8===6?'RcVcRcVc':'RcVcR_c.'
    return refrain[i%8]
  }
  return row[i%row.length]
}


// Additional right-hand notes, entered under selected calls and answers.
// A dot leaves the melody unaccompanied. Entries refer to attacks in a bar.
const harmony={
  birch:{
    0:'G4 G4 G4 G4',1:'E4 E4 E4 E4',2:'D#4 B3',
    3:'G4 G4 B4 G4',4:'F#4 D4 E4 E4',5:'D#4 B3',
    6:'D#4 E4',7:'E4 E4 E4',8:'D#4 B3',9:'D#4 E4',10:'F#4 G4 E4 E4',11:'D#4 B3'
  },
  pedlars:{
    8:'E4 A4',9:'C5 B4 A4',10:'G4 E4',11:'G4 F#4 E4',
    12:'D#4 D#4 E4',13:'F#4 F#4',14:'E4 B3',15:'B3'
  },
  eyes:{3:'G4 B4 B4 .',5:'D#5 B4 B4',6:'B4 E5 E5 .',8:'D#5 B4 G4',11:'D#4 B3 B3'},
  bella:{7:'F4 F4',8:'F#4 F#4 E4 F#4',9:'G4 G4',10:'G4 F4 D4',11:'. F4',13:'C#4 E4',14:'C#4 D4',15:'A3'},
  yablochko:{
    0:'Bb4 Bb4 Bb4',1:'F4 G4 A4 F4',2:'G4 D4 Bb4',3:'F4 E4 D4',
    8:'G4 G4 G4',9:'F4 F4 F4 F4',10:'E4 E4 E4',11:'A4 F4'
  },
  river:{
    1:'B3 B3 D4',2:'E4 E4 F#4',3:'F#4 E4 D#4',4:'B3 . G#4',5:'E4 E4 A4',6:'A4 A4 G4',
    7:'B4 G4',8:'. . G#4',9:'E4 C4 E4',10:'C5 A4 G4',11:'G4 B3 E4',12:'G4 F#4 G4',
    13:'A4 G4 D4',14:'F#4 E4 D#4',15:'D#4 B3',17:'E4 C4 E4',18:'C5 A4 G4',
    19:'G4 B3 E4',20:'G4 F#4 G4',21:'A4 G4 D4',22:'F#4 E4 D#4',23:'D#4 B3'
  },
  'red-army':{
    8:'F#4 F#4 F#4 F#4 E4 F#4',9:'G4 G4 G4 F#4 G4',10:'A4 C4 C5 C5',11:'Bb4 Bb4 A4 Bb4',
    12:'C5 . G4 G4 G4',13:'Bb4 D4 G4 F#4 D4',14:'F#4 F#4 G4 Bb4',15:'D4'
  },
  nightingales:{0:'C5 A4',1:'Bb4 F4 Bb4',2:'C5 Eb5 Db5 C5',3:'F4 F4',4:'Db4 Bb3',5:'A3 . A3',6:'F4'}
}
function countermelody(id,p,i,n){
  let gain=.42
  switch(id){
    case 'birch':if(p!==3&&!(p===1&&i>=6))return;break
    case 'pedlars':if(p!==3)return;break
    case 'eyes':if(p!==2)return;break
    case 'bella':if(p!==1&&p!==3)return;break
    case 'yablochko':if(p!==3&&!(p===4&&i>=8))return;break
    case 'river':if(p!==2&&!(p===0&&i>=17))return;gain=p===2?.47:.31;break
    case 'red-army':if(i<8||p===1&&i<16||p===0&&i<16)return;i=8+i%8;break
    case 'nightingales':if(!p)return;gain=.34;break
  }
  const pitch=harmony[id]?.[i]?.split(' ')[n]
  if(pitch&&pitch!=='.')return {midi:keys(pitch),gain}
}

// Capture only the score declarations. Other arrangements use the same
// files, so do not invoke their studio mixer or replace existing outputs.
function readScores(){
  const ensemble=require('./ensemble.cjs'), render=ensemble.render
  try{
    ensemble.render=(id,score)=>{
      const song=settings[id]
      if(!song)return
      song.sections=[]
      score((text,bpm)=>song.sections.push({bars:text.trim().split(/\r?\n/).filter(s=>s.trim()),bpm}))
    }
    for(const name of new Set(Object.values(settings).map(s=>s.score)))require('./'+name+'.cjs')
  }finally{ensemble.render=render}
}
function parse(row){
  const [head,...tokens]=row.trim().split(/\s+/)
  const notes=tokens.map(token=>{
    const [pitch,d='1']=token.split('/')
    return {beats:+d,midi:pitch==='-'?null:keys(pitch.replace('~','')),tie:pitch.endsWith('~')}
  })
  const size=notes.reduce((sum,n)=>sum+n.beats,0)
  const changes=head.split(','), chords=[]
  for(const item of changes){
    const [name,count]=item.split(':'),m=name.match(/^([A-G][b#]?)(m6|m|dim|7)?$/)
    if(!m){
      const shape=require('./ensemble.cjs').chord[name]
      assert(shape,'Unsupported chord '+item)
      const [root,fifth,...pitches]=shape.split(' ').map(keys)
      const chord={root,fifth,third:pitches[1],pitches}
      for(let j=0;j<(+count||size/changes.length);j++)chords.push(chord)
      continue
    }
    const root=keys(m[1]+'2'), third=root+(['m','dim','m6'].includes(m[2])?3:4)
    const fifth=root+(m[2]==='dim'?6:7)
    const pitches=m[2]==='7'?[root,third,root+10]:m[2]==='m6'?[root,third,root+9]:[root,third,fifth]
    const chord={root,third,fifth,pitches}
    for(let j=0;j<(+count||size/changes.length);j++)chords.push(chord)
  }
  assert.equal(chords.length,size)
  return {size,notes,chords}
}

function arrange(id){
  const {sections,parts,style}=settings[id]
  assert.equal(sections.length,parts.length)
  const melody=[],events=[],swells=[]
  let time=.21
  for(const [p,{bars,bpm}] of sections.entries()){
    const [,octave,low,gain]=parts[p]
    const lyric=style==='slow'||['eyes','river','nightingales'].includes(id)||id==='pedlars'&&p===2
    const dance=!lyric&&p>0&&!(id==='bella'&&p===4)
    for(const [i,row] of bars.entries()){
      const {size,notes,chords}=parse(row)
      const last=i===bars.length-1,final=last&&p===parts.length-1
      // Match the small tempo arch and final ritardando in ensemble.cjs.
      const arch=Math.sin(Math.PI*(i+.35)/bars.length)
      const step=30/bpm*(1-.008*arch+.008*Math.cos(i*.82)+(last?(final?.105:.017):0))
      const grid=style?registration(style,p,i,final,chords):pattern(id,p,i,last,final)
      assert.equal(grid.length,size,id+' '+row+' / '+grid)
      const level=gain*(.9+.14*arch)
      swells.push({time,end:time+size*step,bar:i,level,lyric,last,final})
      // The left-hand chord bank occupies a single octave above the bass.
      for(let j=0;j<size;j++){
        const cmd=grid[j]
        if(cmd==='_')assert.equal(chords[j],chords[j-1],id+' held across a chord change in '+row)
        if(cmd==='.'||cmd==='_')continue
        const {root,fifth,third,pitches}=chords[j]
        let length=1
        while(grid[j+length]==='_')length++
        const at=time+j*step+.006*Math.sin(time*3+j)+(cmd==='c'?.011:0)
        const beat=j===0?1.04:cmd==='c'?.91:.96
        const dur=length*step
        const pressed=final?.96:length>2?.9:lyric?.75:dance?.61:.69
        const bassNote=cmd==='V'?fifth:cmd==='T'?third:root
        if(cmd!=='c'){
          const midi=34+(bassNote-22)%12
          events.push({at,midi,dur:dur*pressed,gain:.515*beat,role:'bass'})
          events.push({at:at+.004,midi:midi+12,dur:dur*pressed*.98,gain:.285*beat,role:'bass'})
        }
        if(cmd==='c'||cmd==='+'){
          const amp=(lyric?.197:.205)*beat*(cmd==='+'?.93:1)
          for(const note of pitches)events.push({
            at:at+.003*Math.cos(note),midi:48+note%12,
            dur:dur*(final?.95:lyric?.79:length>1?.75:.56),gain:amp,role:'chord'
          })
        }
      }
      let pos=0
      for(const [k,n] of notes.entries()){
        const dur=n.beats*step,prior=melody.at(-1)
        if(prior?.tie){
          assert.equal(prior.pitch,n.midi)
          prior.dur+=dur
          prior.tie=n.tie
        }else if(n.midi!==null){
          const at=time+pos*step
          const pair=countermelody(id,p,i,k)
          const accent=(pos===0?1.06:pos%2===0?1:.94)*(n.beats<1?.91:1)
          melody.push({at,dur,midi:n.midi+octave,pitch:n.midi,pair,low,lyric,dance,accent,tie:n.tie})
        }
        pos+=n.beats
      }
      time+=size*step
    }
  }
  assert(!melody.at(-1).tie)
  for(const [j,n] of melody.entries()){
    const next=melody[j+1], repeated=next&&n.midi===next.midi
    const breath=!next||next.at-n.at-n.dur>.1
    const touch=.006*Math.sin(j*1.53)+.005*Math.cos(j*.31)
    const at=n.at+touch
    const gap=breath?.108:repeated?.084:n.dance?.053:n.lyric?.01:.027
    const dur=n.dur-Math.min(gap,n.dur*(repeated?.23:.17))
    const gain=n.accent*(1+.039*Math.cos(j*2.31))/Math.sqrt(1+n.low*n.low*.8)
    events.push({at,midi:n.midi,dur,gain,role:'tune',lyric:n.lyric})
    if(n.low)events.push({at:at+.003,midi:n.midi-12,dur,gain:gain*n.low,role:'low'})
    if(n.pair)events.push({at:at+.006,midi:n.pair.midi,dur:dur*.985,gain:gain*n.pair.gain,role:'pair'})
  }
  return {events,time,melody,swells}
}

// Sample processing. Each key has two reeds already beating against each
// other. Centre their measured fundamentals, keeping their separation.
const centres={47:20,50:22,54:10,55:24,57:18,59:17,60:16,62:23,64:18,66:15,67:18,69:16,71:17,72:20,74:16,76:19,79:9}
function samples(){
  const bank=[]
  const sfz=fs.readFileSync(path.join(library,'PRESET Button Accordion HN tuned.sfz'),'utf8')
  for(const [,file,key,from,to] of sfz.matchAll(/sample=(.+?flac) pitch_keycenter=(\d+).*?\s+loop_start=(\d+) loop_end=(\d+)/g)){
    const bytes=execFileSync('ffmpeg',['-nostdin','-v','error','-i',path.join(library,file),'-ac','1','-ar',String(sr),'-f','f32le','pipe:1'])
    const pcm=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
    const start=+from,end=+to+1
    assert(pcm.length>=end&&start>8192&&centres[key])
    // Smooth the large level differences between keys and tame, without
    // flattening, the natural pulsation of the two treble reeds.
    const integral=new Float64Array(end+1)
    for(let i=0;i<end;i++)integral[i+1]=integral[i]+pcm[i]**2
    const rms=Math.sqrt((integral[end]-integral[5200])/(end-5200))
    assert(rms>.01)
    for(let i=0;i<end;i++){
      const a=Math.max(0,i-1650),b=Math.min(end,i+1650)
      const local=Math.sqrt((integral[b]-integral[a])/(b-a))
      pcm[i]*=clamp((rms/local)**.35,.78,1.22)/rms
    }
    // The SFZ end is inclusive. Blend into the run-up to the loop, so
    // its length stays an integer number of the original periods.
    for(let i=0;i<320;i++){
      const a=.5-.5*Math.cos(Math.PI*i/320)
      pcm[end-320+i]=pcm[end-320+i]*(1-a)+pcm[start-320+i]*a
    }
    bank.push({key:+key,pcm,start,end})
  }
  assert.equal(bank.length,17)
  return bank
}

function reed(out,ev,bank,index){
  const {role,midi,at,dur,gain,lyric}=ev
  const right=role==='tune'||role==='low'||role==='pair',bass=role==='bass'
  const variation=Math.sin(2.213*index+midi*.43)
  const choice=bank.reduce((a,b)=>Math.abs(a.key-midi)<=Math.abs(b.key-midi)?a:b)
  const {key,pcm,start,end}=choice
  const speed=2**((100*(midi-key)-centres[key]+variation*1.6)/1200)
  const pan=(right?.135:-.24)+.031*Math.cos(midi)
  const level=gain*(midi>=72?.965:1)*(1+variation*.03)
  const left=level*Math.sqrt(1-pan),rightLevel=level*Math.sqrt(1+pan)
  const pre=Math.min(dur*.21,lyric?.039:bass?.031:.023)
  const attack=Math.min(dur*.46,pre+(lyric?.032:bass?.023:.015))
  const release=Math.min(dur*.64,lyric?.103:bass?.082:.063)
  const first=Math.round((at-pre)*sr),length=Math.round((dur+pre+release)*sr)
  // Vary where the valve opens into a sample to separate repeated notes.
  let pos=(right&&dur>.33?1580:3680)+variation*(right?1080:1760)
  const colour=right?role==='low'?.46:lyric?.47:.61:bass?.25:.35
  let lowpass=0
  for(let j=0;j<length;j++){
    if(pos>=end)pos-=end-start
    const k=Math.floor(pos),next=k+1===end?start:k+1
    const wave=pcm[k]+(pcm[next]-pcm[k])*(pos-k)
    lowpass+=colour*(wave-lowpass)
    const edge=Math.min(1,j/(attack*sr),(length-j)/(release*sr))
    const phase=j/length
    const contour=right?
      1+(lyric?.25:.095)*Math.sin(Math.PI*phase)-.135*phase:
      1.08-.25*phase
    const a=lowpass*edge*edge*(3-2*edge)*contour
    const dst=2*(first+j)
    out[dst]+=left*a
    out[dst+1]+=rightLevel*a
    pos+=speed
  }
}

function bellows(out,swells){
  let pressure=0
  for(const {time,end,bar,level,lyric,last,final} of swells){
    const start=Math.round((time-.055)*sr),stop=Math.round((end-.055)*sr)
    for(let i=start;i<stop;i++){
      const p=(i-start)/(stop-start),x=bar+p
      const breath=(bar%4+p)/4
      const phrase=.80+.25*Math.sin(Math.PI*breath)
      const pulse=lyric?.055:.076
      const push=1+pulse*Math.cos(2*Math.PI*(p-.07))+.027*Math.cos(4*Math.PI*p)
      const taper=final?1-.36*p*p:last?1-.14*p:1
      pressure+=.001*(level*phrase*push*taper*(1+.038*Math.sin(x*4.8))-pressure)
      out[2*i]*=pressure
      out[2*i+1]*=pressure
    }
  }
  // Let the last key release before the room dies away.
  for(let i=Math.round((swells.at(-1).end-.055)*sr);i<out.length/2;i++){
    out[2*i]*=pressure
    out[2*i+1]*=pressure
  }
}

// Short stereo room. Different return lengths on either side and two
// all-pass diffusers keep the soft tail out of the way of fast attacks.
function room(out){
  const wet=new Float32Array(out.length)
  for(const [k,delay] of [1193,1471,1627,1867,2017,2251,2411,2633,2851,3109].entries()){
    const line=new Float32Array(delay)
    let p=0,w=0
    for(let i=0;i<out.length;i+=2){
      const tap=line[p]
      w+=.37*(tap-w)
      line[p]=.5*(out[i]+out[i+1])+.64*w
      wet[i+(k%2)]+=.059*tap
      if(++p===delay)p=0
    }
  }
  for(const [channel,delay] of [[0,293],[1,331],[0,577],[1,547]]){
    const line=new Float32Array(delay)
    let p=0
    for(let i=channel;i<wet.length;i+=2){
      const v=wet[i]+.54*line[p]
      wet[i]=line[p]-.54*v
      line[p]=v
      if(++p===delay)p=0
    }
  }
  let peak=0
  for(let i=0;i<out.length;i++){
    out[i]=(out[i]+wet[i])*Math.min(1,(out.length-i)/(.45*sr))
    peak=Math.max(peak,Math.abs(out[i]))
  }
  assert(peak>.1&&Number.isFinite(peak))
  for(let i=0;i<out.length;i++)out[i]*=.9/peak
}

function render(id,bank){
  const {time,events,swells,melody}=arrange(id)
  const out=new Float32Array(Math.ceil((time+2.3)*sr)*2)
  events.forEach((e,k)=>reed(out,e,bank,k))
  bellows(out,swells)
  room(out)
  const file=path.join(dest,id+'.mp3')
  execFileSync('ffmpeg',['-nostdin','-v','error','-y','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0',
    '-af','highpass=f=39,equalizer=f=2100:t=q:w=1.05:g=-2.3,loudnorm=I=-20.5:TP=-2:LRA=14',
    '-ar',String(sr),'-c:a','libmp3lame','-q:a','3',
    '-metadata','title='+settings[id].title+' · 手风琴版',
    '-metadata','album=布尔什维克 · 手风琴',
    '-metadata','comment=FreePats Button Accordion HN · Jeff Stauffer, michael02022 · CC0 · https://freepats.zenvoid.org/Organ/accordion.html',
    file],{input:Buffer.from(out.buffer)})
  console.log(id,(time+2.3).toFixed(3)+'s',melody.length,'melody notes',events.length,'reeds')
}

readScores()
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(settings)
for(const id of ids)assert(Object.hasOwn(settings,id),'Unknown song '+id)
fs.mkdirSync(dest,{recursive:true})
const bank=samples()
for(const id of ids)render(id,bank)
