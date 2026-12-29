const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const ctx=vm.createContext({
 Image:class {},$:()=>({}),data:{hero:0,rooms:[0],gun:0},p:{},zone:0,foes:[],shots:[],loot:[],
 clamp:(n,a,b)=>Math.max(a,Math.min(n,b))
})
for(const name of ['config/characters','config/weapons','config/enemies','squad',
 'impact-animation','ballistics','combat']){
 vm.runInContext(fs.readFileSync('public/'+name+'.js','utf8'),ctx)
}
const get=source=>vm.runInContext(source,ctx)
const {arms,loadout}=get('({arms,loadout})')
const first=[]
for(const zone of [0,1]){
 ctx.zone=zone
 const variants=new Set()
 for(let visit=0;visit<3;visit++){
  ctx.foes=Array.from({length:6},(_,i)=>({i,x:10,y:15,a:0,cd:0}))
  ctx.data.hero=visit
  ctx.initFight()
  assert.equal(ctx.p.modelId,visit)
  for(const enemy of ctx.foes){
   assert.equal(enemy.modelId,enemy.role.variant?5+enemy.role.variant:enemy.role.skin)
   assert(enemy.modelId>=3&&enemy.modelId<12)
  }
  assert.equal(new Set(ctx.foes.map(o=>o.modelId)).size,6)
  const roster=ctx.foes.map(o=>o.role.variant||0)
  if(!visit){
   assert.deepEqual([...roster].sort(),[1,2,3,4,5,6])
   first.push(roster)
  }
  assert.deepEqual(ctx.foes.map(o=>o.role.skin),[3,4,3,5,4,5])
  for(const o of ctx.foes){
   const {role,gun}=o
   variants.add(role.skin+':'+(role.variant||0))
   assert.equal(o.hp,role.hp+30*zone)
   const w=arms[gun]
   assert.equal(o.ammo,w.capacity)
   if(gun===7||gun===8)assert(!loadout.includes(gun))
   ctx.shots.length=0
   for(let i=0;i<60;i++){
    o.cd-=1/60
    ctx.weaponStep(o,1/60,true,o.cd<=0)
   }
   assert.equal(ctx.shots.length,role.burst*w.spread.length)
   const damage=({0:14,2:6,3:10,7:6,8:5})[gun]+zone*(gun===7||gun===8?2:5)
   assert(ctx.shots.every(s=>s.bad&&s.gun===gun&&s.damage===damage))
   o.ammo=0
   for(let i=0;i<210;i++)ctx.weaponStep(o,1/60,false,false)
   assert.equal(o.ammo,w.capacity)
   assert.equal(o.reload,null)
   o.hitTime=get('combatTime')
   ctx.fallEnemy(o)
   assert.equal(o.death,role.skin-3)
   assert(Number.isFinite(ctx.loot.at(-1).showAt))
  }
 }
 assert.equal(variants.size,9)
}
assert.notDeepEqual(first[0],first[1])
console.log('Both districts: six recruits, three veterans, bursts, reloads and death strips passed.')
