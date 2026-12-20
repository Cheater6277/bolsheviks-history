// 发布树只需列出相对路径，不依赖仓库名或域名。
const fs = require('node:fs')
function files(folder=''){
  return fs.readdirSync(folder || '.', {withFileTypes:true}).flatMap(item=>{
    const path=folder+item.name
    if(item.isDirectory())return folder||['assets','data'].includes(path)?files(path+'/'):[]
    return folder||(/\.(html|css|js)$/.test(path)&&path!=='sw.js')?[path]:[]
  })
}
const entries = files().sort()
const manifest = JSON.stringify(entries, null, 2)+'\n'
if(process.argv.includes('--check')){
  require('node:assert/strict').equal(fs.readFileSync('offline.json','utf8').replaceAll('\r',''),manifest,'离线文件清单有变化，请运行 npm run index')
}else{
  fs.writeFileSync('offline.json',manifest)
  const size=entries.reduce((total,path)=>total+fs.statSync(path).size,0)
  console.log(entries.length+' 个离线文件，约 '+Math.ceil(size/1e6)+' MB')
}
