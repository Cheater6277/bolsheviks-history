'use strict'
// Equirectangular local charts with north at the top. Positions are longitude,
// latitude. Fit the *union* of two scenes when comparing successive lines.
window.battleChart=(()=>{
 const land=new Path2D(window.MAP_COASTLINE)
 const water=window.BATTLE_WATER.map(([rank,x,y,u,v,d])=>({rank,x,y,u,v,path:new Path2D(d)}))
 const ink={r:'#b02c20',b:'#21557c',n:'#363831'}
 const cap=(x,l,h)=>Math.min(h,Math.max(l,x))
 const guide=[
  ['波罗的海',18,57],['芬兰湾',26.1,59.77],['黑海',33,43.25],['亚速海',36.6,46.18],
  ['拉多加湖',31.5,60.88],['里海',50.6,44.4],['日本海',134.2,41.7],['贝加尔湖',108,53.6],
  ['伏尔加河',45.4,56.2],['伏尔加河',45.8,51.48],['顿河',43.33,49.18],['第聂伯河',31.8,49.1],
  ['维斯瓦河',20.16,52.55],['鄂毕河',82.4,55.5],['第聂伯河',30.3,53.5],['波罗的海',14.4,55.3]
 ]
 function fit(frames,w,h,small=false){
  const points=frames.flatMap(f=>[...f.spots.map(s=>s.slice(2,4)),...f.front.flat(),...f.moves.flatMap(m=>m[1])])
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.max(...ys),right=Math.max(...xs),bottom=Math.min(...ys)
  const x=(left+right)/2,y=(top+bottom)/2,cos=Math.cos(y*Math.PI/180)
  const k=Math.min((w-(small?26:96))/Math.max(.04,(right-left)*cos),(h-(small?28:95))/Math.max(.04,top-bottom))
  return {x,y,k:Math.max(1,k),cos}
 }
 function pixel(camera,w,h){
  return ([x,y])=>[w*.5+(x-camera.x)*camera.k*camera.cos,h*.5-(y-camera.y)*camera.k]
 }
 function path(ctx,pts){
  ctx.beginPath()
  pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
 }
 function stroke(ctx,color,width,dash=[]){
  ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 function terrain(ctx,w,h,cam,small,historical=false){
  const {k,x,y,cos}=cam
  const point=pixel(cam,w,h)
  const preserve='#efe6cf',ocean='#b0c9c7'
  const dx=w/(2*cos*k),dy=h/(2*k)
  ctx.fillStyle=historical?preserve:ocean;ctx.fillRect(0,0,w,h)
  ctx.save()
  if(!historical){
  ctx.translate(w/2-k*x*cos,h/2+y*k)
  ctx.scale(k*cos/100,k/100)
  ctx.fillStyle=preserve
  ctx.fill(land,'evenodd')
  ctx.lineWidth=100/k;ctx.strokeStyle='#648d90';ctx.stroke(land)
  ctx.scale(.1,.1)
  for(const r of water){
   if(r.x>x+dx||r.y>y+dy||r.u<x-dx||r.v<y-dy)continue
   if(r.rank===0){
    ctx.fillStyle=ocean;ctx.fill(r.path)
    ctx.lineWidth=720/k;ctx.strokeStyle='#789f9d';ctx.stroke(r.path)
   }else{
    ctx.lineWidth=(r.rank<4?1550:940)/k
    ctx.strokeStyle='#76a4ac';ctx.stroke(r.path)
   }
  }
  }
  ctx.restore()
  const interval=[.01,.025,.05,.1,.25,.5,1,2,5,10,20,45,90].find(v=>v*k*cos>=(small?24:50))||90
  ctx.beginPath()
  for(let lon=Math.ceil((x-dx)/interval)*interval;lon<x+dx;lon+=interval){
   const [left]=point([lon,0])
   ctx.moveTo(left,0);ctx.lineTo(left,h)
  }
  for(let lat=Math.ceil((y-dy)/interval)*interval;lat<y+dy;lat+=interval){
   const [,top]=point([0,lat])
   ctx.moveTo(0,top);ctx.lineTo(w,top)
  }
  stroke(ctx,'#76624536',.8)
  if(small||historical)return
  ctx.textAlign='center';ctx.fillStyle='#39666f';ctx.font='italic 12px system-ui'
  const printed=[]
  for(const [s,lon,lat] of guide){
   const [a,b]=point([lon,lat])
   if(a<35||a>w-35||b<26||b>h-18||k>220||printed.some(p=>Math.abs(p[0]-a)<86&&Math.abs(p[1]-b)<50))continue
   ctx.fillText(s,a,b)
   printed.push([a,b])
  }
 }
 function partial(line,t){
  const len=line.slice(1).map(([x,y],i)=>Math.hypot(x-line[i][0],y-line[i][1]))
  let left=len.reduce((a,b)=>a+b,0)*t
  const shown=[line[0]]
  for(const [j,n] of len.entries()){
   if(n<.01)continue
   const [x,y]=line[j],[a,b]=line[j+1]
   if(left>=n){shown.push([a,b]);left-=n}
   else{
    if(left>.01)shown.push([x+(a-x)*left/n,y+(b-y)*left/n])
    break
   }
  }
  return shown
 }
 function arrow(ctx,pts,side,power){
  if(pts.length<2)return
  const [x,y]=pts.at(-1),[x0,y0]=pts.at(-2)
  const angle=Math.atan2(y-y0,x-x0)
  path(ctx,pts)
  stroke(ctx,'#fffbebeb',power*1.9)
  stroke(ctx,ink[side],power)
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle)
  ctx.scale(power,power)
  path(ctx,[[.65,0],[-3.8,-2.2],[-3.05,0],[-3.8,2.2]])
  ctx.closePath();ctx.fillStyle=ink[side];ctx.fill()
  ctx.restore()
 }
 function overlay(ctx,w,h,cam,frame,prior,t,small,active=-1){
  const point=pixel(cam,w,h)
  ctx.save()
  ctx.lineJoin='round';ctx.lineCap='round'
  const thickness=small?2.2:w<500?3.8:5
  if(prior){
   ctx.save()
   ctx.globalAlpha=.53
   if(prior.front.length){
    for(const line of prior.front){path(ctx,line.map(point));stroke(ctx,'#57503c',thickness*.85,[2,6])}
   }else{
    for(const [,route] of prior.moves){path(ctx,route.map(point));stroke(ctx,'#65573e',thickness*.85,[2,6])}
   }
   ctx.restore()
  }
  for(const [i,line] of frame.front.entries()){
   ctx.save()
   ctx.globalAlpha=frame.opacity?.[i]??1
   path(ctx,line.map(point))
   if(frame.opacity&&window.operationAtlas.closed(line)){
    ctx.save()
    ctx.clip()
    ctx.fillStyle='#8a512415';ctx.fillRect(0,0,w,h)
    ctx.beginPath()
    for(let x=-h;x<w;x+=8){ctx.moveTo(x,h);ctx.lineTo(x+h,0)}
    stroke(ctx,'#57381555',1.2)
    ctx.restore()
    path(ctx,line.map(point))
   }
   stroke(ctx,'#fff7e6ce',thickness*2.2)
   stroke(ctx,'#393427',thickness*.78,[7,4])
   ctx.restore()
  }
  for(const [i,[side,route]] of frame.moves.entries()){
   ctx.save()
   if(active!==-1&&i!==active)ctx.globalAlpha=.25
   arrow(ctx,partial(route.map(point),t),side,thickness*(active===i?1.3:1))
   ctx.restore()
  }
  if(small)for(const [type,,lon,lat,side] of frame.spots){
   const [a,b]=point([lon,lat])
   ctx.beginPath();ctx.arc(a,b,type==='c'?3.6:2.8,0,7)
   ctx.fillStyle=ink[side];ctx.fill();stroke(ctx,'#fffaea',1.2)
  }
  ctx.restore()
 }
 function prepare(canvas,w,h){
  const ratio=Math.min(2,window.devicePixelRatio||1)
  const width=Math.round(w*ratio),height=Math.round(h*ratio)
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const ctx=canvas.getContext('2d')
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.clearRect(0,0,w,h)
  return ctx
 }
 function thumbnail(canvas,frame){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const cam=fit([frame],w,h,true),ctx=prepare(canvas,w,h)
  terrain(ctx,w,h,cam,true)
  overlay(ctx,w,h,cam,frame,null,1,true)
 }
 return {cap,fit,pixel,terrain,overlay,prepare,thumbnail,ink}
})()
