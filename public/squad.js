// The AI and weapon loadout use the same persistent family IDs as the cels.
const squad=[
 {skin:3,gun:2,hp:52,size:32,pace:46,stop:44,burst:3,delay:1.75,drive:1.15},
 {skin:4,gun:0,hp:60,size:33,pace:32,stop:76,burst:1,delay:1.55,drive:.84},
 {skin:5,gun:3,hp:95,size:37,pace:28,stop:97,burst:2,delay:1.85,drive:.93}
]
// Keep the encounter layout stable. Each district starts with all six new
// looks, then rotates the veteran and two recruits through its two slots.
const squadVisits=[]
function nextSquad(zone){
 const visit=squadVisits[zone]??0
 squadVisits[zone]=visit+1
 const pairs=squad.map((base,family)=>[
   ...recruits.filter(r=>r.family===family).map(r=>({...base,...r})),base
 ])
 const used=squad.map(()=>0)
 return enemySlots.map(family=>{
   const index=used[family]++
   const slot=zone?1-index:index
   return pairs[family][(visit+slot)%pairs[family].length]
 })
}
// Model IDs never depend on front-to-back draw order or a surviving slot.
function enemyCast(role){
 return role.variant?5+role.variant:role.skin
}
