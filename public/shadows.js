// One pass through the pose code (including weapon state). Reuse its alpha
// at a coarser pixel pitch for the shadows, without reading pixels back.
const drawLit=(()=>{
 function buffer(w,h){
   const c=document.createElement('canvas')
   c.width=w;c.height=h
   return c.getContext('2d')
 }
 const large=buffer(768,672),small=buffer(432,368),mask=buffer(216,189)
 const gradient=mask.createLinearGradient(0,23,0,126)
 gradient.addColorStop(0,'#05061b40')
 gradient.addColorStop(.4,'#04041a99')
 gradient.addColorStop(1,'#010110')
 // Light positions in world space. Blend nearby emitters continuously as
 // the walker crosses between the signs, instead of flipping direction.
 const signs=[[86,96],[189,76],[259,22],[500,34],[610,67],[340,254]]
 const windowLights=[[445,216],[812,165],[1110,286],[1474,713]]
 function lighting(lights,x,y,reach){
   let dx=0,dy=0,sum=0
   for(const [a,b] of lights){
     const u=(x-a)/reach,v=(y-b)/reach
     const w=1/(.4+u*u+v*v)**2
     dx+=w*u;dy+=w*v;sum+=w
   }
   return [.55*Math.tanh(dx/sum),.23+.32*Math.tanh(dy/sum)]
 }
 return function drawLit(ctx,x,y,height,scene,draw){
   const street=scene==='street'||scene==='fallen',cabin=scene==='cabin'
   const bed=scene==='bed1'||scene==='bed2'
   const resting=bed||scene==='sofa'||scene==='fallen'
   const matrix=ctx.getTransform()
   const zoom=Math.hypot(matrix.a,matrix.b)
   if(street){
     const px=matrix.a*x+matrix.e,py=matrix.d*y+matrix.f
     const margin=1.5*height*zoom
     if(px < -margin || px > ctx.canvas.width+margin ||
        py < -margin || py > ctx.canvas.height+margin)return
   }
   // Street sprites need a smaller buffer, even with a fully raised rifle.
   const actor=street?small:large
   const {width,height:rows}=actor.canvas
   // Snap only the framebuffer origin to avoid adding gait jitter.
   const scale=Math.min(zoom,(street?216:bed?310:340)/height)
   const top=bed?336:street?268:450
   const left=Math.round(x*scale)-width/2,up=Math.round(y*scale)-top
   const w=width/scale,h=rows/scale
   actor.clearRect(0,0,width,rows)
   actor.save()
   actor.setTransform(scale,0,0,scale,-left,-up)
   actor.beginPath()
   draw(actor)
   actor.restore()
   const l=left/scale-x,t=up/scale-y
   mask.clearRect(0,0,216,189)
   mask.drawImage(actor.canvas,0,0,216,189)
   mask.globalCompositeOperation='source-in'
   mask.fillStyle=resting?'#040312':gradient
   mask.fillRect(0,0,216,189)
   mask.globalCompositeOperation='source-over'
   ctx.save()
   ctx.translate(x,y)
   ctx.imageSmoothingEnabled=false
   const alpha=ctx.globalAlpha
   function project(slant,length,opacity,rise){
     ctx.save()
     ctx.globalAlpha=alpha*opacity
     ctx.transform(1,0,-slant,-length,0,rise*height)
     ctx.drawImage(mask.canvas,l,t,w,h)
     ctx.restore()
   }
   if(resting){
     // The mattress or pavement is directly underneath the entire body.
     project(.018,-1,.46,.05)
     project(0,-1,.66,.022)
   }else{
     let [dx,dy]=cabin?[.18,.18]:lighting(street?signs:windowLights,x,y,street?95:385)
     if(street){
       // The kerb and parked car bound the wet asphalt.
       if(typeof walls!=='undefined'){
         for(const [a,b,width] of walls){
           if(b>y&&x>=a&&x<=a+width)dy=Math.min(dy,(b-y)/height)
         }
       }
     }else if(!cabin){
       const end=y<509&&(x<560||x>1150)?512:895
       dy=Math.min(dy,Math.max(.05,(end-y)/height))
     }
     if(cabin)project(-.21,.17,.35,.01)
     project(dx,dy,.7,.008)
     // A short second projection keeps the boots grounded in cross-light.
     project(dx*.18,.083,.69,.012)
     if(street){
       // Faint broken reflection on the wet road, only below the feet.
       ctx.save()
       ctx.beginPath()
       for(let i=0;i<5;i++)ctx.rect(-height,i*height*.045,height*2,height*.029)
       ctx.clip()
       ctx.globalAlpha=alpha*.105
       ctx.scale(1,-.38)
       ctx.drawImage(actor.canvas,l,t,w,h)
       ctx.restore()
     }
   }
   // Light follows the very same pose as its shadow, including the gun.
   // Offsets are in output pixels, independent of the lift camera zoom.
   if(!resting){
     const unit=ctx.canvas.height/(pixelArt.rows*zoom)
     mask.clearRect(0,0,216,189)
     mask.drawImage(actor.canvas,0,0,216,189)
     mask.globalCompositeOperation='source-in'
     ctx.globalAlpha=alpha*pixelArt.rimStrength
     for(const side of [-1,1]){
       mask.fillStyle=side<0?pixelArt.rimLeft:pixelArt.rimRight
       mask.fillRect(0,0,216,189)
       ctx.drawImage(mask.canvas,l+side*unit,t-unit*.5,w,h)
     }
     mask.globalCompositeOperation='source-over'
   }
   ctx.globalAlpha=alpha
   ctx.imageSmoothingEnabled=true
   ctx.drawImage(actor.canvas,l,t,w,h)
   ctx.restore()
 }
})()
