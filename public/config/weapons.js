// IDs are persisted in neon01.gun and index neon01.attachments.
// The catalog order sets the gear carousel. Entries without a name are NPC-only.
// Cycle and load are seconds. Reach is the targeting radius, range is bullet travel.
const weaponCatalog=[
 {id:0,name:'Пистолет',profile:'pistol',barrel:7.3,
  capacity:12,reach:145,cycle:.29,load:1.4,spread:[0],speed:710,range:255,damage:24,
  enemySpeed:345,enemyDamage:14,sound:'pistol',volume:.97,reloadSound:'reload',
  attachment:{name:'Коллиматор',price:300,style:'sight'}},
 {id:1,name:'Дробовик',profile:'shotgun',barrel:12.3,
  capacity:5,reach:95,cycle:.77,load:2.4,spread:[-.104,0,.104],speed:570,range:155,damage:24,
  enemySpeed:345,enemyDamage:14,sound:'shotgun',volume:.81,reloadSound:'pump',
  attachment:{name:'Дульная насадка',price:450,style:'muzzle'}},
 {id:2,profile:'smg',capacity:18,cycle:.12,load:1.55,spread:[0],damage:6,speed:370,range:255,
  sound:'smg',volume:.56,reloadSound:'reload'},
 {id:3,profile:'rifle',capacity:20,cycle:.21,load:2,spread:[0],damage:10,speed:475,range:255,
  sound:'rifle',volume:.82,reloadSound:'reload'},
 {id:4,name:'Винтовка «Вектор-74»',profile:'rifle',barrel:13,
  capacity:30,reach:174,cycle:.145,load:1.9,spread:[0],damage:14,speed:845,range:255,cone:.76,bloom:.28,
  sound:'vector',volume:.77,reloadSound:'magazine',
  attachment:{name:'Передняя рукоять',price:500,style:'grip'}},
 {id:5,name:'Винтовка «Бастион»',profile:'battle',barrel:15,
  capacity:20,reach:196,cycle:.205,load:2.26,spread:[0],damage:22,speed:910,range:255,cone:.66,bloom:.44,
  sound:'bastion',volume:.67,reloadSound:'magazine',
  attachment:{name:'Оптический прицел',price:640,style:'scope'}},
 {id:6,name:'ПП «Рой»',profile:'smg',barrel:8.6,
  capacity:32,reach:114,cycle:.09,load:1.48,spread:[0],damage:9,speed:655,range:255,cone:1.12,bloom:.18,
  sound:'swarm',volume:.59,reloadSound:'magazine',
  attachment:{name:'Компенсатор',price:400,style:'muzzle'}},
 // NPC shotguns. The district damage bonus is shared across the pellets.
 {id:7,profile:'shotgun',capacity:2,cycle:.77,load:1.75,spread:[-.115,0,.115],
  damage:6,zoneBonus:2,speed:345,range:155,sound:'shotgun',volume:.81,reloadSound:'pump'},
 {id:8,profile:'shotgun',capacity:5,cycle:.77,load:2.4,spread:[-.08,0,.08],
  damage:5,zoneBonus:2,speed:345,range:155,sound:'shotgun',volume:.81,reloadSound:'pump'}
]
const arms=Object.fromEntries(weaponCatalog.map(w=>[w.id,w]))
const loadout=weaponCatalog.filter(w=>w.name).map(w=>w.id)
const attachmentSpread=.8
