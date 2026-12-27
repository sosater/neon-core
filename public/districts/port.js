// Port geometry and spawns use the same 680 × 360 coordinate space as the street.
function fillPort(){
 Object.assign(lift,{x:55,y:180})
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
function drawPort(t,target,trip){
 rect(0,0,W,H,ink)
 g.save();districtCamera(trip)
 rect(0,0,680,360,zone?'#143043':'#28213d')
 for(let x=0;x<680;x+=20)for(let y=0;y<360;y+=20){
 rect(x,y,19,19,'#110f2355');rect(x+3,y+3,1,1,'#76649788')
 }
 for(let i=0;i<680;i+=24)rect(i,179,12,2,'#d7b57355')
 for(let [x,y,w,h] of walls){
 rect(x-3,y-3,w+6,h+9,ink);rect(x,y,w,h,'#58456d');rect(x+2,y+2,w-4,h-4,'#19152e')
 let col=x%3?pink:cyan
 for(let k=6;k<w-6;k+=6)rect(x+k,y+6,3,13,'#392c51')
 rect(x,y+h-2,w,2,col);glow(x+w/2,y+h,43,col)
 for(let i=0;i<4;i++)rect(x+i*5,y,3,2,gold)
 }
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
