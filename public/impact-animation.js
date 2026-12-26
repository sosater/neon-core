// Fixed 48x40 cels, anchored to the floor at (24,35). Each entry is one
// complete drawing. No tweening, squash, recoil or displacement on impact.
// Head, jacket, quarter-turn, pelvis, knees and boots, elbow and glove.
const fallCels={
 stand:[[0,-29],[0,-19],0,[0,-14],[-2,-7],[-3,-1],[2,-7],[3,-1],[0,-16],[5,-16]],
 dip:[[2,-27],[1,-17],0,[0,-12],[0,-6],[-4,-1],[4,-6],[3,-1],[0,-13],[4,-11]],
 bend:[[5,-24],[2,-15],0,[0,-10],[2,-5],[-4,-1],[5,-6],[3,-1],[1,-11],[5,-8]],
 knee:[[5,-21],[2,-12],0,[0,-7],[0,-2],[-6,-1],[6,-7],[6,-1],[2,-8],[6,-5]],
 crouch:[[7,-18],[3,-10],0,[0,-5],[1,-1],[-6,-1],[6,-5],[8,-1],[3,-6],[8,-2]],
 tip:[[10,-13],[4,-8],1,[0,-5],[-2,-1],[-8,-1],[5,-4],[2,-1],[5,-4],[10,-1]],
 side:[[13,-7],[5,-5],1,[0,-4],[-5,-2],[-11,-2],[-4,-6],[-9,-5],[6,-2],[11,-1]],
 prone:[[14,-5],[5,-4],1,[0,-4],[-6,-5],[-12,-5],[-6,-2],[-12,-1],[5,-1],[10,0]],
 sit:[[-3,-24],[-2,-15],0,[0,-10],[3,-6],[2,-1],[5,-6],[7,-1],[-5,-9],[-3,-5]],
 low:[[-6,-19],[-3,-10],0,[0,-5],[4,-6],[7,-1],[6,-8],[10,-2],[-7,-6],[-8,-1]],
 back:[[-11,-12],[-5,-7],-1,[0,-4],[5,-5],[10,-1],[5,-8],[11,-3],[-7,-3],[-4,-1]],
 supine:[[-14,-5],[-5,-4],-1,[0,-4],[6,-4],[12,-2],[6,-6],[12,-6],[-4,-1],[1,0]],
 curled:[[12,-5],[4,-4],1,[0,-4],[-6,-6],[-11,-4],[1,-2],[-6,0],[4,-1],[8,0]]
}
const fallStrips=[
 ['stand','dip','bend','tip','side','prone'],
 ['stand','dip','sit','low','back','supine'],
 ['stand','dip','bend','knee','crouch','tip','side','curled']
]
const fallInterval=[.07,.08,.09]
const landAt=fallStrips.map((strip,i)=>(strip.length-1)*fallInterval[i])
const fallTiles=new Map()
function paintFall(id,name){
 const [head,chest,turn,hip,k1,b1,k2,b2,elbow,hand]=fallCels[name]
 const tile=document.createElement('canvas')
 tile.width=48;tile.height=40
 const c=tile.getContext('2d')
 c.translate(24,35)
 pixels.leg(c,id,hip,k1,b1,true)
 pixels.leg(c,id,hip,k2,b2)
 pixels.body(c,id,...chest,2,turn*Math.PI/2)
 pixels.head(c,id,...head,2,turn*Math.PI/2)
 const shoulder=turn?[chest[0]+turn*2,chest[1]]:[chest[0]-3,chest[1]-2]
 pixels.arm(c,id,shoulder,elbow,hand)
 return tile
}
function drawFallenSquad(o){
 const strip=fallStrips[o.death]
 const index=Math.min(strip.length-1,Math.floor((combatTime-o.hitTime)/fallInterval[o.death]))
 const key=o.role.skin+':'+strip[index]
 if(!fallTiles.has(key))fallTiles.set(key,paintFall(o.role.skin,strip[index]))
 g.save()
 g.translate(o.x,o.y+10)
 if(Math.cos(o.a)<0)g.scale(-1,1)
 g.imageSmoothingEnabled=false
 g.fillStyle='#07031780'
 g.fillRect(-9,-1,18,3)
 g.drawImage(fallTiles.get(key),-24,-35)
 g.restore()
}
