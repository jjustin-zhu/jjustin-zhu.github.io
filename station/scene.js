import * as T from './three.js'
import {dirs,hidden} from './rules.js'
const paint=['#ed474c','#167ddc','#ffba12','#24b86c','#a36bf4','#ff79b2','#00c8ce','#ff7628']
export const names=['红','蓝','黄','绿','紫','粉','青','橙']
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,6.4,-6.4,.1,100)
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
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold 92px sans-serif';c.fillText(str,128,69,238)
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
 for(let sign of [-1,1])box(g,'#fff',l/2-.24,.5,sign*.091,.31,.035,.095).rotation.y=sign*.72
 return g
}
function person(color,x){
 const g=group(world,x,0,-5.76),h=paint[color]
 g.scale.setScalar(1.18)
 ball(g,'#abae96',.035,.02,0,.29,.02,.21)
 for(let i of [-1,1]){
  ball(g,glass,i*.095,.12,0,.073,.13,.095)
  ball(g,h,i*.176,.33,.02,.065,.13,.072)
 }
 ball(g,h,0,.34,0,.17,.21,.16)
 const head=group(g,0,.55,.045);head.rotation.x=-.86
 ball(head,'#ffe0b4',0,0,0,.204,.21,.2)
 ball(head,h,0,.115,-.06,.23,.173,.218)
 ball(head,h,0,.118,.095,.226,.035,.15)
 for(let i of [-1,1])ball(head,glass,i*.072,.005,.189,.026,.038,.027)
 return g
}
let cars,bays,crowd,unit,marks
const place=(i,n)=>(i-(n-1)/2)*10.7/n
const qx=i=>-5+i*.71
export function draw(){renderer.render(scene,cam)}
export function show(s,click){
 world.clear();marks=[];cars=new Map();bays=[];crowd=[]
 let ui=document.querySelector('#controls');ui.replaceChildren()
 unit=9.6/s.size
 box(world,'#f9dfaa',0,-.2,-5.79,11.55,.4,1.38)
 box(world,road,0,-.21,-3.99,11.55,.4,2.03)
 box(world,'#e4e2cd',0,-.20,2.09,10.08,.35,9.98)
 box(world,road,0,-.09,2.09,9.7,.18,9.7)
 for(let i=0;i<=s.size;i++){
  const a=-4.8+i*unit
  box(world,'#718296',a,.003,2.09,.018,.006,9.6)
  box(world,'#718296',0,.003,a+2.09,9.6,.006,.018)
 }
 for(let side of [-1,1])for(let i=0;i<6;i++){
  let x=side*5.52,z=-2.15+i*1.61
  ball(world,'#579b77',x+.05,0,z,.38,.03,.38)
  ball(world,i%2?'#4bb078':'#6cbe6d',x,.32,z,.37,.45,.37)
  ball(world,'#9ad479',x-.09,.59,z,.22,.24,.22)
 }
 s.queue.slice(0,s.n>=61?8:15).forEach((v,i)=>crowd.push(person(v,qx(i))))
 s.bays.forEach((v,i)=>{
  let x=place(i,s.bays.length)
  for(let j of [-1,1])box(world,trim,x+j*.64,.005,-4,.036,.01,1.52)
  box(world,trim,x,0,-4.76,1.31,.02,.04)
  if(v){let g=vehicle(v);g.scale.set(1.6/(v.len-.15),.8,1);g.rotation.y=Math.PI/2;g.position.set(x,0,-4);bays[i]=g;tag(g,v.load+'/'+v.cap,0,1,0,.94,.43)}
  else marks[i]=tag(world,String(i+1),x,.02,-4,.58,.35,'#c8dbdd','#435567')
 })
 for(let v of s.cars){
  const [dx,dz]=dirs[v.d],m=hidden(s,v),g=vehicle(v,m)
  const x=(v.x+.5+dx*(v.len-1)/2)*unit-4.8,z=(v.y+.5+dz*(v.len-1)/2)*unit-4.8+2.09
  g.position.set(x,0,z);g.rotation.y=-v.d*Math.PI/2;g.scale.setScalar(unit)
  cars.set(v.id,g)
  const locked=s.cars.find(w=>w.id===v.lock),key=s.cars.find(w=>w.lock===v.id)
  let str=v.ice>s.moves.length?'❄'+(v.ice-s.moves.length):locked?'L'+v.lock:key?'K'+v.id:m?'?':String(v.cap)
  let arrow=['→','↓','←','↑'][v.d]
  let t=tag(g,arrow+str,0,.76,0,Math.max(.75,.54/unit),Math.max(.38,.31/unit),locked||key?'#ffe16b':'white')
  g.userData.label=t
  const p=new T.Vector3(x,.46*unit,z).project(cam)
  const b=document.createElement('button')
  b.dataset.car=v.id;b.setAttribute('aria-label',(m?'神秘':names[v.color])+'车 '+arrow+' '+str)
  const w=unit*(dx?v.len:1)/12*100,h=unit*(dz?v.len:1)*.842/12.8*100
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
 g.userData.label.visible=false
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
  g.position.copy(path.getPointAt(f))
  g.rotation.y=-Math.atan2(dir.z,dir.x)
  const a=Math.min(1,f*5),b=Math.max(0,1-(1-f)*6)
  const k=Math.min(.66,1.22/v.len)
  g.scale.set(unit*(1-a)+k*(a-b)+b*1.6/(v.len-.15),unit*(1-a)+.7*a+.1*b,unit*(1-a)+.62*a+.38*b)
 })
 bays[result.slot]=g
 const times=[],loads=new Map()
 result.events.forEach((e,i)=>{
  let k=times.length?times[i-1]+(result.events[i-1].full?4:1):0
  times.push(k)
  if(e.full)loads.set(e.slot,k+3)
 })
 if(!times.length)return
 let walkers=result.events.map((e,i)=>crowd[i]||person(e.color,qx(i)))
 await tween((times.at(-1)+7)*85/speed,u=>{
  let tick=(times.at(-1)+7)*u
  walkers.forEach((obj,i)=>{
   let f=Math.max(0,Math.min(1,(tick-times[i])/3))
   obj.visible=f<1
   obj.position.set(qx(Math.max(0,i-times.reduce((sum,t)=>sum+Math.min(1,Math.max(0,tick-t)),0)))*(1-f)+place(result.events[i].slot,s.bays.length)*f,Math.abs(Math.sin(f*10))*.11,-5.76+1.76*f)
   obj.rotation.z=Math.sin(f*12)*.14
   obj.scale.setScalar(1.18*(1-.9*f**5))
  })
  const shifted=times.reduce((sum,t)=>sum+Math.min(1,Math.max(0,tick-t)),0)
  for(let i=times.length;i<crowd.length;i++)crowd[i].position.x=qx(i-shifted)
  for(const [i,t] of loads){
   let f=Math.max(0,Math.min(1,(tick-t)/4)),car=bays[i]
   car.position.x=place(i,s.bays.length)+f*f*13;car.position.z=-4-.6*f;car.rotation.y=Math.PI/2*(1-f)
  }
 })
}
function resize(){renderer.setSize(canvas.clientWidth,canvas.clientWidth*12.8/12,false);draw()}
canvas.style.aspectRatio='12 / 12.8';window.addEventListener('resize',resize);resize()
