// 由原有阅读清单生成首屏。HTML、同一版的打包资源和书籍原文件可以一起离线使用。
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const {Script}=require('node:vm')
const {loadVolume,pages}=require('./build-index.cjs')
const read=path=>fs.readFileSync(path,'utf8').replaceAll('\r\n','\n')
const folder='data/boot/'
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const marker='<!-- reader:generated -->'
const end='<!-- /reader:generated -->'
const titles=[
 ['革命与生存','1914 — 1922'],['一国与世界','1922 — 1928'],['钢铁与面包','1928 — 1939'],
 ['人民与祖国','1939 — 1945'],['胜利以后','1945 — 1954'],['解冻与权力','1954 — 1964'],['鼎盛与停滞','1964 — 1982'],
 ['改革与解体','1982 — 1991'],['世界与苏联','国际史别册'],['时代人物志','人物传记']
]
function preview(file,i){
 const [title,period]=titles[i]
 const chapters=i<pages.length?loadVolume(file).CHAPTERS:[]
 const lines=chapters.map(c=>'<template data-intro="'+c.id+'"><b>'+escape(c.title)+'</b><p>'+escape(c.lead||c.question)+'</p></template>').join('\n')
 const question=chapters[0]?.question||read(file).match(/name="description" content="([^"]+)"/)[1]
 return '<div id="readerOpening"><div><small>★　布尔什维克　 /　'+period+'</small><b>'+title+'</b><p>'+escape(question)+'</p></div></div>\n'+lines
}
// 相同顺序的跨卷资料共用一个 URL。图册和分卷正文各自按需加载。
const starts={
 'data/previews.js':'opening','data/v2/sources.js':'early','data/v4/docs.js':'war',
 'data/v5/init.js':'after','data/v7/init.js':'seventh','data/v8/chapters.js':'eighth','data/directory.js':'catalog',
 'data/case-reader.js':'reading','data/guide.js':'guide','data/social-reader.js':'reader',
 'data/coastline.js':'geography','data/lives-revolution.js':'lives'
}
function groups(files){
 const chunks=[]
 for(const file of files){
  if(starts[file])chunks.push({name:starts[file],items:[]})
  chunks.at(-1).items.push(file)
 }
 return chunks
}
module.exports=function buildBoot(generate,verify){
 const expected=new Set()
 if(!verify){
  fs.mkdirSync(folder,{recursive:true})
  fs.mkdirSync('data/text',{recursive:true})
 }
 require('./build-text.cjs')(titles,generate)
 function pack(label,str,ext='js'){
  str=str.replace(/[ \t]+$/gm,'').trimEnd()+'\n'
  if(ext==='js')new Script(str,{filename:label+'.js'})
  const digest=createHash('sha256').update(str).digest()
  const path=folder+label+'-'+digest.toString('hex').slice(0,12)+'.'+ext
  if(!expected.has(path)){generate(path,str);expected.add(path)}
  return {path,integrity:'sha256-'+digest.toString('base64')}
 }
 const loader=pack('loader',read('data/open-reader.js'))
 for(const [i,file] of [...pages,'world.html','people.html'].entries()){
  let page=read(file)
  const list=page.split('<template id="readingFiles">')[1].split('</template>')[0]
  const js=Array.from(list.matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1])
  const css=Array.from(list.matchAll(/<link rel="stylesheet" href="([^"]+)">/g),m=>m[1])
  if(!css.length||!js.length||!page.includes(marker)||!page.includes(end))throw Error('检查入口 '+file)
  // 以文档为基准插入打包后的样式，保留 SVG 页内裁切路径。
  const style=pack(file.slice(0,-5),css.map(f=>read(f).replace(/url\(\.\.\/assets\//g,'url(assets/')).join('\n'),'css')
  const packs=[style,...groups(js).map(({name,items})=>pack(name,items.map(f=>'// '+f+'\n'+read(f)).join('\n;\n')))]
  const manifest=packs.map(({path,integrity})=>'<i data-file="'+path+'" data-integrity="'+integrity+'"></i>').join('\n')
  const boot=marker+'\n<style>'+read('tests/opening.css').trim()+'</style>\n'+
   '<script defer src="'+loader.path+'" onerror="window.readerFallback=true;window.readerRescue&amp;&amp;window.readerRescue()"></script>\n'+end
  page=page.slice(0,page.indexOf(marker))+boot+page.slice(page.indexOf(end)+end.length)
  const body=marker+'\n'+preview(file,i)+'\n<template id="readingBundles">\n'+manifest+'\n</template>\n'+
   '<script>'+read('tests/opening.js').trim()+'</script>\n'+end
  if(i<pages.length)page=page.replace(/(<div id="readingStatus"[^>]*><span>.*?<\/span>).*?(<button type="button".*?<\/button><\/div>)/,'$1 <a href="data/text/book-'+(i+1)+'.html" id="readerText">先读文字版</a> $2')
  const start=page.indexOf(marker,page.indexOf('<template id="readingFiles">'))
  if(start<0)throw Error(file)
  generate(file,page.slice(0,start)+body+page.slice(page.indexOf(end,start)+end.length))
 }
 for(const name of fs.readdirSync(folder)){
  if(expected.has(folder+name)||!/^[-\w]+-[0-9a-f]{12}\.(js|css)$/.test(name))continue
  if(verify)throw Error('请运行 npm run index 更新首屏包 '+name)
  fs.unlinkSync(folder+name)
 }
}
