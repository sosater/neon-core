const mods=['Броня +40 HP','Сервопривод +25% скорости','Оптика +40 м • −18% разброса']
function panel(title,note,actions){
 clearControls()
 runButton.hidden=true;ui.hidden=true;menu.hidden=false
 menu.innerHTML='<div><small>2187  /  СЕКТОР 07</small><h1>NEON<b>//</b><br>CORE</h1><small>€$ '+data.cash+'  •  '+heroes[data.hero].name+'</small></div><section><small>'+title+'</small><p>'+note+'</p></section>'
 actions.forEach(([label,fn],i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;if(i===actions.length-1)b.className='go';$('section').append(b)})
}

function workbench(){
 const index=data.gun
 const {name,price}=arms[index].attachment
 const reduction=Math.round(100*(1-attachmentSpread))
 const fitted=data.attachments[index]
 panel('ВЕРСТАК • '+arms[index].name, 'Баланс €$ '+data.cash+' • '+name+' уменьшает разброс на '+reduction+'%. Суммарное снижение сейчас '+Math.round((1-accuracyFactor(index))*100)+'%.',[
 [fitted?name+' ✓':'Установить • €$ '+price,()=>{
   if(fitted)return
   if(data.cash<price){$('section p').textContent='Не хватает €$ '+(price-data.cash);return}
   data.cash-=price;data.attachments[index]=true
   home(name+' установлен • разброс −'+reduction+'%')
 }],['Снаряжение',gear],['В квартиру',()=>home()]])
}
function gear(){
 const weapon=arms[data.gun]
 const stats='Магазин '+weapon.capacity+' • Дальность '+weapon.reach+' м • Перезарядка '+weapon.load.toLocaleString('ru')+' с'
 panel('ЭКИПИРОВКА',heroes[data.hero].description+'<br>'+stats,[
 ['Класс   ‹ '+heroes[data.hero].name+' ›',()=>{data.hero=(data.hero+1)%heroes.length;gear()}],
 ['Оружие  ‹ '+weapon.name+' ›',()=>{
   data.gun=loadout[(loadout.indexOf(data.gun)+1)%loadout.length]
   gear()
 }],...(data.rooms[0]?[['Обвесы • Верстак',workbench]]:[]),['Сохранить',()=>home()]])}
function shop(note='Установка для всех классов'){
 const price=i=>(i+1)*(200-20*data.rooms[1])
 panel('КЛИНИКА',note,[...mods.map((name,i)=>[name+(data.mods.includes(i)?' ✓':' • '+price(i)),()=>{
 if(data.mods.includes(i))return
 const cost=price(i)
 if(data.cash<cost)return shop('Не хватает €$ '+(cost-data.cash))
 data.cash-=cost;data.mods.push(i);home('Установлено • '+name)
 }]),['Назад',()=>home()]])}
function map(){panel('РАЙОНЫ','Вернись к лифту с чипами. Один даст чертёж, три откроют порт.',[
 ['01   Нижний сектор',()=>rideLift(0)],['02   Порт '+(data.open?'':'• закрыт'),()=>data.open&&rideLift(1)],['Назад',()=>home()]])}

function pausePanel(){panel('ПАУЗА','WASD • Shift — бег • пробел — огонь • R — перезарядка. При отступлении теряется половина добычи. <a style="color:#92ffef" href="audio/CREDITS.txt" target="_blank" rel="noopener">Авторы звуков</a>',[['Кнопка огня • '+fireStyles[data.fireStyle||0][0],chooseFire],['Отступить',()=>stop(true)],['Продолжить',resume]])}
