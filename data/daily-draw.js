// 地物据各战图列出的分期底本绘制。无轮廓的建筑只画点，避免把现代街廓当成战时测绘。
;window.dailyDrawing=(()=>{
 const block=(ctx,xy,k,row,active)=>{
  const [name,lon,lat,,shape,length,angle=0]=row
  const [x,y]=xy([lon,lat])
  ctx.save()
  ctx.fillStyle=active?'#f9c96f':'#a59a80'
  ctx.strokeStyle=active?'#953f1b':'#675442'
  ctx.lineWidth=active?2.8:1.15
  ctx.beginPath()
  if(Array.isArray(shape)){
   shape.map(xy).forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v))
   ctx.closePath()
  }else if(shape&&length){
   ctx.translate(x,y)
   ctx.rotate(angle*Math.PI/180)
   ctx.rect(-shape*k/222400,-length*k/222400,shape*k/111200,length*k/111200)
  }else{
   ctx.moveTo(x,y-5);ctx.lineTo(x+5,y);ctx.lineTo(x,y+5);ctx.lineTo(x-5,y);ctx.closePath()
  }
  ctx.fill();ctx.stroke();ctx.restore()
 }
 function ground(ctx,cam,w,h,book,selection,hits){
  const xy=periodMap.project(cam,w,h)
  const streets=book.streets||[],buildings=book.buildings||[]
  const width=Math.max(3.7,Math.min(18,cam.k*12/111200))
  for(let pass=0;pass<2;pass++)streets.forEach((row,i)=>{
   const coords=row[1].map(xy),key='r'+i
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
   ctx.lineWidth=width+(pass?0:1.65)
   ctx.strokeStyle=pass?(selection===key?'#ffcf72':'#fff7df'):'#a59b7f'
   ctx.beginPath()
   coords.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y))
   ctx.stroke();ctx.restore()
   if(pass)hits.push({path:coords,key})
  })
  buildings.forEach((row,i)=>block(ctx,xy,cam.k,row,'b'+i===selection))
 }
 function legend(ctx,cam,w,h,book,selection,hits,place,focus,priority=false){
  const xy=periodMap.project(cam,w,h)
  const streets=book.streets||[],buildings=book.buildings||[]
  const hot=([i,r])=>('b'+i===selection?2:r[0]===focus?1:0)
  const marks=Array.from(buildings.entries()).sort((a,b)=>hot(b)-hot(a))
  for(const [i,row] of marks){
   if(priority!==!!hot([i,row]))continue
   const [title,lon,lat]=row,[x,y]=xy([lon,lat]),key='b'+i
   if(x<0||x>w||y<0||y>h)continue
   ctx.save()
   ctx.beginPath();ctx.arc(x,y,key===selection?6:4,0,Math.PI*2)
   ctx.fillStyle=key===selection?'#9f3018':'#634026';ctx.fill()
   ctx.lineWidth=1.6;ctx.strokeStyle='#fffaea';ctx.stroke();ctx.restore()
   const box=place(title,x,y,{color:'#69441d',size:w<450?12:14,offset:priority?13:6})
   hits.push({key,x,y})
   if(box)hits.push({key,box})
  }
  if(priority)return
  for(const [i,[name,pts]] of streets.entries()){
   const q=pts.map(xy)
   for(let j=1;j<q.length;j++){
    const [a,b]=q[j-1],[x,y]=q[j]
    if(Math.hypot(x-a,y-b)<60)continue
    const box=place(name,(a+x)/2,(b+y)/2,{color:'#705c39',size:12,soft:true})
    if(box){hits.push({key:'r'+i,box});break}
   }
  }
 }
 return {ground,legend}
})()
