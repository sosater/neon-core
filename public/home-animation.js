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
 const legs=[[246,123,24,76],[231,119,38,90],[245,123,25,78]]
 function draw(c,id,pet,u,t,bed=0,release=0){
  const img=actorSheet(people[id]), heavy=id===1
  if(!img)return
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
  function bone(sprite,a,b,w,base){
   line(a,b,w*.76+3,'#0b0815')
   line(a,b,w*.76,base)
   part(sprite,blend(a,b,.5),Math.atan2(a[0]-b[0],b[1]-a[1]),w,Math.hypot(a[0]-b[0],a[1]-b[1])+6)
  }
  const sit=ease(u,0,pet?650:1090)
  const lean=pet?0:ease(u,1150,1440)
  const tuck=pet?0:ease(u,1280,1620)
  const asleep=pet?0:ease(u,1600,1930)
  const stroke=pet?ease(u,620,960)*(1-ease(u,3040,3450))*(1-ease(release,0,1)):0
  const sweep=Math.sin((u-950)*.008)
  const breathing=Math.sin(t*.0026)*asleep
  const bounce=pet?0:Math.sin(ease(u,1420,1750)*Math.PI)
  // Settle nearer to the cat before reaching out. Both the approach and
  // the return use the same path so the seated poses never leave a ghost.
  const hip=pet?[788-23*sit,492+39*sit]:[612+5*lean,298+6*sit+3*lean+4*bounce]
  const tilt=pet?-.46*sit-.036*sweep*stroke: .09*Math.sin(sit*Math.PI)-1.46*lean-.04*bounce
  const shoulder=offset(hip,0,-53-breathing*1.6,tilt)
  const neck=offset(shoulder,0,-12,tilt)
  const skull=offset(neck,0,-23,tilt)
  function leg(side){
   const a=offset(hip,side*(heavy?16:10)*(1-tuck),side*8*tuck)
   const k=pet?blend([788+side*13,535],side<0?[731,533]:[760,568],sit):
     blend([612+side*(14+9*sit),341-17*sit],[655,307+side*9],tuck)
   const b=pet?blend([788+side*16,566],side<0?[731,565]:[796,565],sit):
     blend([612+side*(17+8*sit),371-14*sit],[689,310+side*9],tuck)
   const [x,y,w,h]=legs[id]
   bone([x,y,w,h*.48],a,k,w*.94,'#231932')
   bone([x,y+h*.45,w,h*.36],k,b,w*.9,'#19152b')
   const foot=offset(b,pet?-2:3*tuck,4-4*tuck)
   part([x,y+h*.73,w,h*.27],foot,pet&&side>0?-.85*sit:-tuck*1.05,w,heavy?23:19)
  }
  function arm(side){
   const a=offset(shoulder,side*(heavy?33:21)*(pet?1-sit*.81:1),3,tilt)
   const l1=heavy?35:29,l2=heavy?36:28
   const down=offset(a,side*8,l1+l2-2,tilt)
   const knee=side<0?[734,525]:[750,534]
   let wrist
   if(pet){
     wrist=blend(down,knee,sit)
     if(side>0)wrist=blend(wrist,[701+10*sweep,513+3*Math.sin(u*.016)],stroke)
   }else{
     const lap=blend(down,[612+side*20,316],sit)
     wrist=blend(lap,side<0?[537,303]:[612,307],lean)
   }
   const [elbow,hand]=solveLimb(a,wrist,l1,l2,pet?1:side)
   drawSleeve(c,id,a,elbow,hand,side>0)
  }
  c.save()
  arm(-1)
  leg(-1)
  leg(1)
  const chest=blend(shoulder,hip,.47)
  line(neck,offset(hip,0,-12,tilt),heavy?48:32,'#151120')
  const core=heavy?55:32
  const top=heavy?64:69
  part([270-core/2,top,core,130-top],chest,tilt,core*1.28,70)
  const width=heavy?28:20
  line(offset(hip,-width,0,tilt),offset(hip,width,0,tilt),6,'#160d1b')
  line(offset(hip,-width,-2,tilt),offset(hip,width,-2,tilt),2,'#483041')
  line(offset(hip,-3,0,tilt),offset(hip,3,0,tilt),4,'#675261')
  c.save()
  c.translate(...skull)
  c.rotate(tilt+(pet?.28*sit:-.09*lean))
  if(pet)c.scale(-1,1)
  const end=[68,62,70][id]
  const center=pet?540+.8*walkRig[id].center[2]:180+.8*walkRig[id].center[1]
  part([center-30,24,60,end-24],[0,0],0,70,(end-24)*1.17)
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
    c.save()
    if(bed===1){
     c.translate(531-q*45,270-17*q)
     c.rotate(-1.52)
    }else c.translate(524-q*22+5*Math.sin(q*7),263-59*q)
    c.fillText('z',0,0)
    c.restore()
   }
  }
  c.restore()
 }
 return draw
})()
