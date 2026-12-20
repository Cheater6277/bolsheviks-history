// Natural Earth 1:10m, public domain. Run from repo root.
// https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/
// Download ne_10m_rivers_lake_centerlines.geojson and ne_10m_lakes.geojson to tmp/.
// Retain river centre lines and a selection of natural lakes only.
const fs=require('node:fs')
const read=n=>JSON.parse(fs.readFileSync('tmp/ne_10m_'+n+'.geojson','utf8')).features
const geometry=[]
const riverSet=new Set(('Elbe|Oder|Warta|Vistula|Bug|Neman|Neris|Daugava|Pripyat|Dnepre|Dnipro|Dniester|Don|Donets|Kuban|Southern Bug|Narva|Kama|Khopr|Desna|Seym|Volga|Oka|Neva|Volkhov|Svir|Ural|Velikaya|Vuoksi|Vyatka|Belaya|Tobol|Amur|Ussuri|Sura|Esil|Ishim|Ertis|Ob|Songhua|Shilka|Tumen|Sukhona|Msta|Sheksna|Prut|Danube|Tvertsa|Mukhavyets|Chusovaya').split('|'))
function add(points,lake,rank){
 let path='',left=180,top=90,right=-180,bottom=-90,lastX,lastY
 for(const [lng,lat] of points){
  const x=Math.round(lng*1000),y=-Math.round(lat*1000)
  if(x===lastX&&y===lastY)continue
  left=Math.min(left,lng);right=Math.max(right,lng);top=Math.min(top,lat);bottom=Math.max(bottom,lat)
  path+=!path?'M'+x+','+y+'l':(x-lastX)+','+(y-lastY)+' '
  lastX=x;lastY=y
 }
 if(right<7||bottom<38||top>70||left>148||path.endsWith('l'))return
 geometry.push([lake?0:Math.max(1,rank||1),Math.floor(left),Math.floor(top),Math.ceil(right),Math.ceil(bottom),path.trim()+(lake?'Z':'')])
}
for(const {geometry:g,properties:p} of read('rivers_lake_centerlines')){
 if(riverSet.has(p.name))for(const segment of g.coordinates)add(segment,false,p.scalerank)
}
for(const {geometry:g,properties:p} of read('lakes')){
 if(!/Ladoga|Saimaa|Päijänne|Pskov|Peipus|Baikal|Onega|Khanka|Il'Men'|Beloye/.test(p.name))continue
 for(const polygon of g.type==='Polygon'?[g.coordinates]:g.coordinates)add(polygon[0],true)
}
fs.writeFileSync('data/campaign-water.js','// Natural Earth 1:10m. Rebuild with tools/campaign-water.cjs\nwindow.BATTLE_WATER='+JSON.stringify(geometry)+'\n')
