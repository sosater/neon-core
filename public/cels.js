// A cel is inked on an integer grid. Neither curves nor rotated canvas patches
// are used to outline moving limbs. Coordinates are relative to the foot anchor.
const spriteInk=(()=>{
 const D=pixelArt.detail,w=128*D,h=104*D,ox=64*D,oy=70*D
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
   fill(hex,x*D,y*D,width*D,height*D)
 }
 function fill(hex,x,y,width,height=1){
   x=round(x)+ox;y=round(y)+oy
   const x0=Math.max(0,x),x1=Math.min(w,x+round(width)),end=Math.min(h,y+round(height)),n=color(hex)
   if(x1<=x0)return
   for(let j=Math.max(0,y);j<end;j++)pixels.fill(n,j*w+x0,j*w+x1)
 }
 function line(hex,a,b,width=1){
   const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.max(1,Math.ceil(D*Math.max(Math.abs(dx),Math.abs(dy))))
   const shift=Math.floor(width*D/2)/D
   for(let i=0;i<=steps;i++)box(hex,a[0]+dx*i/steps-shift,a[1]+dy*i/steps-shift,width,width)
 }
 function poly(hex,...points){
   points=points.map(([x,y])=>[x*D,y*D])
   const ys=points.map(p=>p[1]),end=Math.ceil(Math.max(...ys))
   for(let y=Math.ceil(Math.min(...ys));y<end;y++){
     const hits=[]
     for(let i=0,j=points.length-1;i<points.length;j=i++){
       const [x0,y0]=points[j],[x1,y1]=points[i]
       if((y0<=y)!==(y1<=y))hits.push(Math.round(x0+(x1-x0)*(y-y0)/(y1-y0)))
     }
     hits.sort((a,b)=>a-b)
     for(let i=1;i<hits.length;i+=2)fill(hex,hits[i-1],y,hits[i]-hits[i-1])
   }
 }
 // Each actor owns its upload canvas. Browsers can defer compositing
 // without reading back another actor's freshly uploaded pose.
 const sheets=new WeakMap(),bytes=new Uint8ClampedArray(pixels.buffer)
 let image
 function upload(painter){
   image??=new ImageData(bytes,w,h)
   painter.putImageData(image,0,0)
 }
 function stamp(c,x,y,size,mirror=false){
   c.imageSmoothingEnabled=false
   if(!sheets.has(c)){
     const sheet=document.createElement('canvas')
     sheet.width=w;sheet.height=h
     sheets.set(c,sheet.getContext('2d'))
   }
   const painter=sheets.get(c)
   upload(painter)
   const scale=size/(pixelArt.figure*D)
   c.save()
   c.translate(x,y)
   if(mirror)c.scale(-1,1)
   c.drawImage(painter.canvas,-ox*scale,-oy*scale,w*scale,h*scale)
   c.restore()
 }
 // Keep the torso rigid in seated and falling cels. Inverse mapping fills
 // each destination cell exactly once, including diagonal frames.
 const upper=new Uint32Array(pixels.length)
 function turn([x,y],angle,lower){
   upper.set(pixels)
   pixels.fill(0)
   lower()
   x=Math.round(x*D)+ox;y=Math.round(y*D)+oy
   const c=Math.cos(angle),s=Math.sin(angle)
   for(let v=Math.max(0,y-38*D);v<Math.min(h,y+38*D);v++){
     for(let u=Math.max(0,x-38*D);u<Math.min(w,x+38*D);u++){
       const i=x+round((u-x)*c+(v-y)*s),j=y+round((v-y)*c-(u-x)*s)
       const n=upper[j*w+i]
       if(n)pixels[v*w+u]=n
     }
   }
 }
 return {box,line,poly,stamp,upload,width:w,height:h,bytes,turn,clear:()=>pixels.fill(0)}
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
 function stroke(col,a,b,width=.5){line(col,[x+a[0],y+a[1]],[x+b[0],y+b[1]],width)}
 // Collar, jaw, temple and brow.
 p(inkBlack,[-5,-4],[0,-6],[5,-4],[5,0],[6,1],[5,2],[5,4],[3,5.5],[-3,5],[-5,2])
 r('8b4453',-2,2,4,4)
 r(deep,-4,-5,9,8);r('773c51',-2,0,5,5)
 if(!back&&!armored){
   r(skin,side?0:-3,-2,side?5:7,5);r(lit,side?2:0,1,3,3)
   p('ad5961',[-2,1],[0,2],[3,4],[-1,4])
   r('7f3849',side?3:-1,3,2,.5)
   r('ffcb99',side?3:0,3.5,1.5,.5)
   if(side){
     p(lit,[4,0],[5.5,1.5],[4,2])
     r(skin,-1,0,1.5,2);r('903b4d',-.5,.5,.5,1)
     stroke('ac5061',[.5,1],[1.5,2])
   }
   for(const u of side?[3]:[-2,2]){
     stroke(inkBlack,[u-.5,-1.5],[u+1.5,-.5],1)
     r(inkBlack,u-.5,-.5,2,.5)
     if(!blink){
       r('faf0eb',u-.5,0,2,1)
       r(id===0?'29bed0':'4a2732',u+.5,0,1,1)
       r(inkBlack,u+1,0,.5,1)
     }
   }
 }
 if(cut==='tiger'){
   p(inkBlack,[-6,1],[-6,-8],[-3,-6],[2,-6],[5,-8],[6,0],[4,5],[-2,5])
   p(mid,[-5,1],[-5,-7],[-2,-5],[2,-5],[4,-7],[5,-1],[3,4],[-3,3])
   for(let i=0;i<3;i++)stroke(inkBlack,[-4,-4+i*2],[-1,-3+i*2],1)
   if(!back){
     stroke(inkBlack,[0,-2],[5,0],2);stroke(trim,[1,-1.5],[4,-.5])
     r('e59960',2,1,3,2);r(inkBlack,4,1,1.5,1)
     r('fff1b3',3,2,1,2)
   }
   return
 }
 if(armored){
   r(inkBlack,-6,-6,12,10);r(deep,-5,-6,10,9);r(mid,-4,-6,9,4)
   r(high,-3,-6,6,.5);r(mid,-5,-4,2,5)
   p(steel,[-5,-4],[-2,-6],[3,-5],[-1,-4])
   stroke(deep,[-1,-5],[2,-3])
   r('0e1223',-6,-1,2.5,4);r(high,-5.5,-.5,1,2)
   if(id===10)stroke(trim,[-4,-4],[-1,-5])
   if(id===5||id===11)r(high,2,-4,2,1)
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
   p(inkBlack,[-5,-3],[-4,-6],[2,-6.5],[5,-5],[5,-3],[-2,1],[-4,3])
   p(mid,[-4.5,-3],[-3,-5.5],[2,-6],[5,-4.5],[4,-3],[-1,-3],[-2,1],[-4,1])
   stroke(high,[-3,-5],[1,-5.5]);stroke('566884',[1,-5.5],[4,-4.5])
   r('703842',-2,-2.5,2,2)
   if(!back){r('893942',1,1.5,2,.5);stroke('683242',[1,1.5],[2,3])}
   r(steel,-4,0,3,3);r(trim,-3,1,1,1)
   if(!back){
     r('874346',0,4,4,.5);r(deep,0,2,.5,1.5)
     r('f19876',2.5,2,1.5,.5)
   }else{
     p(mid,[-4,-3],[4,-4],[4,.5],[1,1],[-3,1])
     r('843c40',-3,1,6,2);r(deep,-2,1,4,1)
   }
   return
 }
 if(cut==='hawk'){
   // Undercut, shaved stripes and swept fringe.
   p(deep,[-6,-2],[-8,-5],[-4,-5],[-6,-7],[-1,-6],[2,-8],[2,-6],[6,-7],[5,-5],[8,-3],[6,-2],[6,4],[4,-2],[0,-3],[-4,0])
   p(mid,[-6,-2],[-8,-4],[-4,-4],[-5,-6],[-1,-5],[1,-7],[2,-5],[5,-6],[4,-4],[7,-3],[5,-3],[6,3],[3,-3],[0,-4],[-3,-3])
   p('f62b94',[-4,-4],[1,-6],[3,-5],[1,-5],[4,-3],[-1,-4])
   p(mid,[-3,-4],[-5,-1],[-8,1+flap*.4],[-6,-3])
   p(mid,[3,-5],[6,-4],[7,1],[5,4],[5,0],[4,-2])
   stroke(high,[5,-3],[6,0]);stroke(high,[-4,-5],[0,-6]);stroke(high,[2,-5],[5,-4])
   if(back){
     p(mid,[-5,-3],[5,-3],[4,2],[2,0],[1,3],[-3,0],[-4,3])
     stroke(deep,[-4,-3],[-1,0]);stroke(high,[1,-4],[3,-2])
   }else{
     r('3b2136',-4,-2,3.5,3)
     stroke('be6276',[-4,-.5],[-1,-2]);stroke('be6276',[-4,.5],[-2,-.5])
     r(trim,-1.5,1.5,.5,1)
   }
   return
 }
 if(cut==='tail'){
   const tip=flap+9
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
 if(cut==='tuft'){
   p(high,[-7,-3],[-5,-6],[-4,-4],[-3,-7],[0,-6],[2,-8],[2,-5],[6,-6],[3,-3],[1,-4],[-1,-2],[-3,-3])
   stroke('ffb9cf',[-6,-5],[-4,-6]);stroke(deep,[-3,-2],[-1,-3])
   p(mid,[-5,-2],[-2,-3],[-3,2],[-4,0],[-6,1])
   stroke('e8faff',[4,-4],[6,-3])
 }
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
 const shin=lerpPt(knee,ankle,.65)
 line(inkBlack,addPt(shin,-2,0),addPt(shin,2,-.5),1)
 line(highlight,addPt(shin,-1,1),addPt(shin,.5,.5),.5)
 line(near?'907d91':fabric,addPt(knee,-1.5,-1),addPt(knee,-1.5,.5),.5)
 box(fabric,ankle[0]-2,ankle[1]-2,4,3)
 line(inkBlack,addPt(ankle,-2,2),addPt(toe,1,1.5),1)
 box(highlight,ankle[0]-1.5,ankle[1]-1.5,2,.5)
 line(highlight,addPt(ankle,0,-1),addPt(toe,0,-1))
}
function paintBody(m,hip,chest,face,id,flutter){
 const {box,line,poly}=spriteInk
 const [dark,base,light]=m.cloth
 const [x,y]=chest,[u,v]=hip,side=face>=2,back=face===0
 const w=m.shoulder+(id===1?2:0)-(side?1:0)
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
 poly(dark,[x-w,y-4],[x-3,y-3],[x-1,y+4],[x-w+1,y+1])
 line(base,[x-w,y-3],[x-2,y+2],1)
 line(light,[x-w,y-4],[x-3,y-2],.5)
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
 if(side&&id===1){
   poly(dark,[x-w,y-1],[x-w+2,y-2],[u-2,v-5],[u-wide-2,v-6])
   line(light,[x-w+1,y+1],[u-wide-1,v-7],1)
   line(inkBlack,[u-wide-1,v-7],[u-2,v-6],1)
 }
 box(inkBlack,u-wide,v-2,wide*2+1,4)
 box(steel,u-wide,v-2,wide*2,1)
 box(silver,u+(side?2:-1),v-1,3,2)
 box(inkBlack,u-wide-1,v-2,4,6);box(slate,u-wide,v-1,3,4)
 box(m.trim,u-wide,v,2,1)
 if(id===0){
   const deck=u-wide-2
   poly(inkBlack,[deck,v-2],[deck+6,v-1],[deck+5,v+4],[deck-1,v+4])
   box('123045',deck,v-1,4,4)
   for(let i=0;i<3;i++)line(m.trim,[deck+i*1.5+.5,v-.5],[deck+i*1.5,v+1.5],.5)
 }else if(id===1||id===11){
   for(let j=0;j<3;j++){
     const px=u-4+j*3
     box(inkBlack,px,v-3,3,4);box('443951',px+.5,v-2.5,2,2.5)
     box('82687b',px+.5,v-2.5,2,.5)
   }
 }else if(id===2){
   line('ffc72a',[u-wide,v-3],[u+wide-2,v-3.5],1)
   box('d38a39',u-wide,v,1,2)
 }
}
function paintArm(m,shoulder,elbow,wrist,near,id){
 const {line,box,poly}=spriteInk
 const [dark,base,light]=m.cloth
 const mech=id===1||id===11||id===7
 const bulk=id===1?7:m.shoulder>=8?5:4
 const sleeve=near?base:dark
 line(inkBlack,shoulder,elbow,bulk+2);line(inkBlack,elbow,wrist,bulk+2)
 line(sleeve,shoulder,elbow,bulk)
 line(mech?steel:dark,elbow,wrist,bulk)
 const [x,y]=shoulder
 box(inkBlack,x-(bulk>>1)-1,y-2,bulk+3,bulk+1)
 box(sleeve,x-(bulk>>1),y-2,bulk+1,bulk)
 box(near?light:base,x-(bulk>>1),y-2,bulk,1)
 const pad=bulk*.6
 poly(inkBlack,[x-pad-1,y],[x-pad,y-2.5],[x,y-3.5],[x+pad,y-2],[x+pad+1,y+1],[x+1,y+3],[x-pad,y+2])
 poly(sleeve,[x-pad,y],[x-pad+.5,y-2],[x,y-3],[x+pad-.5,y-2],[x+pad,y+1],[x,y+2],[x-pad,y+1])
 line(near?light:base,[x-pad+.5,y-1.5],[x,y-2.5],.5)
 line(dark,[x,y+1],[x+pad,y],.5)
 if(near&&id===1){
   line('bb4167',[x-3,y-1],[x-1,y-2],1)
   line(steel,[x+1,y-1],[x+2,y],1)
   box(silver,x+.5,y-1,.5,.5)
 }
 line(near?light:base,addPt(shoulder,-1,1),addPt(elbow,-1,-1))
 line(near?(mech?silver:base):slate,addPt(elbow,0,-1),addPt(wrist,-1,-1),2)
 if(mech){
   for(const amount of [.23,.53,.82]){
     const joint=lerpPt(elbow,wrist,amount)
     const vx=(wrist[1]-elbow[1])*.26,vy=(elbow[0]-wrist[0])*.26
     line(slate,addPt(joint,-vx,-vy),addPt(joint,vx,vy),1)
     line(silver,addPt(joint,-vx,-vy),joint,.5)
   }
 }else if(near){
   line(dark,addPt(elbow,-1,-1),addPt(elbow,1,0),.5)
   line(light,addPt(elbow,0,1),addPt(wrist,-1,0),.5)
 }
 const [u,v]=lerpPt(elbow,wrist,.62)
 box(inkBlack,u-2,v-1,4,2);box(m.trim,u-1,v-1,2,1)
 box(inkBlack,wrist[0]-2,wrist[1]-1,5,4);box(near?steel:slate,wrist[0]-1,wrist[1]-1,3,2)
}
