// node tools/territory-base.cjs tmp/territories/countries.json tmp/ne_10m_rivers_lake_centerlines.geojson tmp/territories/regions.json
// Natural Earth public domain ne_50m_admin_0_countries, ne_10m_rivers_lake_centerlines.
// https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
// Reference silhouettes only. The peninsula is stored separately to also show the 1954 transfer.
const fs=require('node:fs')
const read=n=>JSON.parse(fs.readFileSync(process.argv[n],'utf8')).features
const regions={},water=[]
function compact(coords){
 const result=[]
 for(const pair of coords){
  const next=pair.map(c=>Math.round(c*100)/100)
  if(!result.length||next.some((n,i)=>n!==result.at(-1)[i]))result.push(next)
 }
 return result.flat()
}
for(const {properties:{ADM0_A3:code},geometry:g} of read(2)){
 if(!'UKR POL RUS ALB SRB MNE KOS MKD SVN HRV BIH MNG'.split(' ').includes(code))continue
 const parts=g.type==='Polygon'?[g.coordinates]:g.coordinates
 for(const [ring] of parts){
  if(code==='RUS'&&!ring.every(([x,y])=>x>=32&&x<=37&&y>44&&y<47))continue
  if(ring.length<14)continue
  const name=code==='RUS'?'CR':code
  ;(regions[name]||=[]).push(compact(ring))
 }
}
for(const {properties:{iso_3166_2:code},geometry:g} of read(4)){
 if(!['UA-65','UA-23','UA-09','UA-14','CN-HL','CN-LN','CN-JL'].includes(code))continue
 const parts=g.type==='Polygon'?[g.coordinates]:g.coordinates
 regions[code]=parts.filter(([r])=>r.length>40).map(([r])=>compact(r))
}
for(const {properties:{name_en:name},geometry:g} of read(3)){
 if(!/^(Dnieper|Oder|Vistula|Dniester|Liao|Danube|Sungari|Pripyat|Donets|Sava|Southern Bug|Amur|Bug|Drina|Yangtze|Yellow River)$/.test(name))continue
 for(const line of g.type==='LineString'?[g.coordinates]:g.coordinates)water.push(compact(line))
}
fs.writeFileSync('data/territory-base.js','// Natural Earth · tools/territory-base.cjs · coordinates in degrees\nwindow.TERRITORY_BASE='+JSON.stringify({regions,water})+'\n')
