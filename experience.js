'use strict';
const root = document.documentElement;
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
try { paused = localStorage.getItem('lealdev-motion-paused') === 'true'; } catch {}
let reduce = preference.matches || paused;
const revealNodes = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduce) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }), {threshold: 0.02});
  revealNodes.forEach(el => observer.observe(el));
  root.classList.add('reveal-ready');
}
const chapters=[...document.querySelectorAll('.chapter')],dots=[...document.querySelectorAll('.dot')],experience=document.querySelector('.experience'),stage=document.querySelector('.stage'),canvas=document.querySelector('#particles');
const number=document.querySelector('#scene-number'),label=document.querySelector('#scene-label'),progressBar=document.querySelector('#reading-progress');
const labels = label.dataset.scenes.split('|');
dots.forEach((dot,i)=>dot.addEventListener('click',()=>{const target=chapters[i].getBoundingClientRect().top+window.scrollY;window.scrollTo({top:target,behavior:reduce?'auto':'smooth'});}));
let scenePosition=0,active=-1,stageVisible=true;
function updateScroll(){
  const y=window.scrollY,h=window.innerHeight,total=document.documentElement.scrollHeight-h;
  progressBar.style.transform='scaleX('+Math.min(1,Math.max(0,total?y/total:0))+')';
  const top=experience.getBoundingClientRect().top+y;
  const local=y-top;
  const sectionTops=chapters.map(c=>c.offsetTop);
  let i=0;while(i<sectionTops.length-1&&local>=sectionTops[i+1])i++;
  scenePosition=i===sectionTops.length-1?i:i+Math.max(0,Math.min(1,(local-sectionTops[i])/(sectionTops[i+1]-sectionTops[i])));
  const newActive=Math.max(0,Math.min(chapters.length-1,Math.round(scenePosition)));
  if(newActive!==active){
    active=newActive;number.textContent=String(active+1).padStart(2,'0');label.textContent=labels[active];
    dots.forEach((d,j)=>{d.classList.toggle('current',j===active);if(j===active)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});
  }
  const rect=experience.getBoundingClientRect();stageVisible=rect.top<h&&rect.bottom>0;
  document.querySelector('.progress-dots').classList.toggle('enabled',rect.top<=0&&rect.bottom>h*.72);
}
let scrollScheduled=false;
function onScroll(){if(!scrollScheduled){scrollScheduled=true;requestAnimationFrame(()=>{updateScroll();scrollScheduled=false;if(reduce)render(performance.now());syncLoop();});}}
window.addEventListener('scroll',onScroll,{passive:true});
updateScroll();
let ctx = null;
try { ctx = canvas.getContext('2d', {alpha:true}); } catch {}
let width=0,height=0,ratio=1,points=[],shapes=[],pointerX=0,pointerY=0,mobile=false;
const TAU=Math.PI*2;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function mix(a,b,t){return a+(b-a)*t;}
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x);}
function vec(x,y,z){return [x,y,z];}
function dist(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);}
function addLine(out,a,b,weight=1,thickness=.012){out.push({a,b,w:dist(a,b)*weight,t:thickness});}
function poly(out,pts,w=1,th=.012,closed=false){for(let i=1;i<pts.length;i++)addLine(out,pts[i-1],pts[i],w,th);if(closed)addLine(out,pts[pts.length-1],pts[0],w,th);}
function rect(out,x1,y1,x2,y2,z,w=1,th=.012){poly(out,[[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]],w,th,true);}
function roundedRect(out,x1,y1,x2,y2,z,r=.08,w=1){
  const pts=[];[[x2-r,y2-r,0],[x1+r,y2-r,Math.PI/2],[x1+r,y1+r,Math.PI],[x2-r,y1+r,Math.PI*1.5]].forEach(([cx,cy,start])=>{for(let i=0;i<=8;i++){let a=start+i*Math.PI/16;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,z]);}});
  poly(out,pts,w,.009,true);
}
function circle(out,cx,cy,z,rx,ry,w=1,start=0,end=TAU){const pts=[];for(let i=0;i<=44;i++){let a=mix(start,end,i/44);pts.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,z]);}poly(out,pts,w,.012);}
function box(out,x1,y1,x2,y2,z1,z2,w=1){
  rect(out,x1,y1,x2,y2,z1,w);rect(out,x1,y1,x2,y2,z2,w*.6);
  for(const x of [x1,x2])for(const y of [y1,y2])addLine(out,[x,y,z1],[x,y,z2],w*.8);
}
function surface(out,x1,y1,x2,y2,z1,z2,axis,weight=.22){const w=axis==='z'?Math.abs((x2-x1)*(y2-y1)):axis==='x'?Math.abs((y2-y1)*(z2-z1)):Math.abs((x2-x1)*(z2-z1));out.push({kind:'surface',x1,y1,x2,y2,z1,z2,axis,w:w*weight});}
function sampleSegments(segments,n,rand){
  const cumulative=[];let total=0;for(const s of segments){total+=s.w;cumulative.push(total);}
  const data=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const pick=rand()*total;let lo=0,hi=cumulative.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cumulative[m]<pick)lo=m+1;else hi=m;}
    const s=segments[lo];let x,y,z;
    if(s.kind==='surface'){x=mix(s.x1,s.x2,rand());y=mix(s.y1,s.y2,rand());z=mix(s.z1,s.z2,rand());}
    else{const t=rand(),j=s.t;x=mix(s.a[0],s.b[0],t)+(rand()-.5)*j;y=mix(s.a[1],s.b[1],t)+(rand()-.5)*j;z=mix(s.a[2],s.b[2],t)+(rand()-.5)*j;}
    data[i*3]=x;data[i*3+1]=y;data[i*3+2]=z;
  }return data;
}
function knotShape(n,rand){
  const out=new Float32Array(n*3);
  function center(t){const a=.79+.31*Math.cos(3*t);return [a*Math.cos(2*t),a*Math.sin(2*t),.42*Math.sin(3*t)];}
  for(let i=0;i<n;i++){
    const t=rand()*TAU,a=rand()*TAU,base=center(t),next=center(t+.0005);
    let tx=next[0]-base[0],ty=next[1]-base[1],tz=next[2]-base[2];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
    let bx=-ty,by=tx,bz=0;const bl=Math.hypot(bx,by)||1;bx/=bl;by/=bl;
    const nx=ty*bz-tz*by,ny=tz*bx-tx*bz,nz=tx*by-ty*bx;
    const radius=.245+rand()*.038;const r1=Math.cos(a)*radius,r2=Math.sin(a)*radius;
    out[i*3]=base[0]+bx*r1+nx*r2;out[i*3+1]=base[1]+by*r1+ny*r2;out[i*3+2]=base[2]+bz*r1+nz*r2;
  }return out;
}
function browserShape(n,rand){
 const s=[],z=.18,bz=-.13;
 roundedRect(s,-1.34,-.67,.76,.78,z,.11,2);roundedRect(s,-1.34,-.67,.76,.78,bz,.11,.65);
 for(const [x,y] of [[-1.23,.7],[.65,.7],[-1.23,-.58],[.65,-.58]])addLine(s,[x,y,z],[x,y,bz],.7);
 rect(s,-1.23,-.52,.65,.65,z+.025,1.2);addLine(s,[-1.23,.46,z+.03],[.65,.46,z+.03],1.4);
 for(let i=0;i<3;i++)circle(s,-1.12+i*.11,.555,z+.04,.025,.025,1.2);
 rect(s,-1.07,-.04,-.27,.22,z+.04,1.3);for(let i=0;i<3;i++)addLine(s,[-1.06,-.13-i*.095,z+.045],[-.4-i*.10,-.13-i*.095,z+.045],1);
 roundedRect(s,-.99,-.45,-.56,-.34,z+.04,.03,1.0);
 circle(s,.24,.115,z+.05,.27,.27,1.4);circle(s,.24,.115,z+.065,.18,.18,.65);
 for(const a of [0,Math.PI/2])addLine(s,[.24+Math.cos(a)*.25,.115+Math.sin(a)*.25,z+.05],[.24-Math.cos(a)*.25,.115-Math.sin(a)*.25,z+.05],.8);
 // Stand and separate mobile screen, drawn with an extruded frame.
 poly(s,[[-.4,-.67,.05],[-.42,-.95,.05],[-.8,-1.01,.05],[.25,-1.01,.05],[-.13,-.95,.05],[-.15,-.67,.05]],1.1);
 roundedRect(s,.73,-.91,1.25,.48,.40,.085,2.3);roundedRect(s,.73,-.91,1.25,.48,.20,.085,.7);
 rect(s,.79,-.77,1.19,.33,.43,1.4);circle(s,.99,-.82,.43,.025,.025,.6);
 for(let i=0;i<3;i++)addLine(s,[.84,.03-i*.12,.44],[1.12-i*.03,.03-i*.12,.44],.8);
 circle(s,.99,.18,.44,.085,.085,.8);
 surface(s,-1.34,-.67,.76,.78,z,z,'z',.3);surface(s,.73,-.91,1.25,.48,.40,.40,'z',.3);
 return sampleSegments(s,n,rand);
}
function bagShape(n,rand){
 const s=[],z=.4,back=-.4;
 const front=[[-.87,-.94,z],[.87,-.94,z],[.72,.71,z],[-.72,.71,z]];
 const rear=front.map(p=>[p[0],p[1],back]);poly(s,front,2,.016,true);poly(s,rear,1,.012,true);
 for(let i=0;i<4;i++)addLine(s,front[i],rear[i],1.5);
 for(const depth of [z,back]){circle(s,0,.67,depth,.38,.51,2.6,0,Math.PI);circle(s,-.38,.67,depth,.075,.075,1.3);circle(s,.38,.67,depth,.075,.075,1.3);}
 for(let i=0;i<6;i++)addLine(s,[-.78,-.83+i*.23,z],[.78,-.83+i*.23,z],.25,.035);
 for(let i=0;i<5;i++)addLine(s,[-.72+i*.32,-.84,z],[-.67+i*.3,.65,z],.25,.03);
 // Central plus motif in raised front.
 roundedRect(s,-.36,-.5,.36,.13,z+.045,.09,1.75);addLine(s,[-.17,-.18,z+.07],[.17,-.18,z+.07],2.1);addLine(s,[0,-.35,z+.07],[0,-.01,z+.07],2.1);
 surface(s,-.78,-.88,.78,.68,z,z,'z',1.95);surface(s,-.78,-.88,.78,.68,back,back,'z',.22);
 surface(s,-.79,-.88,-.79,.68,back,z,'x',.6);surface(s,.79,-.88,.79,.68,back,z,'x',.6);
 return sampleSegments(s,n,rand);
}
function calendarShape(n,rand){
 const s=[],z=.24,bz=-.18;
 roundedRect(s,-1.12,-.87,1.12,.91,z,.12,2.2);roundedRect(s,-1.12,-.87,1.12,.91,bz,.12,.7);
 for(const [x,y] of [[-1.04,.82],[1.04,.82],[-1.04,-.78],[1.04,-.78]])addLine(s,[x,y,z],[x,y,bz],.9);
 addLine(s,[-1.12,.45,z],[1.12,.45,z],2.2);
 for(const x of [-.62,.62]){box(s,x-.10,.70,x+.10,1.10,z-.12,z+.18,1.5);circle(s,x,.71,z+.025,.10,.10,1.5);}
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){const x=-.88+col*.46,y=.24-row*.35;
  roundedRect(s,x,y-.22,x+.28,y,z+.04,.035,(row===1&&col===2)?2.4:.75);}
 poly(s,[[.10,-.22,z+.08],[.18,-.28,z+.08],[.35,-.10,z+.08]],2.7,.022);
 surface(s,-1.05,-.79,1.05,.84,z,z,'z',.53);
 return sampleSegments(s,n,rand);
}
function dashboardShape(n,rand){
 const s=[],z=.38;roundedRect(s,-1.24,-.77,1.24,.78,z,.10,1.8);
 roundedRect(s,-1.10,-.68,1.38,.87,-.14,.10,.72);roundedRect(s,-.96,-.59,1.52,.96,-.58,.10,.45);
 for(const [x,y] of [[-1.14,.7],[1.15,.7],[-1.14,-.69],[1.15,-.69]])addLine(s,[x,y,z],[x+.14,y+.09,-.14],.62);
 addLine(s,[-.74,-.77,z],[-.74,.78,z],1.3);
 for(let i=0;i<5;i++){circle(s,-1.07,.5-i*.21,z+.02,.035,.035,.95);addLine(s,[-.98,.5-i*.21,z+.02],[-.82,.5-i*.21,z+.02],.9);}
 for(let i=0;i<3;i++){const x=-.58+i*.54;roundedRect(s,x,.22,x+.45,.57,z+.035,.05,1.15);addLine(s,[x+.1,.37,z+.05],[x+.31,.37,z+.05],.85);}
 roundedRect(s,-.58,-.55,.98,.05,z+.035,.05,1.1);
 for(let i=0;i<4;i++)addLine(s,[-.49,-.46+i*.13,z+.045],[.88,-.46+i*.13,z+.045],.25);
 poly(s,[[-.44,-.36,z+.07],[-.20,-.2,z+.07],[.07,-.28,z+.07],[.31,-.04,z+.07],[.54,-.12,z+.07],[.82,.005,z+.07]],2.8,.022);
 surface(s,-1.24,-.77,1.24,.78,z,z,'z',.5);
 return sampleSegments(s,n,rand);
}
function build(n){
 const random=rng(1947);
 points=Array.from({length:n},(_,i)=>({f:random(),amp:random(),phase:random()*TAU,dx:(random()-.5)*1.7,dy:(random()-.5)*1.7,dz:(random()-.5)*1.8,shade:random(),index:i}));
 shapes=[knotShape(n,rng(55)),browserShape(n,rng(57)),bagShape(n,rng(58)),calendarShape(n,rng(59)),dashboardShape(n,rng(60))];
}
function resize(){
 if(!ctx)return;
 const r=stage.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);mobile=width<=760;ratio=Math.min(window.devicePixelRatio||1,mobile?1.25:1.5);
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
 const count=mobile?1200:3000;if(points.length!==count)build(count);
 updateScroll();render(performance.now());
}
const groupColors=['#4a9f98','#77beb8','#a1e8d5','#d5fff0','#8d9fd9','#b9c7ff'];
const buckets=Array.from({length:6},()=>[]);
function render(time){
 if(!ctx||!shapes.length||!stageVisible)return;
 const p=scenePosition,idx=Math.min(shapes.length-1,Math.floor(p)),next=Math.min(idx+1,shapes.length-1),fraction=p-idx;
 const blend=smooth((fraction-.10)/.80),burst=Math.sin(blend*Math.PI)*.53;
 const secs=reduce?0:time*.001;
 const angleY=mix(idx===0?.16:-.22,next===0?.16:-.22,blend)+Math.sin(blend*Math.PI)*.24+Math.sin(secs*.38)*.14+(reduce?0:pointerX)*.23,
 angleX=.13+Math.sin(secs*.33)*.07-(reduce?0:pointerY)*.14,angleZ=-.09+Math.sin(secs*.28)*.035;
 const cy=Math.cos(angleY),sy=Math.sin(angleY),cx=Math.cos(angleX),sx=Math.sin(angleX),cz=Math.cos(angleZ),sz=Math.sin(angleZ);
 const centerX=width*(mobile?.50:.73),centerY=height*(mobile?.49:.50);
 const scale=mobile?Math.min(width*.285,height*.16):Math.min(width*.225,height*.31);
 ctx.clearRect(0,0,width,height);
 // Tiny perspective markers remain in the background.
 ctx.strokeStyle='rgba(149,238,211,.17)';ctx.lineWidth=1;
 const extent=scale*1.35,marker=11;for(const a of [-1,1])for(const b of [-1,1]){let x=centerX+a*extent,y=centerY+b*extent;ctx.beginPath();ctx.moveTo(x-a*marker,y);ctx.lineTo(x,y);ctx.lineTo(x,y-b*marker);ctx.stroke();}
 const a=shapes[idx],b=shapes[next];
 for (const bucket of buckets) bucket.length = 0;
 for(let i=0;i<points.length;i++){
  const point=points[i],j=i*3;let x=mix(a[j],b[j],blend),y=mix(a[j+1],b[j+1],blend),z=mix(a[j+2],b[j+2],blend);
  // Each point briefly disperses through space during the scroll transition.
  const wave=reduce?0:Math.sin(secs*.75+point.phase)*.011;
  x+=point.dx*burst+wave;y+=point.dy*burst+wave*.7;z+=point.dz*burst;
  let u=x*cy-z*sy,v=x*sy+z*cy;
  let yy=y*cx-v*sx,zz=y*sx+v*cx;
  let xx=u*cz-yy*sz;yy=u*sz+yy*cz;
  const perspective=3.8/(3.8-zz);
  const px=centerX+xx*scale*perspective,py=centerY-yy*scale*perspective;
  if(px<0||px>width||py<0||py>height)continue;
  const depth=clamp((zz+1.2)/2.4,0,1);
  const size=(mobile?.70:.83)+(point.amp*.62+depth*.7);
  let bucket=point.shade>.85?(depth>.55?5:4):Math.min(3,Math.floor(clamp(depth*.66+point.shade*.45,0,.9999)*4));
  buckets[bucket].push(px,py,size);
 }
 ctx.globalCompositeOperation='lighter';
 for(let k=0;k<buckets.length;k++){ctx.fillStyle=groupColors[k];ctx.globalAlpha=k===0?.42:k===1?.56:k===2?.77:k===3?.91:k===4?.5:.8;const data=buckets[k];for(let j=0;j<data.length;j+=3){const x=data[j],y=data[j+1],r=data[j+2];ctx.fillRect(x-r/2,y-r/2,r,r);}}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
// A single animation loop exists only while it can actually draw.
let frameId = null, lastFrame = 0;
function shouldAnimate() {
  return Boolean(ctx && !reduce && stageVisible && !document.hidden);
}
function frame(time) {
  frameId = null;
  if (!shouldAnimate()) return;
  const interval = mobile ? 1000 / 30 : 1000 / 60;
  if (time - lastFrame >= interval - 1) {
    render(time);
    lastFrame = time;
  }
  frameId = requestAnimationFrame(frame);
}
function syncLoop() {
  if (shouldAnimate()) {
    if (frameId === null) frameId = requestAnimationFrame(frame);
  } else if (frameId !== null) {
    cancelAnimationFrame(frameId);
    frameId = null;
  }
}
const motionButton = document.querySelector('#motion-toggle');
function updateMotion() {
  reduce = preference.matches || paused;
  root.classList.toggle('motion-paused', reduce);
  if (motionButton) {
    motionButton.setAttribute('aria-pressed', String(reduce));
    motionButton.disabled = preference.matches;
    motionButton.hidden = false;
  }
  if (reduce) {
    pointerX = pointerY = 0;
    revealNodes.forEach(el => el.classList.add('visible'));
    render(performance.now());
  }
  syncLoop();
}
if (motionButton) motionButton.addEventListener('click', () => {
  paused = !paused;
  try { localStorage.setItem('lealdev-motion-paused', String(paused)); } catch {}
  updateMotion();
});
if (preference.addEventListener) preference.addEventListener('change', updateMotion);
else if (preference.addListener) preference.addListener(updateMotion);
document.addEventListener('visibilitychange', () => { updateScroll(); syncLoop(); });
if (ctx) {
  stage.classList.add('ready');
  resize();
  let resizeId = null;
  window.addEventListener('resize', () => {
    if (resizeId !== null) cancelAnimationFrame(resizeId);
    resizeId = requestAnimationFrame(() => {resizeId = null; resize(); syncLoop();});
  }, {passive:true});
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(() => { updateScroll(); syncLoop(); });
    observer.observe(experience);
  }
  if (window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', e => {
      if (reduce || !stageVisible) return;
      pointerX=(e.clientX/Math.max(1,width)-.5)*2;
      pointerY=(e.clientY/Math.max(1,height)-.5)*2;
    }, {passive:true});
    window.addEventListener('pointerleave', () => {pointerX=pointerY=0;});
  }
}
updateMotion();
