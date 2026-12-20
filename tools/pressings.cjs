// node tools/pressings.cjs sourceFolder outputFolder
// Sources, catalogue references and dates in notes/演唱录音.md
'use strict'
const {execFileSync}=require('node:child_process')
const {join}=require('node:path')
const [folder,dest]=process.argv.slice(2)
if(!folder||!dest)throw Error('Pass an input and an output folder')
const label='Краснознамённый ансамбль имени А. В. Александрова'
const album='https://archive.org/details/Ukrainisch'
const songs=[
 ['choir1','boat','Эй, ухнем!',label,album,0.85,254.16,0.85,'highpass=f=50,afftdn=nr=5:nf=-50:gs=5'],
 ['choir5','bella','Bella ciao',label,album,0.22,158.52,0.64,'highpass=f=54,afftdn=nr=4:nf=-49:gs=5'],
 ['kipnis','kalinka','Калинка','Alexander Kipnis','https://archive.org/details/alexander-kipnis-kalinka-russian-folk-song-his-masters-voice-e-585',0.14,162.94,0.45,'highpass=f=70,adeclick=t=2.2:w=35,asendcmd=2.83 afftdn sn start,asendcmd=3.28 afftdn sn stop,afftdn=nr=12:nf=-38:nt=s:gs=8,lowpass=f=6100'],
 ['side','nightingales','Соловьи','Людмила Гурченко','https://archive.org/details/lyudmila-gurchenko-songs-of-war-time',167.22,214.38,1.52,'pan=mono|c0=0.5*c0+0.5*c1,highpass=f=88,adeclick=t=1.56:w=42,adeclick=t=1.71:w=24,afftdn=nr=8:nf=-39:gs=6,lowpass=f=7200'],
 ['anthem','anthem','Гимн СССР (1977)',label,'https://archive.org/details/sellyussranthem',1.63,218.83,0.42,'highpass=f=50,equalizer=f=2900:t=q:w=1.4:g=-2.3']
]
for(const [src,id,title,artist,url,from,to,fade,eq] of songs){
 const input=join(folder,src+'.mp3')
 const base=`atrim=start=${from}:end=${to},asetpts=PTS-STARTPTS,${eq},afade=in:d=0.09,afade=out:st=${to-from-fade}:d=${fade}`
 // Keep the dynamics of the soloist's long crescendo by using a constant gain.
 const readout=require('node:child_process').spawnSync('ffmpeg',['-nostats','-hide_banner','-i',input,'-af',base+',loudnorm=I=-20:TP=-2.8:LRA=14:print_format=json','-f','null','-'],{encoding:'utf8'})
 if(readout.status)throw Error(readout.stderr)
 const level=JSON.parse(readout.stderr.match(/{[^{}]*"input_i"[^{}]*}/)[0])
 const gain=Math.min(-19.9-level.input_i,-2.7-level.input_tp).toFixed(2)
 console.log(id,level.input_i,level.input_tp,gain)
 execFileSync('ffmpeg',['-v','error','-y','-i',input,'-map','0:a:0','-vn','-map_metadata','-1','-af',base+',volume='+gain+'dB','-ar','44100','-c:a','libmp3lame','-b:a','160k','-metadata','title='+title,'-metadata','artist='+artist,'-metadata','comment='+url,join(dest,id+'.mp3')],{stdio:'inherit'})
}
