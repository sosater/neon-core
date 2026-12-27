const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const ctx=vm.createContext({})
const run=code=>vm.runInContext(code,ctx)
run(fs.readFileSync('public/config/weapons.js','utf8'))
const weapons=run('weaponCatalog')
const ids=new Set()
for(const w of weapons){
 assert(Number.isInteger(w.id)&&!ids.has(w.id),'Weapon IDs must be unique integers')
 ids.add(w.id)
 for(const key of ['capacity','cycle','load','speed','damage','range'])assert(w[key]>0,key)
 for(const file of [w.sound,w.reloadSound])assert(fs.existsSync('public/audio/'+file+'.mp3'),file)
 if(w.name){
  assert(w.reach>0&&w.barrel>0&&w.attachment?.price>0)
  assert(['pistol','shotgun','rifle','battle','smg'].includes(w.profile))
 }
}
// Existing saves use numeric IDs, including sparse attachment arrays.
assert.deepEqual(Array.from(run('loadout')).slice(0,5),[0,1,4,5,6])
assert.deepEqual([0,1,2,3,4,5,6].map(id=>run('arms['+id+'].sound')),
 ['pistol','shotgun','smg','rifle','vector','bastion','swarm'])
run(fs.readFileSync('public/config/characters.js','utf8'))
run(fs.readFileSync('public/config/movement.js','utf8'))
const classes=run('heroes')
assert.deepEqual(Array.from(classes,h=>h.atlas),['art1','hero0','hero1'])
for(const hero of classes){
 assert(fs.existsSync('public/'+hero.atlas+'.webp'))
 for(const key of ['hp','speed','stride','chipMultiplier','fireRate'])assert(hero[key]>0,key)
}
const m=run('movement')
assert(m.deadZone>=0&&m.deadZone<1)
assert(m.restartThreshold>0&&m.restartThreshold<=1)
for(const key of ['rampUp','rampDown','staminaSeconds','recoverySeconds'])assert(m[key]>0,key)
