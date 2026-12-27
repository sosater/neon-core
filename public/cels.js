// A cel is inked on an integer grid. Neither curves nor rotated canvas patches
// are used to outline moving limbs. Coordinates are relative to the foot anchor.
const spriteInk=(()=>{
 const w=128,h=104,ox=64,oy=70
 const pixels=new Uint32Array(w*h),colors=new Map()
 const little=new Uint8Array(new Uint32Array([1]).buffer)[0]===1
 function color(hex){
   if(!colors.has(hex)){
     const rgb=parseInt(hex,16)
     colors.set(hex,little?0xff000000|(rgb&255)<<16|(rgb&0xff00)|rgb>>16:rgb<<8|255)
   }
   return colors.get(hex)
 }
 const round=Math.round
 function box(hex,x,y,width=1,height=1){
   x=round(x)+ox;y=round(y)+oy
   const x0=Math.max(0,x),x1=Math.min(w,x+round(width)),end=Math.min(h,y+round(height)),n=color(hex)
   if(x1<=x0)return
   for(let j=Math.max(0,y);j<end;j++)pixels.fill(n,j*w+x0,j*w+x1)
 }
 function line(hex,a,b,width=1){
   const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))))
   const shift=width>>1
   for(let i=0;i<=steps;i++)box(hex,a[0]+dx*i/steps-shift,a[1]+dy*i/steps-shift,width,width)
 }
 function poly(hex,...points){
   const ys=points.map(p=>p[1]),end=Math.ceil(Math.max(...ys))
   for(let y=Math.ceil(Math.min(...ys));y<end;y++){
     const hits=[]
     for(let i=0,j=points.length-1;i<points.length;j=i++){
       const [x0,y0]=points[j],[x1,y1]=points[i]
       if((y0<=y)!==(y1<=y))hits.push(Math.round(x0+(x1-x0)*(y-y0)/(y1-y0)))
     }
     hits.sort((a,b)=>a-b)
     for(let i=1;i<hits.length;i+=2)box(hex,hits[i-1],y,hits[i]-hits[i-1])
   }
 }
 // Only sprite-sized uploads. No reads from the scene or per-frame atlas resizing.
 function stamp(c,x,y,size,mirror=false){
   c.imageSmoothingEnabled=false
   if(!sheet){
     sheet=document.createElement('canvas')
     sheet.width=w;sheet.height=h
     painter=sheet.getContext('2d')
     image=painter.createImageData(w,h)
   }
   image.data.set(bytes)
   painter.putImageData(image,0,0)
   const scale=size/pixelArt.figure
   c.save()
   c.translate(x,y)
   if(mirror)c.scale(-1,1)
   c.drawImage(sheet,-ox*scale,-oy*scale,w*scale,h*scale)
   c.restore()
 }
 const bytes=new Uint8ClampedArray(pixels.buffer)
 let sheet,painter,image
 // Keep the torso rigid in seated and falling cels. Inverse mapping fills
 // each destination cell exactly once, including diagonal frames.
 const upper=new Uint32Array(pixels.length)
 function turn([x,y],angle,lower){
   upper.set(pixels)
   pixels.fill(0)
   lower()
   x=Math.round(x)+ox;y=Math.round(y)+oy
   const c=Math.cos(angle),s=Math.sin(angle)
   for(let v=Math.max(0,y-38);v<Math.min(h,y+38);v++){
     for(let u=Math.max(0,x-38);u<Math.min(w,x+38);u++){
       const i=x+round((u-x)*c+(v-y)*s),j=y+round((v-y)*c-(u-x)*s)
       const n=upper[j*w+i]
       if(n)pixels[v*w+u]=n
     }
   }
 }
 return {box,line,poly,stamp,bytes,turn,clear:()=>pixels.fill(0)}
})()

const inkBlack='080819',slate='242238',steel='514967',silver='a7acc1'
const addPt=([x,y],dx,dy)=>[x+dx,y+dy]
const lerpPt=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
function paintHead(model,x,y,face,flap,blink,id){
 const {box,line,poly}=spriteInk
 const {cut,hair:[deep,mid,high],trim}=model
 const back=face===0,side=face>=2,armored=cut==='mask'||cut==='visor'
 const dark=id===1||id===7
 const skin=dark?'b76152':'e28e78',lit=dark?'e38568':'ffc194'
 function r(col,u,v,w,h){box(col,x+u,y+v,w,h)}
 function p(col,...pts){poly(col,...pts.map(([u,v])=>[x+u,y+v]))}
 // Collar, jaw, temple and brow.
 r(inkBlack,-4,-5,10,9);r(inkBlack,-3,3,8,3)
 r(deep,-4,-5,9,8);r('773c51',-2,0,5,5)
 if(!back&&!armored){
   r(skin,side?0:-3,-2,side?5:7,5);r(lit,side?2:0,1,3,3)
   r('a34856',side?2:-2,3,3,1)
   if(side){r(lit,5,1,1,1);r(skin,-1,0,1,2)}
   for(const u of side?[3]:[-2,2]){
     r(inkBlack,u-1,-1,3,1)
     r(inkBlack,u,0,2,1)
     if(!blink)r(id===0?'5efff1':'f4e3cb',u+1,0,1,1)
   }
 }
 if(armored){
   r(inkBlack,-6,-6,12,10);r(deep,-5,-6,10,9);r(mid,-4,-6,9,4)
   r(high,-3,-6,6,1);r(mid,-5,-4,2,5)
   r(steel,-6,-2,2,5)
   if(!back){
     r(inkBlack,side?-1:-5,-2,side?8:11,4)
     r(trim,side?1:-4,-1,side?5:9,1)
     r('e2ffff',side?4:2,-1,2,1)
     r(deep,-2,2,7,3);r(mid,1,2,3,1)
     if(cut==='mask'){r(inkBlack,0,3,6,3);r(steel,1,3,1,2);r(steel,3,3,1,2)}
   }else r(mid,-4,2,8,1)
   if(id===11||id===9){r(inkBlack,-6,-9,1,7);r(trim,-6,-9,1,1)}
   return
 }
 if(cut==='cap'){
   r(inkBlack,-5,-6,11,5);r(mid,-4,-5,9,3);r(high,-4,-5,7,1)
   r(inkBlack,-5,-2,side?13:10,1)
   if(!back)r(trim,side?3:-1,-4,2,2)
   if(id===8)r(deep,-5,1,2,6)
   return
 }
 if(cut==='brute'){
   r(mid,-4,-5,9,3);r(mid,-4,-3,3,4);r(high,-3,-5,6,1)
   r(steel,-4,0,3,3);r(trim,-3,1,1,1)
   if(!back){r(deep,0,4,5,1);r(deep,0,2,1,2)}
   return
 }
 if(cut==='tail'||cut==='hawk'){
   const tip=flap+(cut==='tail'?9:3)
   p(deep,[-3,-4],[-8,-5],[-11,tip-3],[-14,tip+2],[-7,tip],[-5,1])
   p(mid,[-4,-4],[-7,-4],[-10,tip-2],[-8,tip-2],[-6,0])
   r(trim,-6,-3,2,2)
 }
 const spikes=cut==='tuft'||cut==='mane'
 p(deep,[-6,4],[-5,0],[-7,-3],[-4,-4],[-4,-7],[0,-6],[2,-9],[3,-6],[7,-6],[5,-4],[8,-1],[5,3],[3,-2],[0,0],[-2,back?5:-1])
 p(mid,[-6,1],[-4,-3],[-6,-4],[-2,-5],[-3,-7],[0,-5],[2,-8],[3,-5],[7,-5],[4,-4],[6,-1],[3,-2],[1,-1],[-1,-3],[-3,1])
 if(spikes){
   p(mid,[-3,-2],[-7,-1],[-6,-4],[-8,-6],[-3,-5],[-1,-9],[2,-4])
   r(high,-6,-5,3,1);r(high,0,-6,3,1)
 }else{
   p(mid,[1,-5],[5,-4],[7,1],[5,5],[5,0],[3,-2])
   r(high,5,-2,1,3);r(steel,-3,0,2,2);r(trim,-3,0,1,1)
 }
 r(high,-3,-5,4,1);r(high,1,-4,3,1)
 if(back){r(mid,-4,-2,8,4);r(deep,-3,1,7,2);r(mid,1,1,2,2)}
}

function paintLeg(hip,knee,ankle,width,near,side,model,lift=0){
 const {line,box}=spriteInk
 const fabric=near?'373149':'191828',highlight=near?'655778':'39304a'
 const toe=addPt(ankle,side?4:1,1+lift)
 line(inkBlack,hip,knee,width+2);line(inkBlack,knee,ankle,width+1)
 line(inkBlack,ankle,toe,4)
 line(fabric,hip,knee,width)
 line(near?highlight:slate,addPt(hip,-2,0),addPt(lerpPt(hip,knee,.75),-2,0),1)
 line('171427',knee,ankle,width-1)
 line(fabric,addPt(knee,1,1),addPt(ankle,1,-2),2)
 const [kx,ky]=knee
 box(inkBlack,kx-2,ky-2,5,4);box(fabric,kx-2,ky-2,4,3)
 box(highlight,kx-1,ky-2,3,1)
 if(near){
   const [u,v]=lerpPt(hip,knee,.43)
   box(inkBlack,u-3,v-2,5,5);box(slate,u-3,v-2,4,4);box(highlight,u-3,v-2,4,1)
   if(model.shoulder>7)box(model.trim,u-2,v,2,1)
 }
 box(fabric,ankle[0]-2,ankle[1]-2,4,3)
 line(highlight,addPt(ankle,0,-1),addPt(toe,0,-1))
}
function paintBody(m,hip,chest,face,id,flutter){
 const {box,line,poly}=spriteInk
 const [dark,base,light]=m.cloth
 const [x,y]=chest,[u,v]=hip,side=face>=2,back=face===0
 const w=m.shoulder-(side?2:0)
 const wide=w>6?6:5
 poly(inkBlack,[x-w-1,y-2],[x+w+2,y-2],[u+wide+1,v+2],[u-wide-1,v+2])
 poly(dark,[x-w,y-1],[x+w+1,y-1],[u+wide,v],[u-wide,v])
 poly(base,[x-w,y],[x+w,y],[u+wide-1,v-5],[u-wide+1,v-2])
 if(id===0||id===6||id===10){
   poly(dark,[u-4,v-6],[u-7-flutter,v+6],[u-3,v+3],[u+1,v-3])
   line(base,[u-4,v-4],[u-7-flutter,v+4])
 }
 box(inkBlack,x-w,y-4,w*2+1,4);box(dark,x-w,y-4,w*2,3)
 box(light,x-w,y-4,w-2,1)
 if(back){
   box(inkBlack,x-4,y+1,9,10);box(slate,x-3,y+1,7,9)
   box(steel,x-3,y+1,6,1)
   if(id===0){
     line(m.trim,[x-2,y+4],[x+2,y+4])
     line(m.trim,[x+2,y+4],[x-1,y+7]);box(m.trim,x-1,y+8,2,1)
   }else{
     box(m.trim,x-2,y+3,5,1);box(inkBlack,x-3,y+6,7,1)
     box(steel,x-2,y+8,3,1)
   }
 }else{
   const center=side?w-2:0
   poly(inkBlack,[x+center-3,y-2],[x+center+3,y-2],[u+center+1,v-1],[u+center-3,v-1])
   line(light,[x+center-4,y],[u+center-3,v-4])
   line(slate,[x+center,y+4],[u+center-1,v-2],3)
   box(m.trim,x+center-1,y+2,2,1)
   if(id===3||id===6||id===7){
     for(let k=0;k<3;k++)line(dark,[x-w,y+1+k*3],[x-w+3,y+3+k*3])
   }
   if(id>=4&&id!==6&&id!==7||id===1){
     for(let i=0;i<2;i++){
       const p=lerpPt(chest,hip,.35+.27*i)
       box(inkBlack,p[0]-w+1,p[1],w*2-1,4)
       box(slate,p[0]-w+2,p[1],w*2-3,3)
       box(steel,p[0]-w+2,p[1],w-1,1)
     }
   }
 }
 box(inkBlack,u-wide,v-2,wide*2+1,4)
 box(steel,u-wide,v-2,wide*2,1)
 box(silver,u+(side?2:-1),v-1,3,2)
 box(inkBlack,u-wide-1,v-2,4,6);box(slate,u-wide,v-1,3,4)
 box(m.trim,u-wide,v,2,1)
}
function paintArm(m,shoulder,elbow,wrist,near,id){
 const {line,box}=spriteInk
 const [dark,base,light]=m.cloth
 const mech=id===1||id===11||id===7
 const bulk=m.shoulder>=8?5:3
 const sleeve=near?base:dark
 line(inkBlack,shoulder,elbow,bulk+2);line(inkBlack,elbow,wrist,bulk+2)
 line(sleeve,shoulder,elbow,bulk)
 line(mech?steel:dark,elbow,wrist,bulk)
 const [x,y]=shoulder
 box(inkBlack,x-(bulk>>1)-1,y-2,bulk+3,bulk+1)
 box(sleeve,x-(bulk>>1),y-2,bulk+1,bulk)
 box(near?light:base,x-(bulk>>1),y-2,bulk,1)
 line(near?light:base,addPt(shoulder,-1,1),addPt(elbow,-1,-1))
 line(near?(mech?silver:base):slate,addPt(elbow,0,-1),addPt(wrist,-1,-1),2)
 const [u,v]=lerpPt(elbow,wrist,.62)
 box(inkBlack,u-2,v-1,4,2);box(m.trim,u-1,v-1,2,1)
 box(inkBlack,wrist[0]-2,wrist[1]-1,5,4);box(near?steel:slate,wrist[0]-1,wrist[1]-1,3,2)
}
