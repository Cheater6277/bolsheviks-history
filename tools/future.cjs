// Render whitebear's unaltered 1998 guest.mid in the site's sample player.
// Specifically for this format-1 file, not a general MIDI reader.
// Usage: node tools/future.cjs [VSCO-2-CE directory]
const {mix}=require('./ensemble.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=fs.readFileSync('assets/music/guest.mid')
assert.equal(file.toString('ascii',0,4),'MThd')
assert.equal(file.readUInt16BE(8),1)
const tracks=file.readUInt16BE(10),division=file.readUInt16BE(12)
const voices={50:'violin',73:'flute',72:'flute',44:'violin',33:'piano',25:'piano'}
const events=[],meta=[]
let pos=14,tempo,end=0
function variable(){
  let value=0,b
  do{b=file.readUInt8(pos++);value=value*128+(b&127)}while(b&128)
  return value
}
for(let n=0;n<tracks;n++){
  assert.equal(file.toString('ascii',pos,pos+4),'MTrk')
  const stop=pos+8+file.readUInt32BE(pos+4)
  pos+=8
  const active=new Map(),start=events.length
  let tick=0,status,program,volume=100
  while(pos<stop){
    tick+=variable()
    if(file[pos]>=128)status=file[pos++]
    if(status===255){
      const kind=file[pos++],len=variable()
      if(kind===81){
        assert.equal(tempo,undefined)
        assert.equal(tick,0)
        tempo=file.readUIntBE(pos,3)/1000000/ division
      }
      if(kind===2||kind===1)meta.push(file.toString('ascii',pos,pos+len))
      pos+=len
      continue
    }
    const channel=status&15,type=status>>4,data=file[pos++]
    if(type===12){program=data;continue}
    const value=file[pos++]
    if(type===11){if(data===7)volume=value;continue}
    assert.ok(type===8||type===9)
    const id=channel*128+data,sec=tick*tempo+.15
    if(type===9&&value>0){
      assert.ok(voices[program],program)
      if(!active.has(id))active.set(id,[])
      active.get(id).push({midi:data,at:sec,voice:voices[program],volume:(value/110)*(volume/127),program})
    }else{
      const event=active.get(id)?.shift()
      assert.ok(event)
      event.duration=sec-event.at
      events.push(event)
      if(!active.get(id).length)active.delete(id)
      end=Math.max(end,sec)
    }
  }
  assert.equal(active.size,0)
  assert.equal(pos,stop)
  if(start<events.length)console.log('track',n,program,events.length-start,events[start].at.toFixed(2))
}
assert.equal(pos,file.length)
const copyright=meta.find(x=>x.includes('(C)'))
const conditions=meta.find(x=>x.includes('Distribute freely'))
assert.ok(copyright&&conditions)
// The original flute entrances are successive verses. Keep their written
// pitch over a quieter string bed and double the tune one octave below.
const performance=[]
// The flute has been doubled in the right hand. If the original guitar
// arpeggio lands on a key still held by that hand, let the melody keep it.
const held=events.filter(e=>[33,72,73].includes(e.program)).map(e=>({
  key:e.midi-(e.program===33?0:12),from:e.at-.045,to:e.at+e.duration-.005
}))
for(const e of events){
  if(e.program===25&&held.some(n=>e.midi===n.key&&e.at>=n.from&&e.at<n.to))continue
  const weight={50:.34,73:.34,72:.32,44:.25,33:.59,25:.51}[e.program]
  const pad=e.program===50
  if(pad&&e.at<1.2&&process.env.PIANO_ONLY==='1')
    performance.push({...e,voice:'piano',layer:3,volume:.22})
  performance.push({...e,volume:e.volume*weight,layer:3,
    voice:pad&&e.midi<55?'bass':e.voice})
  if(e.program===73||e.program===72)
    performance.push({...e,voice:'piano',midi:e.midi-12,volume:e.volume*1.14,layer:6,duration:e.duration+.04})
}
mix('beautiful-future',performance,end,['-metadata','artist=whitebear','-metadata','copyright='+copyright,'-metadata','comment='+conditions])
