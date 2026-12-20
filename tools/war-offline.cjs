// 从项目根目录运行 node tools/war-offline.cjs tmp/vsco-samples [曲目 ID]
// 俄文谱页定位、变动说明和编配范围见 notes/战时歌曲.md。
// 记谱单位为八分音符。用独立乐器采样合成，不读取影片、唱片或在线试听音频。
'use strict'
const {render,chord}=require('./ensemble.cjs')
Object.assign(chord,{
 Bbm:'Bb2 F3 Bb3 Db4 F4', Db:'Db3 Ab3 Db4 F4 Ab4', Gb:'Gb2 Db3 Gb3 Bb3 Db4',
 Gb6:'Gb2 Db3 Eb3 Bb3 Db4', Ebm:'Eb3 Bb3 Eb4 Gb4 Bb4', F7:'F2 C3 Eb3 A3 C4',
 Dm6:'D3 A3 B3 F4 A4', E7:'E2 B2 D3 G#3 B3', A7:'A2 E3 G3 C#4 E4',
 Fsdim:'F#2 C3 Eb3 A3 C4', E7Gis:'G#2 B2 D3 E3 G#3',
 C6:'C3 G3 A3 E4 G4', B7:'B2 F#3 A3 D#4 F#4'
})

render('nightingales',phrase=>{
 // 《夜莺》二声部合唱谱，第 1 页弱起至第 2 页首行收束。
 // 两次呼唤使用相同的短短长节奏，第二次比第一次低。
 phrase(`Bbm -/2 F4 F4
 Bbm Db5/6 C5 Bb4
 F7 C5/6 Bb4 A4
 Bbm Bb4/4 Ab4/2 Gb4/2
 F F4/8`,78,'reed','ripples')
 // 答句先取上声部，进入尾句后改取下声部。
 phrase(`F7 Eb5/6 C5/2
 Bbm Db5/4 Bb4/2 Db5/2
 F7 Eb5/2 Gb5/2 F5/2 Eb5/2
 Bbm Bb4/4 Ab4/4
 Gb Gb4/4 Eb4/4
 F7 F4/4 Eb4/2 F4/2
 Bbm Bb4/8`,76,'violin','open','bass')
})

render('artillery',phrase=>{
 // 据 Aten C. 公开谱例的第一小提琴，第 1—8 小节。前四小节省略开头三枚装饰音。
 // 第五小节末起为主歌首句，第八小节末的下一句弱起改留休止。
 const call=`Dm D5 - F5/1.5 E5/.25 D5/.25
 F C5/1.5 F4/.5 F4 G4
 Dm A4 - G4/2
 A7 A4/3 A4`
 const answer=`Dm D5/3 A4
 F C5/1.5 Bb4/.5 A4 G4
 A7 A4/1.5 G4/.5 F4 E4
 Dm F4 D4 -/2`
 phrase(call,112,'horn','march','reed')
 phrase(answer,108,'reed','bow')
 phrase(call,112,'violin','march','bass')
 phrase(answer,103,'horn','march','violin')
})

render('victory',phrase=>{
 // 《胜利日》从第 2 页首行末的副歌弱起，到第 3 页第一行的第一结尾。
 phrase(`Fsdim,E7Gis C5/1.5 C5/.5 C5/1.5 B4/.5
 Am B4/2 A4~/6
 Am A4/3 - B4/1.5 A4/.5 G#4 A4
 Dm6 B4~/8
 Dm6 B4/4 B4/2 A4/2
 E7 A4/2 G#4~/6
 E7 G#4 - G#4 A4 B4 D5 C5 B4
 F A4/4
 A7 A4/2 G4/2
 Dm G4/4 F4~/4
 G7 F4 - F4 G4 A4 A4 G4 F4
 C6 A4/8
 C E4/7 -`,120,'violin','march','reed')
 phrase(`B F#4/1.5 F#4/.5 F#4 F#4/3 -/2
 E G#4/1.5 G#4/.5 G#4 G#4/3 -/2
 Am A4/1.5 A4/.5 B4/4 A4~/2
 Am A4/2 -/4`,115,'horn','bow','bass')
})
