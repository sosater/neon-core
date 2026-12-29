// Rain hitting the pavement under a sign. Phase changes the width, never
// the location, so streaks stay attached to the ground when the camera moves.
function wetNeon(x,y,width,length,color,t){
 g.save()
 g.fillStyle=color
 for(let i=0;i<24;i++){
   const depth=(i*17%24)/24
   const phase=t*.004+i*37
   const w=width*(.14+.18*Math.sin(phase)**2)*(1-.55*depth)
   g.globalAlpha=(.5-.4*depth)*(.78+.22*Math.cos(phase))
   g.fillRect(Math.round(x+width*((i*13%23)/23-.5)-w/2),Math.round(y+depth*length),w,i%6?.65:1.2)
 }
 g.restore()
}

// Bind colours to the world artwork once. The camera, HUD and actors never go
// through a full-screen scaling or readback pass. The canvas keeps native resolution.
const sceneArt=(()=>{
 const cache=new WeakMap()
 const lut=new Int32Array(32768).fill(-1)
 function match(r,g,b){
   const key=(r>>3)<<10|(g>>3)<<5|b>>3
   if(lut[key]>=0)return lut[key]
   r=(r&248)+4;g=(g&248)+4;b=(b&248)+4
   let best=Infinity,choice=0
   for(const color of nightPalette){
     const u=r-(color>>16),v=g-(color>>8&255),w=b-(color&255)
     const distance=3*u*u+4*v*v+2*w*w
     if(distance<best){best=distance;choice=color}
   }
   return lut[key]=choice
 }
 return function sceneArt(image,width,screenLayer=false){
   if(!image.naturalWidth)return image
   if(cache.has(image))return cache.get(image)
   const tile=document.createElement('canvas')
   const w=tile.width=Math.min(image.naturalWidth,width)
   const h=tile.height=Math.max(1,Math.round(image.naturalHeight*w/image.naturalWidth))
   const painter=tile.getContext('2d')
   painter.drawImage(image,0,0,w,h)
   try{
     const frame=painter.getImageData(0,0,w,h),pixels=frame.data
     for(let i=0;i<pixels.length;i+=4){
       if(!pixels[i+3])continue
       // Black must remain neutral in screen mode, even after palette mapping.
       if(screenLayer){
         const value=Math.max(pixels[i],pixels[i+1],pixels[i+2])
         pixels[i+3]*=Math.min(1,Math.max(0,(value-5)/14))
         if(!pixels[i+3])continue
       }
       const rgb=match(pixels[i],pixels[i+1],pixels[i+2])
       pixels[i]=rgb>>16;pixels[i+1]=rgb>>8&255;pixels[i+2]=rgb&255
     }
     painter.putImageData(frame,0,0)
   }catch(error){
     // Browsers can deny reads for file:// assets. Retain the original art.
     if(error.name!=='SecurityError')throw error
     cache.set(image,image)
     return image
   }
   cache.set(image,tile)
   return tile
 }
})()
function roomArt(image){
 return sceneArt(image,Math.round(1671/pixelArt.roomGrid))
}
function districtArt(){
 return sceneArt(street,pixelArt.streetWidth)
}
function cabinArt(){
 return sceneArt(cabin,pixelArt.cabinWidth)
}
