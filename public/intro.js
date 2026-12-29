function startIntro() {
 const screen=document.createElement('div')
 screen.id='intro'
 screen.setAttribute('aria-label','Заставка NEON//CORE')
 screen.innerHTML='<canvas aria-hidden="true"></canvas><button id="intro-audio">▷ Включить звук</button><button id="intro-continue" hidden><span aria-hidden="true">›</span>Нажмите, чтобы продолжить<span aria-hidden="true">‹</span></button>'
 document.body.append(screen)
 const canvas=screen.querySelector('canvas'), paint=canvas.getContext('2d')
 const audioButton=screen.querySelector('#intro-audio'), proceed=screen.querySelector('#intro-continue')
 audioButton.onclick=e=>{
   e.stopPropagation()
   const button=document.querySelector('#sound')
   if(button?.getAttribute('aria-pressed')==='false')button.click()
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 // Empty entries are safe to skip when the network fails. Freeze the set
 // before the flyover so late responses cannot pop into a running shot.
 const images=Object.fromEntries(Object.keys(pixelArt.introWidths).map(name=>[name,{width:0}]))
 let width,height,begin=0,departure=null,roomStarted=false,loaded=false
 const ready=Promise.all(['horizon','moon','jet','roof','facade','window'].map(name=>new Promise(resolve=>{
   const image=new Image()
   image.onerror=()=>resolve()
   image.onload=()=>{
     if(departure===null&&!roomStarted)images[name]=sceneArt(image,pixelArt.introWidths[name],name==='jet'||name==='horizon')
     resolve()
   }
   image.src='intro/'+name+'.webp'
 })))
 const smooth=(min,max,v)=>{
   const f=clamp((v-min)/(max-min),0,1)
   return f*f*(3-2*f)
 }
 let frameId, titleShown=false, skylineAt=null,moonAt=null,cityAt=null,cityAlpha=0
 room.inert=true
 menu.inert=true
 runButton.hidden=true
 ready.then(()=>{loaded=true;clearTimeout(loadDeadline)})
 // Keep the intro responsive if an image request stalls.
 const loadDeadline=setTimeout(()=>{loaded=true},10000)
 function resize(){
   const w=Math.min(screen.clientWidth,1280)
   const h=Math.round(w*screen.clientHeight/Math.max(1,screen.clientWidth))
   if(w===width&&h===height)return
   canvas.width=width=w
   canvas.height=height=h
   paint.imageSmoothingEnabled=false
 }
 function sky(t,reveal){
   const h=height,w=width
   const bg=paint.createLinearGradient(0,0,0,h)
   bg.addColorStop(0,'#010208')
   bg.addColorStop(.7,'#070b19')
   bg.addColorStop(1,'#22203a')
   paint.fillStyle=bg
   paint.fillRect(0,0,w,h)
   for(let i=0;i<138;i++){
     const x=((i*1931)%1129)/1129*w,y=((i*i*67%997)/1190+.12-.24*reveal)*h
     paint.globalAlpha=smooth(1.6+i%9*.22,5,t)*(.52+.22*Math.sin(i+t*1.7))
     paint.fillStyle=i%4?'#b8c5e1':'#9ae6ff'
     paint.fillRect(Math.round(x),Math.round(y),i%11?1:2,1)
   }
   paint.save()
   if(images.moon.width&&moonAt===null)moonAt=reduced?2:Math.max(2,t)
   paint.globalAlpha=moonAt===null?0:smooth(moonAt,moonAt+2.8,t)
   const x=w*.66,y=h*(.42-.24*reveal),r=h*.086
   const halo=paint.createRadialGradient(x,y,r*.8,x,y,r*2.8)
   halo.addColorStop(0,'#8cafef77')
   halo.addColorStop(1,'#325ca400')
   paint.fillStyle=halo
   paint.fillRect(x-r*3,y-r*3,r*6,r*6)
   paint.beginPath()
   paint.arc(x,y,r,0,Math.PI*2)
   paint.clip()
   if(images.moon.width){
     const moon=images.moon,scale=moon.width/180
     paint.drawImage(moon,21*scale,23*scale,137*scale,136*scale,x-r,y-r,r*2,r*2)
   }
   paint.restore()
   paint.globalAlpha=1
   if(images.horizon.width&&reveal>0){
     paint.save()
     paint.globalCompositeOperation='screen'
     paint.globalAlpha=cityAlpha
     paint.drawImage(images.horizon,0,Math.round(h*.58*(1-reveal)),w,h)
     paint.restore()
   }
 }
 function plane(time,start,duration,y,size){
   const f=(time-start)/duration
   if(f<0||f>1||!images.jet.width)return
   const w=width*size
   const edge=smooth(0,.08,f)*(1-smooth(.92,1,f))
   paint.save()
   paint.globalAlpha=edge
   paint.translate((f*1.36-.18)*width,(y-.16*f)*height)
   paint.rotate(.12)
   paint.globalCompositeOperation='screen'
   const wake=paint.createLinearGradient(-w,0,-w*.26,0)
   wake.addColorStop(0,'#208bee00')
   wake.addColorStop(1,'#67faffcc')
   paint.fillStyle=wake
   for(const dy of [.061,.074]){
     paint.fillRect(-w,w*dy,w*.65,Math.max(1,w*.006))
   }
   paint.drawImage(images.jet,-w/2,-w/6,w,w/3)
   if(f*6%1<.22){
     paint.fillStyle='#ff2349'
     paint.fillRect(w*.456,w*.069,2,2)
   }
   paint.restore()
 }
 // Bespoke bitmap lettering. Cache the RGB separation and scanlines once.
 const logo=document.createElement('canvas')
 logo.width=1120
 logo.height=152
 const ink=logo.getContext('2d')
 const glyphs={
   N:['1100011','1110011','1111011','1111011','1111111','1101111','1101111','1100111','1100011'],
   E:['1111111','1111111','1100000','1100000','1111110','1100000','1100000','1111111','1111111'],
   O:['0111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
   C:['0111111','1111111','1100000','1100000','1100000','1100000','1100000','1111111','0111111'],
   R:['1111110','1111111','1100011','1100011','1111110','1111100','1101110','1100111','1100011']
 }
 for(const shift of [-5,4,0]){
   let x=26+shift
   for(const c of 'NEON//CORE'){
     ink.fillStyle=shift<0?'#ff002d':shift?'#00eaff':c==='/'?'#ff1234':'#f6f7ff'
     if(c==='/'){
       for(let i=0;i<11;i++)ink.fillRect(x+40-i*5,4+i*13,31,13)
       x+=64
     }else{
       glyphs[c].forEach((row,i)=>[...row].forEach((v,j)=>{
         if(v==='1')ink.fillRect(x+j*15,17+i*13,15,13)
       }))
       x+=119
     }
   }
 }
 ink.globalCompositeOperation='source-atop'
 ink.fillStyle='#100c2940'
 for(let i=0;i<152;i+=4)ink.fillRect(0,i,1120,1)
 function lettering(t,exit=-1){
   const w=Math.min(width*.66,height*1.52),s=w/logo.width
   const burst=!reduced&&(exit>=0||t<12.28||t%3.65<.19)
   const tick=reduced?0:Math.floor(t*(burst?16:6))
   const noise=i=>Math.sin(i*231+tick*13)
   paint.save()
   paint.translate((width-w)/2,height*.4-s*76)
   paint.scale(s,s)
   paint.globalAlpha=(1-smooth(0,.27,exit))*smooth(11.8,12.03,t)
   for(let i=0;i<152;i+=4){
     const dx=noise(i)>.66?noise(i+4)*(burst?98:10):0
     paint.drawImage(logo,0,i,1120,4,dx,i,1120,4)
   }
   for(let i=0;i<(burst?80:26);i++){
     inkLine(i)
   }
   function inkLine(i){
     paint.fillStyle=i%2?'#00edffbb':'#ff1535dd'
     paint.fillRect(550+noise(i*2)*600,74+noise(i*7)*78,noise(i+1)*(burst?150:54),i%4?1:3)
   }
   paint.restore()
 }
 // Continuous camera coordinate measured in viewport heights.
 const streak=document.createElement('canvas')
 const blur=streak.getContext('2d')
 function fallScene(d){
   const pos=.27*d+1.22*d*d+.33*d**4
   const stop=.27*2.45+1.22*2.45**2+.33*2.45**4
   if(pos<1){
     paint.save()
     paint.translate(0,-height*pos)
     sky(14+d,1)
     paint.restore()
     if(d<.27)lettering(14+d,d)
   }
   function panel(image,top,flip=false,crop=0){
     if(!image.width||top>=1||top<=-1)return
     paint.save()
     if(flip){paint.translate(width,0);paint.scale(-1,1)}
     paint.drawImage(image,0,crop*image.height,image.width,(1-crop)*image.height,0,Math.floor(top*height),width,height+1)
     paint.restore()
   }
   // Missing panels reuse a neighbouring full image instead of exposing the clear colour.
   const wall=images.facade.width?images.facade:images.roof.width?images.roof:images.window
   panel(images.roof.width?images.roof:wall,1-pos)
   for(let i=Math.max(2,Math.floor(pos));i<=Math.ceil(pos);i++){
     panel(wall,i-pos,i%2===1,(i%3)*.08)
   }
   panel(images.window,stop-pos)
   if(pos>1){
     // A short vertical trail retains the facade detail. Reuse a fixed surface,
     // never resize a live backing store to a handful of scanlines mid-dive.
     const sw=Math.min(width,720),sh=Math.round(sw*height/width)
     if(streak.width!==sw||streak.height!==sh){streak.width=sw;streak.height=sh}
     blur.drawImage(canvas,0,0,sw,sh)
     const spread=height*.075*smooth(1,8,pos)*(1-smooth(stop-1,stop,pos))
     paint.save()
     paint.globalAlpha=.22
     for(const k of [-1,1,-.5,.5])paint.drawImage(streak,0,Math.round(k*spread),width,height)
     paint.restore()
   }
 }
 function enterRoom(){
   if(roomStarted)return
   roomStarted=true
   Object.assign(player,{x:866,y:475})
   face=0
   home()
   runButton.hidden=true
 }
 let hiddenAt=null
 function pauseClock(){
   if(document.hidden){hiddenAt=performance.now();return}
   if(hiddenAt===null)return
   const gap=performance.now()-hiddenAt
   if(begin)begin+=gap
   if(departure!==null)departure+=gap
   hiddenAt=null
 }
 document.addEventListener('visibilitychange',pauseClock)
 function finish(){
   document.removeEventListener('visibilitychange',pauseClock)
   cancelAnimationFrame(frameId)
   clearTimeout(loadDeadline)
   enterRoom()
   clearControls()
   room.inert=false
   menu.inert=false
   runButton.hidden=false
   document.documentElement.classList.remove('intro-active')
   globalThis.sfx?.endIntro()
   screen.remove()
 }
 document.documentElement.classList.add('intro-active')
 function depart(){
   if(!titleShown||departure!==null)return
   if(reduced||![images.roof,images.facade,images.window].some(img=>img.width)){
     finish();return
   }
   departure=performance.now()
   proceed.hidden=true
 }
 proceed.addEventListener('click',depart)
 screen.addEventListener('click',depart)
 function render(now){
   if(!begin)begin=now
   const t=begin?(now-begin)/1000:0
   resize()
   paint.fillStyle='#020309'
   paint.fillRect(0,0,width,height)
   const elapsed=departure===null?-1:Math.max(0,now-departure)/1000
   if(skylineAt===null&&(images.horizon.width||loaded))skylineAt=Math.max(6.7,t)
   // Keep the logo burst and its cue together if the skyline was late.
   const titleTime=reduced?14:skylineAt===null?0:t-skylineAt+6.7
   audioButton.hidden=!globalThis.sfx||globalThis.sfx.intro(reduced?14:t,elapsed,titleTime)||elapsed>=0
   if(elapsed<0){
     const reveal=skylineAt===null?0:reduced?1:smooth(skylineAt,skylineAt+5.1,t)
     // After the timeout the sky keeps moving. Fade a late city in place
     // without restarting the camera or cutting into the dive.
     if(cityAt===null&&images.horizon.width)cityAt=t
     if(cityAt!==null)cityAlpha=reduced?1:smooth(0,.68,reveal)*smooth(cityAt,cityAt+1.6,t)
     sky(reduced?14:t,reveal)
     if(!reduced){
       plane(t,4.55,4,.69,.235)
       plane(t,4.3,5.8,.35,.049)
       plane(t,14,14,.68,.035)
       paint.fillStyle='rgba(2,3,9,'+(1-smooth(0,1.1,t))+')'
       paint.fillRect(0,0,width,height)
     }
     if(loaded&&reveal===1&&titleTime>=11.8){
       lettering(titleTime)
       if(titleTime>=12.45){
         titleShown=true
         proceed.hidden=false
         proceed.style.opacity=reduced?1:.86+.14*Math.sin(t*3)
       }
     }
   }else if(elapsed<2.45){
     fallScene(elapsed)
   }else{
     const time=elapsed-2.45
     const art=images.window.width?images.window:images.facade.width?images.facade:images.roof
     if(time<4.1){
       windowScene(paint,art,width,height,time,smooth)
       paint.fillStyle='rgba(2,3,9,'+smooth(3.36,4.1,time)+')'
       paint.fillRect(0,0,width,height)
     }
     // Warm the apartment behind the opaque window. Input stays locked
     // through both halves of the fade, even if a frame was dropped.
     if(time>=3.36)enterRoom()
     if(time>=4.1)screen.style.opacity=1-smooth(4.1,4.92,time)
     if(time>=4.92){finish();return}
   }
   frameId=requestAnimationFrame(render)
 }
 frameId=requestAnimationFrame(render)
}
