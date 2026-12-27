// Fixed cels anchored at the feet. Each row sets the pelvis height (fraction
// of standing height), torso tilt and two thigh/shin angles in degrees.
// The entire upper body comes from a single patch, with no limb stretching.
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
function paintFall(r,name,variant){
 const [height,tilt,a,b,c,d]=fallCels[name]
 const tile=document.createElement('canvas')
 tile.width=144;tile.height=144
 const ctx=tile.getContext('2d')
 const unit=3*r.size/(r.end-r.top),rad=Math.PI/180
 ctx.translate(72,120)
 if(variant){
   ctx.scale(3,3)
   poseRecruit(ctx,r,null,fallCels[name])
   return tile
 }
 ctx.scale(unit,unit)
 const belt=r.belt+12
 ctx.translate(0,-height*(r.end-belt))
 if(name==='stand'){
   squadPatch(ctx,110,r.top,210,r.end-r.top,110-r.center,r.top-belt,210,r.end-r.top)
   return tile
 }
 function leg(x,thigh,shin){
   ctx.save()
   ctx.translate(x,0)
   function bone(top,bottom,angle){
     const length=bottom-top
     ctx.save()
     ctx.rotate(-angle*rad)
     squadPatch(ctx,r.leg-r.width/2,top-6,r.width,length+12,-r.width/2,-6,r.width,length+12)
     ctx.restore()
     ctx.translate(Math.sin(angle*rad)*length,Math.cos(angle*rad)*length)
   }
   bone(belt,r.knee,thigh)
   bone(r.knee,r.boot,shin)
   ctx.rotate(-shin*rad*(1-height))
   const w=r.toe-r.leg+23,h=r.end-r.boot+8
   squadPatch(ctx,r.leg-23,r.boot-8,w,h,-23,-8,w,h)
   ctx.restore()
 }
 leg(12,c,d)
 leg(-12,a,b)
 ctx.rotate(tilt*rad)
 const h=belt-r.top+8
 squadPatch(ctx,110,r.top,210,h,110-r.center,r.top-belt,210,h)
 return tile
}
function drawFallenSquad(o){
 const variant=o.role.variant&&recruitAtlas.naturalWidth?o.role.variant:0
 if(!variant&&!squadAtlas.naturalWidth)return
 const strip=fallStrips[o.death]
 const index=Math.min(strip.length-1,Math.floor((combatTime-o.hitTime)/fallInterval[o.death]))
 const key=o.role.skin+':'+variant+':'+strip[index]
 if(!fallTiles.has(key))fallTiles.set(key,paintFall(o.role,strip[index],variant))
 const x=o.x,y=o.y+10
 drawLit(g,x,y,o.role.size*actorScale,index===strip.length-1?'fallen':'street',brush=>{
   brush.save()
   brush.translate(x,y)
   brush.scale((Math.cos(o.a)<0?-1:1)*actorScale,actorScale)
   brush.drawImage(fallTiles.get(key),-24,-40,48,48)
   brush.restore()
 })
}
