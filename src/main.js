import './style.css';

// tabs
const b=[...document.querySelectorAll('.seg button')],p=[...document.querySelectorAll('.pane')],ind=document.querySelector('.seg i');
function go(n){b.forEach((e,k)=>{e.setAttribute('aria-selected',k===n);e.tabIndex=k===n?0:-1});p.forEach((e,k)=>e.classList.toggle('on',k===n));ind.style.transform='translateX('+n*100+'%)';history.replaceState(null,'','#'+names[n]);fit();setTimeout(more,60)}
const pn=document.querySelector('.panes');
function fit(){const e=p.find(x=>x.classList.contains('on'));if(!e)return;pn.style.height='0px';const h=e.scrollHeight;pn.style.height=h+'px'}
function more(){const e=p.find(x=>x.classList.contains('on'));if(e)e.classList.toggle('more',e.scrollHeight-e.scrollTop-e.clientHeight>6)}
p.forEach(e=>e.addEventListener('scroll',more,{passive:true}));addEventListener('resize',()=>{fit();more()});fit();setTimeout(()=>{fit();more()},60);addEventListener('load',()=>{fit();more()});
const names=['about','research','projects'];
const h0=names.indexOf(location.hash.slice(1));if(h0>0)go(h0);
b.forEach((e,k)=>{e.onclick=()=>go(k);e.onkeydown=ev=>{const d={ArrowRight:1,ArrowLeft:-1}[ev.key];if(d){const n=(k+d+b.length)%b.length;go(n);b[n].focus()}}});
const sh=document.querySelector('.sheet');let sx=0;
sh.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
sh.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx,c=b.findIndex(x=>x.getAttribute('aria-selected')=='true');if(Math.abs(d)>60)go(Math.max(0,Math.min(b.length-1,c+(d<0?1:-1))))});
// field
const cv=document.getElementById('c'),x=cv.getContext('2d'),gl=document.querySelector('.dot').parentNode.childNodes[1];
let W,H,D=Math.min(devicePixelRatio||1,2),P=[],m={x:-1e3,y:-1e3};
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;x.setTransform(D,0,0,D,0,0);x.fillStyle='#07090d';x.fillRect(0,0,W,H)}
addEventListener('resize',size);size();
const N=W<500?190:360,A=[[.3,.22],[.75,.4],[.45,.6]];
for(let i=0;i<N;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:0,vy:0,h:Math.random()<.07?48:205+Math.random()*50});
function step(t){
 x.fillStyle='rgba(7,9,13,.075)';x.fillRect(0,0,W,H);const sp=.32+.9*Math.exp(-t/2000);
 for(const q of P){
  const a=(Math.sin(q.x*.006+t*.0003)+Math.cos(q.y*.007-t*.00025))*Math.PI;let fx=Math.cos(a)*.35,fy=Math.sin(a)*.35;
  A.forEach(([bx,by],i)=>{const ax=(bx+.09*Math.sin(t*.0003+i*2.1))*W,ay=(by+.07*Math.cos(t*.00025+i*1.7))*H,dx=ax-q.x,dy=ay-q.y,d=Math.hypot(dx,dy)+40,k=.38*Math.min(1,480/d);fx+=dx/d*k-dy/d*k*.55;fy+=dy/d*k+dx/d*k*.55});
  const mx=q.x-m.x,my=q.y-m.y,md=Math.hypot(mx,my);if(md<130){fx+=mx/md*1.4+my/md*.9;fy+=my/md*1.4-mx/md*.9}
  q.vx=(q.vx+fx*sp)*.92;q.vy=(q.vy+fy*sp)*.92;const ox=q.x,oy=q.y;q.x+=q.vx;q.y+=q.vy;
  if(q.x<0||q.x>W||q.y<0||q.y>H||Math.random()<.004){q.x=Math.random()*W;q.y=Math.random()*H;continue}
  const y=q.h<100;x.strokeStyle=y?'hsla(48,70%,70%,.42)':'hsla('+q.h+',55%,68%,.3)';x.lineWidth=y?1.1:.9;x.beginPath();x.moveTo(ox,oy);x.lineTo(q.x,q.y);x.stroke();x.fillStyle=y?'rgba(255,244,194,.45)':'rgba(207,224,255,.35)';x.fillRect(q.x-.6,q.y-.6,1.2,1.2);
 }
 gl.nodeValue='gen '+String(Math.floor(t/120)%10000).padStart(4,'0');
}
addEventListener('pointermove',e=>{m.x=e.clientX;m.y=e.clientY});addEventListener('pointerleave',()=>{m.x=m.y=-1e3});
if(reduce){for(let i=0;i<260;i++)step(i*16)}else{(function l(t){step(t);requestAnimationFrame(l)})(0)}
{let buf='',taps=[];const go=()=>import('./lorenz.js').then(m=>m.show());
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,[contenteditable]'))return;if(e.key.length===1){buf=(buf+e.key.toLowerCase()).slice(-6);if(buf==='lorenz'){buf='';go()}}});
document.querySelector('.lzb:not(.gzb)').addEventListener('click',go);document.querySelector('.gzb').addEventListener('click',()=>import('./gargantua.js').then(m=>m.show()));const av=document.querySelector('.me img');av&&av.addEventListener('click',()=>{const t=Date.now();taps=taps.filter(x=>t-x<2000);taps.push(t);if(taps.length>=5){taps=[];go()}})}
