// Decode every published mix. Run separately because this needs FFmpeg.
'use strict'
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const results=[]
for(const dir of ['music','piano','vocals','accordion']){
  const files=fs.readdirSync('assets/'+dir).filter(name=>name.endsWith('.mp3'))
  assert.equal(files.length,{music:50,piano:35,vocals:14,accordion:21}[dir])
  for(const file of files){
    const path=`assets/${dir}/${file}`
    const duration=Number(execFileSync('ffprobe',['-v','error','-of','csv=p=0','-show_entries','format=duration',path]))
    const info=require('node:child_process').spawnSync('ffmpeg',['-nostdin','-hide_banner','-nostats','-xerror','-i',path,
      '-af','silencedetect=n=-54dB:d=0.55,ebur128=peak=true:framelog=verbose','-f','null','-'],{encoding:'utf8'})
    assert.equal(info.status,0,path+' '+info.stderr.slice(-400))
    const loudness=Number(info.stderr.match(/\bI:\s*([-\d.]+) LUFS/)?.[1])
    const peak=Number(info.stderr.match(/Peak:\s*([-\d.]+) dBFS/)?.[1])
    const silence=[...info.stderr.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)]
    for(const [,end,len] of silence)if(duration-end>.12)console.log(path,'quiet passage ending at',end,'for',len)
    if(dir==='piano'||dir==='accordion')assert.ok(Math.abs(duration-results.find(r=>r.file===file).duration)<.09,'Version timing mismatch '+file)
    results.push({file,duration,loudness,peak})
  }
}
const range=key=>[Math.min(...results.map(r=>r[key])),Math.max(...results.map(r=>r[key]))]
console.log('Decoded',results.length,'mixes. Loudness (LUFS)',range('loudness'),'true peaks (dBTP)',range('peak'))
for(const r of results){
  assert.ok(r.duration>10&&r.peak<-.25&&Math.abs(r.loudness+20)<=1.5,JSON.stringify(r))
}
