// Historical political layer. Country footprints and military control are independent.
;window.periodMap=(()=>{
 const paths=new WeakMap()
 const path=row=>{
  if(!paths.has(row))paths.set(row,new Path2D(row.d))
  return paths.get(row)
 }
 const ink=['#e5d4aa','#d5dabe','#eee4cc','#d5c6b6','#dadabf','#e6d5bd']
 function dateOf(date){
  const [,year,month,day]=date.match(/^(\d{4})(?:[.-](\d\d))?(?:[.-](\d\d))?/)
  return [year,month||'01',day||'01'].join('-')
 }
 function regions(cam,w,h,date){
  const {k,x,y,cos}=cam,dx=w/(2*k*cos),dy=h/(2*k)
  const visible=({box:[a,b,c,d]})=>a<=x+dx&&c>=x-dx&&b<=y+dy&&d>=y-dy
  return [PERIOD_GEO.at(dateOf(date)).filter(visible),(PERIOD_GEO.lakes||[]).filter(visible)]
 }
 // 4 October 1939 supplementary protocol, generalised between named river junctions.
 const division=[[23.59,53.94],[23.51,53.89],[23.27,53.94],[23.02,53.89],[22.81,53.88],[22.5,53.7],[22.24,53.67],[21.69,53.5],[21.8,53.38],[21.88,53.23],[21.71,53.13],[21.85,52.98],[21.91,52.8],[22.32,52.66],[22.54,52.39],[23.01,52.34],[23.63,52.15],[23.65,52.08],[23.53,51.92],[23.64,51.55],[23.72,51.26],[24.04,50.87],[24.15,50.72],[24.28,50.48],[24.25,50.38],[23.75,50.37],[23.14,50.25],[22.71,50.23],[22.69,50.02],[22.78,49.78],[22.3,49.57],[22.43,49.39],[22.6,49.2],[22.89,49.0]]
 function paint(ctx,cam,w,h,date,overlay=false){
  const {k,x,y,cos}=cam
  const [land,lakes]=regions(cam,w,h,date)
  ctx.save()
  ctx.translate(w/2-k*x*cos,h/2+y*k)
  ctx.scale(k*cos/100,k/100)
  ctx.lineJoin='round'
  ctx.globalAlpha=overlay ? .28 : 1
  for(const r of land){
   ctx.fillStyle=r.id==='russia'?'#c5d5bd':ink[Array.from(r.id).reduce((s,t)=>s+t.charCodeAt(0),0)%ink.length]
   ctx.fill(path(r),'evenodd')
  }
  ctx.globalAlpha=1
  ctx.lineWidth=(overlay?150:110)/k;ctx.strokeStyle=overlay?'#79568b':'#79694e'
  if(overlay)ctx.setLineDash([420/k,320/k])
  for(const r of land)ctx.stroke(path(r))
  ctx.setLineDash([])
  for(const r of lakes){ctx.fillStyle='#a9cbd2';ctx.fill(path(r),'evenodd')}
  ctx.restore()
  if(dateOf(date)>='1939-10-04'&&dateOf(date)<='1941-06-22'){
   const xy=project(cam,w,h)
   ctx.save();ctx.beginPath()
   division.map(xy).forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b))
   ctx.lineWidth=3.8;ctx.strokeStyle='#fff4dc';ctx.stroke()
   ctx.setLineDash([8,3,2,3]);ctx.lineWidth=2.4;ctx.strokeStyle='#a35812';ctx.stroke();ctx.restore()
  }
  return land
 }
 function prepare(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2.5)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  const ctx=canvas.getContext('2d')
  ctx.setTransform(d,0,0,d,0,0)
  return {ctx,w,h}
 }
 function fit([l,b,r,t],w,h,padding=36,minSpan=.01){
  const x=(l+r)/2,y=(t+b)/2,cos=Math.cos(y*Math.PI/180)
  const k=Math.min((w-padding*2)/Math.max(minSpan,(r-l)*cos),(h-padding*2)/Math.max(minSpan,t-b))
  return {x,y,cos,k:Math.max(.1,k)}
 }
 const project=({x,y,k,cos},w,h)=>([a,b])=>[w/2+(a-x)*k*cos,h/2+(y-b)*k]
 function scale(ctx,w,h,cam){
  const m=Math.min(72,w/4)*111.2/cam.k,p=10**Math.floor(Math.log10(m)),km=p*(m/p>=5?5:m/p>=2?2:1)
  const len=km*cam.k/111.2
  ctx.save();ctx.translate(12,h-11)
  ctx.fillStyle='#fffcf1df';ctx.fillRect(-5,-24,Math.max(len,51)+11,31)
  ctx.fillStyle='#20383b';ctx.font='600 11px system-ui';ctx.textAlign='left'
  ctx.fillText((km>=1?Math.round(km)+' km':Math.round(km*1000)+' m'),0,-7)
  ctx.fillRect(0,-1,len,2);for(const a of [0,len])ctx.fillRect(a,-3,1,6)
  ctx.restore()
 }
 function labels(ctx,w,h){
  const boxes=[[0,h-39,95,h],[w-53,0,w,150]]
  function place(text,x,y,{color='#213335',size=13,offset=9,soft=false}={}){
   ctx.save()
   ctx.font=(soft?'500 ':'bold ')+size+'px system-ui'
   const len=ctx.measureText(text).width/2+3,m=size*.6+2
   const candidates=soft?[[0,0]]:[[0,-offset-m],[0,offset+m],[len+offset,0],[-len-offset,0],[len,-offset-m],[-len,-offset-m],[len,m+offset],[-len,m+offset]]
   for(const [dx,dy] of candidates){
    const a=x+dx,b=y+dy,box=[a-len,b-m,a+len,b+m]
    if(box[0]<3||box[2]>w-3||box[1]<3||box[3]>h-3||boxes.some(([l,t,r,u])=>l<box[2]&&r>box[0]&&t<box[3]&&u>box[1]))continue
    boxes.push(box)
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle=soft?'#fff7e278':'#fff9eb';ctx.lineWidth=3.4;ctx.lineJoin='round'
    ctx.strokeText(text,a,b);ctx.fillStyle=color;ctx.fillText(text,a,b);ctx.restore()
    return box
   }
   ctx.restore()
  }
  return {boxes,place}
 }
 function interact(canvas,api){
  const pointers=new Map()
  const at=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  let moved=false,start
  const pos=()=>{
   const [a,b=a]=pointers.values()
   return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
  }
  function zoom(ratio,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
   const c=api.cam,k=Math.max(api.base/2,Math.min(Math.max(api.base*12,api.maxK||0),c.k*ratio))
   c.x+=(x-canvas.clientWidth/2)*(1/c.k-1/k)/c.cos
   c.y-=(y-canvas.clientHeight/2)*(1/c.k-1/k)
   c.k=k;api.draw()
  }
  canvas.onpointerdown=e=>{
   if(e.button!==0)return
   if(!pointers.size){moved=false;start=at(e)}
   else moved=true
   pointers.set(e.pointerId,at(e));canvas.setPointerCapture(e.pointerId);api.stop?.()
  }
  canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return
   const [x,y,d]=pos(),a=at(e),c=api.cam
   if(!moved&&Math.hypot(a[0]-start[0],a[1]-start[1])<5)return
   moved=true;pointers.set(e.pointerId,a)
   if(!api.pan())return
   const [u,v,g]=pos()
   c.x-=(u-x)/(c.k*c.cos);c.y+=(v-y)/c.k
   if(d&&g)zoom(g/d,u,v)
   else api.draw()
  }
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
  canvas.onpointerup=e=>{
   if(pointers.delete(e.pointerId)&&!moved)api.tap(...at(e))
  }
  canvas.onwheel=e=>{if(api.pan()&&!e.ctrlKey){e.preventDefault();zoom(e.deltaY>0 ? .84 : 1.19,...at(e))}}
  canvas.onkeydown=e=>{
   if(['+','=','-'].includes(e.key))zoom(e.key==='-' ? .7 : 1.4)
   else if(e.key.startsWith('Arrow')){
    const c=api.cam
    c.x+=({'ArrowLeft':-45,'ArrowRight':45}[e.key]||0)/(c.k*c.cos)
    c.y+=({'ArrowDown':-45,'ArrowUp':45}[e.key]||0)/c.k;api.draw()
   }else return
   e.preventDefault()
  }
  return zoom
 }
 function credit(){
  const g=PERIOD_GEO
  return '<a target="_blank" rel="noopener" href="'+g.url+'">'+g.credit+' ↗</a> · <a target="_blank" rel="noopener" href="'+g.license+'">CC BY-NC-SA 4.0</a> · 选区及简化沿用同许可。水系取自 Natural Earth。1939 年 10 月 4 日至 1941 年 6 月 22 日的赭色点划线按<a target="_blank" rel="noopener" href="https://ru.wikisource.org/wiki/%D0%94%D0%BE%D0%BF%D0%BE%D0%BB%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%BF%D1%80%D0%BE%D1%82%D0%BE%D0%BA%D0%BE%D0%BB_%D0%BC%D0%B5%D0%B6%D0%B4%D1%83_%D0%A1%D0%BE%D1%8E%D0%B7%D0%BE%D0%BC_%D0%A1%D0%A1%D0%A0_%D0%B8_%D0%93%D0%B5%D1%80%D0%BC%D0%B0%D0%BD%D0%B8%D0%B5%D0%B9_%D0%BE%D1%82_04.10.1939">德苏补充议定书 ↗</a>概绘波兰境内分界。'
 }
 return {regions,path,paint,project,prepare,labels,scale,interact,fit,credit,dateOf}
})()
