// Local coordinates follow the atlas, facing right. Reflect the complete
// pose only once, including the barrel and its muzzle anchor.
function drawRecruit(g,o){
 const sign=Math.cos(o.a)<0?-1:1
 g.save()
 g.translate(o.x,o.y+10)
 g.scale(sign,1)
 const tip=poseRecruit(g,o.role,o)
 g.restore()
 if(o.age>=.055)return
 const x=o.x+sign*tip.x*actorScale,y=o.y+10+tip.y*actorScale
 if(o.age===0)o.muzzle={x:o.x+sign*tip.x,y:o.y+10+tip.y,when:combatTime}
 // Fire emits light and must not enter the silhouette used by drawLit.
 return surface=>{
   surface.save()
   surface.translate(x,y)
   surface.scale(sign,1)
   surface.rotate(tip.angle)
   surface.globalCompositeOperation='lighter'
   surface.globalAlpha=1-o.age/.055
   const light=surface.createRadialGradient(0,0,0,0,0,14)
   light.addColorStop(0,'#ffb03fbb');light.addColorStop(1,'#ff601000')
   surface.fillStyle=light;surface.fillRect(-14,-14,28,28)
   surface.fillStyle='#ff8927';surface.fillRect(-.6,-1.7,6,3.4);surface.fillRect(1,-3,1.3,6)
   surface.fillStyle='#fffee6';surface.fillRect(0,-.8,8,1.6)
   surface.restore()
 }
}

function poseRecruit(g,role,o,cel){
 const id=role.variant,r=recruitParts(id),unit=role.size/r.height
 const rad=Math.PI/180
 const [height,tilt,a,b,c,d]=cel||[1,0,0,0,0,0]
 const fast=o?.runBlend||0,walking=o?.moving
 const phase=walking?o.walked/(role.size*actorScale*.76)*2*Math.PI:0
 const bob=cel?0:walking?Math.cos(phase*2)*(3+fast*4):Math.sin(combatTime*3+o.i)*1.6
 const lift=r.hip*height-bob-(walking?10+fast*8:cel?0:3)
 const aim=o?.raise||0,load=o?.reload??0
 const kick=o?Math.max(0,1-o.age/.12):0
 const lean=tilt*rad+(walking?.025+fast*.105:0)-kick*.045
 g.save()
 g.scale(unit,unit)
 g.translate(0,-lift)
 g.imageSmoothingEnabled=false
 function stamp(part,x,y,angle=0){
   g.save();g.translate(x,y);g.rotate(angle)
   g.drawImage(part.tile,part.x,part.y,part.w,part.h)
   g.restore()
 }
 function limb(part,x,y,endX,endY){
   stamp(part,x,y,part.angle-Math.atan2(endX-x,endY-y))
 }
 function leg(side,thigh,shin){
   const x=side*r.stance*(cel?.32:.71),y=r.legY
   let kx,ky,ax,ay,pitch
   if(cel){
     kx=x+r.thigh.length*Math.sin(thigh*rad)
     ky=y+r.thigh.length*Math.cos(thigh*rad)
     ax=kx+r.shin.length*Math.sin(shin*rad)
     ay=ky+r.shin.length*Math.cos(shin*rad)
     pitch=-shin*rad*(1-height)
   }else{
     const u=(phase/(2*Math.PI)+(side>0?.5:0))%1
     const contact=.54-fast*.19
     const v=Math.max(0,(u-contact)/(1-contact))
     const swing=Math.sin(v*Math.PI)
     const step=contact*.5-u+v*v*(3-2*v)
     const swingHeight=walking?swing*(38+fast*50)*(1.32-.8*v):0
     const dx=walking?step*r.height*.76*(1+movement.strideGain*fast):side*(aim*21+23)
     const endY=lift-r.ankle-swingHeight
     ;[[kx,ky],[ax,ay]]=solveLimb([x,y],[x+dx,endY],r.thigh.length,r.shin.length,1)
     pitch=walking?swing*(.48+fast*.5)*(1-.9*v)-step*.5:0
   }
   limb(r.thigh,x,y,kx,ky)
   limb(r.shin,kx,ky,ax,ay)
   stamp(r.boot,ax,ay,pitch)
 }
 // Keep the trouser seat under the independent thigh joints during a stride.
 g.fillStyle=id===3||id===4?'#17162c':'#17141e'
 g.beginPath()
 g.ellipse(0,14,r.stance+20,36,0,0,Math.PI*2)
 g.fill()
 leg(1,c,d)
 leg(-1,a,b)
 g.rotate(lean)
 const pistol=id===3,short=id===1||id===2,shotgun=id===2||id===4
 const reloading=Math.sin(Math.PI*load)
 const angleToTarget=o?Math.atan2(Math.sin(o.a),Math.abs(Math.cos(o.a))):0
 const dropped=cel&&Math.abs(tilt)>45
 const ready=cel?.28:(pistol?.94:id===1?.79:.43)-fast*.22
 const up=aim*(1-reloading)
 const pitch=ready*(1-up)+up*(angleToTarget*.88-lean)-reloading*.78-kick*(shotgun?.21:.105)
 const cos=Math.cos(pitch),sin=Math.sin(pitch)
 const gx=dropped?6:(pistol?65:48)+up*13-kick*18+reloading*6
 const gy=dropped?-62:-46-up*76-fast*19+Math.sin(phase)*5-kick*8-reloading*31
 const support=pistol?9:short?70:id===5?84:78
 const reach=shotgun?Math.max(0,1-Math.abs(load*4%1-.5)*3):1
 const feed=reloading*reach
 const frontX=gx+cos*support-sin*12,frontY=gy+sin*support+cos*12
 const handX=frontX+(25-frontX)*feed,handY=frontY+(-8-frontY)*feed
 function arm(near){
   const [sx,sy]=r.shoulder
   const start=[near?sx:-sx*.65,sy]
     const chain=near||!r.far?r:r.far
   const target=near?[gx,gy+9]:[handX,handY]
   const [elbow,wrist]=solveLimb(start,target,chain.upper.length,chain.lower.length,-1)
   limb(chain.upper,...start,...elbow)
   limb(chain.lower,...elbow,...wrist)
   return wrist
 }
 const far=arm(false)
 stamp(r.body,0,0)
 stamp(r.head,...r.neck,-lean*.74+kick*.035+reloading*.22+angleToTarget*up*.09)
 g.save()
 if(dropped){
   g.rotate(-lean)
   g.translate(-92,lift+5)
   g.rotate(.07)
 }else{
   g.translate(gx,gy);g.rotate(pitch)
 }
 const barrel=recruitGun(g,id,load,kick)
 g.restore()
 if(load>.16&&load<.76){
   g.save()
   g.translate(...far);g.rotate(pitch-.24)
   g.fillStyle='#0c0b17'
   g.fillRect(-10,-32,20,45)
   g.fillStyle=shotgun?'#b13432':'#61596e'
   g.fillRect(-6,-28,12,24)
   g.fillStyle='#ecac51';g.fillRect(-6,-29,12,5)
   g.restore()
 }
 const wrist=arm(true)
 stamp((r.far||r).hand,...far,pitch-.25)
 stamp(r.hand,...wrist,pitch-.25)
 g.restore()
 if(!o)return
 const x=gx+cos*barrel,y=gy+sin*barrel
 return {x:(x*Math.cos(lean)-y*Math.sin(lean))*unit,
         y:(x*Math.sin(lean)+y*Math.cos(lean)-lift)*unit,angle:pitch+lean}
}

// Silhouettes, stocks and sights from the six designs. The origin is the grip.
function recruitGun(g,id,load,kick){
 const dark='#080913',steel='#514d60',edge='#9993a4',wood='#9e5534'
 const barrel=[0,125,133,81,192,256,186][id]
 const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 box(-10,1,25,43,dark)
 if(id===3){
   box(-16-8*kick,-25,barrel+16,31,dark)
   box(-10-8*kick,-22,82,17,steel);box(-8-8*kick,-22,77,6,edge)
   box(65,-30,8,8,dark);box(21,-18,24,7,dark)
   return barrel
 }
 const shotgun=id===2||id===4
 const back=id===2?24:id===1?52:88
 box(-back,-19,back,31,dark);box(-back+4,-13,back-5,12,steel)
 box(-back,-22,12,48,dark)
 const length=shotgun?49:id===1?70:96
 box(0,-13,barrel,26,dark)
 box(length,-10,barrel-length-5,8,steel)
 box(length,-10,barrel-length-6,4,edge)
 box(-15,-25,length+23,43,dark);box(-10,-21,length+13,26,steel)
 box(-6,-21,length+9,6,edge)
 box(8,-12,28,10,dark);box(12,-11,19-kick*15,4,edge)
 if(shotgun){
   box(45,4,barrel-48,14,dark)
   box(49-kick*7,1,id===2?57:82,15,wood)
   box(49,-8,barrel-55,5,'#c7ac99')
   box(barrel-19,-17,8,6,'#fd8036')
 }else{
   if(load<.2||load>.62){
     box(39,7,31,53,dark);box(44,13,22,40,steel)
     box(46,45,19,5,'#1d1b2b')
   }
   box(length-10,-18,barrel-length-18,id===5?28:37,dark)
   box(length-7,-14,barrel-length-25,17,steel)
   for(let i=length;i<barrel-38;i+=17)box(i,-11,10,9,dark)
   box(barrel-24,-15,24,26,dark);box(barrel-22,-11,18,6,steel)
   if(id===5){
     box(17,-48,19,24,dark);box(2,-61,103,24,dark)
     box(5,-57,94,9,steel);box(90,-64,21,30,dark);box(105,-59,6,20,'#fc1a25')
   }
   box(43,-12,17,7,id===6?'#39dfff':id===1?'#ee7125':'#e7353a')
 }
 return barrel
}
