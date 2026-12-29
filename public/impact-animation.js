// Fixed cels anchored at the feet. Each row sets the pelvis height (fraction
// of standing height), torso tilt and two thigh/shin angles in degrees.
// Every variant keeps its own face, clothes and armour through landing.
const fallCels={
 stand:[1,0,0,0,0,0],
 dip:[.89,8,21,-28,29,-15],
 bend:[.73,19,42,-47,53,-29],
 knee:[.53,23,22,-82,78,-18],
 crouch:[.43,38,37,-86,90,-51],
 tip:[.4,58,9,-98,63,-84],
 side:[.31,79,-46,-94,17,-98],
 prone:[.24,91,-82,-99,-68,-109],
 sit:[.67,-14,50,-20,62,12],
 low:[.34,-29,81,4,92,16],
 back:[.27,-62,93,53,115,34],
 supine:[.24,-91,103,69,91,84],
 curled:[.28,88,-52,-115,23,-115]
}
const fallStrips=[
 ['stand','dip','bend','tip','side','prone'],
 ['stand','dip','sit','low','back','supine'],
 ['stand','dip','bend','knee','crouch','tip','side','curled']
]
const fallInterval=[.07,.08,.09]
const landAt=fallStrips.map((strip,i)=>(strip.length-1)*fallInterval[i])
const fallTiles=new Map()
function drawFallenSquad(o){
 if(actorSprites.ready){
  const x=o.x,y=o.y+10,h=o.role.size*actorScale,age=combatTime-o.hitTime
  drawLit(g,x,y,h,age>=landAt[o.death]?'fallen':'street',brush=>actorSprites.fall(brush,o,x,y,h,age),o)
  return
 }
 const strip=fallStrips[o.death]
 const index=Math.min(strip.length-1,Math.floor((combatTime-o.hitTime)/fallInterval[o.death]))
 const id=o.modelId,key=id+':'+strip[index]
 if(!fallTiles.has(key)){
   const tile=document.createElement('canvas')
   tile.width=spriteInk.width;tile.height=spriteInk.height
   inkPose(fallPose(id,fallCels[strip[index]]))
   spriteInk.upload(tile.getContext('2d'))
   fallTiles.set(key,tile)
 }
 const x=o.x,y=o.y+10,h=o.role.size*actorScale
 drawLit(g,x,y,h,index===strip.length-1?'fallen':'street',brush=>{
   brush.imageSmoothingEnabled=false
   brush.translate(x,y)
   const unit=h/pixelArt.figure
   brush.scale(Math.cos(o.a)<0?-unit:unit,unit)
   brush.drawImage(fallTiles.get(key),-64,-70,128,104)
 },o)
}
