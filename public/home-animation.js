// Home interactions. The rig uses joint coordinates in native apartment pixels.
// Sprite landmarks are measured on a normalized 720 x 240 atlas.
const homePose = (() => {
 const mix=(a,b,k)=>a+(b-a)*k
 const ease=(time,start,end)=>{
  const v=Math.max(0,Math.min(1,(time-start)/(end-start)))
  return v*v*(3-2*v)
 }
 const offset=(point,x,y,angle=0)=>[
   point[0]+x*Math.cos(angle)-y*Math.sin(angle),
   point[1]+x*Math.sin(angle)+y*Math.cos(angle)
 ]
 const blend=(a,b,q)=>[mix(a[0],b[0],q),mix(a[1],b[1],q)]
 const heads=[
   [[243,29,48,45],[417,31,53,43]],
   [[251,29,36,37],[445,29,36,38]],
   [[248,30,40,44],[429,30,46,43]]
 ]
 const jackets=[[249,73,39,55],[232,51,75,72],[249,73,40,55]]
 const legs=[[246,123,24,76],[231,119,38,90],[245,123,25,78]]
 const sleeves=[[232,82,21,39],[203,79,31,48],[238,82,18,40]]
 const glove=['#33263d','#4d3e3a','#413852']
 const cloth=['#341141','#601815','#644222']
 function draw(c,id,pet,u,t){
  const img=people[id], heavy=id===1
  if(!img.naturalWidth)return
  function part([x,y,w,h],point,angle,width,height){
   c.save()
   c.translate(...point)
   c.rotate(angle)
   c.drawImage(img,x*img.width/720,y*img.height/240,w*img.width/720,h*img.height/240,
     -width/2,-height/2,width,height)
   c.restore()
  }
  function line(a,b,width,color){
   c.strokeStyle=color;c.lineWidth=width;c.lineCap='round'
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  function oval(pos,w,h,col){
   c.fillStyle=col;c.beginPath();c.ellipse(...pos,w,h,0,0,7);c.fill()
  }
  function bone(sprite,a,b,w,base){
   line(a,b,w*.76+3,'#0b0815')
   line(a,b,w*.76,base)
   part(sprite,blend(a,b,.5),Math.atan2(a[0]-b[0],b[1]-a[1]),w,Math.hypot(a[0]-b[0],a[1]-b[1])+6)
  }
  const sit=ease(u,0,pet?650:1090)
  const lean=pet?0:ease(u,1150,1440)
  const tuck=pet?0:ease(u,1280,1620)
  const asleep=pet?0:ease(u,1600,1930)
  const stroke=pet?ease(u,620,960)*(1-ease(u,3040,3450)):0
  const sweep=Math.sin((u-950)*.008)
  const breathing=Math.sin(t*.0026)*asleep
  const bounce=pet?0:Math.sin(ease(u,1420,1750)*Math.PI)
  const hip=pet?[788-4*sit,506+27*sit]:[612+9*lean,310-5*sit-5*lean+6*bounce]
  const tilt=pet?-.42*sit-.08*sweep*stroke: .09*Math.sin(sit*Math.PI)-1.39*lean-.08*bounce
  const shoulder=offset(hip,0,-43-breathing*1.6,tilt)
  const neck=offset(shoulder,0,-7,tilt)
  const skull=offset(neck,0,-14,tilt)
  oval(pet?[784,577]:[612,378],pet?51:44,9,'rgba(3,3,15,'+(.72*(1-lean))+')')
  if(!pet)oval([614,314],52+53*lean,13,'rgba(4,4,16,'+(.65*sit)+')')
  function leg(side){
   const a=offset(hip,side*(heavy?16:10)*(1-tuck),side*8*tuck)
   const k=pet?blend([788+side*12,541],side<0?[748,536]:[762,571],sit):
     blend([612+side*(14+9*sit),346-24*sit],[656,291+side*11],tuck)
   const b=pet?blend([788+side*15,570],side<0?[744,566]:[796,571],sit):
     blend([612+side*(16+10*sit),371-14*sit],[683,299+side*10],tuck)
   const [x,y,w,h]=legs[id]
   bone([x,y,w,h*.48],a,k,w*.94,'#231932')
   bone([x,y+h*.45,w,h*.36],k,b,w*.9,'#19152b')
   const foot=offset(b,pet?-2:3*tuck,4-4*tuck)
   part([x,y+h*.73,w,h*.27],foot,pet&&side>0?-.85*sit:-tuck*1.05,w,heavy?23:19)
  }
  function arm(side){
   const a=offset(shoulder,side*(heavy?28:17)*(pet?1-sit*.74:1),3,tilt)
   const elbow=offset(a,side*8,24,tilt)
   let e=elbow,h=offset(elbow,side*2,19,tilt)
   if(pet){
    if(side===1){
     const reach=stroke
     e=blend(elbow,[735+6*sweep,506+3*sweep],reach)
     h=blend(blend(h,[746,525],sit),[698+14*sweep,512+3*sweep+Math.sin(u*.016)*2],reach)
    }else{
     e=blend(e,[741,505],sit)
     h=blend(h,[751,529],sit)
    }
   }else{
    h=blend(h,[612+side*22,314],sit)
    e=blend(e,side<0?[556,268]:[586,313],lean)
    h=blend(h,side<0?[543,281]:[608,302],lean)
   }
   bone(sleeves[id],a,e,heavy?29:19,cloth[id])
   bone(sleeves[id],e,h,heavy?24:15,cloth[id])
   oval(h,heavy?10:7,7,'#100d1c')
   oval(h,heavy?8:5,5,glove[id])
   line(offset(h,-3,-3),offset(h,2,-3),1.6,'#ad8096')
  }
  c.save()
  arm(-1)
  leg(-1)
  leg(1)
  const chest=blend(shoulder,hip,.51)
  line(neck,offset(hip,0,-12,tilt),heavy?49:29,'#151120')
  oval(hip,heavy?23:14,10,'#161221')
  part(jackets[id],chest,tilt,heavy?67:42,heavy?64:57)
  const width=heavy?23:14
  line(offset(hip,-width,0,tilt),offset(hip,width,0,tilt),6,'#160d1b')
  line(offset(hip,-width,-2,tilt),offset(hip,width,-2,tilt),2,'#483041')
  line(offset(hip,-3,0,tilt),offset(hip,3,0,tilt),4,'#675261')
  const angle=tilt+(pet?-.19*sit:-.09*lean)
  c.save()
  c.translate(...skull);c.rotate(angle)
  if(pet)c.scale(-1,1)
  const head=heads[id][+pet]
  part(head,[0,0],0,head[2]*.94,head[3]*.94)
  if(asleep&&id!==1){
   c.globalAlpha=asleep
   for(const x of (id===0?[-3,9]:[-6])){
    line([x-2,7],[x+2,7],4,'#b97465')
    line([x-2,7],[x,8],1.6,'#250f23')
    line([x,8],[x+3,7],1.6,'#250f23')
   }
  }
  c.restore()
  arm(1)
  c.font='bold 24px monospace'
  if(pet&&stroke){
   let phase=((u-620)%800)/800
   c.globalAlpha=stroke*Math.sin(phase*Math.PI)
   c.fillStyle='#ff72ac';c.fillText('♥',668+phase*6,493-phase*52)
  }
  if(asleep){
   for(let j=0;j<3;j++){
    const q=(t/2400+j/3)%1
    c.fillStyle='#bbffff';c.globalAlpha=asleep*Math.sin(q*Math.PI)
    c.font='bold '+Math.round(15+q*18)+'px monospace'
    c.fillText('z',524-q*22+5*Math.sin(q*7),263-59*q)
   }
  }
  c.restore()
 }
 return draw
})()
