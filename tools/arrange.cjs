// Run from the repository root with Node.js and FFmpeg. All tones are generated
// here. Melody sources and the distinction from historical recordings are in notes/听歌说明.md.
'use strict'
const {spawnSync}=require('node:child_process')
const rate=44100, tau=2*Math.PI
let seed=202607
function random(){return ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const pitch=key=>{
  const [,letter,modifier,octave]=key.match(/^([A-G])([#b]?)(\d)$/)
  return (Number(octave)+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[letter]+({'#':1,'':0,b:-1})[modifier]
}
// Relative strengths of partials, attack, release, sustain decay, vibrato depth.
const timbres={
  pluck:[[1,.51,.42,.22,.14,.13,.02,.06],.004,.33,3.1,.0004],
  harp:[[1,.32,.11,.06,.02],.007,.48,2.6,.0003],
  chime:[[1,.27,.04,.16,.06],.006,.83,1.9,0],
  reed:[[1,.29,.44,.12,.12,.08,.06],.049,.1,.21,.002],
  horn:[[1,.66,.45,.12,.04],.058,.18,.24,.001],
  cello:[[1,.54,.34,.14,.09,.04,.03],.092,.22,.19,.0034],
  bass:[[1,.8,.39,.18,.06],.009,.21,2.2,0],
  wind:[[1,.17,.046,.011],.049,.14,.23,.0035]
}
function record(name,compose){
  const events=[]
  let time=.34
  function bar(tempo,draw,beats=4){
    const step=60/tempo
    function add(voice,note,start,length,gain,pan=0){
      if(note==='-')return
      events.push({voice,midi:typeof note==='string'?pitch(note):note,
        at:time+start*step+random()*.011,hold:step*length,gain:gain*(.94+random()*.12),pan})
    }
    function line(voice,notes,gain,pan=0,shift=0){
      let cursor=0
      for(const item of notes.split(/ +/)){
        const [key,span='1']=item.split('/')
        if(key!=='-')add(voice,pitch(key)+shift,cursor,Number(span)*.88,gain*(Number.isInteger(cursor)?1:.89),pan)
        cursor+=Number(span)
      }
      if(Math.abs(cursor-beats)>.001)throw Error('Bad measure '+notes)
    }
    draw(add,line)
    time+=beats*step
  }
  compose(bar)
  const buffer=new Float32Array(Math.ceil(rate*(time+2.45))*2)
  for(const {voice,midi,at,hold,gain,pan} of events){
    const [partials,attack,release,decay,vibrato]=timbres[voice]
    const f=440*2**((midi-69)/12)*(1+.0016*(random()-.5))
    const drift=random()*tau
    const start=Math.round(at*rate)
    const left=gain*Math.sqrt((1-pan)*.5),right=gain*Math.sqrt((1+pan)*.5)
    const transient=decay>1
    let phase=0
    for(let i=0;i<Math.ceil(rate*(hold+release));i++){
      const t=i/rate
      const a=Math.min(1,t/attack),r=Math.max(0,(t-hold)/release)
      const env=a*(2-a)*(1-r)**2*Math.exp(-decay*t)
      phase+=tau*f/rate*(1+vibrato*Math.min(1,t*5)*Math.sin(32*t+drift))
      let val=0
      // A string loses high harmonics much faster than its fundamental.
      const roll=transient?Math.exp(-t*1.85):.82+.18*a
      let weight=1
      for(let k=1;k<=partials.length;k++){
        val+=Math.sin(phase*k*(1+(voice==='chime'?.00085:.000016)*k*k))*partials[k-1]*weight
        weight*=roll
      }
      val*=env
      buffer[(start+i)*2]+=val*left
      buffer[(start+i)*2+1]+=val*right
    }
  }
  // Short, unequal reflections on the two channels.
  for(const [l,r,g] of [[29,34,.13],[49,59,.10],[71,67,.12],[107,113,.08],[186,158,.06],[273,299,.035]]){
    const dl=Math.round(rate*l/1000)*2,dr=Math.round(rate*r/1000)*2
    for(let i=Math.max(dl,dr);i<buffer.length;i+=2){
      buffer[i]+=g*buffer[i-dl+1]
      buffer[i+1]+=g*buffer[i-dr]
    }
  }
  let peak=0
  for(const v of buffer)peak=Math.max(peak,Math.abs(v))
  for(let i=0;i<buffer.length;i++)buffer[i]*=.93/peak
  const result=spawnSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0',
    '-af','loudnorm=I=-21:TP=-2:LRA=10','-ar',String(rate),'-c:a','libmp3lame','-b:a','128k',
    'assets/music/'+name+'.mp3'],{input:Buffer.from(buffer.buffer)})
  if(result.status!==0)throw result.error||Error(result.stderr)
  console.log(name,(time+2.45).toFixed(2),'seconds')
}
const harmony={
  Em:'E2 B2 E3 G3 B3',B:'B2 F#2 D#3 F#3 B3',C:'C3 G2 E3 G3 C4',
  Am:'A2 E2 E3 A3 C4',D:'D2 A2 D3 F#3 A3',G:'G2 D2 D3 G3 B3',
  Dm:'D2 A2 D3 F3 A3',A:'A2 E2 E3 A3 C#4',F:'F2 C3 F3 A3 C4',
  Gm:'G2 D2 D3 G3 Bb3',Bb:'Bb2 F2 D3 F3 Bb3'
}
function backing(add,chord,style,level){
  const [root,fifth,...notes]=harmony[chord].split(' ')
  if(style==='arc'){
    add('cello',root,0,3.64,.24*level,-.25)
    ;[0,1,2,1,0,2,1,2].forEach((n,i)=>add('harp',notes[n],i/2,.83,level*(i%4?.13:.2),.48))
  }else{
    const slow=style==='march'
    ;[root,fifth].forEach((key,i)=>{
      add(slow?'horn':'bass',key,i*2,slow?1.4:1.02,.35*level,-.05)
      notes.forEach((n,j)=>add(slow?'reed':'pluck',n,i*2+1+j*.012,.45,.13*level,.4))
    })
  }
}

record('pedlars',bar=>{
  const tune=[
    ['B','B4 F#4/.5 G4/.5 A4 G4/.5 F#4/.5'],['Em','E4 E4/.5 G4/.5 B4 A4/.5 G4/.5'],
    ['B','F#4/1.5 G4/.5 A4 B4'],['Em','G4 E4 E4 -'],
    ['Am','A4/1.5 C5/.5 E5 D5/.5 C5/.5'],['Em','B4/1.5 G4/.5 B4 A4/.5 G4/.5'],
    ['B','F#4 F#4/.5 G4/.5 A4 B4'],['Em','G4 E4 E4 -']
  ]
  for(const chord of ['Em','B'])bar(78,add=>backing(add,chord,'arc',.8))
  for(const [pass,speed] of [85,100,114,126].entries()){
    tune.forEach(([chord,notes],i)=>bar(pass===3&&i===7?88:speed,(add,line)=>{
      backing(add,chord,pass===0?'arc':'dance',pass===0?.85:1)
      line(pass<2?'pluck':'reed',notes,.32,-.18)
      if(pass===1||pass===3)line('wind',notes,.19,.13,pass===1?0:12)
      if(i===3)add('harp','B4',3,.45,.23,.28)
    }))
  }
  bar(80,add=>['E2','B2','E3','G3','B3','E4'].forEach((n,i)=>add('pluck',n,i*.05,2,.25,.15)))
})

record('eyes',bar=>{
  const tune=[
    ['B','A#4 B4 C5/1.5 B4/.5 B4 -'],['B','A#4 B4 C5/1.5 B4/.5 B4 -'],
    ['B','B4 E5 E5/1.5 D#5/.5 D#5 -'],['Em','F#5 G5 F#5/1.5 E5/.5 E5 -'],
    ['Am','E5 G5 G5/1.5 F#5/.5 C5 -'],['Em','G5 F#5 F#5/1.5 E5/.5 B4 -'],
    ['B','A#4 B4 C5/1.5 B4/.5 B4 -'],['Em','F#4 G4 F#4/1.5 E4/.5 E4/2']
  ]
  for(const [pass,speed] of [81,98,88].entries()){
    tune.forEach(([chord,notes],i)=>bar(i===7?speed-14:speed,(add,line)=>{
      const [root,fifth,...triad]=harmony[chord].split(' ')
      for(const [j,n] of [root,fifth].entries()){
        add('bass',n,j*3,.95,.31,-.05)
        triad.forEach((k,v)=>{
          add('harp',k,j*3+1+v*.03,.66,.16,.48)
          add(pass===1?'pluck':'harp',k,j*3+2,.57,.12,.47)
        })
      }
      line(['cello','wind','reed'][pass],notes,.29,-.18,pass===0?-12:0)
      if(pass===2)line('cello',notes,.14,.14,-12)
      if(i===3||i===7)add('chime','B4',5,.65,.12,.2)
    },6))
  }
})

record('warsaw',bar=>{
  const tune=[
    ['Dm','A4 A4/.75 G4/.25 F4 F4/.75 E4/.25'],['Dm','D4 D4/.75 C#4/.25 D4 F4'],
    ['A','E4 A4/.75 A4/.25 A4/.5 G4/.5 F4/.5 E4/.5'],['Dm','D4/.5 E4/.5 F4/.5 G4/.5 A4/2'],
    ['Dm','A4 A4/.75 A4/.25 D5 A4/.75 G4/.25'],['Dm','F4 F4/.75 E4/.25 D4 F4'],
    ['A','E4 A4/.75 A4/.25 A4/.5 G4/.5 F4/.5 E4/.5'],['Dm','D4 F4/.75 E4/.25 D4/2'],
    ['F','F4 F4/.75 F4/.25 C4 F4'],['C','G4 G4/.75 G4/.25 C4 G4'],
    ['C','G4 G4/.75 G4/.25 C5/.5 Bb4/.5 A4/.5 G4/.5'],['F','A4 A4/.75 G4/.25 A4 A4'],
    ['Dm','A4 A4/.75 A4/.25 D5 A4/.75 G4/.25'],['Dm','F4 F4/.75 E4/.25 D4 F4'],
    ['A','E4 A4/.75 A4/.25 A4/.5 G4/.5 F4/.5 E4/.5'],['Dm','D4 F4/.75 E4/.25 D4 C4'],
    ['F','F4 F4/.75 F4/.25 C4 F4'],['C','G4 G4/.75 G4/.25 C4 G4'],
    ['C','G4 G4/.75 G4/.25 C5/.5 Bb4/.5 A4/.5 G4/.5'],['F','A4 A4/.75 G4/.25 A4/2'],
    ['Dm','A4 A4/.75 A4/.25 D5 A4/.5 G4/.5'],['Dm','F4 F4/.75 E4/.25 D4 F4'],
    ['A','E4 A4/.75 A4/.25 A4/.5 G4/.5 F4/.5 E4/.5'],['Dm','D4 F4/.75 E4/.25 D4/2']
  ]
  for(const [pass,speed] of [97,111].entries()){
    tune.forEach(([chord,notes],i)=>bar(pass&&i===23?84:speed,(add,line)=>{
      if(pass||i>=8)backing(add,chord,'march',pass?1:.82)
      else add('cello',harmony[chord].split(' ')[0],0,3.56,.23,-.1)
      line(pass?'reed':'horn',notes,.27,-.18)
      if(i>=16||pass)line('wind',notes,i>=16?.23:.112,.23,i>=16?12:0)
      if(pass)line('horn',notes,.18,-.15,-12)
    }))
  }
})

// Top voice of no. 1 in Баянъ, vol. 3 (Riga, 1899). New two-pass setting.
record('tsar',bar=>{
  const tune=[
    ['F','Gm','C5/2 D5 D5'],['F','F','C5/1.5 A4/.5 F4/2'],
    ['F','C','F5/2 E5 D5'],['F','Dm','C5/2 D5/2'],
    ['Gm','C','Bb4/2 C5 C5'],['F','G','A4/2 A4 B4'],
    ['Am','G','C5/2 B4/2'],['A','A','A4/2 -/2'],
    ['Gm','Dm','Bb4/2 A4 G4'],['F','C','A4/1.5 A4/.5 A4 G4'],
    ['Dm','A','F5 E5 D5 C#5'],['Dm','C','D5/2 C5 Bb4'],
    ['F','C','F5/2 E5 D5'],['F','Gm','C5/3 Bb4'],
    ['F','C','A4/2 G4/2'],['F','F','F4/2 -/2']
  ]
  for(const [pass,speed] of [76,84].entries()){
    tune.forEach(([a,b,notes],i)=>bar(i===15?65:speed,(add,line)=>{
      for(const [beat,chord] of [a,b].entries()){
        if(beat===1&&i%8===7)continue
        const [root,,...triad]=harmony[chord].split(' ')
        add('cello',root,beat*2,1.94,.29,-.1)
        triad.forEach((n,k)=>add(pass?'horn':'harp',n,beat*2+.034*k,1.78,pass?.106:.155,.26))
      }
      line(pass?'horn':'wind',notes,.26,-.17)
      if(pass)line('reed',notes,.135,.08,-12)
    }))
  }
})
