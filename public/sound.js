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
 const names='pc lamp purr step1 step2 step3 step4 run1 run2 run3 pistol shotgun smg rifle reload pump rain traffic horn'.split(' ')
 const files=names.map(n=>fetch('audio/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null))
 function label(){
   btn.textContent=muted?'× ♪':'♪'
   btn.setAttribute('aria-label',muted?'Включить звук':'Выключить звук')
   btn.setAttribute('aria-pressed',String(!muted))
 }
 function unlock(){
   if(muted||document.hidden)return
   if(!ctx){
     ctx=new Context()
     bus=ctx.createGain();bus.gain.value=.78
     const limiter=ctx.createDynamicsCompressor()
     limiter.threshold.value=-9;limiter.ratio.value=5
     bus.connect(limiter);limiter.connect(ctx.destination)
     files.forEach(async(file,i)=>{
       const bytes=await file
       if(bytes)try{buffers.set(names[i],await ctx.decodeAudioData(bytes))}catch(e){console.warn(names[i],e)}
     })
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 label()
 btn.onclick=()=>{
   muted=!muted;label()
   try{localStorage.neonMuted=muted?'1':'0'}catch{}
   if(ctx)bus.gain.setTargetAtTime(muted?0:.78,ctx.currentTime,.01)
   if(muted)ctx?.suspend()
   else unlock()
 }
 for(const event of ['pointerdown','touchend','keydown','click'])addEventListener(event,unlock,true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx?.suspend();else if(ctx)unlock()})
 function play(name,level,pan=0,rate=1,loop=false){
   if(muted||!buffers.has(name)||ctx.state!=='running')return
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   src.buffer=buffers.get(name);src.loop=loop;src.playbackRate.value=rate
   gain.gain.value=level;src.connect(gain)
   if(pan&&ctx.createStereoPanner){
     const stereo=ctx.createStereoPanner();stereo.pan.value=clamp(pan,-1,1)
     gain.connect(stereo);stereo.connect(bus)
   }else gain.connect(bus)
   src.start()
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
   if(Math.abs(volume-node.level)<.002)return
   gain.setTargetAtTime(volume,ctx.currentTime,name==='purr'?.06:.16)
   node.level=volume
   if(!volume){node.src.stop(ctx.currentTime+.65);loops.delete(name)}
 }
 function update(){
   if(!ctx||ctx.state!=='running'||muted)return
   const street=active&&innerWidth>innerHeight,home=!room.hidden&&!active
   const next=street?'street':home?'home':'pause'
   if(scene!==next){scene=next;hornAt=ctx.currentTime+5+Math.random()*6}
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
   const name=reload?(actor.gun===1?'pump':'reload'):['pistol','shotgun','smg','rifle'][actor.gun]
   const level=(enemy?.68/(1+dist(actor,p)/100):1)*(reload?(actor.gun===1?.26:.48):[.97,.81,.56,.82][actor.gun])
   play(name,level,enemy?(actor.x-p.x)/150:0,.97+Math.random()*.06)
 }
 // Filtered noise for the non-musical signal glitch and wind during the descent.
 function intro(){
   if(muted||!ctx)return
   const start=ctx.currentTime
   const duration=2.7
   const buffer=ctx.createBuffer(1,Math.ceil(duration*ctx.sampleRate),ctx.sampleRate)
   const samples=buffer.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), level=ctx.createGain()
   source.buffer=buffer
   filter.type='lowpass'
   filter.frequency.setValueAtTime(1900,start)
   filter.frequency.exponentialRampToValueAtTime(240,start+.23)
   filter.frequency.exponentialRampToValueAtTime(1040,start+2.40)
   level.gain.setValueAtTime(.016,start)
   level.gain.linearRampToValueAtTime(.065,start+.055)
   level.gain.linearRampToValueAtTime(.018,start+.18)
   level.gain.exponentialRampToValueAtTime(.20,start+2.43)
   level.gain.exponentialRampToValueAtTime(.001,start+2.66)
   source.connect(filter);filter.connect(level);level.connect(bus)
   source.start(start)
 }
 return {update,foot,weapon,intro}
})()
