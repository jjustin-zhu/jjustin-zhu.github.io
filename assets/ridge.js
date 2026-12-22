
const c=document.querySelector('canvas').getContext('2d');
let n=0;
function draw(){
 const seed=++n*43;
 c.fillStyle='#f3dcb3';c.fillRect(0,0,1100,1050);
 c.fillStyle='#fa5729';c.beginPath();c.arc(550+155*Math.sin(seed),345,161,0,7);c.fill();
 for(let i=0;i<7;i++){
  c.fillStyle=['#d8ac79','#bc9268','#919363','#5b805e','#33645a','#1b483e','#102e29'][i];
  c.beginPath();c.moveTo(0,1050);
  for(let x=0;x<=1100;x++){
   let y=451+i*87;
   for(let j=0;j<8;j++) y+=92*Math.pow(.54,j)*Math.sin(x/180*2**j+seed*(i+1)+j*37);
   c.lineTo(x,y);
  }
  c.lineTo(1100,1050);c.fill();
 }
 for(let i=0;i<55000;i++){
  c.fillStyle=i%2?'#ffffff19':'#28160410';c.fillRect(Math.random()*1100,Math.random()*1050,2,2);
 }
 document.querySelector('output').value='Ridge No. '+String(n).padStart(2,'0');
}
document.querySelector('#shuffle').onclick=draw;draw();
