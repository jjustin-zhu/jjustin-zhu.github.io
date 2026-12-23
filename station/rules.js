// Vehicles are inserted in reverse solution order. An insertion must have a clear exit.
export const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
export function cells(v){
 const [a,b]=dirs[v.d]
 return Array.from({length:v.len},(_,i)=>[v.x+i*a,v.y+i*b])
}
function blockers(v,cars){
 const [a,b]=dirs[v.d]
 return cars.filter(w=>w!==v&&cells(w).some(([x,y])=>a?(y===v.y&&(x-v.x)*a>=v.len):(x===v.x&&(y-v.y)*b>=v.len)))
}
export function reason(s,v){
 if(v.ice>s.moves.length)return '冰封中，还需派出 '+(v.ice-s.moves.length)+' 辆车'
 if(s.cars.some(w=>w.id===v.lock))return '先派出带钥匙的车'
 if(blockers(v,s.cars).length)return '车头方向被挡住了'
 return ''
}
export const hidden=(s,v)=>v.secret&&blockers(v,s.cars).length>0
export function level(n,legacy=false){
 const first=legacy===true
 let seed=81421+n*967
 const rand=k=>{seed=seed*16807%2147483647;return Math.floor(seed*k/2147483647)}
 const [start,min,max,colors,slots]=[[1,6,10,3,6],[11,10,15,4,5],[21,15,20,5,5],[41,20,30,6,5],[61,30,40,7,4],[81,40,50,8,4]].reverse().find(t=>n>=t[0])
 const original=min+Math.round((max-min)*(n-start)/(start<21?9:19))
 const total=first?original:original+Math.round(8+n*.12)
 let size=first?Math.max(6,Math.ceil(Math.sqrt(original*(n<11?3.9:4.8)))):Math.max(9,Math.ceil(Math.sqrt(total*5.3)))
 const cars=[],taken=new Set()
 for(let id=total-1;id>=0;id--){
  let picks=[]
  for(let t=0;t<180;t++){
   const len=t>115?2:2+rand(legacy?(n<=5?1:n<=15?2:n<=30?3:4):(n<6?3:4))
   const v={id,len,cap:[0,0,4,6,8,12][len],x:rand(size),y:rand(size),d:rand(4),color:id<colors?id:rand(colors)}
   const tiles=cells(v)
   if(tiles.some(([x,y])=>Math.min(x,y)<0||Math.max(x,y)>=size||taken.has(x+','+y))||blockers(v,cars).length)continue
   let weight=rand(6)+cars.filter(w=>blockers(w,[v]).length).length*5
   picks.push({v,weight})
   if(picks.length===8)break
  }
  if(!picks.length){size++;id++;continue}
  let v=picks.sort((a,b)=>b.weight-a.weight)[0].v
  cars.unshift(v);cells(v).forEach(p=>taken.add(p.toString()))
 }
 // Shuffle colors independently of the exit order.
 const palette=Array.from({length:colors},(_,i)=>i)
 for(let i=colors-1;i;i--){let j=rand(i+1);[palette[i],palette[j]]=[palette[j],palette[i]]}
 if(first&&n===1){const start=[[2,1,3],[4,3,0],[2,3,0],[1,1,2],[3,5,3],[5,1,2]];cars.forEach((v,i)=>{[v.x,v.y,v.d]=start[i]})}
 const queue=[],open=[]
 for(const v of cars){
  v.color=palette[v.color]
  if(n>=11&&v.id%7===3)v.ice=Math.min(5,v.id)
  else if(n>=41&&v.id%8===6){v.lock=v.id-2;cars[v.lock].key=true}
  else if(n>=21&&v.id%4===1&&!v.key)v.secret=true
  if(!legacy){
   const variants={2:[['轿车',6],['越野车',8],['敞篷车',5]],3:[['面包车',12],['接驳车',16]],4:[['观光巴士',24],['双层巴士',32]],5:[['铰接大巴',48]]}
   const models=variants[v.len]
   const [model,capacity]=models[(v.id+n)%models.length]
   v.model=model
   v.cap=capacity
  }
  open.push({c:v.color,left:v.cap})
  if(open.length===Math.min(slots-1,2+Math.floor(n/25))||v===cars.at(-1)){
   while(open.length){
    const k=rand(open.length),a=open[k],batch=Math.min(a.left,legacy?1+rand(3):4+rand(7))
    for(let j=0;j<batch;j++)queue.push(a.c)
    a.left-=batch;if(!a.left)open.splice(k,1)
   }
  }
 }
 return {size,cars,queue,slots,bays:Array(slots).fill(null),moves:[],n,total:queue.length}
}
export function send(s,id){
 const v=s.cars.find(w=>w.id===id),slot=s.bays.indexOf(null)
 if(!v||slot<0||reason(s,v))return
 s.moves.push(id);s.cars.splice(s.cars.indexOf(v),1)
 s.bays[slot]={...v,load:0}
 const events=[]
 while(s.queue.length){
  let i=s.bays.findIndex(w=>w&&w.color===s.queue[0])
  if(i<0)break
  const w=s.bays[i],full=++w.load===w.cap
  events.push({slot:i,color:s.queue.shift(),full})
  if(full)s.bays[i]=null
 }
 return {slot,events}
}
export function replay(n,moves,legacy=false){
 let s=level(n,legacy)
 for(let id of moves)if(!send(s,id))throw Error('Invalid move')
 return s
}
export function outcome(s){
 if(!s.queue.length)return 'win'
 if(!s.bays.includes(null)||!s.cars.some(v=>!reason(s,v)))return 'lost'
 return 'play'
}
// Never suggest a move without checking a complete continuation.
export function hint(s){
 const copy=structuredClone(s)
 for(const v of s.cars)if(!send(copy,v.id))return null
 return s.cars[0]?.id
}
