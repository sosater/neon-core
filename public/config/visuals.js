// Native pixel units. IDs 0–2 are player classes, 3–5 veterans, 6–11 recruits.
const pixelArt=Object.freeze({
 rose:'#ff3382',ice:'#39ebff', // district signs and reflections only
 figure:54, detail:2, roomGrid:3, streetWidth:952, cabinWidth:384,
 introWidths:{horizon:640,moon:120,jet:144,roof:640,facade:640,window:576}
})
// Clothes and hair each use a shadow, a local colour and a lit plane.
// Frame offsets are in sprite pixels. Stride length is independent of AI speed.
const cast=[
 // cut, jacket, hair/helmet, trim, shoulder, gait, reach, lean, spring, idle ms
 ['hawk','4a1236 b22163 f63e83','72124a e1127e ff62aa','4cffe8',6,'glide',10,7,2,193],
 ['brute','47142b 842449 c34160','232038 4a3953 94556a','f4aa53',9,'heavy',8,5,1,242],
 ['tuft','7d3817 e3871b ffce43','787596 cacedc fff3e1','ffe05e',6,'stride',11,6,2,215],
 ['mane','592127 c24e24 ff9933','93232c ed5027 ffba4c','ffdb56',7,'prowl',10,8,2,167],
 ['cap','131939 2d467c 577abb','111630 30385f 5571ac','52d9ff',7,'patrol',9,4,1,251],
 ['mask','15152d 363455 686983','171529 333653 666786','ff265a',9,'heavy',9,5,1,285],
 ['tail','62222c e24a21 ff922c','821b36 fe4526 ffc042','7effe2',6,'prowl',12,9,3,179],
 ['tiger','521c18 ab3624 f58837','34132b 94232b f86327','ffe24a',8,'heavy',8,6,2,219],
 ['cap','122241 225490 499ee2','161830 244481 4278be','a2f5ff',6,'patrol',10,5,2,201],
 ['visor','172041 384978 647faa','101d35 304770 6f8ac3','1afaff',8,'stride',9,4,1,227],
 ['visor','101e2b 284358 508591','161834 293e56 587380','45ffd9',7,'glide',11,7,1,202],
 ['mask','181629 413851 766688','160e26 34283d 685372','ff393a',10,'heavy',8,6,1,300]
].map(([cut,cloth,hair,trim,shoulder,gait,reach,lean,spring,beat])=>
 ({cut,cloth:cloth.split(' '),hair:hair.split(' '),trim,shoulder,gait,reach,lean,spring,beat}))

// Shadow, reflected light, neon and white-hot highlights for painted scenery.
const nightPalette=[
 '02030a 060718 0a0a1a 101126 171830 23213c 302c4b 423b5d 575377 767399 9995b4 b7bbd9 dae2f2 fff9f3',
 '09091b 0b1123 0f1b34 152848 223c60 345274 416691 5680ae 7fa9d8 bedcf9',
 '071721 102532 153744 135261 16737e 2291a0 22b6bf 25e1df 67ffed c5fffa',
 '071425 0a263e 0b3958 114c7c 006ca1 118bc3 26b3ed 4fd9f8 98f2ff',
 '130f2c 20173e 342058 462779 623b93 8253ba 9872ef c09bff',
 '180e27 2b1236 481447 711454 9e1d70 ce218b ef37ac ff67ca ffa6d4',
 '1e0f20 35112a 511534 791a40 a5224a db254d ff3863 ff7094 ffb7c6',
 '211628 392034 572a3a 803b46 a74e4e d36c5b ef906d ffba91 fcd3ba',
 '2b181c 492326 76371f a55223 d97324 f3992c ffbd46 ffe58f fff3ca',
 '191b27 302e37 47444a 635a60 827876 a99c8b d7c4aa f6eee2'
].join(' ').split(' ').map(value=>parseInt(value,16))
