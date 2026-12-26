const squad=[
 {gun:2,hp:52,size:34,pace:46,stop:44,burst:3,delay:1.75,skin:3},
 {gun:0,hp:60,size:34,pace:32,stop:76,burst:1,delay:1.55,skin:4},
 {gun:3,hp:95,size:35,pace:28,stop:97,burst:2,delay:1.85,skin:5}
]
function drawSquad(o){
 const id=o.role.skin,side=Math.cos(o.a)<0?-1:1
 const phase=o.walked/(o.role.size*.76)
 const aiming=o.raise>.45&&o.reload===null
 const angle=aiming?Math.atan2(Math.sin(o.a),Math.abs(Math.cos(o.a))):o.reload!==null?-.44:o.moving?.26:.86
 const width=o.gun===3?12:o.gun===2?9:7
 const flash=o.age<.052
 pixels.render(g,o.x,o.y+10,1,side,c=>{
   const {hip,sway}=stepPixels(c,id,2,phase,o.moving,o.runBlend)
   const x=o.runBlend*3
   const y=hip-7
   const gx=x+(aiming?7:5)-(o.age<.085?1:0)
   const gy=y+(aiming?Math.sin(angle)*5:3+sway)
   const dx=Math.cos(angle),dy=Math.sin(angle)
   const tipX=gx+width*dx,tipY=gy+width*dy
   if(o.age===0)o.muzzle={x:o.x+tipX*side,y:o.y+10+tipY,when:combatTime}
   pixels.arm(c,id,[x+2,y],[x+5,y+5],[gx+3*dx,gy+3*dy+1],true)
   pixels.body(c,id,x*.5,hip-5)
   pixels.head(c,id,x,hip-15)
   c.save();c.translate(Math.round(gx),Math.round(gy));c.rotate(angle)
   pixels.box(c,-2,-2,width+2,3,'#0b0919')
   pixels.box(c,-1,-2,width-1,1,'#9295b1')
   pixels.box(c,0,0,2,4,'#101020')
   if(width>7){
     pixels.box(c,-6,-1,6,2,'#26233d')
     pixels.box(c,3,0,2,4,'#12101e')
     pixels.box(c,4,-1,2,1,'#fb4256')
   }
   if(flash){
     pixels.box(c,width,-1,6,2,'#ff912a')
     pixels.box(c,width+1,-3,2,6,'#ffaf31')
     pixels.box(c,width,0,4,1,'#ffffc6')
   }
   c.restore()
   pixels.arm(c,id,[x-3,y],[gx-5,gy+4],[gx,gy+1])
 })
}
