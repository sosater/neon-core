const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const context = vm.createContext({
  $:()=>({}), data:{hero:0,rooms:[0,0,0]}, p:{x:0,y:0,a:0},
  foes:[{x:20,y:0,hp:60}], shots:[], blocked:x=>x>4 && x<8,
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
  clamp:(v,min,max)=>Math.max(min,Math.min(v,max))
})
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
