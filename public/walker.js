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
// Two links of fixed length. If the target is beyond reach, the hand stops
// at the end of the forearm instead of stretching its texture.
function solveLimb(a,target,l1,l2,bend){
 const dx=target[0]-a[0],dy=target[1]-a[1]
 const length=Math.hypot(dx,dy)
 const d=Math.min(l1+l2-.1,Math.max(Math.abs(l1-l2)+.1,length))
 const x=length?dx/length:0,y=length?dy/length:1
 const along=(l1*l1-l2*l2+d*d)/(2*d)
 const out=bend*Math.sqrt(Math.max(0,l1*l1-along*along))
 return [[a[0]+x*along+y*out,a[1]+y*along-x*out],[a[0]+x*d,a[1]+y*d]]
}
// Left arm isolated from the front stance. The two slices have separate
// pivots so the elbow can lead a reach and the wrist can follow through.
const sleeveRig=[
 [[310,107],[304,133],[302,160],[[301,104,311,96,317,100,315,120,310,136,296,141,291,127],[293,125,312,124,311,143,306,151,309,170,295,170,293,145]]],
 [[294,93],[282,130],[274,171],[[280,93,298,80,307,98,294,135,270,135],[268,117,293,125,291,150,293,181,256,186,254,144]]],
 [[313,108],[306,137],[302,167],[[308,97,317,97,314,125,311,141,298,141,302,118],[300,129,312,128,310,145,307,177,294,178]]]
]
function drawSleeve(c,id,a,e,h,mirror){
 const src=sleeveRig[id],img=actorSheet(people[id]),unit=img.width/900
 // Underpaint the seam at extreme shoulder and elbow angles.
 c.save()
 c.lineCap='round'
 c.lineWidth=id===1?25:14
 c.strokeStyle=['#33143c','#652221','#8b5318'][id]
 c.beginPath();c.moveTo(...a);c.lineTo(...e);c.stroke()
 c.restore()
 function piece(i,from,to){
   const polygon=src[3][i],p=src[i],q=src[i+1]
   const direction=Math.atan2(from[0]-to[0],to[1]-from[1])
   const base=Math.atan2(p[0]-q[0],q[1]-p[1])
   c.save()
   c.translate(...from)
   c.rotate(direction)
   c.scale(mirror?-1:1,Math.hypot(to[0]-from[0],to[1]-from[1])/Math.hypot(q[0]-p[0],q[1]-p[1]))
   c.rotate(-base)
   c.translate(-p[0],-p[1])
   c.beginPath()
   for(let j=0;j<polygon.length;j+=2)c.lineTo(polygon[j],polygon[j+1])
   c.clip()
   c.drawImage(img,245*unit,75*unit,76*unit,117*unit,245,75,76,117)
   c.restore()
 }
 piece(0,a,e)
 piece(1,e,h)
}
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
 const drive=opts.drive??1
 const lean=opts.lean??.15
 // In front/back view the foot stroke carries the step. Keep the pelvis
 // over the direction of travel so shoulders and weapon stay steady.
 const rise=(side?2.6:1.15)*Math.cos((phase-.045)*4*Math.PI)
 const flight=(side?4.7:3.5)*drive*Math.sin(phase*4*Math.PI)+2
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
  // The supporting foot moves back at the same speed as the hips move
  // forward. Ease into the recovery arc, with the heel lifting first.
  const stance=mix(.55,.35)
  const v=Math.max(0,(u-stance)/(1-stance))
  const lift=moving?Math.sin(v*Math.PI):0
  const travel=moving?size*r.stride*(1+.49*runBlend):0
  const advance=travel*(stance*.5-u+v*v*(3-2*v))
  const src=mid+sign*r.stance
  const ax=sway+sign*(side?4:r.stance)
  const depth=back?-1:1
  const pitch=lift*mix(.48,.97)*(1-.9*v)-.12*advance/36
  const heel=lift*mix(14,32)*(1.36-.9*v)
  let bx,by,kx,ky
  if(side){
    const target=[advance+sign*4,r.boot-heel]
    ;[[kx,ky],[bx,by]]=solveLimb([ax,hip],target,r.knee-r.hip+3,r.boot-r.knee+4,1)
  }else{
    bx=sign*r.stance*(1-runBlend*.12)+sway*.5
    by=r.boot+depth*advance*.21-heel*(back?.72:.46)
    kx=ax+sign*(1+lift*mix(1,3))
    ky=hip+(r.knee-r.hip)+depth*advance*.08-lift*mix(6,12)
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
  const angle=side?mix(moving?.022:0,lean):-sway/(size*1.35)
  c.rotate(angle)
  const tank=id===1
  const headEnd=[84,78,87][id]
  function arm(sign){
    const near=sign>0
    const a=[sign*(side?(tank?5:1):tank?39:23), (tank?95:104)-r.hip]
    const l1=tank?36:29,l2=tank?39:28
    // Contralateral arm swing. The far arm passes behind the jacket and
    // the near one passes over it, never behind both legs.
    const reach=moving?Math.cos((phase+.09*runBlend)*Math.PI*2):0
    const swingAngle=-sign*reach*mix(.55,.78)
    const twist=side?swingAngle-mix(.26,.54):sign*(.20+runBlend*.13)
    const bend=side?mix(.51,1.20):sign*(-.12-.26*runBlend)
    const lift=side?1:1-(moving?mix(.25,.44)*(.5+.5*sign*swing*depthView):0)
    const e=[a[0]+Math.sin(twist)*l1,a[1]+Math.cos(twist)*l1*lift]
    const h=[e[0]+Math.sin(twist+bend)*l2,e[1]+Math.cos(twist+bend)*l2*lift]
    drawSleeve(c,id,a,e,h,near)
  }
  const depthView=back?-1:1
  if(side)arm(-1)
  // Draw only the jacket panel, keeping the arm and hand on their own layers.
  const chest=back?0:1,center=r.center[chest],half=tank?33:20
  const width=side?half*.9:half+3
  const h=r.hip-headEnd+10
  c.drawImage(img,(chest*225+center-half)*unit,(headEnd-3)*unit,2*half*unit,h*unit,
    -width,headEnd-3-r.hip,width*2,h)
  c.save()
  c.translate(0,headEnd-r.hip)
  c.rotate(-angle*.76)
  sprite(frame,cx-37,0,74,headEnd+4,-37,-headEnd)
  c.restore()
  if(!side)arm(-1)
  arm(1)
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
