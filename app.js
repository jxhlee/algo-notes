{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app=$('#app');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── 저장 (이 브라우저에만) ── */
let store={p:{}};
try{store=JSON.parse(localStorage.getItem('algo-notes-v1'))||store}catch(e){}
const save=()=>{try{localStorage.setItem('algo-notes-v1',JSON.stringify(store))}catch(e){}};
const prog=id=>store.p[id]||(store.p[id]={tr:0,ck:[]});

/* ── 순서 ── */
const SEQ=[];CHAPTERS.forEach(c=>{c.probs.forEach(p=>SEQ.push(p));if(c.extra)SEQ.push(c.extra)});
const chOf=id=>CHAPTERS.find(c=>c.probs.includes(id)||c.extra===id);
const EXTRA={mst:'Prim vs Kruskal 개념',topo:'작업 순서 집중 (위상 정렬)',bigo:'시간복잡도 (알고리즘 분석)'};
const titleOf=id=>EXTRA[id]||P[id].title;
const isStar=id=>CHAPTERS.some(c=>c.star===id);

/* ── 정리용 레지스트리 ── */
let ROs=[],timers=[],keyH=null;
function cleanup(){LIVE.forEach(g=>g.destroy());ROs.forEach(r=>r.disconnect());ROs=[];timers.forEach(clearInterval);timers=[];keyH=null}
function fig(el,draw){const ro=new ResizeObserver(()=>draw());ro.observe(el);ROs.push(ro);draw();return draw}
document.addEventListener('keydown',e=>{if(!keyH)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select'))return;keyH(e)});

/* ── 코드 하이라이트 ── */
const KW=new Set('int bool char void long const struct return for while if else continue break using namespace auto true false size_t explicit operator nullptr sizeof'.split(' '));
const TY=new Set('vector pair queue priority_queue greater Edge UnionFind std'.split(' '));
const TOK=/\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\d+|::|->|<<|>>|<=|>=|==|!=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|\s+|./g;
const toks=l=>l.match(TOK)||[];
function hl(line){if(/^\s*#/.test(line))return`<span class="pp">${esc(line)}</span>`;const t=toks(line);
 return t.map((w,i)=>{if(/^\s+$/.test(w))return w;let c='';if(w[0]==='"'||w[0]==="'")c='st';else if(/^\d/.test(w))c='nu';else if(KW.has(w))c='kw';else if(TY.has(w))c='ty';else if(/^[A-Za-z_]/.test(w)){let j=i+1;while(j<t.length&&/^\s+$/.test(t[j]))j++;if(t[j]==='(')c='fn'}return c?`<span class="${c}">${esc(w)}</span>`:esc(w)}).join('')}
const linesOf=p=>p._lines||(p._lines=p.code.split('\n'));
function matchSet(lines,pats){const s=new Set();if(!pats)return s;const ps=pats.split('§').filter(Boolean);lines.forEach((l,i)=>{if(ps.some(p=>l.includes(p)))s.add(i)});return s}
function codeHTML(lines,hi,a=0,b=lines.length-1){let s='';for(let i=a;i<=b;i++)s+=`<div class="cl${hi&&hi.has(i)?' hi':''}" data-i="${i}"><i>${i+1}</i><span>${hl(lines[i])||' '}</span></div>`;return`<div class="code">${s}</div>`}
function chunksOf(p){if(p._ch)return p._ch;const L=linesOf(p);const st=[];let from=0;
 p.chunks.forEach(([pat,t,d])=>{let i=from;while(i<L.length&&!L[i].includes(pat))i++;if(i>=L.length)i=from;st.push({a:i,t,d});from=i+1});
 st.forEach((c,k)=>{let b=(k+1<st.length?st[k+1].a:L.length)-1;let a=c.a;while(b>a&&!L[b].trim())b--;c.b=b});return p._ch=st}

/* ── 글자 폭 추정 / 줄바꿈 ── */
function tw(s,fs=14){let w=0;for(const c of String(s))w+=/[가-힣ㄱ-ㅎ①-⑩·→↑↓−]/.test(c)?fs*1.0:/[A-Z0-9]/.test(c)?fs*.64:c===' '?fs*.3:fs*.56;return w}
function wrap(s,max,fs){const out=[];let cur='';for(const w of s.split(' ')){const t=cur?cur+' '+w:w;if(tw(t,fs)<=max||!cur)cur=t;else{out.push(cur);cur=w}}if(cur)out.push(cur);return out}
const ek=(a,b)=>a+'-'+b;

/* ── 곡선 간선 공통 ── */
function curve(x1,y1,x2,y2,bend){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;return{cx:(x1+x2)/2+nx*bend*len,cy:(y1+y2)/2+ny*bend*len,nx,ny,len}}
function clipBox(b,tx,ty){const cx=b.x+b.w/2,cy=b.y+b.h/2,dx=tx-cx,dy=ty-cy;const s=Math.min(dx?(b.w/2+3)/Math.abs(dx):1e9,dy?(b.h/2+3)/Math.abs(dy):1e9);return[cx+dx*s,cy+dy*s]}
function arrow(x,y,fx,fy,cls){const a=Math.atan2(y-fy,x-fx),s=9;const p=[[x,y],[x-s*Math.cos(a-.42),y-s*Math.sin(a-.42)],[x-s*Math.cos(a+.42),y-s*Math.sin(a+.42)]];return`<polygon class="ah ${cls}" points="${p.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')}"/>`}
function edgeSVG(A,B,bend,cls,dir,label,lcls){const a=[A.x+A.w/2,A.y+A.h/2],b=[B.x+B.w/2,B.y+B.h/2];const c=curve(a[0],a[1],b[0],b[1],bend);
 const p1=clipBox(A,c.cx,c.cy),p2=clipBox(B,c.cx,c.cy);let s=`<g class="eg ${cls}"><path d="M${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${c.cx.toFixed(1)},${c.cy.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}"/>`;
 if(dir)s+=arrow(p2[0],p2[1],c.cx,c.cy,cls);s+='</g>';
 const seg=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);
 if(label!=null&&label!==''&&seg>=64){const mx=.25*p1[0]+.5*c.cx+.25*p2[0],my=.25*p1[1]+.5*c.cy+.25*p2[1];const sg=bend<0?-1:1;let ox=c.nx*sg,oy=c.ny*sg;if(!bend&&oy>0){ox=-ox;oy=-oy}
  s+=`<text class="elab ${lcls||''}" x="${(mx+ox*12).toFixed(1)}" y="${(my+oy*12+4).toFixed(1)}" text-anchor="middle">${esc(label)}</text>`}
 return s}

/* ── 예제 그래프 ── */
function drawGraph(el,G,h,o={}){h=h||{};const W=el.clientWidth||480,H=el.clientHeight||320,px=40,pt=44,pb=44;
 const lab=o.labels||{};const nb={};
 for(let i=1;i<=G.n;i++){if(!G.pos[i])continue;const t=String(lab[i]||i),w=Math.max(36,tw(t,14)+20),x=px+G.pos[i][0]*(W-2*px),y=pt+G.pos[i][1]*(H-pt-pb);nb[i]={x:x-w/2,y:y-17,w,h:34,t,cx:x,cy:y}}
 const S=k=>new Set(h[k]||[]),on=S('on'),cur=S('cur'),eon=S('eon'),ecur=S('ecur'),ebad=S('ebad'),ecand=S('ecand');
 const keys=new Set(G.E.map(e=>ek(e[0],e[1])));let es='',top='';
 G.E.forEach(e=>{const[a,b,w,kind]=e;const dir=G.dir&&kind!=='road';const has=s=>s.has(ek(a,b))||(!dir&&s.has(ek(b,a)));
  let cls=has(ecur)?'cur':has(eon)?'on':has(ebad)?'bad':has(ecand)?'cand':'';if(kind==='worm')cls+=' worm';
  const rev=keys.has(ek(b,a))?.2:0;const L=o.elabel?o.elabel(e,cls):(w!==undefined?String(w):'');
  const s=edgeSVG(nb[a],nb[b],rev,cls,dir,L,cls);if(cls.trim()&&cls!=='cand')top+=s;else es+=s});
 let ns='';for(const i in nb){const b=nb[i];const c=cur.has(+i)?'cur':S('tgt').has(+i)?'tgt':on.has(+i)?'on':S('inq').has(+i)?'inq':'';
  ns+=`<g class="gn ${c}${o.click?' clk':''}" data-n="${i}"${o.click?' tabindex="0" role="button"':''}><rect x="${b.x.toFixed(1)}" y="${b.y}" width="${b.w.toFixed(1)}" height="34" rx="17"/><text x="${b.cx.toFixed(1)}" y="${b.cy+5}" text-anchor="middle">${esc(b.t)}</text>`;
  if(h.tags&&h.tags[i]!=null){const up=G.pos[i][1]>=.3;ns+=`<text class="gtag" x="${b.cx.toFixed(1)}" y="${up?b.y-8:b.y+34+17}" text-anchor="middle">${esc(h.tags[i])}</text>`}ns+='</g>'}
 setSVG(el,`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g>${es}</g><g>${top}</g><g>${ns}</g></svg>`)}

/* ── 트리 그림 ── */
function drawTree(el,items,links){const W=el.clientWidth||480,H=el.clientHeight||300,pad=26,pt=34,pb=40;
 const nc=Math.max(1,...items.map(n=>n.col+1)),md0=Math.max(0,...items.map(n=>n.depth)),md=Math.max(1,md0);const cw=(W-2*pad)/nc,r=Math.max(11,Math.min(18,cw/2-3));
 const pos={};items.forEach(n=>pos[n.id]=[pad+(n.col+.5)*cw,md0?pt+n.depth*(H-pt-pb)/md:H/2-10]);
 let ls='',ns='';links.forEach(([a,b,c])=>{const A=pos[a],B=pos[b];if(!A||!B)return;ls+=`<line class="tl ${c||''}" x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}"/>`});
 items.forEach(n=>{const[x,y]=pos[n.id];ns+=`<g class="tn ${n.cls||''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/><text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-size="${r<15?13:14}">${esc(n.l)}</text>`+(n.tag!=null?`<text class="ttag" x="${x.toFixed(1)}" y="${(y+r+16).toFixed(1)}" text-anchor="middle">${esc(n.tag)}</text>`:'')+(n.badge!=null?`<text class="tbadge" x="${(x+r+3).toFixed(1)}" y="${(y-r+4).toFixed(1)}">${esc(n.badge)}</text>`:'')+'</g>'});
 setSVG(el,`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ls}${ns}</svg>`)}
function leafLayout(nodes,kidsOf,roots){const out=[];let c=0;const go=(id,d)=>{const k=kidsOf(id);if(!k.length){out.push({id,col:c++,depth:d});return c-1}const cs=k.map(x=>go(x,d+1));const col=(cs[0]+cs[cs.length-1])/2;out.push({id,col,depth:d});return col};roots.forEach(r=>go(r,0));return out}
function binLayout(root,L,R){const out=[];let c=0;const go=(id,d)=>{if(id==null)return;go(L(id),d+1);out.push({id,col:c++,depth:d});go(R(id),d+1)};go(root,0);return out}

/* ── 시각화: 표의 한 줄 상태 ── */
function drawVis(el,sim,row,extra){const v=sim.vis,h=row?row.hl:{};
 if(v.type==='mushi')return drawMushi(el,v.s,h);if(v.type==='mgrid')return drawMgrid(el,v,h);if(v.type==='dom')return drawDom(el,v,h);
 if(v.type==='graph')return drawGraph(el,v.g,h,{labels:v.labels});
 if(v.type==='rtree'){const nd=v.nodes,kids=id=>nd.filter(n=>n.p===id).map(n=>n.id);const path=new Set(h.path||[]),done=new Set(h.done||[]);const ord={};(h.done||[]).forEach((id,i)=>ord[id]=i+1);
  const lay=leafLayout(nd,kids,[0]).map(q=>{const n=nd[q.id];return{...q,l:n.l,cls:q.id===h.node?'cur':path.has(q.id)?'on':done.has(q.id)?'done':'',tag:ord[q.id]!=null?'#'+ord[q.id]:null}});
  return drawTree(el,lay,nd.filter(n=>n.p>=0).map(n=>[n.p,n.id,path.has(n.id)?'on':'']))}
 if(v.type==='btree'){const T=v.T;const ch=x=>x&&x!=='.'?x:null;const ord={};(h.order||[]).forEach((x,i)=>ord[x]=i+1);
  const lay=binLayout('A',x=>ch(T[x][0]),x=>ch(T[x][1])).map(q=>({...q,l:q.id,badge:ord[q.id],cls:(h.cur?h.cur===q.id:ord[q.id]===1)?'cur':ord[q.id]?'on':''}));const links=[];Object.keys(T).forEach(x=>T[x].forEach(c=>{if(c!=='.')links.push([x,c])}));return drawTree(el,lay,links)}
 if(v.type==='heap'){const arr=h.arr||[],n=arr.length;if(!n){el.innerHTML='<p class="empty">힙이 비어 있다 (hn = 0)</p>';return}const t=new Set(h.touch||[]);
  const lay=binLayout(1,i=>2*i<=n?2*i:null,i=>2*i+1<=n?2*i+1:null).map(q=>({...q,l:String(arr[q.id-1]),tag:'['+q.id+']',cls:t.has(q.id)?'on':''}));
  const links=[];for(let i=2;i<=n;i++)links.push([i>>1,i,t.has(i)&&t.has(i>>1)?'on':'']);return drawTree(el,lay,links)}
 if(v.type==='forest'){const par=h.par||[],n=v.n,ids=[];for(let i=1;i<=n;i++)ids.push(i);const roots=ids.filter(i=>par[i]===i);const kids=id=>ids.filter(i=>par[i]===id&&i!==id);const cur=new Set(h.cur||[]);
  const lay=leafLayout(ids,kids,roots).map(q=>({...q,l:String(q.id),cls:cur.has(q.id)?'cur':par[q.id]===q.id?'root':''}));return drawTree(el,lay,ids.filter(i=>par[i]!==i).map(i=>[par[i],i]))}
 if(v.type==='board'){const n=v.n,qc=h.qc||[],[cr,cc]=h.cur||[-1,-1];let s='<div class="board" style="--n:'+n+'">';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const q=qc[r]===c&&r<qc.length;const isCur=r===cr&&c===cc;s+=`<div class="sq${(r+c)%2?' dk':''}${isCur?(h.ok?' ok':' no'):''}">${q?'♛':''}</div>`}
  el.innerHTML=s+'</div>'+(h.cur?`<p class="bcap">queen_col = [${qc.map((x,i)=>i<=cr?x:'').join(', ')}]</p>`:'');return}}


/* ── 이가연 선생님 문제 그림: 세로셈 · 미로 격자 · 도미노 판 ── */
function setHTML(el,html){const old=el.firstElementChild;const t=document.createElement('div');t.innerHTML=html;const nw=t.firstElementChild;
 if(!old||old.tagName!==nw.tagName){el.replaceChildren(nw);return}
 const a=[old,...old.querySelectorAll('*')],b=[nw,...nw.querySelectorAll('*')];
 if(a.length!==b.length||a.some((x,i)=>x.tagName!==b[i].tagName)){el.replaceChildren(nw);return}
 a.forEach((x,i)=>{const y=b[i];[...x.attributes].forEach(at=>{if(!y.hasAttribute(at.name))x.removeAttribute(at.name)});[...y.attributes].forEach(at=>{if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value)});if(!y.children.length&&x.textContent!==y.textContent)x.textContent=y.textContent})}
function drawMushi(el,s,h){h=h||{};const okv=(v,p)=>{if(v.length!==p.length)return false;for(let i=0;i<v.length;i++)if(p[i]!=='*'&&p[i]!==v[i])return false;return true};
 const R=[['pc',s.hi,h.pcv,0,'피승수'],['pl',s.jo,h.plv,0,'승수'],'-',...s.mid.map((m,k)=>['m'+k,m,h.mids&&h.mids[k]!=null?String(h.mids[k]):null,k,`부분곱 ${k+1}`]),'-',['pr',s.seki,h.prod!=null?String(h.prod):null,0,'곱']];
 const C=Math.max(...R.filter(r=>r!=='-').map(r=>Math.max(r[1].length,(r[2]||'').length)+r[3]))+1;let html='';
 R.forEach(r=>{if(r==='-'){html+='<div class="mu-r ln"><span class="mu-lab"></span><span class="mu-line"></span><span class="mu-st"></span></div>';return}const [key,pat,val,sh,lab]=r,chars=val!=null?val:pat,bad=val!=null&&val.length!==pat.length,full=val!=null&&!val.includes('?'),st=full?(okv(val,pat)?' ok':' no'):'';
  let cells='';const start=C-sh-chars.length;
  for(let c=0;c<C;c++){const i=c-start;let cls='mc',t='';
   if(i>=0&&i<chars.length){const pp=bad?null:pat[i],ch=chars[i];if(val==null){if(pp==='*')cls+=' emp';else{t=pp;cls+=' giv'}}else if(ch==='?')cls+=' emp';else{t=ch;cls+=bad?' bad':pp==='*'?' fill':pp===ch?' giv':' bad'}}
   else if(key==='pl'&&c===0){t='×';cls+=' op'}
   cells+=`<span class="${cls}">${t}</span>`}
  html+=`<div class="mu-r${h.focus===key?' foc':''}${st}"><span class="mu-lab">${lab}</span><span class="mu-cells">${cells}</span><span class="mu-st">${st===' ok'?'✓':st===' no'?'✗':''}</span></div>`});
 setHTML(el,`<div class="mu" style="--c:${C}">${html}<p class="mu-key"><span class="mc giv">5</span>처음부터 보이는 숫자 <span class="mc fill">3</span>넣어 본 숫자 <span class="mc bad">4</span>모양과 다름 <span class="mc emp"></span>아직 모름</p></div>`)}
function drawMgrid(el,v,h){h=h||{};const B=v.board,H=B.length,W=B[0].length,set=a=>new Set((a||[]).map(c=>c[0]+','+c[1])),ly=set(h.layer),nx=set(h.nex),pt=set(h.path),cur=h.cur?h.cur[0]+','+h.cur[1]:'';
 const AR={'-1,0':'↑','1,0':'↓','0,-1':'←','0,1':'→'};let s='';
 for(let x=0;x<H;x++)for(let y=0;y<W;y++){const ch=B[x][y],k=x+','+y,d=h.d?h.d[x][y]:-1;let cls='mgc',t='',tag='',ar='';
  if(ch==='#')cls+=' wall';else{if(d>=0){t=String(d);cls+=' hasd'}if(ch==='S'||ch==='G')tag=ch;if(pt.has(k)||(h.done&&ch==='S'))cls+=' pth';if(ly.has(k))cls+=' ly';if(nx.has(k))cls+=' nx';if(k===cur)cls+=' cur';
   const a=h.arrow&&h.arrow[x]&&h.arrow[x][y];if(a)ar=AR[(a[0]-x)+','+(a[1]-y)]||''}
  s+=`<div class="${cls}"><b>${t}</b><i>${tag}</i><em>${ar}</em></div>`}
 setHTML(el,`<div class="mgw"><div class="mg" style="--c:${W}">${s}</div><p class="mg-key"><span class="k-cur"></span>지금 칸 <span class="k-ly"></span>지금 층 <span class="k-nx"></span>새로 적은 칸 <span class="k-pth"></span>최단 경로 · 작은 화살표 = 온 방향</p></div>`)}
function drawDom(el,v,h){h=h||{};const {H,W,board:B}=v,Wd=el.clientWidth||400,Hd=el.clientHeight||300,s=Math.min((Wd-24)/W,(Hd-40)/H,96),ox=(Wd-s*W)/2,oy=(Hd-20-s*H)/2;
 const cx=c=>ox+(c%W)*s+s/2,cy=c=>oy+Math.floor(c/W)*s+s/2,stk=new Set(h.stack||[]);let g='',tx='',e='',d='';
 for(let i=0;i<H;i++)for(let j=0;j<W;j++){const id=i*W+j,x=B[i][j]==='x';
  g+=`<rect class="dc ${x?'dx':(i+j)%2?'dw':'db'}${stk.has(id)?' stk':''}${id===h.cur?' cur':''}${id===h.tr?' tr':''}" x="${(ox+j*s+3).toFixed(1)}" y="${(oy+i*s+3).toFixed(1)}" width="${(s-6).toFixed(1)}" height="${(s-6).toFixed(1)}" rx="9"/>`;
  tx+=x?`<text class="dxt" x="${cx(id).toFixed(1)}" y="${(cy(id)+8).toFixed(1)}" text-anchor="middle">×</text>`:`<text class="dnum${(i+j)%2?' w':''}" x="${(ox+j*s+12).toFixed(1)}" y="${(oy+i*s+24).toFixed(1)}">${id}</text>`}
 (h.edges||[]).forEach(([a,b])=>e+=`<line class="de" x1="${cx(a).toFixed(1)}" y1="${cy(a).toFixed(1)}" x2="${cx(b).toFixed(1)}" y2="${cy(b).toFixed(1)}"/>`);
 (h.pairs||[]).forEach(([a,b])=>{const pad=s*.22,x1=Math.min(cx(a),cx(b))-s/2+pad,y1=Math.min(cy(a),cy(b))-s/2+pad,w=Math.abs(cx(a)-cx(b))+s-2*pad,hh=Math.abs(cy(a)-cy(b))+s-2*pad;
  d+=`<rect class="dm${a===h.cur||b===h.tr?' hot':''}" x="${x1.toFixed(1)}" y="${y1.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="${(s*.2).toFixed(1)}"/>`});
 setSVG(el,`<svg width="${Wd}" height="${Hd}" viewBox="0 0 ${Wd} ${Hd}"><g>${g}</g><g>${d}</g><g>${e}</g><g>${tx}</g><text class="dkey" x="${Wd/2}" y="${Hd-6}" text-anchor="middle">진한 칸 = 검은 칸(왼쪽 정점) · 연한 칸 = 흰 칸(오른쪽 정점) · 막대 = 도미노(짝)</text></svg>`)}

/* ── 배열 칸 보기: 표의 열 이름 name[i]를 배열로 묶어 단계마다 보여 준다 ── */
function arrInfo(sim){const arrs={},order=[],sc=[];sim.cols.forEach((c,i)=>{if(i===0)return;const m=c.match(/^(\w+)\[(\d+)\]$/);if(m){if(!arrs[m[1]]){arrs[m[1]]=[];order.push(m[1])}arrs[m[1]].push({i,idx:+m[2]})}else sc.push(i)});return{arrs,order,sc}}
function drawArrays(el,sim,r,shown){if(!el)return;const A=arrInfo(sim),R=sim.rows[r],Pv=r>0?sim.rows[r-1]:null;if(!R){el.innerHTML='';return}
 const val=c=>shown(r,c)?String(R.c[c]):'?',chg=c=>Pv&&String(Pv.c[c])!==String(R.c[c]);let pick=null;
 A.sc.forEach(c=>{if(/꺼낸|^x$/.test(sim.cols[c])&&shown(r,c)){const n=parseInt(R.c[c]);if(!isNaN(n))pick=n}});
 let h=`<p class="eyebrow">이 단계의 배열 · 값 <span class="lg"><i class="chg"></i>방금 바뀜${pick!=null?' <i class="pick"></i>지금 처리':''}</span></p>`;
 A.order.forEach(nm=>{h+=`<div class="arow"><span class="aname">${esc(nm)}[ ]</span><div class="acells">${A.arrs[nm].map(o=>`<div class="ac${chg(o.i)?' chg':''}${pick===o.idx?' pick':''}"><i>${o.idx}</i><b>${esc(val(o.i))}</b></div>`).join('')}</div></div>`});
 A.sc.forEach(c=>{const nm=sim.cols[c],v=val(c);if(/큐|PQ/.test(nm)){const it=v==='?'?['?']:v.trim()?v.trim().split(/\s+/):[];h+=`<div class="arow"><span class="aname">${esc(nm)}</span><div class="aq${chg(c)?' chg':''}">${it.length?it.map(x=>`<span>${esc(x)}</span>`).join(''):'<em>비어 있음</em>'}</div></div>`}
  else h+=`<div class="arow"><span class="aname">${esc(nm)}</span><span class="aval${chg(c)?' chg':''}">${esc(v)||'—'}</span></div>`});
 el.innerHTML=h}

/* ── 정답 비교 ── */
function norm(v){v=String(v==null?'':v).trim().toLowerCase().replace(/->|→|[(),\[\]{}]/g,' ').replace(/\s+/g,' ').trim();
 if(/^(inf|infinity|∞|무한|무한대)$/.test(v))return'∞';if(/^(o|y|yes|예|네|true|ㅇ)$/.test(v))return'o';if(/^(x|n|no|아니오|아니요|false)$/.test(v))return'x';if(v==='-')return'';return v}

/* ── 실행 추적 (표 채우기) ── */
function traceView(host,p,id){let rev=false,pi=0,sim=SIMS[p.sim.t](p.sim,pi),lvl='chg',cur=0;
 const isInit=r=>/^(초기|시작)$/.test(String(r.c[0]));
 const hidden=(r,c)=>{if(c<sim.fixed||lvl==='none')return false;const R=sim.rows[r];if(String(R.c[c]).trim()==='')return false;if(r===0&&isInit(R))return false;if(lvl==='all')return true;if(r===0)return true;return R.c[c]!==sim.rows[r-1].c[c]};
 function build(){const pre=p.sim.presets?`<label class="ctl">입력 <select id="pre">${p.sim.presets.map((x,i)=>`<option value="${i}"${i===pi?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:'';
  host.innerHTML=`${fold('이 표에서 할 일',`<p class="lead">${esc(sim.intro)}</p>`,{cls:'mini'})}${fold('예제 입력 · 출력',sampleHTML(p,pi),{cls:'mini',open:false})}<div class="trace"><div class="vis"><div class="player"><button class="btn sm" id="pf" aria-label="처음">⏮</button><button class="btn sm" id="pv" aria-label="이전 단계">◀</button><button class="btn sm pri" id="pa">▶ 재생</button><button class="btn sm" id="pz" aria-label="다음 단계">▶|</button><input type="range" id="pr" min="0" max="${sim.rows.length-1}" value="${cur}" aria-label="단계"><span class="pc" id="pc"></span></div><div class="fig vfig" id="vf"></div><p class="note" id="vn"></p><div class="arrs" id="ar" aria-live="polite"></div></div>
  <div class="tpane"><div class="tools">${pre}<label class="ctl">빈칸 <select id="lvl"><option value="chg">바뀐 칸만</option><option value="all">전부</option><option value="none">없음 (읽기)</option></select></label>
  <button class="btn pri" id="nx">이 줄 채점 → 다음</button><button class="btn" id="ck">전체 채점</button><button class="btn" id="sh">정답 보기</button><button class="btn" id="rs">비우기</button></div>
  <p class="score" id="sc" aria-live="polite">줄을 누르면 왼쪽 그림이 그 시점으로 바뀐다. Enter = 다음 칸.</p>
  <div class="scroll tw"><table class="tt"><thead><tr>${sim.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${sim.rows.map((R,r)=>`<tr data-r="${r}">${R.c.map((v,c)=>hidden(r,c)?`<td><input class="cell" data-r="${r}" data-c="${c}" autocomplete="off" spellcheck="false" aria-label="${esc(sim.cols[c])} ${r}번째 줄" style="width:${Math.max(3,String(v).length+2)}ch"></td>`:`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  ${sim.extra?`<div class="extra">${sim.extra.map((x,i)=>`<label class="xa"><span>${esc(x.label)}</span><input class="xin" data-x="${i}" autocomplete="off" spellcheck="false"></label>`).join('')}</div>`:''}</div></div>`;
  $('#lvl',host).value=lvl;const vf=$('#vf',host);fig(vf,()=>drawVis(vf,sim,sim.rows[cur]));setRow(cur);
  $$('tbody tr',host).forEach(tr=>tr.addEventListener('click',()=>setRow(+tr.dataset.r)));
  $$('input.cell,input.xin',host).forEach(inp=>{inp.addEventListener('focus',()=>{if(inp.dataset.r)setRow(+inp.dataset.r)});inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const all=$$('input.cell,input.xin',host);const k=all.indexOf(inp);if(all[k+1])all[k+1].focus()}});inp.addEventListener('input',()=>inp.classList.remove('ok','no'))});
  $('#lvl',host).onchange=e=>{lvl=e.target.value;build()};if($('#pre',host))$('#pre',host).onchange=e=>{pi=+e.target.value;sim=SIMS[p.sim.t](p.sim,pi);cur=0;build()};
  $('#ck',host).onclick=()=>checkAll();$('#sh',host).onclick=()=>{$$('input.cell',host).forEach(i=>{i.value=sim.rows[i.dataset.r].c[i.dataset.c];i.className='cell shown'});$$('input.xin',host).forEach(i=>{i.value=sim.extra[i.dataset.x].val;i.className='xin shown'});rev=true;drawArrays($('#ar',host),sim,cur,shown);$('#sc',host).textContent='정답을 채웠다. "비우기"로 다시 풀 수 있다.'};
  $('#rs',host).onclick=()=>{rev=false;build()};$('#nx',host).onclick=nextRow;
  const N=sim.rows.length;$('#pf',host).onclick=()=>{stopP();setRow(0)};$('#pv',host).onclick=()=>{stopP();setRow(Math.max(0,cur-1))};$('#pz',host).onclick=()=>{stopP();setRow(Math.min(N-1,cur+1))};$('#pr',host).oninput=e=>{stopP();setRow(+e.target.value)};
  $('#pa',host).onclick=()=>{if(play)return stopP();if(cur>=N-1)setRow(0);$('#pa',host).textContent='■ 멈춤';play=setInterval(()=>{if(cur>=N-1)return stopP();setRow(cur+1)},1300);timers.push(play)}}
 function setRow(r){cur=r;$$('tbody tr',host).forEach(tr=>tr.classList.toggle('cur',+tr.dataset.r===r));drawVis($('#vf',host),sim,sim.rows[r]);$('#pr',host).value=r;$('#pc',host).textContent=`${r+1} / ${sim.rows.length}`;drawArrays($('#ar',host),sim,r,shown);$('#vn',host).textContent=(sim.rows[r]?`${sim.cols[0]} ${sim.rows[r].c[0]} · `:'')+(sim.rows[r]?sim.rows[r].note||'':'')}
 const ok=(inp,ans)=>{const g=norm(inp.value)===norm(ans);inp.classList.remove('ok','no','shown');inp.classList.add(g?'ok':'no');if(g&&+inp.dataset.r===cur)drawArrays($('#ar',host),sim,cur,shown);return g};
 const shown=(r,c)=>{const i=$(`input.cell[data-r="${r}"][data-c="${c}"]`,host);return!i||i.classList.contains('ok')||i.classList.contains('shown')};
 let play=null;const stopP=()=>{if(play){clearInterval(play);play=null;const b=$('#pa',host);if(b)b.textContent='▶ 재생'}};
 function nextRow(){const rows=[...new Set($$('input.cell',host).filter(i=>!i.classList.contains('ok')&&!i.classList.contains('shown')).map(i=>+i.dataset.r))];
  if(!rows.length){checkAll();return}const r=rows[0];setRow(r);const ins=$$(`input.cell[data-r="${r}"]`,host);let good=ins.map(i=>ok(i,sim.rows[r].c[i.dataset.c])).every(Boolean);
  if(good){$('#sc',host).textContent=`${r}번째 줄 정답.`;const nr=rows[1];if(nr!=null){setRow(nr);const f=$(`input.cell[data-r="${nr}"]`,host);if(f)f.focus({preventScroll:true})}else checkAll()}
  else{$('#sc',host).textContent='빨간 칸을 다시 생각해 보자. 그림과 설명을 참고.';const f=ins.find(i=>i.classList.contains('no'));if(f)f.focus()}}
 function checkAll(){let t=0,g=0;$$('input.cell',host).forEach(i=>{t++;if(ok(i,sim.rows[i.dataset.r].c[i.dataset.c]))g++});$$('input.xin',host).forEach(i=>{t++;if(ok(i,sim.extra[i.dataset.x].val))g++});
  $('#sc',host).textContent=`${g} / ${t} 칸 정답`+(g===t&&t?(rev?' (정답 보기 사용 — 비우고 다시 풀면 완료로 기록)':' — 완벽!'):'');if(g===t&&t&&!rev){prog(id).tr=1;save();side()}}
 build()}

/* ── 격자 채우기 (BFS) ── */
function gridView(host,p,id){let rev=false;const sim=SIMS[p.sim.t](p.sim),G=sim.grid;let tm=null;
 const given=new Set(G.given.map(([r,c])=>r+','+c));
 function build(){host.innerHTML=`${fold('이 표에서 할 일',`<p class="lead">${esc(sim.intro)}</p>`,{cls:'mini'})}${fold('예제 입력 · 출력',sampleHTML(p,0),{cls:'mini',open:false})}<div class="tools"><button class="btn pri" id="ck">채점</button><button class="btn" id="pl">BFS 순서 재생</button><button class="btn" id="sh">정답 보기</button><button class="btn" id="rs">비우기</button></div><p class="score" id="sc" aria-live="polite">칸에 숫자를 적고 채점. 재생하면 큐에서 칸이 방문되는 순서가 보인다.</p>
  <div class="gx-wrap"><div class="scroll"><table class="gx" style="--c:${G.C}"><tbody>${G.ans.map((row,r)=>`<tr>${row.map((v,c)=>G.wall[r][c]?`<td class="wall"></td>`:given.has(r+','+c)?`<td class="giv">${v}</td>`:`<td><input class="gc" data-r="${r}" data-c="${c}" inputmode="numeric" autocomplete="off" aria-label="${r+1}행 ${c+1}열"></td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="extra col">${sim.extra.map((x,i)=>`<label class="xa"><span>${esc(x.label)}</span><input class="xin" data-x="${i}" autocomplete="off"></label>`).join('')}<p class="note" id="gn"></p></div></div>`;
  $$('input',host).forEach(i=>i.addEventListener('input',()=>i.classList.remove('ok','no')));
  $('#ck',host).onclick=()=>{let t=0,g=0;$$('input.gc',host).forEach(i=>{t++;const a=G.ans[i.dataset.r][i.dataset.c];const y=norm(i.value)===norm(a);i.className='gc '+(y?'ok':'no');if(y)g++});$$('input.xin',host).forEach(i=>{t++;const y=norm(i.value)===norm(sim.extra[i.dataset.x].val);i.className='xin '+(y?'ok':'no');if(y)g++});$('#sc',host).textContent=`${g} / ${t} 정답`+(g===t?(rev?' (정답 보기·재생 사용)':' — 완벽!'):'');if(g===t&&!rev){prog(id).tr=1;save();side()}};
  $('#sh',host).onclick=()=>{rev=true;fillAll();$$('input.xin',host).forEach(i=>{i.value=sim.extra[i.dataset.x].val;i.className='xin shown'})};
  $('#rs',host).onclick=()=>{stop();rev=false;build()};$('#pl',host).onclick=()=>{rev=true;play()}}
 const cell=(r,c)=>$(`input.gc[data-r="${r}"][data-c="${c}"]`,host);
 function fillAll(){$$('input.gc',host).forEach(i=>{i.value=G.ans[i.dataset.r][i.dataset.c];i.className='gc shown'})}
 function stop(){if(tm){clearInterval(tm);tm=null}}
 function play(){stop();$$('input.gc',host).forEach(i=>{i.value='';i.className='gc'});if(RM){fillAll();return}let k=0;
  tm=setInterval(()=>{if(k>=G.order.length){stop();$$('.now',host).forEach(x=>x.classList.remove('now'));$('#gn',host).textContent='재생 끝. 큐가 비었다.';return}
   const[r,c,v]=G.order[k++];$$('.now',host).forEach(x=>x.classList.remove('now'));const i=cell(r,c);if(i){i.value=v;i.className='gc shown now'}$('#gn',host).textContent=`${k}번째 방문: (${r+(p.sim.t==='maze'?1:0)}, ${c+(p.sim.t==='maze'?1:0)}) → ${v}`},380);timers.push(tm)}
 build()}

/* ── 코드 암기 ── */
/* 채점: 띄어쓰기 · 줄바꿈 · 주석은 무시하고 코드 내용만 비교 */
const VAR=String.raw`[A-Za-z_]\w*(?:\[[^\]]*\])*`;
function normCode(t){return canonBraces(normBase(t))}
function normBase(t){const V='('+VAR+')';return t
 .replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'')          // 주석
 .replace(/'(\\?.)'/g,'"$1"')                                       // 'a' == "a"
 .replace(/\s+/g,'').replace(/std::/g,'')                          // 띄어쓰기 · 줄바꿈 · std::
 .replace(/<<endl/g,'<<"\\n"')                                      // endl == "\n"
 .replace(new RegExp(V+'=\\1([-+*/])','g'),'$1$2=')                 // x = x + y  ==  x += y
 .replace(new RegExp('(\\+\\+|--)'+V,'g'),'$2$1')                   // ++x == x++
 .replace(new RegExp(V+'\\+=1(?=[;),])','g'),'$1++').replace(new RegExp(V+'-=1(?=[;),])','g'),'$1--')  // x += 1 == x++
  .replace(/;+/g,';')}
/* 중괄호: if / for / while / else 뒤 몸통이 '한 문장'일 때만 { } 유무를 같게 본다. 그 밖의 { } 는 짝·위치가 정답과 같아야 한다. */
function canonBraces(s){const isId=c=>c&&/\w/.test(c);
 const match=(t,i)=>{let d=0,q=0;for(let k=i;k<t.length;k++){const c=t[k];if(q){if(c==='\\')k++;else if(c==='"')q=0;continue}if(c==='"'){q=1;continue}if(c==='{')d++;else if(c==='}'&&--d===0)return k}return -1};
 const stmts=t=>{let p=0,b=0,q=0,n=0;for(let k=0;k<t.length;k++){const c=t[k];if(q){if(c==='\\')k++;else if(c==='"')q=0;continue}if(c==='"'){q=1;continue}
   if(c==='(')p++;else if(c===')')p--;else if(c==='{')b++;else if(c==='}'){if(--b===0&&p===0&&t[k+1]!==';')n++}else if(c===';'&&p===0&&b===0)n++;
   if(p===0&&b===0&&t.startsWith('else',k)&&!isId(t[k-1])&&!isId(t[k+4]))n--}return n};
 const ctl=o=>{if(/(^|[^\w])(else|do)$/.test(o))return true;if(!o.endsWith(')'))return false;let d=0,k=o.length-1;for(;k>=0;k--){if(o[k]===')')d++;else if(o[k]==='('&&--d===0)break}return /(^|[^\w])(if|for|while)$/.test(o.slice(0,k))};
 let o='',i=0;while(i<s.length){const c=s[i];
  if(c==='"'){let k=i+1;while(k<s.length&&s[k]!=='"'){if(s[k]==='\\')k++;k++}o+=s.slice(i,k+1);i=k+1;continue}
  if(c==='{'){const j=match(s,i);if(j<0){o+=c;i++;continue}const inner=canonBraces(s.slice(i+1,j));
   const dangling=/^if\(/.test(inner)&&!/else/.test(inner)&&s.startsWith('else',j+1);
   o+=ctl(o)&&stmts(inner)===1&&!dangling?inner:'{'+inner+'}';i=j+1;continue}
  o+=c;i++}return o}
/* 정답 줄들이 내 답 안에 순서대로 들어 있는지 본다 (줄을 어떻게 나눴는지는 상관없음).
   맞았는지는 전체를 통째로 비교해서 정하고, 줄별 표시는 어느 줄이 틀렸는지 알려 주는 용도다. */
function gradeCode(exp,text){const whole=normCode(exp.join('\n'))===normCode(text);const U=normBase(text).replace(/[{}]/g,'');let pos=0,extra=false;
 const ok=exp.map(e=>{const n=normBase(e).replace(/[{}]/g,'').replace(/^;+/,'');if(!n)return true;while(U[pos]===';')pos++;if(U.startsWith(n,pos)){pos+=n.length;return true}const j=U.indexOf(n,pos);if(j>=0){extra=true;pos=j+n.length;return true}return false});
 while(U[pos]===';')pos++;const lines=ok.every(Boolean)&&!extra&&pos===U.length;return{ok,all:whole,g:ok.filter(Boolean).length,extra:extra||pos<U.length,brace:lines&&!whole}}

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const OPS=new Set(['==','!=','<=','>=','<','>','+=','-=','++','--','&&','||','=','+','-','*','/','!']);
function memView(host,p,id){const L=linesOf(p),CH=chunksOf(p);let ci=0,mode='read',lvl=1,seed=1,holes=null,typed={},shown={},res={};
 const pr=prog(id);const rangeOf=()=>ci<0?{a:0,b:L.length-1,t:'전체 코드',d:'처음부터 끝까지 한 번에'}:CH[ci];
 function markDone(){if(ci<0)return;if(!pr.ck.includes(ci)){pr.ck.push(ci);save();side()}const ch=$(`.chip[data-k="${ci}"]`,host);if(ch)ch.classList.add('done')}
 function build(){const R=rangeOf();const k=ci<0?'전체':`${ci+1} / ${CH.length}`;
  host.innerHTML=`<div class="chips scroll">${CH.map((c,i)=>`<button class="chip${i===ci?' on':''}${pr.ck.includes(i)?' done':''}" data-k="${i}"><b>${i+1}</b> ${esc(c.t)}</button>`).join('')}<button class="chip${ci<0?' on':''}" data-k="-1"><b>∑</b> 전체 코드</button></div>
  <div class="memhead"><div><p class="kicker">${k}</p><h3>${esc(R.t)}</h3>${R.d?`<p class="memo">${esc(R.d)}</p>`:''}</div>
  <div class="seg" role="tablist">${[['read','보기'],['blank','빈칸'],['hole','블록 채우기'],['order','순서'],['write','쓰기']].map(([m,l])=>`<button role="tab" aria-selected="${m===mode}" data-m="${m}">${l}</button>`).join('')}</div></div>
  <div id="mb"></div><div class="memnav"><button class="btn" id="mp"${ci<=0?' disabled':''}>← 이전 조각</button><button class="btn pri" id="mn">${ci>=0&&ci<CH.length-1?'다음 조각 →':ci<0?'처음 조각으로':'전체 코드로 →'}</button></div>`;
  $$('.chips .chip',host).forEach(b=>b.onclick=()=>{ci=+b.dataset.k;build()});$$('.seg button',host).forEach(b=>b.onclick=()=>{mode=b.dataset.m;build()});
  $('#mp',host).onclick=()=>{ci=ci<0?CH.length-1:ci-1;build()};$('#mn',host).onclick=()=>{ci=ci<0?0:ci<CH.length-1?ci+1:-1;build()};
  const mb=$('#mb',host);({read,blank,hole,order,write})[mode](mb,R)}
 function read(mb,R){mb.innerHTML=`<div class="scroll">${codeHTML(L,null,R.a,R.b)}</div><p class="tip">소리 내어 읽고, 눈을 감고 떠올려 본 뒤 <button class="link" id="go">빈칸으로 확인 →</button></p>`;$('#go',mb).onclick=()=>{mode='blank';build()}}
 function blank(mb,R){const rnd=rng(seed*977+ci*131+lvl*7);let n=0;let rows='';
  for(let i=R.a;i<=R.b;i++){const line=L[i];if(lvl===3){if(!line.trim()||/^[\s{}();]*$/.test(line)){rows+=`<div class="cl"><i>${i+1}</i><span>${hl(line)||' '}</span></div>`;continue}
    const ind=line.match(/^\s*/)[0];rows+=`<div class="cl"><i>${i+1}</i><span>${ind}<input class="bk line" data-a="${esc(line.trim())}" autocomplete="off" spellcheck="false" style="width:min(100%,${line.trim().length+3}ch)" aria-label="${i+1}번 줄"></span></div>`;n++;continue}
   const pp=/^\s*#/.test(line);const t=toks(line);const cand=t.map((w,j)=>{if(pp)return false;if(/^[A-Za-z_]/.test(w))return lvl===2||(!KW.has(w)&&!TY.has(w)&&w!=='std');if(/^\d/.test(w))return true;return lvl===2&&OPS.has(w)}).map((c,j)=>c&&rnd()<(lvl===1?.32:.55));
   rows+=`<div class="cl"><i>${i+1}</i><span>${t.map((w,j)=>{if(cand[j]){n++;return`<input class="bk" data-a="${esc(w)}" autocomplete="off" spellcheck="false" style="width:${w.length+1.6}ch" aria-label="빈칸">`}return /^\s+$/.test(w)?w:hl(w)}).join('')||' '}</span></div>`}
  mb.innerHTML=`<div class="tools"><label class="ctl">난이도 <select id="lv"><option value="1">쉬움: 이름·숫자</option><option value="2">보통: 키워드·연산자까지</option><option value="3">어려움: 줄 전체</option></select></label><button class="btn pri" id="bc">채점</button><button class="btn" id="bs">정답 보기</button><button class="btn" id="br">다시 섞기</button></div><p class="score" id="bsc" aria-live="polite">${n} 칸. Enter = 다음 칸.</p><div class="scroll"><div class="code">${rows}</div></div>`;
  $('#lv',mb).value=lvl;$('#lv',mb).onchange=e=>{lvl=+e.target.value;build()};$('#br',mb).onclick=()=>{seed++;build()};
  const ins=$$('input.bk',mb);ins.forEach((x,k)=>{x.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();(ins[k+1]||x).focus()}});x.addEventListener('input',()=>x.classList.remove('ok','no'))});
  const same=(a,b)=>normCode(a)===normCode(b);
  $('#bc',mb).onclick=()=>{let g=0;ins.forEach(x=>{const y=same(x.value,x.dataset.a);x.classList.toggle('ok',y);x.classList.toggle('no',!y);if(y)g++});$('#bsc',mb).textContent=`${g} / ${ins.length} 정답`+(g===ins.length?' — 이 조각 완료!':'');if(g===ins.length)markDone()};
  $('#bs',mb).onclick=()=>ins.forEach(x=>{x.value=x.dataset.a;x.className=x.className.replace(/ ?(ok|no)/g,'')+' shown'});if(ins[0])ins[0].focus({preventScroll:true})}


 /* 블록 채우기: 왼쪽 = 정답(대조/그냥 보기/숨기기), 오른쪽 = 전체 코드 속 핵심 부분만 빈칸 */
 function hole(mb){const CORE=/헤더|전역|구조체|입력|출력|main|초기화|배열|마무리|생성자|타입/;
  if(!holes){holes=new Set(CH.map((c,k)=>k).filter(k=>!CORE.test(CH[k].t)));if(!holes.size)holes.add(CH.length-1)}
  let am=localStorage.getItem('algo-holeans')||(innerWidth<900?'hide':'cmp');
  const sq=x=>x.replace(/\s+/g,'');const ord=CH.map((c,k)=>({...c,k})).sort((x,y)=>x.a-y.a);const num=new Map([...holes].sort((x,y)=>CH[x].a-CH[y].a).map((k,j)=>[k,j+1]));
  const lab=k=>`<b>빈칸 ${num.get(k)}</b> ${esc(CH[k].t)}`;
  function walk(fn,blk){let o='',i=0;while(i<L.length){const c=ord.find(q=>q.a===i&&holes.has(q.k));if(c){o+=blk(c);i=c.b+1}else{o+=fn(i);i++}}return o}
  const line=(i,cls='')=>`<div class="cl${cls}" data-i="${i}"><i>${i+1}</i><span>${hl(L[i])||' '}</span></div>`;
  function leftHTML(){if(am==='plain')return`<div class="code">${L.map((x,i)=>line(i)).join('')}</div>`;
   return`<div class="code">${walk(i=>line(i),c=>{const r=res[c.k];let o='';for(let i=c.a;i<=c.b;i++)o+=line(i,r&&r[i]!=null?(r[i]?' ok':' no'):'');return`<div class="hb ans${r?(Object.values(r).every(Boolean)?' ok':' no'):''}" data-k="${c.k}"><div class="hb-h"><span class="hb-t">${lab(c.k)}</span></div><div class="hb-ans"><div class="code">${o}</div></div></div>`})}</div>`}
  function rightHTML(){return`<div class="code hcode">${walk(i=>line(i),c=>{const n=L.slice(c.a,c.b+1).length;
   return`<div class="hb" data-k="${c.k}"><div class="hb-h"><span class="hb-t">${lab(c.k)} <small>${c.a+1}–${c.b+1}번 줄</small></span><span class="hb-b"><button class="btn sm pri" data-act="chk">채점</button><button class="btn sm" data-act="hint" title="첫 줄 보여 주기">힌트</button></span></div><textarea class="hb-ta" rows="${Math.max(2,n)}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="빈칸 ${num.get(c.k)} 코드 입력" placeholder="${c.a+1}–${c.b+1}번 줄을 써 보세요">${esc(typed[c.k]||'')}</textarea><div class="hb-r" aria-live="polite"></div></div>`})}</div>`}
  mb.innerHTML=`<p class="tip">전체 코드에서 <b>핵심 부분만</b> 빈칸으로 비웠어요. 앞뒤 코드를 보면서 오른쪽 노란 상자를 채우고 채점하세요. 왼쪽 정답 칸은 대조(빈칸 위치 표시 · 채점 결과 색칠) / 그냥 보기 / 숨기기로 바꿀 수 있어요.</p>
  <div class="hpick"><span>빈칸으로 만들 부분</span>${CH.map((c,k)=>`<button class="chip sm${holes.has(k)?' on':''}" data-h="${k}"><b>${k+1}</b> ${esc(c.t)}</button>`).join('')}<button class="link" data-hall="core">핵심만</button><button class="link" data-hall="all">전부</button></div>
  <div class="tools"><button class="btn pri" id="hca">전체 채점</button><button class="btn" id="hclr">모두 지우기</button><span class="score" id="hsc" aria-live="polite">빈칸 ${holes.size}개</span></div>
  <div class="hgrid${am==='hide'?' solo':''}"><section class="hpane hl-pane"><div class="hpane-h"><b>정답</b><div class="seg sm" role="tablist">${[['cmp','대조'],['plain','그냥 보기'],['hide','숨기기']].map(([m,l])=>`<button role="tab" aria-selected="${m===am}" data-am="${m}">${l}</button>`).join('')}</div></div>${am==='hide'?'':`<div class="scroll hsc" id="hL">${leftHTML()}</div>`}</section>
  <section class="hpane"><div class="hpane-h"><b>연습</b><span class="note">노란 상자 = 빈칸</span></div><div class="scroll hsc" id="hR">${rightHTML()}</div></section></div>`;
  $$('[data-h]',mb).forEach(b=>b.onclick=()=>{const k=+b.dataset.h;holes.has(k)?holes.delete(k):holes.add(k);build()});
  $$('[data-hall]',mb).forEach(b=>b.onclick=()=>{holes=b.dataset.hall==='all'?new Set(CH.map((c,k)=>k)):null;build()});
  $$('[data-am]',mb).forEach(b=>b.onclick=()=>{localStorage.setItem('algo-holeans',b.dataset.am);build()});
  const hL=$('#hL',mb),hR=$('#hR',mb);
  if(hL){let lock=0;const sync=(from,to)=>()=>{if(lock)return;lock=1;const blk=[...from.querySelectorAll('[data-i],.hb')].find(e=>e.offsetTop+e.offsetHeight>from.scrollTop);if(blk){const key=blk.classList.contains('hb')?`.hb[data-k="${blk.dataset.k}"]`:`[data-i="${blk.dataset.i}"]`;let t=to.querySelector(key);if(!t&&blk.dataset.i!=null){const ln=+blk.dataset.i;const c=CH.find((q,k)=>holes.has(k)&&q.a<=ln&&ln<=q.b);if(c)t=to.querySelector(`.hb[data-k="${CH.indexOf(c)}"]`)}if(t)to.scrollTop=t.offsetTop-(blk.offsetTop-from.scrollTop)}requestAnimationFrame(()=>lock=0)};hR.addEventListener('scroll',sync(hR,hL));hL.addEventListener('scroll',sync(hL,hR))}
  function grade(box){const k=+box.dataset.k,c=CH[k],ta=$('.hb-ta',box),r=$('.hb-r',box);const exp=[];for(let i=c.a;i<=c.b;i++)if(L[i].trim())exp.push(i);
   const G=gradeCode(exp.map(i=>L[i]),ta.value);let out='';res[k]={};const g=G.g;
   exp.forEach((i,j)=>{const b=G.brace&&/[{}]/.test(L[i]),y=G.ok[j]&&!b;res[k][i]=y;if(!y)out+=`<div class="wl no"><b>${i+1}</b><span>${hl(L[i].trim())}</span><em>${b?'중괄호 짝·위치를 확인해요':'이 줄이 없거나 내용이 달라요'}</em></div>`});
   if(G.extra)out+=`<p class="note">정답에 없는 코드가 더 들어 있어요.</p>`;if(G.brace)out+=`<p class="note">줄 내용은 다 맞지만 중괄호 { } 의 짝이나 위치가 정답과 달라요.</p>`;
   const all=G.all;box.classList.toggle('ok',all);box.classList.toggle('no',!all);
   r.innerHTML=`<p class="score">${all?'✓ 정답!':`${g} / ${exp.length} 줄 맞음${out?' — 확인할 곳:':''}`}</p>${all?'':`<div class="wlist">${out}</div>`}`;if(all){const keep=ci;ci=k;markDone();ci=keep}
   const lb=hL&&am==='cmp'&&hL.querySelector(`.hb[data-k="${k}"]`);if(lb){lb.classList.toggle('ok',all);lb.classList.toggle('no',!all);$$('[data-i]',lb).forEach(e=>{const v=res[k][+e.dataset.i];e.classList.toggle('ok',v===true);e.classList.toggle('no',v===false)})}return all}
  $$('#hR .hb',mb).forEach(box=>{const k=+box.dataset.k,ta=$('.hb-ta',box);
   ta.addEventListener('input',()=>{typed[k]=ta.value;box.classList.remove('ok','no')});
   ta.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();ta.setRangeText('    ',ta.selectionStart,ta.selectionEnd,'end')}
    else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();const st=ta.selectionStart,ls=ta.value.lastIndexOf('\n',st-1)+1,ind=ta.value.slice(ls,st).match(/^[ \t]*/)[0];ta.setRangeText('\n'+ind+(ta.value[st-1]==='{'?'    ':''),st,ta.selectionEnd,'end');typed[k]=ta.value}});
   $('[data-act=chk]',box).onclick=()=>grade(box);
   $('[data-act=hint]',box).onclick=()=>{const c=CH[k];const f=L.slice(c.a,c.b+1).find(x=>x.trim());if(!ta.value.trim()){ta.value=f+'\n';typed[k]=ta.value}ta.focus()}});
  $('#hca',mb).onclick=()=>{const bs=$$('#hR .hb',mb);const ok=bs.map(grade).filter(Boolean).length;$('#hsc',mb).textContent=`${ok} / ${bs.length} 빈칸 완벽`};
  $('#hclr',mb).onclick=()=>{typed={};res={};build()}}
 function order(mb,R){const items=[];for(let i=R.a;i<=R.b;i++)if(L[i].trim())items.push({i,t:L[i]});const rnd=rng(seed*31+ci);const pool=items.map((x,k)=>({...x,k})).sort(()=>rnd()-.5);let pos=0,miss=0;
  mb.innerHTML=`<p class="tip">코드 줄이 섞여 있다. 위에서부터 순서대로 눌러 코드를 완성하자. 들여쓰기도 힌트.</p><div class="ordwrap"><div class="scroll"><div class="code" id="built"></div></div><div class="pool" id="pool"></div></div><p class="score" id="osc" aria-live="polite"></p><div class="tools"><button class="btn" id="or">다시 섞기</button></div>`;
  const built=$('#built',mb),poolEl=$('#pool',mb);
  const draw=()=>{poolEl.innerHTML=pool.map((x,k)=>`<button class="pl" data-k="${k}">${hl(x.t.trim())}</button>`).join('');$$('.pl',poolEl).forEach(b=>b.onclick=()=>pick(+b.dataset.k,b))};
  function pick(k,b){const x=pool[k];if(x.t.trim()===items[pos].t.trim()){built.insertAdjacentHTML('beforeend',`<div class="cl"><i>${items[pos].i+1}</i><span>${hl(items[pos].t)}</span></div>`);pool.splice(k,1);pos++;draw();
    if(pos===items.length){$('#osc',mb).textContent=`완성! 틀린 클릭 ${miss}번.`;if(miss<=2)markDone()}else $('#osc',mb).textContent=`${pos} / ${items.length}`}
   else{miss++;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);$('#osc',mb).textContent=`그 줄은 아직 아니다. (틀린 클릭 ${miss})`}}
  draw();$('#or',mb).onclick=()=>{seed++;build()}}
 function write(mb,R){const exp=[];for(let i=R.a;i<=R.b;i++)if(L[i].trim())exp.push(L[i]);
  mb.innerHTML=`<p class="tip">보지 않고 이 조각을 직접 써 보자. 띄어쓰기 · 줄바꿈 · 주석은 무시하고, if / for / while 몸통이 한 줄일 때 { } 유무도 같게 봐요 (i++ / ++i / i+=1, endl / "\n"도 같게 봐요). Tab = 공백 4칸.</p><textarea id="wt" class="wt" rows="${Math.min(22,exp.length+3)}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="코드 입력"></textarea><div class="tools"><button class="btn pri" id="wc">채점</button><button class="btn" id="wh">첫 줄 힌트</button></div><div id="wr" aria-live="polite"></div>`;
  const ta=$('#wt',mb);ta.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('    ',s,ta.selectionEnd,'end')}});
  $('#wh',mb).onclick=()=>{if(!ta.value.trim())ta.value=exp[0].trim()+'\n'};
  $('#wc',mb).onclick=()=>{const G=gradeCode(exp,ta.value);let out='';
   exp.forEach((e,k)=>{const b=G.brace&&/[{}]/.test(e),y=G.ok[k]&&!b;out+=`<div class="wl ${y?'ok':'no'}"><b>${y?'✓':b?'?':'✗'}</b><span>${hl(e.trim())}</span>${b?`<em>중괄호 짝·위치를 확인해요</em>`:!y?`<em>이 줄이 없거나 내용이 달라요</em>`:''}</div>`});
   if(G.extra)out+=`<p class="note">정답에 없는 코드가 더 들어 있어요.</p>`;if(G.brace)out+=`<p class="note">줄 내용은 다 맞지만 중괄호 { } 의 짝이나 위치가 정답과 달라요.</p>`;
   $('#wr',mb).innerHTML=`<p class="score">${G.all?'✓ 정답! 이 조각 완료!':G.brace?'✗ 줄 내용은 맞지만 중괄호 { } 가 정답과 달라요':`${G.g} / ${exp.length} 줄 맞음`}</p><div class="wlist">${out}</div>`;if(G.all)markDone()}}
 build()}

/* ── 접기 / 펴기 ── */
function fold(title,body,o={}){const open=o.open!==false;return`<section class="fold ${o.cls||''}${open?' open':''}"${o.attr||''}><button type="button" class="fold-h" aria-expanded="${open}"><span class="fold-t">${title}</span>${o.sub!=null?`<span class="fold-s">${o.sub}</span>`:''}<i class="fold-i" aria-hidden="true"></i></button><div class="fold-b"${open?'':' hidden'}><div class="fold-in">${body}</div></div></section>`}
function setFold(sec,open){const b=sec.querySelector(':scope>.fold-b'),h=sec.querySelector(':scope>.fold-h');if(!b||sec.classList.contains('open')===open)return;
 sec.classList.toggle('open',open);h.setAttribute('aria-expanded',open);b.getAnimations().forEach(a=>a.cancel());
 if(RM){b.hidden=!open;return}
 if(open){b.hidden=false;const hh=b.scrollHeight;b.animate([{height:'0px',opacity:0},{height:hh+'px',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.7,.2,1)'})}
 else{const hh=b.scrollHeight;const a=b.animate([{height:hh+'px',opacity:1},{height:'0px',opacity:0}],{duration:240,easing:'cubic-bezier(.4,0,.2,1)'});a.onfinish=()=>{if(!sec.classList.contains('open'))b.hidden=true}}}
const foldAll=(root,open)=>$$('.fold',root).forEach(s=>setFold(s,open));
document.addEventListener('click',e=>{const h=e.target.closest('.fold-h');if(!h)return;const sec=h.parentElement,open=!sec.classList.contains('open');setFold(sec,open);
 if(sec.dataset.ci!=null){sideOpen[sec.dataset.ci]=open;try{localStorage.setItem('algo-side',JSON.stringify(sideOpen))}catch(e){}}});

/* ── SVG 부드럽게 바꾸기 (같은 구조면 속성만 갈아 끼워 CSS 전환이 걸리게) ── */
function setSVG(el,html){const old=el.firstElementChild;const t=document.createElement('div');t.innerHTML=html;const nw=t.firstElementChild;
 if(!old||old.tagName.toLowerCase()!=='svg'){el.replaceChildren(nw);return}
 const a=[old,...old.querySelectorAll('*')],b=[nw,...nw.querySelectorAll('*')];
 if(a.length!==b.length||a.some((x,i)=>x.tagName!==b[i].tagName)){el.replaceChildren(nw);if(!RM)nw.animate([{opacity:.35},{opacity:1}],{duration:260,easing:'ease-out'});return}
 a.forEach((x,i)=>{const y=b[i];[...x.attributes].forEach(at=>{if(!y.hasAttribute(at.name))x.removeAttribute(at.name)});[...y.attributes].forEach(at=>{if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value)});if(!y.children.length&&x.textContent!==y.textContent)x.textContent=y.textContent})}

/* ── 구조 그래프 설정 ── */
const LAYER=['입력','자료구조 · 변수','처리 흐름','출력'];
function structGraph(el,p,onPick){return FGraph(el,{aria:'변수·함수 관계 그래프',directed:true,onPick,labelW:120,
 nodes:p.nodes.map(n=>({id:n.id,label:n.l,cls:'g'+n.L,L:n.L})),edges:p.edges.map(e=>({s:e[0],t:e[1],label:e[2]})),
 legend:LAYER.map((t,i)=>({t,cls:'g'+i})),phys:{link:130,charge:-600},
 mode:W=>W<440?'n2':W<700?'n3':'w',
 anchor(N,m){const ly=[0,1,2,3].map(L=>N.filter(n=>n.L===L));
  if(m==='w'){const cw=230,hh=Math.max(...ly.map(l=>l.length))*100;ly.forEach((ns,L)=>ns.forEach((n,i)=>{n.ax=cw*L;n.ay=(i+.5)*hh/ns.length}));
   return{world:{w:cw*3,h:hh},h:Math.max(480,Math.min(640,hh+170)),kx:.32,ky:.05,heads:LAYER.map((t,L)=>({x:cw*L,y:-34,t}))}}
  const per=m==='n2'?2:3,cw=per===2?160:135,rh=92;let y=0;const heads=[];ly.forEach((ns,L)=>{if(!ns.length)return;heads.push({x:-cw*(per/2)-30,y:y-30,t:LAYER[L],anchor:'start'});
   ns.forEach((n,i)=>{const row=Math.floor(i/per),inRow=Math.min(per,ns.length-row*per);n.ax=(i%per-(inRow-1)/2)*cw;n.ay=y+row*rh});y+=Math.ceil(ns.length/per)*rh+70});
  return{world:{w:cw*per,h:y},h:Math.round(y*.92+90),kx:.14,ky:.3,heads}}})}

/* ── 사이드바 ── */
let sideQ='';const sideOpen=(()=>{try{return JSON.parse(localStorage.getItem('algo-side')||'{}')}catch(e){return{}}})();
const curId=()=>(location.hash.slice(1).match(/^([a-z0-9]+?)(?:-\d)?$/)||[])[1]||'home';
function progOf(id){if(EXTRA[id])return null;const pr=store.p[id],tot=chunksOf(P[id]).length+1;return{d:pr?Math.min(tot,(pr.tr?1:0)+pr.ck.length):0,tot}}
function side(){const nav=$('#snav');if(!nav)return;const cur=curId(),q=sideQ.trim().toLowerCase();
 let html=`<a href="#home" class="sl sh${cur==='home'?' on':''}"><span>개념 지도</span></a><a href="#overview" class="sl sh${cur==='overview'?' on':''}"><span>한눈에 보기</span></a>`,hit=0;
 CHAPTERS.forEach((c,ci)=>{const ids=[...c.probs,...(c.extra?[c.extra]:[])].filter(id=>!q||titleOf(id).toLowerCase().includes(q)||(P[id]&&P[id].algo.toLowerCase().includes(q))||c.name.toLowerCase().includes(q));if(!ids.length)return;hit++;
  let D=0,T=0;const items=ids.map(id=>{const g=progOf(id);if(g){D+=g.d;T+=g.tot}
   return`<a href="#${id}" class="sl${id===cur?' on':''}${EXTRA[id]?' x':''}"><span>${isStar(id)?'<b class="star">중요</b>':''}${esc(titleOf(id))}</span>${g?`<em class="${g.d>=g.tot?'full':''}" style="--p:${(g.d/g.tot*100).toFixed(0)}%">${g.d}/${g.tot}</em>`:''}</a>`}).join('');
  const open=!!q||ids.includes(cur)||!!sideOpen[ci];
  html+=fold(`<b>${ci+1}</b>${esc(c.name)}`,items,{open,cls:'sg',attr:` data-ci="${ci}"`,sub:`<span class="pbar" style="--p:${T?(D/T*100).toFixed(0):0}%"></span>`})});
 nav.innerHTML=hit?html:html+'<p class="note">찾는 문제가 없다</p>'}
const THEMES=['auto','light','dark'],THN={auto:'시스템',light:'밝게',dark:'어둡게'};
function applyTheme(t){if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;const b=$('#theme');if(b)b.innerHTML=`<i class="tdot"></i>화면: ${THN[t]}`}
let theme=(()=>{try{return localStorage.getItem('algo-theme')||'auto'}catch(e){return'auto'}})();applyTheme(theme);
const isWide=()=>matchMedia('(min-width:900px)').matches;
function setSide(open){if(isWide()){document.body.classList.toggle('side-off',!open);try{localStorage.setItem('algo-sideoff',open?'':'1')}catch(e){}}else document.body.classList.toggle('side-open',open)}
try{if(localStorage.getItem('algo-sideoff'))document.body.classList.add('side-off')}catch(e){}

/* ── 공통 틀 ── */
function shell(inner,title){if(!$('#shell')){app.innerHTML=`<div class="shell" id="shell">
 <aside class="side" id="side" aria-label="목차"><div class="shead"><a href="#home" class="brand"><i aria-hidden="true"></i>알고리즘 노트</a><button type="button" class="ib" id="sclose" aria-label="사이드바 접기" title="사이드바 접기">«</button></div>
 <label class="sfind"><span class="vh">문제 찾기</span><input id="sq" type="search" placeholder="문제·알고리즘 찾기" autocomplete="off"></label>
 <nav id="snav" class="snav"></nav>
 <div class="sfoot"><button type="button" class="ib wide" id="theme"></button><p>진행도는 이 브라우저에만 저장된다</p></div></aside>
 <div class="scrim" id="scrim"></div>
 <div class="mainwrap"><header class="topbar"><button type="button" class="ib" id="sopen" aria-label="목차 열기" title="목차 열기">☰</button><span class="tbt" id="tbt"></span></header><main class="main" id="main"></main></div></div>`;
  $('#sclose').onclick=()=>setSide(false);$('#sopen').onclick=()=>setSide(isWide()?document.body.classList.contains('side-off'):true);$('#scrim').onclick=()=>setSide(false);
  $('#sq').oninput=e=>{sideQ=e.target.value;side()};
  $('#theme').onclick=()=>{theme=THEMES[(THEMES.indexOf(theme)+1)%3];try{localStorage.setItem('algo-theme',theme)}catch(e){}applyTheme(theme)};applyTheme(theme);
  $('#snav').addEventListener('click',e=>{if(e.target.closest('a')&&!isWide())setSide(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('side-open'))setSide(false)})}
 $('#main').innerHTML=inner;$('#tbt').textContent=title||'';side()}
const jump=()=>'',bindJump=()=>{};

/* ── 홈 ── */
function home(){let sel='topo',G=null;
 shell(`<section class="hero band"><div class="wrap"><p class="eyebrow">C++ 코드 16개 · 7단원 · 문제마다 5단계</p><h1>알고리즘 학습 노트</h1><p class="sub">개념 → 구조 → 코드 따라 실행 → 실행 추적 → 코드 암기 순서로 공부한다. 아래 지도의 점을 끌어 보고, 눌러서 관계와 관련 문제를 확인하자.</p><p class="herob"><a class="btn pri" href="#overview">한눈에 보기 — 알고리즘이 저절로 돌아가는 모습 →</a></p></div></section>
 <section class="band mapband"><div class="wrap mapgrid"><div class="fig cfig" id="cm"></div><aside class="cinfo" id="ci" aria-live="polite"></aside></div></section>
 <section class="band"><div class="wrap"><div class="hrow"><h2>단원과 문제</h2><span><button class="link" data-fa="1">모두 펼치기</button> · <button class="link" data-fa="0">모두 접기</button></span></div><div class="chgrid" id="chg">${CHAPTERS.map((c,k)=>{let D=0,T=0;
  const li=c.probs.map(id=>{const g=progOf(id);D+=g.d;T+=g.tot;return`<li><a href="#${id}"><span>${isStar(id)?'<b class="star">중요</b>':''}${esc(P[id].title)}</span><small>${esc(P[id].algo.split(' · ')[1]||P[id].algo)}</small></a><em class="${g.d>=g.tot?'full':''}">${g.d}/${g.tot}</em></li>`}).join('');
  return`<article class="chap">${fold(`<span class="chn">${k+1}단원</span>${esc(c.name)}`,`<ol>${li}</ol>${c.extra?`<a class="mstlink" href="#${c.extra}">${esc(EXTRA[c.extra])} 페이지 →</a>`:''}`,{sub:`${D}/${T}`})}</article>`}).join('')}</div></div></section>`,'개념 지도');
 $$('[data-fa]').forEach(b=>b.onclick=()=>foldAll($('#chg'),b.dataset.fa==='1'));
 const ci=$('#ci');
 function info(anim){const c=CONCEPTS.find(x=>x.id===sel);const rel=CEDGES.filter(e=>e[0]===sel||e[1]===sel).map(e=>{const o=e[0]===sel?e[1]:e[0];return`<li><button class="link rl" data-c="${o}">${esc(CONCEPTS.find(x=>x.id===o).l)}</button> <span>${e[0]===sel?'→':'←'} ${esc(e[2])}</span></li>`}).join('');
  ci.innerHTML=`<p class="eyebrow">선택한 개념</p><h3>${esc(c.l)}</h3><p>${esc(c.d)}</p>${rel?fold('이어진 개념',`<ul class="rel">${rel}</ul>`,{sub:CEDGES.filter(e=>e[0]===sel||e[1]===sel).length,cls:'mini'}):''}${fold('이 개념을 쓰는 문제',`<div class="plinks">${c.probs.map(id=>`<a href="#${id}">${esc(P[id].title)}</a>`).join('')}${c.extra?`<a href="#${c.extra}">${esc(EXTRA[c.extra])}</a>`:''}</div>`,{cls:'mini'})}`;
  if(anim&&!RM)ci.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'});
  const ns=new Set([sel]),es=[];CEDGES.forEach((e,i)=>{if(e[0]===sel||e[1]===sel){ns.add(e[0]);ns.add(e[1]);es.push(i)}});G&&G.setActive([...ns],es,sel)}
 ci.addEventListener('click',e=>{const b=e.target.closest('.rl');if(b){sel=b.dataset.c;info(true)}});
 G=FGraph($('#cm'),{aria:'개념 지도',directed:true,labelW:$('#cm').clientWidth<680?84:110,nodes:CONCEPTS.map(c=>({id:c.id,label:c.l,cls:'cg'})),edges:CEDGES.map(e=>({s:e[0],t:e[1],label:e[2]})),phys:{link:150,charge:-700},
  mode:W=>W<680?'n':'w',anchor(N,m){const w=m==='w'?980:300,h=m==='w'?470:620;N.forEach(n=>{const c=CONCEPTS.find(x=>x.id===n.id),q=m==='w'?c.p:c.q;n.ax=q[0]*w;n.ay=q[1]*h});return{world:{w,h},h:m==='w'?540:640,kx:.16,ky:.16}},
  onPick:id=>{if(!id||id===sel)return;sel=id;info(true)}});
 info(false)}


/* ── 재생 속도 (공용) ── */
const SPD=[.5,1,1.5,2];let spd=1;try{spd=+localStorage.getItem('algo-spd')||1}catch(e){}if(!SPD.includes(spd))spd=1;
const spdHTML=()=>`<span class="spd" role="group" aria-label="재생 속도"><span>속도</span>${SPD.map(v=>`<button type="button" data-spd="${v}" class="${v===spd?'on':''}" aria-pressed="${v===spd}">${v}×</button>`).join('')}</span>`;
function bindSpd(root,on){$$('[data-spd]',root).forEach(b=>b.onclick=()=>{spd=+b.dataset.spd;try{localStorage.setItem('algo-spd',spd)}catch(e){}$$('[data-spd]',root).forEach(x=>{const o=+x.dataset.spd===spd;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)});on&&on()})}

/* ── 코드 따라 실행: 줄마다 그림·배열·값 ── */
function stateHTML(st,pv){const f=(k,n)=>pv&&(pv[k]||[]).find(a=>a[0]===n);let h='';
 (st.A||[]).forEach(([nm,b,vals,mk])=>{const o=f('A',nm);mk=mk||{};h+=`<div class="arow"><span class="aname">${esc(nm)}[ ]</span><div class="acells">${vals.map((v,k)=>{const i=Array.isArray(b)?b[k]:b+k;return`<div class="ac${o&&o[2][k]!==v?' chg':''}${mk.x===i?' pick':''}${mk.y===i&&mk.x!==i?' tgt':''}"><i>${i}</i><b>${esc(v)}</b></div>`}).join('')}</div></div>`});
 (st.Q||[]).forEach(([nm,it])=>{const o=f('Q',nm),ch=o&&o[1].join('|')!==it.join('|');h+=`<div class="arow"><span class="aname">${esc(nm)}</span><div class="aq${ch?' chg':''}">${it.length?it.map(x=>`<span>${esc(x)}</span>`).join(''):'<em>비어 있음</em>'}</div></div>`});
 (st.V||[]).forEach(([nm,v])=>{const o=f('V',nm);h+=`<div class="arow"><span class="aname">${esc(nm)}</span><span class="aval${o&&o[1]!==v?' chg':''}">${esc(v)}</span></div>`});
 return h}
const sayHTML=st=>st.say.map(([c,v,r])=>`<div class="sy${r===true?' t':r===false?' f':''}"><code>${hl(c)}</code><span class="sv"><i aria-hidden="true">→</i>${esc(v)}</span>${r===true?'<b class="tf t">참</b>':r===false?'<b class="tf f">거짓</b>':''}</div>`).join('');
function walkView(host,p,id){const L=linesOf(p);let pi=0,R=WALK(p,pi),i=0,play=null;
 const stopP=()=>{if(play){clearInterval(play);play=null;const b=$('#pa',host);if(b)b.textContent='▶ 재생'}};
 const startP=()=>{if(play)clearInterval(play);play=setInterval(()=>{if(i>=R.steps.length-1)return stopP();go(i+1)},1700/spd);timers.push(play);$('#pa',host).textContent='■ 멈춤'};
 function build(){const N=R.steps.length;const pre=p.sim.presets?`<label class="ctl">입력 <select id="pre">${p.sim.presets.map((x,k)=>`<option value="${k}"${k===pi?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:'';
  host.innerHTML=`${fold('이 탭 보는 법',`<ol class="howto"><li><b>▶ 재생</b>을 누르거나 <b>▶|</b>(또는 → 키)로 한 단계씩 넘겨 보세요. 한 단계 = 코드 몇 줄이에요.</li><li>왼쪽 그림에서 <b>무엇이 바뀌었는지</b> 먼저 보고, 아래 한 줄 설명을 읽어요.</li><li>오른쪽 <b>"지금 실행한 코드"</b> 상자에서 그 줄에 <b>실제로 어떤 값</b>이 들어갔는지 확인해요. <b class="tf t">참</b> = if 조건이 맞음, <b class="tf f">거짓</b> = 안 맞음.</li><li>"변수 · 배열"에서 <b>노랗게 깜빡이는 칸</b>이 방금 바뀐 값이에요.</li></ol>`,{cls:'mini'})}${fold('예제 입력 · 출력 <small>지금 이 예제로 실행 중</small>',sampleHTML(p,pi),{cls:'mini'})}
  <div class="run walk"><div class="rleft"><div class="player"><button class="btn sm" id="pf" aria-label="처음">⏮</button><button class="btn sm" id="pv" aria-label="이전 단계">◀</button><button class="btn sm pri" id="pa">▶ 재생</button><button class="btn sm" id="pz" aria-label="다음 단계">▶|</button><input type="range" id="pr" min="0" max="${N-1}" value="0" aria-label="단계"><span class="pc" id="pc"></span></div>
  <div class="tools wtools">${pre}${spdHTML()}</div><p class="phase" id="ph"></p><div class="fig vfig" id="vf"></div><p class="stepnote" id="nt" aria-live="polite"></p></div>
  <div class="rright"><div class="saybox" id="say"></div><div class="arrs" id="ar"></div>${fold('코드 (지금 실행한 줄 강조)',`<div class="scroll sc" id="sc">${codeHTML(L,null)}</div>`,{cls:'codef'})}</div></div>`;
  const vf=$('#vf',host);fig(vf,()=>drawVis(vf,R,{hl:R.steps[i].hl}));
  $('#pf',host).onclick=()=>{stopP();go(0)};$('#pv',host).onclick=()=>{stopP();go(i-1)};$('#pz',host).onclick=()=>{stopP();go(i+1)};$('#pr',host).oninput=e=>{stopP();go(+e.target.value)};
  $('#pa',host).onclick=()=>{if(play)return stopP();if(i>=N-1)go(0);startP()};
  bindSpd(host,()=>{if(play)startP()});
  if($('#pre',host))$('#pre',host).onchange=e=>{stopP();pi=+e.target.value;R=WALK(p,pi);i=0;build()};
  render()}
 function go(j){i=Math.max(0,Math.min(R.steps.length-1,j));render()}
 function render(){const S=R.steps,st=S[i],pv=S[i-1];drawVis($('#vf',host),R,{hl:st.hl});
  $('#ph',host).innerHTML=`<b>${esc(st.ph)}</b>`;$('#pc',host).textContent=`${i+1} / ${S.length}`;$('#pr',host).value=i;$('#nt',host).textContent=st.note;
  $('#say',host).innerHTML=`<p class="eyebrow">지금 실행한 코드 <span class="ln">${st.L.join(' · ')}번째 줄</span></p>${sayHTML(st)}`;
  $('#ar',host).innerHTML=`<p class="eyebrow">변수 · 배열 <span class="lg"><i class="chg"></i>방금 바뀜 <i class="pick"></i>x <i class="tgt"></i>y</span></p>`+stateHTML(st,pv);
  const hs=new Set(st.L.map(n=>n-1));$$('#sc .cl',host).forEach(d=>{d.classList.toggle('hi',hs.has(+d.dataset.i));d.classList.toggle('now',+d.dataset.i===st.L[st.L.length-1]-1)});
  const f=$('#sc .cl.hi',host);if(f){const sc=$('#sc',host);sc.scrollTo({top:Math.max(0,f.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-90),behavior:RM?'auto':'smooth'})}
  if(!RM)$('#say',host).animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'})}
 keyH=e=>{if(e.target.closest&&e.target.closest('input,select,textarea'))return;if(e.key==='ArrowRight'){stopP();go(i+1)}if(e.key==='ArrowLeft'){stopP();go(i-1)}};
 build()}

/* ── 한눈에 보기 ── */
const OV=[['uf','Union-Find','거의 O(1)','parent[]',['루트가 같으면 같은 집합','union: 루트끼리 붙임 · find: 경로 압축']],
 ['kruskal','크루스칼','O(E log E)','정렬 + Union-Find',['가벼운 간선부터, 사이클이 안 생기면 채택','간선 V−1개면 끝']],
 ['prim','프림','O(E log E)','우선순위 큐 (−비용)',['트리에 맞닿은 가장 싼 간선으로 정점 추가','이미 트리 안 정점이면 continue']],
 ['work','위상 정렬 · 작업','O(V+E)','진입 차수 + 큐',['진입 차수 0부터 꺼내고 후속의 차수 −1','d[y] = max(d[y], d[x] + work[y]) · 답 = max d']],
 ['line','위상 정렬 · 줄 세우기','O(V+E)','ind[] + 큐',['ind가 0인 학생부터 줄에 세움','세운 학생의 화살표를 지우고 0이 되면 큐에']],
 ['minc1','다익스트라','O(V²)','dist · check',['확정 안 된 정점 중 dist 최소를 확정','이웃의 dist 완화 · 음수 간선은 못 씀']],
 ['tm','벨만-포드','O(VE)','간선 목록',['모든 간선 완화를 n번 반복','n번째에도 바뀌면 음수 사이클 (−1)']],
 ['nqueen','N-Queen','백트래킹','queen_col[row]',['같은 열 · 대각선이면 다음 열로 (가지치기)','n = 4 → 2가지 · n = 8 → 92가지']],
 ['nm1','N과 M','백트래킹','visited · vec',['고르고 → 들어가고 → 되돌리기','cnt == m이면 출력']],
 ['trav','트리 순회','O(N)','leftChild · rightChild',['전위: 나 → 왼 → 오 · 중위: 왼 → 나 → 오','후위: 왼 → 오 → 나']],
 ['mushi','벌레 먹은 곱셈','백트래킹','is_valid · 부분곱',['빈칸(*)을 오른쪽 자리부터 채워 보기','부분곱이 모양과 다르면 그 뒤는 안 봄']],
 ['maze','미로 찾기','O(HW)','nodes 층 · dist · arrow',['물결처럼 0, 1, 2 … 숫자 적기 (BFS)','G에서 화살표를 거꾸로 → 최단 경로']],
 ['domino','도미노 깔기','O(VE)','이분 매칭 · l2r / r2l',['체스판 색칠: 도미노 = 검은 칸 + 흰 칸','자리가 차 있으면 주인에게 비켜 달라고 (dfs)']]];
function overview(){const S=OV.map(o=>WALK(P[o[0]],0)),idx=OV.map(()=>0),hold=OV.map(()=>0),seen=new Set();let play=null,paused=false;
 shell(`<section class="hero band"><div class="wrap"><p class="eyebrow">알고리즘 ${OV.length}개 · 자동 재생</p><h1>한눈에 보기</h1><p class="sub">알고리즘마다 예제가 저절로 돌아간다. '자세히 · 한 단계씩'을 누르면 코드 한 줄씩 짚어 가며 볼 수 있다.</p></div></section>
 <section class="band"><div class="wrap"><div class="ovbar">${spdHTML()}<button type="button" class="btn sm" id="ovp">■ 모두 멈춤</button></div>
 <div class="ovgrid">${OV.map(([id,t,cx,ds,b],k)=>`<article class="ovc" data-k="${k}"><header><h3>${esc(t)}</h3><span class="bds"><span class="bd hot">${esc(cx)}</span><span class="bd">${esc(ds)}</span></span></header><div class="fig ovf ov-${P[id].sim.t}" id="ovf${k}"></div><p class="ovph" id="ovh${k}"></p><p class="ovcap" id="ovc${k}"></p><ul>${b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="btn sm" href="#${id}-3">자세히 · 한 단계씩 →</a></article>`).join('')}</div></div></section>`,'한눈에 보기');
 const draw=k=>{const R=S[k],st=R.steps[idx[k]],el=$('#ovf'+k);if(!el)return;drawVis(el,R,{hl:st.hl});const last=st.say[st.say.length-1];
  $('#ovh'+k).innerHTML=`<b>${esc(st.ph)}</b> <span>${idx[k]+1}/${R.steps.length}</span>`;$('#ovc'+k).innerHTML=`<code>${esc(last[1])}</code> ${esc(st.note)}`};
 OV.forEach((_,k)=>{const el=$('#ovf'+k);fig(el,()=>draw(k))});
 const io=new IntersectionObserver(es=>es.forEach(e=>{const k=+e.target.dataset.k;if(e.isIntersecting)seen.add(k);else seen.delete(k)}),{rootMargin:'80px'});$$('.ovc').forEach(c=>io.observe(c));ROs.push(io);
 const tick=()=>seen.forEach(k=>{const N=S[k].steps.length;if(idx[k]>=N-1){if(++hold[k]<3)return;hold[k]=0;idx[k]=0}else idx[k]++;draw(k)});
 const start=()=>{if(play)clearInterval(play);play=null;if(paused)return;play=setInterval(tick,1500/spd);timers.push(play)};
 bindSpd($('#main'),start);
 $('#ovp').onclick=()=>{paused=!paused;$('#ovp').textContent=paused?'▶ 모두 재생':'■ 모두 멈춤';start()};
 start()}

/* ── 문제 페이지 ── */
const TABS=['개념','구조','코드 따라 실행','실행 추적','코드 암기'];
function prob(id,tab){const p=P[id],ch=chOf(id),k=SEQ.indexOf(id);
 shell(`<header class="phead band"><div class="ptop">${jump()}<a class="home" href="#home">← 개념 지도</a>${ch.extra==='topo'?'<a class="home hot" href="#topo">작업 순서 집중 페이지 →</a>':''}</div><p class="crumb">${esc(ch.name)}${isStar(id)?' · <b class="star">중요</b>':''}</p><h1>${esc(p.title)}</h1><p class="algo">${esc(p.algo)}</p>
 <nav class="steps five" aria-label="학습 단계">${TABS.map((t,i)=>`<a href="#${id}-${i+1}" class="${i+1===tab?'on':''}" aria-current="${i+1===tab?'step':'false'}"><b>${i+1}</b>${t}</a>`).join('')}</nav></header>
 <section class="pbody" id="pb"></section>
 <footer class="pnav">${tab>1?`<a class="btn" href="#${id}-${tab-1}">← ${TABS[tab-2]}</a>`:k>0?`<a class="btn" href="#${SEQ[k-1]}">← ${esc(titleOf(SEQ[k-1]))}</a>`:'<span></span>'}${tab<TABS.length?`<a class="btn pri" href="#${id}-${tab+1}">다음 단계: ${TABS[tab]} →</a>`:k<SEQ.length-1?`<a class="btn pri" href="#${SEQ[k+1]}">다음 문제: ${esc(titleOf(SEQ[k+1]))} →</a>`:'<a class="btn pri" href="#home">개념 지도로 →</a>'}</footer>`,p.title);
 bindJump(id);const pb=$('#pb');
 if(tab===1)concept(pb,p,id);else if(tab===2)structure(pb,p);else if(tab===3)walkView(pb,p,id);else if(tab===4){if(p.sim.t==='maze'||p.sim.t==='label'||p.sim.t==='bmaze')gridView(pb,p,id);else traceView(pb,p,id)}else memView(pb,p,id)}

/* ── 상황 이해 카드 ── */
function sampleHTML(p,pi){const S=typeof SAMPLE==='function'?SAMPLE(p,pi||0):null;if(!S)return'';
 const blk=(G,t)=>`<div class="sio-b"><p class="eyebrow">${t}</p><div class="sio-t">${G.map(([ls,m])=>`<div class="sio-g"><pre>${esc(ls.join('\n'))}</pre><span>${esc(m)}</span></div>`).join('')}</div></div>`;
 return`<div class="sio">${blk(S.inp,'예제 입력 — 줄마다 무슨 뜻인지')}${blk(S.out,'예제 출력')}</div>`}
function funcsHTML(id){const g=GUIDE[id];if(!g||!g.funcs)return'';
 const calls=g.calls?`<div class="calls"><p class="eyebrow">누가 누구를 부르나 (호출 순서)</p>${g.calls.map(([a,b])=>`<div><code>${esc(a)}</code><span>${esc(b)}</span></div>`).join('')}</div>`:'';
 const cards=g.funcs.map((f,i)=>fold(`<b class="num">${i+1}</b><code class="fn-n">${esc(f.n)}</code>`,`<p class="fn-r">${esc(f.r)}</p>${f.in||f.out?`<dl class="fn-io">${f.in?`<div><dt>받는 것</dt><dd>${esc(f.in)}</dd></div>`:''}${f.out?`<div><dt>돌려주는 것</dt><dd>${esc(f.out)}</dd></div>`:''}</dl>`:''}<p class="eyebrow">하는 일 (순서대로)</p><ol class="fn-how">${f.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${f.ex?`<p class="fn-ex"><b>예</b>${esc(f.ex)}</p>`:''}`,{cls:'fnf',open:i<2})).join('');
 return`<section class="funcs">${fold(`함수별 자세한 설명 <small>${g.funcs.length}개</small>`,`${calls}<div class="fn-list">${cards}</div>`,{cls:'big'})}</section>`}
function storyHTML(id){const g=GUIDE[id];if(!g)return'';
 return`<section class="story"><div class="st-main"><p class="eyebrow">무슨 상황인가</p><p class="st-text">${esc(g.story)}</p>
 <dl class="io">${g.io.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
 <div class="idea"><span>핵심 아이디어</span><p>${esc(g.idea)}</p></div>${g.easy?`<div class="easy"><span>쉽게 말하면</span><p>${esc(g.easy)}</p></div>`:''}</div>
 <div class="st-side"><p class="eyebrow">예제를 다 돌린 뒤 모습</p><div class="fig sfig" id="spic"></div>
 ${fold('예제를 말로 풀면',`<ol class="exsteps">${g.ex.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`,{sub:g.ex.length+'단계',cls:'mini',open:true})}</div></section><section class="sample">${fold('예제 입력 · 출력 <small>이 페이지의 그림 · 설명 · 실행은 모두 이 예제로 돌아간다</small>',sampleHTML(P[id],0),{cls:'big'})}</section>${funcsHTML(id)}`}
function storyPic(id){const el=$('#spic');if(!el)return;const p=P[id];if(p.sim.t==='maze'||p.sim.t==='label'){el.remove();return}
 const sim=SIMS[p.sim.t](p.sim,0);const row=(p.sim.t==='mushi'&&sim.rows.find(r=>r.c[3]!=='-'))||sim.rows[sim.rows.length-1];fig(el,()=>drawVis(el,sim,row))}

function concept(pb,p,id){const L=linesOf(p),CH=chunksOf(p);
 pb.innerHTML=`${storyHTML(id)}<div class="cgrid"><div class="ctext"><p class="eyebrow">풀이 요약</p><p class="big">${esc(p.sum)}</p>
 ${fold('핵심',`<ul class="keys">${p.keys.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>`,{sub:p.keys.length})}
 ${fold('헷갈리는 점',`<ul class="traps">${p.trap.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>`,{sub:p.trap.length})}
 ${fold('시간 복잡도',`<p class="cx"><b>${esc(p.cx)}</b></p>`)}
 ${fold('공부 순서',`<ol class="keys"><li>위의 상황과 예제를 먼저 이해하기</li><li><a href="#${id}-2">구조</a>에서 단계별 흐름도와 변수 역할 확인</li><li><a href="#${id}-3">코드 따라 실행</a>에서 줄마다 그래프·배열이 어떻게 바뀌는지 보기</li><li><a href="#${id}-4">실행 추적</a>에서 표를 직접 채우기</li><li><a href="#${id}-5">코드 암기</a>로 마무리</li></ol>`,{open:false})}</div>
 <div class="cside"><div class="hrow"><p class="eyebrow">코드 조각 ${CH.length}개</p><span><button class="link" data-fa="1">모두 펼치기</button> · <button class="link" data-fa="0">모두 접기</button></span></div>${CH.map((c,i)=>fold(`<b class="num">${i+1}</b>${esc(c.t)}`,`<div class="scroll">${codeHTML(L,null,c.a,c.b)}</div>`,{cls:'cfold',sub:`${c.b-c.a+1}줄`,open:i<2})).join('')}</div></div>`;
 $$('[data-fa]',pb).forEach(b=>b.onclick=()=>foldAll($('.cside',pb),b.dataset.fa==='1'));storyPic(id)}

/* ── 구조: 단계별 흐름도 + 변수 사전 (+ 관계 그래프) ── */
function structure(pb,p){const L=linesOf(p),id=Object.keys(P).find(k=>P[k]===p),g=GUIDE[id]||{},GV=g.vars||{},GS=g.steps||[];
 const st={step:0,v:null,view:'flow'};let auto=null,G=null;const nodeBy={};p.nodes.forEach(n=>nodeBy[n.id]=n);
 const vdesc=n=>GV[n.id]||n.d||'';const vars=p.nodes.filter(n=>n.L!==2);
 const used=nid=>p.flow.map((f,i)=>f[0].split(',').includes(nid)?i:-1).filter(i=>i>=0);
 const lp=g.loop;
 const stepSet=i=>p.fl&&p.fl[i]?new Set(p.fl[i].map(n=>n-1)):matchSet(L,p.flow[i][1]);
 const card=(f,i)=>{const ns=f[0].split(',').map(x=>nodeBy[x]).filter(Boolean);const hs=[...stepSet(i)].sort((a,b)=>a-b).slice(0,7);const title=GS[i]?GS[i][0]:f[2];
  return`<article class="fcard" data-s="${i}" tabindex="0" role="button" aria-label="${i+1}단계 ${esc(title)}"><div class="fc-h"><b class="fc-n">${i+1}</b><h4>${esc(title)}</h4></div>
  <p class="fc-what">${esc(f[2])}</p>${GS[i]&&GS[i][1]?`<p class="fc-why"><span>왜?</span> ${esc(GS[i][1])}</p>`:''}
  <div class="fc-vars">${ns.map(n=>`<button type="button" class="vchip L${n.L}" data-v="${n.id}">${esc(n.l)}</button>`).join('')}</div>
  ${hs.length?`<div class="fc-code">${hs.map(k=>`<div class="cl"><i>${k+1}</i><span>${hl(L[k].trim())}</span></div>`).join('')}</div>`:''}</article>`};
 let cards='';p.flow.forEach((f,i)=>{if(lp&&i===lp[0])cards+=`<div class="floop"><span class="ltag">↻ ${esc(lp[2])}</span>`;cards+=card(f,i);if(lp&&i===lp[1])cards+='</div>'});
 pb.innerHTML=`<div class="stbar"><div class="seg" role="tablist"><button role="tab" data-view="flow" aria-selected="true">단계별 흐름도</button><button role="tab" data-view="graph" aria-selected="false">관계 그래프</button></div>
 <div class="flowbar"><button class="btn" id="fp" aria-label="이전 단계">←</button><p class="fstep" id="fs" aria-live="polite"></p><button class="btn" id="fn" aria-label="다음 단계">→</button><button class="btn" id="fa">▶ 자동</button></div></div>
 <div class="sgrid"><div class="sdia"><div id="vflow"><p class="hint top">위에서 아래로 코드가 실행되는 순서다. 카드를 누르면 오른쪽 코드에서 그 줄이 표시되고, 변수 이름을 누르면 그 변수를 쓰는 단계만 밝게 보인다.</p><div class="fc">${cards}<div class="fend">끝</div></div></div>
 <div id="vgraph" hidden><div class="fig dfig" id="dg"></div><p class="hint">점을 끌어 옮기고, 빈 곳을 끌어 화면을 이동한다. 점을 누르면 그 변수·함수의 역할과 코드 줄이 보인다.</p></div></div>
 <div class="scode">${fold('변수 사전 — 각 변수가 하는 일',`<ul class="vdict">${vars.map(n=>`<li data-v="${n.id}"><button type="button" class="vchip L${n.L}" data-v="${n.id}">${esc(n.l)}</button><span class="vd">${esc(vdesc(n))||'—'}</span><span class="vu">${used(n.id).map(i=>`<em>${i+1}</em>`).join('')}</span></li>`).join('')}</ul><p class="note">오른쪽 숫자 = 그 변수를 쓰는 단계.</p>`,{cls:'vfold'})}
 ${fold('선택한 것 설명','<div id="si"></div>',{cls:'sinfo'})}${fold('전체 코드',`<div class="scroll sc" id="sc">${codeHTML(L,null)}</div>`,{cls:'codef',sub:`${L.length}줄`})}</div></div>`;
 function upd(){const f=p.flow[st.step];let pats=f?f[1]:'',title='',text='';
  $$('.fcard',pb).forEach(c=>{const i=+c.dataset.s;c.classList.toggle('on',i===st.step&&!st.v);c.classList.toggle('dim',!!st.v&&!p.flow[i][0].split(',').includes(st.v))});
  $$('.vchip',pb).forEach(c=>c.classList.toggle('on',c.dataset.v===st.v));$$('.vdict li',pb).forEach(li=>li.classList.toggle('on',li.dataset.v===st.v));
  if(st.v){const n=nodeBy[st.v];pats=n.m;title=n.l;const rel=p.edges.filter(e=>e[0]===n.id||e[1]===n.id).map(e=>{const o=nodeBy[e[0]===n.id?e[1]:e[0]];return`${e[0]===n.id?'→':'←'} ${o.l}${e[2]?` (${e[2]})`:''}`});
   text=`${vdesc(n)}${used(n.id).length?`\n쓰이는 단계: ${used(n.id).map(i=>i+1).join(', ')}`:''}${rel.length?'\n'+rel.join('\n'):''}`}
  else{title=`${st.step+1}단계 · ${GS[st.step]?GS[st.step][0]:''}`;text=f[2]+(GS[st.step]&&GS[st.step][1]?`\n왜? ${GS[st.step][1]}`:'')}
  $('#fs').textContent=st.v?`변수 "${nodeBy[st.v].l}" 선택 중 — ← → 로 단계 보기로 돌아간다`:`${st.step+1} / ${p.flow.length} · ${GS[st.step]?GS[st.step][0]:f[2]}`;
  const si=$('#si');si.innerHTML=`<p class="eyebrow">${esc(title)}</p><p class="stext">${esc(text).replace(/\n/g,'<br>')}</p>`;if(!RM)si.animate([{opacity:0},{opacity:1}],{duration:220});
  const hs=st.v?matchSet(L,pats):stepSet(st.step);$$('#sc .cl').forEach(d=>d.classList.toggle('hi',hs.has(+d.dataset.i)));const fl=$('#sc .cl.hi');if(fl){const sc=$('#sc');sc.scrollTo({top:Math.max(0,fl.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-60),behavior:RM?'auto':'smooth'})}
  if(G){const actN=new Set(),actE=[];if(st.v){actN.add(st.v);p.edges.forEach((e,i)=>{if(e[0]===st.v||e[1]===st.v){actE.push(i);actN.add(e[0]);actN.add(e[1])}})}else{f[0].split(',').forEach(x=>actN.add(x));p.edges.forEach((e,i)=>{if(actN.has(e[0])&&actN.has(e[1]))actE.push(i)})}G.setActive([...actN],actE,st.v)}
  if(!st.v&&st.view==='flow'){const c=$(`.fcard[data-s="${st.step}"]`,pb);if(c&&auto){const r=c.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)c.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}}}
 const go=d=>{st.v=null;st.step=(st.step+d+p.flow.length)%p.flow.length;upd()};
 const stopAuto=()=>{if(auto){clearInterval(auto);auto=null;$('#fa').textContent='▶ 자동'}};
 $('#fp').onclick=()=>{stopAuto();go(-1)};$('#fn').onclick=()=>{stopAuto();go(1)};
 $('#fa').onclick=()=>{if(auto)return stopAuto();$('#fa').textContent='■ 멈춤';auto=setInterval(()=>go(1),3200);timers.push(auto);go(0)};
 pb.addEventListener('click',e=>{const v=e.target.closest('.vchip');if(v){e.stopPropagation();stopAuto();st.v=st.v===v.dataset.v?null:v.dataset.v;upd();return}
  const c=e.target.closest('.fcard');if(c){stopAuto();st.v=null;st.step=+c.dataset.s;upd()}});
 pb.addEventListener('keydown',e=>{const c=e.target.closest('.fcard');if(c&&(e.key==='Enter'||e.key===' ')&&e.target===c){e.preventDefault();c.click()}});
 $$('.stbar .seg button',pb).forEach(b=>b.onclick=()=>{st.view=b.dataset.view;$$('.stbar .seg button',pb).forEach(x=>x.setAttribute('aria-selected',x===b));$('#vflow').hidden=st.view!=='flow';$('#vgraph').hidden=st.view!=='graph';
  if(st.view==='graph'&&!G){G=structGraph($('#dg'),p,nid=>{stopAuto();if(!nid){if(st.v){st.v=null;upd()}return}st.v=st.v===nid?null:nid;upd()})}upd()});
 keyH=e=>{if(e.key==='ArrowRight'){stopAuto();go(1)}if(e.key==='ArrowLeft'){stopAuto();go(-1)}};
 upd()}

/* ── MST 개념 페이지 ── */
const MT=['MST란?','Prim 따라가기','Kruskal 따라가기','나란히 비교','확인 퀴즈'];
function mst(tab){const k=SEQ.indexOf('mst');
 shell(`<header class="phead band"><div class="ptop">${jump()}<a class="home" href="#home">← 개념 지도</a></div><p class="crumb">트리 · MST</p><h1>Prim vs Kruskal</h1><p class="algo">최소 신장 트리를 만드는 두 가지 욕심쟁이(그리디) 방법</p>
 <nav class="steps five" aria-label="학습 단계">${MT.map((t,i)=>`<a href="#mst-${i+1}" class="${i+1===tab?'on':''}"><b>${i+1}</b>${t}</a>`).join('')}</nav></header><section class="pbody" id="pb"></section>
 <footer class="pnav">${tab>1?`<a class="btn" href="#mst-${tab-1}">← ${MT[tab-2]}</a>`:`<a class="btn" href="#${SEQ[k-1]}">← ${esc(titleOf(SEQ[k-1]))}</a>`}${tab<5?`<a class="btn pri" href="#mst-${tab+1}">다음: ${MT[tab]} →</a>`:(SEQ[k+1]?`<a class="btn pri" href="#${SEQ[k+1]}">다음: ${esc(titleOf(SEQ[k+1]))} →</a>`:'<a class="btn pri" href="#home">개념 지도로 →</a>')}</footer>`,'Prim vs Kruskal');
 bindJump('mst');const pb=$('#pb'),G=GRAPHS.G2;const pr=SIMS.prim(P.prim.sim),kr=SIMS.kruskal(P.kruskal.sim);const mstE=kr.rows[kr.rows.length-1].hl.eon;const W=(a,b)=>{const e=G.E.find(e=>(e[0]==a&&e[1]==b)||(e[0]==b&&e[1]==a));return e?e[2]:''};
 if(tab===1){const S=new Set([1,3]);let showM=false;
  pb.innerHTML=`<div class="tgrid"><div><div class="fig gfig" id="g"></div><div class="tools"><label class="ctl chk"><input type="checkbox" id="sm"> MST 겹쳐 보기</label><button class="btn" id="rs">나누기 초기화</button></div></div><div class="ctext">
  <p class="big">신장 트리 = 모든 정점을 잇되 사이클이 없는 간선 모음(정점 V개면 간선 V − 1개). 그중 간선 비용 합이 가장 작은 것이 <b>최소 신장 트리(MST)</b>. 예제 그래프의 MST 비용은 <b>${kr.extra[0].val}</b>.</p>
  <h3>왜 "가장 싼 것부터"가 통할까 — 자르기 성질</h3><p>정점을 두 무리로 나눠 보자. 두 무리를 잇는 간선 중 가장 싼 것은 MST에 넣어도 손해가 없다. Prim은 "트리 안 / 밖"으로, Kruskal은 "이 간선의 두 끝이 속한 조각"으로 이 성질을 쓴다.</p>
  <p class="tip">그래프의 정점을 눌러 왼쪽 무리(초록)에 넣거나 빼 보자. 점선 = 두 무리를 잇는 간선, 굵은 초록 = 그중 가장 싼 간선.</p><p class="note" id="cut" aria-live="polite"></p></div></div>`;
  const g=$('#g');const draw=()=>{const cross=G.E.filter(e=>S.has(e[0])!==S.has(e[1]));let best=null;cross.forEach(e=>{if(!best||e[2]<best[2])best=e});
   drawGraph(g,G,{on:[...S],ecand:cross.map(e=>ek(e[0],e[1])),ecur:best&&S.size<G.n?[ek(best[0],best[1])]:[],eon:showM?mstE:[]},{click:1});
   $('#cut').textContent=S.size===0||S.size===G.n?'한쪽 무리가 비어 있다. 정점을 눌러 나눠 보자.':`무리 {${[...S].sort().join(', ')}} ↔ 나머지: 잇는 간선 ${cross.map(e=>`${e[0]}-${e[1]}(${e[2]})`).join(', ')}. 가장 싼 ${best[0]}-${best[1]}(${best[2]})은 MST에 들어갈 수 있다.`;
   $$('.gn',g).forEach(n=>{n.onclick=()=>{const i=+n.dataset.n;S.has(i)?S.delete(i):S.add(i);draw()};n.onkeydown=e=>{if(e.key==='Enter'){n.onclick()}}})};
  fig(g,draw);$('#sm').onchange=e=>{showM=e.target.checked;draw()};$('#rs').onclick=()=>{S.clear();S.add(1);S.add(3);draw()};return}
 if(tab===2||tab===3){const sim=tab===2?pr:{...kr,rows:[{c:['시작','','','','','','0'],hl:{tags:Object.fromEntries([1,2,3,4,5,6].map(v=>[v,'루트 '+v]))},note:'간선을 비용순으로 정렬했다. 모든 정점이 각자 자기 집합.'},...kr.rows]};let i=0;const sorted=G.E.slice().sort((a,b)=>a[2]-b[2]);
  pb.innerHTML=`<div class="tgrid"><div><div class="fig gfig" id="g"></div><div class="flowbar"><button class="btn" id="b0">처음</button><button class="btn" id="bp" aria-label="이전">←</button><p class="fstep" id="fs" aria-live="polite"></p><button class="btn pri" id="bn" aria-label="다음">→</button></div></div><div class="ctext" id="side2"></div></div>`;
  const g=$('#g');const draw=()=>{drawGraph(g,G,sim.rows[i].hl);const R=sim.rows[i];$('#fs').textContent=`${i} / ${sim.rows.length-1} · ${R.note}`;
   if(tab===2){const cand=(R.hl.ecand||[]).map(k=>{const[a,b]=k.split('-');return{a,b,w:W(a,b)}}).sort((x,y)=>x.w-y.w);
    $('#side2').innerHTML=`<p class="big">Prim은 트리(초록 정점)를 한 덩어리로 키운다. 매번 트리 밖으로 나가는 간선 중 가장 싼 것을 붙인다.</p><p class="kicker">q 안의 후보 (싼 순)</p><div class="qchips">${cand.map((c,k)=>`<span class="${k===0?'top':''}">${c.a}–${c.b} · ${c.w}</span>`).join('')||'<span>비어 있음</span>'}</div><p class="cx"><span>answer</span><b>${R.c[3]}</b></p><p class="tip">실제 코드의 q에는 이미 트리 안으로 들어간 정점을 향한 원소도 남아 있다. 꺼냈을 때 check[next]로 걸러 낸다 (스킵 = 빨간 점선).</p>`}
   else{const done=new Map();sim.rows.slice(0,i+1).forEach(r=>{done.set(r.c[1],r.c[5])});
    $('#side2').innerHTML=`<p class="big">Kruskal은 간선을 싼 순서로 하나씩 본다. 두 끝의 루트가 다르면 잇고, 같으면 사이클이라 버린다. 숫자 위 "루트" = find 결과.</p><p class="kicker">정렬된 간선</p><ol class="elist">${sorted.map(e=>{const key=`${e[0]}-${e[1]}`;const s=done.get(key);const now=sim.rows[i].c[1]===key;return`<li class="${now?'now':''} ${s==='O'?'ok':s==='X'?'no':''}"><span>${key}</span><b>${e[2]}</b><em>${s==='O'?'선택':s==='X'?'버림 (사이클)':now?'':'—'}</em></li>`}).join('')}</ol><p class="cx"><span>total</span><b>${sim.rows[i].c[6]}</b></p>`}};
  const go=d=>{i=Math.max(0,Math.min(sim.rows.length-1,i+d));draw()};$('#bp').onclick=()=>go(-1);$('#bn').onclick=()=>go(1);$('#b0').onclick=()=>{i=0;draw()};keyH=e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)};fig(g,draw);return}
 if(tab===4){const po=pr.rows.filter(r=>r.c[2]==='X').map(r=>r.hl.ecur[0]),ko=kr.rows.filter(r=>r.c[5]==='O').map(r=>r.c[1]);let k=0;
  const lab=(ord)=>(e,cls)=>{const key=ek(e[0],e[1]),j=ord.findIndex(x=>x===key||x===ek(e[1],e[0]));return j>=0&&j<k?`${e[2]} · ${j+1}번째`:String(e[2])};
  pb.innerHTML=`<div class="tools slide"><label class="ctl" for="kk">고른 간선 수</label><input type="range" id="kk" min="0" max="${G.n-1}" value="0"><b id="kv">0</b></div><div class="duo"><div><h3>Prim</h3><div class="fig gfig" id="ga"></div></div><div><h3>Kruskal</h3><div class="fig gfig" id="gb"></div></div></div>
  <p class="note">같은 그래프, 같은 결과 트리(합 ${kr.extra[0].val}), 다른 순서. Prim은 1번에서부터 한 덩어리로 번지고, Kruskal은 그래프 여기저기에서 싼 간선부터 조각을 만들어 합친다.</p>
  <div class="scroll"><table class="cmp"><thead><tr><th>기준</th><th>Prim</th><th>Kruskal</th></tr></thead><tbody>
  ${[['보는 단위','정점 — 트리에 정점을 하나씩 붙인다','간선 — 싼 간선부터 하나씩 고른다'],['시작','한 정점 (코드에선 1번)','시작점 없음, 가장 싼 간선부터'],['핵심 자료구조','우선순위 큐 + check[]','정렬 + 유니온 파인드'],['사이클 막기','꺼낸 정점이 이미 트리면 continue','find(u) == find(v)면 버림'],['중간 모습','항상 연결된 트리 하나','여러 조각(숲)이 점점 합쳐짐'],['입력 형태','인접 리스트 (mArr)','간선 리스트 (vector<Edge>)'],['시간','O(M log M) · 인접 행렬로 O(V²)도 가능','O(M log M) — 정렬이 대부분'],['유리한 경우','간선이 많은 밀집 그래프','간선이 적은 희소 그래프'],['멈춤','q가 빌 때','V − 1개를 골랐을 때']].map(r=>`<tr><th>${r[0]}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>`;
  const ga=$('#ga'),gb=$('#gb');const nodesUpTo=ord=>{const s=new Set();ord.slice(0,k).forEach(x=>x.split('-').forEach(v=>s.add(+v)));return[...s]};
  const draw=()=>{drawGraph(ga,G,{eon:po.slice(0,k),ecur:k?[po[k-1]]:[],on:k?nodesUpTo(po):[1]},{elabel:lab(po)});drawGraph(gb,G,{eon:ko.slice(0,k),ecur:k?[ko[k-1]]:[],on:nodesUpTo(ko)},{elabel:lab(ko)});$('#kv').textContent=k};
  $('#kk').oninput=e=>{k=+e.target.value;draw()};fig(ga,draw);fig(gb,draw);return}
 const Q=[['간선이 아주 많은 그래프가 인접 행렬로 주어졌다. 더 자연스러운 쪽은?',['Prim','Kruskal'],0,'Prim은 간선을 정렬할 필요가 없고, 인접 행렬로 O(V²) 구현도 된다. 간선이 V²에 가까우면 유리.'],
  ['Kruskal에서 간선 (u, v)를 버리는 조건은?',['find(u) == find(v)','u나 v가 이미 방문됨','비용이 앞 간선보다 큼'],0,'두 끝의 루트가 같으면 이미 이어져 있으므로 사이클이 생긴다.'],
  ['Prim 코드의 if (check[next]) continue;가 막는 것은?',['사이클','음수 간선','입력 중복'],0,'이미 트리 안인 정점으로 가는 간선을 붙이면 사이클이 된다.'],
  ['정점 6개 그래프의 MST 간선 수는?',['5','6','9'],0,'트리는 간선이 항상 V − 1개.'],
  ['Prim이 진행되는 중간 모습은?',['연결된 트리 하나','여러 조각의 숲','정렬된 간선 목록'],0,'Prim은 한 덩어리에 정점을 계속 붙인다.'],
  ['Kruskal이 진행되는 중간 모습은?',['연결된 트리 하나','여러 조각의 숲','방문 순서 목록'],1,'여기저기서 싼 간선부터 고르므로 조각들이 생겼다가 합쳐진다.'],
  ['같은 그래프에서 Prim과 Kruskal이 만든 MST의 비용 합은?',['항상 같다','그래프에 따라 다르다','Kruskal이 항상 작다'],0,'동점 간선 때문에 트리 모양은 달라질 수 있어도 최소 합은 하나뿐이다.'],
  ['priority_queue<pair<int,int>>에 {−비용, 정점}을 넣는 이유는?',['최대 힙을 최소 힙처럼 쓰려고','음수 간선을 처리하려고','정점 번호 순으로 꺼내려고'],0,'priority_queue는 큰 값이 먼저. −를 붙이면 비용이 작은 것이 먼저 나온다.']];
 let ans=Array(Q.length).fill(-1);const draw=()=>{const sc=ans.filter((a,i)=>a===Q[i][2]).length,dn=ans.filter(a=>a>=0).length;
  pb.innerHTML=`<p class="score">${dn} / ${Q.length} 문항 · ${sc}개 정답</p><ol class="quiz">${Q.map((q,i)=>`<li><p>${esc(q[0])}</p><div class="opts">${q[1].map((o,j)=>`<button class="opt${ans[i]===j?(j===q[2]?' ok':' no'):''}${ans[i]>=0&&j===q[2]?' ok':''}" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join('')}</div>${ans[i]>=0?`<p class="expl ${ans[i]===q[2]?'ok':'no'}">${ans[i]===q[2]?'정답.':'오답.'} ${esc(q[3])}</p>`:''}</li>`).join('')}</ol><button class="btn" id="qr">다시 풀기</button>`;
  $$('.opt',pb).forEach(b=>b.onclick=()=>{ans[+b.dataset.q]=+b.dataset.o;draw()});$('#qr',pb).onclick=()=>{ans=ans.map(()=>-1);draw()}};draw()}

/* ── 작업 순서 집중 (위상 정렬) ── */
const TT=['위상 정렬이란?','작업 한 단계씩','시간표로 보기','확인 퀴즈'];
function workSteps(){const s=P.work.sim,n=s.work.length,W=[0,...s.work];const a={},ind=Array(n+1).fill(0),d=Array(n+1).fill(0),wk=Array(n+1).fill(0);for(let i=1;i<=n;i++)a[i]=[];
 const q=[],order=[],eon=[],steps=[],R=k=>{const o=[];for(let i=1;i<=k;i++)o.push(i);return o};
 const snap=o=>steps.push(Object.assign({wk:wk.slice(),ind:ind.slice(),d:d.slice(),a:Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v.slice()])),q:q.slice(),order:order.slice(),eon:eon.slice(),chg:{},ecur:[],cur:[]},o));
 snap({ph:'시작',note:'전역 배열이라 a, ind, work, d가 모두 0(빈 목록)으로 시작한다.',pats:'vector<int> a[10001]§int ind[10001]§int work[10001]§int d[10001]'});
 for(let i=1;i<=n;i++){wk[i]=W[i];const pre=s.pre[i-1];pre.forEach(x=>{a[x].push(i);ind[i]++});
  snap({ph:'입력',note:`작업 ${i} 읽기: work[${i}] = ${W[i]}. 선행 ${pre.length?pre.join(', ')+` → ${pre.map(x=>`a[${x}]에 ${i}`).join(', ')} 추가, ind[${i}] = ${ind[i]}`:'없음 → ind[${i}]는 0 그대로'}.`,
   pats:'cin >> work[i]'+(pre.length?'§a[x].push_back(i)§ind[i]+=1':''),chg:{wk:[i],ind:pre.length?[i]:[],a:pre},cur:[i],ecur:pre.map(x=>ek(x,i))})}
 const z=[];for(let i=1;i<=n;i++){if(ind[i]===0){q.push(i);z.push(i)}d[i]=wk[i]}
 snap({ph:'초기화',note:`ind가 0인 작업 ${z.join(', ')} → 큐. 그리고 모든 i에 d[i] = work[i] (중괄호 없는 if라 이 줄은 if 밖, 모두에게 실행).`,pats:'if (ind[i]==0)§q.push(i);§d[i]=work[i]',chg:{d:R(n),q:1},cur:z});
 for(let k=0;k<n;k++){const x=q.shift();order.push(x);
  snap({ph:'꺼내기',x,note:`큐 맨 앞 ${x} 꺼내기 (${k+1}번째). 선행이 모두 끝났으니 시각 ${d[x]-W[x]}에 시작해 d[${x}] = ${d[x]}에 끝난다. 후속: ${a[x].join(', ')||'없음'}.`,pats:'int x=q.front()§q.pop()',chg:{q:1,order:1},cur:[x]});
  a[x].forEach(y=>{const before=d[y],cand=d[x]+W[y],up=before<cand;ind[y]--;if(up)d[y]=cand;eon.push(ek(x,y));const pushed=ind[y]===0;if(pushed)q.push(y);
   snap({ph:'후속 갱신',x,y,note:`${x} → ${y}: ind[${y}] ${ind[y]+1} → ${ind[y]}. d[${x}] + work[${y}] = ${d[x]} + ${W[y]} = ${cand}${up?` > ${before} 이므로 d[${y}] = ${cand}`:` ≤ ${before} 이므로 그대로`}.${pushed?` ind[${y}] = 0 → 큐에 넣는다.`:''}`,
    pats:'int y=a[x][i]§ind[y]-=1§if(d[y]<d[x]+work[y])'+(up?'§d[y]=d[x]+work[y]':'')+(pushed?'§if (ind[y]==0)§q.push(y);':''),chg:{ind:[y],d:up?[y]:[],q:pushed?1:0},cur:[x],tgt:[y],ecur:[ek(x,y)],cmp:{x,y,dx:d[x],wy:W[y],before,cand,up}})})}
 const ans=Math.max(...d.slice(1));snap({ph:'답',note:`모든 작업을 처리했다. ans = d의 최댓값 = ${ans}. 모든 작업이 끝나는 가장 빠른 시각.`,pats:'int ans=0§if (ans<d[i])§ans=d[i];§cout << ans',ans});
 return{steps,n,W,pre:s.pre}}

function workPlan(){const{n,W,pre}=workSteps();const d=Array(n+1).fill(0),st=Array(n+1).fill(0),by=Array(n+1).fill(null);
 for(let i=1;i<=n;i++){let s=0;pre[i-1].forEach(x=>{if(d[x]>s){s=d[x];by[i]=x}});st[i]=s;d[i]=s+W[i]}
 const end=Math.max(...d.slice(1));const crit=new Set();let c=d.indexOf(end);while(c){crit.add(c);c=by[c]}
 return{n,W,pre,d,st,by,end,crit}}

function topoPage(tab){const k=SEQ.indexOf('topo');const G=GRAPHS.WORK,WS=workSteps(),lab={};for(let i=1;i<=WS.n;i++)lab[i]=`${i} (${WS.W[i]})`;
 shell(`<header class="phead band"><div class="ptop"><a class="home" href="#home">← 개념 지도</a><a class="home" href="#work">'작업' 문제 4단계로 →</a></div><p class="crumb">DAG · 위상 정렬</p><h1>작업 순서 집중</h1><p class="algo">선행 작업이 끝나야 시작할 수 있을 때, 어떤 순서로 처리하고 언제 모두 끝나는가</p>
 <nav class="steps" aria-label="학습 단계">${TT.map((t,i)=>`<a href="#topo-${i+1}" class="${i+1===tab?'on':''}" aria-current="${i+1===tab?'step':'false'}"><b>${i+1}</b>${t}</a>`).join('')}</nav></header><section class="pbody" id="pb"></section>
 <footer class="pnav">${tab>1?`<a class="btn" href="#topo-${tab-1}">← ${TT[tab-2]}</a>`:k>0?`<a class="btn" href="#${SEQ[k-1]}">← ${esc(titleOf(SEQ[k-1]))}</a>`:'<span></span>'}${tab<4?`<a class="btn pri" href="#topo-${tab+1}">다음: ${TT[tab]} →</a>`:SEQ[k+1]?`<a class="btn pri" href="#${SEQ[k+1]}">다음: ${esc(titleOf(SEQ[k+1]))} →</a>`:'<a class="btn pri" href="#home">개념 지도로 →</a>'}</footer>`,'작업 순서 집중');
 const pb=$('#pb');
 if(tab===1)return topoIntro(pb,G,WS,lab);if(tab===2)return topoRun(pb,G,WS,lab);if(tab===3)return topoGantt(pb);return topoQuiz(pb)}

function topoIntro(pb,G,WS,lab){const n=WS.n,pre=WS.pre,done=[];let msg='';
 pb.innerHTML=`<div class="tgrid"><div><p class="eyebrow">직접 순서 만들기 — 지금 시작할 수 있는 작업을 눌러 보자</p><div class="fig gfig" id="g"></div><div class="qrow"><span class="aname">내 순서</span><div class="aq" id="mine"></div></div><p class="score" id="gm" aria-live="polite"></p><div class="tools"><button class="btn" id="gu">한 칸 되돌리기</button><button class="btn" id="gr">처음부터</button><button class="btn" id="gh">힌트: 지금 가능한 작업</button></div></div>
 <div class="ctext"><p class="big">위상 정렬 = 화살표 방향을 거스르지 않는 일렬 순서. "1이 끝나야 2"라면 순서에서 1이 2보다 앞에 와야 한다.</p>
 ${fold('진입 차수 ind[ ]',`<p><b>ind[i]</b> = 작업 i가 아직 기다리는 선행 작업 수. 그래프에서 i로 들어오는 화살표 개수다. ind가 0이면 지금 바로 시작할 수 있다.</p>`)}
 ${fold('큐 규칙 (Kahn 알고리즘)',`<ol class="keys"><li>ind가 0인 작업을 모두 큐에 넣는다.</li><li>큐에서 하나 꺼낸다 → 순서에 붙인다.</li><li>그 작업의 후속 y마다 ind[y] −1. 0이 되면 큐에 넣는다.</li><li>큐가 빌 때까지 반복. DAG라면 정확히 n번 꺼낸다.</li></ol>`)}
 ${fold('작업 문제는 여기에 하나를 더한다',`<p><b>d[i]</b> = 작업 i가 끝나는 가장 빠른 시각. 처음엔 d[i] = work[i]. x를 꺼낼 때 후속 y마다 <code>d[y] = max(d[y], d[x] + work[y])</code>. 선행 중 <b>가장 늦게 끝나는 것</b>이 y의 시작 시각을 정하기 때문에 max다.</p><p>답 = d의 최댓값.</p>`)}
 ${fold('왜 사이클이 있으면 안 될까',`<p>1 → 2 → 1처럼 돌면 둘 다 ind가 0이 될 수 없어 영원히 큐에 못 들어간다. 그래서 위상 정렬은 DAG에서만 된다.</p>`,{open:false})}</div></div>`;
 const g=$('#g');
 function remInd(i){return pre[i-1].filter(x=>!done.includes(x)).length}
 const draw=()=>{const tags={},avail=[];for(let i=1;i<=n;i++){if(done.includes(i))tags[i]=`${done.indexOf(i)+1}번째`;else{const r=remInd(i);tags[i]=`ind ${r}`;if(!r)avail.push(i)}}
  const eon=G.E.filter(e=>done.includes(e[0])).map(e=>ek(e[0],e[1]));
  drawGraph(g,G,{on:done,inq:avail,eon,tags},{click:1,labels:lab});
  $('#mine').innerHTML=done.length?done.map(x=>`<span>${x}</span>`).join(''):'<em>아직 없음</em>';
  $('#gm').innerHTML=msg||(done.length===n?`완성! 순서 ${done.join(' → ')}. 코드의 큐는 ${WS.steps[WS.steps.length-1].order.join(' → ')} 순으로 꺼낸다 — 위상 순서는 여러 개일 수 있다.`:'점선 테두리 = 지금 시작 가능 (ind 0).');
  $$('.gn',g).forEach(el=>{el.onclick=()=>pick(+el.dataset.n);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(+el.dataset.n)}}})};
 function pick(i){if(done.includes(i)){msg=`${i}은 이미 순서에 있다.`}else{const w=pre[i-1].filter(x=>!done.includes(x));if(w.length){msg=`<span class="bad">아직 안 된다: ${i}은 ${w.join(', ')}이(가) 끝나야 시작할 수 있다 (ind ${w.length}).</span>`;const el=$(`.gn[data-n="${i}"]`,g);if(el&&!RM)el.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:280})}else{done.push(i);msg=''}}draw()}
 $('#gu').onclick=()=>{done.pop();msg='';draw()};$('#gr').onclick=()=>{done.length=0;msg='';draw()};
 $('#gh').onclick=()=>{const av=[];for(let i=1;i<=n;i++)if(!done.includes(i)&&!remInd(i))av.push(i);msg=av.length?`지금 가능한 작업: ${av.join(', ')}`:'모두 끝났다.';draw()};
 fig(g,draw)}

function topoRun(pb,G,WS,lab){const S=WS.steps,n=WS.n,L=linesOf(P.work);let i=0,play=null,pred=false,pend=null;
 pb.innerHTML=`<div class="run"><div class="rleft"><div class="player"><button class="btn sm" id="pf" aria-label="처음">⏮</button><button class="btn sm" id="pv" aria-label="이전 단계">◀</button><button class="btn sm pri" id="pa">▶ 재생</button><button class="btn sm" id="pz" aria-label="다음 단계">▶|</button><input type="range" id="pr" min="0" max="${S.length-1}" value="0" aria-label="단계"><span class="pc" id="pc"></span></div>
 <label class="ctl chk pred"><input type="checkbox" id="pd"> 예측 모드 — 다음 단계로 갈 때 바뀔 ind·d 값을 먼저 적어 보기</label>
 <p class="phase" id="ph"></p><div class="fig gfig" id="g"></div><div class="glegend"><span><i class="lg-cur"></i>지금 꺼낸 x</span><span><i class="lg-tgt"></i>갱신 중인 y</span><span><i class="lg-inq"></i>큐 안</span><span><i class="lg-on"></i>처리 끝</span></div>
 <div class="cmpbox" id="cmp"></div><p class="stepnote" id="nt" aria-live="polite"></p></div>
 <div class="rright"><div class="arrs big" id="ar"></div>${fold('코드 (지금 실행 중인 줄)',`<div class="scroll sc" id="sc">${codeHTML(L,null)}</div>`,{cls:'codef'})}</div></div>`;
 const g=$('#g');
 function cells(name,arr,key,st,isIn){const ch=new Set(st.chg[key]||[]);let h=`<div class="arow"><span class="aname">${name}</span><div class="acells">`;
  for(let k=1;k<=n;k++){const inp=isIn&&ch.has(k);h+=`<div class="ac${ch.has(k)?' chg':''}${st.x===k?' pick':''}${st.y===k?' tgt':''}"><i>${k}</i>${inp?`<input class="pin" data-k="${key}" data-i="${k}" inputmode="numeric" aria-label="${name.replace(/[ \[\]]/g,'')}[${k}] 예측" autocomplete="off">`:`<b>${arr[k]}</b>`}</div>`}return h+'</div></div>'}
 function render(){const st=S[i],prev=S[i-1]||st,isIn=!!pend;
  const inq=st.q,tags={};for(let k=1;k<=n;k++)tags[k]=st.ph==='시작'||st.ph==='입력'?`ind ${isIn&&(st.chg.ind||[]).includes(k)?'?':st.ind[k]}`:`ind ${isIn&&(st.chg.ind||[]).includes(k)?'?':st.ind[k]} · d ${isIn&&(st.chg.d||[]).includes(k)?'?':st.d[k]}`;
  drawGraph(g,G,{cur:st.cur,tgt:st.tgt||[],on:st.order.filter(x=>!(st.cur||[]).includes(x)),inq,eon:st.eon,ecur:st.ecur,tags},{labels:lab});
  $('#ph').innerHTML=`<b>${esc(st.ph)}</b> 단계`;$('#pc').textContent=`${i+1} / ${S.length}`;$('#pr').value=i;
  $('#nt').textContent=isIn?'바뀔 칸(?)의 값을 적고 ▶|(또는 Enter)를 눌러 확인한다.':st.note;
  const c=st.cmp;$('#cmp').innerHTML=c?`<div class="cmpv"><span>지금 d[${c.y}]</span><b>${isIn?'':c.before}</b></div><div class="vs">vs</div><div class="cmpv"><span>d[${c.x}] + work[${c.y}]</span><b>${c.dx} + ${c.wy} = ${c.cand}</b></div><div class="vs">→</div><div class="cmpv res"><span>새 d[${c.y}] = max</span><b>${isIn&&(st.chg.d||[]).length?'?':Math.max(c.before,c.cand)}</b></div>`:st.ans!=null?`<div class="cmpv res"><span>ans = max(d[1..${n}])</span><b>${st.ans}</b></div>`:'';
  $('#cmp').classList.toggle('on',!!(c||st.ans!=null));
  const adj=`<div class="arow"><span class="aname">a[ ] 후속 목록</span><div class="adj">${Array.from({length:n},(_,k)=>k+1).map(k=>`<div class="${(st.chg.a||[]).includes(k)?'chg':''}${st.x===k?' pick':''}"><i>a[${k}]</i>${st.a[k].map(y=>`<span class="${st.y===y&&st.x===k?'tgt':''}">${y}</span>`).join('')||'<em>—</em>'}</div>`).join('')}</div></div>`;
  $('#ar').innerHTML=`<p class="eyebrow">배열이 채워지는 모습 <span class="lg"><i class="chg"></i>방금 바뀜 <i class="pick"></i>x <i class="tgt"></i>y</span></p>`+cells('work[ ]',st.wk,'wk',st,false)+cells('ind[ ]',st.ind,'ind',st,isIn)+cells('d[ ]',st.d,'d',st,isIn)+adj+
   `<div class="arow"><span class="aname">큐 q (앞 → 뒤)</span><div class="aq${st.chg.q?' chg':''}">${st.q.length?st.q.map(x=>`<span>${x}</span>`).join(''):'<em>비어 있음</em>'}</div></div><div class="arow"><span class="aname">꺼낸 순서 = 위상 순서</span><div class="aq ord${st.chg.order?' chg':''}">${st.order.length?st.order.map(x=>`<span>${x}</span>`).join(''):'<em>아직 없음</em>'}</div></div>`;
  const hs=matchSet(L,st.pats);$$('#sc .cl').forEach(d=>d.classList.toggle('hi',hs.has(+d.dataset.i)));const f=$('#sc .cl.hi');if(f){const sc=$('#sc');sc.scrollTo({top:Math.max(0,f.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-80),behavior:RM?'auto':'smooth'})}
  const ins=$$('.pin',pb);ins.forEach(x=>x.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();step(1)}}));if(ins[0])ins[0].focus({preventScroll:true})}
 const needs=st=>pred&&((st.chg.ind||[]).length&&st.ph!=='입력'||(st.chg.d||[]).length&&st.ph==='후속 갱신');
 function go(j){pend=null;i=Math.max(0,Math.min(S.length-1,j));render()}
 function step(dir){if(dir<0){go(i-1);return}
  if(pend){const st=S[i];let all=true;$$('.pin',pb).forEach(x=>{const ans=String(x.dataset.k==='ind'?st.ind[x.dataset.i]:st.d[x.dataset.i]);const okk=x.value.trim()===ans;x.classList.toggle('ok',okk);x.classList.toggle('no',!okk);if(!okk)all=false});
   pend.tries++;if(all||pend.tries>=2){const m=all?'정답!':'정답을 보여 준다.';pend=null;render();$('#nt').textContent=m+' '+S[i].note}else $('#nt').textContent='빨간 칸을 다시 생각해 보자. 한 번 더 틀리면 정답을 보여 준다.';return}
  if(i>=S.length-1)return;i++;if(needs(S[i]))pend={tries:0};render()}
 const stopP=()=>{if(play){clearInterval(play);play=null;$('#pa').textContent='▶ 재생'}};
 $('#pf').onclick=()=>{stopP();go(0)};$('#pv').onclick=()=>{stopP();step(-1)};$('#pz').onclick=()=>{stopP();step(1)};$('#pr').oninput=e=>{stopP();go(+e.target.value)};
 $('#pa').onclick=()=>{if(play)return stopP();if(i>=S.length-1)go(0);$('#pa').textContent='■ 멈춤';play=setInterval(()=>{if(i>=S.length-1||pend)return stopP();step(1)},1500);timers.push(play)};
 $('#pd').onchange=e=>{pred=e.target.checked;stopP();pend=null;render()};
 keyH=e=>{if(e.key==='ArrowRight'){stopP();step(1)}if(e.key==='ArrowLeft'){stopP();step(-1)}};
 fig(g,render)}

function topoGantt(pb){const PL=workPlan(),n=PL.n;let t=PL.end,play=null;
 pb.innerHTML=`<p class="big">d[i]를 시간표로 그리면 "작업"의 답이 바로 보인다. 막대 하나 = 작업 하나, 왼쪽 끝 = 시작 시각, 오른쪽 끝 = d[i]. 남색 막대를 따라가면 가장 긴 길(임계 경로)이고, 그 끝이 답 <b>${PL.end}</b>.</p>
 <div class="player"><button class="btn sm pri" id="ta">▶ 시간 흐르게</button><input type="range" id="tr" min="0" max="${PL.end}" value="${t}" aria-label="시각"><span class="pc" id="tc"></span></div>
 <div class="fig ganttfig" id="gt"></div><p class="stepnote" id="tn" aria-live="polite"></p>
 ${fold('작업마다 시작 시각이 정해지는 이유',`<div class="scroll"><table class="cmp"><thead><tr><th>작업</th><th>선행 (끝나는 시각)</th><th>시작 = 선행 중 가장 늦은 끝</th><th>d = 시작 + work</th></tr></thead><tbody>${Array.from({length:n},(_,k)=>k+1).map(i=>`<tr class="${PL.crit.has(i)?'crit':''}"><th>${i}${PL.crit.has(i)?' ★':''}</th><td>${PL.pre[i-1].length?PL.pre[i-1].map(x=>`${x} (${PL.d[x]})`).join(', '):'없음'}</td><td>${PL.st[i]}${PL.by[i]?` ← ${PL.by[i]}번`:''}</td><td>${PL.st[i]} + ${PL.W[i]} = <b>${PL.d[i]}</b></td></tr>`).join('')}</tbody></table></div><p class="note">★ = 임계 경로 ${[...PL.crit].sort((a,b)=>PL.d[a]-PL.d[b]).join(' → ')}. 이 중 하나라도 늦어지면 전체가 늦어진다.</p>`)}`;
 const el=$('#gt');
 function draw(){const W=el.clientWidth||640,rh=34,top=30,left=58,right=18,H=top+n*rh+30;if(Math.abs(el.clientHeight-H)>1)el.style.height=H+'px';const sx=v=>left+v/PL.end*(W-left-right);
  let s='';for(let v=0;v<=PL.end;v++){const x=sx(v);s+=`<line class="gx-l${v%5?'':' maj'}" x1="${x.toFixed(1)}" y1="${top-6}" x2="${x.toFixed(1)}" y2="${top+n*rh}"/>`;if(v%5===0||v===PL.end)s+=`<text class="gx-t" x="${x.toFixed(1)}" y="${top-12}" text-anchor="middle">${v}</text>`}
  for(let i=1;i<=n;i++){const y=top+(i-1)*rh+6,x0=sx(PL.st[i]),x1=sx(PL.d[i]),fill=Math.max(x0,Math.min(x1,sx(t)));const run=t>PL.st[i]&&t<PL.d[i],dn=t>=PL.d[i];
   s+=`<text class="gk" x="${left-10}" y="${y+16}" text-anchor="end">${i}</text><rect class="gb${PL.crit.has(i)?' crit':''}" x="${x0.toFixed(1)}" y="${y}" width="${(x1-x0).toFixed(1)}" height="${rh-12}" rx="5"/><rect class="gf${PL.crit.has(i)?' crit':''}${run?' run':''}" x="${x0.toFixed(1)}" y="${y}" width="${(fill-x0).toFixed(1)}" height="${rh-12}" rx="5"/><text class="gl${dn?' dn':''}" x="${(x1+6).toFixed(1)}" y="${y+16}">${dn?'d='+PL.d[i]:''}</text>`;
   if(PL.by[i]){const p=PL.by[i],py=top+(p-1)*rh+6+(rh-12)/2;s+=`<path class="gdep${PL.crit.has(i)&&PL.crit.has(p)?' crit':''}" d="M${sx(PL.d[p]).toFixed(1)},${py.toFixed(1)} V${(y+(rh-12)/2).toFixed(1)} H${(x0-2).toFixed(1)}"/>`}}
  const cx=sx(t);s+=`<line class="gnow" x1="${cx.toFixed(1)}" y1="${top-6}" x2="${cx.toFixed(1)}" y2="${top+n*rh}"/>`;
  setSVG(el,`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`);
  const run=[],dn=[];for(let i=1;i<=n;i++){if(t>=PL.d[i])dn.push(i);else if(t>=PL.st[i])run.push(i)}
  $('#tc').textContent=`시각 ${t}`;$('#tr').value=t;$('#tn').textContent=`시각 ${t}: 진행 중 ${run.join(', ')||'없음'} · 끝남 ${dn.join(', ')||'없음'}${t>=PL.end?` — 모든 작업 끝 (답 ${PL.end})`:''}`}
 const stopP=()=>{if(play){clearInterval(play);play=null;$('#ta').textContent='▶ 시간 흐르게'}};
 $('#tr').oninput=e=>{stopP();t=+e.target.value;draw()};
 $('#ta').onclick=()=>{if(play)return stopP();if(t>=PL.end)t=0;$('#ta').textContent='■ 멈춤';play=setInterval(()=>{if(t>=PL.end)return stopP();t++;draw()},450);timers.push(play);draw()};
 fig(el,draw)}

function topoQuiz(pb){const Q=[['ind[i]가 뜻하는 것은?',['i가 아직 기다리는 선행 작업 수','i의 후속 작업 수','i가 끝나는 시각'],0,'i로 들어오는 화살표 중 아직 처리 안 된 것의 개수. 0이면 바로 시작할 수 있다.'],
 ['큐에 처음 들어가는 작업은?',['ind가 0인 작업 전부','작업 1만','work가 가장 작은 작업'],0,'선행이 없는 작업은 모두 처음부터 시작할 수 있다.'],
 ['x를 꺼낸 뒤 후속 y에 하는 일의 순서로 맞는 것은?',['ind[y] −1 → d[y] 갱신 → ind[y]==0이면 push','push → ind[y] −1 → d[y] 갱신','d[y] 갱신 → push → ind[y] −1'],0,'코드 순서: ind[y]-=1; if(d[y]<d[x]+work[y]) d[y]=...; if(ind[y]==0) q.push(y);'],
 ['d[y] 갱신에 max를 쓰는 이유는?',['선행 중 가장 늦게 끝나는 것이 y의 시작을 정하므로','가장 빨리 끝나는 선행에 맞추려고','음수 시간을 막으려고'],0,'y는 선행이 "모두" 끝나야 시작한다. 그러니 가장 늦은 끝이 기준.'],
 ['작업 5(시간 1)의 선행이 2(d=6), 4(d=11)이다. d[5]는?',['12','7','18'],0,'max(6, 11) + 1 = 12.'],
 ['for 안의 if (ind[i]==0) q.push(i); 다음 줄 d[i]=work[i];는 언제 실행되나?',['모든 i에 대해','ind[i]가 0일 때만','실행되지 않는다'],0,'중괄호 없는 if는 바로 다음 한 문장만 묶는다. d[i]=work[i]는 if 밖.'],
 ['예제의 답 23은 무엇인가?',['모든 작업이 끝나는 가장 빠른 시각','work의 합','큐에서 꺼낸 횟수'],0,'d의 최댓값 = 임계 경로 1 → 4 → 6 → 7의 길이 5 + 6 + 8 + 4.'],
 ['그래프에 사이클이 있으면?',['사이클 위 작업은 ind가 0이 안 돼 큐에 못 들어간다','무한 루프가 돈다','결과가 똑같다'],0,'그래서 위상 정렬은 DAG에서만 된다. 꺼낸 개수가 n보다 적으면 사이클이 있다는 뜻.'],
 ['같은 그래프에서 큐 대신 우선순위 큐(작은 번호 먼저)를 쓰면?',['위상 순서가 달라질 수 있다','d 값이 달라진다','위상 정렬이 아니게 된다'],0,'문제집이 이 경우. 순서만 바뀌고 "선행 먼저" 규칙은 그대로다.']];
 let ans=Array(Q.length).fill(-1);const draw=()=>{const sc=ans.filter((a,i)=>a===Q[i][2]).length,dn=ans.filter(a=>a>=0).length;
  pb.innerHTML=`<p class="score">${dn} / ${Q.length} 문항 · ${sc}개 정답</p><ol class="quiz">${Q.map((q,i)=>`<li><p>${esc(q[0])}</p><div class="opts">${q[1].map((_,jj)=>(jj+i)%q[1].length).map(j=>[q[1][j],j]).map(([o,j])=>`<button class="opt${ans[i]===j?(j===q[2]?' ok':' no'):''}${ans[i]>=0&&j===q[2]?' ok':''}" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join('')}</div>${ans[i]>=0?`<p class="expl ${ans[i]===q[2]?'ok':'no'}">${ans[i]===q[2]?'정답.':'오답.'} ${esc(q[3])}</p>`:''}</li>`).join('')}</ol><button class="btn" id="qr">다시 풀기</button>`;
  $$('.opt',pb).forEach(b=>b.onclick=()=>{ans[+b.dataset.q]=+b.dataset.o;draw()});$('#qr',pb).onclick=()=>{ans=ans.map(()=>-1);draw()}};draw()}


/* ── 시간복잡도 (이가연 선생님 · algorithm measurement) ── 데이터·채점: bigo.js */
const BT=['개념 정리','단계 수 표','연산 · 증가율 표','Big-O 판정 표','확인 퀴즈'];
const boPretty=s=>String(s).replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/\^n/g,'ⁿ').replace(/\*/g,'·').replace(/logn/g,'log n').replace(/nlog/g,'n log');
const boMark=(inp,g)=>{inp.classList.remove('ok','no','shown');inp.classList.add(g?'ok':'no');return g};
const boIn=(cls,attrs,w)=>`<input class="cell ${cls}" ${attrs} autocomplete="off" spellcheck="false" style="width:${w||8}ch">`;
function boKeys(host){$$('input.cell',host).forEach(inp=>{inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const all=$$('input.cell',host);const k=all.indexOf(inp);if(all[k+1])all[k+1].focus()}});inp.addEventListener('input',()=>inp.classList.remove('ok','no','shown'))})}
function bigoPage(tab){const k=SEQ.indexOf('bigo');
 shell(`<header class="phead band"><div class="ptop">${jump()}<a class="home" href="#home">← 개념 지도</a></div><p class="crumb">이가연 선생님 · 알고리즘 분석</p><h1>시간복잡도</h1><p class="algo">Big-O 표기법 · 단계 수 표(s/e × 빈도) · 최선·평균·최악 · 공간 복잡도</p>
 <nav class="steps five" aria-label="학습 단계">${BT.map((t,i)=>`<a href="#bigo-${i+1}" class="${i+1===tab?'on':''}" aria-current="${i+1===tab?'step':'false'}"><b>${i+1}</b>${t}</a>`).join('')}</nav></header><section class="pbody" id="pb"></section>
 <footer class="pnav">${tab>1?`<a class="btn" href="#bigo-${tab-1}">← ${BT[tab-2]}</a>`:k>0?`<a class="btn" href="#${SEQ[k-1]}">← ${esc(titleOf(SEQ[k-1]))}</a>`:'<span></span>'}${tab<BT.length?`<a class="btn pri" href="#bigo-${tab+1}">다음: ${BT[tab]} →</a>`:SEQ[k+1]?`<a class="btn pri" href="#${SEQ[k+1]}">다음: ${esc(titleOf(SEQ[k+1]))} →</a>`:'<a class="btn pri" href="#home">개념 지도로 →</a>'}</footer>`,'시간복잡도');
 const pb=$('#pb');[boConcept,boSteps,boGrowth,boJudge,boQuiz][tab-1](pb)}

function boConcept(pb){
 pb.innerHTML=`${BIGO.CONCEPT.map((c,i)=>fold(c[0],c[1],{cls:'bo-sec',open:i<4})).join('')}${fold('증가율 한눈에 (n = 1 … 16)','<div class="fig bo-chart" id="gc"></div><p class="note">세로축은 64에서 자른다. 2ⁿ은 n = 6, n²은 n = 8 에서 벌써 64가 된다. n log n 은 n = 16 에서 64, n 은 16, log n 은 4.</p>',{cls:'bo-sec'})}`;
 const el=$('#gc',pb);fig(el,()=>{const W=el.clientWidth||560,H=Math.min(340,Math.max(240,W*.55)),L=40,R=74,T=14,Bm=30,X=n=>L+(n-1)/15*(W-L-R),Y=v=>T+(1-Math.min(v,64)/64)*(H-T-Bm);
  const F=[['log n',n=>Math.log2(n),'c1'],['n',n=>n,'c2'],['n log n',n=>n*Math.log2(n),'c3'],['n²',n=>n*n,'c4'],['2ⁿ',n=>2**n,'c5'],['1',n=>1,'c6']];
  let s='';[0,16,32,48,64].forEach(v=>s+=`<line class="bo-grid" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="bo-ax" x="${L-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`);
  [1,4,8,12,16].forEach(n=>s+=`<text class="bo-ax" x="${X(n)}" y="${H-10}" text-anchor="middle">${n}</text>`);
  F.forEach(([lab,f,c])=>{const pts=[];let last=null;for(let n=1;n<=16;n+=.1){const v=f(n);pts.push(`${X(n).toFixed(1)},${Y(v).toFixed(1)}`);if(v>64){last=[X(n),Y(64)];break}last=[X(n),Y(v)]}
   s+=`<polyline class="bo-ln ${c}" points="${pts.join(' ')}"/><text class="bo-lb ${c}" x="${(last[0]+6).toFixed(1)}" y="${(last[1]+(lab==='2ⁿ'?10:lab==='n²'?10:4)).toFixed(1)}">${lab}</text>`});
  setSVG(el,`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="증가율 비교 그래프">${s}</svg>`)})}

const boDone=new Set();
function boSteps(pb){let ti=0;const typed={},done=boDone;
 function build(){const t=BIGO.TABLES[ti],st=typed[ti]||(typed[ti]={}),sh=t.show||{};
  const ans=(i,c)=>{const r=t.rows[i];const key=['','s','f','t'][c]+i;return sh[key]||boPretty(r[c])};
  const dflt={};t.vars.forEach(v=>dflt[v]=v==='n'?(t.cond==='pow2'?8:t.cond==='even'?6:4):3);
  pb.innerHTML=`${fold('이 표에서 할 일',`<p class="lead">각 문장의 <b>s/e</b>(한 번 실행할 때 단계 수)와 <b>빈도</b>(실행 횟수)를 적고, <b>총 단계 = s/e × 빈도</b>를 채운 뒤 모두 더해 <b>Total</b>과 <b>Big-O</b>를 적는다. 식은 <code>n+1</code>, <code>1+n</code>, <code>n(n+1)</code>, <code>n^2+n</code>, <code>rows*cols</code>, <code>log n</code>처럼 아무 꼴로 적어도 같은 식이면 정답.</p>`,{cls:'mini'})}
  <div class="bo-groups">${['슬라이드 예제','연습','헷갈리는 연습 ★'].map((g,lv)=>`<div class="bo-grp"><span class="bo-gl${lv===2?' hard':''}">${g}</span><div class="chips">${BIGO.TABLES.map((x,i)=>x.lv!==lv?'':`<button class="chip sm${i===ti?' on':''}${done.has(i)?' done':''}" data-k="${i}"><b>${i+1}</b> ${esc(x.title)}</button>`).join('')}</div></div>`).join('')}</div>
  <p class="note">${esc(t.src)}</p>${t.hint?`<details class="bo-hint"><summary>힌트 — 헷갈리는 곳</summary><p>${esc(t.hint)}</p></details>`:''}
  <div class="tools"><button class="btn pri" id="ck">채점</button><button class="btn" id="sh">정답 보기</button><button class="btn" id="rs">비우기</button>
   <span class="bo-run">직접 세어 보기: ${t.vars.map(v=>`<label class="ctl">${v} <input type="number" class="bo-v" data-v="${v}" min="${t.cond==='pow2'?1:t.min||0}" max="${t.cond==='pow2'?1024:12}" value="${dflt[v]}"></label>`).join('')}<button class="btn" id="rn">실행해서 세기</button></span></div>
  <p class="score" id="sc" aria-live="polite">칸을 채우고 채점. Enter = 다음 칸.</p>
  <div class="scroll tw"><table class="tt bo-st"><thead><tr><th>문장</th><th>s/e</th><th>빈도</th><th>총 단계</th><th class="bo-real" id="rh">실제 횟수</th></tr></thead><tbody>
  ${t.rows.map((r,i)=>`<tr><td><code class="bo-code">${hl(r[0])}</code></td>${[1,2,3].map(c=>r[4]?`<td class="bo-fix">0</td>`:`<td>${boIn('bo-s',`data-i="${i}" data-c="${c}" aria-label="${esc(r[0].trim())} ${['','s/e','빈도','총 단계'][c]}"`,Math.max(c===1?4:9,ans(i,c).length+3))}</td>`).join('')}<td class="bo-real" data-real="${i}"></td></tr>`).join('')}
  <tr class="bo-tot"><td>Total</td><td></td><td></td><td>${boIn('bo-s','data-x="total" aria-label="Total"',Math.max(14,(sh.total||boPretty(t.total)).length+4))}</td><td class="bo-real" data-real="T"></td></tr>
  <tr class="bo-tot"><td>Big-O</td><td></td><td></td><td><span class="bo-o">O(${boIn('bo-s','data-x="big" aria-label="Big-O"',11)})</span></td><td class="bo-real"></td></tr></tbody></table></div>
  <div class="bo-why" id="why" hidden><p class="eyebrow">풀이</p><p>${esc(t.note)}</p></div>`;
  $$('input.bo-s',pb).forEach(inp=>{const key=inp.dataset.x||inp.dataset.i+','+inp.dataset.c;if(st[key])inp.value=st[key];inp.addEventListener('input',()=>st[key]=inp.value)});boKeys(pb);
  $$('.chips .chip',pb).forEach(b=>b.onclick=()=>{ti=+b.dataset.k;build()});
  $('#ck',pb).onclick=()=>{let tot=0,g=0,prod=0;$$('input.bo-s',pb).forEach(inp=>{tot++;let ok;
    if(inp.dataset.x==='total')ok=BIGO.same(inp.value,t.total,t.dom);else if(inp.dataset.x==='big')ok=BIGO.sameO(inp.value,t.big);
    else{const i=+inp.dataset.i,c=+inp.dataset.c,r=t.rows[i];ok=BIGO.same(inp.value,String(r[c]),t.dom);
     if(!ok&&c===3){const se=$(`input[data-i="${i}"][data-c="1"]`,pb),fq=$(`input[data-i="${i}"][data-c="2"]`,pb);if(se&&fq&&BIGO.same(inp.value,`(${se.value})*(${fq.value})`,t.dom))prod++}}
    if(boMark(inp,ok))g++});
   $('#sc',pb).innerHTML=`${g} / ${tot} 칸 정답${g===tot?' — 전부 맞았다!':''}${prod?` <span class="bad">· 총 단계 ${prod}칸은 내 s/e × 빈도와는 맞는데, s/e나 빈도가 틀렸다.</span>`:''}`;
   if(g===tot){$('#why',pb).hidden=false;done.add(ti);const ch=$(`.chip[data-k="${ti}"]`,pb);if(ch)ch.classList.add('done')}};
  $('#sh',pb).onclick=()=>{$$('input.bo-s',pb).forEach(inp=>{inp.value=inp.dataset.x==='total'?(sh.total||boPretty(t.total)):inp.dataset.x==='big'?(sh.big||boPretty(t.big)):ans(+inp.dataset.i,+inp.dataset.c);inp.className=inp.className.replace(/\b(ok|no)\b/g,'')+' shown'});$('#why',pb).hidden=false;$('#sc',pb).textContent='정답을 채웠다. "비우기"로 다시 풀 수 있다.'};
  $('#rs',pb).onclick=()=>{typed[ti]={};build()};
  $('#rn',pb).onclick=()=>{const v={};let bad='';$$('.bo-v',pb).forEach(i=>{let x=Math.round(+i.value||0);x=Math.max(+i.min,Math.min(+i.max,x));if(t.cond==='pow2'&&(x&(x-1)))bad='n은 2의 거듭제곱(1, 2, 4, 8 …)만 넣는다. ';if(t.cond==='even'&&x%2)bad='n은 짝수만 넣는다. ';i.value=x;v[i.dataset.v]=x});
   if(bad){$('#sc',pb).textContent=bad;return}
   const c=t.count(v),T=t.rows.reduce((s,r,i)=>s+BIGO.parse(String(r[1]))(v)*c[i],0);$('#rh',pb).textContent=`실제 (${t.vars.map(x=>x+' = '+v[x]).join(', ')})`;
   $$('[data-real]',pb).forEach(td=>{const i=td.dataset.real;td.textContent=i==='T'?`${T} 단계`:t.rows[+i][4]||t.rows[+i][1]==='0'?'—':`${c[+i]}번`});pb.querySelector('.bo-st').classList.add('bo-on');
   $('#sc',pb).textContent=`${t.vars.map(x=>x+' = '+v[x]).join(', ')} 로 코드를 실제로 돌려 센 횟수를 오른쪽 열에 적었다. 내 빈도 식에 이 값을 넣어 같은지 확인해 보자.`}}
 build()}

function boGrowth(pb){const O=BIGO.OPS,G=BIGO.GROWTH,S=BIGO.SEQS;const num=s=>String(s).replace(/[,\s]/g,'');
 pb.innerHTML=`${fold('① 연산 횟수 표 (슬라이드 13)',`<p class="lead">양의 정수 n을 n번 더하는 세 알고리즘. <b>반복문 제어는 빼고</b>, 덧셈과 곱셈은 같은 비용으로 본다. 없는 연산은 0.</p>
  <div class="bo-algs">${O.algs.map(a=>`<div><p class="eyebrow">${a[0]}</p><pre class="bo-pre">${esc(a[1])}</pre></div>`).join('')}</div>
  <div class="tools"><button class="btn pri" data-ck="ops">채점</button><button class="btn" data-sh="ops">정답 보기</button><span class="score" id="s-ops"></span></div>
  <div class="scroll tw"><table class="tt bo-g"><thead><tr><th>연산</th>${O.algs.map(a=>`<th>${a[0]}</th>`).join('')}</tr></thead><tbody>${O.rows.map((r,i)=>`<tr${i===4?' class="bo-tot"':''}><td>${r}</td>${O.algs.map((a,k)=>`<td>${boIn('g-ops',`data-k="${k}" data-i="${i}" aria-label="${a[0]} ${r}"`,7)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
 ${fold('② 증가율 표 (슬라이드 21)',`<p class="lead">n이 1, 2, 4, 8, 16, 32일 때 각 함수의 값. log는 밑이 2.</p>
  <div class="tools"><button class="btn pri" data-ck="gr">채점</button><button class="btn" data-sh="gr">정답 보기</button><span class="score" id="s-gr"></span></div>
  <div class="scroll tw"><table class="tt bo-g"><thead><tr><th>T.C. \\ n</th>${G.ns.map(n=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${G.rows.map(([lab,vals],i)=>`<tr><td>${lab}</td>${vals.map((v,j)=>G.fixed[i+','+j]?`<td class="bo-fix">${G.fixed[i+','+j]}</td>`:`<td>${boIn('g-gr',`data-i="${i}" data-j="${j}" aria-label="${lab}, n = ${G.ns[j]}"`,Math.max(4,v.length+2))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">${esc(G.note)}</p>`)}
 ${fold('③ 최선 · 평균 · 최악 — 순차 탐색 (슬라이드 27)',`<p class="lead">앞에서부터 하나씩 비교한다. 위치는 0부터 센 인덱스.</p>
  <div class="tools"><button class="btn pri" data-ck="sq">채점</button><button class="btn" data-sh="sq">정답 보기</button><span class="score" id="s-sq"></span></div>
  <div class="scroll tw"><table class="tt bo-g"><thead><tr><th>배열</th><th>찾는 값</th><th>위치</th><th>비교 횟수</th></tr></thead><tbody>${S.rows.map(([a,x],i)=>`<tr><td><code>${a.join(' ')}</code></td><td>${x}</td><td>${boIn('g-sq',`data-i="${i}" data-c="0" aria-label="${x}의 위치"`,4)}</td><td>${boIn('g-sq',`data-i="${i}" data-c="1" aria-label="${x}의 비교 횟수"`,4)}</td></tr>`).join('')}</tbody></table></div>
  <div class="scroll tw"><table class="tt bo-g"><tbody>${S.sum.map(([l,v],i)=>`<tr><td>${esc(l)}</td><td>${i>=3?`<span class="bo-o">O(${boIn('g-sq',`data-s="${i}" aria-label="${esc(l)}"`,6)})</span>`:boIn('g-sq',`data-s="${i}" aria-label="${esc(l)}"`,6)}</td></tr>`).join('')}</tbody></table></div>`)}`;
 boKeys(pb);
 const seqAns=S.rows.map(([a,x])=>{let c=0;for(let i=0;i<a.length;i++){c++;if(a[i]===x)return[i,c]}return[-1,c]});
 const ANS={ops:i=>O.ans[+i.dataset.k][+i.dataset.i],gr:i=>G.rows[+i.dataset.i][1][+i.dataset.j],sq:i=>i.dataset.s!=null?S.sum[+i.dataset.s][1]:String(seqAns[+i.dataset.i][+i.dataset.c])};
 const SHOW={ops:i=>O.show[+i.dataset.k][+i.dataset.i],gr:ANS.gr,sq:i=>i.dataset.s>=3?BIGO.GSHOW[ANS.sq(i)]:ANS.sq(i)};
 const GOOD={ops:(i,a)=>BIGO.same(i.value,a,O.dom),gr:(i,a)=>!!num(i.value)&&num(i.value)===a,sq:(i,a)=>i.dataset.s>=3?BIGO.sameO(i.value,a):!!num(i.value)&&+num(i.value)===+a};
 $$('[data-ck]',pb).forEach(b=>b.onclick=()=>{const k=b.dataset.ck,ins=$$('input.g-'+k,pb);let g=0;ins.forEach(i=>{if(boMark(i,GOOD[k](i,ANS[k](i))))g++});$('#s-'+k,pb).textContent=`${g} / ${ins.length} 칸 정답${g===ins.length?' — 전부 맞았다!':''}`});
 $$('[data-sh]',pb).forEach(b=>b.onclick=()=>{const k=b.dataset.sh;$$('input.g-'+k,pb).forEach(i=>{i.value=SHOW[k](i);i.classList.remove('ok','no');i.classList.add('shown')});$('#s-'+k,pb).textContent='정답을 채웠다.'})}

function boJudge(pb){const J=BIGO.JUDGE;
 pb.innerHTML=`${fold('이 표에서 할 일',`<p class="lead">최고차항만 남기고 계수를 버려 <b>O( )</b> 안을 채운다. <code>n^2</code>, <code>n²</code>, <code>n log n</code>, <code>2^n</code>, <code>n!</code>, <code>1</code> 처럼 적는다. 채점하면 그 답을 보증하는 <b>c와 n₀</b>(n ≥ n₀ 이면 f(n) ≤ c·g(n))가 나온다.</p>`,{cls:'mini'})}
 <div class="tools"><button class="btn pri" id="ck">채점</button><button class="btn" id="sh">정답 보기</button><button class="btn" id="rs">비우기</button></div><p class="score" id="sc" aria-live="polite"></p>
 <div class="scroll tw"><table class="tt bo-j"><thead><tr><th>f(n)</th><th>Big-O</th><th>근거 (n ≥ n₀ 이면 f(n) ≤ c·g(n))</th><th>출처</th></tr></thead><tbody>${J.map(([f,g,c,n0,src],i)=>`<tr><td>${f}</td><td><span class="bo-o">O(${boIn('bo-j',`data-i="${i}" aria-label="${f}의 Big-O"`,10)})</span></td><td class="bo-pf" data-pf="${i}"></td><td>${/^\d/.test(src)?'슬라이드 '+src:src}</td></tr>`).join('')}</tbody></table></div>`;
 boKeys(pb);const pf=i=>{const[f,g,c,n0]=J[i];$(`[data-pf="${i}"]`,pb).textContent=`c = ${c}, n₀ = ${n0}: ${f} ≤ ${c}·${BIGO.GSHOW[g]}`};
 $('#ck',pb).onclick=()=>{let g=0;$$('input.bo-j',pb).forEach(inp=>{const i=+inp.dataset.i;if(boMark(inp,BIGO.sameO(inp.value,J[i][1]))){g++;pf(i)}});$('#sc',pb).textContent=`${g} / ${J.length} 정답${g===J.length?' — 전부 맞았다!':' · 틀린 칸은 최고차항을 다시 보자 (계수·상수항은 버린다).'}`};
 $('#sh',pb).onclick=()=>{$$('input.bo-j',pb).forEach(inp=>{const i=+inp.dataset.i;inp.value=BIGO.GSHOW[J[i][1]];inp.classList.remove('ok','no');inp.classList.add('shown');pf(i)});$('#sc',pb).textContent='정답을 채웠다.'};
 $('#rs',pb).onclick=()=>boJudge(pb)}

function boQuiz(pb){const Q=BIGO.QUIZ;let ans=Array(Q.length).fill(-1);const draw=()=>{const sc=ans.filter((a,i)=>a===Q[i][2]).length,dn=ans.filter(a=>a>=0).length;
  pb.innerHTML=`<p class="score">${dn} / ${Q.length} 문항 · ${sc}개 정답</p><ol class="quiz">${Q.map((q,i)=>`<li><p>${esc(q[0])}</p><div class="opts">${q[1].map((_,jj)=>(jj+i)%q[1].length).map(j=>[q[1][j],j]).map(([o,j])=>`<button class="opt${ans[i]===j?(j===q[2]?' ok':' no'):''}${ans[i]>=0&&j===q[2]?' ok':''}" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join('')}</div>${ans[i]>=0?`<p class="expl ${ans[i]===q[2]?'ok':'no'}">${ans[i]===q[2]?'정답.':'오답.'} ${esc(q[3])}</p>`:''}</li>`).join('')}</ol><button class="btn" id="qr">다시 풀기</button>`;
  $$('.opt',pb).forEach(b=>b.onclick=()=>{ans[+b.dataset.q]=+b.dataset.o;draw()});$('#qr',pb).onclick=()=>{ans=ans.map(()=>-1);draw()}};draw()}

/* ── 라우터 ── */
function route(){cleanup();const h=location.hash.slice(1)||'home';let m;
 if(h==='overview')overview();
 else if((m=h.match(/^mst(?:-(\d))?$/)))mst(Math.min(5,+(m[1]||1)));
 else if((m=h.match(/^bigo(?:-(\d))?$/)))bigoPage(Math.min(5,Math.max(1,+(m[1]||1))));
 else if((m=h.match(/^topo(?:-(\d))?$/)))topoPage(Math.min(4,Math.max(1,+(m[1]||1))));
 else if((m=h.match(/^([a-z0-9]+?)(?:-(\d))?$/))&&P[m[1]])prob(m[1],Math.min(5,Math.max(1,+(m[2]||1))));
 else home();
 document.body.classList.remove('side-open');window.scrollTo(0,0);
 const mn=$('#main');if(mn&&!RM)mn.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.7,.2,1)'})}
window.addEventListener('hashchange',route);route();
}
