// node tools/film-audio.cjs valleys path/to/film.webm
// Take continuous excerpts from the documented Commons 240p VP9 files.
// The input timestamps refer to the original films, not to a remuxed clip.
'use strict'
const {execFileSync}=require('node:child_process')
const recordings={
  tankers:{
    start:1.55,end:105.23,master:true,
    filters:'highpass=f=74,afftdn=nr=6:nf=-39:gs=5,equalizer=f=2950:t=q:w=1.25:g=-2.1,afade=in:d=0.07,afade=out:st=103.41:d=0.25',
    title:'Три танкиста — Трактористы (1939)'
  },
  homeland:{
    start:5237.88,end:5326.32,master:true,
    filters:'highpass=f=74,afftdn=nr=5:nf=-39:gs=5,equalizer=f=2950:t=q:w=1.25:g=-2.1,afade=in:d=0.07,afade=out:st=88.17:d=0.25',
    title:'Песня о Родине — Цирк (1936)'
  },
  sacred:{
    start:0,end:178.688,master:true,
    filters:'highpass=f=74,equalizer=f=2950:t=q:w=1.25:g=-2.1,afade=in:d=0.07,afade=out:st=178.418:d=0.25',
    title:'Священная война'
  },
  eh:{
    start:3768.65,end:3829.11,
    filters:'highpass=f=65,afade=in:d=0.15,afade=out:st=59.40:d=1.06',
    title:'Эх, хорошо! (Концерт Бетховена, 1936)',artist:'Исаак Дунаевский'
  },
  tomorrow:{
    start:3563.79,end:3699.27,
    filters:'highpass=f=60,afade=in:d=0.22,afade=out:st=134.99:d=0.45',
    title:'Если завтра война (1938)',artist:'Даниил и Дмитрий Покрасс'
  },
  valleys:{
    start:6025.80,end:6095.50,
    filters:'afade=in:d=0.25,afade=out:st=68.5:d=1',
    stereo:true
  }
}
const [, ,id,film]=process.argv
if(!Object.hasOwn(recordings,id)||!film)throw Error('Use an input file and one of '+Object.keys(recordings).join(', '))
const s=recordings[id]
const norm=s.master?'loudnorm=I=-20:TP=-2.7:LRA=13':'loudnorm=I=-21:TP=-2:LRA=11'
const filter=`atrim=start=${s.start}:end=${s.end},asetpts=PTS-STARTPTS,${s.filters},${norm}`
const tags=s.master?['-map_metadata','-1','-metadata','title='+s.title]:
  s.title?['-metadata','title='+s.title,'-metadata','artist='+s.artist]:[]
execFileSync('ffmpeg',['-loglevel','error','-y','-copyts','-i',film,'-map','0:a:0','-vn','-af',filter,
  '-ar','44100','-ac',s.stereo?'2':'1','-c:a','libmp3lame','-b:a',s.stereo?'128k':'112k',
  ...tags,`assets/music/${id}.mp3`],{stdio:'inherit'})
