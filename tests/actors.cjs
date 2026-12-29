const fs=require('node:fs')
const assert=require('node:assert/strict')
const art=require('../public/actors/ink.js')
const source=['config/characters','config/visuals','config/weapons','actors/frames','actors/player']
 .map(p=>fs.readFileSync('public/'+p+'.js','utf8')).join('\n')
const {select,frames}=Function('actorArt','Image',source+`
 const combatTime=2
 return {select:actorSprites.select,frames:actorFrames}
`)(art,class {})
assert.deepEqual(art.roster.filter(m=>m.girl).map(m=>m.id),[0,2,6,8])
assert.equal(art.roster.length,12)
let count=0
for(const m of art.roster){
 const png=fs.readFileSync('public/actors/'+m.id+'.png')
 const width=png.readUInt32BE(16),height=png.readUInt32BE(20)
 for(const [clip,,length] of art.actions){
  const row=frames[m.id][clip]
  assert.equal(row.length,length)
  for(const [x,y,w,h,dx,dy] of row){
   assert(x>=0&&y>=0&&x+w<=width&&y+h<=height)
   assert(dx+art.X>=0&&dy+art.Y>=0&&dx+art.X+w<=art.W&&dy+art.Y+h<=art.H)
   count++
  }
 }
 const o={age:1,raise:0,runBlend:0,reload:null,a:0,heading:0,hitTime:-1}
 const clip=(moving=false)=>select(m.id,2,0,44,moving,500,true,o)
 assert.equal(clip().key,'idle')
 assert.equal(clip(true).key,'walk')
 o.runBlend=.5;o.sprinting=true
 assert.equal(clip(true).key,'start')
 o.sprinting=false
 assert.equal(clip(true).key,'brake')
 o.runBlend=1
 assert.equal(clip(true).key,'run')
 o.raise=.58
 assert.equal(clip().key,'draw')
 o.raise=1
 assert.equal(clip(true).key,'aim')
 o.age=0
 assert.equal(clip(true).key,'fire')
 assert.equal(clip(true).opt.locomotion,'run')
 o.age=1;o.reload=.5
 assert.equal(clip().key,'reload')
 o.reload=null;o.hitTime=1.99
 assert.equal(clip().key,'hit')
 o.a=Math.PI
 assert(clip().mirror)
 o.a=-Math.PI/2
 assert.equal(clip().opt.view,2)
 o.a=Math.PI/2
 assert.equal(clip().opt.view,1)
}
assert.equal(count,1236)
// Head pixels do not affect the grip. Exercise the longest barrel at maximum elevation.
for(const id of [1,9])for(let i=0;i<8;i++){
 const pose=art.pose({...art.roster[id],gun:2,gear:'muzzle'},'fire',i,
  {yaw:-48,rise:1,step:i,locomotion:'run'})
 assert(pose.muzzle[1]+art.Y>3)
}
console.log('Pose selection, equipped muzzle and '+count+' packed profile cels passed.')
