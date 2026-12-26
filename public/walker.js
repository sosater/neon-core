// Joint anchors measured in a 225 x 300 reference cell of each character atlas.
// The same articulated rig works in the apartment and the street at any scale.
const walkRig = [
 {center:[123,112,101], crown:40, hip:160, knee:201, boot:229, ground:251, stance:16, width:31, sideBoot:121, bootWidth:38, arm:24, stride:.74},
 {center:[119,112,111], crown:36, hip:165, knee:201, boot:230, ground:260, stance:22, width:43, sideBoot:132, bootWidth:54, arm:38, stride:.64},
 {center:[121,112,106], crown:38, hip:161, knee:201, boot:230, ground:253, stance:16, width:31, sideBoot:121, bootWidth:44, arm:22, stride:.77}
]
function drawWalker(c,id,x,y,height,face,distance,moving,t,armed=false,sprinting=false) {
 const img=people[id],r=walkRig[id]
 if(!img?.naturalWidth)return
 const side=face>1, back=face===0
 const frame=side?3:face, cx=r.center[Math.min(face,2)], mid=r.center[+!back]
 const size=r.ground-r.crown, scale=height/size
 const phase=distance/(height*r.stride)%1
 const swing=moving?Math.cos(phase*Math.PI*2):0
 const run=moving&&sprinting
 const bounce=run?7*Math.sin(phase*4*Math.PI)-3:
   moving?4*Math.cos(phase*4*Math.PI):1.2*Math.sin(t*.0028)
 const sway=side?0:3*swing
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
  const stance=run?.35:.5
  const returning=u>stance
  const v=returning?(u-stance)/(1-stance):0
  // Stance travels linearly relative to the body, cancelling world movement.
  const stride=moving?(returning?-Math.cos(v*Math.PI):1-u*2/stance):0
  const lift=moving?Math.sin(v*Math.PI):0
  const src=mid+sign*r.stance
  const ax=sway+sign*(side?4:r.stance)
  // Shorter ground contact, heel kick and flight between footfalls.
  const kick=run?Math.sin(v*Math.PI)**2:0
  const reach=run?stride*.22-.105*Math.sin(v*2*Math.PI):stride*.25
  const bx=side?reach*size*r.stride+sign*5:sign*r.stance
  const by=side?r.boot-16*lift-22*kick:r.boot+(back?-1:1)*stride*8-lift*12-13*kick
  const bend=side?5+lift*17+kick*14:sign*(1+lift*2)
  const kx=(ax+bx)/2+bend
  const ky=hip+(by-hip)*(r.knee-r.hip)/(r.boot-r.hip)-lift*4+kick*9
  // Knee and ankle each have their own pivot, including the toe-off.
  segment(src,r.hip,r.knee,ax,hip,kx,ky)
  segment(src,r.knee,r.boot,kx,ky,bx,by)
  c.save()
  c.translate(bx,by)
  if(side){
   c.rotate(lift*.46-stride*.12+kick*.46)
   sprite(3,r.sideBoot-14,r.boot-6,r.bootWidth,r.ground-r.boot+7,-14,-6)
  }else sprite(+!back,src-r.width/2,r.boot-6,r.width,r.ground-r.boot+7,-r.width/2,-6)
  c.restore()
 }
 function upper(){
  c.save()
  c.translate(sway,hip)
  c.rotate(side?(run?.165:moving?.046:0):swing*(run?.061:.024))
  const bottom=r.hip+7
  const core=side?(id===1?52:26):r.arm
  const end=id===1?188:178
  const hasDeck=id===0&&armed
  // Full head above the collar. In combat mask out the handheld cyberdeck.
  sprite(frame,0,0,225,84,-cx,-r.hip)
  c.save()
  if(hasDeck&&side){
    c.beginPath()
    c.moveTo(-80,84-r.hip);c.lineTo(30,84-r.hip)
    c.lineTo(18,122-r.hip);c.lineTo(26,140-r.hip)
    c.lineTo(20,155-r.hip);c.lineTo(-80,175-r.hip)
    c.closePath();c.clip()
  }
  const right=hasDeck&&!side?0:core
  const left=side?-(id===1?41:22):-core
  // Four pixels under each sleeve keep the shoulder attached at full swing.
  sprite(frame,cx+left-5,84,right-left+5+(hasDeck&&!side?0:4),bottom-84,left-5,84-r.hip)
  if(hasDeck&&!side){
   c.save();c.scale(-1,1)
   sprite(frame,cx+left-5,84,-left+5,bottom-84,left-5,84-r.hip)
   c.restore()
  }
  for(const sign of [-1,1]){
   const mirror=hasDeck&&!side&&sign>0
   const dir=mirror?-1:sign
   const boundary=dir<0?left:right
   const l=dir<0?0:cx+boundary
   const w=dir<0?cx+boundary:225-l
   c.save()
   if(mirror)c.scale(-1,1)
   c.translate(boundary,103-r.hip)
   c.rotate(side?(sign<0?swing*(run?.29:.086):0):swing*(run?.085:.033))
   const low=side&&sign===1&&id===0?153:end
   sprite(frame,l,84,w,low-84,dir<0?-w:0,-19+sign*swing*1.6)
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
 upper()
 c.restore()
}
