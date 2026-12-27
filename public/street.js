const street=new Image()
street.src='lower.webp'
function fillStreet(){
 Object.assign(lift,{x:86,y:143})
 walls=[[0,0,234,121],[277,0,207,124],[532,0,148,34],[532,34,23,85],[639,34,41,85],
 [0,248,316,112],[365,248,315,112],[443,158,131,51],[299,133,43,15],[31,231,40,16],[612,231,42,16],[21,133,33,16],[647,133,33,16]]
 foes=[[245,180],[340,212],[500,133],[599,96],[335,311],[624,198]].map(([x,y],i)=>({x,y,hp:60,a:0,cd:1,base:y,i}))
 loot=[[133,145],[253,66],[336,295],[504,77],[610,108]].map(([x,y])=>({x,y,chip:true}))
}
function drawStreet(t,target,trip){
 if(!street.naturalWidth){rect(0,0,W,H,ink);return}
 g.save();districtCamera(trip)
 g.drawImage(street,0,0,680,360)
 drawLandingDisplay(86,42,1)
 wetNeon(86,123,39,47,pixelArt.rimRight,t)
 wetNeon(190,126,33,32,pixelArt.rimLeft,t)
 wetNeon(480,210,53,32,pixelArt.rimLeft,t)
 wetNeon(600,120,45,57,pixelArt.rimRight,t)
 for(let i=0;i<180;i++)rect(i*113%680,(t*.19+i*67)%360,.45,4,'#accaff44')
 glow(lift.x,130,21,cyan)
 if(!trip){g.fillStyle=cyan;g.font='bold 6px monospace';g.fillText('‹  ›',79,92)}
 drawFloor()
 for(const o of loot){
 if(combatTime<o.showAt)continue
 const col=o.chip?gold:cyan
 glow(o.x,o.y,13,col);g.save();g.translate(o.x,o.y+Math.sin(t*.005)*1.6);g.rotate(.785)
 rect(-3,-3,6,6,col);rect(-2,-2,4,4,ink);g.restore()
 }
 drawCombat(t,target,trip)
 if(trip)drawLiftDoor(g,trip,t)
 g.restore()
}
