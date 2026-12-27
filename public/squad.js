// Each row contains low ready, sprint, carry and aimed poses.
const squadAtlas=new Image()
squadAtlas.src='squad.png'
const squad=[
 {skin:3,gun:2,hp:52,size:32,pace:46,stop:44,burst:3,delay:1.75,drive:1.15,
  top:10,belt:164,knee:244,boot:298,end:325,center:228,leg:253,width:45,toe:297,
  runX:574,carryX:933,aimX:1262,muzzle:1390},
 {skin:4,gun:0,hp:60,size:33,pace:32,stop:76,burst:1,delay:1.55,drive:.84,
  top:343,belt:501,knee:576,boot:627,end:654,center:221,leg:244,width:43,toe:286,
  runX:570,carryX:930,aimX:1258,muzzle:1386},
 {skin:5,gun:3,hp:95,size:37,pace:28,stop:97,burst:2,delay:1.85,drive:.93,
  top:671,belt:855,knee:928,boot:976,end:1007,center:216,leg:252,width:56,toe:294,
  runX:567,carryX:929,aimX:1254,muzzle:1421}
]
// Keep the encounter layout stable. Each district starts with all six new
// looks, then rotates the veteran and two recruits through its two slots.
const squadVisits=[]
function nextSquad(zone){
 const visit=squadVisits[zone]??0
 squadVisits[zone]=visit+1
 const pairs=squad.map((base,family)=>[
   ...recruits.filter(r=>r.family===family).map(r=>({...base,...r})),base
 ])
 const used=squad.map(()=>0)
 return enemySlots.map(family=>{
   const index=used[family]++
   const slot=zone?1-index:index
   return pairs[family][(visit+slot)%pairs[family].length]
 })
}
// All squad landmarks, including the fall cels, use the original 1536px atlas.
function squadPatch(ctx,x,y,w,h,dx,dy,dw,dh){
 const sheet=actorSheet(squadAtlas),unit=sheet.width/1536
 ctx.drawImage(sheet,x*unit,y*unit,w*unit,h*unit,dx,dy,dw,dh)
}
function drawSquad(o,g){
 const r=o.role
 if(r.variant&&recruitAtlas.naturalWidth)return drawRecruit(g,o)
 if(!squadAtlas.naturalWidth)return
 const side=Math.cos(o.a)<0?-1:1, s=r.size/(r.end-r.top)
 const phase=o.walked/(r.size*actorScale*.76)%1
 const bob=o.moving?7*Math.sin(phase*Math.PI*4):2*Math.sin(combatTime*3+o.i)
 const aiming=o.raise>.45&&o.reload===null
 const hip=r.belt+12+bob
 g.save()
 g.translate(o.x,o.y+10)
 g.scale(side*s,s)
 g.translate(0,-r.end)
 function patch(x,y,w,h,dx,dy,height=h){
   squadPatch(g,x,y,w,h,dx,dy,w,height)
 }
 function bone(ax,ay,bx,by,start,end){
   g.save();g.translate(ax,ay);g.rotate(Math.atan2(ax-bx,by-ay))
   patch(r.leg-r.width/2,start-7,r.width,end-start+14,-r.width/2,-7,Math.hypot(ax-bx,ay-by)+14)
   g.restore()
 }
 function leg(sign){
   const u=(phase+(sign<0?.5:0))%1
   let i=1
   while(u>runKeys[i][0])i++
   const a=runKeys[i-1],b=runKeys[i]
   const sample=k=>a[k]+(b[k]-a[k])*(u-a[0])/(b[0]-a[0])
   const drive=r.drive*(.52+.48*o.runBlend)
   const x=sign*13
   const fx=o.moving?sample(1)*310*drive:sign*(aiming?65:34)
   const fy=r.boot-(o.moving?sample(2)*1.48*drive:0)
   const angle=o.moving?sample(3)*drive:.24+sign*(aiming?.42:.22)
   const kx=x+Math.sin(angle)*(r.knee-r.belt),ky=hip+Math.cos(angle)*(r.knee-r.belt)-8
   bone(x,hip,kx,ky,r.belt+12,r.knee)
   bone(kx,ky,fx,fy,r.knee,r.boot)
   g.save();g.translate(fx,fy);g.rotate(o.moving?sample(4)*drive:0)
   patch(r.leg-23,r.boot-8,r.toe-r.leg+23,r.end-r.boot+8,-23,-8)
   g.restore()
 }
 if(!aiming&&!o.moving&&o.reload===null){
   patch(110,r.top,210,r.end-r.top,110-r.center,r.top+bob,r.end-r.top-bob)
   g.restore()
   return
 }
 leg(-1);leg(1)
 g.translate(0,hip)
 if(aiming){
   const kick=Math.max(0,1-o.age/.115)
   g.translate(-kick*10,0)
   const angle=Math.sin(o.a)*.48-kick*.08
   g.rotate(angle)
   if(o.age===0){
     const x=r.muzzle-r.aimX,y=r.top+82-r.belt-12
     o.muzzle={x:o.x+side*s*(x*Math.cos(angle)-y*Math.sin(angle)-10),
       y:o.y+10+s*(hip-r.end+x*Math.sin(angle)+y*Math.cos(angle)),when:combatTime}
   }
   const end=r.muzzle+(o.age<.055?54:0)
   patch(1140,r.top,end-1140,r.belt+14-r.top,1140-r.aimX,r.top-r.belt-12)
 }else{
   const fast=o.runBlend>.55&&o.reload===null&&r.gun!==3
   const x=fast?r.runX:r.carryX
   const left=fast?410:820
   g.rotate(o.reload!==null?.18*Math.sin(o.reload*Math.PI):.045*Math.cos(phase*6.28))
   patch(left,r.top,fast?306:250,r.belt+10-r.top,left-x,r.top-r.belt-12)
 }
 g.restore()
}
