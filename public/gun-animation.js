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

 return function drawGun(ctx,o,t,gun,raise,reload,age){
  const long=gun===1, loading=reload!=null, r=reload??0
  const side=Math.cos(o.a)<0?-1:1
  const [shadow,cloth,seam]=sleeves[typeof p!=='undefined'&&o===p?data.hero:1]
  function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function part(x,y,a,fn){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore()
  }

  const grip=long?6.6:9.3
  const barrel=long?12.3:7.3
  const cock=long?pulse(age,.105,.197,.235,.333):pulse(age,0,.022,.035,.086)
  const reloadCock=long?pulse(r,.828,.868,.88,.935):pulse(r,.73,.789,.8,.842)
  const pump=Math.max(cock,reloadCock)
  const kick=pulse(age,0,.028,.034,long?.24:.155)
  const aim=ease(0,1,raise)
  const chest=pulse(r,0,.14,.91,1)
  const yaw=Math.atan2(Math.sin(o.a),Math.abs(Math.cos(o.a)))
  const angle=mix(mix(long?.54:.97,yaw,aim),long?-.21:-.49,chest)-kick*(long?.14:.275)
  const reach=grip-kick*(long?2.45:1.55)
  const x=mix(mix(4.5,Math.cos(yaw)*reach+5.5*Math.sin(yaw)**2,aim),5.9,chest)
  const y=mix(mix(-5.4+Math.sin(t*.004)*.23,-10+Math.sin(yaw)*reach,aim),-7.9,chest)-kick*.65
  const cos=Math.cos(angle),sin=Math.sin(angle)
  const world=(u,v)=>[x+cos*u-sin*v,y+sin*u+cos*v]
  const [muzzleX,muzzleY]=world(barrel,0)
  const [handX,handY]=world(-.1,1.55)

  // Two hinged segments. The elbow folds toward the belt as the hands draw in.
  function limb(ax,ay,bx,by,width,base,light){
   const len=Math.hypot(bx-ax,by-ay)
   part(ax,ay,Math.atan2(by-ay,bx-ax),()=>{
    box(-1,-width/2-.45,len+2,width+.9,ink)
    box(-.5,-width/2,len+1,width,base)
    box(-.2,-width/2,len+.4,.68,light)
    box(0,width*.23,len,.65,'#15092588')
    box(.5,-width/2,.67,width,'#1509257f')
    box(len*.49,-width/2,.65,width*.68,'#170c2d7a')
    box(len*.54,-width*.30,len*.21,.48,light)
    box(len-1.25,-width/2,1.15,width,'#222235')
    box(len-1.22,-width*.44,.65,width*.33,steel)
   })
  }
  function arm(sx,sy,hx,hy,front){
   const dx=hx-sx,dy=hy-sy
   const len=Math.max(.001,Math.hypot(dx,dy))
   const bend=Math.min(4.3,Math.sqrt(Math.max(0,34-len*len/4)))
   const ex=sx+dx*.49-dy/len*bend
   const ey=sy+dy*.49+dx/len*bend
   limb(sx,sy,ex,ey,front?3.6:3,front?cloth:shadow,front?seam:cloth)
   limb(ex,ey,hx,hy,front?2.8:2.4,front?shadow:'#241c31',front?cloth:steel)
  }
  function glove(hx,hy){
   part(hx,hy,angle,()=>{
    box(-1.5,-1.1,3,2.4,ink);box(-1,-.8,1.95,1.65,'#42405a')
    box(.3,-.82,.8,.48,steel)
   })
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
   fx.cases.push({x:o.x+side*x,y:o.y+y,at:fx.start+eject*1000,
    vx:side*(-16+Math.sin(t)*5),floor:o.y+10+Math.cos(t)*3,shell:long})
  }
  for(let i=fx.cases.length-1;i>=0;i--){
   const c=fx.cases[i],u=(t-c.at)/1000
   if(u>.84){fx.cases.splice(i,1);continue}
   const yy=c.y-46*u+164*u*u
   const bounce=(46+Math.sqrt(46*46+656*(c.floor-c.y)))/328
   const height=u<bounce?yy:c.floor-Math.max(0,(u-bounce)*(32-190*(u-bounce)))
   part(c.x+c.vx*Math.min(u,.64),height,u*22,()=>{
    ctx.globalAlpha=1-ease(.65,.84,u)
    if(c.shell)shell()
    else{box(-.94,-.4,1.88,.8,brass);box(-.8,-.4,.5,.5,'#fff3c0')}
   })
  }

  ctx.save()
  ctx.translate(o.x,o.y)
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
  supportX=mix(supportX,1.6,belt);supportY=mix(supportY,-.4,belt)
  arm(2,-11.3,supportX,supportY,false)
  if(long&&feedTime>0&&feedTime<shellCount&&cycle<.59)part(supportX,supportY-1.25,angle,shell)
  if(!long&&loading){
   if(r>.14&&r<.395){
    const drop=(r-.14)/.255
    part(x-.8-drop*4,y+2.7+drop*drop*15,angle+drop*1.5,magazine)
   }
   if(r>.32&&r<.6)part(supportX-.3,supportY-2.55,angle,magazine)
  }
  part(x,y,angle,()=>{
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
  arm(-1.7+Math.sin(yaw)**2*3,-11,handX,handY,true)
  glove(handX,handY);glove(supportX,supportY)

  // One short amber flash, followed by powder smoke.
  if(age<.32){
   ctx.save()
   if(age<.074){
    ctx.globalAlpha=1-ease(.022,.074,age)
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
