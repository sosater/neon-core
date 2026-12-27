const room=document.createElement('div')
room.id='room'
room.innerHTML='<canvas width="1671" height="941"></canvas><div id="overlay"><span></span><button>Снаряжение</button></div><button id="use" hidden></button><output></output>'
document.body.append(room)
const view=room.querySelector('canvas'),ctx=view.getContext('2d')
const [flat,middle,full]=['art0','base1','base2'].map(n=>{
 const img=new Image();img.src=n+'.webp';return img
})
data.rooms??=[0,0,0]
data.plans??=0
let player={x:840,y:590},face=0,until=0,frameId
const names=['Верстак','Медблок','Кровать']
const sites=[
 ['ПК',1120,340,1090,478,build],
 ['Лифт',1470,710,1460,858,map],
 ['Погладить',688,525,727,564,()=>beginActivity(true)],
 ['Лечь',615,305,560,460,()=>beginActivity(false)],
 ['Верстак',295,693,355,854,workbench],
 ['Медблок',1490,330,1260,470,()=>shop("Медблок • установка имплантов")],
 ['Кровать',190,335,355,465,rest]
]
function rest(){beginActivity(false,data.rooms[2])}
function build(){
 panel('ПК • СТРОИТЕЛЬСТВО','Чертежи • '+data.plans+'   /   Вынеси хотя бы один чип за вылазку, чтобы получить чертёж.',[
 ...names.map((n,i)=>{
 const level=data.rooms[i],cost=(level+1)*200
 return [n+(level===2?' ✓ MK.2':' MK.'+(level+1)+' • €$ '+cost),()=>{
 if(level===2)return
 if(!data.plans||data.cash<cost){$('section p').textContent=!data.plans?'Нужен чертёж из района':'Не хватает €$ '+(cost-data.cash);return}
 data.plans--;data.cash-=cost;data.rooms[i]++;home(n+' MK.'+data.rooms[i]+' • '+['+10% урона за уровень','−10% к цене имплантов за уровень','+20 HP за уровень после сна'][i])
 }]
 }),...(data.rooms[1]?[]:[['Городская клиника',shop]]),['В квартиру',()=>home()]])
}
function toast(text){
 room.querySelector('output').textContent=text;until=performance.now()+3500
}
function home(note='Веди пальцем слева • Подойди к ПК или лифту'){
 try{localStorage.neon01=JSON.stringify(data)}catch{note='Сохранение недоступно'}
 active=false;menu.hidden=ui.hidden=true;room.hidden=false;runButton.hidden=false;clearControls();setRun(false)
 room.querySelector('span').textContent='87  /  '+heroes[data.hero].name+'   •   €$ '+data.cash
 toast(note);cancelAnimationFrame(frameId);frameId=requestAnimationFrame(renderRoom)
}
function leaveRoom(){
 room.hidden=true;cancelAnimationFrame(frameId)
 clearControls();setRun(false)
}
const use=$('#use')
room.querySelector('button').onclick=gear
use.onclick=interact
function near(){
 return sites.filter((s,i)=>i<4||data.rooms[i-4]).map(s=>[s,Math.hypot(player.x-s[3],player.y-s[4])]).sort((a,b)=>a[1]-b[1]).find(([s,d])=>d<110)?.[0]
}
function interact(){
 if(!menu.hidden||active||room.inert)return
 if(activity){activity.waking=true;return}
 near()?.[5]()
}
addEventListener('keydown',e=>{if(!e.repeat&&e.code==='KeyE')interact()})
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
let previous=0, stride=0, velocityX=0,velocityY=0,activity=null
function beginActivity(pet,bed=0){
 const x=pet?788:bed===1?202:bed?184:612
 const y=pet?577:bed===1?456:bed?413:383
 activity={pet,bed,x,y,origin:{...player},elapsed:0,walk:Math.max(120,Math.hypot(x-player.x,y-player.y)/movement.roomSpeed),pose:0}
 clearControls();setRun(false)
 velocityX=velocityY=0
 player.runBlend=player.runPhase=0
 until=0
 room.querySelector('button').hidden=true
}
function advanceActivity(dt,input){
 const a=activity
 if(a.pose>0&&input>.26)a.waking=true
 if(a.elapsed<a.walk&&!a.waking){
   a.elapsed=Math.min(a.walk,a.elapsed+dt)
   const f=a.elapsed/a.walk
   const x=a.x-a.origin.x,y=a.y-a.origin.y
   player.x=a.origin.x+x*f;player.y=a.origin.y+y*f
   face=Math.abs(x)>Math.abs(y)?(x<0?3:2):+(y>0)
 }else if(!a.waking){
   a.pose=Math.min(a.pet?3450:1950,a.pose+dt)
   if(a.bed&&a.pose>=1600&&!a.rested){
     data.rested=a.rested=true
     toast('Отдых • +'+20*a.bed+' HP на следующую вылазку')
     try{localStorage.neon01=JSON.stringify(data)}catch{toast('Сохранение недоступно')}
   }
   if(a.pet&&a.pose===3450){a.pose=650;a.waking=true}
 }else if(a.pose>0){
   if(a.pet&&a.pose>960){
     // Finish the current stroke from its actual position when interrupted.
     a.release=Math.min(1,(a.release||0)+dt/250)
     a.pose=Math.min(3450,a.pose+dt)
     if(a.release===1||a.pose===3450)a.pose=650
   }else a.pose=Math.max(0,a.pose-dt*(a.pet?1.15:1.75))
 }else{
   face=1
   const x=a.origin.x-player.x,y=a.origin.y-player.y
   const remain=Math.hypot(x,y)
   if(remain<.27*dt+1){
     player={...a.origin};activity=null
     room.querySelector('button').hidden=false
   }else{
     player.x+=x/remain*movement.returnSpeed*dt;player.y+=y/remain*movement.returnSpeed*dt
   }
 }
}
let roomReveal=0
// Window signs, terminal and the cat use the same three-unit grid as the
// floor and furniture. The hand in restPose lands over the cat's forehead.
function roomDetails(t){
 const beat=Math.floor(t/110)
 const tile=(x,y,w,h,col)=>{
   ctx.fillStyle=col
   ctx.fillRect(x*3,y*3,w*3,h*3)
 }
 for(let i=0;i<32;i++){
   const x=127+i*79%296,y=20+i*41%46
   if((i*7+Math.floor(beat/8))%13<3)tile(x,y,2,1,i%3?'#ff4cbeaa':'#72faffbb')
 }
 for(let i=0;i<4;i++){
   const y=83+i*2
   tile(369,y,3+i%2,1,'#36e8f4')
   tile(373,y+1,2+(beat+i)%5,1,'#168aa8')
 }
 if(beat%8<4)tile(371,91,2,1,'#ceffff')
 // Ear flicks, breathing and eyes opening under the hand.
 const pet=activity?.pet&&activity.pose>650
 const breathe=beat%32<13?1:0
 const twitch=beat%44<2||pet&&beat%8<2?1:0
 tile(219,173,20,7,'#160e23')
 tile(221,170-breathe,12,10,'#311625')
 tile(222,169-breathe,9,1,'#6e3432')
 tile(222,170-breathe,10,7,'#ac4c29')
 tile(221,172-breathe,2,4,'#753334')
 tile(224,171-breathe,1,3,'#56202a')
 tile(227,170-breathe,1,3,'#56202a')
 tile(220,176,3,3,'#57252b');tile(222,178,7,2,'#9b462c')
 tile(227,178,2,2,'#ffb57d')
 tile(231,173,9,7,'#bb5735')
 for(const x of [231,238]){
   tile(x,171+twitch,2,3,'#df8055')
   tile(x,170+twitch,1,2,'#ffc397')
   tile(x+1,176,2,1,pet?'#ffe075':'#271223')
 }
 tile(234,177,4,3,'#f3bf97');tile(235,177,2,1,'#40213a')
 tile(232,180,6,1,'#562739')
}
function paintRoom(t,trip){
 const w=Math.min(2100,Math.round(941*W/H))
 if(view.width!==w)view.width=w
 const zoom=1.28+(trip?.focus||0)*1.13+1.24*roomReveal
 const x=trip?player.x+(1474-player.x)*trip.focus:player.x
 const y=trip?player.y-72+(717-player.y+72)*trip.focus:player.y-72-138*roomReveal
 ctx.imageSmoothingEnabled=false
 ctx.setTransform(zoom,0,0,zoom,-clamp(x*zoom-w/2,0,1671*zoom-w),-clamp(y*zoom-470,0,941*zoom-941))
 ctx.drawImage(roomArt(flat),0,0,1671,941)
 ;[[22,525,546,360],[1330,100,310,396],[33,99,291,403]].forEach(([x,y,w,h],i)=>{
 const art=[null,middle,full][data.rooms[i]]
 if(art?.naturalWidth){
   const layer=roomArt(art),sx=layer.width/1671,sy=layer.height/941
   ctx.drawImage(layer,x*sx,y*sy,w*sx,h*sy,x,y,w,h)
 }
 })
 roomDetails(t)
 // Group rain into short stepped highlights on the near side of the glass.
 for(let i=0;i<100;i++){
   const x=350+i*97%930,y=48+(i*53+t*(.12+.05*(i%4)))%152
   ctx.fillStyle=i%5?'#badcff55':'#61f3ff77'
   ctx.fillRect(x,y,2,5+i%12)
   if(i%5===0)ctx.fillRect(x-3,y+9,3,6)
 }
 const lamp=(x,y,r,color)=>{
 const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent')
 ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 ctx.globalCompositeOperation='lighter'
 lamp(380+t*.35%2600,150,118,'#88ddff55')
 lamp(920,492,205,'rgba(200,20,150,'+(.055+.045*Math.sin(t*.003))+')')
 const focus=trip?null:near()
 if(focus)lamp(focus[1],focus[2],190,'#bdeaff33')
 ctx.globalCompositeOperation='source-over'
 return focus
}
function renderRoom(t){
 if(room.hidden)return
 frameId=requestAnimationFrame(renderRoom)
 const dt=Math.min(50,t-previous);previous=t
 if(!menu.hidden||active)return
 const before={...player}
 const ix=dx+(keys.KeyD||0)-(keys.KeyA||0),iy=dy+(keys.KeyS||0)-(keys.KeyW||0)
 const input=Math.hypot(ix,iy)
 const strength=input>movement.deadZone?Math.min(1,(input-movement.deadZone)/(1-movement.deadZone))/input:0
 const blend=1-Math.exp(-dt/(strength?movement.roomAccelMs:movement.roomBrakeMs))
 velocityX+=(ix*strength-velocityX)*blend
 velocityY+=(iy*strength-velocityY)*blend
 blendSprint(player,running()&&!activity&&input>movement.deadZone,dt/1000)
 runButton.hidden=!!activity
 if(activity){
   advanceActivity(dt,input)
   velocityX=velocityY=0
 }else if(Math.hypot(velocityX,velocityY)>.02){
 const vx=velocityX,vy=velocityY
 face=Math.abs(vx)>Math.abs(vy)?(vx<0?3:2):+(vy>0)
 const scale=dt*movement.roomSpeed*(1+movement.speedGain*player.runBlend)
 // The two alcoves connect through the walkway below the dividers.
 const x=player.x,y=player.y
 const across=y>=856
 player.x=clamp(x+vx*scale,across?100:y<=508?345:x<610?100:x>1130?1330:610,
   across?1570:y<=508?1270:x<610?480:x>1130?1570:1130)
 const side=player.x<610||player.x>1130
 if(side&&y>508){
   player.y=clamp(y+vy*scale,856,884)
 }else{
   player.y=clamp(y+vy*scale,455,side?508:884)
 }
 }
 if(!flat.naturalWidth)return
 const focus=paintRoom(t)
 use.classList.toggle('at-lift',focus===sites[1])
 const moving=Math.hypot(player.x-before.x,player.y-before.y)
 const sprinting=running()&&!activity&&moving>.04
 updateStamina(dt/1000,sprinting&&input>movement.deadZone)
 stride+=moving/(1+movement.strideGain*player.runBlend)
 if(moving>.04)globalThis.sfx?.foot(player,stride/(movement.roomHeight*heroes[data.hero].stride))
 if(activity?.pose>0){
   const {pet,bed,x,y,pose}=activity
   const scene=pet?'cat':bed?'bed'+bed:'sofa'
   const settle=smoothStep(630,1570,pose)
   const cx=x+4+((bed===1?124:179)-x-4)*settle
   const cy=y-75+((bed===1?367:323)-y+75)*settle
   drawLit(ctx,bed?cx:x,bed?cy:y,movement.roomHeight,scene,brush=>{
     if(bed){
       brush.translate(cx,cy)
       brush.rotate(bed===1?1.52*smoothStep(1150,1440,pose):.09*settle)
       brush.translate(-616,-308)
     }
     homeCel(brush,data.hero,pet,pose,t,bed,activity.release)
   })
 }else{
   drawLit(ctx,player.x,player.y,movement.roomHeight,'home',brush=>
     drawCel(brush,data.hero,player.x,player.y,movement.roomHeight,face,stride,moving>.04,t,false,player))
 }
 const out=room.querySelector('output')
 use.hidden=activity?activity.waking:!focus
 if(activity)use.textContent=activity.pose<500?'Отмена':activity.pet?'Встать':'Проснуться'
 else if(focus)use.textContent=focus[0]+' ›'
 if(t>until||input>.1)out.textContent=''
}

room.hidden=true
menu.hidden=true
startIntro()
requestAnimationFrame(frame)
