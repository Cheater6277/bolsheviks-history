// Scores in eighth notes. The sampler and arrangement live in ensemble.cjs.
'use strict'
const {render,chord}=require('./ensemble.cjs')
chord.Am6='A2 E3 F#3 C4 E4'

// The sung Civil War couplet, distinct from Pushkin's song of the same name.
render('yablochko',phrase=>{
  const tune=`
    Bb D5 D5 D5/2
    F A4/.5 Bb4/.5 C5/2 A4
    Gm Bb4 G4 D5/2
    Dm A4/.5 G4/.5 F4/3
    Gm G4 G4 G4/2
    Dm D4/.5 E4/.5 F4 F4 F4
    Edim,A7 E4 D4 E4 E4
    Bb,D7 D4 D4/3
    Gm Bb4 Bb4 Bb4/2
    Dm A4 A4 A4 A4
    A7 A4 A4 A4/2
    Dm D5 D5/3`
  phrase(tune,79,'pluck','open')
  phrase(tune,91,'reed','jig')
  phrase(tune,104,'violin','jig','pluck')
  phrase(tune,113,'flute','jig','reed')
  phrase(tune,119,'violin','drum','horn')
})

// Transpose F-sharp minor down a whole tone. Phrases keep the original
// six-eighth-note span. The opening two notes form an anacrusis.
render('river',phrase=>{
  const verse=`
    B B3 B3
    Em E4/2 E4/3 F#4
    C G4/2 G4/3 A4
    B7 B4/2 G4/2 F#4/2
    Em:4,E7:2 E4/4 C5 B4
    Am A4/2 A4/3 C5
    Am6 D5/2 C5/2 B4/2
    Em E5/2 B4~/4
    Em:4,E7:2 B4/4 C5 B4`
  const close=`
    Am6 A4/2 F#4/2 A4/2
    Am6 E5/4 C5 B4
    Em B4/2 E4/2 G4/2
    Em B4/4 A4 B4
    Am C5/2 B4/3 F#4
    B A4/2 G4/3 F#4
    B:2,Em:4 F#4/2 E4~/4`
  const tune=verse+close+'\n    Em:4,E7:2 E4/4 C5 B4'+close+'\n    Em E4/4 -/2'
  phrase(tune,79,'bass','open')
  phrase(tune,86,'oboe','ripples')
  phrase(tune,80,'violin','bow','bass')
})

render('red-army',phrase=>{
  const line=`
    Gm Bb4/2 Bb4 Bb4 Bb4/2 A4 G4
    D7,Gm F#4/2 G4 A4 G4/4
    Eb:2,Cm:2,G:4 G4/2 F4 Eb4 D4/2 G4 A4`
  const verse=line+'\n    Gm:2,D:2,Gm:4 Bb4/2 A4/2 G4/2 -/2'+line+
    '\n    Gm:2,D:2,Gm:4 Bb4/2 A4/2 G4 G4 F#4 G4'
  const refrain=`
    D A4/1.5 A4/.5 A4/2 - A4 G4 A4
    Gm Bb4/2 Bb4/2 - Bb4 A4 Bb4
    F,F7 C5/2 F4/2 F5/3 Eb5
    Bb D5/4 - D5 C5 D5
    Cm Eb5/2 A4/2 - C5 Bb4 C5
    Gm D5/2 G4/2 - Bb4 A4 G4
    D,Gm D5/2 C5/2 Bb4/2 D5/2`
  const song=verse+refrain+'\n    Gm G4/4 - G4 F#4 G4'+refrain+'\n    Gm G4/6 -/2'
  phrase(song,107,'horn','drum')
  phrase(song,112,'reed','bow','violin')
  phrase(song,113,'violin','drum','horn')
})

render('comrades',phrase=>{
  const call=`
    C,Fdim,F,C G4/2 F#4/1.5 G4/.5 A4/2 G4/1.5 F#4/.5
    C G4/4 E4/4
    C,Fdim,F,G7 G4/2 F#4/1.5 G4/.5 A4/2 B4/1.5 B4/.5
    C C5/6 -/2`
  const answer=`
    F A4/2 A4/1.5 B4/.5 C5/2 B4/1.5 A4/.5
    C G4/2 E5/2 E5/4
    Dm,G7 F5/2 D5/1.5 C5/.5 B4/2 A4/1.5 B4/.5
    C C5/8`
  const tune=call+answer+answer.replace('C5/8','C5/5 -/3')
  phrase(tune,90,'bass','bow')
  phrase(tune,98,'reed','drum')
  phrase(tune,102,'horn','bow','violin')
  phrase(tune,97,'violin','drum','bass')
})

// A three-note anacrusis returns after the repeated hammer strokes.
render('smiths',phrase=>{
  const tune=`
    F -/5 C4 F4 G4
    F A4/5 G4 F4 G4
    F A4/2 A4/2 - G4 F4 G4
    F,F,C7,F A4/2 C5/2 Bb4/2 A4/2
    C C5/5 C5 C5 D5
    C E5/2 E5/2 - C5 C5 D5
    C E5/2 E5/2 - C5 E5 D5
    F,C7,F,C C5/2 Bb4/2 A4/2 C5/2
    F F4/2 F4 F4 F4 F4/3`
  phrase(tune,88,'horn','bow')
  phrase(tune,95,'reed','jig')
  phrase(tune,102,'oboe','drum','bass')
  phrase(tune,101,'violin','bow','horn')
  phrase(tune,96,'horn','drum','violin')
})

// Alexander V. Alexandrov, 1943. Main tune from the later "Song of
// the Soviet Army". New signal, instrumental parts and percussion.
render('legend',phrase=>{
  const into=`
    Bb F4 Bb4 D5/2 F4 Bb4 D5/2
    Eb,F7 Eb5/2 D5 C5 F4/2 D4/1.5 Eb4/.5`
  const verse=`
    Bb F4/2 G4/1.5 A4/.5 Bb4/2 F4/1.5 Bb4/.5
    Bb,F7 D5/1.5 C5/.5 Bb4/4 Bb4/1.5 A4/.5
    Eb,F7 G4/2 A4/1.5 Bb4/.5 C5/2 Bb4/1.5 A4/.5
    Bb Bb4/6 D4/1.5 Eb4/.5
    Bb F4/2 G4/1.5 A4/.5 Bb4/2 F4/1.5 Bb4/.5
    Bb,Gm D5/1.5 C5/.5 Bb4/4 G4/1.5 D5/.5
    F,C7 C5/2 A4/1.5 F4/.5 C5/2 G4/1.5 A4/.5
    F F4/4 - A4 Bb4 C5`
  const chorus=`
    Bb D5/1.5 D5/.5 D5/3 C5 D5 Eb5
    Bb F5/1.5 D5/.5 D5/3 D5 Eb5 F5
    Cm,G7 G5/2 G5/1.5 G5/.5 G5 F5 Eb5 D5
    F C5/5 C5 D5 Eb5
    Bb,F7 F5/1.5 Eb5/.5 Eb5/3 Eb5 Eb5 F5
    Eb G5/1.5 Eb5/.5 Eb5/3 C5 D5 Eb5
    Bb,F7 F5/1.5 D5/.5 D5/2 Eb5/2 D5 C5
    Bb F5/5 G5 F5 Eb5`
  const again=`
    Bb,F7 D5/1.5 C5/.5 Bb4/2 C5/2 Bb4/1.5 A4/.5
    Bb Bb4/5 - D4/1.5 Eb4/.5`
  const end=`
    Bb,F7 D5/1.5 C5/.5 Bb4/2 C5/2 F5/1.5 F5/.5
    Bb Bb5/6 -/2`
  phrase(into,113,'horn','drum')
  phrase(verse,105,'reed','bow')
  phrase(chorus+again,109,'violin','drum','horn')
  phrase(verse,113,'horn','bow','bass')
  phrase(chorus+again,114,'reed','jig','violin')
  phrase(verse,108,'violin','bow','oboe')
  phrase(chorus+end,106,'violin','drum','bass')
})
