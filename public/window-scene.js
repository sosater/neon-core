// The window art is framed at 1440 × 655. Local joints below are measured
// from the near pane (625,60), independently of the phone's aspect ratio.
function windowScene(c,art,w,h,time,ease){
 if(!art.width)return
 const rise=ease(.18,1.04,time),release=ease(1.86,2.77,time)
 const drag=ease(.98,1.66,time)-ease(1.86,2.42,time)
 const breath=ease(.84,1.8,time)-ease(2.06,3.55,time)
 const dip=4*breath
 const track=ease(0,3.85,time)
 const pan=ease(3.43,4.52,time)
 const scale=Math.max(w/1440,h/655)*(1+.59*track+pan*.32)
 const centerX=720+18*track+pan*415
 const centerY=327-77*track
 c.save()
 c.translate(w/2,h/2)
 c.scale(scale,scale)
 c.translate(625-centerX,60-centerY)
 c.imageSmoothingEnabled=false
 c.drawImage(art,-625,-60,1440,655)
 function path(points){
   c.beginPath()
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.closePath()
 }
 function polygon(points,color){
   path(points);c.fillStyle=color;c.fill()
 }
 function layer(mask){
   c.save();path(mask);c.clip();c.drawImage(art,-625,-60,1440,655);c.restore()
 }
 // Rebuild occluded wall and collar behind the moving head and forearm.
 c.save()
 path([30,13,158,13,166,135,138,143,109,166,79,163,75,179,54,205,51,255,31,252])
 c.clip()
 const sx=art.width/1440,sy=art.height/655
 c.drawImage(art,806*sx,73*sy,71*sx,186*sy,29,13,138,190)
 c.fillStyle='#0c1123';c.fillRect(29,200,30,57)
 c.restore()
 polygon([73,176,77,157,107,149,136,146,132,174,119,189,102,182],'#100b20')
 polygon([105,144,133,145,132,168,139,172,129,181,113,179,108,170],'#9c5362')
 polygon([108,168,138,172,130,181,114,180],'#dc9577')
 c.save()
 c.translate(244,0);c.scale(-1,1)
 layer([142,145,164,143,174,166,193,189,205,252,179,262,155,234,141,219,129,196])
 c.restore()
 // A slight chin lift during the draw; the head rotates about the neck.
 c.save()
 c.translate(118,153-dip)
 c.rotate(.042*(1-rise)-.065*breath+.035*release)
 c.translate(-118,-153)
 layer([71,137,59,132,67,109,52,105,65,84,60,78,79,62,75,50,102,44,125,43,143,53,162,94,160,119,141,148,125,158,114,155,111,146,99,145,95,134,84,143,76,144])
 const blink=time>.54&&time<.64||time>1.45&&time<1.71||time>3.01&&time<3.12
 if(blink){
   polygon([121,119,144,116,140,126,124,126],'#c47a6a')
   polygon([121,119,137,120,144,117,139,123,125,123],'#291128')
   c.fillStyle='#341732';c.fillRect(101,121,9,4)
 }
 if(time>2.23&&time<2.96){
   c.fillStyle='#532034';c.fillRect(113,145,8,4)
   c.fillStyle='#ee9580';c.fillRect(114,149,6,2)
 }
 c.restore()
 // The wrist follows a constant-radius arc. Fingers counter-rotate so the
 // cigarette stays between them instead of spinning with the sleeve.
 const down=1-rise+release
 const ex=62+8*down,ey=250+3*down-dip*.45
 const angle=-1.24*down
 const wx=ex+25*Math.cos(angle)+61*Math.sin(angle)
 const wy=ey+25*Math.sin(angle)-61*Math.cos(angle)-dip*.55
 c.save()
 c.translate(ex,ey);c.rotate(angle);c.translate(-62,-250)
 layer([43,230,54,208,65,201,69,186,89,187,97,197,92,210,96,217,88,238,84,258,70,270,54,269,41,256])
 c.restore()
 c.save()
 c.translate(wx,wy);c.rotate(-.27*down);c.translate(-87,-189)
 layer([79,189,81,165,87,156,107,146,113,147,111,151,98,160,109,164,109,175,102,172,96,180,92,190])
 c.fillStyle='#28111f';c.fillRect(76,146,24,5)
 c.fillStyle='#e3c9b9';c.fillRect(80,147,18,3)
 c.fillStyle='#e75422';c.fillRect(76,146,5,5)
 c.fillStyle=drag>.35?'#fffecd':'#ffb13e';c.fillRect(77,146,3,4)
 c.globalCompositeOperation='lighter'
 const fire=c.createRadialGradient(78,148,1,78,148,9+drag*34)
 fire.addColorStop(0,'rgba(255,87,13,'+(.34+.6*drag)+')')
 fire.addColorStop(1,'#ff401000')
 c.fillStyle=fire;c.fillRect(32,102,92,92)
 c.restore()
 // Smoke trails drift upwards from the ember and expand out of the mouth.
 const emberX=wx-9*Math.cos(.27*down)-41*Math.sin(.27*down)
 const emberY=wy+9*Math.sin(.27*down)-41*Math.cos(.27*down)
 for(let i=0;i<44;i++){
   const u=(time*.65+i/44)%1
   const x=emberX-u*33+Math.sin(14*u-time*4)*u*13
   c.fillStyle='rgba(190,205,244,'+(.36*(1-u)*(1-.76*drag))+')'
   c.fillRect(Math.round(x/2)*2,Math.round((emberY-128*u)/2)*2,3+u*7,4)
 }
 for(let i=0;i<135;i++){
   const age=time-2.27-(i%29)*.023
   if(age<=0||age>1.65)continue
   const spread=6+age*29
   const x=113-95*age+Math.sin(i*9+age*3)*spread
   const y=145-49*age*age+Math.cos(i*7+age*5)*spread*.65
   c.fillStyle='rgba(181,205,239,'+(.18*(1-age/1.65))+')'
   c.fillRect(3*Math.round(x/3),3*Math.round(y/3),4+age*13,3+age*7)
 }
 // The rain is on the outside of the glass, in front of the sprite.
 c.fillStyle='#afbbee6b'
 for(let i=0;i<95;i++){
   const x=(i*127%1080)-468
   const y=(i*101+time*(160+i%9*47))%406
   c.fillRect(Math.floor(x),Math.floor(y),2,3+i%13)
 }
 c.restore()
 // Cross the vertical mullion into a reverse view of the same window.
 if(pan>0){
   const edge=w*(1.12-1.42*pan)
   c.save()
   c.clearRect(edge,0,w*1.5,h)
   const frame=c.createLinearGradient(edge-w*.118,0,edge,0)
   frame.addColorStop(0,'#1ce6ff00');frame.addColorStop(.17,'#26c6f099')
   frame.addColorStop(.21,'#120e24');frame.addColorStop(.9,'#040418')
   frame.addColorStop(.93,'#612775');frame.addColorStop(1,'#08081d')
   c.fillStyle=frame;c.fillRect(edge-w*.118,0,w*.118+1,h)
   c.restore()
 }
}
