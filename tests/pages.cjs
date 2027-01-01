// 只把已提交的运行时文件发布到 gh-pages。独立的树沿用同一批 Git 对象。
const {execFileSync}=require('node:child_process')
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
// 校验页需在下载安装包前使用，独立于书内资源和离线清单。
const allowed=['.nojekyll','check-apk','index.html','volume-2.html','volume-3.html','volume-4.html','volume-5.html','volume-6.html','volume-7.html','volume-8.html','world.html','world.js','world.css','data','assets','sw.js','offline.json',
 'style.css','volume.css','volume3.css','volume4.css','experience.css','music.css','reader.css','reader.js',
 'app.js','volume.js','volume3.js','volume4.js','experience.js','music.js',
 'people.html','people.js','people.css','scenes.js','scenes.css','listening.js','listening.css']
const commit=git('rev-parse','main')
if(git('status','--porcelain'))throw Error('请先保存并提交要发布的内容。')
if(git('rev-parse','--abbrev-ref','HEAD')!=='main')throw Error('此脚本从 main 读取网站。')
const rows=git('ls-tree',commit,'--',...allowed).split('\n')
if(rows.length!==allowed.length)throw Error('主分支缺少站点运行文件。')
const tree=execFileSync('git',['mktree'],{input:rows.join('\n')+'\n',encoding:'utf8'}).trim()
const remote=git('ls-remote','--heads','origin','refs/heads/gh-pages')
let parents=[]
if(remote){
 git('fetch','origin','gh-pages')
 const base=git('rev-parse','FETCH_HEAD')
 if(git('rev-parse',base+'^{tree}')===tree){console.log('静态文件与线上分支一致。');process.exit(0)}
 parents=['-p',base]
}
const id=git('commit-tree',tree,...parents,'-m','Publish history reader '+commit.slice(0,10))
execFileSync('git',['push','origin',id+':refs/heads/gh-pages'],{stdio:'inherit'})
console.log('已推送静态网站',id)
