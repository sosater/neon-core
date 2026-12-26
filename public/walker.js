// Keep the original silhouette and joint landmarks, but group small texture
// details into larger pixels. Cache one filtered atlas per source, not per pose.
const actorSheets=new WeakMap()
function actorSheet(source){
 if(!source?.naturalWidth)return null
 if(!actorSheets.has(source)){
   const sheet=document.createElement('canvas')
   sheet.width=source.naturalWidth===1536?768:648
   sheet.height=Math.round(sheet.width*source.naturalHeight/source.naturalWidth)
   const brush=sheet.getContext('2d')
   brush.imageSmoothingQuality='high'
   brush.drawImage(source,0,0,sheet.width,sheet.height)
   // Keep the edges of each new pixel crisp, even at apartment scale.
   const texture=document.createElement('canvas')
   texture.width=sheet.width*2
   texture.height=sheet.height*2
   const ctx=texture.getContext('2d')
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(sheet,0,0,texture.width,texture.height)
   actorSheets.set(source,texture)
 }
 return actorSheets.get(source)
}

// Joint anchors measured in a 225 x 300 reference cell of each character atlas.
// The same articulated rig works in the apartment and the street at any scale.
const walkRig = [
 {center:[123,112,101], crown:40, hip:160, knee:201, boot:229, ground:251, stance:16, width:31, sideBoot:121, bootWidth:38, arm:24, stride:.74},
 {center:[119,112,111], crown:36, hip:165, knee:201, boot:230, ground:260, stance:22, width:43, sideBoot:132, bootWidth:54, arm:38, stride:.64},
 {center:[121,112,106], crown:38, hip:161, knee:201, boot:230, ground:253, stance:16, width:31, sideBoot:121, bootWidth:44, arm:22, stride:.77}
]
// One foot's running cycle. Columns: phase, ankle travel (stride fraction),
// heel lift, thigh angle and boot pitch. Opposite contacts are half a cycle apart.
// Each push ends before the next landing, so both feet leave the ground.
const runKeys=[
 [0,    .12, 0,  .48,-.17], // contact
 [.13, -.01, 0,  .34, 0],   // absorb weight
 [.26, -.14, 3, -.20, .24],
 [.34, -.22,14, -.48, .74], // push off
 [.45, -.25,35, -.36,1.10],
 [.56, -.14,48,  .16,1.26], // heel recovery
 [.70,  .04,36, 1.04, .85],
 [.82,  .16,20, 1.03, .15], // knee drive
 [.91,  .18, 8,  .73,-.22],
 [1,    .12, 0,  .48,-.17]
]
function drawWalker(c,id,x,y,height,face,distance,moving,t,armed=false,opts=false) {
 const img=actorSheet(people[id]),r=walkRig[id]
 if(!img)return
 const side=face>1, back=face===0
 const frame=side?3:face, cx=r.center[Math.min(face,2)], mid=r.center[+!back]
 const size=r.ground-r.crown, scale=height/size
 const phase=distance/(height*r.stride)%1
 const swing=moving?Math.cos(phase*Math.PI*2):0
 const runBlend=moving?(opts.runBlend??Number(opts===true)):0
 const mix=(a,b)=>a+(b-a)*runBlend
 const drive=opts.drive??1.09
 const lean=opts.lean??.32
 // In front/back view the foot stroke carries the step. Keep the pelvis
 // over the direction of travel so shoulders and weapon stay steady.
 const rise=(side?4:1.15)*Math.cos(phase*4*Math.PI)
 const flight=(side?7:4.5)*drive*Math.sin(phase*4*Math.PI)-3
 const bounce=moving?mix(rise,flight):1.2*Math.sin(t*.0028)
 const sway=side?0:mix(.85,2.4)*swing
 const hip=r.hip+bounce
 const unit=img.width/900
 function sprite(index,l,top,w,h,dx,dy){
  c.drawImage(img,(index*225+l)*unit,top*unit,w*unit,h*unit,dx,dy,w,h)
 }
 function segment(srcX,top,end,ax,ay,bx,by){
  c.save()
  c.translate(ax,ay)
  c.rotate(Math.atan2(ax-bx,by-ay))
  const overlap=7
  // Extend the concealed part of each joint under the neighbouring armour.
  const length=Math.hypot(ax-bx,ay-by)
  const half=r.width/2
  c.drawImage(img,((+!back)*225+srcX-half)*unit,(top-overlap)*unit,r.width*unit,
    (end-top+overlap+4)*unit,-half,-overlap,r.width,length+overlap+4)
  c.restore()
 }
 function leg(sign){
  const u=(phase+(sign<0?.5:0))%1
  const stance=.5
  const returning=u>stance
  const v=returning?(u-stance)/(1-stance):0
  // Stance travels linearly relative to the body, cancelling world movement.
  const stride=moving?(returning?-Math.cos(v*Math.PI):1-u*2/stance):0
  const lift=moving?Math.sin(v*Math.PI):0
  const src=mid+sign*r.stance
  const ax=sway+sign*(side?4:r.stance)
  let bx=side?stride*.25*size*r.stride+sign*5:sign*r.stance
  let by=side?r.boot-16*lift:r.boot+(back?-1:1)*stride*8-lift*12
  let kx=(ax+bx)/2+(side?5+lift*17:sign*(1+lift*2))
  let ky=hip+(by-hip)*(r.knee-r.hip)/(r.boot-r.hip)-lift*4
  let pitch=lift*.46-stride*.12
  if(runBlend){
   let i=1
   while(u>runKeys[i][0])i++
   const a=runKeys[i-1],b=runKeys[i], f=(u-a[0])/(b[0]-a[0])
   const sample=n=>a[n]+(b[n]-a[n])*f
   const travel=sample(1),heel=sample(2)*drive
   const angle=sample(3)*drive,thigh=r.knee-r.hip
   if(side){
    bx=mix(bx,travel*size*r.stride*1.49+sign*4)
    by=mix(by,r.boot-heel)
    kx=mix(kx,ax+Math.sin(angle)*thigh)
    ky=mix(ky,hip+Math.cos(angle)*thigh)
    pitch=mix(pitch,sample(4))
   }else{
    const depth=back?-1:1
    bx=mix(bx,sign*r.stance*.78+sway*.5)
    by=mix(by,r.boot+depth*travel*54-heel*(back?.87:.50))
    kx=mix(kx,ax+sign*(2+heel*.09))
    ky=mix(ky,hip+thigh*(.72*Math.cos(angle)+.28)+depth*6*Math.sin(angle))
   }
  }
  // Knee and ankle each have their own pivot, including the toe-off.
  segment(src,r.hip,r.knee,ax,hip,kx,ky)
  segment(src,r.knee,r.boot,kx,ky,bx,by)
  c.save()
  c.translate(bx,by)
  if(side){
   c.rotate(pitch)
   sprite(3,r.sideBoot-14,r.boot-6,r.bootWidth,r.ground-r.boot+7,-14,-6)
  }else sprite(+!back,src-r.width/2,r.boot-6,r.width,r.ground-r.boot+7,-r.width/2,-6)
  c.restore()
 }
 function upper(){
  c.save()
  c.translate(sway,hip)
  // Counterbalance the hip shift instead of tilting the head further out.
  c.rotate(side?mix(moving?.046:0,lean):-sway/(size*1.35))
  if(!side)c.scale(1,1-runBlend*lean*(back?.17:.32))
  const bottom=r.hip+7
  const core=side?(id===1?52:26):r.arm
  const end=id===1?188:178
  sprite(frame,0,0,225,84,-cx,-r.hip)
  c.save()
  const right=core
  const left=side?-(id===1?41:22):-core
  sprite(frame,cx+left-5,84,right-left+9,bottom-84,left-5,84-r.hip)
  for(const sign of [-1,1]){
   const boundary=sign<0?left:right
   const l=sign<0?0:cx+boundary
   const w=sign<0?cx+boundary:225-l
   c.save()
   c.translate(boundary,103-r.hip)
   c.rotate(side?(sign<0?swing*mix(.086,.36):0):swing*mix(.009,.044))
   const low=side&&sign===1&&id===0?153:end
   const reach=side?1.6:(back?1:-1)*mix(2,3.5)
   sprite(frame,l,84,w,low-84,sign<0?-w:0,-19+sign*swing*reach)
   c.restore()
  }
  c.restore()
  c.restore()
 }
 c.save()
 c.translate(x,y)
 c.scale(face===3?-scale:scale,scale)
 c.translate(0,-r.ground)
 leg(-1)
 leg(1)
 if(!armed)upper()
 c.restore()
 // Armed characters share this hip joint with the weapon rig. Never draw
 // the walking atlas above the belt in that pose (it includes both arms).
 if(armed)return {id,x:x+sway*scale,y:y+(hip-r.ground)*scale,scale,run:runBlend>.5,runBlend,swing}
}
