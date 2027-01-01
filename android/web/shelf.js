const volumes=[
 ['革命与生存','1914 — 1922','thumbs/480/archive/trench.webp'],
 ['一国与世界','1922 — 1928','thumbs/480/v2/archive/lenin.webp'],
 ['钢铁与面包','1928 — 1939','thumbs/480/v3/archive/giant.webp'],
 ['人民与祖国','1939 — 1945','thumbs/480/v4/archive/berlin.webp'],
 ['胜利以后','1945 — 1954','v5/37.jpg'],
 ['解冻与权力','1954 — 1964','v6/44.jpg'],
 ['鼎盛与停滞','1964 — 1982','v7/51.jpg'],
 ['改革与解体','1982 — 1991','v8/59.jpg']
]
const shelf=document.querySelector('#volumes')
volumes.forEach(([title,period,path],i)=>{
 const link=document.createElement('a')
 link.className='row'
 link.href=i?'volume-'+(i+1)+'.html':'index.html'
 link.innerHTML='<em>0'+(i+1)+'</em><img alt="" src="assets/'+path+'"><div><b>'+title+'</b><small>'+period+'</small></div>'
 shelf.append(link)
})
function recent(){
 let item
 try{item=JSON.parse(localStorage.getItem('androidRecent'))}catch{}
 if(!item||!/^\/(?:(?:index|volume-[2-8])\.html#chapter\/\d+\/resume|data\/turn\/\d+\.html#resume)$/.test(item.url))return
 const card=document.querySelector('#resume')
 card.href=item.url
 card.classList.add('continue')
 card.querySelector('small').textContent=item.book
 card.querySelector('h2').textContent=item.title
 card.querySelector('strong').textContent='继续阅读　⟶'
 if(item.vol>1){
  card.querySelector('img').src='assets/'+volumes[item.vol-1][2]
  card.querySelector('.annotation').hidden=true
 }
}
window.addEventListener('pageshow',recent)
recent()
