// NEON CORE. Shared pixel grid for the approved sheets and live poses.
// Coordinates use the foot anchor. One pixel here is one source texel.
const actorArt=(()=>{
const W=256,H=192,X=116,Y=173,R=Math.PI/180
const round=Math.round, sin=a=>Math.sin(a*R),cos=a=>Math.cos(a*R)
const plus=([x,y],a,b)=>[x+a,y+b], vec=(a,l)=>[l*cos(a),l*sin(a)], ray=(p,a,l)=>plus(p,...vec(a,l))
const ang=([x,y],[u,v])=>Math.atan2(v-y,u-x)/R
const lerp=(a,b,t)=>a+(b-a)*t,mid=(p,q,t=.5)=>p.map((x,i)=>lerp(x,q[i],t))
const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
const rgb=(s)=>{const n=parseInt(s,16);return (0xff000000|(n&255)<<16|(n&65280)|n>>16)>>>0}
const pal=s=>s.split(' ').map(rgb)
const [K,black,deep,shade,slate,dust,mist,white,rose,hot,ice,ice2,steel,gold,scarlet]=pal('0a0817 110c21 1c182f 30283f 49415b 71627f a99abb fff3e1 b41667 f72b94 24d9ed 9efaf6 387aa9 eaa04a ff3848')
const coal=pal('0f0b1c 1a1428 292239 40354f 5e4d6e 837594')
const metal=pal('151022 27213e 423854 67597e 9689b0 c5bade')
const blue=pal('0e1128 181e36 272e4e 394664 5e6a8b 8796ad')
const violet=pal('191128 2b1d3d 48365e 674e80 83649e c394ce')
const grey=pal('101020 19192c 2b2b47 404467 5c6381 959abb')
const skin=pal('3a1629 713340 a75655 d07a69 e89880 ffb598')
const tan=pal('321126 5f283c 8c4042 b05e56 cf7866 eb9d7c')
const amber=pal('3c1321 772121 b83d1b e95d1b ff932c ffcc54')
const pink=pal('380c2b 630e40 911452 c82670 ed3d85 ff66a3')
const wine=pal('290d24 4a102b 75193e 962449 bd3764 eb5383')
const yellow=pal('4c2023 7f3b1a b0631c dd9126 f9bc35 ffe173')
const roster=[
 ['Нетраннер','hero',0,pink,coal,ice,0,1.00,1.0,35,0],
 ['Танк','hero',1,wine,coal,gold,2,1.15,.84,30,1],
 ['Стрелок','hero',2,yellow,coal,ice,3,1.02,1.03,32,2],
 ['Тигры · Ветеран','tiger',3,amber,coal,gold,1,1.00,1.02,35,3],
 ['Полиция · Офицер','police',6,blue,grey,ice,0,1.0,.95,34,4],
 ['МаксТак · Ветеран','maxtac',9,grey,grey,scarlet,3,1.09,.92,34,5],
 ['Тигры · Разведчица','tiger',4,amber,coal,ice,1,.98,1.09,36,6],
 ['Тигры · Штурмовик','tiger',5,amber,coal,gold,2,1.07,.90,35,7],
 ['Полиция · Патрульная','police',7,blue,blue,ice,0,.98,1.0,34,8],
 ['Полиция · Спецотряд','police',8,blue,grey,ice,2,1.05,.94,34,9],
 ['МаксТак · Перехватчик','maxtac',10,grey,grey,ice,3,1.05,1.04,36,10],
 ['МаксТак · Тяжёлый','maxtac',11,violet,grey,scarlet,3,1.12,.87,34,11],
].map(([name,type,head,j,p,a,gun,height,rate,h,id])=>({name,type,head,j,p,a,gun,height,rate,h,id,
 tank:id===1, girl:[0,2,6,8].includes(id), heavy:[1,5,7,9,11].includes(id), armor:[5,7,9,10,11].includes(id), tiger:type==='tiger', cop:type==='police', spec:type==='maxtac'}))
let out,T,u,heads
function tr(x,y){return [T[0]*x+T[2]*y+T[4],T[1]*x+T[3]*y+T[5]]}
function group([x,y],a,fn,s=1,t=s){
 const prev=T,[i,j,k,l]=prev,c=cos(a),b=sin(a)
 T=[(i*c+k*b)*s,(j*c+l*b)*s,(k*c-i*b)*t,(l*c-j*b)*t,...tr(x,y)]
 fn();T=prev
}
function dot(c,x,y){const [a,b]=tr(x,y),i=round(a),j=round(b);if(i>=0&&i<W&&j>=0&&j<H)out[i+j*W]=c}
function P(c,...ps){
 const v=[];let min=H,max=0
 for(let i=0;i<ps.length;i+=2){const [x,y]=tr(ps[i],ps[i+1]);v.push([x,y]);min=Math.min(min,y);max=Math.max(max,y)}
 for(let y=Math.max(0,Math.ceil(min));y<=Math.min(H-1,max);y++){
  const xs=[]
  for(let i=0,j=v.length-1;i<v.length;j=i++){
   const [x0,y0]=v[i],[x1,y1]=v[j]
   if(y0<=y&&y1>y||y1<=y&&y0>y)xs.push(round(x0+(x1-x0)*(y-y0)/(y1-y0)))
  }
  xs.sort((a,b)=>a-b)
  for(let i=1;i<xs.length;i+=2)if(xs[i]>0&&xs[i-1]<W)out.fill(c,y*W+Math.max(0,xs[i-1]),y*W+Math.min(W,Math.max(xs[i-1]+1,xs[i])))
 }
}
function B(c,x,y,w=1,h=1){if(w===1&&h===1)dot(c,x,y);else P(c,x,y,x+w,y,x+w,y+h,x,y+h)}
function L(c,d,...ps){
 for(let i=2;i<ps.length;i+=2){
  const [x,y]=tr(ps[i-2],ps[i-1]),[a,b]=tr(ps[i],ps[i+1]),n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))))
  for(let j=0;j<=n;j++){
   const X=round(lerp(x,a,j/n)-.5*(d-1)),Y=round(lerp(y,b,j/n)-.5*(d-1))
   for(let p=Y;p<Y+d;p++)if(p>=0&&p<H&&X>=0&&X+d<=W)out.fill(c,p*W+X,p*W+X+d)
  }
 }
}
function box(x,y,w,h,cl,lit=3){
 P(K,x+2,y,x+w-1,y,x+w,y+2,x+w,y+h-1,x+w-2,y+h,x,y+h,x,y+2)
 B(cl[lit-2],x+1,y+1,w-2,h-3)
 P(cl[lit-1],x+1,y+2,x+w-2,y+2,x+w-2,y+h*.54,x+2,y+h*.67)
 L(cl[lit],1,x+1,y+2,x+2,y+1,x+w-3,y+1)
 B(K,x+2,y+h*.56,w-4,1)
 B(cl[lit],x+w*.5,y+h*.56,2,1)
}
function bone(a,b,fn){const n=len(a,b);group(a,ang(a,b)-90,()=>fn(n))}

function setHeads(data){
 const sizes=[[[34,35],[31,35],[30,35]],[[26,30],[25,30],[25,30]],[[36,34],[35,34],[34,34]],[[40,35],[33,35],[33,35]],[[31,34],[31,34],[30,34]],[[36,34],[32,34],[32,34]],[[36,36],[28,36],[23,36]],[[37,35],[35,35],[35,35]],[[32,34],[29,34],[30,34]],[[35,34],[33,34],[33,34]],[[33,36],[32,36],[31,36]],[[36,34],[34,34],[34,34]]]
 heads=sizes.map((row,id)=>row.map(([w,h],col)=>{
  const a=new Uint32Array(w*h)
  for(let y=0;y<h;y++){
   const k=(id*48+y)*144+col*48
   a.set(data.subarray(k,k+w),y*w)
  }
  return {a,w,h}
 }))
}
function face(p,angle,wind=0,view=0){
 const {w,h,a}=heads[u.id][view], [cx,cy]=tr(...p)
 const ax=w*(view?.5:[.36,.41,.46,.43,.42,.45,.51,.45,.46,.44,.47,.47][u.id]),ay=h*.86
 const ca=cos(angle),sa=sin(angle)
 for(let y=Math.max(0,round(cy)-h-10);y<=Math.min(H-1,round(cy)+h+10);y++)for(let x=Math.max(0,round(cx)-w-10);x<=Math.min(W-1,round(cx)+w+10);x++){
  const i=round((x-cx)*ca+(y-cy)*sa+ax),j=round((y-cy)*ca-(x-cx)*sa+ay)
  if(i<0||i>=w||j<0||j>=h)continue
  if(a[i+w*j])out[y*W+x]=a[i+j*w]
 }
 if(!view&&(u.id===0||u.id===6))group(p,angle,()=>{
  const col=u.id===0?pink:amber
  const x=u.id===0?-6:-12
  P(col[2],x+6,-21,x-7-wind,-20,x+4,-25)
  L(col[4],1,x+4,-24,x-5-wind,-21)
  P(col[3],x+4,-25,x-2-wind,-26,x+8,-27)
  B(col[5],x-2-wind,-22,3,1)
 })
}
function shoe(pt,a,back){
 group(pt,a,()=>{
 const f=back?[K,black,deep,shade,slate]:coal
 P(K,-7,-9,5,-10,7,0,11,3,18,4,20,7,20,11,-8,11,-8,2)
 P(f[2],-5,-8,4,-8,5,0,10,5,17,6,18,8,-6,8,-6,1)
 P(f[1],-5,-1,2,-2,7,6,14,7,-6,7)
 P(f[3],-5,0,-1,-1,1,3,-6,4)
 L(K,2,-6,-5,4,-6)
 L(f[4],1,-5,-6,3,-7)
 L(K,2,-2,-1,6,-2);L(f[3],1,1,0,6,-1);L(K,1,1,3,7,1)
 L(f[3],1,8,4,13,4,17,6)
 B(f[1],-7,9,6,1);B(f[1],5,9,13,1)
 if(u.heavy||u.cop){B(metal[3],-3,-4,4,2);L(slate,1,10,6,16,6)}
 if(!back)L(ice,1,13,4,18,5,19,7)
 else L(rose,1,-7,4,-7,8)
 })
}
function leg(root,knee,ankle,tilt,back,vertical=false){
 const f=back?[K,u.p[0],u.p[1],u.p[2],u.p[3],u.p[4]]:u.p
 const r=u.tank?15:u.heavy?13:u.girl?9:11
 bone(knee,ankle,n=>{
  const w=r*.76
  P(K,-w-2,-7,w,-7,w+2,1,w-1,6,w,13,w-3,n-5,6,n,-6,n,-7,n-6,-w-2,n-13,-w-1,6)
  P(f[2],-w,0,w,0,w-2,8,w-1,12,4,n-5,-5,n-3,-w,n-14)
  P(f[1],-w,0,w-1,1,-w+1,9,1,7,-w+2,13,3,12,-5,n-5,-w,n-14)
  P(f[3],w-1,6,w-3,13,0,16,w-4,12,0,11)
  if(u.heavy||u.cop){
   box(-6,7,13,n-12,back?coal:metal,3);B(K,-6,11,12,2)
   B(metal[2],-4,15,7,2);L(slate,1,-4,n-9,3,n-9)
  }else{
   L(K,2,-5,n-10,5,n-12);L(f[4],1,-4,n-12,1,n-13)
  }
  if(!back)L(f[4],1,w-1,4,w-2,8)
 })
 bone(root,knee,n=>{
  P(K,-r,-7,r,-8,r+2,2,r,12,r,16,r-3,n-6,r-1,n-4,r-2,n+5,0,n+8,-r,n+4,-r-3,n-1,-r,n-7,-r-2,11)
  P(f[2],-r+1,-4,r-1,-4,r,5,r-3,17,r-4,n-6,r-3,n,-5,n+6,-r,n-1,-r+2,n-9,-r,12)
  P(f[1],-r,-3,r,0,r-2,4,-2,4,-7,11,2,9,-r+3,18,-2,17,-r+1,n-6,-r,n-1,-r+3,n-10,-r,10)
  P(f[3],3,8,r-1,5,r-3,16,1,20,5,15,0,17)
  P(K,-r+1,n-6,5,n-13,-1,n-7,5,n-7,-6,n-3,-3,n+1)
  L(f[3],1,-r,n-8,-r+5,n-12,-r+11,n-13)
  P(f[3],0,n-5,r-3,n-11,r-5,n-6,r-1,n-3,3,n-4)
  L(f[3],1,r-2,7,r-3,14,r-6,16)
  if(u.girl){
   // Fitted leggings, contrast side panel and a low-profile thigh strap.
   const piping=u.cop?steel:u.j[3]
   P(f[2],-r+1,4,0,9,-1,n-8,-r+2,n-2,-r+1,16)
   L(f[3],1,-r+3,9,-r+3,n-13,-r+6,n-10)
   B(K,-r+1,9,2*r-1,4)
   if(!back){
    L(piping,1,-r+1,4,-r+1,n-11,-r+3,n-6)
    box(-r,9,10,12,coal,3);B(metal[4],-r+3,14,4,1)
    if(u.id===6||u.id===2)B(piping,-r+1,22,10,1)
   }
  }else if(!back){
   B(K,-r,10,2*r,4);B(f[3],-r,10,r+2,1)
   box(-r-3,2,r+6,17,u.armor?metal:coal,4)
   B(f[1],-r,12,3,5);B(f[1],-r+5,12,4,5)
   B(metal[3],-r+1,7,2,2)
   if(u.spec||u.tank){box(-r-3,19,r+4,10,metal,3)}
   if(u.id===0||u.id===2)L(rose,1,-r-2,4,-r-3,12)
  }
 })
 if(u.armor||u.tank||u.cop||!back&&u.id===2)group(knee,tilt*.3,()=>{
   const r=u.heavy?9:u.girl?5:6
   P(K,-r,-7,2,-10,r,-8,r+2,-4,r+1,6,r-3,9,-r,5)
   P(back?deep:metal[2],-r+2,-5,3,-8,r-1,-6,r,4,r-3,7,-r+1,4)
   P(back?black:metal[1],-r+2,-2,r-4,-3,r-4,5,-r+2,4)
   L(back?slate:metal[4],1,-r+3,-6,2,-8,r-2,-6)
   B(back?deep:slate,-r+3,1,3,1)
   if(back)L(ice,1,r,-4,r,2)
 })
 if(!vertical)shoe(ankle,tilt,back)
}
function body(pt,a){
 const {j,p,heavy,tank,armor,tiger,spec,cop,id,girl}=u,r=tank?25:heavy?21:girl?14:16
 const f=armor?u.spec?violet:grey:coal
 group(pt,a,()=>{
  // The cut ends inside the waistband. No extruded corners during a sprint.
  P(K,-r-3,-36,-r+6,-45,1,-47,13,-44,r+3,-39,r+4,-28,r-1,-13,r+1,-2,9,3,-r+2,1,-r-1,-5,-r-1,-13,-r-4,-23)
  P(j[1],-r,-36,0,-45,r-1,-40,r+1,-26,11,-3,-r+3,-2,-r+1,-6,-r+1,-8)
  P(j[3],-r,-36,-3,-43,3,-34,-2,-18,-r+2,-7,-r+1,-10,-r+2,-14)
  P(j[3],8,-41,r,-38,r+1,-31,r-3,-14,r-1,-4,r-7,-3)
  L(j[4],2,-r+1,-37,-r+10,-44,-1,-45)
  L(j[4],1,r-4,-37,r,-33,r,-28)
  P(K,-10,-40,9,-43,r-4,-34,r-4,-20,11,0,-11,0,-7,-13,-10,-27)
  P(f[2],-7,-35,7,-38,r-6,-30,r-7,-17,9,-5,-7,-5,-2,-17)
  P(f[1],-4,-30,4,-34,5,-25,r-6,-24,5,-21,-1,-14,6,-12,-6,-7)
  L(f[3],1,2,-27,9,-27,r-6,-29)
  L(K,2,-4,-18,8,-18,12,-20)
  if(armor||tank||cop){
   P(K,-r+5,-36,0,-39,r-4,-33,r-2,-24,r-6,-5,-r+4,-7)
   P(f[2],-r+7,-34,2,-36,r-6,-32,r-4,-25,r-7,-8,-r+6,-10)
   P(f[3],-r+7,-31,1,-34,r-7,-31,r-8,-27,7,-24,-r+7,-26)
   B(K,-r+5,-24,2*r-10,2)
   L(f[4],1,-3,-34,2,-34,r-7,-31)
   for(let x=-7;x<r-9;x+=8)box(x,-21,8,14,coal,3)
   if(!tank)B(u.a,1,-30,8,2)
   if(spec||cop)for(let k=0;k<3;k++)B(K,-5+k*3,-31,2,4)
  }else if(tiger){
   L(K,5,-3,-35,9,-6);L(gold,1,-4,-35,8,-6)
  }else{
   P(j[2],-r,-25,-7,-26,-5,-21,-7,-12,-5,-5,-r+1,-5)
   P(j[4],-r+1,-10,-7,-16,-r+2,-12,-r+1,-8,-r,-9)
   P(j[2],r-3,-17,8,-14,r-5,-10,r,-11)
   L(j[4],1,r-4,-9,r-1,-6,r-1,-2)
   L(K,2,-6,-29,-3,-26,-5,-11,-6,-6)
  }
  if(girl){
   // Cropped bolero, moto jacket, striped vest and belted patrol tunic.
   const edge=id===0?hot:id===2?yellow[5]:id===6?amber[4]:ice
   const hem=id===0?-20:id===2?-17:id===6?-24:-12
   P(K,-15,-35,-5,-39,8,-36,16,-32,17,-25,11,-18,10,-8,14,-4,-14,-4,-11,-15)
   P(coal[2],-9,-34,7,-34,14,-30,14,-25,8,-18,9,-8,-11,-8,-9,-18)
   P(coal[1],-9,-27,10,-22,5,-19,8,-10,-10,-9)
   L(slate,1,6,-32,11,-28,11,-24,6,-21,6,-10)
   P(j[2],-17,-35,-9,-41,1,-38,3,-30,-2,hem,-13,hem-1)
   P(j[3],-14,-35,-10,-39,-4,-33,1,-31,-4,hem-3,-12,hem-3)
   L(j[4],2,-14,-34,-10,-27,-3,hem-3)
   L(edge,1,-14,hem-1,-4,hem,-1,hem-2)
   L(j[3],2,10,-35,15,-32,16,-26,13,-21)
   L(edge,1,11,-35,16,-31,17,-26)
   if(id===0||id===6){
    B(skin[1],-10,-13,19,5)
    P(skin[3],-4,-13,7,-13,9,-9,4,-8)
    L(black,2,-10,-14,8,-14)
    B(edge,-12,-15,2,3)
   }
   if(id===2){
    L(j[4],1,-8,-34,-5,-31,-6,-20)
    L(deep,2,-11,-32,-9,-24)
    B(gold,6,-19,2,3)
   }
   if(cop){B(blue[3],-6,-30,13,16);B(ice,4,-29,2,2);B(gold,2,-26,3,3);B(blue[1],-8,-20,12,2)}
  }
  // Belt, holster and computer
  P(K,-14,-8,14,-7,14,6,6,10,-10,8,-15,4)
  B(coal[2],-13,-6,25,5)
  for(let i=-12;i<=10;i+=6){B(K,i,-7,3,7);B(slate,i+1,-6,1,4)}
  B(K,1,-7,10,7);B(metal[3],2,-6,8,5);B(black,3,-5,6,3);B(tank?gold:slate,5,-4,3,1)
  group([id===0?-11:girl?-9:-r+5,-3],3,()=>{
   if(id===0){
    box(-8,-4,19,15,metal,4);B(black,-6,-2,15,10)
    for(let i=0;i<3;i++){L(i===1?ice2:ice,2,-1+i*3,0,-2+i*3,5)}
    L(rose,2,-5,-3,-10,-1,-11,5,-8,6)
   }else{
    box(-5,-4,13,12,coal,4)
    if(u.armor||tank)box(7,-3,8,10,metal,3)
    if(id===2||tiger)B(hot,-3,-1,2,5)
   }
  })
  // Standing jacket collar and neck
  const neck=u.armor?coal:id===1?tan:skin
  P(K,-9,-41,1,-57,11,-51,9,-38,3,-34,-6,-36)
  P(neck[2],-6,-42,0,-53,8,-49,7,-40,3,-37)
  P(neck[1],-5,-43,6,-48,5,-39,1,-40)
  P(K,-r+2,-41,-r+6,-49,-7,-52,1,-44,-1,-33,-8,-26)
  P(j[2],-r+4,-41,-r+7,-48,-8,-50,-1,-44,-3,-35,-8,-31)
  P(j[1],-r+7,-46,-8,-49,-3,-44,-4,-37)
  L(j[4],1,-r+5,-44,-r+7,-48,-9,-50,-6,-49)
  if(id===2)B(black,-12,-45,3,5)
  if(tank||armor)P(j[1],10,-38,14,-47,r+1,-43,11,-33)
 })
}
function sleeve(a,b,far){
 const {j,id,tank,heavy,tiger,armor,cop}=u,r=tank?14:heavy?11:u.girl?7:8
 const f=far?[K,j[0],j[1],j[2],j[3],j[4]]:j
 bone(a,b,n=>{
   P(K,-r,-2,-r+4,-8,3,-r+1,r,-6,r+2,2,r-1,12,r+1,n-7,r-1,n+1,-r+1,n+3,-r-2,n-6,-r,n-11,-r-3,7)
   P(f[2],-r+2,-3,-r+4,-7,4,-r+4,r-2,-5,r,2,r-3,11,r-1,n-6,r-3,n,-r+3,n+1,-r,n-5,-r+1,n-11,-r-1,7)
   P(f[1],r,-1,r-4,9,r-1,n-6,r-2,n,-r+4,n,-4,n-5,3,n-7,-2,n-9,3,n-13,-3,n-18)
   P(f[3],-r,-1,1,-6,4,-4,3,0,-3,6,1,10,-r,8,-r-1,5)
   P(f[3],-r+1,n-8,3,n-13,-3,n-9,1,n-7,-r+4,n-6,-r+3,n-2)
   L(f[4],1,-r+1,-2,-r+3,-5,0,-r+4)
   L(K,1,-r+1,n-10,-r+5,n-13,1,n-11)
   if(!far&&tiger){
    for(let i=0;i<3;i++)P(K,-r,-1+i*6,1,2+i*5,-r+1,3+i*6)
   }
   if(u.girl){
    L(f[4],1,-r,2,-r+2,-4,-1,-6)
    L(K,2,-r+1,n-5,r-2,n-6)
    L(f[4],1,-r+1,n-6,r-3,n-7)
    if(id===0){B(K,-5,2,5,7);B(ice,-4,3,1,4);B(ice,-2,3,1,3)}
    if(id===8)L(gold,1,-5,8,0,10,4,8)
   }
   if(!far&&(id===2||cop)){
    B(K,-r+3,-3,9,8);B(cop?steel:wine[2],-r+4,-2,7,5)
    L(cop?ice:wine[4],1,-r+4,0,-r+2+4,1,-r+9,0)
   }
   if(armor||tank){
    const c=tiger?amber:tank?wine:u.spec&&id===11?violet:grey
    P(K,-r-3,1,-r,-9,-r+8,-r,r-3,-r+2,r+2,-6,r+1,6,r-3,10,-r+1,8)
    P(c[far?1:3],-r-1,0,-r+2,-8,-r+8,-r+2,r-4,-r+4,r,-6,r-1,5,r-5,7,-r+1,5)
    P(c[2],-r+2,2,-3,-4,r,-2,r-1,5,0,3,-r+1,5)
    L(c[4],1,-r+1,-3,-r+4,-9,0,-r+3,r-4,-r+4)
    L(c[1],2,-r,4,0,2,r-2,5)
    B(K,4,2,2,2);B(mist,4,2)
    if(!far&&armor){B(K,-6,-5,10,5);B(u.a,-5,-4,7,2);B(K,0,-4,1,3)}
    if(!far)L(hot,1,-r-2,-1,-r,-8,-r+6,-r+1)
   }
   if(!far){
    L(K,2,-r+3,n,-2,n-2,r-3,n-3)
    if(!tank&&!armor){
      P(f[1],-r+1,8,2,12,-2,14,-r,12)
      L(f[4],1,-r,7,-r+3,10,-3,10)
      L(f[3],1,1,12,r-2,10)
    }
   }
 })
}
function fore(a,b,far){
 const {tank,id,heavy,spec,tiger,cop,armor}=u,r=tank?10:heavy?8:u.girl?5:6
 const cyber=tank&&!far||id===6&&!far||armor,cloth=cop||id===0||tiger
 const q=cyber?metal:cloth?u.j:skin
 const f=far?[K,q[0],q[0],q[1],q[2],q[3]]:q
 bone(a,b,n=>{
  P(K,-r,-4,-3,-r+1,r-1,-4,r+1,3,r-3,n,3,n+4,-5,n+2,-r-1,6)
  P(f[3],-r+2,-3,-2,-r+3,r-3,-2,r-1,4,3,n,-4,n,-r+1,5)
  P(f[2],r-2,2,4,n,-1,n,1,7,-1,0)
  P(f[4],-r+2,2,-1,1,-r+3,9,-3,n-4,-r+1,5)
  if(cyber){
   P(f[1],-1,4,3,1,5,5,1,n,-2,n,1,11)
   L(K,1,-r,5,-2,8,r-2,3);L(f[5],1,-r+2,5,-2,7,1,5)
   L(K,1,-2,8,0,n-5);L(f[4],1,-4,9,-2,n-6)
   L(f[1],1,-r,8,-6,11,-4,n-5)
   L(K,3,-6,n-5,5,n-7);L(f[4],1,-5,n-4,5,n-6)
   if(spec&&!far)B(u.a,-4,10,2,6)
  }else if(cloth){
   const cut=Math.min(n-4,id===0?n*.38:n*.72)
   P(f[1],-r,cut-5,3,cut-8,1,cut-6,r,cut-5,3,cut+1,-r+1,cut)
   if(id===0&&n>11){
    P(far?skin[2]:skin[3],-4,cut+1,4,cut-1,3,n,-3,n)
    L(K,2,-5,cut,5,cut-2)
   }
   L(f[4],1,-r+1,cut-3,-1,cut-6)
  }
  B(K,-5,n-5,11,6);B(metal[2],-4,n-4,8,2)
 })
}
function hand(pt,a,far,hold=true){
 const f=u.armor||u.cop?metal:u.tank?tan:skin
 group(pt,a,()=>{
  P(K,-6,-3,-3,-6,4,-5,7,-2,6,4,1,6,-5,4)
  P(far?deep:shade,-5,-2,-2,-4,3,-4,5,-1,2,3,-4,2)
  const c=u.armor?f[2]:far?f[2]:f[3]
  for(let i=0;i<3;i++){
   B(c,0+i*2,-1+i%2,1.8,4-i*.38)
   B(u.armor?f[3]:f[4],i*2,0)
  }
  if(hold)L(far?f[2]:f[4],2,0,-3,3,-3,6,-2)
  else B(slate,-3,-3,3,2)
 },u.tank?1.18:1)
}
const barrel=[20,32,55,54],support=[-2,14,30,27]
function gun(p,angle,flash,recoil,mag,slide,drop){
 const {gun:g,spec,id}=u,b=barrel[g]
 group(p,angle,()=>{
  const accent=spec?u.a:id===2?ice:gold
  if(g!==0){
   P(K,-22,-9,-18,-10,-7,-9,-2,-10,2,-3,-9,-2,-21,4)
   P(deep,-20,-7,-4,-7,-7,-4,-12,-4,-20,1)
   L(slate,1,-20,-8,-6,-8)
   B(K,-22,-8,3,12)
   if(g===1){P(K,-22,-5,-9,-7,-7,-3,-21,0);B(slate,-18,-6,9,1)}
  }
  P(K,-3,-6,5,-4,3,8,-4,9)
  B(shade,-2,2,4,5)
  B(K,1,-3,10,5);B(slate,5,-2,3,2)
  if(g===0){
   B(K,-5-slide,-10,b+3,8);B(metal[2],-4-slide,-9,b,4)
   B(K,0,-12,3,2);B(K,15-slide,-11,2,2)
   B(metal[4],-3-slide,-9,16,1)
   B(deep,1-slide,-8,6,2)
   B(metal[1],-2,-5,18,3)
   B(K,b-3,-9,3,5);B(steel,b-3,-9,2,1)
   for(let i=0;i<3;i++)B(metal[1],i*2-3-slide,-8,1,3)
   B(K,-3,6+mag,5,4);B(metal[2],-2,7+mag,3,2)
  }else{
   B(K,0,-10,b,5);B(metal[2],10,-9,b-11,2);B(metal[4],b-12,-9,10,1)
   B(K,b-5,-11,6,7);B(metal[2],b-4,-10,4,2)
   B(K,-5,-12,g===1?25:28,10)
   B(metal[2],-5,-10,g===1?21:26,6);B(metal[4],-4,-11,21,1)
   P(metal[1],-4,-8,12,-7,19,-9,20,-4,-4,-4)
   B(K,2-slide,-9,10,3);B(slate,3-slide,-9,7,1)
   B(K,4,-14,4,3)
   if(g===2){
    B(K,12,-7,36,5);B(metal[1],15,-6,32,3)
    B(K,20-slide,-9,20,10);B(slate,21-slide,-8,18,3)
    for(let i=0;i<6;i++)B(deep,21+i*3-slide,-7,2,6)
    B(black,0,-12,17,1);B(metal[3],-9,-10,20,1)
    if(mag>0){B(K,10,mag-1,10,5);B(scarlet,11,mag,6,3);B(gold,17,mag,2,3)}
   }else{
    group([g===1?8:12,mag-4],g===1?6:-9,()=>{
     P(K,-1,0,9,0,9,10,11,16,2,18,-1,8)
     P(metal[2],1,1,7,2,7,10,9,15,4,16,1,9)
     L(deep,1,4,3,4,10,6,14);B(K,1,15,9,2)
    })
    B(K,16,-11,g===1?7:22,9);B(shade,17,-10,g===1?6:20,6)
    for(let i=17;i<(g===1?22:36);i+=3)B(K,i,-9,2,2)
    L(metal[3],1,17,-6,g===1?21:36,-6)
    if(g===3){
     B(K,4,-18,14,7);B(K,2,-17,18,5);B(metal[2],4,-16,13,3)
     B(K,8,-17,2,5);B(accent,17,-16,1,3);B(steel,4,-17,7,1)
     B(K,37,-13,2,6);B(metal[3],37,-12)
    }else B(amber[3],8,-12,7,1)
   }
  }
  if(u.battle){
   B(K,36,-11,19,8);B(metal[3],37,-10,17,2);B(black,38,-8,14,2)
   B(metal[4],0,-10,13,1);B(scarlet,16,-16,2,2)
  }
  if(u.gear==='sight'){B(K,3,-15,6,5);B(ice,5,-14,2,2)}
  if(u.gear==='scope'){B(K,1,-19,20,5);B(slate,3,-18,15,2);B(ice,19,-18,2,3)}
  if(u.gear==='grip'){B(K,24,-3,6,13);B(slate,25,0,2,8)}
  if(barrelLength()>b){B(K,b-2,-12,barrelLength()-b+2,10);B(slate,b-1,-10,barrelLength()-b,3)}
  if(flash){
   const f=flash===1?1:.53
   group([b+1,-7],0,()=>{
    P(amber[4],-1,0,5,-5,4,-12,12,-4,21,-8,17,-2,39,0,19,3,24,7,12,5,6,11,6,4)
    P(rgb('ffe690'),0,0,10,-4,8,-8,15,-1,33,0,15,2,9,6,8,2)
    P(white,0,0,7,-2,14,0,7,2)
    B(gold,17,-12,4,2);L(gold,1,22,10,28,12);B(white,26,-4,5,1)
   },f*(g===0?.73:1))
  }
 })
 if(recoil&&g!==0){const x=p[0]-recoil*9+3,y=p[1]-10-8*recoil+1.6*recoil*recoil;L(gold,2,x,y,x+2,y-3);B(white,x,y)}
}
function joint(a,b,l1,l2,side=1){
 const n=Math.max(.1,len(a,b)),d=Math.max(-l1,Math.min(l1,(l1*l1-l2*l2+n*n)/(2*n)))
 const h=Math.sqrt(Math.max(0,l1*l1-d*d))
 return [a[0]+(b[0]-a[0])*d/n-side*(b[1]-a[1])*h/n,a[1]+(b[1]-a[1])*d/n+side*(b[0]-a[0])*h/n]
}
const actions=[
 ['idle','Стойка',8,160],['walk','Шаг',12,78],['start','Разгон',8,61],['run','Бег',12,53],['brake','Торможение',8,65],
 ['draw','Вскинуть',8,58],['fire','Выстрел',8,48],['aim','Шаг с прицелом',12,82],['reload','Перезарядка',12,120],
 ['hit','Попадание',6,52],['fall','Падение',9,89]
]
const footWalk=[[30,0,-13],[22,0,-4],[12,0,0],[2,0,0],[-8,0,0],[-19,0,0],[-29,1,8],[-34,8,20],[-27,17,29],[-12,21,23],[6,17,13],[22,9,-7]]
const footRun=[[41,3,-7],[30,0,0],[14,0,0],[-4,0,0],[-21,1,9],[-38,6,18],[-52,15,32],[-57,29,53],[-48,45,65],[-25,49,54],[1,40,31],[26,22,4]]
const nod=[0,2,2,1,0,-1,0,0]
function position(action,i,phase){
 const {id,tank,girl,heavy,j,p,gun:g,tiger}=u
 let a=action,walk=['walk','start','run','brake','aim'].includes(a),n=phase??i%12
 const shift=a==='start'?[0,.04,.16,.34,.65,.82,.96,1][i]:a==='brake'?[1,.92,.78,.62,.4,.21,.08,0][i]:a==='run'?1:0
 const aiming=a==='aim'||a==='fire'||a==='hit'||a==='reload'||a==='fall'
 let rise=a==='draw'?[0,.06,.22,.46,.74,.96,1.04,1][i]:aiming?1:0
 let hop=a==='idle'?[0,-.7,-1.4,-1.9,-2.1,-1.6,-1,-.4][i]:0
 let fx=0,kick=0,slide=0,mag=0,pull=0,fl=0,react=0
 if(a==='fire'){
  fx=[0,1,2,0,0,0,0,0][i]
  kick=[0,.58,1,.72,.44,.17,-.05,0][i]*(g===2?1.4:g===0?1.1:.84)
  slide=[0,2,5,2,0,0,0,0][i]
  if(g===2)slide=[0,0,0,3,7,6,2,0][i]
 }
 if(a==='hit')react=[0,1,.71,.32,-.06,0][i]
 if(a==='reload'){
  pull=[0,.38,.84,1,1,1,1,1,.89,.68,.23,0][i]
  mag=[0,0,0,5,12,20,15,7,0,0,0,0][i]
  slide=[0,0,0,0,0,0,0,0,0,5,0,0][i]
 }
 const stride=tank?.93:tiger?1.04:heavy?.95:1
 let hip=[-kick*2-react*3,-(tank?75:girl?68:71)+react*3+pull*2]
 let lean=(tank?14:girl?15:10)+(tiger?3:0)-kick*4-react*12+pull*3
 let near,far
 const span=(tank?45:girl?43:48)+(tiger?2:0)+(id===8?-4:id===10?-6:id===3?4:0)
 if(walk){
  const down=lerp([0,2,1,0,-2,-2][n%6],[0,4,5,3,-1,-4][n%6],shift)
  hip=[0,-80+down+(heavy?2:0)+shift*6+(a==='aim'?4:0)]
  lean=(heavy?6:8)+(tiger?3:0)+shift*(heavy?13:18)+(a==='aim'?4:0)+(a==='brake'?-sin(i*25)*10:0)
  const foot=(k,sign)=>{
   const [x,y,t]=mid(footWalk[k],footRun[k],shift)
   const toe=t>0?Math.max(0,18*sin(t)+9*cos(t)-10):Math.max(0,-7*sin(t)+10*cos(t)-10)
   return [sign*4+x*stride*(a==='aim'?.82:1),-10-Math.max(toe,y*(heavy?.9:1)),t]
  }
  near=foot(n,-1);far=foot((n+6)%12,1)
  fl=shift*7+Math.abs(footWalk[n][0])*.13
 }else{
  near=[-span-3,-10,0];far=[span-(girl?14:3),-10,0]
 }
 const foot=(b,k)=>{
  const root=plus(hip,b?(heavy?8:6):heavy?-8:-6,0)
  const ankle=k.slice(0,2),knee=joint(root,ankle,37,36,-1)
  if(!walk){
   knee[0]=b?Math.max(ankle[0]+1,knee[0]-5):lerp(root[0],ankle[0],.58)+3
   knee[1]=b?-42:lerp(root[1],ankle[1],.51)
  }
  return [root,knee,ankle,k[2],b]
 }
 let legs=[foot(true,far),foot(false,near)]
 const reach=tank?46:heavy?44:42
 let headAngle=lean*.23+kick*4-react*9+pull*13
 let dead=a==='fall',ground=0
 if(dead){
  const style=u.type==='police'||tank||id===7?1:u.spec||id===2?2:0
  const back=style===1
  const F=back?[
   [0,72,12],[-4,64,-7],[-9,53,-16],[-16,39,-12],[-21,25,-25],[-25,21,-46],[-26,26,-66],[-22,25,-83],[-21,24,-88]
  ]:style===0?[
   [0,69,13],[1,65,21],[2,57,32],[3,47,45],[6,36,60],[10,25,72],[13,15,84],[15,18,84],[15,16,88]
  ]:[
   [0,70,12],[0,61,17],[2,50,24],[4,37,25],[8,32,28],[11,28,43],[15,22,66],[18,19,81],[20,16,87]
  ]
  const [offset,height,tilt]=F[i];hip=[offset,-height];lean=tilt;headAngle=tilt
  ground=i/8
  if(i)legs=[true,false].map((f,index)=>{
   const root=plus(hip,f?5:-5,f?2:-2)
   let ankle,kn,angle=0
   if(back){
    ankle=[(f?42:-42)+[0,0,2,9,21,37,45,58,65][i]*(f?.1:1),-10]
    kn=joint(root,ankle,35,34,-1)
    if(!f)kn=[lerp(-20,2,ground),-[0,36,36,41,43,42,37,33,28][i]]
    if(i>4)angle=-35*(i-4)/4
   }else{
    const x0=f?[0,42,38,28,21,11,-4,-19,-31][i]:[-45,-46,-46,-49,-51,-53,-54,-55,-56][i]
    ankle=[x0,-10-(f?0:Math.max(0,i-5)*2)]
    kn=[f?[0,41,40,40,39,30,21,9,2][i]:[0,-22,-14,-8,-5,-8,-14,-18,-20][i],-Math.max(10,round((height+7)*(f?.6:.49)))]
    angle=i*2;ankle[1]-=i*.6
   }
   return [root,kn,ankle,angle,f]
  })
 }
 const chest=ray(hip,lean-90,reach-hop)
 let neck=ray(chest,lean-90,5)
 neck=ray(neck,lean,tank?8:girl?6:6);neck[1]+=-3+react*2
 const width=tank?19:heavy?15:girl?9:11
 const shoulder=ray(chest,lean,-width),other=ray(chest,lean,width)
 const low=g===0?[28,44,55]:g===2?[14,30,12]:g===3?[19,24,22]:[19,25,27]
 const raised=g===0?[44,4,0]:g===1?[25,9,0]:[22,10,0]
 let [dx,dy,angle]=mid(low,raised,rise)
 if(id===2&&g===3&&(a==='idle'||a==='draw')){dx=23-rise;dy=11-rise;angle=0}
 if(walk){
  const swing=cos(30*n)
  dx+=swing*(a==='aim'?1.5:3)+shift*2
  dy+=nod[n%6]*(a==='aim'?.4:.9)+shift*(g===0?-14:4)
  angle+=shift*(g===0?-26:5)+swing*(a==='aim'?1:3)
 }
 if(!walk&&a==='idle'){angle+=hop*.7;headAngle+=[0,-1,-1,-1,0,1,1,0][i];fl=[0,0,1,2,2,3,2,1][i]}
 if(a==='reload'){dx-=pull*(g===0?13:3);dy+=pull*10;angle-=pull*24}
 let grip=plus(chest,dx-kick*4-react*5,dy-kick*1.6+react*9)
 angle+=-kick*(g===0?16:4)+react*13
 let brace=plus(ray(grip,angle,support[g]-(g===2?slide:0)),g===0?-2:0,g===0?2:0)
 if(a==='reload'){
  if(i>=2&&i<=8)brace=ray(ray(grip,angle,g===2?15:g===0?-1:g===1?10:16),angle+90,mag+(g===2?3:g===0?8:9))
  if(i===9)brace=g===2?ray(grip,angle,24):ray(grip,angle-35,12)
 }
 if(dead){
  const direct=lean<0?-1:1
  if(direct<0){
   const f=[0,.14,.3,.44,.60,.82,1,1,1][i]
   grip=mid(grip,[hip[0]+18,-9],f)
   brace=mid(brace,[hip[0]+24,-13],f)
   angle=ground*12
  }else{
   grip=mid(grip,[hip[0]-6,-10],ground*ground)
   brace=mid(brace,[hip[0]+56,-12],ground)
   angle=ground*9
   if(i>3){grip[1]=Math.min(-9,chest[1]+12);brace[1]=Math.min(-10,chest[1]+15)}
  }
 }
 const armLen=tank?31:heavy?29:28
 let elbow=joint(shoulder,grip,armLen,armLen)
 let elbow2=joint(other,brace,armLen-1,armLen+1)
 if(!dead||i<3){elbow2[0]=Math.max(elbow2[0],other[0]+2);elbow2[1]=Math.min(elbow2[1],other[1]+armLen-1)}
 if(dead){
  if(i>=3){
   const t=Math.min(1,(i-2)/4)
   const f=lean<0
   elbow=mid(elbow,[chest[0]+(f?19:-23),Math.min(-12,chest[1]+18)],t)
   elbow2=mid(elbow2,[chest[0]+(f?17:8),Math.min(-12,chest[1]+14)],t)
  }
  elbow[1]=Math.min(-12,elbow[1]);elbow2[1]=Math.min(-12,elbow2[1])
 }
 return {hip,lean,neck,headAngle,legs,shoulder,other,grip,elbow,elbow2,brace,angle,fx,kick,slide,mag,fl,react,ground,hop}
}
function light(fx){
 const pixels=out
 for(let n=W+1;n<out.length-W-1;n++){
  const c=pixels[n]
  if(c===0)continue
  const x=n%W-X,y=(n/W|0)-Y
  const back=!pixels[n-1]||!pixels[n-W-1]&&!pixels[n-W]
  const front=!pixels[n+1]||!pixels[n-W+1]&&!pixels[n-W]
  if(back&&(x<0||y< -104)&&y< -8&&(y<-108||Math.sin(x*.17-y*.15)>.04)){
   out[n]=y< -78?hot:rose
  }else if(front&&x>3&&y< -6&&(y<-98||Math.cos(y*.14+x*.21)>.3))out[n]=fx?gold:ice
  else if(fx&&x>3&&y< -68&&!pixels[n+3])out[n]=amber[3]
 }
}
// Orthogonal views use the same belt, sleeve, trouser and helmet colours.
// The hand facing away from the viewer disappears behind the shoulder.
function straightLeg([root,knee,ankle,tilt,far],back){
 leg(root,knee,ankle,0,far,true)
 const f=far?coal:u.p
 group(ankle,0,()=>{
  P(K,-7,-9,6,-9,8,2,8,9,6,11,-7,11,-9,7)
  B(f[2],-6,-7,12,15)
  P(f[1],-6,-1,0,-3,6,0,6,8,-7,8)
  B(f[3],-5,-5,10,1)
  if(back){B(f[3],-3,-1,6,5);B(K,-5,4,10,2)}
  else{B(f[3],-5,3,9,2);B(K,-5,-1,10,2)}
  B(f[2],-6,9,12,1)
 })
}
function jacket(back,r){
 const {girl,heavy,id,j,armor,tank,cop,spec,tiger}=u
 const waist=girl?10:heavy?18:14,trim=id===0?hot:id===2?yellow[5]:id===6?amber[4]:u.a
 const cut=girl?(cop?-10:id===6?-21:-17):-7
 P(K,-r,-36,-r+4,-44,0,-49,r-4,-44,r,-35,r-3,-22,waist+2,-12,waist+3,4,0,8,-waist-4,4,-waist-2,-14,-r+2,-22)
 P(coal[2],-waist,-30,waist,-30,waist,-3,-waist,-3)
 if(girl&&!cop){
  B(id===2?coal[3]:skin[2],-waist,-14,2*waist,7)
  B(id===2?steel:skin[3],-4,-13,9,4)
 }
 P(j[2],-r+1,-36,-r+4,-42,0,-47,r-4,-42,r-1,-35,waist,-18,waist+2,cut,-waist-1,cut,-waist,-18)
 for(const side of [-1,1])group([0,0],0,()=>{
  P(j[3],5,-44,r-4,-42,r-2,-30,waist-1,-25,waist,cut-2,waist-4,cut-1,waist-7,-32)
  L(j[4],1,6,-44,r-5,-42,r-3,-37)
  L(j[1],2,waist,-21,waist-6,-18)
  L(black,2,waist,cut-2,1,cut-2)
  if(girl)L(trim,1,waist,cut-3,3,cut-3)
  if(tiger)P(K,r-2,-37,r-2,-32,7,-31)
 },side,1)
 if(back){
  P(j[1],-r+5,-39,0,-35,r-5,-39,7,-32,0,-30,-7,-32)
  if(id===0){L(ice,2,-5,-30,5,-30,-5,-21,4,-21);L(pink[5],1,-8,-33,-8,-23)}
  if(id===2){P(K,-7,-31,0,-27,8,-31,0,-20);L(yellow[5],1,-5,-28,0,-23,5,-28)}
  if(tiger)for(const d of [-6,-1,4])P(black,d,-29,d+3,-29,d+4,-22)
 }else{
  P(black,-8,-44,0,-40,9,-45,6,-29,5,cut,-4,cut,-5,-30)
  L(j[4],1,-9,-41,-5,-30,-4,cut)
  L(j[1],2,10,-41,6,-29,5,cut)
  if(girl)L(slate,1,-3,-30,0,-28,4,-30)
 }
 if(cop||armor||tank){
  const width=girl?10:r-4
  box(-width,-38,width*2,girl?23:27,spec?grey:cop?blue:coal,3)
  B(K,-width+2,-33,width*2-4,5)
  B(trim,-width+4,-31,Math.min(11,width*2-8),2)
  if(back&&spec)box(-6,-34,12,21,metal,4)
  else if(!girl)for(let k=-1;k<=1;k++)box(-4+8*k,-23,8,13,grey,4)
  if(cop)B(gold,width-6,-26,3,4)
 }
 B(black,-waist-3,-7,waist*2+6,10);B(slate,-waist-2,-6,waist*2+4,2)
 box(-5,-7,11,8,metal,4)
 box(-waist-6,-7,11,12,coal,3)
 if(id===0)for(let k=0;k<3;k++)B(ice,-waist-4+3*k,-5,2,6)
 if(heavy)box(waist-3,-6,9,11,coal,3)
 B(K,-8,-52,16,11);B(u.armor?slate:tan[2],-6,-51,12,9)
}
function turn(p,opt){
 const back=opt.view===2,dir=back?-1:1,walk=opt.step>=0,run=opt.run||0
 const r=u.tank?26:u.heavy?22:u.girl?14:17
 const f=walk?opt.step:0,swing=walk?cos(f*30):0
 const sway=round(swing*(run?2:1))
 const pelvis=[sway,p.hip[1]+(walk?0:-6)]
 const lift=(u.heavy?46:42)-(p.lean-10)*.28-p.hop
 const rib=plus(pelvis,0,-lift)
 const head=plus(rib,-sway,back?-5:-7+Math.round(run*3)+p.react*3)
 const legs=[]
 for(const side of [-1,1]){
  const i=(f+(side===1?6:0))%12
  const depth=walk?cos(30*i):0
  const up=walk?lerp(footWalk[i][1],footRun[i][1],run):0
  const hip=plus(pelvis,side*(u.heavy?10:7),0)
  const offset=walk?round(depth*dir*7-up*.56):0
  const ankle=[side*(walk?10:u.heavy?25:19),-10+offset]
  const knee=[side*(walk?11:u.heavy?22:17)+sway,-42+offset*.72+depth*dir*3]
  legs.push([hip,knee,ankle,0,offset<-3])
 }
 legs.sort((a,b)=>a[2][1]-b[2][1]).forEach(v=>straightLeg(v,back))
 // Perspective shortens the stock and hides the grip when aiming away.
 const axis=opt.yaw||0
 const reach=opt.rise||0
 const grip=plus(rib,back?13:-4+11*axis/45,back?15-reach*12:22-reach*10)
 const angle=dir*(reach*(90-Math.abs(axis))+(1-reach)*26)+p.angle*.23
 const barrelScale=back?.78:.62
 const front=ray(grip,angle,support[u.gun]*barrelScale)
 const muzzle=ray(ray(grip,angle,barrelLength()*barrelScale),angle-90,7)
 const limbs=[]
 for(const side of [-1,1]){
  const shoulder=plus(rib,side*(r-1),5)
  let handPos=side===-1?grip:front
  let elbow=plus(shoulder,side*(u.heavy?4:5),23+p.kick*3)
  if(opt.free){
   const arc=side*swing*dir
   elbow=plus(shoulder,side*(2+3*run),24+arc*4-run*4)
   handPos=plus(elbow,side*(1-arc*5),21+arc*5-run*(12+arc*6))
  }else if(side===1&&p.mag){
   handPos=plus(grip,6,12+p.mag*.6)
  }
  limbs.push([shoulder,elbow,handPos])
 }
 const weapon=()=>{
  if(opt.free)return
  group(grip,angle,()=>gun([0,0],0,0,0,p.mag,p.slide),barrelScale,1)
 }
 const arms=()=>{
  for(const [a,b,d] of limbs){
   sleeve(a,b,false);fore(b,d,false);hand(d,0,false,!opt.free)
  }
 }
 if(back){weapon();arms()}
 group(pelvis,0,()=>jacket(back,r))
 if(!back){
  arms();weapon()
  if(!opt.free)for(const [, ,d] of limbs)hand(d,angle,false)
 }
 if(back){
  for(const [a,b] of limbs)sleeve(a,b,false)
 }
 face(head,0,0,opt.view)
 return {grip,muzzle,angle}
}
function freeHands(p,opt){
 const moving=opt.step>=0,arm=opt.run||0
 for(const sign of [-1,1]){
  const shoulder=sign===1?p.shoulder:p.other
  const drive=moving?sign*cos(30*opt.step):0
  const elbow=ray(shoulder,92+arm*31-drive*(28+arm*26),u.heavy?30:26)
  const wrist=ray(elbow,76-arm*44-drive*(23+arm*22),u.heavy?28:25)
  if(sign===1){p.elbow=elbow;p.grip=wrist}
  else{p.elbow2=elbow;p.brace=wrist}
 }
}
function barrelLength(){
 return barrel[u.gun]+(u.gear==='muzzle'?9:u.gear==='compensator'?5:0)
}
// Reuse the apartment's contact points, including the cat and sofa anchors.
function resting(q){
 const map=v=>v.map(n=>n*147/54)
 const hip=map(q.hip),lean=q.turn/R
 const chest=ray(hip,lean-90,42)
 const shoulder=ray(chest,lean,-9),other=ray(chest,lean,9)
 const neck=ray(ray(chest,lean-90,8),lean,5)
 const wrist=i=>plus(hip,...ray([0,0],ang(q.hip,q.arms[i].hand)+lean,len(q.hip,q.arms[i].hand)*147/54))
 const grip=wrist(1),brace=wrist(0)
 const legs=q.legs.map(({root,knee,ankle},i)=>[map(root),map(knee),map(ankle),q.blink?-65:0,i===0])
 return {hip,lean,neck,headAngle:lean,legs,shoulder,other,grip,brace,
   elbow:joint(shoulder,grip,27,25),elbow2:joint(other,brace,27,25),
   angle:0,fx:0,kick:0,mag:0,slide:0,ground:0,fl:0}
}

function pose(m,act,i,opt={}){
 u=m
 if(opt.rest)return resting(opt.rest)
 const p=position(act,i,opt.phase)
 if(opt.locomotion){
  // Firing/reloading does not restart the lower-body stride.
  const gait=position(opt.locomotion,opt.step)
  const dx=gait.hip[0]-p.hip[0],dy=gait.hip[1]-p.hip[1]
  for(const name of ['hip','neck','shoulder','other','grip','brace','elbow','elbow2'])p[name]=plus(p[name],dx,dy)
  p.legs=gait.legs
 }
 if(opt.free){
  if(opt.step<0){
   p.legs=[1,-1].map(s=>[plus(p.hip,s*6,0),[s*10+6,-43],[s*14,-10],0,s===1])
   for(const name of ['hip','neck','shoulder','other'])p[name][1]-=5
  }
  freeHands(p,opt)
 }else if(opt.yaw&&!opt.view){
  const turn=opt.yaw*opt.rise
  // Pivot the fore-end around the trigger. Keep the stock at the shoulder
  // on steep uphill shots, including a fitted shotgun muzzle.
  const braceAngle=ang(p.grip,p.brace),spacing=len(p.grip,p.brace)
  if(turn>0)p.grip=plus(p.grip,cos(turn)*14-14,sin(turn)*10)
  p.brace=ray(p.grip,braceAngle+turn,spacing)
  p.elbow=joint(p.shoulder,p.grip,28,27)
  p.elbow2=joint(p.other,p.brace,28,27)
  p.angle+=turn
 }
 p.muzzle=ray(ray(p.grip,p.angle,barrelLength()),p.angle-90,7)
 return p
}
function draw(m,act,i,opt={}){

 out=new Uint32Array(W*H);u=m;T=[1,0,0,1,X,Y]
 const p=opt.pose||pose(m,act,i,opt)
 if(opt.view){
  Object.assign(p,turn(p,opt))
  light(p.fx)
  return out
 }
 const {hip,lean,neck,headAngle,legs,shoulder,other,grip,elbow,elbow2,brace,angle,fx,slide,mag,fl,ground}=p
 const fallen=ground>.36
 if(ground>=.75){
  const n=round((ground-.68)*98),x=hip[0]+(lean<0?-1:1)*30
  for(let i=0;i<36;i++){
   const j=round(x+cos(i*71)*n*(i%2?.8:1.3)),v=round(sin(i*47)*n*.19)
   B(i%2?wine[1]:wine[0],j,v,3+n*.36,i%3+2)
  }
  B(wine[1],x-n,1,2*n,4)
  L(wine[3],1,x-10,4,x+4,4); B(rose,x+2,4,5,1)
 }
 leg(...legs[0]);leg(...legs[1])
 sleeve(other,elbow2,true)
 if(opt.free){fore(elbow2,brace,true);hand(brace,angle,true,false)}
 body(hip,lean)
 face(neck,headAngle,round(fl*.28))
 if(!opt.free)fore(elbow2,brace,true)
 if(fallen){
   const f=lean<0
   const x=(f?[0,0,0,18,25,33,40,41,41]:[0,0,0,58,66,72,76,78,79])[i]
   const y=f?[0,0,0,-34,-19,-11,-13,-10,-10][i]:[0,0,0,-48,-32,-14,-13,-11,-10][i]
   gun([x,y],i===3?25:i===4?12:i===6?-4:0,0,0,0,0)
 }
 else if(!opt.free)gun(grip,angle,opt.external?0:fx,!opt.external&&act==='fire'?i:0,mag,slide)
 if(!opt.free&&(u.gun!==0||act==='reload'||fallen))hand(brace,angle,true,!fallen)
 sleeve(shoulder,elbow,false);fore(elbow,grip,false);hand(grip,angle,false,!fallen&&!opt.free)
 light(fx)
 if(act==='hit'&&i>0&&i<5){
  const pt=plus(hip,-18,-20)
  for(let k=0;k<11;k++){const a=144+(k*43%68),r=i*(3+k%8*2);L(k%2?wine[3]:scarlet,1+k%2,...ray(pt,a,r),...ray(pt,a,r+8-i))}
  L(gold,1,...ray(pt,182,17*i),...ray(pt,182,17*i+7))
 }
 return out
}
return {setHeads,draw,pose,roster,actions,W,H,X,Y}
})()
if(typeof module!=="undefined")module.exports=actorArt
