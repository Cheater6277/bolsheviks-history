// Run from the reader root after building the offline index.
// node tools/local-pressings.cjs <NVA Live.mp3> <Reizen.mp3>
// Produce a private file: reader only. Never write recordings to the published tree.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const {createHash}=require('node:crypto')
const [band,solo]=process.argv.slice(2)
if(!band||!solo)throw Error('请依次提供东德国歌军乐现场版和赖岑《肖尔斯之歌》的本地 MP3 路径。')
fs.mkdirSync('tmp',{recursive:true})
const out=fs.mkdtempSync(path.resolve('tmp','随身唱片机-'))
const entries=JSON.parse(fs.readFileSync('offline.json','utf8'))
const file=name=>{
 const dest=path.resolve(out,name)
 if(!dest.startsWith(out+path.sep))throw Error('站外路径')
 return dest
}
const write=(name,data)=>fs.writeFileSync(file(name),data)
for(const name of [...entries,'sw.js']){
 if(!fs.existsSync(name))throw Error('需重建清单 '+name)
 fs.mkdirSync(path.dirname(file(name)),{recursive:true})
 if(!['assets/records/ddr.mp3','assets/records/reizen.mp3'].includes(name))fs.copyFileSync(name,file(name))
}
if(!entries.includes('assets/records/ddr.mp3')||!entries.includes('assets/records/reizen.mp3'))throw Error('请先更新离线清单')
for(const [key,source,expected] of [['ddr',band,56],['reizen',solo,227]]){
 const probe=f=>Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
 const pathIn=path.resolve(source)
 if(!fs.statSync(pathIn).isFile()||Math.abs(probe(pathIn)-expected)>1)throw Error('请确认版本和时长 '+key)
 const name='assets/records/'+key+'.mp3'
 // Both originals peak safely below full scale. Constant gain preserves dynamics.
 const gain=key==='ddr'?-5.8:-4.2
 execFileSync('ffmpeg',['-v','error','-nostdin','-xerror','-i',pathIn,'-map','0:a:0','-vn','-map_metadata','-1','-af','volume='+gain+'dB','-c:a','libmp3lame','-q:a','2',file(name)])
 const length=probe(file(name))
 if(Math.abs(length-probe(pathIn))>.1)throw Error('录音时长发生变化 '+key)
}
const starter='唱片机.html'
write(starter,'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>随身唱片机</title><meta http-equiv="refresh" content="0;url=index.html?gram=pressings#sound"><a href="index.html?gram=pressings#sound">打开点唱单</a></html>')
entries.push(starter)
entries.sort()
write('offline.json',JSON.stringify(entries,null,2)+'\n')
const edition={}
for(const name of [...entries,'offline.json']){
 const bytes=/\.(css|js|html|json|svg|txt)$/i.test(name)?fs.readFileSync(file(name),'utf8').replaceAll('\r\n','\n'):fs.readFileSync(file(name))
 edition[name]=createHash('sha256').update(bytes).digest('hex').slice(0,12)
}
write('data/edition.json',JSON.stringify(edition)+'\n')
console.log(out)
