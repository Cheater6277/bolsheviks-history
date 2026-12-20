// Opening phrases for the listening notes, in eighth-note units.
// node tools/civil-offline.cjs path/to/VSCO-2-CE [optional song id]
// For the piano and instrument samples see notes/录音与编配.md.
'use strict'
const {render}=require('./ensemble.cjs')

// Песня о Щорсе, М. Блантер. First eight sung bars before the two parts.
// https://db.rgub.ru/youthlib/34/Pesni_boevie.pdf#page=67
render('shchors',phrase=>{
  const verse=`Em G4/2 E4/2 B4/2 A4 G4
  Am A4/4 E4/2 B4 A4
  Em G4/2 E4/2 B4/2 A4 G4
  Am A4/8
  C C5/2 C5/2 C5/2 B4 A4
  G,Em D5/4 E5/2 E5/2
  Em,B7 B4/2 B4/2 A4 B4 A4/2
  Em E4/8`
  phrase(verse,135,'reed','open')
  phrase(verse,149,'violin','march','bass')
})

// Песня о тачанке, К. Листов. One period of the soloist's verse, pp. 1–2.
// https://notarhiv.ru/ruskomp/listov/noti/1%20(20).pdf
render('tachanka',phrase=>{
  const verse=`Gm,D7 G4/2 D5/2 C5/2 A4/2
  Gm Bb4/2 G4/2 F4/2 D4/2
  Gm G4/2 D5/2 C5 Bb4 C5 F5
  Gm D5/8
  Gm D5/2 G4/2 F5 G5 Eb5 D5
  Cm C5/4 G4/4
  D7 C5/2 A4/2 D5 C5 D5 C5
  Gm G4/6 -/2`
  phrase(verse,153,'reed','march')
  phrase(verse,162,'violin','ripples','reed')
})
