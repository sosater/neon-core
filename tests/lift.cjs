const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

// Drive the animation clock without a browser. The room and combat loops must
// stay locked until the passenger is outside, including the first district frame.
for(const returning of [false,true])for(const zone of [0,1]){
 const sounds=[],events=[]
 const context=vm.createContext({
   Image:class {},performance:{now:()=>0},matchMedia:()=>({matches:false}),
   document:{hidden:false,documentElement:{classList:{add(){},remove(){}}}},
   cancelAnimationFrame(){},clearControls(){},setRun(){},frameId:0,
   active:returning,p:{},player:{},room:{},ui:{},menu:{},runButton:{},zone,
   sfx:{elevator:cue=>sounds.push(cue)},clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),
   start(z){events.push('start'+z)},stop(dead){events.push(dead?'dead':'home')},
   resume(){events.push('resume')}
 })
 const run=source=>vm.runInContext(source,context)
 run(fs.readFileSync('public/lift.js','utf8'))
 run(`const noop=()=>{}, g={save:noop,restore:noop,resetTransform:noop,fillRect:noop,canvas:{}}
 const ctx=g,paintRoom=noop,drawStreet=noop,draw=noop
 drawLiftDoor=noop
 drawCabin=noop`)
 run('rideLift(zone,active);rideLift(zone,false)')
 assert.equal(context.room.inert,true)
 run('for(let t=0;t<=7350;t+=30)advanceLift(t)')
 assert.equal(context.active,false)
 assert.equal(context.runButton.hidden,true)
 assert.equal(context.room.hidden,!returning)
 assert.deepEqual(sounds,['call','open','close','ride','arrival','open','close'])
 run('for(let t=7380;transit&&t<8000;t+=30)advanceLift(t)')
 assert.equal(run('transit'),null)
 assert.equal(context.room.inert,false)
 assert.deepEqual(events,returning?['home']:['start'+zone,'resume'])
}
console.log('Outbound and return lift cues, input locks and handoffs passed.')
