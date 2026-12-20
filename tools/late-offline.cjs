// From project root: node tools/late-offline.cjs [VSCO-2-CE folder] [song id]
// Short listening examples. See notes/战后歌曲.md for facsimile page numbers.
// Original accompaniments, one vocal melody per example. Durations in eighths.
'use strict'
const {render,chord}=require('./ensemble.cjs')
Object.assign(chord,{
  Bb:'Bb2 F3 Bb3 D4 F4',Bb7:'Bb2 F3 Ab3 D4 F4',Eb:'Eb3 Bb3 Eb4 G4 Bb4',
  Ab:'Ab2 Eb3 Ab3 C4 Eb4',Gm:'G2 D3 G3 Bb3 D4',A7:'A2 E3 G3 C#4 E4',
  Cm:'C3 G3 C4 Eb4 G4',Fm:'F2 C3 F3 Ab3 C4',C7:'C3 G3 Bb3 E4 G4',
  D7:'D3 A3 C4 F#4 A4',E7:'E3 B3 D4 G#4 B4'
})

// Пение, 6 класс (1965), pp. 87–88. Top line of the refrain.
// The double ending on p. 88 closes on D instead of resuming the verse.
render('pioneer-squads',phrase=>{
  const opening=`D -/2 D4 D4
    G D5/2 D5/1.5 D5/.5 D5/2 C#5/1.5 B4/.5
    D A4/2 F#4/4 D4 D4
    G D5/2 D5/1.5 D5/.5 D5/2 C#5/1.5 B4/.5
    A A4/5 - C#5 D5`
  const line=`E7 E5/2 E5/1.5 E5/.5 E5/2 D5/1.5 C#5/.5
    D D5/4 A4/2 C#5/1.5 B4/.5
    A7 A4/2 B4/1.5 A4/.5 G4/2 E4/1.5 F#4/.5`
  phrase(opening,110,'reed','bow')
  phrase(line+'\nD D4/2 -/4 C#5 D5',114,'violin','march')
  phrase(line+'\nD D4/6 -/2',111,'horn','march','violin')
})

// Слава вперёдсмотрящему, pp. 2–3. Split each 6/4 measure into
// two groups of three beats. A short instrumental answer in the score
// is omitted before the last line, ending at the first ending in D minor.
render('lookout',phrase=>{
  const pickup=`Gm Bb4/3 Bb4 C5/1.5 Bb4/.5 A4 G4
    Dm F4/2 G4 - A4 -`
  const refrain=`Dm D5/2 D5/3 D5
    D7 E5 F5 E5/1.5 D5/.5 C5/2
    Gm C5/2 C5/3 C5
    Gm D5 C5 Bb4/1.5 A4/.5 G4/2
    Am:5,A7:3 C5/2 A4/3 Bb4 A4 G4
    Dm D5/2 A4/2 F4/2
    C E4/1.5 F4/.5 G4/4 C4/2
    F F4/2 G4/2 A4/2`
  const closing=`Am:5,A7:3 C5/2 A4/3 Bb4 A4 G4
    Dm D5/2 A4/2 F4/2 C5/2
    Dm:6,A7:2 A4/1.5 G4/.5 F4/4 E4/2
    Dm D4/2 -/6`
  phrase(pickup,96,'reed','open')
  phrase(refrain,106,'violin','bow','horn')
  phrase(closing,106,'reed','march')
  phrase(refrain,112,'horn','march','violin')
  phrase(closing,102,'violin','bow','bass')
})

// И вновь продолжается бой, pp. 1–3. The cue on the preceding
// fourth beat belongs to the new phrase. Preserve the one-eighth rest.
render('fight-goes-on',phrase=>{
  const start=`Cm -/2 G4/2
    Fm Ab4 - F4 Eb4
    G7 D4 C4/2 B3
    Cm C4 -/5 G4/2
    Fm Ab4/2 F4 Eb4
    Bb7 D4 C4/2 Bb3
    Eb G4/6 Eb4/2`
  const close=`Ab:6,Bb7:2 C5/2 C5/4 D5/2
    Eb Eb5/2 D5 C5 Bb4/2 C5/2
    Fm Ab4 F4 - Eb4
    G7 D4/2 C4 B3`
  phrase(start,117,'reed','march')
  phrase(close+'\nCm C4 -/5 Eb4/2',117,'horn','bow')
  phrase(close+'\nCm C4/2 -/6',114,'violin','march','horn')
})

// Мы — армия народа, pp. 2–3. The first four Gs are even, the
// printed second pass dots the first one. Join the tied final Cs.
render('people-army',phrase=>{
  const start=`Cm -/2 C5/2
    Bb7 C5/1.5 Bb4/.5 Bb4/2
    Bb7 - C5 Bb4 Ab4
    Bb7:2,Eb:6 Ab4/2 G4/3 - C5/2
    Bb7 C5/1.5 Bb4/.5 Bb4 C5
    Bb7 C5/1.5 Bb4/.5 Bb4 Ab4
    Eb G4/2 -/2`
  const line=`Fm F4/1.5 F4/.5 F4 Ab4
    Fm C5/2 - D5
    Cm Eb5/3 D5
    Cm C5 G4 - Ab4`
  const cadence=`G7 F5/1.5 F5/.5 Eb5 D5`
  phrase(start,100,'reed','bow')
  phrase(`C7 -/2 C5/2
    ${line}
    G7 G4 G4 G4 G4
    ${cadence}
    Cm C5/5 - C5/2`,106,'horn','march')
  phrase(`${line}
    G7 G4/1.5 G4/.5 G4 G4
    ${cadence}
    Cm C5/5 -/3`,102,'violin','bow','horn')
})

// В коммунизм великий Сталин нас ведёт. Approximate listening transcription
// of the repeated last two lines of the refrain in Petr Kirichek's version,
// 00:22–00:29.5 of the public preview. The 1950 anthology has a page gap.
render('stalin-march',phrase=>{
  const ending=`D -/2 F#4/2
    Bm B4/3 B4
    Em E5 D5 C#5 B4
    D A4/4
    Bm - D4 E4 F#4
    G G4/2 B4/2
    A A4/2 C#5/2
    A7 E5/4
    D D5/2 -/2`
  phrase(ending,102,'reed','open')
  phrase(ending,118,'violin','bow','bass')
  phrase(ending,129,'horn','march','violin')
})
