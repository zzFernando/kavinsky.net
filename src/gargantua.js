// Easter egg: opens the embedded ray-traced simulator (Otto Seiskari / Adriwin, MIT, see /black-hole/COPYRIGHT.md).
// Falls back to a schematic Gargantua (rotating disk and lensed halo, not a simulation) when WebGL 2 is unavailable.
const N=3400,TAU=Math.PI*2;
let open=false;
function schematic(){
  if(open||document.querySelector('.lz'))return;open=true;
  const prev=document.activeElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const o=document.createElement('div');o.className='lz';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Gargantua, schematic black hole');
  o.innerHTML='<canvas></canvas><div class="lzt"><b>Gargantua</b><span>Schematic: spinning accretion disk and lensed halo.</span><span>Not a ray-traced simulation.</span></div><button class="lzx" aria-label="Close">Esc</button>';
  document.body.appendChild(o);
  const cv=o.querySelector('canvas'),x=cv.getContext('2d'),btn=o.querySelector('.lzx');
  let W,H,dpr,R;
  const size=()=>{dpr=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr;R=Math.min(W/8.6,H*.15);x.clearRect(0,0,W,H)};
  size();
  const P=Array.from({length:N},()=>{const u=Math.random();const r=1.35+Math.pow(u,1.5)*2.3;return{r,th:Math.random()*TAU,w:.9/Math.pow(r,1.5),j:Math.random()}});
  const col=(r,b,a)=>{const t=(r-1.35)/2.3;const h=42-t*20,l=88-t*34;return`hsla(${h},95%,${Math.min(80,l*b)}%,${a})`};
  const cx=()=>W/2,cy=()=>H*.5;
  let raf,last=0;
  const dot=(px,py,s,c)=>{x.fillStyle=c;x.beginPath();x.arc(px,py,s/2,0,TAU);x.fill()};
  const frame=(t)=>{
    const dt=Math.min(.05,(t-last)/1000||.016);last=t;
    x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,0,W,H);
    x.globalCompositeOperation='lighter';
    const X=cx(),Y=cy(),s=1.5*dpr;
    for(const q of P)q.th+=q.w*dt*2.2;
    // far side of the disk, lensed over and under the hole
    for(const q of P){const c=Math.cos(q.th),sn=Math.sin(q.th);if(sn>=0)continue;const b=1+.6*-c,rr=R*(1.05+(q.r-1.35)*.42);
      dot(X+rr*c,Y+rr*sn,s*.85,col(q.r,b,.5));dot(X+rr*.82*c,Y-rr*.82*sn*.9,s*.7,col(q.r,b*.8,.22))}
    x.globalCompositeOperation='source-over';
    // event horizon and photon ring
    const g=x.createRadialGradient(X,Y,R*.92,X,Y,R*1.18);g.addColorStop(0,'rgba(255,236,190,.95)');g.addColorStop(.35,'rgba(240,170,66,.5)');g.addColorStop(1,'rgba(240,170,66,0)');
    x.fillStyle=g;x.beginPath();x.arc(X,Y,R*1.18,0,TAU);x.fill();
    x.fillStyle='#000';x.beginPath();x.arc(X,Y,R*.96,0,TAU);x.fill();
    // near side of the disk, flat band in front
    x.globalCompositeOperation='lighter';
    for(const q of P){const c=Math.cos(q.th),sn=Math.sin(q.th);if(sn<0)continue;const b=1+.6*-c,rr=R*q.r*1.05;
      dot(X+rr*c,Y+rr*sn*.07+(q.j-.5)*R*.035,s*(.9+.4*(1-sn)),col(q.r,b,.55))}
    x.globalCompositeOperation='source-over';
    raf=requestAnimationFrame(frame);
  };
  if(reduce){for(let i=0;i<40;i++)frame(i*16);cancelAnimationFrame(raf)}else raf=requestAnimationFrame(frame);
  const close=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',key);removeEventListener('resize',size);o.remove();open=false;prev&&prev.focus&&prev.focus()};
  const key=e=>{if(e.key==='Escape')close();else if(e.key==='Tab'){e.preventDefault();btn.focus()}};
  addEventListener('keydown',key);addEventListener('resize',size);
  o.addEventListener('click',close);btn.focus();
}
const webgl2=()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch(e){return false}};
function embed(){
  if(open||document.querySelector('.lz'))return;open=true;
  const prev=document.activeElement;
  const o=document.createElement('div');o.className='lz';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Gargantua, ray-traced black hole simulation');
  o.innerHTML='<iframe class="lzf" title="Black hole simulation" src="/black-hole?embed&preset=gargantua&v=2" allow="fullscreen"></iframe><button class="lzx lzc" aria-label="Close">Esc</button>';
  document.body.appendChild(o);
  const btn=o.querySelector('.lzx'),fr=o.querySelector('iframe');
  const close=()=>{removeEventListener('keydown',key);o.remove();open=false;prev&&prev.focus&&prev.focus()};
  const key=e=>{if(e.key==='Escape')close()};
  addEventListener('keydown',key);
  fr.addEventListener('load',()=>{try{fr.contentWindow.addEventListener('keydown',key)}catch(e){}});
  btn.addEventListener('click',close);btn.focus();
}
export function show(){webgl2()?embed():schematic()}
