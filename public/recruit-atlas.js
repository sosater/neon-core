// Sprite landmarks on the original 1672 × 941 character sheet. Torso and
// head start with a pivot, limb segments with both joints, then the outline.
// Each leg includes the hip, knee and ankle. The sole is at y=756.
const recruitAtlas=new Image()
recruitAtlas.src='recruits.png'
const recruitCuts=[
 {top:231,
  body:[173,480, 122,334,133,300,169,298,214,346,224,446,221,485,210,509,144,514,118,483,128,410],
  head:[174,325, 132,265,151,257,137,245,162,243,156,230,179,237,192,230,210,239,220,257,210,271,211,284,220,307,211,328,197,340,178,337,155,308,148,274],
  upper:[125,354,100,418, 80,399,98,350,112,336,133,336,143,354,139,391,122,425,100,437,78,428],
  lower:[100,418,101,492, 78,420,98,402,122,414,125,450,116,483,109,500,91,500,86,477,77,458],
  hand:[101,514, 90,497,113,497,118,513,110,544,88,539,80,525],
  leg:[205,492,207,612,205,699, 192,469,220,475,234,548,241,608,225,640,231,671,223,702,232,720,260,730,266,753,182,755,188,680,173,671,181,620,181,549]},
 {top:217,
  body:[427,469, 364,323,406,284,445,291,493,310,503,351,489,428,500,463,481,474,434,470,413,509,368,502,365,466,370,392],
  head:[438,310, 382,252,385,230,405,217,433,222,433,237,458,239,475,251,477,273,475,284,485,299,470,314,455,328,428,319,406,282,392,274,405,249],
  upper:[367,336,337,420, 329,348,335,324,359,306,387,301,407,342,385,368,377,392,351,428,331,438,317,429],
  lower:[337,420,397,471, 317,419,333,404,354,409,406,454,400,480,380,486,329,452,316,435],
  farUpper:[503,349,522,419, 494,321,510,323,526,345,530,379,542,414,526,433,502,419,493,400],
  farLower:[522,419,513,476, 506,417,530,395,546,417,546,438,524,478,499,469],
  farHand:[514,489, 503,468,529,474,523,499,506,499],
  hand:[414,481, 384,469,404,453,431,467,444,493,429,509,398,499],
  leg:[392,499,381,598,373,694, 367,476,404,488,424,515,420,580,409,651,414,671,393,688,395,730,403,755,345,756,351,674,339,657,350,613,345,603,355,538]},
 {top:240,
  body:[698,463, 650,344,687,318,717,323,749,352,754,389,741,393,740,442,735,463,713,480,694,503,647,498,660,434,670,386],
  head:[700,336, 628,301,637,278,630,268,654,242,671,239,685,252,705,248,731,255,741,275,747,288,741,304,726,321,712,320,709,342,688,327,680,301,665,336,646,341],
  upper:[670,365,680,426, 645,352,658,338,681,344,689,373,688,397,694,422,678,441,666,432,650,397],
  lower:[680,426,723,472, 665,426,682,410,696,420,732,458,728,481,713,486,681,450],
  hand:[734,492, 711,476,731,462,745,475,755,504,743,518,724,514],
  leg:[685,482,669,593,644,691, 653,468,691,459,716,500,700,561,682,614,669,677,656,691,655,721,667,754,617,756,627,681,620,664,649,581,638,569,643,522]},
 {top:223,
  body:[971,468, 894,316,925,284,978,282,1028,316,1045,361,1032,442,1008,474,1020,501,894,510,896,441,933,397],
  head:[977,301, 935,251,967,229,1007,222,1014,240,1011,253,1021,264,1007,267,1011,279,1016,288,1011,304,996,309,969,302,946,279],
  upper:[908,339,880,402, 854,402,867,355,886,321,913,303,938,307,953,337,937,380,903,406,892,433,860,420],
  lower:[880,402,948,428, 874,398,903,388,926,401,957,415,945,442,886,435,872,422],
  hand:[968,435, 936,423,947,409,969,413,997,440,979,457,952,452],
  leg:[939,485,928,601,904,687, 891,459,945,457,979,491,963,571,950,636,940,666,921,677,916,724,929,755,875,756,887,673,877,656,896,598,885,553]},
 {top:234,
  body:[1225,461, 1172,335,1181,287,1223,290,1274,327,1280,351,1267,392,1253,425,1250,472,1225,497,1166,474,1187,415],
  head:[1233,309, 1200,273,1208,251,1226,237,1252,233,1268,245,1275,269,1264,303,1254,308,1219,292],
  upper:[1183,326,1158,398, 1154,336,1162,315,1183,302,1205,307,1209,324,1190,365,1168,402,1147,410,1140,389,1150,381,1166,339],
  lower:[1158,398,1215,433, 1143,384,1161,381,1178,390,1225,422,1216,445,1169,420,1145,409],
  hand:[1227,441, 1204,434,1217,418,1240,425,1248,448,1235,459,1218,455],
  leg:[1204,475,1188,585,1161,704, 1173,466,1211,446,1237,476,1210,571,1202,608,1189,642,1171,689,1186,752,1141,755,1149,700,1152,666,1146,629,1166,580,1158,511]},
 {top:211,
  body:[1501,457, 1422,317,1443,253,1489,247,1538,274,1573,291,1597,342,1580,346,1567,386,1561,427,1533,456,1529,499,1421,488,1438,409],
  head:[1512,282, 1476,245,1486,222,1512,210,1531,213,1549,233,1554,257,1544,279,1531,287,1491,269],
  upper:[1432,308,1415,387, 1393,331,1405,299,1426,283,1452,277,1472,301,1462,343,1443,373,1436,409,1406,413,1390,391,1405,341],
  lower:[1415,387,1498,405, 1396,370,1416,362,1445,368,1507,388,1503,427,1451,423,1408,414,1394,400],
  hand:[1516,415, 1483,396,1508,390,1538,406,1540,428,1520,440,1491,428],
  leg:[1464,480,1448,579,1425,700, 1415,443,1465,444,1514,474,1488,558,1475,610,1455,681,1453,721,1463,732,1461,756,1392,756,1398,701,1405,681,1399,631,1422,561,1427,512,1402,501]}
]

// Cache small, pixel-sized textures once. No path clipping in the frame loop.
const recruitTextures=new Map()
function recruitParts(id){
 if(recruitTextures.has(id))return recruitTextures.get(id)
 const art=recruitCuts[id-1]
 function cut(points,from,to,low=0,high=756,vest=false){
   const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2)
   const left=Math.min(...xs),top=Math.max(low,Math.min(...ys))
   const w=Math.max(...xs)-left,h=Math.min(high,Math.max(...ys))-top
   const tile=document.createElement('canvas')
   tile.width=Math.ceil(w/4);tile.height=Math.ceil(h/4)
   const g=tile.getContext('2d')
   g.imageSmoothingQuality='high'
   g.scale(tile.width/w,tile.height/h)
   g.translate(-left,-top)
   g.beginPath()
   for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
   g.clip()
   g.drawImage(recruitAtlas,left,top,w,h,left,top,w,h)
   // The reference poses have hands in front of the jacket. Cover only
   // those occluded areas with the uniform and utility belt beneath them.
   if(vest&&id!==1){
     const belt=[0,0,410,387,388,382,369][id]
     // Reuse unobscured cloth, clasps, pouches and webbing from the atlas.
     const police=id===3||id===4
     const [u,v]=police?[922,531]:[182,525]
     if(to){
       g.drawImage(recruitAtlas,u,v,38,43,left,hy-25,w,70)
     }else{
       g.drawImage(recruitAtlas,u,v,38,43,left,belt,w,hy+48-belt)
       if(police)g.drawImage(recruitAtlas,698,349,47,80,left,belt,w,hy-belt)
       else if(id===2)g.drawImage(recruitAtlas,400,361,85,80,left,belt,w,hy-belt)
       else g.drawImage(recruitAtlas,1520,310,40,47,left,belt,w,hy-belt)
       g.drawImage(recruitAtlas,125,452,90,30,left,hy-21,w,32)
       g.drawImage(recruitAtlas,650,437,39,55,hx-(hx-left)*.83,hy-28,42,58)
     }
   }
   const dx=to?to[0]-from[0]:0,dy=to?to[1]-from[1]:0
   return {tile,x:left-from[0],y:top-from[1],w,h,length:Math.hypot(dx,dy),angle:Math.atan2(dx,dy)}
 }
 const [hx,hy,...jacket]=art.body
 const [nx,ny,...head]=art.head
 const [lx,ly,kx,ky,ax,ay,...leg]=art.leg
 const [sx,sy,ex,ey,...upper]=art.upper
 const [cx,cy,wx,wy,...lower]=art.lower
 const [px,py,...hand]=art.hand
 const pieces={
   height:756-art.top,hip:756-hy,neck:[nx-hx,ny-hy],shoulder:[sx-hx,sy-hy],
   ankle:756-ay,legY:ly-hy,stance:Math.abs(lx-hx),
   body:cut(jacket,[hx,hy],null,0,756,true),head:cut(head,[nx,ny]),hand:cut(hand,[px,py]),
   upper:cut(upper,[sx,sy],[ex,ey]),lower:cut(lower,[cx,cy],[wx,wy]),
   thigh:cut(leg,[lx,ly],[kx,ky],0,ky+13,true),
   shin:cut(leg,[kx,ky],[ax,ay],ky-15,ay+10),
   boot:cut(leg,[ax,ay],null,ay-12)
 }
 if(art.farUpper){
   const [sx,sy,ex,ey,...upper]=art.farUpper
   const [cx,cy,wx,wy,...lower]=art.farLower
   const [px,py,...hand]=art.farHand
   pieces.far={upper:cut(upper,[sx,sy],[ex,ey]),lower:cut(lower,[cx,cy],[wx,wy]),hand:cut(hand,[px,py])}
 }
 recruitTextures.set(id,pieces)
 return pieces
}
