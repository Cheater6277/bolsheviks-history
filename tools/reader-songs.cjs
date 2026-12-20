// Run at project root with the VSCO-2-CE samples described in ensemble.cjs.
// Eighth-note units. These are study arrangements, no recording is sampled
// beyond the CC0 instrument bank. See the links in data/songs.js for scores.
'use strict'
const {render,chord}=require('./ensemble.cjs')
Object.assign(chord,{Bb:'Bb2 F3 Bb3 D4 F4',D7:'D3 A3 C4 F#4 A4',A7:'A2 E3 G3 C#4 E4',C7:'C3 G3 Bb3 E4 G4',B7:'B2 F#3 A3 D#4 F#4'})
chord.Gm='G2 D3 G3 Bb3 D4'
render('bella',phrase=>{
 const tune=`Dm - A3 D4 E4
 Dm F4 D4/3
 Dm - A3 D4 E4
 Dm F4 D4/3
 Dm - A3 D4 E4
 Dm F4/2 E4 D4
 Dm F4/2 E4 D4
 Dm A4/2 A4/2
 D7 A4 A4 G4 A4
 Gm Bb4 A4/3
 Gm - Bb4 A4 G4
 Bb Bb4 A4/3
 Dm -/2 G4 F4
 A7 E4/2 A4/2
 A7 E4/2 F4/2
 Dm D4/4`
 phrase(tune,96,'reed','open')
 phrase(tune,108,'violin','dance','reed')
 phrase(tune,105,'flute','ripples')
 phrase(tune,102,'reed','march','violin')
 phrase(tune,89,'bass','open')
})
render('guard',phrase=>{
 // Austrian original tune by Leopold Knebelsberger. The Soviet youth song
 // adapted its text and rhythm. Follow the melody, not the modern brass parts.
 const a=`G -/2 G4/2
 C C5/3 B4 C5/2 D5/2
 C C5/2 B4/2 A4/2 G4/2
 G7 C5/3 B4 C5/2 D5/2
 C G4/6 G4/2
 A7 D5/3 C#5 D5/2 E5/2
 Dm F5/2 E5/2 D5/2 C5/2
 G7 B4/3 G4 E5/3 D5
 C C5/6 -/2`
 const b=`C -/2 E5/2
 F F5/3 E5 D5 C5 B4 A4
 C E5/6 G4/2
 C E5/3 E5 F5/2 E5/2
 G D5/4 A4/2 A4/2
 G7 G4/3 C5 E5/3 D5
 C C5/6 G4/2
 C E5/3 E5 F5/2 E5/2
 G D5/2 A5/2 F5/2 D5/2
 G7 C5/3 G4 E5/3 D5
 C C5/6 -/2`
 phrase(a,112,'horn','march')
 phrase(b,112,'violin','march','horn')
 phrase(a,100,'reed','ripples')
 phrase(b,102,'violin','bow','bass')
})
render('front',phrase=>{
 // Instrumental listening example to compare anacrusis and marching refrain.
 const a=`Em -/2 B3/2
 Em E4/2 E4/.5 E4/1.5 G4/2 E4 F#4
 Em F#4/2 F#4/4 B3/2
 B7 F#4 F#4 F#4 G4 A4 G4 F#4 C5
 Em B4/6 B4/2
 G B4/2 B4 B4 D5/2 D5 D5
 D7 C5/2 B4 B4 A4/2 G4/2
 B7 F#4/2 F#4/2 B4 B4/2 G4
 Em E4/6 A4/2`
 const b=`Am E4 - E4/2 E4/2 C5/2
 B7 F#4 - F#4/2 F#4/2 E4 E4
 Em B4/2 B4 D5 D5/4
 Em C5/6 E4 E4
 B7 C5/2 C5/.75 C5/1.25 C5/2 B4 G#4
 Am B4/2 G4/2 E4/2 E4 G4
 B7 B4/2 A4/2 G4/2 F#4 F#4
 Em E4/6 -/2`
 phrase(a,108,'reed','bow')
 phrase(b,108,'horn','march','reed')
})

render('moscow',phrase=>{
 const a=`Dm -/3.5 A4/.5
 Dm D5/2 C#5/1.5 D5/.5
 Gm Bb4/2 F4/1.5 G4/.5
 Dm A4/5 - A4/2
 Dm D5/2 C#5/1.5 D5/.5
 Gm Bb4/2 F4/1.5 G4/.5
 Dm A4/5 - Bb4/2
 F F5/2 E5/1.5 F5/.5
 Bb D5/2 A4/1.5 Bb4/.5
 F C5/5 - D5/2
 Gm A4/2 A4/1.5 G4/.5
 Gm F4/2 F4/1.5 G4/.5
 A A4/5 - A4/1.5 A4/.5`
 const b=`Dm A4/2 F4/1.5 E4/.5
 D D4/2 D5/1.5 D5/.5
 Gm C5/2 Bb4/1.5 A4/.5
 Gm G4/2 G4/1.5 G4/.5
 C7 G4/2 E4 G4
 F C5/2 Bb4 A4
 A7 A4/5 - A4/1.5 A4/.5
 Dm A4/2 F4/1.5 E4/.5
 D D4/2 B4/1.5 A4/.5
 Gm G4/2 G4/1.5 Bb4/.5
 Gm D5/2 C5/1.5 Bb4/.5
 Dm A4/2 D5/1.5 F5/.5
 A7 E5/2 D5/1.5 C#5/.5
 Dm D5/6 -/2`
 phrase(a,116,'reed','march')
 phrase(b,116,'horn','march','violin')
})
render('youth',phrase=>{
 // Opening in minor and its response in major, as in the Chinese 1948 printing.
 const a=`Dm F4/2 F4/2 F4/2 E4/1.5 D4/.5
 A7 E4/3 E4 -/2 C#4/1.5 D4/.5
 A E4/2 C#4/1.5 D4/.5 E4/2 D4/1.5 C#4/.5
 Dm F4/6 -/2
 Dm A4/2 A4/2 A4/2 G4/1.5 F4/.5
 Gm G4/3 G4 -/2 G4/1.5 A4/.5
 Gm Bb4/2 G4/1.5 A4/.5 Bb4/2 A4/1.5 G4/.5
 Dm F4/8
 D D5/2 D5/2 D5/2 D5/1.5 D5/.5
 A D5/4 C#5/2 -/2
 A C#5/2 C#5/2 C#5/2 C#5/1.5 C#5/.5
 Bm C#5/4 B4/2 -/2
 G B4/2 A4/1.5 G4/.5 A4/2 F#4/2
 G G4/2 F#4/1.5 E4/.5 F#4/2 D4/2
 A C#4/2 B3/1.5 B3/.5 B3/2 C#4/2
 D F#4/6 -/2`
 phrase(a,105,'reed','march','bass')
})
render('enthusiasts',phrase=>{
 // Transpose the opening verse up a semitone. The beat stays constant
 // when the opening fourth gives way to ascending quarter notes.
 chord.Fs='F#2 C#3 F#3 A#3 C#4'
 chord.E7='E2 B2 D3 G#3 B3'
 const opening=`A E4/2 C#5/2 - C#5 C#5/1.5 C#5/.5
 B C#5/2 D#4/2 - C#5 C#5/1.5 C#5/.5
 E7 C#5/1.5 B4/.5 A4 G#4 F#4/2 G#4/2
 A F#4/2 E4/2 -/4
 A E4/2 C#5/2 - C#5 C#5/1.5 C#5/.5
 B C#5/2 D#4/2 - C#5 C#5 C#5
 E7 C#5 B4 A#4 B4 E5/3 C#5
 A B4/2 A4/2 -/2 A4/2`
 const rise=`B B4/2 C#5/2 D5/2 E5/2
 A G5/1.5 F#5/.5 F#5/2 -/2 F#4/2
 E G#4/2 A#4/2 B4/2 C#5/2
 E7 E5/1.5 D5/.5 D5/2 - D5 A4 B4
 A C#5/1.5 E4/.5 E4/2 - C#5 D5 C#5
 Fs C#5/1.5 B4/.5 B4/2 - B4 A#4 B4
 E7 F#5/2 E5/2 C#5/3 B4
 A A4/4 -/4`
 phrase(opening,112,'reed','march')
 phrase(rise,112,'violin','march','horn')
})
