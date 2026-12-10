/* graph.js — 옵시디언풍 힘-기반 그래프
   점과 가는 선, 끌어서 옮기기, 휠·핀치 확대, 배경 끌어 이동(관성), 이웃 강조.
   기준 위치(anchor)로 살짝 당겨서 단(열)·지도 배치가 흐트러지지 않게 정렬한다. */
const gEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function gTw(s,fs){let w=0;for(const c of String(s))w+=/[가-힣ㄱ-ㅎ①-⑩·→↑↓−]/.test(c)?fs*1.0:/[A-Z0-9]/.test(c)?fs*.64:c===' '?fs*.3:fs*.56;return w}
function gWrap(s,max,fs){const out=[];let cur='';for(const w of String(s).split(' ')){const t=cur?cur+' '+w:w;if(gTw(t,fs)<=max||!cur)cur=t;else{out.push(cur);cur=w}}if(cur)out.push(cur);return out}
const LIVE=new Set();
let FG_UID=0;
function FGraph(host,o){
 const uid='fg'+(++FG_UID),SVGNS='http://www.w3.org/2000/svg';
 const RMm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const N=o.nodes.map((n,i)=>({...n,i,x:0,y:0,vx:0,vy:0,fx:null,fy:null,deg:0}));
 const byId={};N.forEach(n=>byId[n.id]=n);
 const E=o.edges.filter(e=>byId[e.s]&&byId[e.t]).map((e,i)=>({...e,i,S:byId[e.s],T:byId[e.t]}));
 E.forEach(e=>{e.S.deg++;e.T.deg++});
 const nb={};N.forEach(n=>nb[n.id]=new Set([n.id]));E.forEach(e=>{nb[e.s].add(e.t);nb[e.t].add(e.s)});
 const FS=13,LH=16;
 N.forEach(n=>{n.r=n.r||Math.min(13,6+n.deg*1.1);n.lines=gWrap(n.label,o.labelW||118,FS);n.lw=Math.max(...n.lines.map(l=>gTw(l,FS)),n.r*2);n.lh=n.lines.length*LH});

 host.classList.add('fg');
 host.innerHTML=`<svg class="fg-svg" role="group" aria-label="${gEsc(o.aria||'관계 그래프')}">
 <defs>${['a','b'].map(k=>`<marker id="${uid}${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path class="fg-ah${k==='b'?' on':''}" d="M0,1 L10,5 L0,9 z"/></marker>`).join('')}</defs>
 <g class="fg-vp"><g class="fg-heads"></g><g class="fg-es"></g><g class="fg-els"></g><g class="fg-ns"></g></g></svg>
 <div class="fg-ui" role="toolbar" aria-label="그래프 조작">
  <button type="button" data-a="in" aria-label="확대">+</button><button type="button" data-a="out" aria-label="축소">−</button>
  <button type="button" data-a="fit" aria-label="화면에 맞추기" title="화면에 맞추기">⤢</button><button type="button" data-a="shake" aria-label="다시 배치" title="다시 배치">↻</button>
  <button type="button" data-a="max" aria-label="크게 보기" title="크게 보기">⛶</button></div>
 ${o.legend?`<div class="fg-legend">${o.legend.map(l=>`<span><i class="${l.cls}"></i>${gEsc(l.t)}</span>`).join('')}</div>`:''}
 <p class="fg-tip" aria-hidden="true"></p>`;
 const svg=host.querySelector('svg'),vp=svg.querySelector('.fg-vp'),gH=svg.querySelector('.fg-heads'),gE=svg.querySelector('.fg-es'),gL=svg.querySelector('.fg-els'),gN=svg.querySelector('.fg-ns'),tip=host.querySelector('.fg-tip');
 const mk=(t,a,p)=>{const el=document.createElementNS(SVGNS,t);for(const k in a)el.setAttribute(k,a[k]);if(p)p.appendChild(el);return el};

 E.forEach(e=>{e.el=mk('line',{class:'fg-e'+(o.directed?' dir':'')},gE);e.el.style.setProperty('--ma',`url(#${uid}a)`);e.el.style.setProperty('--mb',`url(#${uid}b)`);
  if(e.label){e.lab=mk('text',{class:'fg-el','text-anchor':'middle'},gL);e.lab.textContent=e.label}});
 N.forEach(n=>{const g=mk('g',{class:'fg-n '+(n.cls||''),tabindex:'0',role:'button','aria-label':n.label,'data-id':n.id},gN);
  mk('circle',{class:'fg-halo',r:n.r+7},g);mk('circle',{class:'fg-dot',r:n.r},g);
  n.lines.forEach((l,k)=>{const t=mk('text',{class:'fg-t','text-anchor':'middle',y:n.r+15+k*LH},g);t.textContent=l});n.el=g});

 /* ── 배치 ── */
 const P=Object.assign({charge:-520,link:120,linkK:.12,anchor:.14,anchorY:null,decay:.6},o.phys||{});
 let W=host.clientWidth||600,H=host.clientHeight||400,mode=null,world={w:1000,h:600};
 function layout(){const m=o.mode?o.mode(W,H):'w';if(m===mode)return false;mode=m;const L=o.anchor(N,mode);world=L.world;if(L.kx!=null)P.anchor=L.kx;if(L.h){host.style.height=L.h+'px';H=L.h}if(L.ky!=null)P.anchorY=L.ky;
  gH.innerHTML='';(L.heads||[]).forEach(h=>{const t=mk('text',{class:'fg-head',x:h.x,y:h.y,'text-anchor':h.anchor||'middle'},gH);t.textContent=h.t});return true}
 layout();
 N.forEach(n=>{n.x=n.ax+(Math.random()-.5)*40;n.y=n.ay+(Math.random()-.5)*40});

 /* ── 물리 ── */
 let alpha=1,alphaTarget=0;
 function tick(){alpha+=(alphaTarget-alpha)*.03;
  for(let i=0;i<N.length;i++){const a=N[i];for(let j=i+1;j<N.length;j++){const b=N[j];let dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2>250000)continue;if(d2<1){dx=Math.random()-.5;dy=Math.random()-.5;d2=1}d2=Math.max(d2,400);const w=P.charge*alpha/d2;a.vx+=dx*w;a.vy+=dy*w;b.vx-=dx*w;b.vy-=dy*w}}
  E.forEach(e=>{const a=e.S,b=e.T;let dx=b.x+b.vx-a.x-a.vx,dy=b.y+b.vy-a.y-a.vy,l=Math.hypot(dx,dy)||1;const k=(l-P.link)/l*alpha*P.linkK;dx*=k;dy*=k;b.vx-=dx*.5;b.vy-=dy*.5;a.vx+=dx*.5;a.vy+=dy*.5});
  const ky=P.anchorY==null?P.anchor:P.anchorY;
  N.forEach(n=>{n.vx+=(n.ax-n.x)*P.anchor*alpha;n.vy+=(n.ay-n.y)*ky*alpha});
  N.forEach(n=>{if(n.fx!=null){n.x=n.fx;n.y=n.fy;n.vx=n.vy=0}else{n.vx*=P.decay;n.vy*=P.decay;n.x+=n.vx;n.y+=n.vy}});
  for(let it=0;it<2;it++)collide()}
 const box=n=>({l:n.x-Math.max(n.lw/2,n.r)-7,r:n.x+Math.max(n.lw/2,n.r)+7,t:n.y-n.r-6,b:n.y+n.r+6+n.lh});
 function collide(){for(let i=0;i<N.length;i++){const a=N[i],A=box(a);for(let j=i+1;j<N.length;j++){const b=N[j],B=box(b);
  const ox=Math.min(A.r,B.r)-Math.max(A.l,B.l),oy=Math.min(A.b,B.b)-Math.max(A.t,B.t);if(ox<=0||oy<=0)continue;
  const fa=a.fx!=null?0:b.fx!=null?1:.5,fb=1-fa;
  if(ox<oy){const s=a.x<b.x?-1:1,m=ox*.5;a.x+=s*m*fa*2*.5;b.x-=s*m*fb*2*.5}else{const s=a.y<b.y?-1:1,m=oy*.5;a.y+=s*m*fa*2*.5;b.y-=s*m*fb*2*.5}}}}
 for(let i=0;i<140;i++)tick();alpha=.35;

 /* ── 카메라 ── */
 const cam={x:0,y:0,k:1},tgt={x:0,y:0,k:1};let userCam=false,panV={x:0,y:0},since=performance.now();
 function bounds(){let l=1e9,r=-1e9,t=1e9,b=-1e9;N.forEach(n=>{const B=box(n);l=Math.min(l,B.l);r=Math.max(r,B.r);t=Math.min(t,B.t);b=Math.max(b,B.b)});
  gH.querySelectorAll('text').forEach(h=>{const y=+h.getAttribute('y');t=Math.min(t,y-16)});return{l,r,t,b}}
 function fitT(){const B=bounds(),pad=Math.min(36,W*.05),k=Math.max(.3,Math.min(1.5,(W-pad*2)/(B.r-B.l),(H-pad*2-34)/(B.b-B.t)));
  tgt.k=k;tgt.x=W/2-(B.l+B.r)/2*k;tgt.y=(H+30)/2-(B.t+B.b)/2*k}
 fitT();Object.assign(cam,tgt);

 /* ── 그리기 ── */
 function render(){vp.setAttribute('transform',`translate(${cam.x.toFixed(2)},${cam.y.toFixed(2)}) scale(${cam.k.toFixed(4)})`);
  N.forEach(n=>n.el.setAttribute('transform',`translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`));
  E.forEach(e=>{const a=e.S,b=e.T,dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
   const x1=a.x+ux*(a.r+2),y1=a.y+uy*(a.r+2),x2=b.x-ux*(b.r+(o.directed?4:2)),y2=b.y-uy*(b.r+(o.directed?4:2));
   e.el.setAttribute('x1',x1.toFixed(1));e.el.setAttribute('y1',y1.toFixed(1));e.el.setAttribute('x2',x2.toFixed(1));e.el.setAttribute('y2',y2.toFixed(1));
   if(e.lab){let nx=-uy,ny=ux;if(ny>0){nx=-nx;ny=-ny}e.lab.setAttribute('x',((x1+x2)/2+nx*9).toFixed(1));e.lab.setAttribute('y',((y1+y2)/2+ny*9+4).toFixed(1))}})}

 let raf=0,dead=false;
 function frame(){raf=0;if(dead)return;
  if(alpha>.004||drag)tick();
  if(!userCam&&performance.now()-since<2200)fitT();
  if(panV.x||panV.y){tgt.x+=panV.x;tgt.y+=panV.y;cam.x+=panV.x;cam.y+=panV.y;panV.x*=.9;panV.y*=.9;if(Math.abs(panV.x)+Math.abs(panV.y)<.15)panV.x=panV.y=0}
  const f=RMm?1:.2;let moving=false;for(const k of['x','y','k']){const d=tgt[k]-cam[k];if(Math.abs(d)>(k==='k'?.0005:.05)){cam[k]+=d*f;moving=true}else cam[k]=tgt[k]}
  render();
  if(alpha>.004||drag||moving||panV.x||panV.y||(!userCam&&performance.now()-since<2200))kick()}
 function kick(){if(!raf&&!dead)raf=requestAnimationFrame(frame)}
 function heat(a){alpha=Math.max(alpha,a);kick()}
 render();kick();

 /* ── 입력 ── */
 const toW=(sx,sy)=>({x:(sx-cam.x)/cam.k,y:(sy-cam.y)/cam.k});
 const rect=()=>svg.getBoundingClientRect();
 const ptrs=new Map();let drag=null,pan=null,pinch=null,last=null;
 function setLive(v){host.classList.toggle('live',v)}
 svg.addEventListener('pointerdown',ev=>{const R=rect(),sx=ev.clientX-R.left,sy=ev.clientY-R.top;ptrs.set(ev.pointerId,{x:sx,y:sy});setLive(true);
  if(ptrs.size===2){drag&&release();pan=null;const [p1,p2]=[...ptrs.values()];pinch={d:Math.hypot(p1.x-p2.x,p1.y-p2.y),k:tgt.k};return}
  const g=ev.target.closest('.fg-n');svg.setPointerCapture(ev.pointerId);
  if(g){const n=byId[g.dataset.id],w=toW(sx,sy);drag={n,ox:n.x-w.x,oy:n.y-w.y,sx,sy,moved:false};n.fx=n.x;n.fy=n.y}
  else{pan={sx,sy,lx:sx,ly:sy,moved:false,t:performance.now()};panV.x=panV.y=0}});
 svg.addEventListener('pointermove',ev=>{const R=rect(),sx=ev.clientX-R.left,sy=ev.clientY-R.top;if(ptrs.has(ev.pointerId))ptrs.set(ev.pointerId,{x:sx,y:sy});
  if(pinch&&ptrs.size===2){const [p1,p2]=[...ptrs.values()],d=Math.hypot(p1.x-p2.x,p1.y-p2.y);zoomAt((p1.x+p2.x)/2,(p1.y+p2.y)/2,pinch.k*d/pinch.d/tgt.k);return}
  if(drag){if(!drag.moved&&Math.hypot(sx-drag.sx,sy-drag.sy)<4)return;if(!drag.moved){drag.moved=true;alphaTarget=.25;host.classList.add('dragging')}
   const w=toW(sx,sy);drag.n.fx=w.x+drag.ox;drag.n.fy=w.y+drag.oy;heat(.25);return}
  if(pan){const dx=sx-pan.lx,dy=sy-pan.ly;if(!pan.moved&&Math.hypot(sx-pan.sx,sy-pan.sy)<4)return;pan.moved=true;userCam=true;host.classList.add('panning');
   tgt.x+=dx;tgt.y+=dy;cam.x+=dx;cam.y+=dy;const t=performance.now(),dt=Math.max(8,t-pan.t);panV.x=panV.x*.5+dx*16/dt*.5;panV.y=panV.y*.5+dy*16/dt*.5;pan.t=t;pan.lx=sx;pan.ly=sy;kick();return}
  const g=ev.target.closest&&ev.target.closest('.fg-n');hover(g?g.dataset.id:null)});
 function release(){if(!drag)return;const n=drag.n;n.fx=n.fy=null;alphaTarget=0;host.classList.remove('dragging');const was=drag;drag=null;heat(.12);return was}
 function up(ev){ptrs.delete(ev.pointerId);if(pinch){if(ptrs.size<2)pinch=null;return}
  if(drag){const was=release();if(!was.moved)o.onPick&&o.onPick(was.n.id)}
  else if(pan){if(!pan.moved){panV.x=panV.y=0;o.onPick&&o.onPick(null)}else if(performance.now()-pan.t>80){panV.x=panV.y=0}host.classList.remove('panning');pan=null;kick()}}
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 svg.addEventListener('pointerleave',()=>{if(!drag&&!pan)hover(null)});
 function zoomAt(sx,sy,f){const k=Math.max(.25,Math.min(3.2,tgt.k*f));const wx=(sx-tgt.x)/tgt.k,wy=(sy-tgt.y)/tgt.k;tgt.k=k;tgt.x=sx-wx*k;tgt.y=sy-wy*k;userCam=true;kick()}
 let tipT=0;
 svg.addEventListener('wheel',ev=>{if(!(host.classList.contains('live')||host.classList.contains('max')||ev.ctrlKey)){tip.textContent='그래프를 한 번 누른 뒤 휠로 확대·축소';host.classList.add('tipon');clearTimeout(tipT);tipT=setTimeout(()=>host.classList.remove('tipon'),1400);return}
  ev.preventDefault();const R=rect();zoomAt(ev.clientX-R.left,ev.clientY-R.top,Math.exp(-ev.deltaY*(ev.deltaMode?.05:.0016)))},{passive:false});
 const outside=ev=>{if(!host.contains(ev.target))setLive(false)};document.addEventListener('pointerdown',outside);
 gN.addEventListener('keydown',ev=>{const g=ev.target.closest('.fg-n');if(g&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();o.onPick&&o.onPick(g.dataset.id)}});
 gN.addEventListener('focusin',ev=>{const g=ev.target.closest('.fg-n');if(g)hover(g.dataset.id)});gN.addEventListener('focusout',()=>hover(null));
 host.querySelector('.fg-ui').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.a;
  if(a==='in')zoomAt(W/2,H/2,1.3);else if(a==='out')zoomAt(W/2,H/2,1/1.3);
  else if(a==='fit'){userCam=false;since=performance.now();fitT();kick()}
  else if(a==='shake'){N.forEach(n=>{n.vx+=(Math.random()-.5)*30;n.vy+=(Math.random()-.5)*30});userCam=false;since=performance.now();heat(.9)}
  else if(a==='max')setMax(!host.classList.contains('max'))});
 const esc_=ev=>{if(ev.key==='Escape'&&host.classList.contains('max'))setMax(false)};document.addEventListener('keydown',esc_);
 function setMax(v){host.classList.toggle('max',v);document.body.classList.toggle('noscroll',v);host.querySelector('[data-a=max]').setAttribute('aria-label',v?'원래 크기':'크게 보기');userCam=false;since=performance.now()}

 /* ── 강조 ── */
 let hov=null,act={n:new Set(),e:new Set(),sel:null};
 function hover(id){if(id===hov)return;hov=id;paint()}
 function paint(){const any=act.n.size>0;host.classList.toggle('has-act',any);host.classList.toggle('has-hov',!!hov);const hn=hov?nb[hov]:null;
  N.forEach(n=>{const c=n.el.classList;c.toggle('act',act.n.has(n.id));c.toggle('sel',act.sel===n.id);c.toggle('hn',!!hn&&hn.has(n.id));c.toggle('hv',hov===n.id)});
  E.forEach(e=>{const c=e.el.classList,on=act.e.has(e.i),h=!!hov&&(e.s===hov||e.t===hov);c.toggle('act',on);c.toggle('hn',h);if(e.lab){e.lab.classList.toggle('act',on);e.lab.classList.toggle('hn',h)}})}
 function setActive(nodes,edges,sel){act={n:new Set(nodes||[]),e:new Set(edges||[]),sel:sel||null};paint();
  if(sel&&byId[sel]){const n=byId[sel];n.vx+=(Math.random()-.5)*3;n.vy-=2;heat(.06)}}

 /* ── 크기 변화 ── */
 const ro=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;svg.setAttribute('width',W);svg.setAttribute('height',H);
  if(layout()){heat(.8)}if(!userCam){since=performance.now();fitT()}kick()});ro.observe(host);
 svg.setAttribute('width',W);svg.setAttribute('height',H);
 const api={setActive,byId,nodes:N,edges:E,destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc_);document.body.classList.remove('noscroll');LIVE.delete(api)}};
 LIVE.add(api);return api}
