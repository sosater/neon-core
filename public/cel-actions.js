// Special cels share the class silhouette, clothes, hands and equipment colours.
function bentPose(id,hip,turn,t){
 const p=actorPose(id,2,0,false,t,0,false,{})
 p.hip=hip;p.turn=turn
 p.chest=addPt(hip,0,-14)
 p.head=addPt(p.chest,1,-7)
 for(let i=0;i<2;i++){
   const shift=i?-3:3
   p.arms[i]={shoulder:addPt(p.chest,shift,0),elbow:addPt(p.chest,shift,8),hand:addPt(p.chest,shift+3,14)}
 }
 return p
}
function fallPose(id,cel){
 const [height,tilt,a,b,c,d]=cel
 const hip=[0,-Math.round(25*height)],rad=Math.PI/180
 const p=bentPose(id,hip,tilt*rad,0)
 const bone=(point,deg,len)=>addPt(point,len*Math.sin(deg*rad),len*Math.cos(deg*rad))
 for(let i=0;i<2;i++){
   const root=addPt(hip,i?-2:2,0)
   const knee=bone(root,i?a:c,11)
   const ankle=bone(knee,i?b:d,11)
   p.legs[i]={root,knee,ankle}
   p.arms[i].elbow=addPt(p.chest,i?-5:6,7)
   p.arms[i].hand=addPt(p.chest,i?-6:7,14)
 }
 p.blink=height<.7
 return p
}
function restPose(id,pet,u,t,release=0){
 const sit=smoothStep(0,pet?650:1090,u)
 const flop=pet?0:smoothStep(1150,1440,u)
 const tuck=pet?0:smoothStep(1290,1670,u)
 const hip=pet?[11*sit,-25+12*sit]:[0,-23+2*sit+Math.sin(t*.003)*tuck*.5]
 const reach=smoothStep(620,960,u)*(1-smoothStep(3040,3450,u))*(1-release)
 const p=bentPose(id,hip,pet?.46*sit:-1.51*flop,t)
 p.blink=flop===1
 for(let i=0;i<2;i++){
   const sign=i?1:-1
   const root=addPt(hip,sign*2,0)
   const knee=addPt(root,sit*10,11-sit*8+sign*2*tuck)
   const ankle=addPt(knee,tuck*10-(pet?sit*7:0),10-tuck*8+sign*2*tuck)
   p.legs[i]={root,knee,ankle}
   const arm=p.arms[i]
   if(pet&&i){
     arm.elbow=addPt(arm.shoulder,3+reach*3,6)
     arm.hand=addPt(arm.elbow,2+reach*(5+Math.sin((u-950)*.008)*2),6-reach*3)
   }else{
     arm.elbow=addPt(arm.shoulder,2,7)
     arm.hand=addPt(arm.elbow,sit*5,6-4*flop)
   }
 }
 return p
}
function homeCel(c,id,pet,u,t,bed,release){
 const x=pet?788:612,y=pet?577:383
 const p=restPose(id,pet,Math.round(u/50)*50,t,release)
 if(actorSprites.ready)actorSprites.rest(c,id,x,y,movement.roomHeight,pet,p,Math.round(u/50),release)
 else{
  inkPose(p)
  spriteInk.stamp(c,x,y,movement.roomHeight,pet)
 }
 c.save()
 if(pet&&u>700){
   const f=(u-700)%800/800
   c.globalAlpha=Math.sin(f*Math.PI);c.fillStyle='#ff4685'
   c.font='bold 22px monospace';c.fillText('♥',668,493-f*52)
 }else if(!pet&&u>1600){
   c.translate(532,270)
   if(bed===1)c.rotate(-1.52)
   for(let j=0;j<3;j++){
     const q=(t/2400+j/3)%1
     c.fillStyle='#bbffff';c.globalAlpha=Math.sin(q*Math.PI)
     c.font='bold '+Math.round(15+q*18)+'px monospace';c.fillText('z',-22*q,-58*q)
   }
 }
 c.restore()
}
