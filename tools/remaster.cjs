// node tools/remaster.cjs [directory of the six original MP3s from 05fea61]
// Retain the performances. Remove only the long leader and tail on Kalinka.
'use strict'
const {execFileSync}=require('node:child_process')
const {join}=require('node:path')
const fs=require('node:fs')
const out=process.env.RENDER_DIR||'assets/music'
fs.mkdirSync(out,{recursive:true})
const settings={
  internationale:[90,7,-36,3200,-2.8],
  valleys:[78,5,-40,2400,-1.8],
  eh:[87,5,-39,3100,-2.2],
  tomorrow:[78,6,-37,2850,-2.6],
  kalinka:[38,0,0,2650,-1.65],
  razin:[38,0,0,2150,-1.8]
}
for(const [id,[cut,nr,nf,hz,db]] of Object.entries(settings)){
  const file=id+'.mp3'
  const src=process.argv[2]?fs.readFileSync(join(process.argv[2],file)):
    execFileSync('git',['show','05fea61:assets/music/'+file],{maxBuffer:8*1024*1024})
  const filters=[`highpass=f=${cut}`]
  if(id==='kalinka')filters.push('atrim=start=3.39:end=210.55','asetpts=PTS-STARTPTS')
  if(nr)filters.push(`afftdn=nr=${nr}:nf=${nf}:gs=5`)
  if(id==='eh')filters.push('acompressor=threshold=0.14:ratio=3:attack=2:release=90:detection=peak')
  filters.push(`equalizer=f=${hz}:t=q:w=1.35:g=${db}`,'loudnorm=I=-20:TP=-2:LRA=14')
  if(id==='eh')filters.push('volume=1.4dB')
  execFileSync('ffmpeg',['-v','error','-y','-i','pipe:0','-map','0:a:0','-af',filters.join(','),
    '-ar','44100','-c:a','libmp3lame','-q:a','2',join(out,file)],{input:src})
  console.log('Mastered',file)
}
