// 실행 추적 시뮬레이터: 코드와 똑같이 돌려서 표(정답)와 그림 상태를 만든다.
// 결과: {cols, fixed, rows:[{c:[...], hl, note}], vis, extra:[{label, val}], intro}
const BIG=1e9;
const F=v=>v>=BIG?'∞':String(v);
const ek=(a,b)=>a+'-'+b;
function PQ(cmp){const a=[];return{push(x){a.push(x)},pop(){let b=0;for(let i=1;i<a.length;i++)if(cmp(a[i],a[b])<0)b=i;return a.splice(b,1)[0]},get size(){return a.length},list(){return a.slice().sort(cmp)}}}
function adjOf(G){const adj={};for(let i=1;i<=G.n;i++)adj[i]=[];G.E.forEach(([a,b,w])=>{adj[a].push([b,w]);if(!G.dir)adj[b].push([a,w])});return adj}
const range=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r};

const SIMS={
dijA(s){const G=GRAPHS[s.g],n=G.n,adj=adjOf(G),dist=Array(n+1).fill(BIG),chk=Array(n+1).fill(false);dist[s.s]=0;
 const tag=()=>{const t={};for(let i=1;i<=n;i++)t[i]=F(dist[i]);return t};
 const rows=[{c:['초기','-',...range(1,n).map(i=>F(dist[i]))],hl:{tags:tag()},note:'dist[start] = 0, 나머지는 inf'}];
 for(let k=0;k<n-1;k++){let m=BIG+1,x=-1;for(let i=1;i<=n;i++)if(!chk[i]&&m>dist[i]){m=dist[i];x=i}
  if(x===-1)break;chk[x]=true;const up=[];
  adj[x].forEach(([y,w])=>{if(dist[y]>dist[x]+w){dist[y]=dist[x]+w;up.push(ek(x,y))}});
  rows.push({c:[k,x,...range(1,n).map(i=>F(dist[i]))],hl:{cur:[x],on:range(1,n).filter(i=>chk[i]),ecur:up,tags:tag()},note:`x = ${x} 확정 → `+(up.length?up.map(e=>e.replace('-','→')).join(', ')+' 완화':'갱신 없음')})}
 return{cols:['k','x',...range(1,n).map(i=>'dist['+i+']')],fixed:1,rows,vis:{type:'graph',g:G},intro:`시작 ${s.s}, 도착 ${s.e}. 각 줄 = 바깥 for 한 바퀴가 끝난 뒤의 상태. x = 이번에 확정한 정점.`,extra:[{label:'출력 dist[end]',val:F(dist[s.e])}]}},

dijPQ(s){const G=GRAPHS[s.g],n=G.n,adj=adjOf(G),dist=Array(n+1).fill(BIG),prv=Array(n+1).fill(0),S=s.s;dist[S]=0;
 const pq=PQ((a,b)=>a[0]-b[0]||a[1]-b[1]);pq.push([0,S]);const ids=range(1,n).filter(i=>i!==S),done=new Set();
 const pqs=()=>pq.list().map(p=>`(${p[0]},${p[1]})`).join(' ')||'비어 있음';
 const snap=(u,up)=>({cur:u?[u]:[],on:[...done],ecur:up||[],eon:ids.filter(i=>prv[i]).map(i=>ek(prv[i],i)),tags:Object.fromEntries(range(1,n).map(i=>[i,F(dist[i])]))});
 const rows=[{c:['초기','-','-',...ids.map(i=>F(dist[i])),...ids.map(i=>String(prv[i]))],hl:snap(0),note:'pq: '+pqs()}];let k=1;
 while(pq.size){const [d,u]=pq.pop();const sk=d>dist[u];const up=[];
  if(!sk){done.add(u);adj[u].forEach(([v,c])=>{const nd=d+c;if(nd<dist[v]){dist[v]=nd;prv[v]=u;pq.push([nd,v]);up.push(ek(u,v))}else if(nd===dist[v]&&v!==S&&u<prv[v]){prv[v]=u;up.push(ek(u,v))}})}
  rows.push({c:[k++,`(${d},${u})`,sk?'O':'X',...ids.map(i=>F(dist[i])),...ids.map(i=>String(prv[i]))],hl:snap(u,up),note:(sk?`d = ${d} > dist[${u}] = ${dist[u]} → 낡은 값, 버림. `:'')+'pq: '+pqs()})}
 const path=[];for(let c=s.e;c!==S;c=prv[c])path.push(c);path.push(S);path.reverse();
 return{cols:['#','pop (d,u)','스킵?',...ids.map(i=>'dist['+i+']'),...ids.map(i=>'prv['+i+']')],fixed:1,rows,vis:{type:'graph',g:G},intro:'각 줄 = pq에서 하나를 꺼내 처리한 뒤의 상태. 스킵?은 d > dist[u]여서 continue했는가 (O/X).',extra:[{label:'dist[e]',val:F(dist[s.e])},{label:'경로 정점 수',val:String(path.length)},{label:'경로',val:path.join(' ')}]}},

nm(s){const nodes=[{id:0,l:'시작',p:-1}],outs=[];const vis=Array(s.n+1).fill(false);
 (function dfs(par,vec,start,cnt){if(cnt===s.m){outs.push({v:vec.join(' '),id:par});return}
  const from=(s.v===2||s.v===4)?start:1;
  for(let i=from;i<=s.n;i++){if(s.v===1&&vis[i])continue;const id=nodes.length;nodes.push({id,l:String(i),p:par});
   if(s.v===1)vis[i]=true;dfs(id,[...vec,i],s.v===2?i+1:i,cnt+1);if(s.v===1)vis[i]=false}})(0,[],1,0);
 const pathTo=id=>{const r=[];while(id>=0){r.push(id);id=nodes[id].p}return r};
 const rows=outs.map((o,i)=>({c:[i+1,o.v],hl:{node:o.id,path:pathTo(o.id),done:outs.slice(0,i+1).map(x=>x.id)},note:`DFS 경로: 시작 → ${o.v.split(' ').join(' → ')} (cnt == m) → Print`}));
 return{cols:['#','출력'],fixed:1,rows,vis:{type:'rtree',nodes},intro:`n = ${s.n}, m = ${s.m}. 출력되는 순서대로 수열을 적어 보자 (공백으로 구분). 오른쪽 그림은 DFS 호출 트리.`,extra:[{label:'출력 줄 수',val:String(outs.length)}]}},

queen(s){const n=s.n,qc=Array(n).fill(-1),rows=[];let cnt=0,stop=false;
 const prom=r=>{for(let i=0;i<r;i++)if(qc[r]===qc[i]||r-i===Math.abs(qc[r]-qc[i]))return false;return true};
 (function nq(r){if(stop)return;if(r===n){cnt++;rows[rows.length-1].c[4]=String(cnt);rows[rows.length-1].note+=' → row == n, cnt++';stop=true;return}
  for(let c=0;c<n&&!stop;c++){qc[r]=c;const ok=prom(r);rows.push({c:[rows.length+1,r,c,ok?'O':'X',String(cnt)],hl:{qc:qc.slice(0,r+1),cur:[r,c],ok},note:ok?`(${r}, ${c}) 안전 → nqueen(${r+1})`:`(${r}, ${c}) 위 퀸과 충돌 → 가지치기`});if(ok)nq(r+1)}})(0);
 return{cols:['#','row','col','promising?','cnt'],fixed:3,rows,vis:{type:'board',n},intro:`n = ${n}. 첫 번째 해를 찾을 때까지의 시도. promising이면 O, 충돌이면 X. 끝까지 돌리면 n = 4의 답은 2.`,extra:[{label:'n = 4 전체 답 cnt',val:'2'}]}},

trav(){const T={A:['B','C'],B:['D','.'],C:['E','F'],D:['.','.'],E:['.','.'],F:['.','G'],G:['.','.']};
 const go=(k,x,o)=>{if(x==='.')return;if(k==='pre')o.push(x);go(k,T[x][0],o);if(k==='in')o.push(x);go(k,T[x][1],o);if(k==='post')o.push(x)};
 const ord=k=>{const o=[];go(k,'A',o);return o};
 const rows=[['전위 preorder','pre'],['중위 inorder','in'],['후위 postorder','post']].map(([l,k])=>({c:[l,ord(k).join('')],hl:{order:ord(k)},note:l+': 숫자 = 출력되는 순서'}));
 return{cols:['순회','출력'],fixed:1,rows,vis:{type:'btree',T},intro:'입력 7줄: A B C / B D . / C E F / E . . / F . G / D . . / G . . — 각 순회의 출력 문자열을 적어 보자.'}},

prim(s){const G=GRAPHS[s.g],n=G.n,mArr={};for(let i=1;i<=n;i++)mArr[i]=[];G.E.forEach(([a,b,c])=>{mArr[a].push([b,c]);mArr[b].push([a,c])});
 const chk=Array(n+1).fill(false);chk[1]=true;const q=PQ((x,y)=>(y[0]-x[0])||(y[1]-x[1]));mArr[1].forEach(([b,c])=>q.push([-c,b,1]));
 let ans=0;const tree=[];const cand=()=>q.list().filter(p=>!chk[p[1]]).map(p=>ek(p[2],p[1]));
 const rows=[{c:['시작','-','-','0'],hl:{on:[1],eon:[],ecand:cand()},note:'check[1] = true, 1번의 간선을 q에 넣음'}];let k=1;
 while(q.size){const [nc,nx,fr]=q.pop();const cost=-nc,sk=chk[nx];if(!sk){chk[nx]=true;ans+=cost;tree.push(ek(fr,nx));mArr[nx].forEach(([b,c])=>{if(!chk[b])q.push([-c,b,nx])})}
  rows.push({c:[k++,`${cost} → ${nx}`,sk?'O':'X',String(ans)],hl:{on:range(1,n).filter(i=>chk[i]),eon:tree.slice(),ecur:sk?[]:[ek(fr,nx)],ebad:sk?[ek(fr,nx)]:[],ecand:cand(),cur:[nx]},note:sk?`${nx}번은 이미 트리 안 → continue`:`${fr}–${nx} (비용 ${cost}) 연결, answer = ${ans}`})}
 return{cols:['#','꺼낸 (비용 → 정점)','스킵?','answer'],fixed:1,rows,vis:{type:'graph',g:G},intro:'각 줄 = q에서 하나를 꺼낸 뒤. 비용이 같으면 pair 비교상 정점 번호가 큰 쪽이 먼저 나온다. 점선 = q에 들어 있는 후보 간선.',extra:[{label:'출력 answer',val:String(ans)}]}},

kruskal(s){const G=GRAPHS[s.g],n=G.n,E=G.E.map(e=>e.slice()).sort((a,b)=>a[2]-b[2]);const par=range(0,n),rnk=Array(n+1).fill(0);
 const find=x=>par[x]===x?x:(par[x]=find(par[x]));const root=x=>{while(par[x]!==x)x=par[x];return x};
 let total=0,picked=0;const chosen=[];const rows=[];
 for(const [u,v,w] of E){const a=find(u),b=find(v);let ok=false;if(a!==b){let A=a,B=b;if(rnk[A]<rnk[B])[A,B]=[B,A];par[B]=A;if(rnk[A]===rnk[B])rnk[A]++;ok=true;total+=w;picked++;chosen.push(ek(u,v))}
  rows.push({c:[rows.length+1,`${u}-${v}`,String(w),String(a),String(b),ok?'O':'X',String(total)],hl:{eon:chosen.slice(),ecur:ok?[ek(u,v)]:[],ebad:ok?[]:[ek(u,v)],tags:Object.fromEntries(range(1,n).map(i=>[i,'루트 '+root(i)])),cur:[u,v]},note:ok?`루트 ${a} ≠ ${b} → 합침, picked = ${picked}`+(picked===n-1?' = V−1 → break':''):`루트가 둘 다 ${a} → 사이클, 버림`});
  if(picked===n-1)break}
 return{cols:['#','간선','w','find(u)','find(v)','선택?','total'],fixed:3,rows,vis:{type:'graph',g:G},intro:'간선을 w 오름차순으로 정렬한 순서대로 본다. find(u), find(v) = unite 안에서 찾은 루트 (합치기 전).',extra:[{label:'출력 total',val:String(total)}]}},

heap(s){const h=[0];let hn=0;const mx=s.max,better=(a,b)=>mx?a>b:a<b;const rows=[];let K=0;
 for(const x of s.ops){let out='';const touch=new Set();
  if(x===0){if(hn===0)out='0';else{out=String(h[1]);h[1]=h[hn];h[hn--]=0;let i=1;touch.add(1);while(i*2<=hn){let c=i*2;if(c+1<=hn&&better(h[c+1],h[c]))c++;if(!better(h[c],h[i]))break;[h[i],h[c]]=[h[c],h[i]];touch.add(c);i=c}}}
  else{h[++hn]=x;touch.add(hn);for(let i=hn;i>1;i=Math.floor(i/2)){if(better(h[i],h[Math.floor(i/2)])){const p=Math.floor(i/2);[h[p],h[i]]=[h[i],h[p]];touch.add(p)}else break}}
  K=Math.max(K,hn);rows.push({arr:h.slice(1,hn+1),out,x,touch:[...touch]})}
 return{cols:['#','x',...range(1,K).map(i=>'heap['+i+']'),'출력'],fixed:2,
  rows:rows.map((r,i)=>({c:[i+1,String(r.x),...range(1,K).map(j=>j<=r.arr.length?String(r.arr[j-1]):''),r.out],hl:{arr:r.arr,touch:r.touch},note:r.x===0?(r.out==='0'&&!r.arr.length&&r.touch.length===0?'비어 있어서 0 출력':`pop → ${r.out} 출력, 마지막 원소를 루트로 올려 내림`):`push(${r.x}) → 맨 끝에 넣고 올림`})),
  vis:{type:'heap'},intro:`입력 x를 차례로 처리 (0이면 pop). 각 줄 = 처리 후 heap[1..hn]. hn보다 뒤 칸은 비워 두기. (예시 입력)`}},

uf(s){const n=s.n,par=range(0,n);const find=x=>par[x]===x?x:(par[x]=find(par[x]));
 const rows=[{c:['초기','-',...range(1,n).map(String),''],hl:{par:par.slice()},note:'parent[i] = i'}];
 s.ops.forEach(([op,a,b],i)=>{let out='',note;const before=par.slice();
  if(op===0){const A=find(a),B=find(b);if(A!==B)par[B]=A;note=A!==B?`union(${a}, ${b}): 루트 ${A}, ${B} → parent[${B}] = ${A}`:`union(${a}, ${b}): 루트가 같아 그대로`}
  else{const A=find(a),B=find(b);out=A===B?'YES':'NO';note=`find(${a}) = ${A}, find(${b}) = ${B} → ${out}`}
  const comp=range(1,n).filter(j=>before[j]!==par[j]&&before[j]!==j);
  if(comp.length)note+=` · 경로 압축: ${comp.map(j=>`parent[${j}] ${before[j]} → ${par[j]}`).join(', ')}`;
  rows.push({c:[i+1,`${op} ${a} ${b}`,...range(1,n).map(j=>String(par[j])),out],hl:{par:par.slice(),cur:[a,b]},note})});
 return{cols:['#','op a b',...range(1,n).map(i=>'p['+i+']'),'출력'],fixed:2,rows,vis:{type:'forest',n},intro:'각 줄 = 연산 후 parent 배열. find는 루트를 찾고 돌아오면서 지나온 칸의 parent를 루트로 바꾼다(경로 압축). 이 예제에서는 5번(1 6 3)과 9번(1 2 1)에서 검사만 했는데도 parent가 바뀐다.'}},

virus(s){const n=s.n,par=range(0,n);const find=x=>par[x]===x?x:(par[x]=find(par[x]));
 const rows=[{c:['초기','-',...range(1,n).map(String)],hl:{par:par.slice()},note:'parent[i] = i'}];
 s.ed.forEach(([a,b],i)=>{const A=find(a),B=find(b);if(A!==B)par[B]=A;rows.push({c:[i+1,`${a} ${b}`,...range(1,n).map(j=>String(par[j]))],hl:{par:par.slice(),cur:[a,b]},note:`union_set(${a}, ${b}): 루트 ${A}, ${B}`})});
 let cnt=0;for(let i=2;i<=n;i++)if(find(i)===find(1))cnt++;
 rows.push({c:['세기','find',...range(1,n).map(j=>String(par[j]))],hl:{par:par.slice()},note:'i = 2..n에서 find(i) == find(1)인지 확인 (이때도 경로 압축)'});
 return{cols:['#','연결 a b',...range(1,n).map(i=>'p['+i+']')],fixed:2,rows,vis:{type:'forest',n},intro:'컴퓨터 7대, 연결 6쌍. 각 줄 = union_set 후 parent 배열.',extra:[{label:'출력 cnt',val:String(cnt)}]}},

topo(s){const G=GRAPHS[s.g],n=s.n,a={},ind=Array(n+1).fill(0);for(let i=1;i<=n;i++)a[i]=[];s.ed.forEach(([x,y])=>{a[x].push(y);ind[y]++});
 const q=[];const take=()=>{if(s.pq){q.sort((x,y)=>x-y);return q.shift()}return q.shift()};const qs=()=>(s.pq?q.slice().sort((x,y)=>x-y):q).join(' ');
 for(let i=1;i<=n;i++)if(ind[i]===0)q.push(i);const done=[];
 const tg=()=>Object.fromEntries(range(1,n).map(i=>[i,'ind '+ind[i]]));
 const rows=[{c:['초기','-',...range(1,n).map(i=>String(ind[i])),qs()],hl:{tags:tg()},note:'진입 차수 0인 정점을 넣는다'}];
 for(let k=0;k<n;k++){const x=take();done.push(x);const ec=[];a[x].forEach(y=>{ind[y]--;ec.push(ek(x,y));if(ind[y]===0)q.push(y)});
  rows.push({c:[k+1,String(x),...range(1,n).map(i=>String(ind[i])),qs()],hl:{cur:[x],on:done.slice(),ecur:ec,tags:tg()},note:`${x} 출력`+(a[x].length?`, ${a[x].join(', ')}의 ind −1`:'')})}
 return{cols:['#','꺼낸 x',...range(1,n).map(i=>'ind['+i+']'),s.pq?'PQ (작은 번호부터)':'큐 (앞 → 뒤)'],fixed:1,rows,vis:{type:'graph',g:G},intro:`간선: ${s.ed.map(e=>e.join('→')).join(', ')}. 각 줄 = 하나 꺼내 처리한 뒤의 ind와 ${s.pq?'PQ':'큐'} 내용.`,extra:[{label:'출력 순서',val:done.join(' ')}]}},

work(s){const G=GRAPHS[s.g],n=s.work.length,W=[0,...s.work],a={},ind=Array(n+1).fill(0),d=Array(n+1).fill(0);for(let i=1;i<=n;i++)a[i]=[];
 s.pre.forEach((ps,i)=>ps.forEach(x=>{a[x].push(i+1);ind[i+1]++}));const q=[];for(let i=1;i<=n;i++){if(ind[i]===0)q.push(i);d[i]=W[i]}
 const tg=()=>Object.fromEntries(range(1,n).map(i=>[i,'d '+d[i]]));const done=[];
 const rows=[{c:['초기','-',...range(1,n).map(i=>String(d[i])),q.join(' ')],hl:{tags:tg()},note:'d[i] = work[i] (모든 i), ind 0인 작업 → 큐'}];
 for(let k=0;k<n;k++){const x=q.shift();done.push(x);const ec=[];a[x].forEach(y=>{ind[y]--;if(d[y]<d[x]+W[y])d[y]=d[x]+W[y];ec.push(ek(x,y));if(ind[y]===0)q.push(y)});
  rows.push({c:[k+1,String(x),...range(1,n).map(i=>String(d[i])),q.join(' ')],hl:{cur:[x],on:done.slice(),ecur:ec,tags:tg()},note:`${x} 완료(시각 ${d[x]}) → 후속 ${a[x].join(', ')||'없음'} 갱신`})}
 const lab={};range(1,n).forEach(i=>lab[i]=i+' ('+W[i]+')');
 return{cols:['#','꺼낸 x',...range(1,n).map(i=>'d['+i+']'),'큐'],fixed:1,rows,vis:{type:'graph',g:G,labels:lab},intro:'작업 7개, 괄호 = 걸리는 시간. 각 줄 = 하나 꺼내 처리한 뒤의 d와 큐.',extra:[{label:'출력 ans = max d[i]',val:String(Math.max(...d.slice(1)))}]}},

bf(s,pi){const P0=s.presets[pi||0],n=P0.n;let E;
 if(s.worm){E=[];P0.road.forEach(([a,b,t])=>{E.push([a,b,t]);E.push([b,a,t])});P0.worm.forEach(([a,b,t])=>E.push([a,b,-t]))}else E=P0.E;
 const G={dir:true,n,pos:s.pos,E:s.worm?[...P0.road.map(e=>[e[0],e[1],e[2],'road']),...P0.worm.map(e=>[e[0],e[1],-e[2],'worm'])]:E};
 const dist=Array(n+1).fill(s.worm?0:BIG);if(!s.worm)dist[1]=0;let neg=false;
 const tg=()=>Object.fromEntries(range(1,n).map(i=>[i,F(dist[i])]));
 const rows=[{c:['초기',...range(1,n).map(i=>F(dist[i])),'-'],hl:{tags:tg()},note:s.worm?'dist 전부 0':'dist[1] = 0, 나머지 INF'}];
 for(let i=1;i<=n;i++){let upd=false;const ec=[];
  for(const [x,y,z] of E){if((s.worm||dist[x]<BIG)&&dist[y]>dist[x]+z){dist[y]=dist[x]+z;upd=true;ec.push(ek(x,y));if(i===n)neg=true}}
  rows.push({c:[i,...range(1,n).map(j=>F(dist[j])),upd?'O':'X'],hl:{tags:tg(),ecur:ec},note:`라운드 ${i}: `+(upd?'갱신 '+ec.map(e=>e.replace('-','→')).join(', '):'갱신 없음')+(i===n&&upd?' → n번째에도 갱신 = 음수 사이클!':'')});
  if(s.worm&&!upd)break}
 let ans;if(s.worm)ans=neg?'YES':'NO';else ans=neg?'-1':range(2,n).map(i=>dist[i]>=BIG?'-1':String(dist[i])).join(' ');
 return{cols:['라운드 i',...range(1,n).map(i=>'dist['+i+']'),'갱신?'],fixed:1,rows,vis:{type:'graph',g:G},intro:(s.worm?'도로는 실선(양방향), 웜홀은 점선(한 방향, −T). ':'')+'각 줄 = 라운드 i에서 간선을 입력 순서대로 모두 본 뒤의 dist. 같은 라운드 안에서 바뀐 값이 바로 다음 간선에 쓰인다.',extra:[{label:s.worm?'출력 (YES/NO)':'출력 (공백 구분)',val:ans}]}},

maze(s){const R=s.grid.length,C=s.grid[0].length,arr=s.grid.map(r=>[...r].map(Number)),dist=arr.map(r=>r.map(()=>0)),order=[];
 const dx=[1,-1,0,0],dy=[0,0,1,-1];const q=[[0,0]];dist[0][0]=1;order.push([0,0,1]);
 while(q.length){const [x,y]=q.shift();for(let i=0;i<4;i++){const nx=x+dx[i],ny=y+dy[i];if(nx<0||nx>=R||ny<0||ny>=C)continue;if(!arr[nx][ny]||dist[nx][ny])continue;dist[nx][ny]=dist[x][y]+1;order.push([nx,ny,dist[nx][ny]]);q.push([nx,ny])}}
 return{grid:{R,C,wall:arr.map(r=>r.map(v=>!v)),ans:dist.map(r=>r.map(v=>v?String(v):'')),given:[[0,0]],order},intro:'흰 칸 = 지나갈 수 있는 칸, 검은 칸 = 벽. 각 칸에 dist 값을 채워 보자. 시작 칸 (1,1)은 1.',extra:[{label:'출력 dist[a][b]',val:String(dist[R-1][C-1])}]}},

label(s){const R=s.grid.length,C=s.grid[0].length,a=s.grid.map(r=>[...r].map(Number)),lab=a.map(r=>r.map(()=>0)),order=[],sizes=[];
 const D=s.dirs===8?[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]:[[-1,0],[1,0],[0,-1],[0,1]];let k=0;
 for(let i=0;i<R;i++)for(let j=0;j<C;j++)if(a[i][j]&&!lab[i][j]){k++;let cnt=1;const q=[[i,j]];lab[i][j]=k;order.push([i,j,k]);
  while(q.length){const [x,y]=q.shift();for(const [ddx,ddy] of D){const nx=x+ddx,ny=y+ddy;if(nx<0||nx>=R||ny<0||ny>=C)continue;if(!a[nx][ny]||lab[nx][ny])continue;lab[nx][ny]=k;order.push([nx,ny,k]);q.push([nx,ny]);cnt++}}sizes.push(cnt)}
 const ex=[{label:s.sizes?'단지 수':'섬의 개수',val:String(k)}];if(s.sizes)ex.push({label:'크기 오름차순 (공백 구분)',val:sizes.slice().sort((x,y)=>x-y).join(' ')});
 return{grid:{R,C,wall:a.map(r=>r.map(v=>!v)),ans:lab.map(r=>r.map(v=>v?String(v):'')),given:[],order},intro:(s.dirs===8?'대각선까지 8방향으로 이어지면 같은 섬. ':'상하좌우로 이어지면 같은 단지. ')+'왼쪽 위부터 훑으며 발견한 순서대로 번호(1, 2, 3…)를 칸에 적어 보자. 검은 칸 = 0.',extra:ex}}
};
