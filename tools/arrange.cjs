// Folk melodies and marches. Source editions and variant readings in notes/民歌复核.md.
// From the repository root: node tools/arrange.cjs [sample folder] [song id]
'use strict'
const {render}=require('./ensemble.cjs')

// Rimsky-Korsakov, 100 Russian Folk Songs, Op. 24, no. 39. The last
// two groups of three bars differ in the eighths under the second "лю-ли".
render('birch',phrase=>{
  const song=`
    Em B4 B4 B4 B4
    Am,Em A4 A4 G4 G4
    B7,Em F#4/2 E4/2
    G B4 B4 D5 B4
    D,Em A4 F#4 G4 G4
    B7,Em F#4/2 E4/2
    B7 F#4/3 G4
    Am,Em A4/2 G4 G4
    B7,Em F#4/2 E4/2
    B7 F#4/3 G4
    D,Em A4 B4 G4 G4
    B7,Em F#4/2 E4/2`
  phrase(song,91,'piano','open')
  phrase(song,96,'flute','ripples')
  phrase(song,102,'piano','dance')
  phrase(song,90,'violin','bow')
})

// Common school tune: two calls, a high answering phrase, and a last call.
render('boat',phrase=>{
  const song=`
    Em,Am G4/2 E4/2 A4/4
    Em E4/8
    Em,Am G4/2 E4/2 A4/4
    Em E4/8
    Em,C G4/4 C5/4
    G,Am B4/4 A4/4
    Em,Am G4/2 E4/2 A4/4
    Em E4/8`
  phrase(song,63,'bass','open')
  phrase(song,68,'piano','ripples')
  phrase(song,64,'reed','bow','bass')
})

// The Session, Korobeiniki, setting 24502, L:1/8. The long D-sharp
// straddles two bars in the contrasting section. Finish on the tonic.
render('pedlars',phrase=>{
  const song=`
    B B4/2 F#4 G4
    B7 A4/2 G4 F#4
    Em E4/2 E4 G4
    Em B4/2 A4 G4
    B F#4/3 G4
    B7 A4/2 B4/2
    Em G4/2 E4/2
    Em E4/2 -/2
    Am A4/3 C5
    Am E5/2 D5 C5
    Em B4/3 G4
    Em B4/2 A4 G4
    B F#4/2 F#4 G4
    B7 A4/2 B4/2
    Em G4/2 E4/2
    Em E4/2 -/2`
  const bridge=`
    Em B4/4
    Em G4/4
    Am A4/4
    B F#4/4
    C G4/4
    Am E4/4
    B D#4~/4
    B7 D#4/2 -/2
    Em B4/4
    Em G4/4
    Am A4/4
    B F#4/4
    Em G4/2 B4/2
    Am,B E5 E5 D#5~/2
    B7 D#5/2 -/2`
  phrase(song,85,'piano','open')
  phrase(song,98,'reed','dance')
  phrase(bridge,98,'violin','ripples')
  phrase(song,111,'piano','dance')
})

// Очи чёрные. The gap after each phrase falls inside a 4/4 bar.
// B-flat and E-flat are spelled as their enharmonic equivalents.
render('eyes',phrase=>{
  const song=`
    B7 A#4/2 B4/2 C5/3 B4
    B7 B4/2 -/2 A#4/2 B4/2
    B7 C5/3 B4 B4/2 -/2
    Em,B B4/2 E5/2 E5/3 D#5
    B,Em D#5/2 -/2 F#5/2 G5/2
    B7,Em F#5/3 E5 E5/2 -/2
    Em E5/2 G5/2 G5/3 F#5
    Am,B7 C5/2 -/2 G5/2 F#5/2
    B7,Em F#5/3 E5 B4/2 -/2
    B7 A#4/2 B4/2 C5/3 B4
    B7 B4/2 -/2 F#4/2 G4/2
    B7,Em F#4/3 E4 E4/4`
  phrase(song,83,'bass','open')
  phrase(song,95,'flute','ripples')
  phrase(song,84,'piano','bow')
})

// Пение, 1965, pp. 68–69. Preserve the dotted eighth and sixteenth,
// and use the alternative pairs of even eighths in the last eight bars.
render('warsaw',phrase=>{
  const verse=`
    Dm A4/2 A4/1.5 G4/.5 F4/2 F4/1.5 E4/.5
    Dm D4/2 D4/1.5 C#4/.5 D4/2 F4/2
    A7 E4/2 A4/1.5 A4/.5 A4 G4 F4 E4
    Dm D4 E4 F4 G4 A4/4
    Dm A4/2 A4/1.5 A4/.5 D5/2 A4/1.5 G4/.5
    Dm F4/2 F4/1.5 E4/.5 D4/2 F4/2
    A7 E4/2 A4/1.5 A4/.5 A4 G4 F4 E4
    Dm D4/2 F4/1.5 E4/.5 D4/4
    F F4/2 F4/1.5 F4/.5 C4/2 F4/2
    C G4/2 G4/1.5 G4/.5 C4/2 G4/2
    C7 G4/2 G4/1.5 G4/.5 C5 Bb4 A4 G4
    F A4/2 A4/1.5 G4/.5 A4/2 A4/2
    Dm A4/2 A4/1.5 A4/.5 D5/2 A4/1.5 G4/.5
    Dm F4/2 F4/1.5 E4/.5 D4/2 F4/2
    A7 E4/2 A4/1.5 A4/.5 A4 G4 F4 E4
    Dm D4/2 F4/1.5 E4/.5 D4/2 C4/2`
  const refrain=`
    F F4/2 F4/1.5 F4/.5 C4/2 F4/2
    C G4/2 G4/1.5 G4/.5 C4/2 G4/2
    C7 G4/2 G4/1.5 G4/.5 C5 Bb4 A4 G4
    F A4/2 A4/1.5 G4/.5 A4/4
    Dm A4/2 A4/1.5 A4/.5 D5/2 A4 G4
    Dm F4/2 F4/1.5 E4/.5 D4/2 F4/2
    A7 E4/2 A4/1.5 A4/.5 A4 G4 F4 E4
    Dm D4/2 F4/1.5 E4/.5 D4/4`
  phrase(verse,101,'piano','open')
  phrase(refrain,104,'horn','march')
  phrase(verse,108,'reed','march')
  phrase(refrain,106,'piano','march','bass')
})

// Top voice of no. 1 in Баянъ, vol. 3 (Riga, 1899). The G in bar 10
// and the B-flat in bar 12 belong to the inner part, not the melody.
render('tsar',phrase=>{
  const song=`
    F,Bb C5/4 D5/2 D5/2
    F C5/3 A4 F4/4
    F,C F5/4 E5/2 D5/2
    F,Dm C5/4 D5/4
    Gm,C Bb4/4 C5/2 C5/2
    F:6,G:2 A4/4 A4/2 B4/2
    Am,G C5/4 B4/4
    A A4/4 -/4
    Gm,Dm Bb4/4 A4/2 G4/2
    F A4/3 A4 A4/4
    Dm,A7 F5/2 E5/2 D5/2 C#5/2
    Dm,C D5/4 C5/4
    F,C F5/4 E5/2 D5/2
    F:6,Gm:2 C5/6 Bb4/2
    F,C7 A4/4 G4/4
    F F4/4 -/4`
  phrase(song,78,'piano','open')
  phrase(song,82,'horn','bow')
})
