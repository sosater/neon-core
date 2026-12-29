// Fixed profile cels and live combinations use the same poses, pixel grid and pivot.
const actorSprites=(()=>{
 const art=actorArt
 const portraits=new Image()
 let ready=false
 portraits.onload=()=>{
  const canvas=document.createElement('canvas')
  canvas.width=portraits.width;canvas.height=portraits.height
  const c=canvas.getContext('2d')
  c.drawImage(portraits,0,0)
  try{
   art.setHeads(new Uint32Array(c.getImageData(0,0,canvas.width,canvas.height).data.buffer))
   ready=true
  }catch(e){if(e.name!=='SecurityError')throw e}
 }
 portraits.src='actors/heads.png?v=042'
 const sheets=new Map(),cache=new Map()
 function loadSquad(actors){
  const ids=new Set(actors.map(o=>o.modelId))
  for(const id of sheets.keys())if(!ids.has(id))sheets.delete(id)
  for(const id of ids){
   if(sheets.has(id))continue
   const image=new Image()
   sheets.set(id,image)
   image.src='actors/'+id+'.png?v=042'
  }
 }
 const gunShape={pistol:0,smg:1,shotgun:2,rifle:3,battle:3}
 function model(id,o){
  const m=art.roster[id]
  if(!o)return m
  const w=arms[o.gun],gear=!o.role&&data.attachments[o.gun]?w.attachment?.style:''
  const gun=gunShape[w.profile]
  const battle=w.profile==='battle'
  return gun===m.gun&&!gear&&!battle?m:{...m,gun,gear,battle}
 }
 function stepFrame(id,distance,size,reverse){
  const stride=heroes[id]?.stride||.76
  const phase=Math.floor(distance*6/(stride*size))%12
  return reverse?(12-phase)%12:phase
 }
 function select(id,face,distance,size,moving,t,armed,o){
  const run=o.runBlend||0
  const aim=armed&&(o.raise>.2||o.reload!==null||o.age<.12)
  const angle=aim?o.a:face===3?Math.PI:face===0?-Math.PI/2:face===1?Math.PI/2:0
  const vertical=Math.abs(Math.sin(angle))>.77
  const view=vertical?(Math.sin(angle)>0?1:2):0
  const reverse=aim&&moving&&Math.cos(o.heading-angle)<0
  const step=moving?stepFrame(id,distance,size,reverse):-1
  const transition=run>0&&run<1
  const shift=Math.round(run*7)/7
  const rise=aim?Math.round(o.raise*7)/7:0
  const tilt=Math.atan2(Math.sin(angle),Math.abs(Math.cos(angle)))*180/Math.PI
  const yaw=aim?Math.round((vertical?90-Math.abs(tilt):tilt)/4)*4:0
  const mirror=vertical?aim&&Math.abs(Math.cos(angle))>.1&&Math.cos(angle)<0:Math.cos(angle)<0
  const opt={view,free:!armed,rise,step,run:shift,yaw}
  let key='idle',i=Math.floor(t/cast[id].beat)%8
  if(moving){
   key=run>=.5?'run':'walk';i=step
   if(transition){
    // Retain the planted foot on an interrupted acceleration or deceleration.
    const braking=o.sprinting===false||o.runPhase<(o.lastStridePhase??0)
    key=braking?'brake':'start'
    i=Math.round((braking?1-run:run)*7)
    opt.phase=step
   }
   o.lastStridePhase=o.runPhase
  }
  if(armed){
   const gait=run>=.5?'run':'walk'
   const struck=combatTime-o.hitTime
   if(o.age<.21){
    key='fire'
    i=o.age<.035?1:o.age<.065?2:Math.min(7,3+Math.floor((o.age-.065)/.029))
   }else if(o.reload!==null){
    key='reload';i=Math.min(11,Math.floor(o.reload*12))
   }else if(struck>=0&&struck<.21){
    key='hit';i=1+Math.floor(struck/.043)
   }else if(o.raise>0&&o.raise<1){
    key='draw';i=Math.round(7*o.raise)
   }else if(aim){
    key=moving?'aim':'draw';i=moving?step:7
   }
   if(moving&&((key==='aim'&&run>.05)||['hit','reload','fire','draw'].includes(key)))opt.locomotion=gait
  }
  opt.external=!!(view||yaw||opt.locomotion)
  return {key,i,opt,mirror}
 }
 function liveTile(m,key,i,opt){
  const id=[m.id,m.gun,m.gear,m.battle,key,i,opt.view,opt.free,opt.step,opt.run,opt.rise,opt.yaw,opt.locomotion,opt.restKey].join(':')
  let tile=cache.get(id)
  if(tile){
   cache.delete(id);cache.set(id,tile)
   return tile
  }
  const pose=art.pose(m,key,i,opt)
  const pixels=art.draw(m,key,i,{...opt,pose})
  // Bound the number of GPU surfaces even during a long burst of new angles.
  let canvas
  if(cache.size>=72){
   const oldest=cache.keys().next().value
   canvas=cache.get(oldest).canvas
   cache.delete(oldest)
  }else{
   canvas=document.createElement('canvas')
   canvas.width=art.W;canvas.height=art.H
  }
  canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),art.W,art.H),0,0)
  tile={canvas,pose}
  cache.set(id,tile)
  return tile
 }
 function stamp(c,m,x,y,size,frame,o){
  const {key,i,opt,mirror}=frame
  const sheet=sheets.get(m.id)
  const baked=sheet?.naturalWidth&&sheet.complete&&m===art.roster[m.id]&&!opt.free&&!opt.external&&
    (opt.phase===undefined||opt.phase===i)
  const entry=baked?actorFrames[m.id][key][i]:null
  const tile=entry?null:liveTile(m,key,i,opt)
  const sign=mirror?-1:1,scale=size/147
  c.save()
  c.imageSmoothingEnabled=false
  c.translate(x,y)
  c.scale(sign*scale,scale)
  if(entry){
   const [sx,sy,w,h,dx,dy]=entry
   c.drawImage(sheet,sx,sy,w,h,dx,dy,w,h)
  }else c.drawImage(tile.canvas,-art.X,-art.Y)
  c.restore()
  if(!o)return
  const p=tile?.pose||art.pose(m,key,i,opt)
  const world=([a,b])=>[x+sign*a*scale,y+b*scale]
  const [mx,my]=world(p.muzzle)
  if(o.age===0)o.muzzle={x:mx,y:my,when:combatTime}
  return weaponEffects(o,y,sign,m.gun===2,m.gun===0,mx,my,p.angle*Math.PI/180,world(p.grip),!opt.external)
 }
 function draw(c,id,x,y,size,face,distance,moving,t,armed,o){
  const frame=select(id,face,distance,size,moving,t,armed,o)
  const actor=armed?o:null
  const m=model(id,actor)
  if(m.gear||m.battle)frame.opt.external=true
  return stamp(c,m,x,y,size,frame,actor)
 }
 function rest(c,id,x,y,size,pet,p,ms,release){
  const restKey=[pet,ms,p.hip[1].toFixed(1),Math.round((release||0)*20)].join('/')
  const opt={free:true,rest:p,restKey}
  stamp(c,model(id),x,y,size,{key:'idle',i:0,opt,mirror:pet})
 }
 function fall(c,o,x,y,size,age){
  const i=Math.min(8,Math.floor(age*8/landAt[o.death]))
  stamp(c,model(o.modelId,o),x,y,size,{key:'fall',i,opt:{},mirror:Math.cos(o.a)<0})
 }
 return {get ready(){return ready},loadSquad,draw,rest,fall,select}
})()
