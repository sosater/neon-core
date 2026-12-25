const room=document.createElement('div')
room.id='room'
room.innerHTML='<canvas width="1671" height="941"></canvas><div id="overlay"><span></span><button>Снаряжение</button></div><button id="use" hidden></button><output></output>'
document.body.append(room)
const view=room.querySelector('canvas'),ctx=view.getContext('2d')
const [flat,middle,full,...people]=['art0','base1','base2','art1','hero0','hero1'].map(n=>{
 const img=new Image();img.src=n+'.webp';return img
})
data.rooms??=[0,0,0]
data.plans??=0
let player={x:840,y:590},face=0,until=0,love=0,frameId
const names=['Верстак','Медблок','Кровать']
const sites=[
 ['ПК',1120,340,1090,478,build],
 ['Лифт',1470,710,1460,858,map],
 ['Кот',688,525,700,554,()=>{love=performance.now()+2200;toast('Мур-р-р…')}],
 ['Диван',615,305,550,460,()=>toast('Отдых на диване • здоровье восстановлено')],
 ['Верстак',295,693,355,854,gear],
 ['Медблок',1490,330,1260,470,()=>shop("Медблок • установка имплантов")],
 ['Кровать',190,335,355,465,rest]
]
function rest(){data.rested=true;home('Отдых • +20 HP на следующую вылазку')}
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
function home(note='Джойстик слева • Подойди к ПК или лифту'){
 try{localStorage.neon01=JSON.stringify(data)}catch{note='Сохранение недоступно'}
 active=false;menu.hidden=ui.hidden=true;room.hidden=false;pad.hidden=false;clearControls()
 room.querySelector('span').textContent='87  /  '+heroes[data.hero]+'   •   €$ '+data.cash
 toast(note);cancelAnimationFrame(frameId);frameId=requestAnimationFrame(renderRoom)
}
function leaveRoom(){
 room.hidden=true;cancelAnimationFrame(frameId)
 clearControls()
}
const use=$('#use')
room.querySelector('button').onclick=gear
use.onclick=interact
function near(){
 return sites.filter((s,i)=>i<4||data.rooms[i-4]).map(s=>[s,Math.hypot(player.x-s[3],player.y-s[4])]).sort((a,b)=>a[1]-b[1]).find(([s,d])=>d<110)?.[0]
}
function interact(){
 if(menu.hidden&&!active&&near())near()[5]()
}
addEventListener('keydown',e=>{if(!e.repeat&&e.code==='KeyE')interact()})
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
let previous=0
function renderRoom(t){
 if(room.hidden)return
 frameId=requestAnimationFrame(renderRoom)
 const step=Math.min(20,(t-previous)*.48);previous=t
 if(!menu.hidden||active)return
 const vx=dx+(keys.KeyD||0)-(keys.KeyA||0),vy=dy+(keys.KeyS||0)-(keys.KeyW||0)
 const length=Math.hypot(vx,vy)
 if(length>.06){
 face=Math.abs(vx)>Math.abs(vy)?(vx<0?3:2):+(vy>0)
 const scale=step/Math.max(1,length)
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
 ctx.drawImage(flat,0,0,1671,941)
 ;[[22,525,546,360],[1330,100,310,396],[33,99,291,403]].forEach(([x,y,w,h],i)=>{
 const art=[null,middle,full][data.rooms[i]]
 if(art?.naturalWidth)ctx.drawImage(art,x,y,w,h,x,y,w,h)
 })
 ctx.fillStyle='#badcff66'
 for(let i=0;i<160;i++)ctx.fillRect(350+i*97%930,48+(i*53+t*.25)%152,1,10)
 const lamp=(x,y,r,color)=>{
 const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent')
 ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 ctx.globalCompositeOperation='lighter'
 lamp(380+t*.35%2600,150,118,'#88ddff55')
 lamp(920,492,205,'rgba(200,20,150,'+(.055+.045*Math.sin(t*.003))+')')
 const focus=near()
 if(focus)lamp(focus[1],focus[2],190,'#bdeaff33')
 ctx.globalCompositeOperation='source-over'
 if(t<love){ctx.fillStyle=pink;ctx.font='45px monospace';ctx.fillText('♥',675,430+(love-t)/45)}
 const spr=people[data.hero],{x,y}=player
 ctx.fillStyle='#030416ad';ctx.beginPath();ctx.ellipse(x,y,54,13,0,0,7);ctx.fill()
 if(spr.naturalWidth){
 let f=face<2?face:2+(length?Math.floor(t/150)%2:0)
 ctx.save();ctx.translate(x,y+34-(length?Math.abs(Math.sin(t*.021))*7:0))
 if(face===3)ctx.scale(-1,1)
 ctx.drawImage(spr,f*spr.width/4,0,spr.width/4,spr.height,-81,-216,162,216);ctx.restore()
 }
 const out=room.querySelector('output')
 use.hidden=!focus
 if(focus)use.textContent=focus[0]+' ›'
 if(t>until||length>.1)out.textContent=''
}

home();requestAnimationFrame(frame)
