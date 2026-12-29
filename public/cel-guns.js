// The same grip transform drives the hands, the barrel, the ejection port
// and the first visible point of the tracer. Combat coordinates stay untouched.
const carry=[
 [.73,.02,.08],[.38,.025,.02],[.26,.04,.05],
 [.41,.05,.12],[.78,.02,.08],[.19,.02,.025],
 [.36,.04,.14],[.56,.027,.035],[.89,.025,.09],
 [.43,.031,.04],[.18,.042,.07],[.09,.033,.015]
]
const brassCases=new WeakMap()
function aimCel(pose,o,x,y,size){
 const {arms:limbs,chest,mirror,face}=pose
 const {line,box}=spriteInk
 const weapon=arms[o.gun],pistol=weapon.profile==='pistol',pump=weapon.profile==='shotgun'
 const side=mirror?-1:1,gear=!o.role&&data.attachments[o.gun]?weapon.attachment?.style:''
 const load=o.reload??0,loading=Math.sin(Math.PI*load),raised=o.raise*(1-loading)
 const kick=o.age<.032?1:o.age<.078?.58:o.age<.125?.18:0
 const rack=pump&&o.age>.17&&o.age<.45?Math.sin((o.age-.17)*11)*3:0
 const length=[10,20,13,20,19,23,12,16,19][o.gun]+(gear==='muzzle'?3:gear==='compensator'?2:0)
 const recoil=kick*(pistol?.29:pump?.23:.12)
 // Different carry heights, patrol dips and idle timing for all twelve models.
 const stance=carry[pose.id]
 const low=stance[0]+pose.flutter*stance[1]+(o.moving?0:stance[2]*Math.sin(combatTime*2.7))
 const angle=mixCel(low,Math.atan2(Math.sin(o.a),Math.abs(Math.cos(o.a))),raised)-recoil-.95*loading
 const dx=Math.cos(angle),dy=Math.sin(angle)
 const front=face<2,vertical=front?raised:0
 const grip=addPt(chest,mixCel((pistol?11:6)-3*loading-kick*2,face===0?8:1,vertical),6-5*raised+kick+vertical*(face===0?-3:5))
 const at=(u,v=0)=>addPt(grip,dx*u-dy*v,dy*u*(1-.38*vertical)+dx*v)
 const tip=at(length)
 const world=([u,v])=>[x+side*u*size/pixelArt.figure,y+v*size/pixelArt.figure]
 const [mx,my]=world(tip)
 if(o.age===0)o.muzzle={x:mx,y:my,when:combatTime}
 const mag=load>.17&&load<.76?Math.sin((load-.17)/.59*Math.PI)*7:0
 const support=pistol?at(-1,2):at(Math.min(10,length*.48)-rack,2)
 const hand=lerpPt(support,at(2,3+mag),Math.min(1,loading*2))
 for(let i=0;i<2;i++){
   const limb=limbs[i]
   limb.hand=i?at(0,2):hand
   if(face===0&&i===0)limb.hand=lerpPt(limb.hand,addPt(chest,2,-3),raised)
   const middle=lerpPt(limb.shoulder,limb.hand,.5)
   limb.elbow=addPt(middle,i?-2:1,Math.max(2,8-Math.hypot(limb.shoulder[0]-limb.hand[0],limb.shoulder[1]-limb.hand[1])*.29))
 }
 function draw(){
   const bar=(a,b,v,width,col)=>line(col,at(a,v),at(b,v),width)
   if(!pistol){
     bar(-7,1,1,4,inkBlack);bar(-6,0,0,1,steel)
     bar(3,3,3+mag,3,inkBlack)
     line(inkBlack,at(3,1+mag),at(4,6+mag),4)
     line(steel,at(3,2+mag),at(4,5+mag))
   }
   bar(0,length,0,3,inkBlack)
   bar(-1,pistol?7:length-6,0,5,inkBlack)
   bar(-1,pistol?7:length-7,-1,2,steel)
   bar(-1-kick,5-kick,-2,1,silver)
   bar(1,3,-1,1,slate)
   bar(length-6,length-1,-1,1,steel)
   bar(length-2,length,0,3,inkBlack)
   if(pump)bar(7-rack,12-rack,1,2,'a25b35')
   if(gear==='sight'||gear==='scope'||o.gun===5){
     bar(0,gear==='scope'?6:3,-4,3,inkBlack);bar(1,2,-4,1,'ff3850')
   }
   if(gear==='grip')line(inkBlack,at(9,1),at(9,5),2)
   if(gear==='muzzle'||gear==='compensator')bar(length-3,length,0,4,slate)
   if(load>.3&&load<.69&&pistol)line(steel,at(0,3+mag),at(0,7+mag),2)
   bar(-.5,pistol?5:length-7,-2,.5,'b4b5cb')
   if(!pistol){
     for(let i=6;i<length-6;i+=2)line(inkBlack,at(i,-1.5),at(i+.5,0),.5)
     bar(-7,-3,-1,1,'4c425e')
     bar(length-4,length-2,-1,.5,'85a4ba')
   }
   box('f1b85c',...at(5,-1),1,.5)
   if(vertical>.8){
     line(steel,at(length-5,1),at(length-1,1))
     box(silver,tip[0]-2,tip[1]-1,4,2)
     box(inkBlack,tip[0]-1,tip[1],2,1)
   }
 }
 return {draw,effects:weaponEffects(o,y,side,pump,pistol,mx,my,angle,world(at(2)),false)}
}
function weaponEffects(o,y,side,pump,pistol,mx,my,angle,port,painted){
 let fx=brassCases.get(o)
 if(!fx){fx={cases:[],age:Infinity};brassCases.set(o,fx)}
 if(o.age<fx.age)fx.ejected=false
 fx.age=o.age
 if(!painted&&!fx.ejected&&o.age>=(pump?.2:.02)&&o.age<.5){
   fx.ejected=true
   const [u,v]=port
   fx.cases.push({u,v,t:combatTime,floor:y,dir:-side})
 }
 function effects(surface){
   surface.save()
   for(let i=fx.cases.length-1;i>=0;i--){
     const shell=fx.cases[i],t=combatTime-shell.t
     if(t>.85){fx.cases.splice(i,1);continue}
     const fall=shell.v-42*t+170*t*t
     const floor=fall<shell.floor?fall:shell.floor-Math.max(0,3-(fall-shell.floor-5)**2*.12)
     surface.fillStyle=pump?'#e04828':'#f9ba4e'
     surface.fillRect(shell.u+shell.dir*Math.min(.6,t)*20,floor,t<.5?1:2,t<.5?2:1)
   }
   if(o.age<.32){
     surface.translate(mx,my)
     surface.scale(side,1);surface.rotate(angle)
     if(!painted&&o.age<.055){
       surface.globalAlpha=1-o.age*14
       surface.fillStyle='#ff7528';surface.fillRect(0,-2,7,4);surface.fillRect(2,-4,2,8)
       surface.fillStyle='#ffdd61';surface.fillRect(1,-1,pistol?7:11,2)
       surface.fillStyle='#fff9d4';surface.fillRect(0,-1,5,2)
     }
     surface.globalAlpha=.35*(1-o.age/.32)
     surface.fillStyle='#a5aec5'
     for(let i=0;i<4;i++)surface.fillRect(i*2+o.age*17,Math.sin(i*3.4)*3-o.age*19,2,2)
   }
   surface.restore()
 }
 return effects
}
