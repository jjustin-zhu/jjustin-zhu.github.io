const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function flower(x,y,r,color){
  return `<g transform="translate(${x} ${y}) rotate(15)">${repeat(6,i=>`<ellipse rx="${r*.43}" ry="${r*.55}" cy="-${r*.5}" fill="${color}" transform="rotate(${60*i})"/>`)}<circle r="${r*.29}" fill="#162b31"/></g>`
}
const art={
  station:`<rect width="480" height="300" fill="#9bd8b0"/><rect x="30" y="30" width="420" height="240" rx="20" fill="#354857"/><path stroke="#e1e9d9" stroke-width="4" stroke-dasharray="18 16" d="M30 150H450"/>`+["#ffbb27","#ef5752","#50a9ed"].map((f,i)=>`<g transform="translate(${105+i*135} 150) rotate(${i===1?180:0})"><rect x="-46" y="-88" width="92" height="188" fill="#142936" rx="24"/><rect x="-46" y="-96" width="92" height="184" rx="24" fill="${f}"/><rect x="-36" y="-68" width="72" height="130" rx="15" fill="#1e3449"/><rect x="-37" y="-38" width="74" height="80" rx="12" fill="${f}"/><path fill="white" d="M0 -23L23 2H9V24H-9V2H-23Z"/></g>`).join(""),
  bloom: '<rect width="480" height="300" fill="#142b32"/>'+repeat(60,i=>`<circle cx="${24+i%10*48}" cy="${25+48*Math.floor(i/10)}" r="2" fill="#355155"/>`)+
    flower(110,205,68,'#77deba')+flower(236,205,68,'#ffd572')+flower(362,205,68,'#fa9484')+flower(236,72,61,'#ffd572')+flower(360,48,32,'#a891eb'),
  'color-war': '<rect width="480" height="300" fill="#244638"/><g transform="translate(240 150) rotate(-18) skewX(12) scale(1 .79)">'+
    repeat(80,i=>`<rect x="${i%10*72-360}" y="${Math.floor(i/10)*72-288}" width="70" height="70" fill="${(i+Math.floor(i/10))%2?'#547664':'#d7d7aa'}"/>`)+
    [[-108,-36,'#e65b37'],[-36,36,'#e65b37'],[36,-36,'#1f5572'],[108,36,'#1f5572']].map(([x,y,f])=>`<g transform="translate(${x} ${y})"><circle r="30" fill="#172820"/><circle cy="-9" r="30" fill="${f}"/><path d="M-17 -20L-9 -12L0 -24L9 -12L17 -20L13 2H-13Z" fill="#fff2cf"/></g>`).join('')+'</g>',
  duel:`<rect width="480" height="300" fill="#d87962"/><circle cx="240" cy="136" r="94" fill="#ffde97"/><path fill="#704059" d="M0 70L140 180L214 144L290 180L480 50V300H0Z"/><path fill="#30243a" d="M0 141L180 240L320 200L480 130V300H0Z"/>`+
    [1,-1].map((s,i)=>`<g transform="translate(240 150) scale(${s} 1) rotate(44)"><path d="M-10 82V-113L0 -142L10 -113V82Z" fill="#fff3d4"/><path fill="#b2b0ac" d="M0 -142L10 -113V82H0Z"/><path d="M-9 81H9V159H-9Z" fill="#1c2331"/><path d="M-37 73H37V84H-37ZM-12 150H12V164H-12Z" fill="${i?'#ff8966':'#6ee3ce'}"/></g>`).join('')
}
export function preview(id){
  if(!art[id])throw Error('Missing artwork: '+id)
  return '<svg aria-hidden="true" viewBox="0 0 480 300">'+art[id]+'</svg>'
}
