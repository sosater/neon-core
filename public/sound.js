// One context for Safari. Fetch bytes early, unlock playback inside a user gesture.
globalThis.sfx=(()=>{
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 const btn=document.createElement('button')
 btn.id='sound'
 document.body.append(btn)
 let muted=false,ctx,bus,scene='',hornAt=0
 try{muted=localStorage.neonMuted==='1'}catch{}
 const buffers=new Map(),loops=new Map(),steps=new WeakMap()
 // Queue the short time-critical cues before ambience and the district score.
 // Two fetch lanes and one decode lane prevent a burst of simultaneous MP3 jobs
 // at the first touch. Decoding can run while Safari waits for a gesture.
 const opening='sky glitch jet dive landing drag nightglass rain alley traffic'.split(' ')
 const gameplay='step1 step2 step3 step4 run1 run2 run3 switch pc lamp purr lift-call lift-door lift-ride undertow horn'.split(' ')
 const pending=[...new Set([...opening,...gameplay,...weaponCatalog.flatMap(w=>[w.sound,w.reloadSound])])]
 let decoding=Promise.resolve()
 async function loadLane(){
   while(pending.length){
     const name=pending.shift()
     try{
       const response=await fetch('audio/'+name+'.mp3',{priority:'low'})
       if(!response.ok)continue
       const bytes=await response.arrayBuffer()
       decoding=decoding.then(async()=>{
         const buffer=await ctx.decodeAudioData(bytes)
         buffers.set(name,buffer)
       }).catch(e=>console.warn(name,e))
     }catch(e){console.warn(name,e)}
   }
 }
 function prepare(){
   if(ctx)return
   try{ctx=new Context({latencyHint:'interactive'})}catch{return}
   bus=ctx.createGain();bus.gain.value=muted?0:.78
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-9;limiter.ratio.value=5
   bus.connect(limiter);limiter.connect(ctx.destination)
   loadLane();loadLane()
 }
 function label(){
   btn.textContent=muted?'× ♪':'♪'
   btn.setAttribute('aria-label',muted?'Включить звук':'Выключить звук')
   btn.setAttribute('aria-pressed',String(!muted))
 }
 function unlock(){
   if(muted||document.hidden)return
   prepare()
   if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 label()
 // Let the visual requests enter the network queue first.
 requestAnimationFrame(()=>{if(!muted&&!document.hidden)prepare()})
 btn.onclick=()=>{
   muted=!muted;label()
   try{localStorage.neonMuted=muted?'1':'0'}catch{}
   if(ctx)bus.gain.setTargetAtTime(muted?0:.78,ctx.currentTime,.01)
   if(muted)ctx?.suspend()
   else unlock()
 }
 for(const event of ['pointerdown','touchend','keydown','click'])addEventListener(event,unlock,true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx?.suspend();else unlock()})
 function play(name,level,pan=0,rate=1,loop=false,offset=0,delay=0){
   if(muted||!ctx||!buffers.has(name)||ctx.state!=='running')return
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   src.buffer=buffers.get(name);src.loop=loop;src.playbackRate.value=rate
   gain.gain.value=level;src.connect(gain)
   if(pan&&ctx.createStereoPanner){
     const stereo=ctx.createStereoPanner();stereo.pan.value=clamp(pan,-1,1)
     gain.connect(stereo);stereo.connect(bus)
   }else gain.connect(bus)
   src.start(ctx.currentTime+delay,offset)
   return {src,gain}
 }
 function bed(name,volume){
   let node=loops.get(name)
   if(!node&&volume){
     node=play(name,0,0,1,true)
     if(node)loops.set(name,node)
   }
   if(!node)return
   const gain=node.gain.gain
   if(volume&&Math.abs(volume-node.level)<.002)return
   gain.cancelScheduledValues(ctx.currentTime)
   gain.setTargetAtTime(volume,ctx.currentTime,name==='purr'?.06:.16)
   node.level=volume
   if(!volume){node.src.stop(ctx.currentTime+.65);loops.delete(name)}
 }
 // A single score voice. Fade to silence and wait for the old source to stop
 // before starting another. A menu or rapid scene change can cancel a target.
 let score=null,silenceUntil=0
 function soundtrack(name,volume){
   const now=ctx.currentTime
   if(score&&score.name!==name){
     const gain=score.gain.gain
     gain.cancelScheduledValues(now)
     gain.setValueAtTime(gain.value,now)
     silenceUntil=now+.34
     gain.linearRampToValueAtTime(0,silenceUntil)
     score.src.stop(silenceUntil)
     score=null
   }
   if(!name||now<silenceUntil)return
   if(!score){
     const node=play(name,0,0,1,true)
     if(!node)return
     score={...node,name}
   }
   if(score.level!==volume){
     score.gain.gain.setTargetAtTime(volume,now,.28)
     score.level=volume
   }
 }

 // Loot and floor contact are evaluated on the same simulation clock as the
 // on-screen effects. A body can land only once even after pause/resume.
 const landed=new WeakSet()
 let previousCash=0
 function streetSounds(){
   if(cash>previousCash)play('switch',.17,0,1.35)
   previousCash=cash
   for(const o of fallen){
     if(landed.has(o)||combatTime-o.hitTime<landAt[o.death])continue
     landed.add(o)
     play('landing',.53/(1+dist(o,p)/160),(o.x-p.x)/150,.9+.2*Math.random())
     play('step3',.21,(o.x-p.x)/150,.72)
   }
 }
 document.addEventListener('click',e=>{
   if(e.target.closest('#room button,main button,#exit'))play('switch',.11,0,1.08)
 },true)
 function update(){
   if(cinematic)return
   if(!ctx||ctx.state!=='running'||muted)return
   const street=active&&innerWidth>innerHeight,home=!room.hidden&&!active&&!transit
   const next=street?'street':home?'home':'pause'
   if(scene!==next){scene=next;hornAt=ctx.currentTime+5+Math.random()*6}
   soundtrack(street?'undertow':home?'nightglass':null,street?.29:(activity?.pet ? .12 : .22))
   if(street)streetSounds()
   else if(!p||home||transit)previousCash=0
   bed('alley',street?.17:home?.026:0)
   bed('rain',street?.34:home?.038:0)
   bed('traffic',street?.22:home?.016:0)
   bed('pc',home?.045+.23/(1+dist(player,{x:1090,y:478})/120):0)
   bed('lamp',home?.023+.048/(1+dist(player,{x:560,y:460})/100):0)
   bed('purr',home&&menu.hidden&&activity?.pet&&!activity.waking&&activity.pose>850?.58:0)
   if(street&&ctx.currentTime>hornAt){
     play('horn',.17,Math.random()*1.5-.75,.94+Math.random()*.12)
     hornAt=ctx.currentTime+16+Math.random()*24
   }
 }
 function foot(actor,phase){
   const last=steps.get(actor)
   const beat=Math.floor(phase*2)
   if(last?.beat===beat)return
   const fast=actor.runBlend>.55
   const count=fast?3:4
   const index=last?1+(last.index+Math.floor(Math.random()*(count-1)))%count:1
   steps.set(actor,{beat,index})
   if(last&&beat>last.beat)play((fast?'run':'step')+index,fast?.25:.17,beat%2?.09:-.09,.94+Math.random()*.12)
 }
 function weapon(actor,reload=false){
   const enemy=actor!==p
   const w=arms[actor.gun]
   const name=reload?w.reloadSound:w.sound
   const level=(enemy?.68/(1+dist(actor,p)/100):1)*(reload?(name==='pump'?.26:.48):w.volume)
   const rate=reload&&name==='magazine'?1.728/w.load:.97+Math.random()*.06
   play(name,level,enemy?(actor.x-p.x)/150:0,rate)
 }
 let cinematic=true
 const cues=new Set()
 function intro(t,fall,titleTime=t){
   if(!ctx||muted||ctx.state!=='running')return false
   function cue(name,time,volume,key=name){
     if(time<-.09||cues.has(key)||!buffers.has(name))return
     cues.add(key)
     if(time<buffers.get(name).duration)play(name,volume,0,1,false,Math.max(0,time),Math.max(0,-time))
   }
   const stopped=fall>=2.45
   soundtrack('nightglass',stopped?.105:fall>=0?.07:.21)
   bed('alley',stopped?.21:t>8?.095:.03)
   bed('sky',stopped?.08:.29)
   bed('traffic',stopped?.045:t>9?.14:.02)
   bed('rain',stopped?.24:fall>=0?.12:.035)
   if(fall<0){
     cue('jet',t-4.55,.54)
     cue('glitch',titleTime-11.8,.35)
   }else{
     cue('glitch',fall,.32,'depart')
     cue('dive',fall,.72)
     cue('landing',fall-2.45,.7)
     cue('drag',fall-3.41,.84)
   }
   return true
 }
 function endIntro(){
   cinematic=false
   bed('sky',0)
   update()
 }
 function elevator(cue){
   const [file,level,rate]={
     call:['lift-call',.43,1],
     open:['lift-door',.79,1.05],
     close:['lift-door',.74,.91],
     ride:['lift-ride',.84,1],
     arrival:['lift-call',.38,.83]
   }[cue]
   play(file,level,0,rate)
 }
 return {update,foot,weapon,intro,endIntro,elevator}
})()
