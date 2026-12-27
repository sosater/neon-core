const runButton=document.createElement('button')
runButton.id='sprint'
runButton.setAttribute('aria-label','Бег')
runButton.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="21" cy="5" r="3" fill="currentColor" stroke="none"/><path d="M7 14l5-5 6 2-5 8 7 3 2 7M17 12l5 5 6-2M13 19l-5 7H3M2 19h4"/></svg>'
document.body.append(runButton)
let sprint=false,stick=null
runButton.insertAdjacentHTML('beforeend','<svg class="meter" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100"/></svg>')
const ring=runButton.querySelector('.meter circle')
let stamina=1, recoveryDelay=0, exhausted=false
function running(){return !exhausted&&!!(sprint||keys.ShiftLeft||keys.ShiftRight)}
function updateStamina(dt,draining){
 const previous=stamina
 if(draining&&!exhausted){
   stamina=Math.max(0,stamina-dt/movement.staminaSeconds)
   recoveryDelay=movement.recoveryDelay
   if(stamina<.00001){
     stamina=0;exhausted=true;setRun(false)
     runButton.disabled=true
   }
 }else{
   const rest=Math.max(0,dt-recoveryDelay)
   recoveryDelay=Math.max(0,recoveryDelay-dt)
   stamina=Math.min(1,stamina+rest/movement.recoverySeconds)
   if(exhausted&&stamina>=movement.restartThreshold){exhausted=false;runButton.disabled=false}
 }
 if(previous!==stamina){
   ring.style.strokeDashoffset=100*(1-stamina)
   runButton.setAttribute('aria-label','Бег • выносливость '+Math.round(100*stamina)+'%')
 }
}
function setRun(enabled){
 sprint=enabled
 runButton.setAttribute('aria-pressed',String(enabled))
}
setRun(false)
// The second touch of a joystick gesture may never produce a click.
function toggleRun(){
 if(!runButton.disabled&&!runButton.hidden&&menu.hidden)setRun(!sprint)
}
runButton.onpointerdown=e=>{
 if(e.button!==0)return
 e.preventDefault()
 toggleRun()
}
// Keyboard and accessibility activation have no preceding pointer press.
runButton.onclick=e=>{if(e.detail===0&&!e.pointerType)toggleRun()}
function endStick(e){
 if(e&&e.pointerId!==stick?.id)return
 stick=null;dx=dy=0;pad.hidden=true
 pad.firstElementChild.style.transform=''
}
// Each gesture owns its origin until that finger lifts, even across the midline.
document.addEventListener('pointerdown',e=>{
 if(stick||room.inert||!menu.hidden||e.button!==0||e.target.closest('button')||
    e.clientX>=(window.visualViewport?.width||innerWidth)/2)return
 const x=e.clientX,y=e.clientY
 pad.hidden=false
 pad.style.left=x+'px';pad.style.top=y+'px'
 stick={id:e.pointerId,x,y,r:pad.offsetWidth*.32}
 document.body.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(e.pointerId!==stick?.id)return
 const x=e.clientX-stick.x,y=e.clientY-stick.y
 const k=Math.max(stick.r,Math.hypot(x,y))
 dx=x/k;dy=y/k
 pad.firstElementChild.style.transform='translate('+dx*stick.r+'px,'+dy*stick.r+'px)'
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,endStick)
window.addEventListener('resize',()=>endStick())
// Migrate the prototype's previous selection once, then respect later changes.
if(!data.bulletDefault){data.fireStyle=1;data.bulletDefault=true}
const fireStyles=[
 ['Прицел','<circle cx="32" cy="32" r="15"/><path d="M32 6v14m0 24v14M6 32h14m24 0h14"/><circle cx="32" cy="32" r="2" fill="currentColor"/>'],
 ['Патрон','<g transform="rotate(36 32 32)"><path d="M25 25v-6Q25 12 32 6Q39 12 39 19V25Z" fill="currentColor"/><path d="M23 30h18v20H23zM23 56h18M29 35v9"/></g><path d="M8 37l8-11M8 26l4-6"/>'],
 ['Пистолет','<path fill="currentColor" stroke="none" d="M10 19h7v-3h4v3h29v-3h4v3h3v11H38l-3 10H24l-4 10H8l6-19-5-3zm16 12-1 6h7l2-6h-4l1 4h-3l-1-4z"/><path stroke="#181323" stroke-width="2" d="M16 22l-1 4m5-4-1 4m5-4-1 4"/>']
]
function paintFire(){
 const i=data.fireStyle||0
 fire.dataset.skin=i
 fire.setAttribute('aria-label','Огонь')
 fire.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+fireStyles[i][1]+'</svg>'
}
paintFire()
function chooseFire(){
 panel('КНОПКА ОГНЯ','Касание — выстрел. Удержание — серия.',[
 ...fireStyles.map(([name],i)=>[(i===(data.fireStyle||0)?'✓ ':'')+name,()=>{
   data.fireStyle=i;paintFire()
   try{localStorage.neon01=JSON.stringify(data)}catch{}
   resume()
 }]),['Назад',pausePanel]])
}
