// Small chapter illustrations painted by the same renderer as the interactive map.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({deviceScaleFactor:2})
  await page.goto(pathToFileURL(process.cwd()+'/data/field.html').href)
  const entries=await page.evaluate(()=>{
   const c=document.createElement('canvas')
   c.style.cssText='position:absolute;left:-600px;width:205px;height:150px'
   document.body.append(c)
   const rendered={}
   for(const b of CAMPAIGNS.slice().sort((a,b)=>a.frames[0].date.localeCompare(b.frames[0].date))){
    if(rendered[b.chapter])continue
    battleChart.thumbnail(c,b.frames[0])
    rendered[b.chapter]=c.toDataURL('image/webp',0.88).split(',')[1]
   }
   return rendered
  })
  fs.mkdirSync('assets/battles',{recursive:true})
  for(const [id,data] of Object.entries(entries))
   fs.writeFileSync('assets/battles/'+id+'.webp',Buffer.from(data,'base64'))
  console.log(Object.keys(entries).length+' battle sketches')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
