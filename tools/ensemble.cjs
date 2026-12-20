// Render the five chamber settings from the project root.
// node tools/ensemble.cjs path/to/VSCO-2-CE [optional song id]
// Upstream https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e
// Sam Gossner and contributors, CC0 1.0. Only individual instrument tones
// are used. For each melody and the edition consulted see notes/听歌说明.md.
'use strict'
const {spawnSync}=require('node:child_process')
const {join}=require('node:path')
const {existsSync}=require('node:fs')
const sr=44100
const library=process.argv[2]||'tmp/vsco-samples'
const keys=s=>{
  const [,n,acc,oct]=s.match(/^([A-G])([#b]?)(\d)$/)
  return 12*(+oct+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n]+({'':0,'#':1,b:-1})[acc]
}
// The harp uses scientific pitch notation. The ensemble and woodwind
// recordings instead label middle C as C3. The intervals below are semitones.
const sections={
  harp:['Strings/Harp/KSHarp_@_mf','A2 C3 E3 G3 B3 D4 F4 A4',0,.43],
  bass:['Strings/Cello Section/susvib/susvib_@_v1_1','C1 E1 G1 B1 D2 F2 A2 C3 E3 G3',12,-.23],
  pluck:['Strings/Viola Section/pizz/ViolaEns_pizz_@_v1_rr1','C2 E2 G2 B2 D3 F3 A3 C4 E4 G4',12,-.41],
  violin:['Strings/Violin Section/susVib/VlnEns_susVib_@_v1','A2 B2 D3 F#3 A3 C4 E4',12,.22],
  horn:['Brass/F Horn/sus/MOHorn_sus_@_v1_1','G1 D2 F2 A2 C3 D4',12,.10],
  reed:['Woodwinds/Clarinet/susLong/DCClar_susLong_@_v1_rr1_sum','A#2 D3 F3 A#3 D4',12,-.12],
  flute:['Woodwinds/Flute/susvib/LDFlute_susvib_@_v1_1','C3 E3 A3 C4 E4',12,.29]
}
const sounds=new Map()
function sample(voice,midi){
  const [template,notes,octave,pan]=sections[voice]
  const nearest=notes.split(' ').reduce((a,b)=>Math.abs(keys(a)+octave-midi)<=Math.abs(keys(b)+octave-midi)?a:b)
  const semitones=midi-keys(nearest)-octave
  const file=join(library,template.replace('@',nearest)+'.wav')
  if(!sounds.has(file)){
    if(!existsSync(file))throw Error('Sample directory incomplete: '+file)
    const r=spawnSync('ffmpeg',['-v','error','-i',file,'-ac','1','-ar',String(sr),'-t','5','-f','f32le','-'],{maxBuffer:2**21})
    if(r.status!==0)throw (r.error||Error(r.stderr))
    const pcm=new Float32Array(r.stdout.buffer,r.stdout.byteOffset,r.stdout.byteLength/4)
    const stop=Math.min(pcm.length,sr)
    let peak=0,rms=0
    for(let i=0;i<stop;i++){
      rms+=pcm[i]*pcm[i]
      peak=Math.max(peak,Math.abs(pcm[i]))
    }
    const gain=1/Math.max(peak/5,Math.sqrt(rms/stop))
    const start=Math.max(0,pcm.findIndex(v=>Math.abs(v)>.04*peak)-150)
    sounds.set(file,{pcm:pcm.subarray(start),gain})
  }
  return {...sounds.get(file),pan,speed:2**(semitones/12)}
}
const chord={
  G:'G2 D3 G3 B3 D4',D:'D3 A3 D4 F#4 A4',C:'C3 G3 C4 E4 G4',
  Am:'A2 E3 A3 C4 E4',B:'B2 F#3 B3 D#4 F#4',Em:'E2 B2 E3 G3 B3',
  Dm:'D3 A3 D4 F4 A4',F:'F2 C3 F3 A3 C4',A:'A2 E3 A3 C#4 E4',
  G7:'G2 D3 F3 B3 D4',E:'E2 B2 E3 G#3 B3',Bm:'B2 F#3 B3 D4 F#4'
}

// Each row is one bar. A bare pitch lasts an eighth note. A number after
// a slash specifies length in eighths. All accompaniment is newly scored.
function render(id,play){
  if(process.argv[3]&&process.argv[3]!==id)return
  let time=.33,seed=521
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const events=[]
  function phrase(score,speed,lead,texture,echo=null){
    console.log(id,lead,texture,time.toFixed(1))
    const bars=score.trim().split('\n')
    for(const [i,row] of bars.entries()){
      const [name,...melody]=row.trim().split(/ +/)
      const notes=melody.map(t=>{const [pitch,n='1']=t.split('/');return [pitch,+n]})
      const length=notes.reduce((a,n)=>a+n[1],0)
      if(![4,6,8].includes(length))throw Error(row+' has '+length+' eighths')
      const step=30/speed*(1+.016*Math.sin(.81*i)+(i===bars.length-1?.13:0))
      const [root,fifth,middle,third,top]=chord[name].split(' ')
      const note=(voice,tone,beat,beats,gain)=>{
        if(!voice||tone==='-')return
        events.push({voice,midi:typeof tone==='number'?tone:keys(tone),
          at:time+step*beat+.015*(rand()-.5),duration:step*beats,volume:gain*(.935+.13*rand())})
      }
      let at=0
      const swell=.87-.12*Math.cos(i*Math.PI/4)
      for(const [tone,count] of notes){
        if(tone!=='-'){
          const shift=lead==='bass'?-12:0
          note(lead,keys(tone)+shift,at,count*1.015,.74*swell)
          const shift2=echo==='bass'?-12:echo==='flute'?12:0
          if(echo)note(echo,keys(tone)+shift2,at+.018,count*.97,.28*swell)
        }
        at+=count
      }
      if(texture==='open'){
        note('harp',root,0,4,.37)
        note('harp',fifth,1,length-1,.18)
        note('harp',third,2,length-2,.13)
      }else if(texture==='ripples'){
        note('bass',root,0,length*.95,.19)
        ;[root,fifth,third,middle,top,third,middle,fifth].slice(0,length).forEach((tone,k)=>{
          note('harp',tone,k,3.45,k%3?.12:.19)
        })
      }else if(texture==='dance'){
        note('pluck',middle,0,1.9,.29)
        note('pluck',fifth,2,1.5,.22)
        for(const t of [1,3]){
          note('harp',third,t,1.6,.19)
          note('harp',top,t+.04,1.7,.14)
        }
      }else if(texture==='bow'){
        note('bass',root,0,length,.26)
        note('violin',third,0,length,.11)
        note('harp',fifth,0,3,.23)
        note('harp',middle,length/2,2.7,.18)
      }else if(texture==='march'){
        note('bass',root,0,length*.9,.24)
        note('horn',middle,0,length*.85,.14)
        for(let t=1;t<length;t+=2){
          note('pluck',third,t,.84,.14)
          note('pluck',top,t,.91,.14)
        }
      }
      time+=length*step
    }
  }
  play(phrase)
  mix(id,events,time)
}

function mix(id,events,time,tags=[]){
  const buffer=new Float32Array(2*Math.ceil((time+2.3)*sr))
  for(const {voice,midi,at,duration,volume} of events){
    const {pcm,gain,pan,speed}=sample(voice,midi)
    const picked=voice==='harp'||voice==='pluck'
    const attack=picked?.002:Math.min(duration*.22,voice==='violin'?.085:.041)
    const release=picked?.33:Math.min(.23,.53*duration)
    const start=Math.round((at-attack*.42)*sr)
    const total=Math.min(Math.floor((pcm.length-2)/speed),Math.floor((duration+release)*sr))
    const left=volume*gain*Math.sqrt((1-pan)*.5),right=volume*gain*Math.sqrt((1+pan)*.5)
    for(let j=0;j<total;j++){
      const index=j*speed,lo=Math.floor(index)
      const smooth=Math.min(1,j/(sr*attack),(total-j)/(sr*release))
      const env=smooth*smooth*(3-2*smooth)
      const v=env*(pcm[lo]+(index-lo)*(pcm[lo+1]-pcm[lo]))
      buffer[(j+start)*2]+=v*left
      buffer[(j+start)*2+1]+=v*right
    }
  }
  for(const [l,r,g] of [[23,39,.12],[57,61,.116],[89,97,.104],[111,127,.079],[181,197,.063],[289,322,.031]]){
    const dl=2*Math.round(sr*l/1000),dr=2*Math.round(sr*r/1000)
    for(let i=Math.max(dl,dr);i<buffer.length;i+=2){
      buffer[i]+=buffer[i-dl+1]*g
      buffer[i+1]+=buffer[i-dr]*g
    }
  }
  let peak=0
  for(const v of buffer)peak=Math.max(peak,Math.abs(v))
  for(let k=0;k<buffer.length;k++)buffer[k]*=.91/peak
  const result=spawnSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0',
    '-af','highpass=f=42,loudnorm=I=-21:TP=-2:LRA=11','-ar',String(sr),'-c:a','libmp3lame','-b:a','128k',
    ...tags,'assets/music/'+id+'.mp3'],{input:Buffer.from(buffer.buffer)})
  if(result.status!==0)throw result.error||Error(result.stderr)
  console.log(id,'duration',(time+2.3).toFixed(2))
}

module.exports={render,chord,mix}
if(require.main===module){
render('dubinushka',phrase=>{
  const verse=`
    Em -/2 E4 G4
    Em B4/2 B4/1.5 B4/.5
    G B4/2 A4 G4
    Em B4/2 B4/1.5 B4/.5
    Em B4/2 E4 E4
    Am C5/2 A4/1.5 A4/.5
    Am A4/2 G4 A4
    Em B4/2 B4/2
    C -/2 B4 C5
    Am A4/2 A4 B4
    Em G4/2 G4 A4
    B F#4/2 F#4 G4
    Em E4/2 B3 B3
    B F#4/2 D#4/1.5 B3/.5
    Em F#4/2 G4/1.5 D#4/.5
    B F#4/4
    Em E4 F#4 G4 A4`
  const refrain=`
    G B4/3 D5
    Am C5 B4 A4 E4
    Em B4/2 E4/2
    G B4/3 D5
    Am C5 B4 A4 E4
    Em B4 B4 E4 C5
    Em B4/2 E4 A4
    Em B4/2 E4 E4
    Em E5/4
    Em E4/2 -/2`
  phrase(verse,65,'bass','open')
  phrase(refrain,73,'horn','march','violin')
  phrase(verse,74,'reed','ripples')
  phrase(refrain,72,'violin','bow','bass')
})

render('oak',phrase=>{
  const song=`
    B -/5 B3
    Em E4/2 E4 G4 F#4 E4
    B F#4/2 D#4 B3/2 B3
    Em E4/2 E4 D4 E4 F#4
    G G4/4 - D4
    G B4/2 B4 D5 C5 B4
    D A4/2 A4 B4/2 F#4
    B G4 F#4 E4 B4/2 B4
    Em E4/4 - D4
    G B4/2 B4 D5 C5 B4
    D A4/2 A4 B4/2 F#4
    B G4 F#4 E4 B4/2 B4
    Em E4/5 -`
  phrase(song,64,'bass','ripples')
  phrase(song,71,'reed','bow')
  phrase(song,65,'violin','ripples','bass')
})

render('khatynka',phrase=>{
  const song=`
    G D5 D5 D5 C5
    G B4 B4 B4 B4
    D A4 B4 C5/2
    G B4 B4 B4/2
    G D5 D5 D5 C5
    G B4 B4 B4 B4
    D A4 B4 C5/2
    G B4 B4 B4/2
    D A4/2 A4 G4
    D F#4 F#4 F#4/2
    A E4 F#4 G4/2
    D F#4 F#4 F#4/2
    D A4 A4 A4 G4
    D F#4 F#4 F#4/2
    A E4 F#4 G4 E4
    D D4 D4 D4/2`
  // An instrumental cadence answers the folk song's hanging last question.
  const cadence=`
    G E4 G4 B4 C5
    Em B4/2 G4/2
    D A4 F#4 D4 F#4
    G G4/3 -`
  phrase(song,104,'pluck','open')
  phrase(song,116,'flute','dance')
  phrase(song,110,'reed','dance','violin')
  phrase(song,117,'violin','dance','pluck')
  phrase(cadence,91,'reed','open')
})

render('borodino',phrase=>{
  const verse=`
    C - G4 E4 F4
    C G4/2 C4/2
    F C5/2 B4 A4
    C G4/2 E4/2
    F - C5 B4 C5
    G D5/4
    C D5 G4 A4 B4
    F C5/2 C5/2
    F -/2 C5 B4
    F A4/2 A4/2
    C E4/2 E4/2
    F A4/4
    F -/2 E5 D5
    F C5/2 C5/2
    G B4/2 B4/2
    F A4/4`
  const response=`
    C - G4 E4 F4
    C G4/2 C4/2
    F C5/2 B4 A4
    C G4/2 E4/2
    F - C5 B4 C5
    G D5/4
    C D5 G4 A4 B4
    F C5/2 C5/2
    C -/2 G4/2
    F E5/3 E5
    G E5 D5 C5 B4
    F A4/4
    F F4 - A4/2
    G G4/3 G4
    G B4/2 A4 B4
    C C5/4`
  phrase(verse,95,'horn','open')
  phrase(response,102,'violin','march')
  phrase(verse,103,'reed','bow')
  phrase(response,96,'horn','march','violin')
})

render('internationale-strings',phrase=>{
  const verse=`
    G -/6 D4/2
    G G4/3 F#4 A4 G4 D4 B3
    C E4/4 C4/2 - E4
    D A4/3 G4 F#4 E4 D4 C4
    G B3/6 D4/2
    G G4/3 F#4 A4 G4 D4 B3
    C E4/4 C4 E4 A4 G4
    D F#4/2 A4/2 C5/3 F#4
    G G4/5 - B4 A4
    D F#4/3 F#4 E4 F#4 G4 E4
    D F#4/4 D4 D4 C#4 D4
    D E4/3 E4 A4/3 G4
    D F#4/5 - A4/2
    D A4/3 F#4 D4 D4 C#4 D4
    Em B4/4 G4 E4 F#4 G4
    D F#4/2 A4/2 G4/2 E4/2
    D D4/5 - B4/1.5 A4/.5`
  const refrain=`
    G G4/4 D4/3 B3
    C E4/4 C4 - A4/1.5 G4/.5
    D F#4/4 E4/2 D4/2
    G D4/5 - D4/2
    G B4/4 A4/2 D4 D4
    C G4/4 F#4/3 F#4
    E E4/3 D#4 E4/2 A4/2
    Am A4/5 - B4/1.5 A4/.5
    G G4/4 D4/3 B3
    C E4/4 C4 - A4/1.5 G4/.5
    D F#4/4 E4/2 D4/2
    G B4/6 B4/2
    G D5/4 C5/2 B4 B4
    C A4/3 B4 C5/2 - C5
    D B4/3 B4 A4/3 A4
    G G4/8`
  phrase(verse,88,'bass','open')
  phrase(refrain,93,'violin','ripples','bass')
  phrase(verse,95,'violin','bow')
  phrase(refrain,87,'violin','ripples','bass')
})
}
