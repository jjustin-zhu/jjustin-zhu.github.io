import assert from 'node:assert/strict'
import {level,send,outcome,cells,reason,replay,hint} from '../station/rules.js'
for(let i=1;i<=100;i++){
 const old=level(i,true), previous=level(i,2)
 const s=level(i),tiles=s.cars.flatMap(cells).map(String)
 assert(s.size>old.size&&s.cars.length>old.cars.length)
 assert(s.total>previous.total)
 send(previous,0)
 assert.deepEqual(replay(i,[0],2),previous)
 assert.equal(new Set(tiles).size,tiles.length)
 assert.equal(hint(s),0)
 assert.equal(s.total,s.cars.reduce((k,v)=>k+v.cap,0))
 const blocked=s.cars.find(v=>reason(s,v))
 if(blocked)assert.equal(send(s,blocked.id),undefined)
 for(const v of [...s.cars]){
  assert.equal(outcome(s),'play')
  assert(send(s,v.id))
  if(s.moves.length===2)assert.deepEqual(replay(i,s.moves),s)
 }
 assert.equal(outcome(s),'win')
 assert(s.bays.every(v=>!v))
}
console.log('100 routes passed')
