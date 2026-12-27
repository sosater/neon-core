// Port geometry and spawns use the same 680 × 360 coordinate space as the street.
function fillPort(){
 Object.assign(lift,{x:55,y:180})
 quay=null
 walls=[[110,40,65,90],[110,230,65,90],[245,110,60,145],[380,30,85,90],[380,230,85,95],[540,110,40,135]]
 walls=walls.map(([x,y,w,h])=>[x,360-y-h,w,h/2])
 foes=[[193,180],[340,55],[340,302],[490,170],[620,70],[630,280]].map(([x,y],i)=>({x,y,hp:60+30*zone,a:0,cd:1,base:y,i}))
 loot=[[92,178],[203,65],[210,295],[410,175],[620,180]].map(([x,y])=>({x,y,chip:true}))
}
function drawPortLift(){
 if(street.naturalWidth){
   const sx=street.width/680,sy=street.height/360
   g.drawImage(street,49*sx,28*sy,74*sx,92*sy,lift.x-37,lift.y-115,74,92)
 }
 drawLandingDisplay(lift.x,lift.y-101,2)
 glow(lift.x,lift.y-12,22,cyan)
 g.fillStyle=cyan;g.font='bold 6px monospace'
 g.fillText('‹  ›',lift.x-7,lift.y-51)
}
// Bake the quay once per layout. Every rivet, warning stripe and reflection
// uses world coordinates, independent of the camera and the spawn order.
let quay
function paintQuay(){
 const surface=document.createElement('canvas')
 surface.width=1360;surface.height=720
 const brush=surface.getContext('2d')
 brush.scale(2,2)
 const box=(x,y,w,h,col)=>{
   brush.fillStyle=col
   brush.fillRect(x,y,w,h)
 }
 box(0,0,680,360,'#0a0a1e')
 for(let row=0;row<15;row++)for(let col=0;col<17;col++){
   const x=col*40,y=row*24,n=(row*17+col)*127
   box(x,y,39.5,23.5,['#191934','#171932','#1b1a36','#171831'][n%4])
   box(x+1,y+1,37,.5,'#323056')
   box(x+2,y+2,1,1,'#080c1b')
   box(x+37,y+21,1,1,'#070918')
   for(let j=0;j<7;j++){
     box(x+2+(n+j*17)%28,y+3+(n+j*7)%18,1+(n+j)%9,.5,j%3?'#0e0c2266':'#6169ad33')
   }
 }
 for(const y of [14,338]){
   box(0,y,680,8,'#080616')
   for(let x=0;x<680;x+=4)box(x,y+1,2,6,'#272141')
   for(let x=0;x<680;x+=80)box(x,y,22,1,'#26e1f5')
 }
 for(const x of [101,364,529]){
   for(let y=0;y<360;y+=12){
     box(x,y,1,8,'#444469')
     box(x+3,y,1,8,'#282544')
   }
 }
 for(const y of [33,320]){
   for(let x=9;x<680;x+=93){
     box(x,y,28,5,'#080a1a')
     for(let j=0;j<8;j++)box(x+2+j*3,y+1,1,3,'#474762')
     box(x+1,y+4,23,.5,'#2c2d5c')
   }
 }
 for(let x=0;x<680;x+=22){
   box(x,179,13,2,'#a26749')
   box(x+3,180,2,1,'#37283c')
 }
 for(let i=0;i<walls.length;i++){
   const [x,y,w,h]=walls[i],tint=i%2?pixelArt.rimLeft:pixelArt.rimRight
   const base=i%2?'#49213f':'#1c3751',edge=i%2?'#973963':'#326481'
   const front=y+h-14
   box(x+2,y+6,w+3,h+2,'#04071aca')
   box(x-1,y-1,w+2,h+2,'#050618')
   box(x,y,w,h-14,base)
   box(x,y,w,1,edge)
   for(let k=4;k<w-3;k+=6){
     box(x+k,y+3,3,h-20,'#100e23')
     box(x+k,y+3,1,h-20,edge)
   }
   box(x,front,w,14,'#100e27')
   box(x,front,w,1,edge)
   box(x+w/2,front,1,14,'#050519')
   for(const k of [2,w-5]){
     box(x+k,y+1,3,2,'#938499')
     box(x+k,front+1,2,12,base)
     box(x+k,front+4,2,2,'#a4a4bb')
   }
   for(let j=0;j<3;j++)box(x+6+j*4,front+9,2,3,'#f4a150')
   brush.fillStyle='#a4ccdc';brush.font='bold 6px monospace'
   brush.fillText('0'+(i+1),x+w-15,front+10)
   box(x+5,front+1,w-10,1,tint)
   box(x+w-11,y+1,5,1,tint)
   const radius=w*.82
   const light=brush.createRadialGradient(x+w/2,y+h,0,x+w/2,y+h,radius)
   light.addColorStop(0,tint+'66');light.addColorStop(1,tint+'00')
   box(x+w/2-radius,y+h-radius,radius*2,radius*2,light)
   // Broken vertical reflections on the docking lane.
   for(let j=0;j<52;j++){
     const depth=(j*5)%41
     const left=x+3+((j*31)%Math.floor(w-10))
     box(left,y+h+depth,1+(j*3)%7,.5,depth<14?tint+'46':tint+'1f')
   }
 }
 return surface
}
function drawPort(t,target,trip){
 rect(0,0,W,H,ink)
 g.save();districtCamera(trip)
 g.drawImage(quay??=paintQuay(),0,0,680,360)
 for(let i=0;i<walls.length;i++){
   const [x,y,w,h]=walls[i]
   wetNeon(x+w/2,y+h+1,w*.78,30,i%2?pixelArt.rimLeft:pixelArt.rimRight,t)
 }
 for(let i=0;i<160;i++)rect(i*113%680,(t*.17+i*67)%360,.5,4,'#91bcff55')
 drawPortLift()
 drawFloor()
 for(let o of loot){
 if(combatTime<o.showAt)continue
 let color=o.chip?gold:cyan
 glow(o.x,o.y,19,color);g.save();g.translate(o.x,o.y+Math.sin(t*.005)*2);g.rotate(.785);rect(-4,-4,8,8,color);rect(-2,-2,4,4,ink);g.restore()
 }
 drawCombat(t,target,trip)
 if(trip)drawLiftDoor(g,trip,t)
 g.restore()
}
