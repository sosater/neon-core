function startIntro() {
 const screen=document.createElement('div')
 screen.id='intro'
 screen.setAttribute('aria-label','Заставка NEON//CORE')
 screen.innerHTML='<canvas aria-hidden="true"></canvas><h1 id="intro-title" data-title="NEON//CORE" hidden>NEON<span>//</span>CORE</h1><button id="intro-continue" hidden><span aria-hidden="true">›</span>Нажмите, чтобы продолжить<span aria-hidden="true">‹</span></button>'
 document.body.append(screen)
 const canvas=screen.querySelector('canvas'), paint=canvas.getContext('2d',{alpha:false})
 const title=screen.querySelector('h1'), proceed=screen.querySelector('button')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const images={}
 const ready=Promise.all(['city','facade','window'].map(name=>new Promise(resolve=>{
   const image=new Image()
   images[name]=image
   image.onload=image.onerror=resolve
   image.src='intro/'+name+'.webp'
 })))
 const smooth=(min,max,v)=>{
   const f=clamp((v-min)/(max-min),0,1)
   return f*f*(3-2*f)
 }
 let width,height,begin=0,departure=null,roomStarted=false,loaded=false
 let frameId, titleShown=false
 room.inert=true
 menu.inert=true
 runButton.hidden=true
 ready.then(()=>{loaded=true})
 // Keep the intro responsive if an image request stalls.
 const loadDeadline=setTimeout(()=>{loaded=true},3500)
 function resize(){
   const w=Math.min(screen.clientWidth,1280)
   const h=Math.round(w*screen.clientHeight/Math.max(1,screen.clientWidth))
   if(w===width&&h===height)return
   canvas.width=width=w
   canvas.height=height=h
 }
 function imageAt(name,y=0,zoom=1,opacity=1){
   const image=images[name]
   if(!image.naturalWidth||opacity<=0)return
   const scale=Math.max(width/image.width,height/image.height)*zoom
   const w=image.width*scale,h=image.height*scale
   paint.globalAlpha=opacity
   paint.drawImage(image,(width-w)/2,(height-h)/2+y,w,h)
   paint.globalAlpha=1
 }
 function sky(t,reveal){
   const pan=height*.36*(1-reveal)
   imageAt('city',pan)
   if(pan>0){
     const edge=paint.createLinearGradient(0,pan,0,pan+height*.12)
     edge.addColorStop(0,'#020309')
     edge.addColorStop(1,'#02030900')
     paint.fillStyle=edge
     paint.fillRect(0,0,width,pan+height*.12)
   }
   const dim=paint.createLinearGradient(0,0,0,height)
   const shade=(1-reveal)*.47
   dim.addColorStop(0,'rgba(2,3,9,'+shade+')')
   dim.addColorStop(.75,'rgba(2,3,9,'+shade+')')
   dim.addColorStop(1,'rgba(2,3,9,0)')
   paint.fillStyle=dim
   paint.fillRect(0,0,width,height)
   if(t<5&&!reduced){
     const glow=1-smooth(1.8,4.7,t)
     const moon=paint.createRadialGradient(width*.66,height*.17+pan,0,width*.66,height*.17+pan,height*.165)
     moon.addColorStop(0,'rgba(2,3,9,'+glow+')')
     moon.addColorStop(.67,'rgba(2,3,9,'+glow+')')
     moon.addColorStop(1,'rgba(2,3,9,0)')
     paint.fillStyle=moon
     paint.fillRect(0,0,width,height)
   }
   for(let i=0;i<32;i++){
     const x=((i*1931)%1129)/1129*width, y=(.06+(i*17%37)/100)*height
     paint.globalAlpha=smooth(2+i%8*.19,4.6,t)*(.28+.14*Math.sin(i+t*2))
     paint.fillStyle=i%4?'#b8c5e1':'#9ae6ff'
     paint.fillRect(Math.round(x),Math.round(y),i%9?1:2,1)
   }
   paint.globalAlpha=1
 }
 function plane(time,start,duration,y,size){
   const f=(time-start)/duration
   if(f<0||f>1)return
   paint.save()
   paint.translate((f*1.28-.14)*width,(y-.045*f)*height)
   const s=width*size/52
   paint.scale(s,s)
   const wake=paint.createLinearGradient(-38,0,3,0)
   wake.addColorStop(0,'#2bccfa00')
   wake.addColorStop(1,'#52d8ff99')
   paint.fillStyle=wake
   paint.fillRect(-38,4,43,2)
   paint.fillRect(-33,9,40,1.4)
   paint.fillStyle='#192334'
   paint.beginPath()
   for(const [x,y] of [[0,7],[-5,0],[4,0],[14,5],[27,4],[32,0],[41,0],[52,5],[47,9],[26,11],[19,16],[3,15],[11,10],[0,9]])paint.lineTo(x,y)
   paint.closePath()
   paint.fill()
   paint.fillStyle='#7fa7c9';paint.fillRect(29,3,12,1)
   paint.fillStyle='#76f3ff';paint.fillRect(1,6,5,2)
   paint.fillStyle=Math.sin(time*15)>0?'#ff3e59':'#832641'
   paint.fillRect(19,14,3,2)
   paint.restore()
 }
 function facade(distance,blur){
   // Tile from the current vertical camera position, with temporal samples for blur.
   const image=images.facade
   if(!image.naturalWidth)return
   const tile=width/image.width*image.height
   const draw=(offset,opacity)=>{
     paint.globalAlpha=opacity
     for(let top=-((distance+offset)%tile+tile)%tile;top<height;top+=tile)
       paint.drawImage(image,0,top,width,tile+.7)
     paint.globalAlpha=1
   }
   draw(0,1)
   for(let i=1;i<=5&&blur>.5;i++)draw(-blur*i/5,.16)
 }
 function rainAndSmoke(t,opacity){
   paint.globalAlpha=opacity*.32
   paint.fillStyle='#8cbed6'
   for(let i=0;i<44;i++){
     const x=width*(.12+(i*37%83)/109)
     const y=(i*101+t*(26+i%7*9))%(height*.72)
     paint.fillRect(Math.round(x),Math.round(y),1,3+i%5)
   }
   for(let i=0;i<12;i++){
     const age=(t*.85+i/12)%1
     paint.globalAlpha=opacity*.22*(1-age)
     const x=width*(.475-age*.036+Math.sin(age*12)*.008)
     const y=height*(.309-age*.17)
     paint.fillRect(Math.round(x),Math.round(y),2+age*7,2+age*4)
   }
   paint.globalAlpha=1
 }
 function enterRoom(){
   if(roomStarted)return
   roomStarted=true
   Object.assign(player,{x:866,y:475})
   face=0
   home()
   runButton.hidden=true
 }
 function finish(){
   cancelAnimationFrame(frameId)
   clearTimeout(loadDeadline)
   enterRoom()
   clearControls()
   room.inert=false
   menu.inert=false
   runButton.hidden=false
   document.documentElement.classList.remove('intro-active')
   screen.remove()
 }
 document.documentElement.classList.add('intro-active')
 function depart(){
   if(!titleShown||departure!==null)return
   if(reduced){finish();return}
   departure=performance.now()
   proceed.hidden=true
   title.classList.add('glitch')
   globalThis.sfx?.intro()
 }
 proceed.addEventListener('click',depart)
 screen.addEventListener('click',depart)
 function render(now){
   if(!begin&&loaded)begin=now
   const t=begin?(now-begin)/1000:0
   resize()
   paint.fillStyle='#020309'
   paint.fillRect(0,0,width,height)
   if(departure===null){
     sky(reduced?14:t,reduced?1:smooth(7,11.8,t))
     if(!reduced){
       plane(t,4.8,3.5,.57,.16)
       plane(t,5.3,6,.29,.038)
       plane(t,14,14,.62,.034)
       paint.fillStyle='rgba(2,3,9,'+(1-smooth(0,1.5,t))+')'
       paint.fillRect(0,0,width,height)
     }
     if(loaded&&(reduced||t>=11.8)){
       title.hidden=false
       title.style.opacity=reduced?1:smooth(11.8,12.4,t)
       title.classList.toggle('glitch',!reduced&&(t<12.5||t%3.7<.15))
       if(reduced||t>=12.5){
         titleShown=true
         proceed.hidden=false
         proceed.style.opacity=reduced?1:.86+.14*Math.sin(t*3)
       }
     }
   }else{
     const elapsed=(now-departure)/1000
     if(elapsed<.65){
       const move=smooth(0,.65,elapsed)
       imageAt('city',-height*move*.55,1+.12*move)
       const image=images.facade
       if(image.naturalWidth){
         const top=height*(1-move)
         paint.drawImage(image,0,top,width,width/image.width*image.height)
       }
       title.style.opacity=1-smooth(0,.24,elapsed)
       title.style.transform='translate(-50%,'+(-50-move*150)+'%) scaleX(1.12)'
     }else if(elapsed<2.48){
       title.hidden=true
       const f=(elapsed-.65)/1.83
       facade(height*(f*.35+f**2*4+f**4*13),height*(.016+f*f*.27))
       imageAt('window',height*(1-smooth(.86,1,f)),1,smooth(.86,1,f))
     }else{
       const entry=smooth(3.4,4.55,elapsed)
       imageAt('window',-entry*height*.11,1+entry*.43)
       rainAndSmoke(elapsed,1-entry)
       if(elapsed>=3.4)enterRoom()
       if(roomStarted){
         // The final scene uses the live apartment canvas at its gameplay scale.
         screen.style.opacity=1-smooth(3.66,4.63,elapsed)
         if(elapsed>=4.63){finish();return}
       }
     }
   }
   frameId=requestAnimationFrame(render)
 }
 frameId=requestAnimationFrame(render)
}
