const walkRig=[{stride:.74},{stride:.64},{stride:.77}]
// Each frame is knee X, knee Y, boot X, boot Y. The origin is at ground level.
const walkFrames=[
 [4,-7,6,-1],[3,-7,3,-1],[2,-7,0,-1],[0,-7,-3,-1],
 [-1,-7,-5,-1],[0,-7,-5,-3],[3,-8,-1,-4],[5,-8,3,-3]
]
const runFrames=[
 [6,-7,9,-2],[4,-7,5,-1],[2,-7,0,-1],[0,-7,-6,-1],
 [-3,-7,-10,-4],[-1,-7,-8,-8],[4,-10,-1,-7],[7,-10,5,-6]
]
function stepPixels(c,id,face,phase,moving,run){
 const side=face>1,heavy=id===1||id===5
 const frame=Math.floor(phase*8)&7
 const sway=moving?Math.cos(frame*Math.PI/4):0
 const hip=-14+(moving?[0,1,1,0][frame%4]:0)
 for(const sign of [-1,1]){
   const i=(frame+(sign<0?4:0))%8
   const [kx,ky,bx,by]=walkFrames[i].map((v,n)=>v+(runFrames[i][n]-v)*run)
   const x=sign*(heavy?3:2)
   const depth=face===0?-1:1
   const knee=!moving?[x,-7]:side?[kx,ky]:[x,ky+depth*bx*.18]
   const boot=!moving?[x*1.5,-1]:side?[bx,by]:[x,by+depth*bx*.24]
   pixels.leg(c,id,[x,hip],knee,boot,sign<0,side?1:sign)
 }
 return {hip,sway}
}
function drawWalker(ctx,id,x,y,height,face,distance,moving,t,armed=false,o={}){
 const run=moving?o.runBlend||0:0
 const phase=distance/(height*walkRig[id].stride)
 pixels.render(ctx,x,y,height/34,armed?1:face===3?-1:1,c=>{
   const {hip,sway}=stepPixels(c,id,face,phase,moving,run)
   if(armed){
     drawGun(c,o,combatTime*1000,{id,x:0,y:hip,runBlend:run,swing:sway})
     return
   }
   const lean=face>1?Math.round(run*4):0
   function sleeve(sign){
     const x=sign*(face>1?2:id===1?6:5)+lean
     const d=sign*sway*(4+run*4)
     pixels.arm(c,id,[x,hip-7],[x+d*.6-lean,hip-3],
       [x+d+run*2,hip+1-run*5],sign<0)
   }
   sleeve(-1)
   pixels.body(c,id,lean*.5,hip-5,face)
   pixels.head(c,id,lean,hip-15,face)
   sleeve(1)
 })
}
