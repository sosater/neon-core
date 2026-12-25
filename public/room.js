const room=document.createElement('div')
room.id='room'
room.innerHTML='<canvas width="1671" height="941"></canvas><div id="overlay"><span></span><button>☰  Меню</button></div><output></output>'
document.body.append(room)
const view=room.querySelector('canvas'),ctx=view.getContext('2d')
const [flat,middle,full,...people]=['art0','base1','base2','art1','hero0','hero1'].map(n=>{
 const img=new Image();img.src=n+'.webp';return img
})
data.rooms??=[0,0,0]
data.plans??=0
let player={x:840,y:590},face=0,goal=null,until=0,love=0,frameId
const names=['Верстак','Медблок','Кровать']
const sites=[
 ['ПК',1120,340,1090,495,terminal],
 ['Лифт',1470,710,1080,745,map],
 ['Кот',688,525,780,560,()=>{love=performance.now()+2200;toast('Мур-р-р…')}],
 ['Диван',615,305,640,490,gear],
 ['Верстак',295,693,610,755,()=>data.rooms[0]?gear():build()],
 ['Медблок',1490,330,1260,470,()=>data.rooms[1]?shop():build()],
 ['Кровать',190,335,355,465,()=>data.rooms[2]?rest():build()]
]
function rest(){data.rested=true;home('Отдых • +20 HP на следующую вылазку')}
function terminal(){
 panel('ТЕРМИНАЛ • 87','Чертежи в архиве • '+data.plans,[
 ['Снаряжение',gear],['Строительство',build],['Городская клиника',shop],['В квартиру',()=>home()]])
}
function build(){
 panel('СТРОИТЕЛЬСТВО','Чертежи • '+data.plans+'   /   Вынеси хотя бы один чип за вылазку, чтобы получить чертёж.',[
 ...names.map((n,i)=>{
 const level=data.rooms[i],cost=(level+1)*200
 return [n+(level===2?' ✓ MK.2':' MK.'+(level+1)+' • €$ '+cost),()=>{
 if(level===2)return
 if(!data.plans||data.cash<cost){$('section p').textContent=!data.plans?'Нужен чертёж из района':'Не хватает €$ '+(cost-data.cash);return}
 data.plans--;data.cash-=cost;data.rooms[i]++;home(n+' MK.'+data.rooms[i]+' • '+['+10% урона за уровень','−10% к цене имплантов за уровень','+20 HP за уровень после сна'][i])
 }]
 }),['В квартиру',()=>home()]])
}
function toast(text){
 room.querySelector('output').textContent=text;until=performance.now()+3500
}
function home(note='Коснись объекта • ПК — стройка • Лифт — вылазка'){
 try{localStorage.neon01=JSON.stringify(data)}catch{note='Сохранение недоступно'}
 active=false;menu.hidden=ui.hidden=true;room.hidden=false;goal=null
 room.querySelector('span').textContent='87  /  '+heroes[data.hero]+'   •   €$ '+data.cash
 toast(note);cancelAnimationFrame(frameId);frameId=requestAnimationFrame(renderRoom)
}
function leaveRoom(){
 room.hidden=true;cancelAnimationFrame(frameId);goal=null
}
room.querySelector('button').onclick=terminal
function near(){
 return sites.find(([,x,y,a,b])=>Math.hypot(player.x-a,player.y-b)<85)
}
function interact(){
 if(!room.hidden&&near())near()[5]()
}
addEventListener('keydown',e=>{if(!e.repeat&&e.code==='KeyE')interact()})
view.onpointerdown=e=>{
 const r=view.getBoundingClientRect(),x=(e.clientX-r.left)*1671/r.width,y=(e.clientY-r.top)*941/r.height
 const site=sites.find(([,a,b],i)=>Math.abs(a-x)<[173,152,80,170,235,150,144][i]&&Math.abs(b-y)<[140,150,65,112,148,160,145][i])
 goal=site?{x:site[3],y:site[4],site}:{x,y}
}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
let previous=0
function renderRoom(t){
 if(room.hidden)return
 frameId=requestAnimationFrame(renderRoom)
 const step=Math.min(20,(t-previous)*.48);previous=t
 let vx=(keys.KeyD||0)-(keys.KeyA||0),vy=(keys.KeyS||0)-(keys.KeyW||0)
 if(vx||vy)goal=null
 if(goal){
 goal.y=clamp(goal.y,460,850)
 goal.x=clamp(goal.x,goal.y>505?610:345,goal.y>505?1090:1270)
 vx=goal.x-player.x;vy=goal.y-player.y
 if(Math.hypot(vx,vy)<=step){
 const s=goal.site;goal=null
 if(s){s[5]();return}
 }else if(goal.y>505&&(player.x<610||player.x>1090))vy=0
 else if(player.y>505&&(goal.x<610||goal.x>1090))vx=0
 }
 const length=Math.hypot(vx,vy)
 if(length){
 face=Math.abs(vx)>Math.abs(vy)?(vx<0?3:2):+(vy>0)
 const scale=(goal?Math.min(step,length):step)/length
 player.y=clamp(player.y+vy*scale,460,player.x<610||player.x>1090?505:850)
 player.x=clamp(player.x+vx*scale,player.y>505?610:345,player.y>505?1090:1270)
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
 if(t>until)out.textContent=focus?'E  /  '+focus[0]:''
}
room.querySelector('output').onclick=interact
home();requestAnimationFrame(frame)
