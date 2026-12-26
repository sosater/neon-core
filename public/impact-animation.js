// The same simulation clock drives the reactions, the flight and ground contact.
// No wall-clock timers or per-frame state changes, so a paused fight stays still.
const impactDurations=[.7,.84,1.52]
function drawHurtSquad(o){
 const age=combatTime-o.hitTime
 if(age<0||age>=.31||o.hitAngle==null)return drawSquad(o)
 const kick=Math.sin(Math.PI*Math.min(1,age/.15))
 const recover=Math.sin(Math.PI*clamp((age-.11)/.2,0,1))
 const twist=kick-.29*recover
 const side=Math.cos(o.a)<0?-1:1
 const recoil=(.34*Math.cos(o.hitAngle)+side*.17*Math.abs(Math.sin(o.hitAngle)))*twist
 const waist=o.y+10-o.role.size*(o.role.end-o.role.belt-10)/(o.role.end-o.role.top)
 // Keep the stride and current gun pose. Rotate the chest about the belt, with
 // a small overlap hidden by the belt to prevent cracks during maximum recoil.
 g.save()
 g.beginPath()
 g.rect(o.x-32,waist-1.6,64,26)
 g.clip()
 drawSquad(o)
 g.restore()
 g.save()
 g.translate(o.x,waist+1.25*kick)
 g.rotate(recoil)
 g.scale(1-.21*kick,1-.085*recover)
 g.beginPath()
 g.rect(-32,-36,64,37)
 g.clip()
 g.translate(-o.x,-waist)
 drawSquad(o)
 g.restore()
}

// Cut the resting stance at actual joints. A weapon stays attached to its
// gripping hand, and the heavy's stock remains braced against his shoulder.
const impactCuts=[
 {
  head:[235,66, 207,10,287,10,287,78,250,74,222,60],
  vest:[228,164, 196,81,231,61,250,68,272,81,266,141,277,187,209,187,205,125],
  arm:[203,99, 199,74,212,80,209,144,199,177,212,193,189,239,158,213,181,137,176,112],
  far:[257,100, 250,89,270,105,291,190,268,203,257,148]
 },
 {
  head:[224,403, 172,343,257,343,257,407,226,400,206,410,171,409],
  vest:[221,501, 183,414,219,399,252,408,261,477,263,516,196,516,203,470],
  arm:[198,432, 166,420,201,410,212,423,203,448,196,467,202,510,211,510,211,558,192,558,170,521],
  far:[252,435, 244,421,262,428,284,527,268,544,258,526,255,488]
 },
 {
  head:[217,714, 187,671,258,671,258,728,232,721,216,711,190,705],
  vest:[216,855, 154,732,183,699,240,719,269,741,274,798,266,874,139,874],
  arm:[165,755, 130,749,166,718,202,740,240,780,316,837,302,862,261,849,230,852,169,810,130,799]
 }
]
function impactPart([px,py,...vertices]){
 const xs=vertices.filter((_,i)=>!(i%2)),ys=vertices.filter((_,i)=>i%2)
 const x=Math.min(...xs),y=Math.min(...ys)
 const part=document.createElement('canvas')
 part.width=Math.max(...xs)-x
 part.height=Math.max(...ys)-y
 const ctx=part.getContext('2d')
 ctx.translate(-x,-y)
 ctx.beginPath()
 for(let i=0;i<vertices.length;i+=2)ctx.lineTo(vertices[i],vertices[i+1])
 ctx.clip()
 ctx.drawImage(squadAtlas,0,0)
 return (r,angle)=>{
   g.save()
   g.translate(px-r.center,py-r.belt)
   g.rotate(angle)
   g.drawImage(part,x-px,y-py)
   g.restore()
 }
}
const impactParts=new Map()
// Time, hip height, chest tilt, neck, weapon arm, paired thigh/shin angles.
// Angles in degrees. Leg rotations are measured from down towards the face.
const impactPoses=[
 [ // knees buckle, shoulder hits first, then the boots settle
  [0,150,0,0,0,-12,-12,10,5],
  [.07,145,-15,-9,20,7,-24,18,-8],
  [.18,114,14,25,-25,38,-42,54,-31],
  [.35,58,33,23,-54,70,-75,62,-57],
  [.44,43,59,9,-90,42,-94,77,-82],
  [.53,0,95,-13,-123,-13,-104,42,-93],
  [.59,7,84,-8,-112,-29,-107,23,-103],
  [.7,0,90,-9,-124,-38,-113,30,-106]
 ],
 [ // a short airborne arc, pelvis drops ahead of shoulders
  [0,150,0,0,0,-12,-12,10,5],
  [.09,176,-27,-12,17,5,21,30,17],
  [.23,191,-53,7,48,32,49,66,33],
  [.38,142,-60,10,63,46,74,81,45],
  [.51,41,-70,14,80,76,80,109,66],
  [.58,0,-97,9,119,92,69,126,56],
  [.66,9,-84,14,104,97,77,117,64],
  [.75,0,-92,2,127,99,75,113,62],
  [.84,0,-91,3,121,99,75,116,62]
 ],
 [ // hunch, pause on one knee, roll off the supporting leg
  [0,150,0,0,0,-12,-12,10,5],
  [.09,143,-12,-8,18,8,-20,25,-20],
  [.29,114,27,19,-28,36,-45,60,-26],
  [.6,73,38,12,-36,19,-78,86,-20],
  [.76,69,34,16,-42,23,-87,102,-17],
  [.97,38,18,21,-24,59,-89,126,-35],
  [1.12,26,-18,28,8,74,-77,137,-23],
  [1.25,8,-46,23,41,98,-29,150,24],
  [1.34,0,-87,2,68,111,30,147,32],
  [1.4,4,-78,17,74,114,46,144,41],
  [1.52,0,-81,14,76,116,52,141,42]
 ]
]
function drawFallenSquad(o){
 if(!squadAtlas.naturalWidth)return
 const r=o.role
 if(!impactParts.has(r)){
   const parts={}
   for(const [name,cut] of Object.entries(impactCuts[squad.indexOf(r)]))parts[name]=impactPart(cut)
   impactParts.set(r,parts)
 }
 const parts=impactParts.get(r)
 const type=o.death,frames=impactPoses[type],age=clamp(combatTime-o.hitTime,0,impactDurations[type])
 let next=1
 while(age>frames[next][0])next++
 const a=frames[next-1],b=frames[next],t=(age-a[0])/(b[0]-a[0])
 const mix=t*t*(3-2*t)
 // Carry velocity through intermediate poses, braking at reversals and contact.
 const before=frames[next-2],after=frames[next+1]
 function value(i){
   const delta=b[i]-a[i]
   const v0=before&&delta*(a[i]-before[i])>0?(b[i]-before[i])*(b[0]-a[0])/(b[0]-before[0]):0
   const v1=after&&delta*(after[i]-b[i])>0?(after[i]-a[i])*(b[0]-a[0])/(after[0]-a[0]):0
   return a[i]+delta*mix+t*(1-t)*((1-t)*v0-t*v1)
 }
 const side=Math.cos(o.a)<0?-1:1,scale=r.size/(r.end-r.top)
 const rad=Math.PI/180
 const back=type===1&&side*Math.cos(o.hitAngle)>.1?-1:1
 const angle=i=>value(i)*rad*back
 const height=value(1)*(r.end-r.belt-20)/140
 const ground=clamp(1-height/110,0,1)
 const yaw=ground*(type===1?-.43*Math.sin(o.hitAngle):type===0?.18:-.26)
 g.save()
 g.translate(o.x,o.y+8)
 g.scale(side*scale,scale)
 g.rotate(yaw)
 g.fillStyle='rgba(2,2,12,'+(.36+ground*.05)+')'
 g.beginPath()
 g.ellipse(0,20,79+68*ground,23+ground*9,0,0,Math.PI*2)
 g.fill()
 g.translate(0,-height)
 g.scale(1,1-ground*.3)
 function leg(sign,i){
   const thigh=angle(i),shin=angle(i+1)
   const top=r.belt+12,upper=r.knee-top,lower=r.boot-r.knee
   const x=sign*14,y=13
   const kx=x+Math.sin(thigh)*upper,ky=y+Math.cos(thigh)*upper
   function segment(x,y,turn,start,length){
     g.save()
     g.translate(x,y)
     g.rotate(-turn)
     g.drawImage(squadAtlas,r.leg-r.width/2,start-7,r.width,length+14,-r.width/2,-7,r.width,length+14)
     g.restore()
   }
   segment(x,y,thigh,top,upper)
   segment(kx,ky,shin,r.knee,lower)
   const w=r.toe-r.leg+23,h=r.end-r.boot+8
   g.save()
   g.translate(kx+Math.sin(shin)*lower,ky+Math.cos(shin)*lower)
   g.rotate(-shin*(.28+ground*.72)+sign*ground*.19)
   g.drawImage(squadAtlas,r.leg-23,r.boot-8,w,h,-23,-8,w,h)
   g.restore()
 }
 leg(1,7)
 leg(-1,5)
 g.rotate(angle(2))
 parts.far?.(r,angle(4)*.33)
 parts.vest(r,0)
 parts.head(r,angle(3))
 parts.arm(r,angle(4)*(parts.far?1:.12))
 g.restore()
}
