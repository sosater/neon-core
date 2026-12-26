// Coordinates are in street units. Reflection keeps the receiver on top for both hands.
const drawGun = (() => {
 const ink='#0b0816', steel='#8688a1', edge='#d3d8e6', brass='#ffbe56'
 const weapons=new WeakMap()
 const mix=(a,b,k)=>a+(b-a)*k
 function ease(a,b,v){
  const n=Math.max(0,Math.min(1,(v-a)/(b-a)))
  return n*n*(3-2*n)
 }
 const pulse=(v,a,b,c,d)=>ease(a,b,v)*(1-ease(c,d,v))

 return function drawGun(ctx,o,t,hip){
  const {gun,raise,reload,age}=o
  const {id,runBlend,swing}=hip
  const long=gun===1, loading=reload!=null, r=reload??0
  // Keep the gun on one shoulder across the vertical axis. A tiny change in
  // joystick X must not mirror a lowered weapon from one hip to the other.
  const lateral=Math.cos(o.a)
  const vertical=Math.abs(Math.sin(o.a))>.8
  const side=!vertical&&lateral<0?-1:1
  const heavy=id===1
  function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function part(x,y,a,fn){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore()
  }

  const grip=long?5.8:8.6
  const barrel=long?12.3:7.3
  const cock=long?pulse(age,.105,.197,.235,.333):pulse(age,0,.012,.029,.065)
  const reloadCock=long?pulse(r,.828,.868,.88,.935):pulse(r,.73,.789,.8,.842)
  const pump=Math.max(cock,reloadCock)
  // Very short impulse, delayed shoulder reaction, then a small settling dip.
  const kick=pulse(age,0,.014,.025,long?.157:.105)-.09*pulse(age,.10,.155,.17,.22)
  const brace=pulse(age,0,.033,.045,long?.235:.164)
  const aim=ease(0,1,raise)
  const chest=pulse(r,0,.14,.91,1)
  const yaw=Math.atan2(Math.sin(o.a),lateral*side)
  const rear=vertical&&Math.sin(o.a)<0, profile=!vertical
  // Lean in travel space even while tracking a target behind the player.
  const forward=Math.cos(o.heading??o.a)*side
  const depth=Math.sin(o.heading??o.a)
  const lean=(profile?(.087*aim+.018-brace*(long?.15:.085)):0)
    +runBlend*forward*(.30-.09*aim)
  const tuck=1-.10*runBlend*Math.abs(depth)
  const shoulderY=-7
  const anchorX=-shoulderY*Math.sin(lean)
  const anchorY=shoulderY*Math.cos(lean)*tuck
  const ox=hip.x+side*anchorX,oy=hip.y+anchorY
  // Front and back views project the grip near the sternum. Shorten only
  // the barrel axis, keeping gloves, pump and flash in the same projection.
  const ready=profile?(long?.34:.69):rear?-.86:(long?.94:1.15)
  const carry=ready+(profile?0:(rear?.28:-.34)*lateral)+(rear?-1:1)*(runBlend*.15+(1-runBlend)*.035*Math.sin(t*.003))
  const angle=mix(mix(carry,yaw,aim),long?-.21:-.49,chest)-kick*(long?.115:.22)
  const reach=grip-kick*(long?2.25:1.55)
  const projection=profile?1:mix(.71+.16*Math.abs(lateral),.94,chest)
  const idleX=profile?4.5:rear?(long?-1.5:-.5):long?-1.35:.65
  const idleY=2.7+(swing*(.22+1.12*runBlend)+runBlend*.7)*(profile?1:.6)
  const aimedX=Math.cos(yaw)*reach+(profile?2.25*Math.sin(yaw)**2:rear?1.5:.65)
  const aimedY=-.25+Math.sin(yaw)*reach*(profile?.83:.55)
  const x=mix(mix(idleX,aimedX,aim),profile?5.2:-.5,chest)
  const y=mix(mix(idleY,aimedY,aim),1.2,chest)-kick*.65
  function torso(){
   const face=profile?2:rear?0:1
   const shift=Math.round(anchorX)
   pixels.body(ctx,id,0,2,face)
   pixels.head(ctx,id,shift,-8,face)
  }
  const cos=Math.cos(angle),sin=Math.sin(angle)
  const world=(u,v)=>[x+cos*u*projection-sin*v,y+sin*u*projection+cos*v]
  const [muzzleX,muzzleY]=world(barrel,0)
  if(age===0)o.muzzle={x:o.x+ox+side*muzzleX,y:o.y+10+oy+muzzleY,when:combatTime}
  const [handX,handY]=world(-.1,1.55)

  // Two hinged segments. The elbow folds toward the belt as the hands draw in.
  function arm(sx,sy,hx,hy,front){
   const dx=hx-sx,dy=hy-sy
   const len=Math.max(.001,Math.hypot(dx,dy))
   // Two-link elbow solution with different depth for the support arm.
   const bend=Math.sqrt(Math.max(.12,(heavy?39:33)-len*len*.25))
   const outward=profile?(front?-.46:.32):Math.sign(sx)*(rear?.59:.74)
   const ex=sx+dx*.5+outward*bend*Math.abs(dy)/len
   const ey=sy+dy*.5+bend*(profile?(front?.94:.64):.45)
   pixels.arm(ctx,id,[sx,sy],[ex,ey],[hx,hy],!front)
  }
  function shell(){
   box(-1.5,-.75,3,1.5,ink);box(-1.3,-.55,2.6,1.1,'#be3428')
   box(-1.3,-.55,.8,1.1,brass);box(-.45,-.5,1.62,.35,'#ff8150')
  }
  function magazine(){
   box(-1,-.1,2.1,4.35,ink);box(-.7,0,1.45,3.55,steel)
   box(-.58,.1,.9,.42,brass);box(-.25,.84,.6,2.5,'#393747')
  }

  // Ejected cases keep their original world coordinates while their owner moves.
  let fx=weapons.get(o)
  if(!fx){fx={last:Infinity,cases:[],spent:false};weapons.set(o,fx)}
  if(Number.isFinite(age)&&age<fx.last){fx.spent=false;fx.start=t-age*1000}
  fx.last=age
  const eject=long?.16:.019
  if(age>=eject&&age<.55&&fx.start!==undefined&&!fx.spent){
   fx.spent=true
   fx.cases.push({x:ox+side*x,y:oy+y,at:fx.start+eject*1000,
    originX:o.x,originY:o.y,vx:side*(-16+Math.sin(t)*5),floor:Math.cos(t)*3,shell:long})
  }
  for(let i=fx.cases.length-1;i>=0;i--){
   const c=fx.cases[i],u=(t-c.at)/1000
   if(u>.84){fx.cases.splice(i,1);continue}
   const yy=c.y-46*u+164*u*u
   const bounce=(46+Math.sqrt(46*46+656*(c.floor-c.y)))/328
   const height=u<bounce?yy:c.floor-Math.max(0,(u-bounce)*(32-190*(u-bounce)))
   part(c.x+c.vx*Math.min(u,.64)+c.originX-o.x,height+c.originY-o.y,u*22,()=>{
    ctx.globalAlpha=1-ease(.65,.84,u)
    if(c.shell)shell()
    else{box(-.94,-.4,1.88,.8,brass);box(-.8,-.4,.5,.5,'#fff3c0')}
   })
  }

  ctx.save()
  ctx.translate(Math.round(ox),Math.round(oy))
  ctx.scale(side,1)
  // Reach down for a fresh magazine or feed shells individually into the tube.
  const feedStart=.135,feedEnd=.812, shellCount=5-(o.ammo||0)
  const feedTime=Math.max(0,Math.min(1,(r-feedStart)/(feedEnd-feedStart)))*shellCount
  const cycle=feedTime%1
  const belt=long?pulse(r,.015,.135,.81,.855)*(1-pulse(cycle,.08,.51,.63,.985))
                 :pulse(r,.025,.32,.38,.575)
  let [supportX,supportY]=world(long?7-pump*2.7:.6,1.72)
  if(loading){
   const insert=long?pulse(r,.06,.135,.81,.856):pulse(r,.23,.42,.49,.59)
   const [ix,iy]=world(long?2.4:-.65,long?2.5:5.7)
   supportX=mix(supportX,ix,insert);supportY=mix(supportY,iy,insert)
   if(!long){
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
  if(long&&feedTime>0&&feedTime<shellCount&&cycle<.59)part(supportX,supportY-1.25,angle,shell)
  if(!long&&loading){
   if(r>.14&&r<.395){
    const drop=(r-.14)/.255
    part(x-.8-drop*4,y+2.7+drop*drop*15,angle+drop*1.5,magazine)
   }
   if(r>.32&&r<.6)part(supportX-.3,supportY-2.55,angle,magazine)
  }
  part(x,y,angle,()=>{
   ctx.scale(projection,1)
   if(long){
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
  })
  arm(-shoulder,.3,handX,handY,true)

  if(rear)torso()
  // One short amber flash, followed by powder smoke.
  if(age<.32){
   ctx.save()
   if(age<.05){
    ctx.globalAlpha=1-ease(.011,.05,age)
    ctx.globalCompositeOperation='lighter'
    const radius=long?24:16
    const light=ctx.createRadialGradient(muzzleX,muzzleY,0,muzzleX,muzzleY,radius)
    light.addColorStop(0,'#ffb438df');light.addColorStop(.4,'#ff761d50');light.addColorStop(1,'#ff661100')
    box(muzzleX-radius,muzzleY-radius,radius*2,radius*2,light)
    part(muzzleX,muzzleY,angle,()=>{
     const size=(long?1.32:1)*(1-age*6)
     ctx.scale(size,size)
     box(0,-1.6,5.5,3.2,'#ff781d');box(2,-.52,6,1.04,'#ffb021')
     box(2,-3.4,1.12,6.8,'#ff9b31');box(0,-.8,4,1.6,'#fffad7')
     box(4,-2.62,1.54,.72,'#ff9d2c');box(5,2.3,1,.65,'#ffce72')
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
  ctx.restore()
 }
})()
