const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const context = vm.createContext({
  $:()=>({}), data:{hero:0,rooms:[0,0,0]}, p:{x:0,y:0,a:0},
  foes:[{x:20,y:0,hp:60}], shots:[], blocked:x=>x>4 && x<8,
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
  clamp:(v,min,max)=>Math.max(min,Math.min(v,max))
})
vm.runInContext(fs.readFileSync('public/impact-animation.js','utf8'),context)
vm.runInContext(fs.readFileSync('public/ballistics.js','utf8'),context)
for(const file of ['weapons','characters','movement']){
 vm.runInContext(fs.readFileSync('public/config/'+file+'.js','utf8'),context)
}
vm.runInContext(fs.readFileSync('public/combat.js','utf8'),context)
const {armActor,weaponStep,reloadWeapon,advanceRound,p,shots,foes}=context
for(const [gun,capacity] of [[0,12],[1,5]]){
  armActor(p,gun)
  const frame=(trigger=false)=>weaponStep(p,1/60,true,trigger)
  frame(true)
  assert.equal(p.ammo,capacity)
  for(let i=0;i<15;i++)frame(true)
  assert.equal(p.ammo,capacity-1)
  assert.equal(shots.length,gun?3:1)
  assert.equal(advanceRound(shots[0],.03),false)
  assert.equal(foes[0].hp,60)
  shots.length=0
  reloadWeapon(p)
  for(let i=0;i<110;i++)frame()
  assert.equal(p.ammo,capacity)
  for(let i=0;i<600&&p.ammo>0;i++)frame(true)
  assert.equal(p.ammo,0)
  for(let i=0;i<180;i++)frame()
  assert.equal(p.ammo,capacity)
  assert.equal(p.reload,null)
  shots.length=0
}
console.log('Pistol and shotgun: raise, fire, collision, partial and empty reload passed.')

// Same distribution of trial shots for every build. Target radius is 8 world units.
function trial(distance,motion,optics=false,attachment=false){
  let seed=73,hits=0
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  context.data.mods=optics?[2]:[]
  context.data.attachments=[attachment,false]
  const actor={gun:0,moving:motion>0,sprinting:motion===2}
  for(let n=0;n<10000;n++){
    const angle=context.aimError(actor,distance,rng)
    if(Math.abs(Math.sin(angle)*distance)<8)hits++
  }
  return hits/100
}
for(const distance of [60,100,140]){
 const rates=[0,1,2].map(m=>trial(distance,m))
 console.log(distance,rates,trial(distance,1,true,true))
 assert.ok(rates[0]<100&&rates[0]>rates[1]&&rates[1]>rates[2])
 assert.ok(trial(distance,1,true)>rates[1])
 assert.ok(trial(distance,1,false,true)>rates[1])
 assert.ok(trial(distance,1,true,true)>trial(distance,1,false,true))
}
assert.ok(trial(60,0)>trial(100,0)&&trial(100,0)>trial(140,0))

const runner={}
context.blendSprint(runner,true,.12)
assert.equal(runner.runBlend,.5)
context.blendSprint(runner,false,.075)
assert.equal(runner.runBlend,.15625)
context.blendSprint(runner,true,.24)
assert.equal(runner.runBlend,1)
context.blendSprint(runner,false,.30)
assert.equal(runner.runBlend,0)

context.Image=class {}
context.zone=0
vm.runInContext(fs.readFileSync('public/squad.js','utf8'),context)
const roles=vm.runInContext('squad',context)
for(const [i,role] of roles.entries()){
 const enemy={x:100,y:100,a:0,role,left:role.burst,cd:0}
 armActor(enemy,role.gun)
 shots.length=0
 for(let frame=0;frame<60;frame++){
   enemy.cd-=1/60
   weaponStep(enemy,1/60,true,enemy.cd<=0)
 }
 assert.equal(shots.length,[3,1,2][i])
 assert.ok(shots.every(s=>s.bad&&s.damage>0))
}

// One ray can wound two enemies, never the first enemy twice or one behind a wall.
const state=expr=>vm.runInContext(expr,context)
const enemy=(x,i=0)=>({x,y:50,i,role:roles[i],hp:60})
const round=()=>({x:0,y:50,angle:0,damage:24,range:255,speed:710,gun:0,bad:false})
context.blocked=()=>false
context.move=(o,dx,dy)=>{if(!context.blocked(o.x+dx,o.y+dy)) {o.x+=dx;o.y+=dy}}
context.loot=[]
context.foes=[enemy(32),enemy(60,1),enemy(82)]
assert.equal(advanceRound(round(),.17),false)
assert.deepEqual(context.foes.map(o=>o.hp),[36,48,60])
context.foes=[enemy(32,2),enemy(55)]
assert.equal(advanceRound(round(),.17),false)
assert.deepEqual(context.foes.map(o=>o.hp),[36,48])
context.blocked=x=>x>=44
context.foes=[enemy(32),enemy(60)]
assert.equal(advanceRound(round(),.17),false)
assert.deepEqual(context.foes.map(o=>o.hp),[36,60])
context.foes[0].hp=12
advanceRound({...round(),gun:1},.1)
advanceRound({...round(),gun:1},.1)
assert.equal(context.loot.length,1)
assert.equal(state('fallen.length'),1)
state('combatTime+=100; updateBattlefield()')
assert.equal(state('fallen[0].death'),0)
assert.equal(state('fallen[0].x'),32)
assert.equal(state('spent.length+sparks.length'),0)
assert.ok(state('sprays.length')>0)
state('resetBattlefield()')
assert.equal(state('fallen.length+sprays.length'),0)
console.log('Pass-through, fixed positions, wall stops, loot, persistent bodies and reset passed.')

// The shot exits without changing the actor's position or facing, even in armour.
context.blocked=()=>false
for(let i=0;i<3;i++){
  const o={...enemy(32,i),a:Math.PI}
  context.foes=[o]
  const shot=round()
  assert.equal(advanceRound(shot,.076),true)
  assert.ok(shot.x>o.x+8)
  assert.deepEqual([o.x,o.y,o.a,o.hp],[32,50,Math.PI,36])
  assert.equal(state('fallen.length'),0)
  o.hp=1
  advanceRound(round(),.076)
  assert.equal(o.death,i)
  state('combatTime+=.8; updateBattlefield()')
  assert.deepEqual([o.x,o.y,o.a],[32,50,Math.PI])
  state('resetBattlefield()')
}
console.log('Fixed hit poses and stationary fall anchors passed for all three classes.')
