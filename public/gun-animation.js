// Coordinates are in street units. Reflection keeps the receiver on top for both hands.
const drawGun = (() => {
 const ink='#0b0816', steel='#8688a1', edge='#d3d8e6', brass='#ffbe56'
 const sleeves=[
  ['#40134d','#892499','#db62e0'],
  ['#50212d','#aa3432','#ed795b'],
  ['#623521','#d48b28','#ffe37f']
 ]
 const weapons=new WeakMap()
 const mix=(a,b,k)=>a+(b-a)*k
 function ease(a,b,v){
  const n=Math.max(0,Math.min(1,(v-a)/(b-a)))
  return n*n*(3-2*n)
 }
 const pulse=(v,a,b,c,d)=>ease(a,b,v)*(1-ease(c,d,v))

 // The combat torso has no baked arms. Use the character's own jacket,
 // head, sleeves and gloves from the same atlas as the walking legs.
 const cuts=[
   {chest:19,head:84,sleeve:[294,104,17,28],cuff:[293,131,18,19]},
   {chest:31,head:78,sleeve:[276,76,29,25],cuff:[261,119,30,30]},
   {chest:19,head:87,sleeve:[305,107,13,22],cuff:[300,130,13,18]}
 ]
 return function drawGun(ctx,o,t,hip,zoom=1){
  const {gun,raise,reload,age}=o
  const {id,scale,runBlend,swing}=hip
  const {profile:model,barrel,attachment:mount,capacity}=arms[gun]
  const shotgun=model==='shotgun',compact=model==='smg',battle=model==='battle'
  const automatic=compact||battle||model==='rifle'
  const long=shotgun||automatic, loading=reload!=null, r=reload??0
  // Keep the gun on one shoulder across the vertical axis. A tiny change in
  // joystick X must not mirror a lowered weapon from one hip to the other.
  const lateral=Math.cos(o.a)
  const vertical=Math.abs(Math.sin(o.a))>.8
  const side=!vertical&&lateral<0?-1:1
  const [shadow,cloth,seam]=sleeves[id]
  const atlas=actorSheet(people[id]),cut=cuts[id],rig=walkRig[id]
  const unit=atlas.width/900
  const heavy=id===1
  function patch([u,v,w,h],x,y,width,height){
   ctx.drawImage(atlas,u*unit,v*unit,w*unit,h*unit,x,y,width,height)
  }
  function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function part(x,y,a,fn){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore()
  }

  const grip=compact?7:long?5.8:8.6
  const well=compact?2.45:battle?3.5:automatic?3:-.65
  const cock=shotgun?pulse(age,.105,.197,.235,.333):pulse(age,0,.012,.029,.065)
  const reloadCock=shotgun?pulse(r,.828,.868,.88,.935):pulse(r,.73,.789,.8,.842)
  const pump=Math.max(cock,reloadCock)
  // Very short impulse, delayed shoulder reaction, then a small settling dip.
  const strength=compact?.5:battle?1.03:automatic?.73:shotgun?1.12:1
  const duration=compact?.068:battle?.139:automatic?.097:shotgun?.157:.105
  // Vary the impulse per round, never per repaint. The firing pose is
  // reproducible at the same instant even on devices with variable refresh.
  const seed=Math.sin((o.ammo||0)*13.17+gun*9.31)
  const stroke=age/duration
  const kick=strength*(1+seed*.07)*(pulse(stroke,0,.14,.23,1)-.09*pulse(stroke,.85,1.15,1.3,1.72))
  const brace=strength*pulse(stroke,0,.29,.4,1.5)
  const aim=ease(0,1,raise)
  const chest=pulse(r,0,.14,.91,1)
  const yaw=Math.atan2(Math.sin(o.a),lateral*side)
  const rear=vertical&&Math.sin(o.a)<0, profile=!vertical
  // Lean in travel space even while tracking a target behind the player.
  const forward=Math.cos(o.heading??o.a)*side
  const depth=Math.sin(o.heading??o.a)
  const lean=(profile?(.087*aim+.018-brace*(long?.15:.085)):0)
    +runBlend*forward*(.15-.045*aim)
  const tuck=1-.045*runBlend*Math.abs(depth)
  const shoulderY=-(rig.hip-104)*scale
  const anchorX=-shoulderY*Math.sin(lean)
  const anchorY=shoulderY*Math.cos(lean)*tuck
  const ox=hip.x+side*anchorX,oy=hip.y+anchorY
  // Front and back views project the grip near the sternum. Shorten only
  // the barrel axis, keeping gloves, pump and flash in the same projection.
  const ready=profile?(long?.34:.69):rear?-.86:(long?.94:1.15)
  const carry=ready+(profile?0:(rear?.28:-.34)*lateral)+(rear?-1:1)*(runBlend*.15+(1-runBlend)*.035*Math.sin(t*.003))
  const reloadPitch=(compact?-.46:battle?-.27:long?-.21:-.49)+.1*pulse(r,.38,.54,.56,.67)
  const pitch=long?(battle?.087:.115):.22
  const angle=mix(mix(carry,yaw,aim),reloadPitch,chest)-kick*pitch
  const reach=grip-kick*(long?2.25:1.55)
  const projection=profile?1:mix(.71+.16*Math.abs(lateral),.94,chest)
  const idleX=profile?4.5:rear?(long?-1.5:-.5):long?-1.35:.65
  const idleY=2.7+(swing*(.22+1.12*runBlend)+runBlend*.7)*(profile?1:.6)
  const aimedX=Math.cos(yaw)*reach+(profile?2.25*Math.sin(yaw)**2:rear?(heavy?5.3:4.15):.65)
  const aimedY=(battle?.65:-.25)+Math.sin(yaw)*reach*(profile?.83:.55)
  const x=mix(mix(idleX,aimedX,aim),profile?5.2:-.5,chest)
  const y=mix(mix(idleY,aimedY,aim),1.2,chest)-kick*.65
  function torso(){
   ctx.save()
   ctx.translate(-anchorX,-anchorY);ctx.rotate(lean)
   ctx.scale(scale,scale*tuck)
   const frame=rear?0:1,center=frame*225+rig.center[frame]
   const width=cut.chest,top=cut.head-3
   const height=rig.hip-top+6
   // Only the inner jacket panels. Narrow the silhouette for a side view.
   const half=profile?width*.91:width+2
   patch([center-width,top,width*2,height],-half,top-rig.hip,half*2,height)
   const index=profile?3:frame
   const source=index*225+rig.center[profile?2:frame]
   const headWidth=heavy?36:37
   ctx.translate(0,top-rig.hip)
   ctx.rotate(aim*.044+brace*.055)
   patch([source-headWidth,0,headWidth*2,cut.head+4],-headWidth,-top,headWidth*2,cut.head+4)
   ctx.restore()
  }
  const cos=Math.cos(angle),sin=Math.sin(angle)
  const world=(u,v)=>[x+cos*u*projection-sin*v,y+sin*u*projection+cos*v]
  const [muzzleX,muzzleY]=world(barrel,0)
  if(age===0)o.muzzle={x:ox+side*muzzleX,y:oy+muzzleY,when:combatTime}
  const [handX,handY]=world(-.1,1.55)

  // Two hinged segments. The elbow folds toward the belt as the hands draw in.
  function limb(ax,ay,bx,by,width,base,light,texture){
   const len=Math.hypot(bx-ax,by-ay)
   part(ax,ay,Math.atan2(by-ay,bx-ax),()=>{
    // Round off the end caps where the two sections of the sleeve meet.
    ctx.beginPath()
    const rad=width/2+.39
    ctx.arc(0,0,rad,Math.PI/2,1.5*Math.PI)
    ctx.arc(len,0,rad,-Math.PI/2,Math.PI/2)
    ctx.closePath();ctx.fillStyle=ink;ctx.fill();ctx.clip()
    box(-.8,-width/2-.26,len+1.6,width+.52,ink)
    box(-.5,-width/2,len+1,width,base)
    box(-.2,-width/2,len+.4,.68,light)
    box(0,width*.23,len,.65,'#15092588')
    box(.5,-width/2,.67,width,'#1509257f')
    box(len*.49,-width/2,.65,width*.68,'#170c2d7a')
    box(len*.54,-width*.30,len*.21,.48,light)
    box(len-1.25,-width/2,1.15,width,'#222235')
    box(len-1.22,-width*.44,.65,width*.33,steel)
    ctx.translate(len/2,0);ctx.rotate(-Math.PI/2)
    patch(texture,-width/2,-len/2-width*.29,width,len+width*.58)
   })
  }
  function arm(sx,sy,hx,hy,front){
   const dx=hx-sx,dy=hy-sy
   const len=Math.max(.001,Math.hypot(dx,dy))
   // Two-link elbow solution with different depth for the support arm.
   const bend=Math.sqrt(Math.max(.12,(heavy?39:33)-len*len*.25))
   const outward=profile?(front?-.46:.32):Math.sign(sx)*(rear?.59:.74)
   const ex=sx+dx*.5+outward*bend*Math.abs(dy)/len
   const ey=sy+dy*.5+bend*(profile?(front?.94:.64):.45)
   const width=(heavy?5.5:3.4)*(front?1:.92)
   ctx.beginPath();ctx.arc(sx,sy,width*.61,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill()
   ctx.beginPath();ctx.arc(sx,sy,width*.51,0,Math.PI*2);ctx.fillStyle=front?cloth:shadow;ctx.fill()
   limb(sx,sy,ex,ey,width,front?cloth:shadow,front?seam:cloth,cut.sleeve)
   limb(ex,ey,hx,hy,width*.86,shadow,front?cloth:steel,cut.cuff)
  }
  function glove(hx,hy){
   part(hx,hy,angle,()=>{
    const size=heavy?1.8:1.25
    box(-size,-size,size*2,size*2,ink)
    box(-size+.25,-size+.27,size*1.6,size*1.45,'#403746')
    box(-size+.32,-size+.27,size*1.4,.42,steel)
   })
  }
  function shell(){
   box(-1.5,-.75,3,1.5,ink);box(-1.3,-.55,2.6,1.1,'#be3428')
   box(-1.3,-.55,.8,1.1,brass);box(-.45,-.5,1.62,.35,'#ff8150')
  }
  function magazine(){
   const length=compact?5.7:automatic?4.8:4.35
   box(-1,-.1,2.1,length,ink);box(-.7,0,1.45,length-.8,steel)
   if(automatic){
    box(-.8,length-1.17,1.7,.65,battle?'#dd9b47':compact?'#ee568a':'#76b8c2')
    box(.6,1,.41,1.6,ink)
   }
   box(-.58,.1,.9,.42,brass);box(-.25,.84,.6,2.5,'#393747')
  }

  // Distinct silhouettes: an angled-magazine carbine, long heavy rifle and
  // a compact machine pistol. The feed well is also the reload hand target.
  function automaticReceiver(){
   const accent=compact?'#f75694':battle?'#f5ab45':'#63d6da'
   const finish=compact?'#5e436a':battle?'#926044':'#486176'
   const stock=compact?4:6.5
   const bodyEnd=compact?5:battle?7.8:6.8
   box(-stock,-1,stock,1.9,ink)
   box(-stock,-1.45,1.25,4,ink)
   box(-stock+.3,-.89,stock-.6,.62,steel)
   if(!compact){
    box(-stock+.2,-.25,2.4,1.7,ink)
    box(-stock+.35,.1,1.4,.74,finish)
   }
   box(bodyEnd-.3,-.78,barrel-bodyEnd,1.54,ink)
   box(bodyEnd,-.6,barrel-bodyEnd-.7,.45,steel)
   box(barrel-2,-1,2,2,ink)
   box(barrel-1.6,-.6,1.3,.46,steel)
   box(-1.6,-1.94,bodyEnd+1.6,3.8,ink)
   box(-1.2,-1.55,bodyEnd+.95,1.95,finish)
   box(-1.2,-1.62,bodyEnd+.68,.48,edge)
   box(-.8,-1,3.3,1,ink)
   box(-.5,-.87,2.6-pump*1.95,.61,steel)
   box(2.4,-1,1.15,.85,accent)
   box(-.5,.4,1,2.9,ink)
   if(!loading||r<.14||r>=.6)part(well,1.23,compact?0:-.14,magazine)
   if(!compact){
    box(bodyEnd-1.3,-1.32,barrel-bodyEnd-2,2.86,ink)
    box(bodyEnd-1.1,-1.1,barrel-bodyEnd-2.4,1.01,finish)
    for(let n=0;n<(battle?4:3);n++)box(bodyEnd-1+n*1.14,-1.05,.48,.74,ink)
    box(barrel-3.1,-1.9,.75,1,ink)
    if(battle){
     box(-.6,-3.92,4.6,1.95,ink);box(-.4,-3.6,3.75,.55,steel)
     box(3.64,-3.7,.5,1.42,accent)
    }else{
     box(.3,-3.35,1.9,1.6,ink);box(.6,-3.05,.8,.82,accent)
    }
   }else{
    box(3.5,-2.36,.71,1,ink)
    box(3.9,.25,1.45,2.63,ink)
    box(4.5,-1.4,1.42,2.9,finish)
    box(4.8,-1.35,.5,2.2,accent)
   }
  }
  function attachment(){
   if(!data.attachments?.[gun])return
   if(mount.style==='sight'){
    box(-1,-3.2,2,2,ink);box(-.5,-2.85,1,.65,'#fe5252')
   }else if(mount.style==='grip'){
    box(7.5,.53,1.6,3.4,ink);box(7.86,1.1,.83,2,steel)
   }else if(mount.style==='scope'){
    box(-1.3,-4.5,6.6,1.7,ink);box(-1,-4.2,5.6,.59,edge)
    box(4.6,-4.25,.55,1.14,'#5bffdc')
   }else{
    box(barrel-2,-1.28,2,2.56,steel)
    box(barrel-1.56,-.92,.56,1.8,ink)
   }
  }

  // Ejected cases keep their original world coordinates while their owner moves.
  let fx=weapons.get(o)
  if(!fx){fx={last:Infinity,cases:[],spent:false};weapons.set(o,fx)}
  if(Number.isFinite(age)&&age<fx.last){fx.spent=false;fx.start=t-age*1000}
  fx.last=age
  const eject=shotgun?.16:compact?.011:.019
  if(age>=eject&&age<.55&&fx.start!==undefined&&!fx.spent){
   fx.spent=true
   fx.cases.push({x:o.x+(ox+side*x-o.x)*zoom,y:o.y+10+(oy+y-o.y-10)*zoom,at:fx.start+eject*1000,
    vx:side*(-17+Math.sin(t)*6),floor:o.y+10+Math.cos(t)*3,shell:shotgun})
  }
  ctx.save()
  ctx.translate(ox,oy)
  ctx.scale(side,1)
  // Reach down for a fresh magazine or feed shells individually into the tube.
  const feedStart=.135,feedEnd=.812, shellCount=capacity-(o.ammo||0)
  const feedTime=Math.max(0,Math.min(1,(r-feedStart)/(feedEnd-feedStart)))*shellCount
  const cycle=feedTime%1
  const belt=shotgun?pulse(r,.015,.135,.81,.855)*(1-pulse(cycle,.08,.51,.63,.985))
                 :pulse(r,.025,.32,.38,.575)
  let [supportX,supportY]=world(shotgun?7-pump*2.7:compact?4:battle?7.3:automatic?6.4:.6,1.72)
  if(loading){
   const insert=shotgun?pulse(r,.06,.135,.81,.856):pulse(r,.23,.42,.49,.59)
   const [ix,iy]=world(shotgun?2.4:well,shotgun?2.5:automatic?4.2:5.7)
   supportX=mix(supportX,ix,insert);supportY=mix(supportY,iy,insert)
   if(!shotgun){
    const rack=pulse(r,.61,.72,.822,.91)
    const [rx,ry]=world(1.7-pump*1.6,-1)
    supportX=mix(supportX,rx,rack);supportY=mix(supportY,ry,rack)
   }
  }
  supportX=mix(supportX,1.6,belt);supportY=mix(supportY,7,belt)
  const shoulder=profile?(heavy?2.5:1.55):(heavy?5.3:3.6)
  if(!profile&&!rear)torso()
  arm(shoulder,-.15,supportX,supportY,false)
  if(profile)torso()
  if(shotgun&&feedTime>0&&feedTime<shellCount&&cycle<.59)part(supportX,supportY-1.25,angle,shell)
  if(!shotgun&&loading){
   if(r>.14&&r<.395){
    const drop=(r-.14)/.255
    const [mx,my]=world(well,1.2)
    part(mx-drop*4,my+drop*drop*15,angle+drop*1.5,magazine)
   }
   if(r>.32&&r<.6)part(supportX-.3,supportY-2.55,angle,magazine)
  }
  part(x,y,angle,()=>{
   ctx.scale(projection,1)
   if(automatic)automaticReceiver()
   else if(shotgun){
    box(-5.6,-.6,6.1,2,ink);box(-5.6,-.8,1.2,3.3,ink)
    box(-5.2,-.25,5.6,.8,'#685050')
    box(-1.7,-1.4,6.6,3,ink);box(4,-.92,8.35,1.74,ink)
    box(4,-.8,8,.6,steel);box(4,.6,6.7,1.2,ink)
    box(-1.3,-1,5.95,1.8,'#524e5c');box(-1.2,-1,5.2,.52,edge)
    box(.55,-.4,2.7,.85,ink);box(.6,-.37,2.35-pump*2,.52,steel)
    box(11,-1.37,.6,.7,'#e67737')
    const fore=5.1-pump*2.7
    box(fore,.25,4,1.65,ink)
    for(let i=0;i<4;i++)box(fore+.2+i*.9,.4,.7,1.1,'#98502f')
   }else{
    box(-1.1,.55,2.1,3,ink)
    box(-1.3,-.8,7.8,1.86,ink);box(5,-.56,2.3,.96,ink)
    box(-1.8-pump*1.45,-1.44,8.95,1.9,ink)
    box(-1.48-pump*1.45,-1.16,8.28,1.26,steel)
    box(-1.4-pump*1.45,-1.14,8,.46,edge)
    box(1.3-pump*1.45,-.8,1.9,.7,'#312a40')
    box(5.85-pump*1.45,-1.8,.66,.65,brass)
   }
   attachment()
  })
  arm(-shoulder,.3,handX,handY,true)
  glove(handX,handY);glove(supportX,supportY)

  if(rear)torso()
  ctx.restore()
  // Render particles directly into the district after casting the body shadow.
  if(!fx.cases.length&&age>=.32)return
  return function effects(surface){
   ctx=surface
   for(let i=fx.cases.length-1;i>=0;i--){
    const c=fx.cases[i],u=(t-c.at)/1000
    if(u>.84){fx.cases.splice(i,1);continue}
    const yy=c.y+zoom*(-46*u+164*u*u)
    const bounce=(46+Math.sqrt(46*46+656*(c.floor-c.y)/zoom))/328
    const height=u<bounce?yy:c.floor-Math.max(0,(u-bounce)*(32-190*(u-bounce)))
    part(c.x+zoom*c.vx*Math.min(u,.64),height,u*22,()=>{
     ctx.scale(zoom,zoom)
     ctx.globalAlpha=1-ease(.65,.84,u)
     if(c.shell)shell()
     else{box(-.94,-.4,1.88,.8,brass);box(-.8,-.4,.5,.5,'#fff3c0')}
    })
   }

   // One short amber flash, followed by powder smoke.
   if(age<.32){
    ctx.save()
    ctx.translate(o.x,o.y+10)
    ctx.scale(zoom,zoom)
    ctx.translate(ox-o.x,oy-o.y-10)
    ctx.scale(side,1)
    if(age<.05){
     ctx.globalAlpha=1-ease(.011,.05,age)
     ctx.globalCompositeOperation='lighter'
     const radius=(long?24:16)*(.7+.3*strength+.07*seed)
     const light=ctx.createRadialGradient(muzzleX,muzzleY,0,muzzleX,muzzleY,radius)
     light.addColorStop(0,'#ffb438df');light.addColorStop(.4,'#ff761d50');light.addColorStop(1,'#ff661100')
     box(muzzleX-radius,muzzleY-radius,radius*2,radius*2,light)
     part(muzzleX,muzzleY,angle,()=>{
      const size=(long?1.32:1)*(1-age*6)*(.58+.42*strength)
      ctx.scale(size*(1+.18*seed),size*(1-.12*seed))
      box(0,-1.6,5.5,3.2,'#ff781d');box(2,-.52,6,1.04,'#ffb021')
      box(2,-3.4,1.12,6.8,'#ff9b31');box(0,-.8,4,1.6,'#fffad7')
      box(4,-2.62,1.54,.72,'#ff9d2c');box(5,2.3,1,.65,'#ffce72')
      for(let i=0;i<4;i++){
       const drift=Math.sin(i*1.93+seed*3)
       box(6+i+age*95,(2+age*75)*drift,1.38,.49,i%2?brass:'#fff8ca')
      }
     })
    }
    const u=age/.32
    ctx.globalAlpha=Math.sin(Math.PI*u)*.27
    for(let j=0;j<3;j++){
     const d=2+u*(5+j*3)
     box(muzzleX+d*cos,muzzleY+d*sin-u*u*7+Math.sin(j*4)*u*3,1.2+u*2,1+u*1.55,'#c7c3ca')
    }
    ctx.restore()
   }
  }
 }
})()
