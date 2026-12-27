// The same clock drives the doors, walk cycle, audio cues and floor display.
// During the trip neither the apartment nor the fight advances.
let transit=null
const cabin=new Image()
cabin.src='cabin.webp'
const smoothStep=(a,b,t)=>{
 const x=clamp((t-a)/(b-a),0,1)
 return x*x*(3-2*x)
}
const lerpLift=(a,b,k)=>a+(b-a)*k
function districtCamera(trip){
 const focus=trip?.focus||0
 const zoom=Math.max(1.33+focus*.36,W/680,H/360)
 // Follow the threshold as the passenger steps onto the pavement.
 const x=lerpLift(p.x,lift.x,focus)
 const nearLift=1-smoothStep(15,77,dist(p,lift))
 const y=lerpLift(p.y-11-33*nearLift,lift.y-46-5*(trip?.depth||0),focus)
 g.scale(zoom,zoom)
 g.translate(-clamp(x-W/(2*zoom),0,680-W/zoom),-clamp(y-H/(2*zoom),0,360-H/zoom))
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
function rideLift(destination,returning=false){
 if(transit)return
 clearControls();setRun(false)
 velocityX=velocityY=0
 player.runBlend=player.runPhase=0
 cancelAnimationFrame(frameId)
 transit={destination,returning,elapsed:0,previous:performance.now(),cue:0,
   reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
 active=false
 room.inert=menu.inert=true
 menu.hidden=ui.hidden=runButton.hidden=true
 document.documentElement.classList.add('in-lift')
 globalThis.sfx?.elevator('call')
}
function finishLift(ride){
 transit=null
 document.documentElement.classList.remove('in-lift')
 clearControls()
 room.inert=menu.inert=false
 if(ride.returning){
   face=1
   stop(false)
 }else{
   p.a=Math.PI/2
   resume()
 }
}
const liftSounds=[
 [.34,'open'],[1.74,'close'],[2.41,'ride'],[4.84,'arrival'],[5.39,'open'],[6.77,'close']
]
function advanceLift(t){
 const ride=transit
 const dt=document.hidden?0:clamp((t-ride.previous)/1000,0,.06)
 ride.previous=t
 const u=ride.elapsed+=dt
 while(ride.cue<liftSounds.length&&u>=liftSounds[ride.cue][0]){
   globalThis.sfx?.elevator(liftSounds[ride.cue++][1])
 }
 const arriving=u>=5.16
 const inside=u>=2.6&&!arriving
 if(arriving&&!ride.prepared){
   ride.prepared=true
   if(ride.returning){
     Object.assign(player,{x:1474,y:873})
   }else{
     start(ride.destination)
     active=false;ui.hidden=runButton.hidden=true
   }
 }
 ride.home=arriving===ride.returning
 room.hidden=inside||!ride.home
 if(inside){
   drawCabin(u-2.6,ride,t)
 }else{
   const local=arriving?u-5.16:u
   ride.arriving=arriving
   ride.focus=ride.reduced?0:arriving?1-smoothStep(.95,2.38,local):smoothStep(0,1.8,local)
   ride.open=arriving?smoothStep(.23,.94,local)-smoothStep(1.61,2.27,local):
     smoothStep(.34,1.06,local)-smoothStep(1.74,2.43,local)
   ride.depth=arriving?1-smoothStep(.94,1.6,local):smoothStep(1.06,1.72,local)
   ride.approach=arriving?1:smoothStep(0,.63,local)
   if(ride.home){
     paintRoom(t,ride)
     drawLiftDoor(ctx,ride,t)
   }else if(zone)draw(t,null,ride)
   else drawStreet(t,null,ride)
 }
 // Cut between the two cameras only while the screen is completely black.
 const fade=smoothStep(2.36,2.59,u)-smoothStep(2.62,2.87,u)
   +smoothStep(4.84,5.15,u)-smoothStep(5.18,5.59,u)
 if(fade>0){
   const brush=room.hidden?g:ctx
   brush.save();brush.resetTransform()
   brush.fillStyle='rgba(0,0,0,'+fade+')'
   brush.fillRect(0,0,brush.canvas.width,brush.canvas.height)
   brush.restore()
 }
 if(u>=7.56)finishLift(ride)
}
// A view into the car, with the original painted door leaves sliding over it.
function drawLiftDoor(brush,ride,t){
 const {home,open,depth,approach,arriving}=ride
 const source=home?flat:street
 const x=home?1384:lift.x-20,y=home?609:lift.y-91
 const w=home?180:39,h=home?234:63
 const sx=source.width/(home?1671:680),sy=source.height/(home?941:360)
 const seam=x+w/2
 const from=home?player:p
 const limit=home?873:lift.y+10
 const at=lerpLift(from.x,seam,approach)
 const floor=lerpLift((home?from.y:from.y+10),limit,approach)
 const foot=lerpLift(floor,y+h*.89,depth)
 const high=(home?movement.roomHeight:movement.districtHeight*actorScale)*(1-depth*.11)
 if(open>0){
   brush.fillStyle='#080916';brush.fillRect(x,y,w,h)
   if(cabin.naturalWidth){
     const width=cabin.height*w/h
     brush.drawImage(cabin,(cabin.width-width)/2,0,width,cabin.height,x,y,w,h)
   }
   const spill=brush.createRadialGradient(seam,y+h,0,seam,y+h,w*.63)
   spill.addColorStop(0,'rgba(97,211,255,'+.32*open+')');spill.addColorStop(1,'#62d5ff00')
   brush.fillStyle=spill;brush.fillRect(x-w*.2,y+h*.83,w*1.4,w*.6)
 }
 // The passenger stands in front of the leaves until fully inside the car.
 function drawLeaves(){
   const part=w*.5*(1-open)
   if(part>.01&&source.naturalWidth){
     const left=home?x:66,top=home?y:52
     brush.drawImage(source,(left+w*.5-part)*sx,top*sy,part*sx,h*sy,x,y,part,h)
     brush.drawImage(source,(left+w*.5)*sx,top*sy,part*sx,h*sy,x+w-part,y,part,h)
   }
 }
 if(depth<1&&open>0)drawLeaves()
 const walking=approach<1&&Math.hypot(at-seam,floor-limit)>1||depth>0&&depth<1
 const face=approach<1&&Math.abs(from.x-seam)>high*.15?(from.x<seam?2:3):arriving?1:0
 const distance=approach*Math.hypot(from.x-seam,from.y+(home?0:10)-limit)+
   (arriving?1-depth:depth)*(limit-y-h*.89)
 if(walking)globalThis.sfx?.foot(ride,distance/(high*heroes[data.hero].stride))
 brush.save()
 if(depth===1){
   brush.beginPath();brush.rect(x,y,w,h);brush.clip()
 }
 drawLit(brush,at,foot,high,home?'home':'street',layer=>
   drawWalker(layer,data.hero,at,foot,high,face,distance,walking,t,false,{runBlend:0}))
 brush.restore()
 if(depth===1)drawLeaves()
}
function drawCabin(time,ride,t){
 g.save()
 const ratio=cabin.naturalWidth?cabin.width/cabin.height:2.2
 const h=Math.max(H,W/ratio),w=h*ratio
 g.translate((W-w)/2,(H-h)/2)
 g.scale(w/670,h/305)
 const k=smoothStep(0,2.24,time)
 const speed=ride.reduced?0:Math.sin(Math.PI*k)
 g.fillStyle='#070817';g.fillRect(0,0,670,305)
 if(cabin.naturalWidth)g.drawImage(cabin,0,0,670,305)
 // Light from the shaft sweeps across the grilles, then grazes the floor.
 g.globalCompositeOperation='lighter'
 for(const side of [0,1]){
   const y=28+((ride.returning?k:1-k)*1660+side*87)%175
   const x=side?634:36
   g.save();g.beginPath();g.rect(x-28,32,55,142);g.clip()
   g.globalAlpha=speed*.8
   glow(x,y,46,side?'#ff2591':'#00edff')
   rect(x-23,y,46,3,side?'#fb389854':'#00cfff54')
   g.restore()
   g.globalAlpha=.35+speed*.28
   glow(side?525:126,267,95,side?'#e90090':'#04afff')
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 drawPanel(ride,time)
 const foot=266+speed*.7*Math.sin(time*34)
 drawLit(g,335,foot,movement.cabinHeight,'cabin',layer=>drawWalker(layer,data.hero,335,foot,movement.cabinHeight,1,0,false,t))
 g.restore()
}
function drawLandingDisplay(x,y,floor){
 g.save()
 g.fillStyle='#0a1119'
 g.fillRect(x-10.2,y-4.8,20.4,9.6)
 g.fillStyle='#ffae37';g.font='bold 9px monospace';g.textAlign='center'
 g.shadowColor='#fc6811';g.shadowBlur=5
 g.fillText(String(floor),x,y+3.1)
 g.restore()
}
function drawPanel(ride,time){
 const district=ride.destination+1
 const first=ride.returning?district:87,last=ride.returning?87:district
 const lost=time>.48&&time<1.88&&!ride.reduced
 const tick=Math.floor(time*9)
 const message=lost?['– –','  ','▬','– –',' ▪','  '][tick%6]:String(time<1.1?first:last)
 g.save()
 rect(300,54,70,30,'#444253');rect(301,55,68,28,'#070813')
 g.fillStyle='#ffae37';g.font='bold 21px monospace'
 g.shadowColor='#ff6c14';g.shadowBlur=6
 g.fillText(ride.returning?'▲':'▼',309,76)
 g.font='bold 18px monospace'
 g.fillText(message,332+(lost?tick%4:0),76)
 if(lost){
   g.shadowBlur=0
   for(let j=0;j<20;j++){
     g.globalAlpha=.12+.05*(j%6)
     rect(329+(j*13+tick*7)%29,58+(j*7+tick*11)%23,2+j%10,1,j%3?'#ffa128':'#ee5735')
   }
 }
 g.restore()
}
