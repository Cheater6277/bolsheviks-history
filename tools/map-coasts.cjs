// node tools/map-coasts.cjs tmp/ne_50m_land.geojson
// https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson
// Natural Earth 1:50m land (public domain). Northern extent of the story map.
// Keep two decimals of each degree, delta-coded as relative SVG line segments.
const fs=require('node:fs')
const data=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
let path=''
for(const {geometry:g} of data.features){
 const all=g.type==='MultiPolygon'?g.coordinates:[g.coordinates]
 for(const polygon of all){
  if(polygon[0].every(([,lat])=>lat< -10))continue
  for(const ring of polygon){
   const points=ring.map(([lon,lat])=>[Math.round(lon*100),Math.round(-lat*100)])
   let [x,y]=points[0],lines=[]
   for(const [a,b] of points.slice(1,-1)){
    if(a===x&&b===y)continue
    lines.push((a-x)+','+(b-y))
    x=a;y=b
   }
   if(lines.length>1)path+='M'+points[0].join(',')+'l'+lines.join(' ')+'Z'
  }
 }
}
fs.writeFileSync('data/coastline.js','// Natural Earth 1:50m · tools/map-coasts.cjs\nwindow.MAP_COASTLINE='+JSON.stringify(path)+'\n')
