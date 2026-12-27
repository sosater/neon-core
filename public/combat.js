// Combat uses seconds of unpaused simulation time. World coordinates are at the body.
const arms=[
 {capacity:12,reach:145,cycle:.29,load:1.4,spread:[0],speed:710},
 {capacity:5,reach:95,cycle:.77,load:2.4,spread:[-.104,0,.104],speed:570},
 {capacity:18,cycle:.12,load:1.55,spread:[0],damage:6,speed:370},
 {capacity:20,cycle:.21,load:2,spread:[0],damage:10,speed:475},
 // Player automatics. Bloom accumulates under sustained fire and falls off in short pauses.
 {capacity:30,reach:174,cycle:.145,load:1.9,spread:[0],damage:14,speed:845,cone:.76,bloom:.28},
 {capacity:20,reach:196,cycle:.205,load:2.26,spread:[0],damage:22,speed:910,cone:.66,bloom:.44},
 {capacity:32,reach:114,cycle:.09,load:1.48,spread:[0],damage:9,speed:655,cone:1.12,bloom:.18}
]
const reloadBtn=$('#reload')
let queuedFire=false,combatTime=0
function armActor(o,index){
 Object.assign(o,{gun:index,ammo:arms[index].capacity,reload:null,reloadRequested:false,raise:0,bloom:0,
   age:Infinity,runPhase:0,runBlend:0,walked:0,moving:false,vx:0,vy:0,hitTime:-1})
}
function initFight(){
 combatTime=0;resetBattlefield();queuedFire=false
 armActor(p,data.gun)
 for(const o of foes){
   o.role=squad[[0,1,0,2,1,2][o.i]]
   o.hp=o.maxHp=o.role.hp+30*zone
   armActor(o,o.role.gun)
   o.left=o.role.burst
 }
}
// Shared by the room and street. Reverse mid-transition without resetting the stride.
function blendSprint(actor,enabled,dt){
 const u=clamp((actor.runPhase||0)+dt*(enabled?1/.24:-1/.30),0,1)
 actor.runPhase=u
 actor.runBlend=u*u*(3-2*u)
}
function stepActor(o,x,y){
 const before={x:o.x,y:o.y}
 move(o,x,y)
 const length=dist(o,before)
 o.moving=length>.001
 o.walked+=length/(1+.49*o.runBlend)
 if(o.moving)o.heading=Math.atan2(o.y-before.y,o.x-before.x)
}
function walkPlayer(dt){
 const x=dx+(keys.KeyD||0)-(keys.KeyA||0)
 const y=dy+(keys.KeyS||0)-(keys.KeyW||0)
 const length=Math.hypot(x,y)
 p.sprinting=running()&&length>.09
 blendSprint(p,p.sprinting,dt)
 const speed=(1+.72*p.runBlend)*[46,35,48][data.hero]*(data.mods.includes(1)?1.25:1)
 const drive=length<.09?0:speed/Math.max(1,length)
 const response=1-Math.exp(-dt*(drive?12:19))
 p.vx+=(x*drive-p.vx)*response;p.vy+=(y*drive-p.vy)*response
 if(!drive&&Math.hypot(p.vx,p.vy)<1)p.vx=p.vy=0
 stepActor(p,p.vx*dt,p.vy*dt)
 if(p.moving)globalThis.sfx?.foot(p,p.walked/(34*actorScale*walkRig[data.hero].stride))
 updateStamina(dt,p.sprinting&&p.moving)
 if(p.moving&&p.raise<.1)p.a=p.heading
}
function reloadWeapon(o){
 if(o.reload!==null||o.ammo===arms[o.gun].capacity)return
 if(o.age<(o.gun===1?.34:.15)){o.reloadRequested=true;return}
 o.reloadRequested=false
 o.reload=0
 if(o.gun!==1)globalThis.sfx?.weapon(o,true)
}
reloadBtn.onclick=()=>{if(active)reloadWeapon(p)}
// Angular error is shared by the pellets. A shot can miss even at rest.
// Projected deviation grows with distance, and a moving shooter is less steady.
function accuracyFactor(gun){
 return (data.mods?.includes(2) ? .82 : 1)*(data.attachments?.[gun] ? .8 : 1)
}
function aimError(o,distance,random=Math.random){
 const motion=!o.moving?1:o.sprinting?2.45:1.55
 const cone=(arms[o.gun].cone??1)*(1+(o.bloom||0))
 const sigma=(.046+.000145*distance)*motion*accuracyFactor(o.gun)*cone
 // Box-Muller sample, bounded to keep the cone facing forward at close range.
 const noise=Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random())
 return clamp(noise*sigma,-.58,.58)
}
function weaponStep(o,dt,aiming,trigger,distance=100){
 const config=arms[o.gun]
 o.age+=dt
 if(o.bloom)o.bloom=Math.max(0,o.bloom-dt*(o.age>config.cycle+.035?4:1.3))
 if(!o.ammo||o.reloadRequested)reloadWeapon(o)
 if(o.reload!==null){
   const previousReload=o.reload
   o.reload+=dt/(config.load-(o.gun===1?.32*o.ammo:0))
   if(o.gun===1&&previousReload<.81&&o.reload>=.81)globalThis.sfx?.weapon(o,true)
   if(o.reload<1)return
   o.ammo=config.capacity;o.reload=null;o.raise=.5
 }
 o.raise=clamp(o.raise+dt*(aiming||trigger||o.age<.62?5.4:-3.8),0,1)
 if(o.reloadRequested||!trigger||o.raise<1||o.age<config.cycle/(o===p&&data.hero===2?1.35:1))return
 o.age=0;o.ammo--
 globalThis.sfx?.weapon(o)
 const damage=o===p?(config.damage??24)*(1+.1*data.rooms[0]):(config.damage??14)+zone*5
 const aim=o.a+(o===p?aimError(o,distance):0)
 if(config.bloom)o.bloom=Math.min(.92,o.bloom+config.bloom)
 for(const offset of config.spread){
   const angle=aim+offset*(o===p?accuracyFactor(o.gun):1)
   shots.push({x:o.x,y:o.y,fromX:o.x,fromY:o.y,owner:o,fired:combatTime,gun:o.gun,angle,damage,bad:o!==p,
     speed:o===p||o.gun>=2?config.speed:345,range:o.gun===1?155:255})
 }
 if(o===p)queuedFire=false
 else if(--o.left<=0){o.cd=o.role.delay;o.left=o.role.burst}
 else o.cd=config.cycle
}
function fight(dt,t){
 combatTime+=dt
 walkPlayer(dt)
 const reach=arms[p.gun].reach+40*data.mods.includes(2)
 const target=foes.filter(o=>dist(o,p)<reach&&visible(o)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(target&&p.age>Math.min(.095,arms[p.gun].cycle*.44))p.a=Math.atan2(target.y-p.y,target.x-p.x)
 else if(p.moving&&p.age>.18)p.a=p.heading
 weaponStep(p,dt,!!target,queuedFire||firing||keys.Space,target?dist(p,target):reach)
 for(const o of foes){
   const role=o.role
   const alert=dist(p,o)<128&&visible(o)
   if(alert){
     o.cd-=dt
     o.a=Math.atan2(p.y-o.y,p.x-o.x)
     const close=dist(p,o)>role.stop
     blendSprint(o,close,dt)
     const stride=close?dt*role.pace:0
     stepActor(o,stride*Math.cos(o.a),stride*Math.sin(o.a))
   }else{
     blendSprint(o,false,dt)
     o.left=role.burst
     const patrol=Math.sin(combatTime*.85+o.i)
     const dy=Math.abs(patrol)>.82?0:clamp((o.base+22*patrol-o.y)*2,-14,14)
     stepActor(o,0,dy*dt)
     if(o.moving)o.a=o.heading
     o.cd=Math.max(o.cd,.6)
   }
   weaponStep(o,dt,alert&&o.cd<.38,alert&&o.cd<=0)
 }
 updateBattlefield()
 shots=shots.filter(s=>advanceRound(s,dt))
 const capacity=arms[p.gun].capacity
 reloadBtn.textContent=p.reload===null?'↻ '+p.ammo+' / '+capacity:'↻ '+Math.floor(100*p.reload)+'%'
 reloadBtn.style.setProperty('--progress',100*(p.reload??(p.ammo/capacity))+'%')
 return target?.hp>0?target:null
}
// Small substeps prevent fast rounds crossing walls or actors between frames.
function advanceRound(s,dt){
 let travel=Math.min(s.speed*dt,s.range)
 while(travel>0){
   const d=Math.min(2,travel)
   s.x+=Math.cos(s.angle)*d;s.y+=Math.sin(s.angle)*d
   travel-=d;s.range-=d
   const wall=blocked(s.x,s.y)
   const hit=!wall&&s.damage>0&&(s.bad?[p]:foes).find(o=>o!==s.through&&o.hp>0&&dist(s,o)<8)
   if(hit){
     hit.hp-=s.damage;hit.hitTime=combatTime
     if(!s.bad){
       strike(hit,s)
       // Exit on the same ray. A second hit spends the remaining damage.
       s.damage=s.through?0:Math.round(s.damage*.5)
       s.through=hit
       s.range=Math.min(s.range,s.damage?65:26)
       travel=Math.min(travel,s.range)
       continue
     }
   }
   if(wall){
     sparks.push({x:s.x,y:s.y-13,when:combatTime,angle:s.angle})
   }
   if(hit||wall){s.range=0;break}
 }
 if(s.range>0)return true
 s.stopped=combatTime
 spent.push(s)
 return false
}
function drawCombat(t,target,trip){
 for(const o of [...foes,p].sort((a,b)=>a.y-b.y)){
   if(trip&&o===p)continue
   const hero=o===p
   const angle=o.moving?o.heading:o.a
   const face=Math.abs(Math.sin(angle))>.8?(Math.sin(angle)>0?1:0):(Math.cos(angle)<0?3:2)
   const size=hero?34:o.role.size
   const x=o.x,y=o.y+10
   let effects
   drawLit(g,x,y,size*actorScale,'street',brush=>{
     brush.save()
     brush.translate(x,y)
     brush.scale(actorScale,actorScale)
     brush.translate(-x,-y)
     if(hero){
       const hip=drawWalker(brush,data.hero,x,y,size,face,o.walked/actorScale,o.moving,t,true,o)
       if(hip)effects=drawGun(brush,o,combatTime*1000,hip,actorScale)
     }else drawSquad(o,brush)
     brush.restore()
   })
   effects?.(g)
   // The effects renderer and collisions use world coordinates.
   if(o.age===0&&o.muzzle?.when===combatTime){
     o.muzzle.x=x+(o.muzzle.x-x)*actorScale
     o.muzzle.y=y+(o.muzzle.y-y)*actorScale
   }
   const bar=y-size*actorScale-4
   if(!hero){
     rect(x-9,bar,18,2,ink)
     rect(x-9,bar,18*o.hp/o.maxHp,1.5,pink)
   }else{
     g.fillStyle=cyan;g.font='bold 9px sans-serif';g.fillText('⌄',x-3,bar+3)
   }
 }
 drawBallistics()
 if(target){
   g.save();g.translate(target.x,target.y-12)
   g.strokeStyle='#ff3039';g.shadowColor='#210000';g.shadowBlur=3;g.lineWidth=1.25
   const r=combatTime-target.hitTime<.09?6:8
   for(let n=0;n<4;n++){
     g.beginPath();g.arc(0,0,r,.26,1.31);g.moveTo(r-2,0);g.lineTo(r+2,0);g.stroke();g.rotate(Math.PI/2)
   }
   rect(-1,-1,2,2,'#ff3039');g.restore()
 }
}
