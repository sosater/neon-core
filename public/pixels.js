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

// Draw into the existing high-resolution coordinate system, then sample once
// into the visible grid. CSS enlarges that grid with hard edges, including on iOS.
function pixelStage(display){
 const stage=document.createElement('canvas')
 stage.width=display.width
 stage.height=display.height
 const out=display.getContext('2d')
 stage.present=()=>{
   if(!stage.width||!stage.height)return
   const ratio=stage.width/stage.height
   const h=Math.min(pixelArt.rows,stage.height)
   const w=Math.max(1,Math.round(h*ratio))
   if(display.width!==w||display.height!==h){
     display.width=w
     display.height=h
   }
   // Filter thin rain, weapon edges and rotating limbs before reducing them.
   // Copy transparent pixels too, for the window wipe over the apartment.
   out.globalCompositeOperation='copy'
   out.imageSmoothingEnabled=true
   out.imageSmoothingQuality='medium'
   out.drawImage(stage,0,0,w,h)
 }
 return stage
}
