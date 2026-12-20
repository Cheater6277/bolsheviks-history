// node tools/coast.cjs tmp/land.json
// https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson
// Only coastline. No present-day borders are used as a proxy for historical ones.
const fs=require('node:fs')
const land=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const paths=land.features.map(({geometry:{coordinates,type}})=>{
 if(type!=='Polygon')throw Error(type)
 return coordinates.map(ring=>'M'+ring.map(([lon,lat])=>[Math.round((lon+105)*4),Math.round((82-lat)*5.75)].join(',')).join(' ')+'Z').join('')
}).join('')
fs.writeFileSync('assets/world/land.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 380"><title>Natural Earth · 1:110m Land</title><path fill="#496563" stroke="#77918b" stroke-width="1" fill-rule="evenodd" d="'+paths+'"/></svg>\n')
