// Easter egg: three Lorenz trajectories 1e-3 apart (butterfly effect), drawn live.
const S=10,R=28,B=8/3,DT=.008,SUB=9;
const f=([x,y,z])=>[S*(y-x),x*(R-z)-y,x*y-B*z];
const rk4=(p)=>{const a=f(p),b=f(p.map((v,i)=>v+a[i]*DT/2)),c=f(p.map((v,i)=>v+b[i]*DT/2)),d=f(p.map((v,i)=>v+c[i]*DT));return p.map((v,i)=>v+DT/6*(a[i]+2*b[i]+2*c[i]+d[i]))};
const COLORS=['#7aa7ff','#cfe0ff','#f4e27a'];
let open=false;
export function show(){
  if(open||document.querySelector('.lz'))return;open=true;
  const prev=document.activeElement;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const o=document.createElement('div');o.className='lz';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Lorenz attractor');
  o.innerHTML='<canvas></canvas><div class="lzt"><b>Lorenz attractor</b><span>σ = 10 · ρ = 28 · β = 8/3</span><span>Three trajectories start 0.001 apart.</span></div><button class="lzx" aria-label="Close">Esc</button>';
  document.body.appendChild(o);
  const cv=o.querySelector('canvas'),x=cv.getContext('2d'),btn=o.querySelector('.lzx');
  let W,H,dpr;
  const size=()=>{dpr=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr;x.clearRect(0,0,W,H)};
  size();
  let P=[[1,1,1],[1.001,1,1],[1,1.001,1]];
  for(let i=0;i<400;i++)P=P.map(rk4);
  let ang=0,last=null,raf;
  const proj=(p,a)=>{const c=Math.cos(a),s=Math.sin(a),X=p[0]*c-p[1]*s,Z=p[2]-25,sc=Math.min(W/46,H/62);return[W/2+X*sc,H*.52-Z*sc]};
  const step=()=>{
    const a=ang;
    const nx=P.map(rk4);
    nx.forEach((p,i)=>{const q=proj(P[i],a),r=proj(p,a);x.strokeStyle=COLORS[i];x.lineWidth=1.3*dpr;x.lineCap='round';x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(r[0],r[1]);x.stroke()});
    P=nx;
  };
  const frame=()=>{
    x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.03)';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
    x.globalAlpha=.9;for(let k=0;k<SUB;k++)step();x.globalAlpha=1;
    ang+=.0016;raf=requestAnimationFrame(frame);
  };
  if(reduce){for(let i=0;i<9000;i++)step()}else raf=requestAnimationFrame(frame);
  const close=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',key);removeEventListener('resize',size);o.remove();open=false;prev&&prev.focus&&prev.focus()};
  const key=e=>{if(e.key==='Escape')close();else if(e.key==='Tab'){e.preventDefault();btn.focus()}};
  addEventListener('keydown',key);addEventListener('resize',size);
  o.addEventListener('click',close);btn.focus();
}
