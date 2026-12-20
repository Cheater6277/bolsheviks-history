// Offline sampler. Source information and reconstruction instructions in notes/录音与编配.md.
// No sample packs, synthesizers or network requests are needed by the web player.
'use strict'
const {spawnSync}=require('node:child_process')
const fs=require('node:fs')
const path=require('node:path')
const sr=44100, tau=Math.PI*2
const library=process.argv[2]||'tmp/vsco-samples'
const grand=process.env.PIANO_SAMPLES||'tmp/salamander'
const cache=process.env.PCM_CACHE||'tmp/studio-pcm'
const tones=new Map()
fs.mkdirSync(cache,{recursive:true})
function keys(s){
  const m=/^([A-G])([#b]?)(\d)$/.exec(s)
  if(!m)throw Error('Invalid pitch '+s)
  return 12*(+m[3]+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+{'':0,'#':1,b:-1}[m[2]]
}
const sections={
  oboe:['Woodwinds/Oboe/Vib/Oboe_Vib_@_v1_Main','A#2 D3 F3 A#3 D4 F4',12,-.17],
  harp:['Strings/Harp/KSHarp_@_mf','A2 C3 E3 G3 B3 D4 F4 A4',0,.25],
  bass:['Strings/Cello Section/susvib/susvib_@_v1_1','C1 E1 G1 B1 D2 F2 A2 C3 E3 G3',12,-.18],
  pluck:['Strings/Viola Section/pizz/ViolaEns_pizz_@_v1_rr1','C2 E2 G2 B2 D3 F3 A3 C4 E4 G4',12,-.3],
  violin:['Strings/Violin Section/susVib/VlnEns_susVib_@_v1','A2 B2 D3 F#3 A3 C4 E4',12,.16],
  horn:['Brass/F Horn/sus/MOHorn_sus_@_v1_1','G1 D2 F2 A2 C3 D4',12,.1],
  reed:['Woodwinds/Clarinet/susLong/DCClar_susLong_@_v1_rr1_sum','A#2 D3 F3 A#3 D4',12,-.1],
  flute:['Woodwinds/Flute/susvib/LDFlute_susvib_@_v1_1','C3 E3 A3 C4 E4',12,.2]
}
const pianoNotes=Array.from({length:30},(_,i)=>['A','C','D#','F#'][i%4]+Math.floor((i+3)/4))
function decode(file,channels){
  const dest=path.join(cache,path.basename(file)+'.pcm')
  if(!fs.existsSync(dest)||fs.statSync(dest).mtimeMs<fs.statSync(file).mtimeMs){
    const temp=dest+'.'+process.pid
    const r=spawnSync('ffmpeg',['-nostdin','-loglevel','error','-y','-i',file,'-ac',String(channels),'-ar',String(sr),'-t','8','-f','f32le',temp])
    if(r.status!==0)throw r.error||Error(String(r.stderr))
    fs.renameSync(temp,dest)
  }
  const bytes=fs.readFileSync(dest)
  return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
}
// Estimate the centre of a sustained tone against the named pitch.
// The normalized lag score also catches an incorrectly mapped octave.
function tune(pcm,midi,channels){
  const lag=sr/(440*2**((midi-69)/12))
  const score=d=>{
    let p=0,q=0,r=0
    const i0=Math.floor(d),x=d-i0
    for(let i=6100;i<Math.min(pcm.length/channels-i0-1,32600);i+=5){
      const a=pcm[i*channels],b=pcm[(i-i0)*channels]*(1-x)+pcm[(i-i0-1)*channels]*x
      p+=a*b;q+=a*a;r+=b*b
    }
    return p/Math.sqrt(q*r)
  }
  let best=-2,cents=0
  for(let c=-60;c<=60;c+=2){
    const s=score(lag*2**(-c/1200))
    if(s>best){best=s;cents=c}
  }
  return {cents,score:best}
}
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
function prepare(file,midi,voice){
  const piano=voice==='piano',n=piano?2:1
  let pcm=decode(file,n)
  let peak=0
  for(let i=0;i<Math.min(pcm.length,sr*n);i++)peak=Math.max(peak,Math.abs(pcm[i]))
  const offset=Math.max(0,Math.floor(pcm.findIndex(v=>Math.abs(v)>.055*peak)/n)-(piano?170:125))
  pcm=pcm.subarray(offset*n)
  const span=Math.min(pcm.length,n*(piano?19500:36000))
  let amp=0
  for(let i=0;i<span;i++)amp+=pcm[i]**2
  const rms=Math.sqrt(amp/span)
  const t=tune(pcm,midi,n)
  if(!Number.isFinite(rms)||!rms)throw Error('Silent source '+file)
  // Quiet bow attacks can be followed by a loud swell a second later.
  // Smooth the section's recorded dynamics before adding phrase dynamics.
  if(!piano&&!['harp','pluck'].includes(voice)){
    const step=2205,levels=[1]
    for(let center=step;center<pcm.length+step;center+=step){
      let energy=0
      const start=Math.max(0,center-step*2),stop=Math.min(pcm.length,center+step*2)
      for(let j=start;j<stop;j++)energy+=pcm[j]**2
      const local=Math.sqrt(energy/(stop-start))
      levels.push(clamp((rms/Math.max(local,.00001))**.74,.28,1.32))
    }
    for(let i=0;i<pcm.length;i++){
      const x=i/step,j=Math.floor(x)
      pcm[i]*=levels[j]+(levels[j+1]-levels[j])*(x-j)
    }
  }
  if(process.env.TUNE)console.log(voice,midi,t.cents,t.score.toFixed(2),rms.toFixed(4),offset)
  const cents=t.score>.62&&Math.abs(t.cents)<48?t.cents:0
  return {pcm,gain:1/Math.max(peak/(piano?8:5),rms),cents}
}
function sample(voice,midi,layer=6){
  const piano=voice==='piano'
  const [template,notes,octave,pan]=piano?['',null,0,0]:sections[voice]
  const available=piano?pianoNotes:notes.split(' ')
  const nearest=available.reduce((a,b)=>Math.abs(keys(a)+octave-midi)<=Math.abs(keys(b)+octave-midi)?a:b)
  const base=keys(nearest)+octave
  const file=piano?path.join(grand,'piano-mp3-velocity'+layer,'package','audio',nearest+'v'+layer+'.mp3'):
    path.join(library,template.replace('@',nearest)+'.wav')
  if(!tones.has(file))tones.set(file,prepare(file,base,voice))
  const s=tones.get(file)
  return {...s,pan,speed:2**((midi-base-s.cents/100)/12)}
}
if(require.main===module){
  for(const [voice,[,notes,octave]] of Object.entries(sections))for(const note of notes.split(' '))sample(voice,keys(note)+octave)
  for(const v of [3,6,8,10])for(const key of pianoNotes.map(keys).filter(k=>k>=30&&k<=90))sample('piano',key,v)
}
module.exports={keys,sample,clamp,sr,tau}

// For sustained instruments pre-roll the attack, then use a different release
// for repeated pitches, joined notes, staccato and phrase endings.
function mix(id,events,time,tags=[]){
  const solo=process.env.PIANO_ONLY==='1'
  if(solo)events=events.filter(ev=>ev.voice==='piano')
  const frames=Math.ceil((time+2.30)*sr)
  const buf=new Float32Array(frames*2)
  const later=new Map()
  events.sort((a,b)=>a.at-b.at)
  for(let i=events.length-1;i>=0;i--){
    const ev=events[i],key=ev.voice+ev.midi,next=later.get(key)
    if(next!=null)ev.next=next-ev.at
    later.set(key,ev.at)
  }
  for(const ev of events){
    const {midi,voice,at,volume}=ev
    if(!(volume>0&&ev.duration>0&&at>=0&&midi>=21&&midi<=108))throw Error(JSON.stringify(ev))
    const piano=voice==='piano',picked=piano||voice==='harp'||voice==='pluck'
    const {pcm,gain,pan,speed}=sample(voice,midi,ev.layer)
    const duration=Math.min(ev.duration,ev.next??Infinity)
    const pre=picked?0:Math.min(.076,duration*.29)
    const attack=picked?.003:pre+.04
    const release=piano?(ev.next<=duration+.08?.105:ev.dry?.14:.31):
      picked?.18:Math.min(.19,.06+duration*.13)
    const start=Math.round((at-pre)*sr)
    const total=Math.min(frames-start,Math.floor((pcm.length/(piano?2:1)-2)/speed),Math.round(sr*(duration+pre+release)))
    const left=gain*volume*Math.sqrt(1-pan),right=gain*volume*Math.sqrt(1+pan)
    const fadeIn=1/(sr*attack),fadeOut=1/(sr*release)
    const swell=ev.swell||0
    for(let j=0;j<total;j++){
      const pos=j*speed,a=Math.floor(pos),f=pos-a
      const x=Math.min(1,j*fadeIn,(total-j)*fadeOut)
      const env=x*x*(3-2*x)*(swell?1+swell*Math.sin(Math.PI*j/total):1)
      const k=(start+j)*2
      if(piano){
        const u=a*2
        const l=pcm[u]+(pcm[u+2]-pcm[u])*f
        const r=pcm[u+1]+(pcm[u+3]-pcm[u+1])*f
        buf[k]+=left*env*(.83*l+.17*r)
        buf[k+1]+=right*env*(.83*r+.17*l)
      }else{
        const sound=env*(pcm[a]+(pcm[a+1]-pcm[a])*f)
        buf[k]+=sound*left
        buf[k+1]+=sound*right
      }
    }
  }
  // Short damped room, with no feedback into the direct signal.
  const verb=new Float32Array(buf.length)
  for(const d of [1559,1987,2341,2791,3121,3571,4001,4447]){
    const delay=new Float32Array(d)
    let p=0,w=0
    for(let i=0;i<frames;i++){
      const y=delay[p]
      w+=.41*(y-w)
      delay[p]=.5*(buf[i*2]+buf[i*2+1])+.62*w
      verb[i*2+(d%4===1?0:1)]+=.053*y
      if(++p===d)p=0
    }
  }
  let peak=1e-6
  for(let k=0;k<buf.length;k++){
    buf[k]=(buf[k]+verb[k])*Math.min(1,(buf.length-k)/(sr*.72))
    peak=Math.max(peak,Math.abs(buf[k]))
  }
  if(!Number.isFinite(peak)||peak<.01)throw Error('Invalid mix '+id)
  for(let i=0;i<buf.length;i++)buf[i]*=.9/peak
  const dir=process.env.RENDER_DIR||'assets/music'
  fs.mkdirSync(dir,{recursive:true})
  const source='Salamander Grand Piano V3 · Alexander Holm (CC BY 3.0)'+(solo?'':', VSCO 2 CE · Sam Gossner et al. (CC0)')
  const result=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0',
    '-af','highpass=f=32,equalizer=f=245:t=q:w=1.3:g=-1.25,loudnorm=I=-20:TP=-2:LRA=14',
    '-ar',String(sr),'-c:a','libmp3lame','-q:a',solo?'4':'3','-metadata','album=布尔什维克 · '+(solo?'钢琴独奏':'钢琴与室内乐'),
    '-metadata','performer='+source,'-metadata','copyright=https://creativecommons.org/licenses/by/3.0/',
    ...tags,path.join(dir,id+'.mp3')],{input:Buffer.from(buf.buffer)})
  if(result.status!==0)throw result.error||Error(result.stderr.toString())
  console.log(id,(time+2.3).toFixed(2),'seconds',events.length,'attacks')
}
module.exports.mix=mix
