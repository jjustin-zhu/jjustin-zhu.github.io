import {level,send,replay,reason,outcome,hint} from './rules.js?v=3'
import {show,bump,drive,names} from './scene.js?v=4'
const $=id=>document.getElementById(id)
let s,unlocked=1,finished=0,busy=false,fast=0,extra=false
let legacy=false
const key='colorStation-v3'
function save(){
 try{localStorage.setItem(key,JSON.stringify({legacy,unlocked,finished,n:s.n,moves:s.moves,extra,fast}))}catch{}
}
function restore(n,moves=[]){
 s=replay(n,moves,legacy)
 if(extra)s.bays.push(null)
}
function render(note){
 busy=false
 const result=outcome(s)
 $('level').innerHTML=Array.from({length:100},(_,i)=>'<option value="'+(i+1)+'" '+(i>=unlocked?'disabled':'')+'>'+(i<finished?'✓ ':'')+'第 '+(i+1)+' 关</option>').join('')
 $('level').value=s.n
 $('front').textContent=s.queue.length?'队首 · '+names[s.queue[0]]+'色　｜　空位 '+s.bays.filter(v=>!v).length:'乘客全部出发'
 $('count').textContent=(s.total-s.queue.length)+' / '+s.total+' 人'
 $('bar').max=s.total;$('bar').value=s.total-s.queue.length
 $('speed').textContent=fast?'3× 动画':'1× 动画'
 $('end').hidden=result==='play'
 if(result!=='play'){
  const win=result==='win'
  document.querySelector('h2').textContent=win?(s.n===100?'百关通关！':'第 '+s.n+' 关完成'):'车位已满，队首无法上车'
  $('next').textContent=win?(s.n===100?'从第一关重玩':'下一关'):'撤回一步'
  $('next').onclick=()=>win?start(s.n%100+1):undo()
 }
 $('feedback').textContent=note||(!s.moves.length?'浅黄灯是车头，红灯是车尾。先接金圈里的乘客。':'给队首的'+names[s.queue[0]]+'色乘客留一个车位。')
 if(result==='win')$('feedback').textContent='全部送达 · 共派出 '+s.moves.length+' 辆车'
 $('controls').inert=result!=='play'
 $('undo').disabled=!s.moves.length
 $('hint').disabled=result!=='play'
 $('extra').disabled=extra||result==='win'
 $('level').disabled=$('reset').disabled=false
 $('stats').textContent=(legacy?'旧局 · ':'')+s.size+' × '+s.size+'　剩 '+s.cars.length+' 辆'
 show(s,click);save()
}
function start(n){legacy=false;extra=false;restore(n);render()}
function undo(){if(busy||!s.moves.length)return;restore(s.n,s.moves.slice(0,-1));render('已撤回上一次派车')}
async function click(id){
 if(busy||outcome(s)!=='play')return
 const v=s.cars.find(w=>w.id===id),message=reason(s,v)
 busy=true
 for(let k of ['undo','hint','reset','extra','level'])$(k).disabled=true
 if(message){await bump(v);render(message);return}
 let result=send(s,id)
 if(outcome(s)==='win'){
  finished=Math.max(finished,s.n);unlocked=Math.min(100,finished+1)
 }
 save()
 $('feedback').textContent=names[v.color]+(v.model||'车')+'前往 '+(result.slot+1)+' 号位 · '+v.cap+' 座'
 try{await drive(v,result,s,fast?3:1)}finally{render()}
}
$('reset').onclick=()=>start(s.n)
$('level').onchange=e=>start(+e.target.value)
$('undo').onclick=undo
$('extra').onclick=()=>{extra=true;s.bays.push(null);render('本关已增加一个临时车位')}
$('speed').onclick=()=>{fast=1-fast;$('speed').textContent=fast?'3× 动画':'1× 动画';save()}
$('hint').onclick=()=>{
 let id=hint(s)
 if(id==null){$('feedback').textContent='尚未找到可靠路线，请撤回一步或增加车位。';return}
 document.querySelector('[data-car="'+id+'"]').classList.add('hint')
 $('feedback').textContent='点击黄框中的车辆，这条路线可以通关。'
}
try{
 const current=localStorage.getItem(key)
 const previous=localStorage.getItem('colorStation-v2')
 const data=JSON.parse(current||previous||localStorage.getItem('colorStation-v1'))
 legacy=current?data?.legacy:(data?.moves?.length?(previous&&!data.legacy?2:true):false)
 if(data){({extra,fast,unlocked,finished}=data);restore(data.n,data.moves)}
}catch{extra=false}
if(!s)s=level(1)
render()
