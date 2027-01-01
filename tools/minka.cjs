// PD melody. Allgemeines Deutsches Kommersbuch (1896), no. 525,
// Der Kosak und sein Mädchen. Source scan and provenance in the catalogue.
// https://commons.wikimedia.org/wiki/File:Sch%C3%B6ne_Minka,_ich_muss_scheiden_(ADK_1896).jpg
// Staff melody only, new harmonisation. The sharp on G is retained across
// the line break within bar 4. A half rest separates the two halves.
const {render}=require('./ensemble.cjs')
render('minka',phrase=>{
  const call=`
    Am A4/3 G#4 A4/3 G#4
    Am A4/2 C5/2 B4/2 A4/2`
  const answer=`
    E7 G#4 B4 B4 E5 E5/3 G#4
    Am A4/4 -/4`
  const air=`${call}
    E G#4/3 F#4 G#4/3 F#4
    E7 G#4/2 B4/2 A4/2 G#4/2
    ${call}
    ${answer}
    C C5/3 B4 C5/3 B4
    C C5/2 E5/2 D5/2 C5/2
    G B4/3 A4 B4/3 A4
    G,E7 B4/2 D5/2 C5/2 B4/2
    ${call}
    ${answer}`
  if(process.env.MINKA_MIDI)writeMidi(air,process.env.MINKA_MIDI)
  phrase(air,94,'piano','open')
  phrase(air,102,'flute','ripples')
  phrase(air,91,'violin','bow')
})

// Single unaccompanied statement. One quarter is 480 ticks, 94 beats/min.
function writeMidi(text,output){
  const fs=require('node:fs'),{keys}=require('./studio.cjs')
  const events=[0,255,81,3,9,189,97,0,255,88,4,4,2,24,8,0,192,21]
  const ticks=n=>n<128?[n]:[128|(n>>7),n&127]
  let rest=0,total=0
  for(const row of text.trim().split(/\r?\n/).filter(x=>x.trim())){
    let duration=0
    for(const item of row.trim().split(/\s+/).slice(1)){
      const [key,v=1]=item.split('/'),len=240*v
      if(key==='-')rest+=len
      else{
        events.push(...ticks(rest),144,keys(key),duration===0?90:79,...ticks(len),128,keys(key),0)
        rest=0
      }
      duration+=len
    }
    if(duration!==1920)throw Error('Invalid measure')
    total+=duration
  }
  if(total!==16*1920)throw Error('Invalid length')
  events.push(...ticks(rest),255,47,0)
  const head=Buffer.from('4d546864000000060000000101e04d54726b00000000','hex')
  head.writeUInt32BE(events.length,18)
  fs.writeFileSync(output,Buffer.concat([head,Buffer.from(events)]))
}
