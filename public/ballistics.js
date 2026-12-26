// Floor marks and bodies belong to this district visit, even after the loot is taken.
let fallen=[],sprays=[],sparks=[],spent=[]
const landAt=[.53,.58,1.34]
function resetBattlefield(){
 fallen=[];sprays=[];sparks=[];spent=[]
}
function fallEnemy(o,s){
 const dx=Math.cos(s.angle),dy=Math.sin(s.angle)
 // A close blast has more impulse. Vary other finishes by spawn and district.
 o.death=s.gun===1?1:(o.i+zone)%3
 const distance=[3,21,1][o.death]
 const end={x:o.x,y:o.y}
 for(let i=0;i<distance;i++)move(end,dx,dy)
 o.origin={x:o.x,y:o.y}
 o.end=end
 fallen.push(o)
 loot.push({...end,showAt:combatTime+landAt[o.death]})
}
function updateBattlefield(){
 sparks=sparks.filter(f=>combatTime-f.when<.16)
 spent=spent.filter(s=>combatTime-s.stopped<.038)
 for(const o of fallen){
   const u=clamp((combatTime-o.hitTime)/landAt[o.death],0,1)
   const k=1-(1-u)**2
   o.x=o.origin.x+(o.end.x-o.origin.x)*k
   o.y=o.origin.y+(o.end.y-o.origin.y)*k
 }
}
function strike(o,s){
 o.hitAngle=s.angle
 const dx=Math.cos(s.angle),dy=Math.sin(s.angle)
 const offset=clamp((s.y-o.y)*dx-(s.x-o.x)*dy,-4,4)
 const x=o.x-dy*offset,y=o.y+dx*offset
 const lethal=o.hp<=0
 const drops=[]
 // Store floor destinations once. Z falls under gravity independently of screen Y.
 for(let i=0;i<(lethal?26:16);i++){
   const back=i%6===0
   const angle=s.angle+(Math.random()-.5)*(i%3?.64:1.55)+(back?Math.PI:0)
   const reach=(back?10:lethal?40:32)*(.25+.75*Math.random())
   const vx=Math.cos(angle),vy=Math.sin(angle)
   let r=0
   while(r<reach&&!blocked(x+(r+1)*vx,y+(r+1)*vy))r++
   drops.push({dx:r*vx,dy:r*vy,life:.16+Math.random()*.24,height:1+Math.random()*7,
     size:i%6===1?1.75:.45+Math.random()*.62})
 }
 sprays.push({x,y,when:combatTime,drops})
 if(lethal)fallEnemy(o,s)
}
function fleck(x,y,w,h,color){
 g.fillStyle=color
 g.fillRect(Math.round(x*3)/3,Math.round(y*3)/3,w,h)
}
// Bake a broken, wet edge on a small pixel grid once per body.
function makePool(seed){
 const pool=document.createElement('canvas')
 pool.width=80;pool.height=46
 const ctx=pool.getContext('2d')
 for(let j=0;j<46;j++){
   for(let i=0;i<80;i++){
     const x=(i-40)/30,y=(j-23)/16
     const angle=Math.atan2(y,x)+seed
     const edge=.9+.1*Math.cos(3*angle)+.07*Math.sin(7*angle)+.046*Math.sin(13*angle)+.04*Math.sin(i*37+j*83)
     const depth=edge-Math.hypot(x,y)
     if(depth<0)continue
     const sheen=Math.sin(i*.32+j*43.3)
     ctx.fillStyle=depth<.045?'#40021ad8':
       depth<.095&&sheen>.45?'#d12742cc':
       sheen>.91&&depth<.46?'#a50b2bbd':
       depth<.31?'#70031cd9':'#490316ed'
     ctx.fillRect(i,j,1,1)
   }
 }
 return pool
}
function drawFloor(){
 for(const f of sprays){
   const age=combatTime-f.when
   for(const d of f.drops){
     if(age<d.life)continue
     const x=f.x+d.dx,y=f.y+10+d.dy
     const w=d.size
     fleck(x-w,y,w*1.8,w,'#47021ce6')
     fleck(x-w*.5,y-w*.28,w*1.1,w*1.22,'#990525ef')
     fleck(x-w*.72,y,w*.61,.39,'#e92036cc')
   }
 }
 for(const o of fallen){
   const k=Math.sqrt(clamp((combatTime-o.hitTime-landAt[o.death])/1.26,0,1))
   if(!k)continue
   o.pool??=makePool(o.i+o.hitAngle)
   g.save()
   g.imageSmoothingEnabled=false
   g.drawImage(o.pool,o.x-23*k,o.y+9-13*k,46*k,26*k)
   g.restore()
 }
 for(const o of fallen)drawFallenSquad(o)
}
function drawSpray(f){
 const age=combatTime-f.when
 if(age>.41)return
 for(const d of f.drops){
   const t=age/d.life
   if(t>=1)continue
   const u=1-(1-t)**2
   const x=f.x+d.dx*u,y=f.y-8+d.dy*u+18*t*t-4*d.height*t*(1-t)
   // Stretch the droplet along its instantaneous velocity on the first frames.
   const vx=d.dx*(2-2*t),vy=d.dy*(2-2*t)+36*t-4*d.height*(1-2*t)
   const len=Math.max(d.size,Math.hypot(vx,vy)*.081*(1-t))
   g.save();g.translate(x,y);g.rotate(Math.atan2(vy,vx))
   fleck(-len,-d.size*.29,len,d.size*.6,'#b4052b')
   fleck(-len*.48,-d.size*.54,len*.48+d.size*.3,d.size,'#96001f')
   fleck(-d.size*.62,-d.size*.65,d.size*.76,d.size*.65,t<.4?'#ff4350':'#d51032')
   if(len>2)fleck(-len-1,-.28,.6,.54,'#cd0536')
   g.restore()
 }
}
function drawRound(s){
 const fade=s.stopped===undefined?1:1-(combatTime-s.stopped)/.038
 const trail=s.gun===1?14:s.bad?17:24
 const dx=Math.cos(s.angle),dy=Math.sin(s.angle)
 // The collision ray starts at the body so it cannot jump nearby walls.
 // Only the visible streak starts at the barrel.
 const muzzle=s.owner.muzzle
 const start=muzzle?.when===s.fired?muzzle:null
 const mx=start?.x??s.fromX+dx*14,my=start?.y??s.fromY-8+dy*14
 const x=s.x,y=s.y-8
 const length=Math.min(trail,(x-mx)*dx+(y-my)*dy)
 if(length<=0)return
 g.save()
 g.translate(x,y)
 g.rotate(Math.atan2(y-my,x-mx))
 g.globalAlpha=fade*(s.through?.65:1)
 g.globalCompositeOperation='lighter'
 const light=g.createLinearGradient(-length,0,0,0)
 light.addColorStop(0,'#e9651500')
 light.addColorStop(1,s.bad?'#ff5b24':'#ffb03a')
 fleck(-length,-.48,length,.96,light)
 g.globalAlpha*=.25
 fleck(-length,-1.45,length,2.9,light)
 g.globalAlpha*=4
 fleck(-Math.min(length,4),-.32,Math.min(length,4),.64,'#fffada')
 g.restore()
}
function drawBallistics(){
 for(const s of shots)drawRound(s)
 for(const s of spent)drawRound(s)
 for(const f of sprays)drawSpray(f)
 for(const i of sparks){
   const elapsed=combatTime-i.when
   g.save();g.globalAlpha=1-elapsed/.16
   for(let j=0;j<6;j++){
     const a=i.angle+1.5+j*.66
     const r=elapsed*(45+j*10)
     fleck(i.x+r*Math.cos(a),i.y+r*Math.sin(a)+elapsed*elapsed*70,1.3,1,j%2?'#ffbf57':'#fff4d8')
   }
   g.restore()
 }
}
