const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
const ctx=vm.createContext({$:()=>({}),data:{hero:0,rooms:[0],mods:[],attachments:[]},p:{x:1,y:2,a:0},foes:[],shots:[],zone:0,clamp:(n,a,b)=>Math.max(a,Math.min(n,b))})
for(const file of ['weapons','characters','movement']){
 vm.runInContext(fs.readFileSync('public/config/'+file+'.js','utf8'),ctx)
}
vm.runInContext(fs.readFileSync('public/combat.js','utf8'),ctx)
const {p,armActor,weaponStep,reloadWeapon,shots}=ctx
for (const hero of [0,1,2])for(const [gun,capacity,dmg] of [[4,30,14],[5,20,22],[6,32,9]]){
 ctx.data.hero=hero
 armActor(p,gun)
 shots.length=0
 const tick=(fire=true)=>weaponStep(p,1/60,true,fire)
 const rng=()=>.4
 const inaccuracy=()=>ctx.aimError(p,90,rng)
 const baseline=Math.abs(inaccuracy())
 while(p.ammo>capacity-5)tick()
 assert.equal(shots.length,5)
 assert(shots.every(s=>s.gun===gun&&s.damage===dmg&&!s.bad))
 assert(Math.abs(inaccuracy())>baseline)
 // An immediate reload request during a burst must halt fire even for the fastest SMG.
 reloadWeapon(p)
 for(let n=0;n<22;n++)tick()
 assert.equal(shots.length,5)
 assert(p.reload!==null)
 for(let n=0;n<200;n++)tick(false)
 assert.equal(p.ammo,capacity);assert.equal(p.bloom,0)
 ctx.data.attachments[gun]=true
 assert(Math.abs(inaccuracy())<baseline)
 ctx.data.attachments[gun]=false
 shots.length=0
 for(let n=0;n<600&&p.ammo;n++)tick()
 assert.equal(p.ammo,0)
 for(let n=0;n<200;n++)tick(false)
 assert.equal(shots.length,capacity)
 assert.equal(p.ammo,capacity)
}
console.log('Nine automatic weapon + class combinations passed: damage, accuracy, bloom, attachments, partial/empty reload and trigger lock.')
