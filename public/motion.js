// Twelve contact / passing / flight cels. Separate support and recovery timing
// keeps a sprint from looking like accelerated walking. The opposite foot is 6 cels ahead.
const steps={
 glide:[10,8,5,1,-3,-7,-10,-9,-6,-2,4,8],
 heavy:[10,8,5,2,-2,-6,-9,-8,-6,-3,3,7],
 stride:[10,7,4,0,-3,-7,-10,-8,-5,0,6,9],
 prowl:[9,7,5,2,-2,-6,-10,-10,-6,0,5,8],
 patrol:[10,7,3,0,-3,-7,-10,-9,-7,-1,6,9],
 sprint:[10,6,1,-5,-10,-12,-12,-10,-7,-1,6,10],
 lift:[0,0,0,0,0,0,1,3,5,5,3,1],
 flight:[1,0,0,1,3,6,10,14,14,12,8,4],
 down:[0,1,1,0,-1,-1],
 swing:[-8,-7,-4,-1,2,6,9,8,6,2,-3,-7]
}
const mixCel=(a,b,f)=>a+(b-a)*f
function actorPose(id,face,distance,moving,time,run,armed,o){
 const m=cast[id],hero=id<3
 const gait=hero?heroes[id].stride:.76
 const n=moving?Math.floor(distance*6/gait)%12:0
 const breath=Math.floor(time/m.beat)%8
 const idle=!moving&&breath>=4?1:0
 const aim=armed?(o.raise||0):0
 const mirror=armed&&aim>.2?Math.cos(o.a)<0:face===3
 const heading=moving&&armed?o.heading:face===3?Math.PI:face===0?-Math.PI/2:face===1?Math.PI/2:0
 const side=Math.cos(heading)*(mirror?-1:1),depth=Math.sin(heading)
 if(aim>.2)face=Math.abs(Math.sin(o.a))>.76?(Math.sin(o.a)>0?1:0):2
 const sprint=moving?run||0:0
 const dip=moving?steps.down[n%6]*m.spring*.55:0
 const sway=face<2&&moving?Math.round(steps.swing[n]*.12):0
 const hip=[sway,Math.round(-25+dip+sprint*2+aim*(moving?0:1))]
 const tilt=moving?side*(1+sprint*m.lean):face>=2?(id===0?2:1):0
 const lean=m.gait==='prowl'?2:m.gait==='heavy'?1:0
 const chest=[Math.round(tilt+(face>=2?lean+aim*1.5:0)-sway),Math.round(hip[1]+idle-14+lean*.5+sprint*1.5+dip*.35)]
 const head=addPt(chest,(face>=2?1:0)+Math.round(tilt*.3),-7)
 const flutter=moving?Math.round(sprint*5+Math.abs(steps.swing[n])*.28):idle
 const legs=[],arms=[]
 for(let i=0;i<2;i++){
   const j=(n+i*6)%12,sign=i?1:-1
   const x=moving?mixCel(steps[m.gait][j],steps.sprint[j]*1.3,sprint)*m.reach/10:0
   const up=moving?mixCel(steps.lift[j],steps.flight[j],sprint):0
   const stance=moving?(face<2?4:1):face<2?(id===1?6:4):6+lean+aim*2
   const root=addPt(hip,sign*(face<2?3:2),0)
   const ankle=[Math.round(sign*stance+x*side),Math.round(-3-up*(1-Math.abs(depth)*.44)+depth*x*.14)]
   const dx=ankle[0]-root[0],dy=ankle[1]-root[1]
   const span=Math.max(1,Math.hypot(dx,dy))
   const bend=Math.sqrt(Math.max(1,11.5**2-span**2/4))
   const knee=addPt(lerpPt(root,ankle,.5),side*bend*dy/span+sign*(face<2?1:0),-side*bend*dx/span)
   legs.push({root,knee,ankle,lift:up>5?1:0})
   const shoulder=addPt(chest,face<2?sign*m.shoulder:-sign*(id===1?4:3),i)
   const swing=moving?steps.swing[j]*(.68+sprint*.58):0
   const elbow=addPt(shoulder,side*(swing*.68-sprint*3)+(face<2?sign:-1),7-sprint*2)
   const hand=addPt(shoulder,side*(swing+1+sprint*2),14-Math.abs(swing)*.33-sprint*(5+side*swing*.26)+depth*swing*.31)
   if(face<2){
     elbow[0]+=sign*(sprint+Math.abs(swing)*.11)
     hand[0]+=sign*(1+sprint)
   }
   arms.push({shoulder,elbow,hand})
 }
 // Class-specific secondary action. Each gesture settles before the next step.
 const beat=Math.floor(time/m.beat)%23
 if(!armed&&!moving&&beat>=14&&beat<=20){
   const f=[.25,.7,1,1,1,.75,.32][beat-14]
   const arm=arms[1]
   if(id===0){ // check the wrist deck
     arm.hand=lerpPt(arm.hand,addPt(chest,face<2?1:7,3),f)
     arm.elbow=lerpPt(arm.elbow,addPt(chest,face<2?7:-1,9),f)
     head[1]+=Math.round(f*2)
   }else if(id===1){ // roll the plated shoulder
     arm.shoulder[1]-=Math.round(f*3)
     arm.elbow[0]+=Math.round((face<2?3:-3)*f)
     arm.hand[1]-=Math.round(f*4)
   }else{ // touch the earpiece
     arm.hand=lerpPt(arm.hand,addPt(head,face<2?5:-3,1),f)
     arm.elbow=lerpPt(arm.elbow,addPt(chest,face<2?10:4,4),f)
   }
 }
 if(moving&&!armed&&id===0)arms[0].hand[1]-=2
 if(moving&&!armed&&id===1)arms[1].elbow[0]-=2
 if(moving&&!armed&&id===2)arms[1].hand[1]-=Math.round(3*sprint)
 return {id,m,face,mirror,hip,chest,head,legs,arms,flutter,blink:breath===7&&time%m.beat<72}
}

function inkPose(p,gun){
 const {id,m,face,hip,chest,head,legs,arms,flutter}=p
 spriteInk.clear()
 function lower(){
   for(let i=0;i<2;i++){
     const {root,knee,ankle,lift}=legs[i]
     paintLeg(root,knee,ankle,m.shoulder>=8?6:5,!!i,face>=2,m,lift)
   }
 }
 if(!p.turn)lower()
 const arm=i=>paintArm(m,arms[i].shoulder,arms[i].elbow,arms[i].hand,i,id)
 arm(0)
 if(face===0&&gun)gun()
 paintBody(m,hip,chest,face,id,flutter)
 if(face!==0&&gun)gun()
 arm(1)
 paintHead(m,head[0],head[1],face,flutter-3,p.blink,id)
 if(p.turn)spriteInk.turn(hip,p.turn,lower)
}
function drawCel(c,id,x,y,size,face,distance,moving,t,armed=false,o={}){
 if(actorSprites.ready)return actorSprites.draw(c,id,x,y,size,face,distance,moving,t,armed,o)
 const pose=actorPose(id,face,distance/size,moving,t,o.runBlend,armed,o)
 const gun=armed?aimCel(pose,o,x,y,size):null
 inkPose(pose,gun?.draw)
 spriteInk.stamp(c,x,y,size,pose.mirror)
 return gun?.effects
}
