// Rhythm is expressed in eighth notes, including pickups, dotted notes and ties.
// D,G divides a bar equally. D:2,G:4 sets an explicit harmonic rhythm.
// See notes/录音与编配.md for sources, sample credit and reconstruction steps.
'use strict'
const {keys,mix,clamp}=require('./studio.cjs')
const fs=require('node:fs')
const chord={
  Bb:'Bb2 F3 Bb3 D4 F4',Gm:'G2 D3 G3 Bb3 D4',D7:'D3 A3 C4 F#4 A4',Cm:'C3 G3 C4 Eb4 G4',
  Eb:'Eb3 Bb3 Eb4 G4 Bb4',A7:'A2 E3 G3 C#4 E4',F7:'F2 C3 Eb3 A3 C4',Edim:'E3 Bb3 E4 G4 Bb4',
  Fdim:'F#2 C3 F#3 A3 C4',E7:'E2 B2 D3 G#3 B3',B7:'B2 F#3 A3 D#4 F#4',Bbm:'Bb2 F3 Bb3 Db4 F4',
  Fm:'F2 C3 F3 Ab3 C4',Eb7:'Eb3 Bb3 Db4 G4 Bb4',Ab:'Ab2 Eb3 Ab3 C4 Eb4',C7:'C3 G3 Bb3 E4 G4',
  G:'G2 D3 G3 B3 D4',D:'D3 A3 D4 F#4 A4',C:'C3 G3 C4 E4 G4',Am:'A2 E3 A3 C4 E4',
  B:'B2 F#3 B3 D#4 F#4',Em:'E2 B2 E3 G3 B3',Dm:'D3 A3 D4 F4 A4',F:'F2 C3 F3 A3 C4',
  A:'A2 E3 A3 C#4 E4',G7:'G2 D3 F3 B3 D4',E:'E2 B2 E3 G#3 B3',Bm:'B2 F#3 B3 D4 F#4'
}
function parse(row){
  const [h,...tones]=row.trim().split(/\s+/)
  const notes=tones.map(item=>{
    const [pitch,span='1']=item.split('/')
    return {midi:pitch==='-'?null:keys(pitch.replace('~','')),beats:+span,tie:pitch.endsWith('~')}
  })
  const size=notes.reduce((s,n)=>s+n.beats,0)
  const chunks=h.split(',')
  const chords=chunks.map(str=>{
    const [name,len]=str.split(':')
    if(!chord[name])throw Error('Unknown harmony '+str+' in '+row)
    return {notes:chord[name].split(' ').map(keys),len:len?+len:size/chunks.length}
  })
  if(![1,2,3,4,5,6,7,8,9,10,12,16].includes(size)||Math.abs(chords.reduce((s,h)=>s+h.len,0)-size)>.001)throw Error('Invalid bar '+row+' / '+size)
  return {notes,size,chords}
}
function render(id,play){
  if(process.argv[3]&&process.argv[3]!==id)return
  const parts=[],events=[],line=[],starts=[]
  play((score,speed,lead,texture,echo)=>parts.push({bars:score.trim().split(/\r?\n/).filter(row=>row.trim()).map(parse),speed,lead,texture,echo}))
  let time=.21,previous=54
  const add=(voice,midi,at,duration,volume,layer=6,other={})=>{
    if(duration>.01)events.push({voice,midi,at,duration,volume,layer,...other})
  }
  const lyrical=['eyes','nightingales','river','birch','oak','razin','boat','dubinushka','borodino'].includes(id)
  const strings=id==='internationale-strings'
  for(const [part,{bars,speed,lead,texture,echo}] of parts.entries()){
    starts.push({at:+time.toFixed(2),lead,texture})
    const brisk=['drum','dance','jig','march'].includes(texture)
    const lilting=texture==='ripples'||texture==='open'
    const length=bars.length
    for(const [i,bar] of bars.entries()){
      const {notes,size,chords}=bar
      const last=i===length-1,final=last&&part===parts.length-1
      const arch=Math.sin(Math.PI*(i+.35)/length)
      const step=30/speed*(1-.008*arch+.008*Math.cos(i*.82)+(last?(final?.105:.017):0))
      let p=0
      for(const n of notes){
        const at=time+p*step
        const prior=line.at(-1)
        if(prior?.tie){
          if(prior.midi!==n.midi)throw Error(id+' broken tie at '+at)
          prior.duration+=n.beats*step
          prior.tie=n.tie
        }else if(n.midi!=null){
          const beat=p===0?1.05:p%2===0?1:.93
          const rise=1+.075*Math.sin((i%4+p/size)*Math.PI/4)
          line.push({...n,at,duration:n.beats*step,lead,echo,brisk,
            weight:(.88+.13*arch)*beat*rise*(n.beats<1?.91:1)*(brisk?1.035:1)})
        }
        p+=n.beats
      }
      // The left hand changes pedal with the harmony. Keep the moving inner
      // voice underneath this bar's tune and choose the nearest inversion.
      let pos=0
      const ceiling=Math.min(65,Math.min(...notes.map(n=>n.midi??88))-3)
      for(const {notes:[fund,fifth,mid,third],len} of chords){
        const root=fund>=48?fund-12:fund
        const base=time+pos*step,span=len*step
        const strength=(.85+.12*arch)*(final?.91:1)
        const soft=(m,t,d,v,other={})=>add('piano',m,base+t*step,Math.min(d*step,span-t*step+.04),v*strength,other.layer||3,other)
        const up=(m,low)=>m+12*Math.ceil((low-m)/12)
        const inside=[mid,third,fifth].flatMap(m=>[up(m,44),up(m,56)]).filter(m=>m<=ceiling&&m>=root+5)
        inside.sort((a,b)=>Math.abs(a-previous)-Math.abs(b-previous))
        const a=inside[0]??up(fifth,root+5)
        const b=inside.find(m=>Math.abs(a-m)>=3&&Math.abs(a-m)<=8)
        previous=clamp(a,49,57)
        const pair=(t,d,amt)=>{
          soft(a,t,d,amt,{dry:brisk})
          if(b&&t+.08<len)soft(b,t+.036,d,amt*.84,{dry:brisk})
        }
        if(final){
          soft(root,0,len,.39)
          pair(.12,len,.21)
        }else if(len<=2){
          soft(root,0,len*.93,.32)
          if(len>=2&&!lilting)soft(a,1,.94,.124)
        }else if(brisk){
          const pulse=len===6?3:2
          const dancing=texture==='dance'||texture==='jig'
          for(let k=0;k<len;k+=pulse){
            const bass=k%(pulse*2)?up(fifth,root-5):root
            soft(bass,k,dancing?1.36:1.84,k?.285:.355,{dry:true,layer:6})
            if(k+1<len)pair(k+1,dancing?.89:1.07,k?.14:.16)
          }
        }else if(texture==='ripples'){
          const walk=[root,up(fifth,root+4),up(third,root+10),root+12]
          const order=len===6?[0,1,3,2,3,1]:[0,1,3,2,3,1,2,3]
          for(let k=0;k<len;k++){
            const pitch=walk[order[k%order.length]]
            if(pitch<=ceiling)soft(pitch,k,Math.min(4,len-k),k===0?.34:k%2?.139:.18)
          }
        }else{
          soft(root,0,len,.36)
          soft(up(fifth,root+4),texture==='open'?1:.045,len-.1,.16)
          if(len>=4)pair(len/2,len/2,.149)
          if(len>=8)soft(a,len-2,1.8,.125)
        }
        // A sustained, quiet string bass supports the piano on held harmonies.
        if((texture==='bow'||strings||echo==='bass')&&span>.52&&root>=36)
          add('bass',root,base,span*.94,.092,6,{swell:.24})
        pos+=len
      }
      time+=size*step
    }
  }
  if(!line.length||line.at(-1).tie)throw Error('Unfinished melody '+id)
  for(const [i,n] of line.entries()){
    const {midi,at,duration,brisk,lead,weight}=n
    const prev=line[i-1],next=line[i+1]
    const breath=!next||next.at-at>duration+.1
    const repeated=prev?.midi===midi
    const touch=clamp(.005*Math.sin(i*.71)+.007*Math.sin(i*.31),-.009,.009)
    const hold=duration*(brisk?.96:1.02)+(brisk?.028:.07)
    const layer=brisk?(weight>1.02?10:8):(weight>.965?8:6)
    const gain=(strings&&process.env.PIANO_ONLY!=='1'?.53:.78)*weight*(repeated?.97:1)
    add('piano',midi,at+touch,hold,gain,layer)
    const color=strings&&lead==='piano'?'violin':lead
    if(color==='piano'||!color)continue
    const pitch=color==='bass'?midi-12:midi
    const short=color==='harp'||color==='pluck'
    const amp=short?.19:strings?.245:lyrical?.19:.177
    // A section can carry a sung note. Do not retrigger long bow samples
    // for little ornaments that end before those samples reach full volume.
    if(short||duration>.178){
      const d=duration*(breath?.94:.995)
      add(color,pitch,at,d,amp*weight*(duration<.29?.68:1),6,{swell:short?0:.13})
    }
    if(n.echo&&n.echo!=='bass'&&duration>.45&&n.echo!==color)
      add(n.echo,n.echo==='flute'&&midi<=68?midi+12:midi,at+.012,duration*.94,.115*weight,6,{swell:.19})
  }
  if(process.env.SCORE_LOG){
    fs.mkdirSync(process.env.SCORE_LOG,{recursive:true})
    fs.writeFileSync(process.env.SCORE_LOG+'/'+id+'.json',JSON.stringify({id,starts,time,line}))
  }
  if(!process.env.SCORE_ONLY)mix(id,events,time)
}

module.exports={render,chord,mix}
if(require.main===module){
// Пение (1965), pp. 29, 41, 97, 48–49 and 20–21. Tildes sustain
// across the next bar. Pickups share a bar with the previous cadence.
render('dubinushka',phrase=>{
  const verse=`
    Em E4 G4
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
    B7 F#4/2 G4/1.5 D#4/.5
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
    Em E4/2`
  phrase(verse,65,'bass','open')
  phrase(refrain,73,'horn','march')
  phrase(verse,74,'piano','ripples')
  phrase(refrain,72,'violin','bow','bass')
})

render('oak',phrase=>{
  const song=`
    Em E4/2 E4 G4 F#4 E4
    B F#4/2 D#4 B3/2 B3
    Em E4/2 E4 D4 E4 F#4
    G G4/4 - D4
    G B4/2 B4 D5 C5 B4
    D,B A4/2 A4 B4/2 F#4
    Em,B G4 F#4 E4 B4/2 B4
    Em E4/4 - D4
    G B4/2 B4 D5 C5 B4
    D,B A4/2 A4 B4/2 F#4
    Em,B G4 F#4 E4 B4/2 B4
    Em E4/4 -`
  phrase(`B B3\n${song} B3`,64,'bass','open')
  phrase(`${song} B3`,71,'reed','bow')
  phrase(`${song} -`,65,'piano','ripples')
})

render('khatynka',phrase=>{
  const song=`
    G D5 D5 D5 C5
    G B4 B4 B4 B4
    D7 A4 B4 C5/2
    G B4 B4 B4/2
    G D5 D5 D5 C5
    G B4 B4 B4 B4
    D7 A4 B4 C5/2
    G B4 B4 B4/2
    D A4/2 A4 G4
    D F#4 F#4 F#4/2
    A7 E4 F#4 G4/2
    D F#4 F#4 F#4/2
    D A4 A4 A4 G4
    D F#4 F#4 F#4/2
    A7 E4 F#4 G4 E4
    D D4 D4 D4/2`
  phrase(song,104,'piano','open')
  phrase(song,116,'flute','dance')
  phrase(song,110,'reed','open')
  phrase(song,117,'piano','dance')
})

render('borodino',phrase=>{
  const call=`
    C - G4 E4 F4
    C G4/2 C4/2
    F C5/2 B4 A4
    C G4/2 E4/2
    F - C5 B4 C5
    G D5~/4
    G D5 G4 A4 B4
    C C5/2 C5/2`
  const verse=`${call}
    C -/2 C5 B4
    F A4/2 A4/2
    C E4/2 E4/2
    F A4~/4
    F A4 - E5 D5
    F C5/2 C5/2
    G B4/2 B4/2
    F A4/4`
  const refrain=`
    C E5/3 E5
    C,G E5 D5 C5 B4
    F A4/4
    F F4 - A4/2
    C G4/3 G4
    G B4/2 A4 B4`
  const response=`${call}
    C -/2 G4/2${refrain}
    C C5/3 G4
    G C5 - D5/2${refrain}
    C C5/4`
  phrase(verse,95,'horn','open')
  phrase(response,102,'piano','march')
  phrase(verse,103,'reed','bow')
  phrase(response,96,'piano','march','bass')
})

render('internationale-strings',phrase=>{
  const verse=`
    G D4/2
    G G4/3 F#4 A4 G4 D4 B3
    C E4/4 C4/2 - E4
    D A4/3 G4 F#4 E4 D4 C4
    G B3/6 D4/2
    G G4/3 F#4 A4 G4 D4 B3
    C E4/4 C4 E4 A4 G4
    D7 F#4/2 A4/2 C5/3 F#4
    G G4/5 - B4 A4
    D F#4/3 F#4 E4 F#4 G4 E4
    D F#4/4 D4 D4 C#4 D4
    A7 E4/3 E4 A4/3 G4
    D F#4/5 - A4/2
    D A4/3 F#4 D4 D4 C#4 D4
    Em B4/4 G4 E4 F#4 G4
    D,A7 F#4/2 A4/2 G4/2 E4/2
    D D4/5 - B4/1.5 A4/.5`
  const refrain=`
    G G4/4 D4/3 B3
    C E4/4 C4 - A4/1.5 G4/.5
    D F#4/4 E4/2 D4/2
    G D4/5 - D4/2
    G B4/4 A4/2 D4 D4
    G,D G4/4 F#4/3 F#4
    Em:6,Am:2 E4/3 D#4 E4/2 A4/2
    Am A4/5 - B4/1.5 A4/.5
    G G4/4 D4/3 B3
    C E4/4 C4 - A4/1.5 G4/.5
    D F#4/4 E4/2 D4/2
    G B4/6 B4/2
    G D5/4 C5/2 B4 B4
    C A4/3 B4 C5/2 - C5
    G,D7 B4/3 B4 A4/3 A4
    G G4/6`
  phrase(verse,88,'bass','open')
  phrase(refrain,93,'violin','ripples','bass')
  phrase(verse,95,'violin','bow')
  phrase(refrain,87,'violin','ripples','bass')
})
}
