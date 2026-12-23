import * as T from './three.js'
import {dirs,hidden} from './rules.js?v=3'
const paint=['#ed474c','#167ddc','#ffba12','#24b86c','#a36bf4','#ff79b2','#00c8ce','#ff7628']
export const names=['红','蓝','黄','绿','紫','粉','青','橙']
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,9.6,-6.4,.1,100)
cam.position.set(0,25,16);cam.lookAt(0,0,0)
scene.background=new T.Color('#9cdbb6')
scene.add(new T.HemisphereLight(0xfffaff,0xd3e5f3,2))
const sun=new T.DirectionalLight(0xfff0dc,2.1);sun.position.set(-6,14,4);scene.add(sun)
const world=new T.Group();scene.add(world)
const materials=new Map(),boxGeo=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,9)
function group(parent,x=0,y=0,z=0){
 let obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj
}
function mesh(g,geo,color,x,y,z,w,h,d){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.74}))
 const m=new T.Mesh(geo,materials.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
}
const box=(g,...args)=>mesh(g,boxGeo,...args),ball=(g,...args)=>mesh(g,orb,...args)
const tags=new Map()
function tag(g,str,x,y,z,w,h,fg='#fff',bg='#193549'){
 let k=[str,w/h,fg,bg].join('|')
 if(!tags.has(k)){
  let b=document.createElement('canvas');b.width=256;b.height=128
  let c=b.getContext('2d');c.fillStyle=bg;c.beginPath();c.roundRect(0,0,256,128,32);c.fill()
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold 92px sans-serif';  c.fillText(str,128,69,238)
  let map=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace
  tags.set(k,new T.SpriteMaterial({map,depthTest:false}))
 }
 let t=new T.Sprite(tags.get(k));t.scale.set(w,h,1);t.position.set(x,y,z);t.renderOrder=5;g.add(t);return t
}
const road='#526578',glass='#153347',trim='#fdf5d8'
function vehicle(v,mask=false){
 let g=group(world),l=v.len-.15,color=mask?'#8795aa':paint[v.color]
 box(g,'#34475a',.04,.02,.06,l,.03,.88)
 for(let x of [-1,1])for(let z of [-1,1])ball(g,'#162834',x*(l/2-.32),.19,z*.39,.18,.18,.09)
 box(g,color,0,.29,0,l-.14,.38,.84)
 for(let x of [-1,1])for(let z of [-1,1]){
  ball(g,color,x*(l/2-.09),.3,z*.30,.095,.18,.12)
  box(g,x===1?trim:'#a52e36',x*(l/2-.052),.34,z*.25,.085,.11,.18)
 }
 box(g,glass,-.06,.52,0,l-.53,.22,.77)
 box(g,color,-.09,.65,0,l-.81,.12,.74)
 for(let i=1;i<v.len;i++)box(g,color,-l/2+.12+i*(l-.35)/v.len,.52,0,.06,.23,.79)
 if(v.model==='敞篷车')box(g,glass,-.13,.72,0,.8,.06,.59)
 if(v.model==='越野车')for(let i of [-1,1])box(g,glass,0,.75,i*.31,.95,.08,.06)
 if(v.model==='接驳车')for(let i of [-1,1])box(g,trim,i*.83,.74,0,.27,.07,.46)
 if(v.model==='观光巴士')for(let i of [-1,1])box(g,glass,i*1.08,.75,0,.68,.08,.62)
 if(v.model==='双层巴士'){
  box(g,glass,0,.79,0,l-.35,.22,.79)
  box(g,color,0,.96,0,l-.3,.13,.83)
  for(let i of [-1,1])box(g,trim,i*1.35,1.04,0,.35,.04,.58)
 }
 if(v.model==='铰接大巴'){
  for(let i=-2;i<=2;i++)box(g,i%2?glass:'#849398',i*.106,.53,0,.106,.49,.87)
  for(let j of [-1,1])ball(g,glass,.48,.18,j*.4,.18,.18,.09)
 }
 // The hood and pale headlights mark the front, red lights mark the tail.
 const top=v.model==='双层巴士'?1.08:.78
 box(g,'#153347',l/2-.39,top,0,.27,.05,.72).rotation.z=-.16
 box(g,'#8fcad6',l/2-.33,top+.025,0,.09,.032,.67)
 for(const sign of [-1,1]){
  box(g,'#fff7b5',l/2-.115,.54,.244*sign,.19,.074,.203)
  box(g,'#81162d',-l/2+.118,.55,.248*sign,.2,.08,.215)
  box(g,'#ff3432',-l/2+.118,.598,.248*sign,.13,.034,.148)
 }
 return g
}
function person(color){
 const g=group(world),h=paint[color],body=group(g),limbs=[]
 ball(g,'#bfae85',0,.012,0,.235,.012,.15)
 ball(body,h,0,.42,0,.163,.204,.13)
 ball(body,h,0,.725,.025,.196,.2,.196)
 for(const sign of [-1,1]){
  const arm=group(body,.172*sign,.52,0),leg=group(body,.086*sign,.297,0)
  ball(arm,h,0,-.117,0,.06,.16,.062)
  ball(leg,h,0,-.085,0,.077,.113,.078)
  const knee=group(leg,0,-.147,0)
  ball(knee,h,0,-.062,0,.062,.088,.064)
  ball(knee,glass,0,-.118,.037,.072,.048,.096)
  limbs.push({arm,leg,knee,sign})
 }
 g.userData={body,limbs}
 return g
}
// One stride per cycle. The trailing knee bends during the swing.
function walk(g,phase,heading){
 const {body,limbs}=g.userData
 g.rotation.y=heading
 const pace=reduced.matches?0:1
 body.position.y=pace*(.018-.022*Math.cos(phase*2))
 body.rotation.z=.065*Math.sin(phase)*pace
 body.rotation.x=.095*pace
 for(const {arm,leg,knee,sign} of limbs){
  const swing=sign*Math.sin(phase)*pace
  arm.rotation.x=.86*swing
  arm.rotation.z=sign*.15
  leg.rotation.x=-.69*swing-.12*pace
  knee.rotation.x=pace*(.14+.85*Math.max(0,sign*Math.cos(phase)))
 }
}
let cars,bays,crowd,unit,marks
const place=(i,n)=>(i-(n-1)/2)*10.7/n
const seats=8
let angle=0,halo,moving=false,last=0,entry=0,firstShow=true
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
// At dispatch the lead rider lines up with the curb. New arrivals follow the path from behind.
const approach=new T.CatmullRomCurve3([[0,-9.99],[1.6,-10.04],[3.3,-10.27],[5.9,-10.26],[7.1,-10.26]].map(([x,z])=>new T.Vector3(x,.08,z)))
function lineup(obj,i,limit,offset=0){
 const t=angle-i*Math.PI/4-offset
 obj.visible=i<limit
 if(!obj.visible)return
 let heading
 if(t< -Math.PI){
  const u=Math.min(1,(-t-Math.PI)*2.5/approach.getLength())
  obj.position.copy(approach.getPointAt(u))
  const dir=approach.getTangentAt(u)
  heading=Math.atan2(-dir.x,-dir.z)
 }else{
  obj.position.set(2.65*Math.sin(t),.08,-8+1.99*Math.cos(t))
  heading=Math.atan2(2.65*Math.cos(t),-1.99*Math.sin(t))
 }
 obj.scale.setScalar(1.34+.085*(obj.position.z+8))
 walk(obj,t*14,heading)
}
function rotate(){
 crowd.forEach((o,i)=>lineup(o,i,seats,entry))
 halo.visible=!!crowd.length
 if(crowd.length)halo.position.set(crowd[0].position.x,.08,crowd[0].position.z)
}
function idle(t){
 requestAnimationFrame(idle)
 if(moving||!crowd?.length||reduced.matches||t-last<35)return
 const dt=Math.min(75,t-last)/1000
 if(entry>0)entry=Math.max(0,entry-dt*1.1)
 else angle+=dt*.57
 last=t;rotate();draw()
}
requestAnimationFrame(idle)
const ringGeo=new T.RingGeometry(.49,.63,48)
const loop=new T.RingGeometry(.69,1.32,80)
function plaza(){
 box(world,'#8fcf9c',0,-.18,-8.3,12,.33,6.7)
 const lane=mesh(world,loop,'#fff1c1',0,.03,-8,2.65,1.99,1)
 lane.rotation.x=-Math.PI/2
 for(let j=0;j<36;j++){
  const point=approach.getPointAt(j/35),dir=approach.getTangentAt(j/35)
  const yaw=Math.atan2(-dir.z,dir.x)
  box(world,'#fff1c1',point.x,.016,point.z,.27,.03,1.32).rotation.y=yaw
  for(const k of [-1,1])box(world,'#e0b879',point.x-dir.z*k*.68,.02,point.z+dir.x*k*.68,.26,.06,.075).rotation.y=yaw
 }
 ball(world,'#48846c',0,.02,-8,1.83,.15,1.38)
 ball(world,'#f4e6c5',0,.12,-8,1.68,.13,1.25)
 ball(world,'#57cdda',0,.19,-8,1.49,.13,1.09)
 for(let j=0;j<9;j++){
  const t=j*Math.PI*2/9
  ball(world,'#d9fcff',Math.cos(t)*.55,.45,-8+Math.sin(t)*.38,.085,.15,.08)
 }
 ball(world,'#ffe5a1',0,.46,-8,.29,.36,.29)
 ball(world,'#bdf8ff',0,.76,-8,.55,.12,.41)
 ball(world,'#ecffff',0,.97,-8,.12,.32,.12)
 for(let sign of [-1,1])for(let z of [-10.1,-8.85,-7.3,-5.95]){
  if(sign===1&&z===-10.1)continue
  let x=sign*(4.44+.58*Math.sin(z*4))
  ball(world,'#5ba977',x,.03,z,.89,.12,.71)
  ball(world,'#208465',x,.4,z,.6,.65,.56)
  ball(world,'#8dc453',x-.09,.73,z,.49,.48,.48)
  for(let j=0;j<3;j++)ball(world,['#fffddd','#ff9163','#ffd050'][j],x-.35+j*.27,.21,z+.52,.105,.11,.11)
 }
 halo=mesh(world,ringGeo,'#ff9712',0,.08,-6,1.12,1.12,1)
 halo.rotation.x=-Math.PI/2
}
function meter(g,frac){
 const bar=group(g,0,1,0)
 box(bar,glass,0,0,0,1.28,.1,.23)
 const fill=box(bar,'#8fff9e',0,.064,0,1,.02,.15)
 g.userData.fill=fill
 setLoad(g,frac)
}
function setLoad(g,f){
 const fill=g.userData.fill
 fill.scale.x=1.19*f;fill.position.x=(f-1)*.595
}
export function draw(){renderer.render(scene,cam)}
export function show(s,click){
 if(firstShow&&!reduced.matches)entry=2.55
 firstShow=false
 moving=false;world.clear();marks=[];cars=new Map();bays=[];crowd=[]
 let ui=document.querySelector('#controls');ui.replaceChildren()
 unit=9.6/s.size
 plaza()
 box(world,road,0,-.21,-3.99,11.55,.4,2.03)
 box(world,'#e4e2cd',0,-.20,2.09,10.08,.35,9.98)
 box(world,road,0,-.09,2.09,9.7,.18,9.7)
 for(let side of [-1,1])for(let i=0;i<6;i++){
  let x=side*5.52,z=-2.15+i*1.61
  ball(world,'#579b77',x+.05,0,z,.38,.03,.38)
  ball(world,i%2?'#4bb078':'#6cbe6d',x,.32,z,.37,.45,.37)
  ball(world,'#9ad479',x-.09,.59,z,.22,.24,.22)
 }
 const limit=s.n>=61?5:seats
 s.queue.slice(0,limit).forEach((v,i)=>{
  const obj=person(v);lineup(obj,i,limit);crowd.push(obj)
 })
 rotate()
 s.bays.forEach((v,i)=>{
  let x=place(i,s.bays.length)
  for(let j of [-1,1])box(world,trim,x+j*.64,.005,-4,.036,.01,1.52)
  box(world,trim,x,0,-4.76,1.31,.02,.04)
  if(v){let g=vehicle(v);g.scale.set(1.6/(v.len-.15),.8,1);g.rotation.y=Math.PI/2;g.position.set(x,0,-4);bays[i]=g;meter(g,v.load/v.cap)}
  else marks[i]=tag(world,'P',x,.02,-4,.58,.35,'#c8dbdd','#435567')
 })
 for(let v of s.cars){
  const [dx,dz]=dirs[v.d],m=hidden(s,v),g=vehicle(v,m)
  const x=(v.x+.5+dx*(v.len-1)/2)*unit-4.8,z=(v.y+.5+dz*(v.len-1)/2)*unit-4.8+2.09
  g.position.set(x,0,z);g.rotation.y=-v.d*Math.PI/2;g.scale.setScalar(unit*.68)
  cars.set(v.id,g)
  const locked=s.cars.find(w=>w.id===v.lock),key=s.cars.find(w=>w.lock===v.id)
  const pair=id=>String.fromCharCode(65+Math.floor(id/8))
  let str=v.ice>s.moves.length?'❄':locked?'L'+pair(v.lock):key?'K'+pair(v.id):m?'?':''
  let direction=['向右','向下','向左','向上'][v.d]
  let t=str?tag(g,str,0,.83,0,1,.58,locked||key?'#ffe16b':'white'):null
  g.userData.label=t
  const p=new T.Vector3(x,.32*unit,z).project(cam)
  const b=document.createElement('button')
  b.dataset.car=v.id
  b.title=(m?'神秘车辆':names[v.color]+(v.model||'车'))+(v.ice>s.moves.length?' · 冰封':'')
  b.setAttribute('aria-label',(m?'神秘':names[v.color])+'车 '+direction+' '+str)
  const w=unit*(dx?v.len:1)/12*100,h=unit*(dz?v.len:1)*.842/16*100
  Object.assign(b.style,{left:((p.x+1)*50-w/2)+'%',top:((1-p.y)*50-h/2)+'%',width:w+'%',height:h+'%'})
  b.onclick=()=>click(v.id);ui.append(b)
 }
 draw()
}
function tween(ms,fn){
 return new Promise(resolve=>{
  let start=performance.now()
  function frame(t){let u=Math.min(1,Math.max(0,(t-start)/ms));fn(u);draw();if(u<1)requestAnimationFrame(frame);else resolve()}
  requestAnimationFrame(frame)
 })
}
export async function bump(v){
 const g=cars.get(v.id),start=g.position.clone(),[dx,dz]=dirs[v.d]
 await tween(200,u=>{let k=Math.sin(Math.PI*u)*unit*.14;g.position.set(start.x+dx*k,0,start.z+dz*k)})
}
export async function drive(v,result,s,speed){
 const g=cars.get(v.id),[dx,dz]=dirs[v.d],start=g.position.clone()
 moving=true
 const startAngle=angle-entry
 entry=0
 if(g.userData.label)g.userData.label.visible=false
 const dest=place(result.slot,s.bays.length)
 marks[result.slot].visible=false
 // Follow the outbound lane to the curb, then turn along the transfer lane.
 const side=dx||Math.sign(start.x)||1
 const points=[start.clone()]
 const via=(x,z)=>points.push(new T.Vector3(x,.08,z))
 if(dz>0){via(start.x,7.68);via(side*5.6,7.68)}
 if(dx)via(side*5.6,start.z)
 via(dz<0?start.x:side*5.6,-2.99)
 via(dest,-2.99);via(dest,-4)
 const path=new T.CatmullRomCurve3(points,false,'catmullrom',.16)
 await tween((520+path.getLength()*22)/speed,u=>{
  const f=u*u*(3-2*u),dir=path.getTangentAt(f)
  angle=startAngle+.5*f
  rotate()
  g.position.copy(path.getPointAt(f))
  g.rotation.y=-Math.atan2(dir.z,dir.x)
  const a=Math.min(1,f*5),b=Math.max(0,1-(1-f)*6)
  const k=Math.min(.66,1.22/v.len)
  g.scale.set(unit*.68*(1-a)+k*(a-b)+b*1.6/(v.len-.15),unit*.68*(1-a)+.7*a+.1*b,unit*.68*(1-a)+.62*a+.38*b)
 })
 bays[result.slot]=g
 meter(g,0)
 const times=[],loads=new Map()
 result.events.forEach((e,i)=>{
  let k=times.length?times[i-1]+(result.events[i-1].full?4:1):0
  times.push(k)
  if(e.full)loads.set(e.slot,k+3)
 })
 if(!times.length)return
 const launch=angle
 const limit=s.n>=61?5:seats
 const colors=result.events.map(e=>e.color).concat(s.queue.slice(0,limit))
 const walkers=colors.map((color,i)=>crowd[i]||person(color))
 const oldLoads=bays.map(b=>b?.userData.fill.scale.x||0)
 const sizes=bays.map((b,i)=>b?result.events.filter(e=>e.slot===i).length:0)
 const remaining=s.bays.map(b=>b?(b.cap-b.load)/b.cap:0)
 halo.visible=false
 await tween(Math.min(4000,(times.at(-1)+7)*45)/speed,u=>{
  let tick=(times.at(-1)+7)*u
  const shifted=times.reduce((sum,t)=>sum+Math.min(1,Math.max(0,tick-t)),0)
  const boarded=bays.map(()=>0)
  walkers.forEach((obj,i)=>{
   if(i>=times.length||tick<times[i]){
    // Keep the waiting group on its current arc. Incoming riders enter from the rear.
    lineup(obj,i-shifted,limit,i>=limit?launch:0)

    return
   }
   const f=Math.min(1,(tick-times[i])/3)
   if(f===1)boarded[result.events[i].slot]++
   obj.visible=f<1
   const target=place(result.events[i].slot,s.bays.length)
   const arc=i<limit?launch%(2*Math.PI):0
   const theta=arc>Math.PI?arc-2*Math.PI:arc
   const turn=Math.min(.65,Math.abs(theta)*.4)
   const a=theta*(1-Math.min(1,f/(turn||1)))
   const progress=Math.max(0,(f-turn)/(1-turn))
   obj.position.set(2.65*Math.sin(a)+target*progress,.09,-8+1.99*Math.cos(a)+2.01*progress)
   walk(obj,f*12,progress?Math.atan2(target,2):Math.atan2(-Math.cos(a)*Math.sign(theta),Math.sin(a)*Math.sign(theta)))
   obj.scale.setScalar(1.38*(1-.9*f**5))
  })
  bays.forEach((b,i)=>{
   if(!sizes[i])return
   const old=oldLoads[i]/1.19
   setLoad(b,old+(1-remaining[i]-old)*boarded[i]/sizes[i])
  })
  for(const [i,t] of loads){
   let f=Math.max(0,Math.min(1,(tick-t)/4)),car=bays[i]
   car.position.x=place(i,s.bays.length)+f*f*13;car.position.z=-4-.6*f;car.rotation.y=Math.PI/2*(1-f)
  }
 })
 if(times.length>=limit)angle=0
}
function resize(){renderer.setSize(canvas.clientWidth,canvas.clientWidth*16/12,false);draw()}
canvas.style.aspectRatio='12 / 16';window.addEventListener('resize',resize);resize()
