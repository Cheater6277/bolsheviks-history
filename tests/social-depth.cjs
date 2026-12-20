// node tests/social-depth.cjs [--check] [book-id ...]
const assert = require('node:assert/strict')
global.window = global
global.SOCIAL_BOOK = []
for(const name of ['economy','forces','rights','voices']) require('../data/social-'+name+'.js')
const args = process.argv.slice(2)
const ids = args.filter(arg=>!arg.startsWith('--'))
const seen = new Map()
const rows = []
for (const book of SOCIAL_BOOK) {
  if(ids.length && !ids.includes(book.id)) continue
  const lengths = []
  book.sections.forEach((s,j)=>{
    const key = book.id+'/'+(s.anchor||j+1)
    const paragraphs = s.body.filter(p=>!p.startsWith('## '))
    for(const p of paragraphs){
      const norm=p.replace(/[\s\p{P}]/gu,'')
      if(norm.length<55)continue
      assert(!seen.has(norm),key+' 重复段落 '+seen.get(norm)+' '+p.slice(0,25))
      seen.set(norm,key)
    }
    const body = paragraphs.join('').replace(/\s+/g,'')
    lengths.push(body.length)
    assert(s.refs.length && s.refs.every(n=>book.sources[n-1]?.length>=3),key)
    rows.push({key,n:body.length,han:body.match(/\p{Script=Han}/gu)?.length||0})
  })
  console.log(book.id,lengths.join(' / '))
}
assert(rows.length)
const short = rows.filter(x=>x.n<4000)
console.log('章节',rows.length,'正文非空字符',rows.reduce((a,b)=>a+b.n,0),'汉字',rows.reduce((a,b)=>a+b.han,0),'满 4000 字符',rows.length-short.length)
if(args.includes('--check')) assert.deepEqual(short,[])
