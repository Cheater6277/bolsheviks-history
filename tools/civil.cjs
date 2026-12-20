// Render the civil war songs and the workers' song "The Blacksmiths".
// node tools/civil.cjs path/to/VSCO-2-CE [optional song id]
// Upstream https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e
// Sam Gossner and contributors, CC0 1.0. Only individual instrument tones
// are used. For each melody and the edition consulted see notes/内战音乐.md.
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
  oboe:['Woodwinds/Oboe/Vib/Oboe_Vib_@_v1_Main','A#2 D3 F3 A#3 D4 F4',12,-.19],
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
  Bb:'Bb2 F3 Bb3 D4 F4',Gm:'G2 D3 G3 Bb3 D4',D7:'D3 A3 C4 F#4 A4',Cm:'C3 G3 C4 Eb4 G4',
  Eb:'Eb3 Bb3 Eb4 G4 Bb4',A7:'A2 E3 G3 C#4 E4',F7:'F2 C3 Eb3 A3 C4',Edim:'E3 Bb3 E4 G4 Bb4',
  Fdim:'F#2 C3 F#3 A3 C4',E7:'E2 B2 D3 G#3 B3',B7:'B2 F#3 A3 D#4 F#4',Bbm:'Bb2 F3 Bb3 Db4 F4',
  Fm:'F2 C3 F3 Ab3 C4',Eb7:'Eb3 Bb3 Db4 G4 Bb4',Ab:'Ab2 Eb3 Ab3 C4 Eb4',C7:'C3 G3 Bb3 E4 G4',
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
      if(![2,4,6,8].includes(length))throw Error(row+' has '+length+' eighths')
      const step=30/speed*(1+.016*Math.sin(.81*i)+(i===bars.length-1?.13:0))
      const harmonies=name.split(',').map(q=>chord[q].split(' '))
      const on=t=>harmonies[Math.floor(harmonies.length*t/length)]
      const [root,fifth,middle,third,top]=on(0)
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
          note(lead,keys(tone)+shift,at,count*(texture==='jig'?.878:texture==='drum'?.937:1.015),.74*swell)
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
      }else if(texture==='bow'){
        for(let k=0;k<harmonies.length;k++){
          const a=harmonies[k],d=length/harmonies.length
          note('bass',a[0],k*d,d,.248)
          note('violin',a[3],k*d,d,.108)
          note('harp',a[1],k*d,d*.8,.205)
          note('harp',a[2],k*d+d/2,d*.55,.18)
        }
      }else if(texture==='drum'||texture==='jig'){
        for(let k=0;k<length;k+=2){
          const a=on(k)
          if(texture==='jig'){
            note('pluck',a[k%4?1:2],k,1.77,.36)
            note('harp',a[3],k+1,1.43,.27)
            note('harp',a[4],k+1.045,1.43,.19)
            note('harp',a[0],k,2.65,.23)
          }else{
            note('bass',a[k%4?1:0],k,1.85,.22)
            note('pluck',a[3],k+1,1,.179)
            note('pluck',a[4],k+1,1,.164)
            note(k%4?'snare':'drum',0,k,.95,k%4?.109:.22)
            if(k===length-2&&i%4===2){
              note('snare',0,k+1,.58,.08)
              note('snare',0,k+1.5,.58,.056)
            }
          }
        }
      }else throw Error('Unknown accompaniment '+texture)
      time+=length*step
    }
  }
  play(phrase)
  const buffer=new Float32Array(2*Math.ceil((time+1.85)*sr))
  for(const {voice,midi,at,duration,volume} of events){
    // A low falling membrane tone and filtered noise supply the drum taps.
    if(voice==='drum'||voice==='snare'){
      const snare=voice==='snare',start=2*Math.round(at*sr)
      let noise=0
      for(let j=0;j<sr*.35;j++){
        const t=j/sr,white=rand()*2-1
        noise=.59*noise+.41*white
        const hit=snare
          ? .43*Math.sin(2*Math.PI*t*208)*Math.exp(-39*t)+2.1*(white-noise)*Math.exp(-24*t)
          : Math.sin(2*Math.PI*(t*61+.9*(1-Math.exp(-62*t))))*Math.exp(-13*t)
        const a=hit*volume*Math.min(1,t*1300)
        buffer[start+j*2]+=a
        buffer[start+j*2+1]+=a*.93
      }
      continue
    }
    const {pcm,gain,pan,speed}=sample(voice,midi)
    const picked=voice==='harp'||voice==='pluck'
    const attack=picked?.002:Math.min(duration*.22,voice==='violin'?.066:.041)
    const release=picked?.33:Math.min(.177,.44*duration)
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
    'assets/music/'+id+'.mp3'],{input:Buffer.from(buffer.buffer)})
  if(result.status!==0)throw result.error||Error(result.stderr)
  console.log(id,'duration',(time+1.85).toFixed(2))
}

// The sung Civil War couplet, distinct from Pushkin's song of the same name.
render('yablochko',phrase=>{
  const tune=`
    Bb D5 D5 D5/2
    F A4/.5 Bb4/.5 C5/2 A4
    Gm Bb4 G4 D5/2
    Dm A4/.5 G4/.5 F4/3
    Gm G4 G4 G4/2
    Dm D4/.5 E4/.5 F4 F4 F4
    Edim,A7 E4 D4 E4 E4
    Bb,D7 D4 D4/3
    Gm Bb4 Bb4 Bb4/2
    Dm A4 A4 A4 A4
    A7 A4 A4 A4/2
    Dm D5 D5/3`
  phrase(tune,79,'pluck','open')
  phrase(tune,91,'reed','jig')
  phrase(tune,104,'violin','jig','pluck')
  phrase(tune,113,'flute','jig','reed')
  phrase(tune,119,'violin','drum','horn')
})

// Transpose F-sharp minor down a whole tone. Phrases keep the original
// six-eighth-note span. The opening two notes form an anacrusis.
render('river',phrase=>{
  const verse=`
    B B3 B3
    Em E4/2 E4/3 F#4
    C G4/2 G4/3 A4
    B B4/2 G4/2 F#4/2
    Em E4/4 C5 B4
    Am A4/2 A4/3 C5
    Am D5/2 D5/2 C5/2
    Em E5/2 B4/4
    Em B4/4 C5 B4`
  const close=`
    Am A4/2 F#4/2 A4/2
    Am D5/4 C5 B4
    Em B4/2 E4/2 G4/2
    Em B4/4 G4 A4
    Am C5/2 B4/3 F#4
    B G4/2 F#4/3 F#4
    B,Em F#4/2 E4/4`
  const tune=verse+close+'\n    Em E4/4 C5 B4'+close+'\n    Em E4/4 -/2'
  phrase(tune,79,'bass','open')
  phrase(tune,86,'oboe','ripples')
  phrase(tune,80,'violin','bow','bass')
})

render('red-army',phrase=>{
  const line=`
    Gm Bb4/2 Bb4 Bb4 Bb4/2 A4 G4
    D7,Gm F#4/2 G4 A4 G4/4
    Eb,Cm,D7,D7 G4/2 F4 Eb4 D4/2 G4 A4`
  const verse=line+'\n    Gm,D,Gm,Gm Bb4/2 A4/2 G4/2 -/2'+line+
    '\n    Gm,D,Gm,D Bb4/2 A4/2 G4 G4 F#4 G4'
  const refrain=`
    D A4/1.5 A4/.5 A4/2 - A4 G4 A4
    Gm Bb4/2 Bb4/2 - Bb4 A4 Bb4
    F,F7 C5/2 F4/2 F5/3 Eb5
    Bb D5/4 - D5 C5 D5
    Cm Eb5/2 A4/2 - C5 Bb4 C5
    Gm D5/2 G4/2 - Bb4 A4 G4
    D,Gm D5/2 C5/2 Bb4/2 D5/2`
  const song=verse+refrain+'\n    Gm G4/4 - G4 F#4 G4'+refrain+'\n    Gm G4/6 -/2'
  phrase(song,107,'horn','drum')
  phrase(song,112,'reed','bow','violin')
  phrase(song,113,'violin','drum','horn')
})

render('comrades',phrase=>{
  const call=`
    C,Fdim,F,C G4/2 F#4/1.5 G4/.5 A4/2 G4/1.5 F#4/.5
    C G4/4 E4/4
    C,Fdim,F,G7 G4/2 F#4/1.5 G4/.5 A4/2 B4/1.5 B4/.5
    C C5/6 -/2`
  const answer=`
    F A4/2 A4/1.5 B4/.5 C5/2 B4/1.5 A4/.5
    C G4/2 E5/2 E5/4
    Dm,G7 F5/2 D5/1.5 C5/.5 B4/2 A4/1.5 B4/.5
    C C5/6 -/2`
  const tune=call+answer+answer
  phrase(tune,90,'bass','bow')
  phrase(tune,98,'reed','drum')
  phrase(tune,102,'horn','bow','violin')
  phrase(tune,97,'violin','drum','bass')
})

// A three-note anacrusis returns after the repeated hammer strokes.
render('smiths',phrase=>{
  const tune=`
    F -/5 C4 F4 G4
    F A4/5 G4 F4 G4
    F A4/2 A4/2 - G4 F4 G4
    F,F,C7,F A4/2 C5/2 Bb4/2 A4/2
    C C5/5 C5 C5 D5
    C E5/2 E5/2 - C5 C5 D5
    C E5/2 E5/2 - C5 E5 D5
    F,C7,F,C C5/2 Bb4/2 A4/2 C5/2
    F F4/2 F4 F4 F4 F4/3`
  phrase(tune,88,'horn','bow')
  phrase(tune,95,'reed','jig')
  phrase(tune,102,'oboe','drum','bass')
  phrase(tune,101,'violin','bow','horn')
  phrase(tune,96,'horn','drum','violin')
})

// Alexander V. Alexandrov, 1943. Main tune from the later "Song of
// the Soviet Army". New signal, instrumental parts and percussion.
render('legend',phrase=>{
  const into=`
    Bb F4 Bb4 D5/2 F4 Bb4 D5/2
    Eb,F7 Eb5/2 D5 C5 F4/2 D4/1.5 Eb4/.5`
  const verse=`
    Bb F4/2 G4/1.5 A4/.5 Bb4/2 F4/1.5 Bb4/.5
    Bb,F7 D5/1.5 C5/.5 Bb4/4 Bb4/1.5 A4/.5
    Eb,F7 G4/2 A4/1.5 Bb4/.5 C5/2 Bb4/1.5 A4/.5
    Bb Bb4/6 D4/1.5 Eb4/.5
    Bb F4/2 G4/1.5 A4/.5 Bb4/2 F4/1.5 Bb4/.5
    Bb,Gm D5/1.5 C5/.5 Bb4/4 G4/1.5 D5/.5
    F,C7 C5/2 A4/1.5 F4/.5 C5/2 G4/1.5 A4/.5
    F F4/4 - A4 Bb4 C5`
  const chorus=`
    Bb D5/1.5 D5/.5 D5/3 C5 D5 Eb5
    Bb F5/1.5 D5/.5 D5/3 D5 Eb5 F5
    Cm,G7 G5/2 G5/1.5 G5/.5 G5 F5 Eb5 D5
    F C5/5 C5 D5 Eb5
    Bb,F7 F5/1.5 Eb5/.5 Eb5/3 Eb5 Eb5 F5
    Eb G5/1.5 Eb5/.5 Eb5/3 C5 D5 Eb5
    Bb,F7 F5/1.5 D5/.5 D5/2 Eb5/2 D5 C5
    Bb F5/5 G5 F5 Eb5`
  const again=`
    Bb,F7 D5/1.5 C5/.5 Bb4/2 C5/2 Bb4/1.5 A4/.5
    Bb Bb4/5 - D4/1.5 Eb4/.5`
  const end=`
    Bb,F7 D5/1.5 C5/.5 Bb4/2 C5/2 F5/1.5 F5/.5
    Bb Bb5/6 -/2`
  phrase(into,113,'horn','drum')
  phrase(verse,105,'reed','bow')
  phrase(chorus+again,109,'violin','drum','horn')
  phrase(verse,113,'horn','bow','bass')
  phrase(chorus+again,114,'reed','jig','violin')
  phrase(verse,108,'violin','bow','oboe')
  phrase(chorus+end,106,'violin','drum','bass')
})
