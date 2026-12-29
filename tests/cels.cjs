const fs=require('node:fs')
const assert=require('node:assert/strict')
const files=['config/visuals','config/characters','config/weapons','cels','motion','cel-guns','cel-actions','impact-animation']
const source=files.map(name=>fs.readFileSync('public/'+name+'.js','utf8')).join('\n;\n')
const api=Function(source+`
 const data={attachments:Array(9).fill(true)},combatTime=2
 const smoothStep=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
 return {actorPose,aimCel,inkPose,fallPose,fallCels,restPose,cast,spriteInk}
`)()
function inspect(p,gun){
 api.inkPose(p,gun)
 const cells=api.spriteInk.bytes
 let count=0
 for(let k=3;k<cells.length;k+=4){
   if(!cells[k])continue
   const x=(k>>2)%api.spriteInk.width,y=Math.floor((k>>2)/api.spriteInk.width)
   assert.equal(cells[k],255)
   assert(x>0&&x<api.spriteInk.width-1&&y>0&&y<api.spriteInk.height-1,'cel clipped')
   count++
 }
 assert(count>1500,'missing body')
}
assert.equal(api.cast.length,12)
const silhouettes=new Set()
for(let id=0;id<12;id++){
 const pose=api.actorPose(id,2,0,false,0,0,false,{})
 inspect(pose)
 silhouettes.add(api.spriteInk.bytes.join(','))
 for(let i=0;i<12;i++){
   for(const run of [0,1]){
     const a=[0,Math.PI/2,Math.PI,-Math.PI/2][i%4]
     const o={gun:(i+id)%9,a,raise:1,heading:a,age:i%3===0?0:1,reload:i%3===1?.49:null,moving:true}
     const p=api.actorPose(id,2,i*.124,true,i*80,run,true,o)
     const gun=api.aimCel(p,o,100,100,44)
     inspect(p,gun.draw)
     if(!o.age)assert(Number.isFinite(o.muzzle.x+o.muzzle.y))
   }
 }
 if(id>=3)for(const cel of Object.values(api.fallCels))inspect(api.fallPose(id,cel))
 else for(const pet of [true,false])for(const t of [0,650,1150,1330,1800,2750])inspect(api.restPose(id,pet,t,t))
}
assert.equal(silhouettes.size,12)
console.log('All 12 models, gait, weapons, falls and home cels passed.')
