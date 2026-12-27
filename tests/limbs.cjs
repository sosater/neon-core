const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync('public/walker.js','utf8'),ctx)
function length(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
// Include the cat reach, crossed wrists, and targets beyond the arm span.
for(const [upper,lower] of [[35,36],[29,28],[44,32]]){
 const shoulder=[744,482]
 for(const sign of [-1,1])for(const target of [[701,513],[691,516],[750,534],[505,200],[744,481],shoulder]){
   const [elbow,hand]=ctx.solveLimb(shoulder,target,upper,lower,sign)
   assert(Math.abs(length(shoulder,elbow)-upper)<1e-6)
   assert(Math.abs(length(elbow,hand)-lower)<1e-6)
   assert(length(shoulder,hand)<=upper+lower)
 }
}
console.log('Fixed-length elbow and knee chains passed.')
