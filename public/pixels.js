// One design pixel per world unit. All six actors share the same scale and ink.
const pixels=(()=>{
 const ink='#0b0919',boot='#242139',metal='#5b5c78'
 const outfits=[
  ['#511c69','#9b32ae','#ed61ee','#7d228e','#db3eff','#ff9cff','#44ffdf'],
  ['#6c222e','#b43536','#ff7654','#302039','#754456','#af6663','#ffe080'],
  ['#86401d','#e38a18','#ffe263','#746780','#c0b9cf','#fff4e5','#39edff'],
  ['#693023','#c35b21','#ffb82d','#9b331d','#f96d23','#ffd259','#ffe44c'],
  ['#192847','#354e7d','#7599bf','#212541','#344776','#728bb9','#ffe080'],
  ['#202038','#363856','#676585','#23253e','#474562','#7b7896','#ff3155']
 ]
 const profiles=[
  '..#######../.#HHHHhh##./#HhhHhhhsh#/#hHhhsstt##/#hhssttttt#/#hhstt##bt#/#shstt#ctt#/#sh#bttttt#/#s##bttbt#./.#..#bb##..',
  '...#####.../..#sshhH#../.#shhhhsb#./.#sssttttt#/.#s#tt#####/..#btt#cc##/..#bttbbtt#/..#ssststt#/...#sssss#./....#####..',
  '...##.###../.##HH#HHH#./#hHHHHHHhh#/.#hhHhhhhH#/#shhhsbtt##/.#sssbt##t#/..#sbtbctt#/..##bttttt#/...#bbtbt#./....#####..',
  '..##..###../.#HH##HHh#./#HhHHhhhHh#/.#hhhhhsh##/#hhssbtttt#/#ssbbt#####/..#bbt#ctt#/..##bttttt#/...#bbtbt#./....#####..',
  '..######.../.#HHhhhhh#./.#hhhshcsh#/.#ssss#####/..#########/.#bstb####./..#btbBcc#./..#bbttttt#/...#bbtbt#./....#####..',
  '...######../..#HHhhhh#./.#Hhhhhssh#/.#hBhb#####/##sBbs#ccc#/#s#BBs##cc#/.##sssB####/..#ssBs#Bs#/...##B##s#./.....####..'
 ]
 const fronts=[
  '..#######../.#HHHHhhh#./#HhhHhhsHh#/#hHhhssshh#/#hhstttttsh/#hs##tt##s#/#ssctttctb#/#s#bttttb#./.##bbttbb#./...######..',
  '...#####.../..#hHHhh#../.#shhhshs#./.#sbttttb#./.#t######t#/.#b#cc#cc#./.#bttbbttb#/..#ssttss#./...#ssss#../....####...',
  '..##..##.../.#HH##HH##./#hHHHHHHHh#/.#hhhhhHh#./#shsttttsh#/.#b##tt##b#/.#btcttctb#/..#bttttb#./...#bttb#../....####...'
 ]
 const back='..#######../.#HHHHHhh#./#HhhHhhhsh#/#hhhhhhshh#/#hhshhshss#/#shhsshshs#/.#ssshsss#./..#ssssss#./...#bbbb#../....####...'
 function box(c,x,y,w,h,color){
   c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function stamp(c,rows,x,y,p){
   rows.split('/').forEach((row,j)=>{
     for(let i=0;i<row.length;i++)if(p[row[i]])box(c,x+i,y+j,1,1,p[row[i]])
   })
 }
 function head(c,id,x,y,view=2,turn=0){
   const [D,B,L,s,h,H,accent]=outfits[id]
   c.save();c.translate(Math.round(x),Math.round(y));c.rotate(turn)
   const rows=view===0?back:view===1&&id<3?fronts[id]:profiles[id]
   stamp(c,rows,-5,-5,{'#':ink,s,h,H,B,b:'#a65754',t:'#ffba82',c:accent})
   if(view===2&&id<4){
     box(c,2,1,1,1,ink)
     box(c,3,1,1,1,accent)
     box(c,4,3,1,1,'#933d40')
     box(c,-2,1,1,2,ink)
     box(c,-2,2,1,1,accent)
   }
   if(id===0&&view!==1){
     box(c,-6,0,2,5,ink);box(c,-6,0,1,4,h);box(c,-7,4,2,2,s)
   }
   c.restore()
 }
 const jacket=[
  '.########./#LLBB#BLL#/#BBDB#DBB#/#BDcD#DBD#/.#BD#DDB#./.#BD#DDB#./.#BD#cDB#./.#DD#DDD#./.########./.#MvMMvM#./..######..',
  '...########.../.##LLBBBBLL##./#LBBBD##DBBBL#/#BBDMMMMMMDDB#/#BDMvMvvMvMDB#/.#DMMccccMMD#./.#DMMMMMMMMD#./..#MMvMMvMM#../..#DMMMMMMD#../..##########../..#MMvMMvMM#..',
  '##########/#LL#DD#LL#/#BBL##LBB#/#BBD#DBBB#/#BBD#DBBB#/#DBD#DBBD#/.#BB#BBL#./.#DD#DDD#./.########./.#MvMMvM#./..######..',
  '.########./#LLD##DLL#/#BBDMMDBB#/#BDMvvMDB#/.#BDMMDB#./.#BDMMDB#./.#BcMMcB#./.#DDMMDD#./.########./.#MvMMvM#./..######..',
  '.########./#LLBB#BLL#/#BBMM#MBB#/#BMvvMMcB#/#DMDDDMcD#/.#MMvMMM#./.#DBMMBD#./.#DDMMDD#./.########./.#MvMMvM#./..######..',
  '..##########../.#LBBvBBvBBL#./#LBBDMMMMDDBL#/#BBMvvvvvvMBB#/.#DMvMcMMvMD#./.#DMMccccMMD#./.#DMBMMMMBMD#./..#MMvMMvMM#../..#DMMMMMMD#../..##########../..#MMvMMvMM#..'
 ]
 function body(c,id,x,y,view=2,turn=0){
   const [D,B,L,,,,accent]=outfits[id]
   c.save();c.translate(Math.round(x),Math.round(y));c.rotate(turn)
   box(c,-2,-7,5,3,ink)
   box(c,-1,-6,3,2,D)
   stamp(c,jacket[id],id===1||id===5?-7:-5,-5,{'#':ink,D,B,L,M:boot,v:metal,c:accent})
   if(view===2){
     box(c,2,-4,1,6,ink)
     box(c,3,-4,1,2,L)
     box(c,3,0,1,1,accent)
   }
   if(view===0){
     box(c,-3,-3,6,6,D);box(c,-2,-2,4,4,boot);box(c,-1,-1,2,1,accent)
   }
   c.restore()
 }
 // Integer brush strokes without antialiasing between pixel rows.
 function stroke(c,[x,y],[u,v],size,color){
   const steps=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)))
   const r=Math.floor(size/2)
   for(let i=0;i<=steps;i++)box(c,x+(u-x)*i/steps-r,y+(v-y)*i/steps-r,size,size,color)
 }
 function limb(c,a,k,b,w,base,shade,edge){
   stroke(c,a,k,w+2,ink);stroke(c,k,b,w+1,ink)
   stroke(c,a,k,w,base);stroke(c,k,b,w-1,shade)
   box(c,a[0]-1,a[1]-1,w-1,1,edge)
   box(c,k[0]-1,k[1]-1,2,1,edge)
 }
 function leg(c,id,a,k,b,far=false,toe=1){
   const w=id===1||id===5?4:3
   limb(c,a,k,b,w,far?'#29233d':'#3c3954',boot,far?'#43405c':metal)
   box(c,b[0]-2+(toe<0?-1:0),b[1]-1,5,2,ink)
   box(c,b[0]-1,b[1]-1,2,1,metal)
   if(!far)box(c,k[0]-1,k[1]-2,2,1,outfits[id][0])
 }
 function arm(c,id,a,k,b,far=false){
   const [D,B,L]=outfits[id]
   limb(c,a,k,b,id===1||id===5?4:3,far?D:B,D,far?B:L)
   box(c,b[0]-1,b[1]-1,3,3,ink);box(c,b[0]-1,b[1]-1,2,1,metal)
 }
 const buffer=document.createElement('canvas')
 buffer.width=96;buffer.height=80
 const brush=buffer.getContext('2d')
 function render(ctx,x,y,scale,side,draw){
   brush.setTransform(1,0,0,1,48,48)
   brush.clearRect(-48,-48,96,80)
   brush.save();brush.scale(side,1);draw(brush);brush.restore()
   ctx.save();ctx.imageSmoothingEnabled=false
   ctx.drawImage(buffer,x-48*scale,y-48*scale,96*scale,80*scale)
   ctx.restore()
 }
 return {box,head,body,leg,arm,render,outfits}
})()
