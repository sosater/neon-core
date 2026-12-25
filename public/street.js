const street=new Image()
street.src='lower.webp'
function fillStreet(){
 Object.assign(lift,{x:86,y:143})
 walls=[[0,0,234,121],[277,0,207,124],[532,0,148,34],[532,34,23,85],[639,34,41,85],
 [0,248,316,112],[365,248,315,112],[443,158,131,51],[299,133,43,15],[31,231,40,16],[612,231,42,16],[21,133,33,16],[647,133,33,16]]
 foes=[[245,180],[340,212],[500,133],[599,96],[335,311],[624,198]].map(([x,y],i)=>({x,y,hp:60,a:0,cd:1,base:y,i}))
 loot=[[133,145],[253,66],[336,295],[504,77],[610,108]].map(([x,y])=>({x,y,chip:true}))
}
function fighter(o,t){
 const hero=o===p, img=people[hero?data.hero:1]
 if(!img.naturalWidth)return
 const walking=hero?(dx||dy||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD):true
 const f=Math.abs(Math.sin(o.a))>.8?(Math.sin(o.a)>0?1:0):2+(walking?Math.floor(t/155)%2:0)
 const h=hero?45:39
 g.save();g.translate(o.x,o.y)
 g.fillStyle='#030416ba';g.beginPath();g.ellipse(0,10,10,3,0,0,7);g.fill()
 g.save()
 if(Math.cos(o.a)<0)g.scale(-1,1)
 g.drawImage(img,f*img.width/4,0,img.width/4,img.height,-h*.375,15-h,h*.75,h)
 g.restore()
 g.rotate(o.a)
 rect(5,-2,11,3,ink);rect(6,-2,9,1,hero?cyan:pink)
 g.restore()
}
function drawStreet(t,target){
 if(!street.naturalWidth){rect(0,0,W,H,ink);return}
 const zoom=Math.max(1,W/680,H/360)
 g.save();g.scale(zoom,zoom)
 g.translate(-clamp(p.x-W/zoom/2,0,680-W/zoom),-clamp(p.y-H/zoom/2,0,360-H/zoom))
 g.drawImage(street,0,0,680,360)
 for(let i=0;i<180;i++)rect(i*113%680,(t*.19+i*67)%360,.45,4,'#accaff44')
 glow(lift.x,130,21,cyan)
 g.fillStyle=cyan;g.font='bold 6px monospace';g.fillText('‹  ›',79,92)
 for(const o of loot){
 const col=o.chip?gold:cyan
 glow(o.x,o.y,13,col);g.save();g.translate(o.x,o.y+Math.sin(t*.005)*1.6);g.rotate(.785)
 rect(-3,-3,6,6,col);rect(-2,-2,4,4,ink);g.restore()
 }
 for(const o of [...foes,p].sort((a,b)=>a.y-b.y)){
 fighter(o,t)
 if(o===p){g.fillStyle=cyan;g.font='bold 9px sans-serif';g.fillText('⌄',p.x-3,p.y-25)}
 else rect(o.x-8,o.y-23,16*o.hp/60,1.8,o===target?gold:pink)
 }
 for(const s of shots){rect(s.x-1,s.y-1,3,3,s.bad?pink:cyan);glow(s.x,s.y,7,s.bad?pink:cyan)}
 g.restore()
}
