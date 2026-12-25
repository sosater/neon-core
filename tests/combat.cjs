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
