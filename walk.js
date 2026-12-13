// 코드 따라 실행: 코드 한 줄(또는 한 묶음)씩 실제 값을 넣어 따라간다.
// 결과: {vis, steps:[{L:[줄 번호(1부터)], ph, say:[[코드, 값 대입, 참/거짓?]], note, hl, A:[[이름, 시작 인덱스, 값들, {x, y}]], Q:[[이름, 항목들]], V:[[이름, 값]]}]}
/* 숫자 뒤 조사: 1을 / 2를, 3은 / 4는, 6이 / 9가, 3으로 / 1로 (숫자 끝자리 읽는 소리 기준) */
const JOSA=t=>typeof t!=='string'?t:t.replace(/(\d)(은|는|이|가|을|를|과|와|으로|로)(?![가-힣])/g,(m,d,j)=>{const b='0136 78'.includes(d)&&d!==' ',r='178'.includes(d);
 const pair={은:['은','는'],는:['은','는'],이:['이','가'],가:['이','가'],을:['을','를'],를:['을','를'],과:['과','와'],와:['과','와']};
 if(j==='로'||j==='으로')return d+(b&&!r?'으로':'로');return d+pair[j][b?0:1]});
const WALK=(()=>{
const mk=vis=>{const steps=[];return{vis,steps,add(o){steps.push(o)}}};
const TF=b=>b?'T':'F';
const W={};

/* 다익스트라 (배열, O(V²)) */
W.dijA=s=>{const G=GRAPHS[s.g],n=G.n,adj=adjOf(G),dist=Array(n+1).fill(BIG),chk=Array(n+1).fill(false),R=mk({type:'graph',g:G});
 const tags=()=>Object.fromEntries(range(1,n).map(i=>[i,F(dist[i])])),done=()=>range(1,n).filter(i=>chk[i]);
 const st=(x,y)=>({A:[['dist',1,range(1,n).map(i=>F(dist[i])),{x,y}],['check',1,range(1,n).map(i=>TF(chk[i])),{x}]]});
 dist[s.s]=0;
 R.add({L:[31,32,34],ph:'초기화',say:[['dist[i] = inf',`1~${n}번 모두 ∞`],['dist[start] = 0',`dist[${s.s}] = 0`]],note:`출발점 ${s.s}만 거리 0. 나머지는 아직 모른다(∞).`,hl:{tags:tags(),cur:[s.s]},...st(s.s)});
 for(let k=0;k<n-1;k++){let m=BIG+1,x=-1;for(let i=1;i<=n;i++)if(!chk[i]&&m>dist[i]){m=dist[i];x=i}
  if(x===-1){R.add({L:[47,48],ph:'종료',say:[['x == -1','true → break',true]],note:'더 고를 정점이 없다.',hl:{tags:tags(),on:done()},...st()});break}
  const cand=range(1,n).filter(i=>!chk[i]);
  R.add({L:[40,41,42,43],ph:`k = ${k} · 가장 가까운 정점 고르기`,say:[['check[i] == false && m > dist[i]','후보 '+cand.map(i=>`${i}:${F(dist[i])}`).join(', ')],['x = i',`dist가 가장 작은 x = ${x} (${F(dist[x])})`]],note:`아직 확정 안 된 정점 중 dist가 가장 작은 ${x}를 고른다.`,hl:{tags:tags(),cur:[x],on:done()},...st(x)});
  chk[x]=true;
  R.add({L:[50],ph:`k = ${k} · 확정`,say:[['check[x] = true',`check[${x}] = true`]],note:`${x}까지의 최단 거리 ${F(dist[x])} 확정. 이제 ${x}에서 나가는 간선을 하나씩 본다.`,hl:{tags:tags(),cur:[x],on:done()},...st(x)});
  if(!adj[x].length)R.add({L:[52],ph:`k = ${k} · 이웃 없음`,say:[['a[x].size()',`a[${x}]가 비어 있다 → 반복 없음`]],note:`${x}에서 나가는 간선이 없다.`,hl:{tags:tags(),cur:[x],on:done()},...st(x)});
  adj[x].forEach(([y,w])=>{const b=dist[y],c=dist[x]+w,ok=b>c;if(ok)dist[y]=c;
   R.add({L:ok?[52,53,55,56]:[52,53,55],ph:`k = ${k} · ${x}→${y} 완화`,say:[['int y = a[x][i].to',`y = ${y}, cost = ${w}`],['dist[y] > dist[x] + cost',`${F(b)} > ${dist[x]} + ${w} = ${c}`,ok],...(ok?[['dist[y] = dist[x] + cost',`dist[${y}] = ${c}`]]:[])],note:ok?`${x}를 거쳐 가면 ${y}까지 ${c}. 더 짧으니 갱신한다.`:`${x}를 거쳐도 ${c}라서 지금 값 ${F(b)}보다 짧지 않다. 그대로.`,hl:{tags:tags(),cur:[x],tgt:[y],on:done(),ecur:[ek(x,y)]},...st(x,y)})})}
 R.add({L:[61],ph:'출력',say:[['cout << dist[end]',`dist[${s.e}] = ${F(dist[s.e])}`]],note:`${s.s} → ${s.e} 최소 비용은 ${F(dist[s.e])}.`,hl:{tags:tags(),on:done(),cur:[s.e]},...st(s.e)});
 return R};

/* N과 M (1) */
W.nm=s=>{const n=s.n,m=s.m,vis=Array(n).fill(false),vec=[],out=[],done=[],R=mk(SIMS.nm(s).vis),nodes=R.vis.nodes;let cid=0;
 const path=id=>{const r=[];while(id>=0){r.push(id);id=nodes[id].p}return r};
 const st=i=>({A:[['arr',0,range(1,n).map(String),{x:i}],['visited',0,vis.map(TF),{x:i}]],Q:[['vec',vec.map(String)],['출력된 줄',out.slice()]],V:[]});
 R.add({L:[41,42,43,45],ph:'시작',say:[['arr[i] = i+1',`arr = {${range(1,n).join(', ')}}`],['DFS(0)','아직 아무것도 안 고름 (cnt = 0)']],note:`1~${n} 중 ${m}개를 순서 있게, 중복 없이 고른다.`,hl:{node:0,path:[0],done:[]},...st()});
 (function dfs(par,cnt){
  if(cnt===m){out.push(vec.join(' '));done.push(par);R.add({L:[23,24,15,16],ph:`DFS(${cnt}) · 출력`,say:[['if (cnt == m)',`${cnt} == ${m}`,true],['Print()',`"${vec.join(' ')}" 출력`]],note:`${m}개를 다 골랐다 → 출력하고 return.`,hl:{node:par,path:path(par),done:done.slice()},...st()});return}
  for(let i=0;i<n;i++){
   if(vis[i]){R.add({L:[28,29],ph:`DFS(${cnt}) · i = ${i}`,say:[['if(visited[i]) continue',`visited[${i}] = true`,true]],note:`${i+1}은 이미 골랐다 → 건너뛴다.`,hl:{node:par,path:path(par),done:done.slice()},...st(i)});continue}
   const id=++cid;vis[i]=true;vec.push(i+1);
   R.add({L:[28,29,30,31,32],ph:`DFS(${cnt}) · i = ${i}`,say:[['if(visited[i]) continue',`visited[${i}] = false`,false],['visited[i] = true; vec.push_back(arr[i])',`vec = [${vec.join(', ')}]`],['DFS(cnt+1)',`DFS(${cnt+1}) 호출`]],note:`${i+1}을 고르고 한 칸 깊이 들어간다.`,hl:{node:id,path:path(id),done:done.slice()},...st(i)});
   dfs(id,cnt+1);vec.pop();vis[i]=false;
   R.add({L:[33,34],ph:`DFS(${cnt}) · 되돌리기`,say:[['vec.pop_back(); visited[i] = false',`vec = [${vec.join(', ')}], visited[${i}] = false`]],note:`돌아왔다 → ${i+1}을 빼고 원래대로. 다음 i로.`,hl:{node:par,path:path(par),done:done.slice()},...st(i)})}})(0,0);
 return R};

/* N-Queen */
W.queen=s=>{const n=s.n,qc=Array(n).fill(0),R=mk({type:'board',n});let cnt=0,stop=false;
 const st=r=>({A:[['queen_col',0,range(0,n-1).map(i=>String(qc[i])),{x:r}]],V:[['cnt',String(cnt)]]});
 R.add({L:[45,46],ph:'시작',say:[['nqueen(0)','0행부터 한 행에 하나씩']],note:`${n}×${n} 판에 퀸 ${n}개를 서로 공격 못 하게 놓는다. queen_col은 전역 배열이라 처음엔 모두 0이다. promising(row)는 row보다 위쪽 칸만 보므로 아래쪽에 남은 값은 상관없다.`,hl:{qc:[]},...st(-1)});
 (function nq(r){if(stop)return;
  if(r===n){cnt++;stop=true;R.add({L:[23,25],ph:`nqueen(${r})`,say:[['if (row == n)',`${r} == ${n}`,true],['cnt++',`cnt = ${cnt}`]],note:'모든 행에 놓았다 → 해 하나 완성! (실제 코드는 여기서 돌아가 다른 해도 계속 찾는다)',hl:{qc:qc.slice()},...st(n-1)});return}
  for(let c=0;c<n&&!stop;c++){qc[r]=c;let bad=-1;for(let i=0;i<r;i++)if(qc[r]===qc[i]||r-i===Math.abs(qc[r]-qc[i])){bad=i;break}
   const ok=bad<0,why=ok?(r?`위 ${r}개 퀸과 열·대각선이 안 겹침`:'위에 퀸이 없음'):qc[r]===qc[bad]?`${bad}행 퀸과 같은 열 ${c}`:`${bad}행 퀸과 대각선 (|${c}−${qc[bad]}| = ${r}−${bad})`;
   R.add({L:ok?[29,31,33,11,13,18,35]:[29,31,33,11,13,14],ph:`nqueen(${r}) · col = ${c}`,say:[['queen_col[row] = col',`queen_col[${r}] = ${c}`],['promising(row)',why,ok],...(ok?[['nqueen(row + 1)',`nqueen(${r+1}) 호출`]]:[])],note:ok?`(${r}, ${c})에 놓아도 안전 → 다음 행으로.`:`(${r}, ${c})는 공격받는다 → 가지치기, 다음 열을 본다.`,hl:{qc:qc.slice(0,r+1),cur:[r,c],ok},...st(r)});
   if(ok)nq(r+1)}
  if(!stop&&r>0)R.add({L:[29,37,38],ph:`nqueen(${r}) 끝`,say:[['for (col …) 끝',`${r}행에 놓을 칸이 없다 → return`]],note:`${r}행 어디에도 못 놓는다 → 되돌아가서 ${r-1}행의 퀸을 다음 열로 옮긴다. queen_col[${r}]에는 마지막으로 넣은 ${n-1}이 그대로 남지만, 다음에 이 행에 올 때 덮어쓰므로 지울 필요가 없다.`,hl:{qc:qc.slice(0,r)},...st(r-1)})})(0);
 return R};

/* 트리 순회 */
W.trav=()=>{const T={A:['B','C'],B:['D','.'],C:['E','F'],D:['.','.'],E:['.','.'],F:['.','G'],G:['.','.']},R=mk({type:'btree',T});
 const FN={pre:['preorder',8,11,49,'나 → 왼쪽 → 오른쪽'],in:['inorder',17,22,52,'왼쪽 → 나 → 오른쪽'],post:['postorder',26,32,55,'왼쪽 → 오른쪽 → 나']};
 const lc=Object.keys(T).map(k=>T[k][0]),rc=Object.keys(T).map(k=>T[k][1]);
 R.add({L:[43,45,46],ph:'입력',say:[['leftChild[node-\'A\'] = left',Object.keys(T).map(k=>`${k}:${T[k][0]}`).join(' ')],['rightChild[node-\'A\'] = right',Object.keys(T).map(k=>`${k}:${T[k][1]}`).join(' ')]],note:'각 노드의 왼쪽·오른쪽 자식을 저장한다. \'.\'은 자식 없음.',hl:{order:[]},Q:[['호출 스택',[]],['출력',[]]],A:[]});
 for(const k of['pre','in','post']){const [fn,def,cl,call,rule]=FN[k],out=[],stack=[];
  R.add({L:[call],ph:`${fn} 시작`,say:[[`${fn}('A')`,rule]],note:`${fn}: ${rule} 순서로 출력한다.`,hl:{order:[]},Q:[['호출 스택',[]],['출력',[]]],A:[]});
  const go=x=>{if(x==='.')return;stack.push(x);if(k==='pre')emit(x);go(T[x][0]);if(k==='in')emit(x);go(T[x][1]);if(k==='post')emit(x);stack.pop()};
  const emit=x=>{out.push(x);const kids=T[x].filter(c=>c!=='.');
   R.add({L:[def,cl],ph:`${fn}('${x}')`,say:[[`${fn}('${x}')`,`호출 스택 ${stack.join(' → ')}`],['cout << node',`출력 "${out.join('')}"`]],note:k==='pre'?`${x}에 도착하자마자 출력 → 그다음 왼쪽 ${T[x][0]==='.'?'(없음)':T[x][0]}.`:k==='in'?`${x}의 왼쪽을 다 돌고 온 뒤 출력 → 그다음 오른쪽 ${T[x][1]==='.'?'(없음)':T[x][1]}.`:`${x}의 자식${kids.length?' '+kids.join(', '):''}을 다 출력한 뒤에야 ${x} 출력.`,hl:{order:out.slice(),cur:x},Q:[['호출 스택',stack.slice()],['출력',out.slice()]],A:[]})};
  go('A')}
 return R};

/* 프림 */
W.prim=s=>{const G=GRAPHS[s.g],n=G.n,mArr={},R=mk({type:'graph',g:G});for(let i=1;i<=n;i++)mArr[i]=[];G.E.forEach(([a,b,c])=>{mArr[a].push([b,c]);mArr[b].push([a,c])});
 const chk=Array(n+1).fill(false),q=PQ((x,y)=>(y[0]-x[0])||(y[1]-x[1])),tree=[];let ans=0;
 const cand=()=>q.list().filter(p=>!chk[p[1]]).map(p=>ek(p[2],p[1]));
 const base=()=>({on:range(1,n).filter(i=>chk[i]),eon:tree.slice(),ecand:cand()});
 const st=x=>({A:[['check',1,range(1,n).map(i=>TF(chk[i])),{x}]],Q:[['q (싼 간선이 앞)',q.list().map(p=>`${-p[0]}→${p[1]}`)]],V:[['answer',String(ans)]]});
 chk[1]=true;mArr[1].forEach(([b,c])=>q.push([-c,b,1]));
 R.add({L:[10,13,14],ph:'시작',say:[['check[1] = true','1번 정점부터 트리에 넣는다'],['q.push({-p.second, p.first})',mArr[1].map(([b,c])=>`비용 ${c}→${b}`).join(', ')]],note:'비용에 −를 붙여 넣는다. priority_queue는 큰 값이 먼저라서, −비용이 크다 = 비용이 작다.',hl:{...base(),cur:[1]},...st(1)});
 while(q.size){const [nc,nx,fr]=q.pop(),cost=-nc;
  if(chk[nx]){R.add({L:[20,21,23,24,25],ph:`꺼내기 · 비용 ${cost} → ${nx}`,say:[['p = q.top(); q.pop()',`cost = ${cost}, next = ${nx}`],['if (check[next]) continue',`check[${nx}] = true`,true]],note:`${nx}는 이미 트리 안에 있다. 이 간선을 쓰면 사이클이 생기니 버린다.`,hl:{...base(),ebad:[ek(fr,nx)],cur:[nx]},...st(nx)});continue}
  chk[nx]=true;ans+=cost;tree.push(ek(fr,nx));
  R.add({L:[20,21,23,24,25,26,28],ph:`꺼내기 · 비용 ${cost} → ${nx}`,say:[['p = q.top(); q.pop()',`cost = ${cost}, next = ${nx}`],['if (check[next]) continue',`check[${nx}] = false`,false],['check[next] = true; answer += cost',`answer = ${ans}`]],note:`${fr}–${nx} 간선(비용 ${cost})으로 ${nx}를 트리에 붙인다.`,hl:{...base(),ecur:[ek(fr,nx)],cur:[nx]},...st(nx)});
  const pushed=[];mArr[nx].forEach(([b,c])=>{if(!chk[b]){q.push([-c,b,nx]);pushed.push(`${c}→${b}`)}});
  R.add({L:pushed.length?[30,31,32]:[30,31],ph:`${nx}의 간선 넣기`,say:[['for (auto p : mArr[next])',`${nx}의 이웃 ${mArr[nx].map(([b])=>b).join(', ')}`],['if (!check[p.first]) q.push(…)',pushed.length?pushed.join(', ')+' 넣음':'트리 밖 이웃이 없다',pushed.length>0]],note:'트리 밖으로 나가는 간선만 후보(점선)에 넣는다.',hl:{...base(),cur:[nx]},...st(nx)})}
 R.add({L:[19,37],ph:'출력',say:[['while (!q.empty())','q가 비었다 → 끝'],['cout << answer',String(ans)]],note:`MST 비용 = ${ans}.`,hl:{on:range(1,n),eon:tree.slice()},...st()});
 return R};

/* 크루스칼 */
W.kruskal=s=>{const G=GRAPHS[s.g],n=G.n,E=G.E.map(e=>e.slice()).sort((a,b)=>a[2]-b[2]),par=range(0,n),rnk=Array(n+1).fill(0),R=mk({type:'graph',g:G});
 const find=x=>par[x]===x?x:(par[x]=find(par[x])),root=x=>{while(par[x]!==x)x=par[x];return x};let total=0,picked=0;const chosen=[];
 const tags=()=>Object.fromEntries(range(1,n).map(i=>[i,'루트 '+root(i)]));
 const st=(x,y)=>({A:[['parent',1,range(1,n).map(i=>String(par[i])),{x,y}],['rnk',1,range(1,n).map(i=>String(rnk[i])),{x,y}]],V:[['total',String(total)],['picked',String(picked)]]});
 R.add({L:[55],ph:'정렬',say:[['sort(edges.begin(), edges.end())',E.map(e=>`${e[0]}-${e[1]}(${e[2]})`).join(' ')]],note:'operator< 덕분에 간선이 비용 오름차순으로 정렬된다. 이 순서대로 하나씩 본다.',hl:{tags:tags()},...st()});
 R.add({L:[57,17,18],ph:'UnionFind uf(V)',say:[['iota(parent…, 0)',`parent[i] = i (1~${n})`]],note:'처음엔 모든 정점이 혼자 = 자기 자신이 루트.',hl:{tags:tags()},...st()});
 for(const [u,v,w] of E){const a=find(u),b=find(v);
  if(a===b){R.add({L:[62,63,27,28,30],ph:`간선 ${u}-${v} (${w})`,say:[['a = find(a); b = find(b)',`find(${u}) = ${a}, find(${v}) = ${b}`],['if (a == b) return false',`${a} == ${b}`,true]],note:`${u}와 ${v}는 이미 같은 집합이다. 이 간선을 넣으면 사이클 → 버린다.`,hl:{tags:tags(),eon:chosen.slice(),ebad:[ek(u,v)],cur:[u,v]},...st(u,v)});continue}
  let A=a,B=b;const sw=rnk[A]<rnk[B];if(sw)[A,B]=[B,A];par[B]=A;const inc=rnk[A]===rnk[B];if(inc)rnk[A]++;total+=w;picked++;chosen.push(ek(u,v));
  R.add({L:[62,63,27,28,30,32,34,36,64,65],ph:`간선 ${u}-${v} (${w})`,say:[['a = find(a); b = find(b)',`find(${u}) = ${a}, find(${v}) = ${b}`],['if (a == b) return false',`${a} == ${b}`,false],['parent[b] = a',`parent[${B}] = ${A}`+(sw?' (rnk가 작은 쪽을 아래로 swap)':'')+(inc?`, rnk[${A}]++`:'')],['total += e.w; picked++',`total = ${total}, picked = ${picked}`]],note:`루트가 달라서 합친다. 간선 ${u}-${v}를 MST에 넣는다.`,hl:{tags:tags(),eon:chosen.slice(),ecur:[ek(u,v)],cur:[u,v]},...st(B,A)});
  if(picked===n-1){R.add({L:[67],ph:'중단',say:[['if (picked == V - 1) break',`${picked} == ${n-1}`,true]],note:`간선 V−1 = ${n-1}개를 골랐다 → 트리 완성, 나머지 간선은 볼 필요 없다.`,hl:{tags:tags(),eon:chosen.slice()},...st()});break}}
 R.add({L:[71],ph:'출력',say:[['cout << total',String(total)]],note:`MST 비용 = ${total}.`,hl:{tags:tags(),eon:chosen.slice(),on:range(1,n)},...st()});
 return R};

/* 유니온 파인드 공통 */
const ufFind=par=>{const f=x=>par[x]===x?x:(par[x]=f(par[x]));return f};
W.uf=s=>{const n=s.n,par=range(0,n),find=ufFind(par),R=mk({type:'forest',n}),out=[];
 const st=(x,y)=>({A:[['parent',1,range(1,n).map(i=>String(par[i])),{x,y}]],Q:[['출력',out.slice()]],V:[]});
 R.add({L:[27,28],ph:'초기화',say:[['parent[i] = i',`0~${n} 모두 자기 자신`]],note:'처음엔 모두 따로따로. 각자가 자기 집합의 루트다.',hl:{par:par.slice()},...st()});
 s.ops.forEach(([op,a,b],k)=>{const before=par.slice();
  if(op===0){const A=find(a),B=find(b),go=A!==B;if(go)par[B]=A;const pc=range(1,n).filter(i=>i!==B&&before[i]!==par[i]);
   R.add({L:go?[33,35,36,14,15,17,18]:[33,35,36,14,15,17],ph:`연산 ${k+1} · 0 ${a} ${b}`,say:[['cin >> op >> a >> b',`op = 0 → 합치기`],['a = find(a); b = find(b)',`루트 ${A}, ${B}`],['if(a != b) parent[b] = a',go?`parent[${B}] = ${A}`:`${A} == ${B} → 이미 같은 집합`,go]],note:(go?`${b} 쪽 루트 ${B}를 ${a} 쪽 루트 ${A} 밑에 붙인다.`:'이미 같은 집합이라 아무것도 안 한다.')+(pc.length?` (find의 경로 압축으로 parent[${pc.join('], parent[')}]도 루트를 바로 가리키게 됨)`:''),hl:{par:par.slice(),cur:[a,b]},...st(B,A)})}
  else{const fa=find(a),fb=find(b),eq=fa===fb;out.push(eq?'YES':'NO');const pc=range(1,n).filter(i=>before[i]!==par[i]);
   R.add({L:[33,35,39,...(pc.length?[10]:[]),eq?40:43],ph:`연산 ${k+1} · 1 ${a} ${b}`,say:[['cin >> op >> a >> b','op = 1 → 같은 집합인지 검사'],['if(find(a) == find(b))',`${fa} == ${fb}`,eq],...(pc.length?[['return parent[x] = find(parent[x])',pc.map(i=>`parent[${i}]: ${before[i]} → ${par[i]}`).join(', ')]]:[]),['cout',eq?'YES':'NO']],note:`${a}의 루트 ${fa}, ${b}의 루트 ${fb} → ${eq?'같은 집합':'다른 집합'}.`+(pc.length?` 검사만 했는데도 find가 루트를 찾고 돌아오면서 ${pc.map(i=>`parent[${i}]를 ${before[i]}에서 ${par[i]}로`).join(', ')} 바꿨다 (경로 압축).`:''),hl:{par:par.slice(),cur:[a,b]},...st(a,b)})}});
 return R};

W.virus=s=>{const n=s.n,par=range(0,n),find=ufFind(par),R=mk({type:'forest',n});let cnt=0;
 const st=(x,y)=>({A:[['parent',1,range(1,n).map(i=>String(par[i])),{x,y}]],V:[['cnt',String(cnt)]]});
 R.add({L:[27,28],ph:'초기화',say:[['parent[i] = i',`1~${n}번 컴퓨터 모두 혼자`]],note:'연결된 컴퓨터끼리 한 집합으로 묶어 갈 것이다.',hl:{par:par.slice()},...st()});
 s.ed.forEach(([a,b],k)=>{const A=find(a),B=find(b),go=A!==B;if(go)par[B]=A;
  R.add({L:[33,35,14,15,17,...(go?[18]:[])],ph:`연결 ${k+1} · ${a}–${b}`,say:[['union_set(a, b)',`a = ${a}, b = ${b}`],['a = find(a); b = find(b)',`루트 ${A}, ${B}`],['if(a != b) parent[b] = a',go?`parent[${B}] = ${A}`:'이미 같은 집합',go]],note:go?`${b} 쪽 묶음을 ${a} 쪽 묶음 밑에 붙인다.`:'이미 연결된 사이라 그대로.',hl:{par:par.slice(),cur:[a,b]},...st(B,A)})});
 for(let i=2;i<=n;i++){const fi=find(i),f1=find(1),eq=fi===f1;if(eq)cnt++;
  R.add({L:eq?[40,41,42]:[40,41],ph:`세기 · i = ${i}`,say:[['if(find(i) == find(1))',`${fi} == ${f1}`,eq],...(eq?[['cnt++',`cnt = ${cnt}`]]:[])],note:eq?`${i}번은 1번과 같은 묶음 → 감염.`:`${i}번은 1번과 다른 묶음 → 안전.`,hl:{par:par.slice(),cur:[i,1]},...st(i,1)})}
 R.add({L:[46],ph:'출력',say:[['cout << cnt',String(cnt)]],note:`1번을 통해 감염되는 컴퓨터 ${cnt}대 (1번 자신은 빼고 센다).`,hl:{par:par.slice()},...st()});
 return R};

/* 위상 정렬 · 작업 */
W.work=s=>{const n=s.work.length,Wk=[0,...s.work],a={},ind=Array(n+1).fill(0),d=Array(n+1).fill(0),q=[],ord=[],R=mk(SIMS.work(s).vis);for(let i=1;i<=n;i++)a[i]=[];
 const tags=()=>Object.fromEntries(range(1,n).map(i=>[i,`ind ${ind[i]} · d ${d[i]}`]));
 const wk=Array(n+1).fill(0);const st=(x,y)=>({A:[['work',1,wk.slice(1).map(String),{x,y}],['ind',1,ind.slice(1).map(String),{x,y}],['d',1,d.slice(1).map(String),{x,y}]],Q:[['큐 q',q.map(String)],['꺼낸 순서',ord.map(String)]],V:[]});
 s.pre.forEach((ps,k)=>{const i=k+1;wk[i]=Wk[i];ps.forEach(x=>{a[x].push(i);ind[i]++});
  R.add({L:ps.length?[15,17,18,20,21,22]:[15,17],ph:`입력 · 작업 ${i}`,say:[['cin >> work[i] >> cnt',`work[${i}] = ${Wk[i]}, 선행 ${ps.length}개`],...(ps.length?[['a[x].push_back(i); ind[i]+=1',ps.map(x=>`${x}→${i}`).join(', ')+` · ind[${i}] = ${ind[i]}`]]:[])],note:ps.length?`작업 ${i}는 ${ps.join(', ')}가 끝나야 시작할 수 있다.`:`작업 ${i}는 기다릴 작업이 없다.`,hl:{tags:tags(),tgt:[i],ecur:ps.map(x=>ek(x,i))},...st(undefined,i)})});
 for(let i=1;i<=n;i++){if(ind[i]===0)q.push(i);d[i]=Wk[i]}
 R.add({L:[27,28,29,30],ph:'초기화',say:[['if (ind[i]==0) q.push(i)',`ind가 0인 ${q.join(', ')} → 큐`],['d[i]=work[i]','모든 i에 대해 (if 밖!)']],note:'d[i] = 작업 i가 끝나는 가장 이른 시각. 일단 자기 시간만 넣어 둔다.',hl:{tags:tags(),inq:q.slice()},...st()});
 for(let k=0;k<n;k++){const x=q.shift();ord.push(x);
  R.add({L:[33,34,35],ph:`k = ${k} · 꺼내기`,say:[['int x=q.front(); q.pop()',`x = ${x}`]],note:`작업 ${x}는 선행이 모두 끝났다 → 끝나는 시각 d[${x}] = ${d[x]} 확정.`,hl:{tags:tags(),cur:[x],on:ord.slice(0,-1),inq:q.slice()},...st(x)});
  for(const y of a[x]){const o=ind[y];ind[y]--;const b=d[y],c=d[x]+Wk[y],up=b<c;if(up)d[y]=c;const z=ind[y]===0;if(z)q.push(y);
   R.add({L:[36,37,38,39,...(up?[40]:[]),42,...(z?[43]:[])],ph:`k = ${k} · ${x}→${y}`,say:[['ind[y]-=1',`ind[${y}]: ${o} → ${ind[y]}`],['if(d[y]<d[x]+work[y])',`${b} < ${d[x]} + ${Wk[y]} = ${c}`,up],...(up?[['d[y]=d[x]+work[y]',`d[${y}] = ${c}`]]:[]),['if (ind[y]==0) q.push(y)',`${ind[y]} == 0`,z]],note:(up?`${x}가 끝난 뒤(${d[x]}) ${y}를 하면 ${c}에 끝난다 → d[${y}]를 ${c}로 늘린다.`:`${x}를 기다려도 ${c}라서 d[${y}] = ${b}가 그대로.`)+(z?` 선행이 다 끝나 ${y}를 큐에 넣는다.`:` ${y}는 아직 ${ind[y]}개를 더 기다린다.`),hl:{tags:tags(),cur:[x],tgt:[y],on:ord.slice(0,-1),inq:q.slice(),ecur:[ek(x,y)]},...st(x,y)})}}
 const ans=Math.max(...d.slice(1)),am=d.indexOf(ans);
 R.add({L:[47,48,49,51],ph:'출력',say:[['if (ans<d[i]) ans=d[i]',`d 최댓값 = d[${am}] = ${ans}`],['cout << ans',String(ans)]],note:`모든 작업이 끝나는 시각 = d의 최댓값 ${ans}.`,hl:{tags:tags(),on:ord.slice(),cur:[am]},...st(am)});
 return R};

/* 위상 정렬 (큐 / 우선순위 큐) */
W.topo=s=>{const G=GRAPHS[s.g],n=s.n,pq=!!s.pq,o=pq?1:0,a={},ind=Array(n+1).fill(0),q=[],out=[],R=mk({type:'graph',g:G});for(let i=1;i<=n;i++)a[i]=[];
 const qv=()=>pq?q.slice().sort((x,y)=>x-y):q.slice();
 const tags=()=>Object.fromEntries(range(1,n).map(i=>[i,'ind '+ind[i]]));
 const st=(x,y)=>({A:[['ind',1,ind.slice(1).map(String),{x,y}]],Q:[[pq?'PQ (작은 번호 먼저)':'큐 q (앞 → 뒤)',qv().map(String)],['출력',out.map(String)]],V:[]});
 s.ed.forEach(([x,y])=>{a[x].push(y);ind[y]++;R.add({L:[13,14,15],ph:`입력 · ${x} ${y}`,say:[['a[x].push_back(y); ind[y]+=1',`${x}→${y}, ind[${y}] = ${ind[y]}`]],note:`${x}가 ${y}보다 앞에 와야 한다.`,hl:{tags:tags(),ecur:[ek(x,y)],tgt:[y]},...st(undefined,y)})});
 for(let i=1;i<=n;i++)if(ind[i]===0)q.push(i);
 R.add({L:[19,20,21],ph:'초기화',say:[[pq?'if(ind[i]==0) q.push(-i)':'if(ind[i]==0) q.push(i)',`ind가 0인 ${q.join(', ')}`+(pq?' (−번호로 저장)':'')]],note:pq?'−번호로 넣으면 priority_queue에서 작은 번호가 먼저 나온다.':'앞에 와야 할 학생이 없는 학생부터 큐에.',hl:{tags:tags(),inq:q.slice()},...st()});
 for(let k=0;k<n;k++){let x;if(pq){q.sort((u,v)=>u-v);x=q.shift()}else x=q.shift();out.push(x);
  R.add({L:[24+o,25+o,26+o],ph:`k = ${k} · 꺼내기`,say:[[pq?'int x=-q.top(); q.pop()':'int x=q.front(); q.pop()',`x = ${x}`],['cout << x',`출력 "${out.join(' ')}"`]],note:pq?`지금 가능한 것 중 가장 작은 번호 ${x}를 푼다.`:`${x}를 줄에 세운다.`,hl:{tags:tags(),cur:[x],on:out.slice(0,-1),inq:q.slice()},...st(x)});
  for(const y of a[x]){const ov=ind[y];ind[y]--;const z=ind[y]===0;if(z)q.push(y);
   R.add({L:[27+o,28+o,29+o,30+o,...(z?[31+o]:[])],ph:`k = ${k} · ${x}→${y}`,say:[['ind[y]-=1',`ind[${y}]: ${ov} → ${ind[y]}`],[pq?'if(ind[y]==0) q.push(-y)':'if(ind[y]==0) q.push(y)',`${ind[y]} == 0`,z]],note:z?`${y}의 앞 사람이 모두 나갔다 → 큐에 넣는다.`:`${y}는 아직 ${ind[y]}명을 더 기다린다.`,hl:{tags:tags(),cur:[x],tgt:[y],on:out.slice(0,-1),inq:q.slice(),ecur:[ek(x,y)]},...st(x,y)})}}
 R.add({L:[33+o],ph:'끝',say:[['출력 순서',out.join(' ')]],note:'꺼낸 순서가 곧 위상 정렬 결과다.',hl:{tags:tags(),on:out.slice()},...st()});
 return R};

/* 벨만-포드 (타임머신 / 웜홀) */
W.bf=(s,pi)=>{const P0=s.presets[pi||0],n=P0.n,wm=!!s.worm,R=mk(SIMS.bf(s,pi).vis);let E;
 if(wm){E=[];P0.road.forEach(([a,b,t])=>{E.push([a,b,t]);E.push([b,a,t])});P0.worm.forEach(([a,b,t])=>E.push([a,b,-t]))}else E=P0.E;
 const dist=Array(n+1).fill(wm?0:BIG);if(!wm)dist[1]=0;let neg=false,round=0,upd=false;
 const tags=()=>Object.fromEntries(range(1,n).map(i=>[i,F(dist[i])]));
 const st=(x,y)=>({A:[['dist',1,range(1,n).map(i=>F(dist[i])),{x,y}]],V:[['라운드 i',round?String(round):'-'],[wm?'updated':'이번 라운드 갱신',round?(upd?'true':'false'):'-'],[wm?'negativeCycle':'negative_cycle',String(neg)]]});
 R.add({L:wm?[35]:[23,24,26],ph:'초기화',say:wm?[['vector<int> dist(N + 1, 0)','모든 정점 0 → 어디서 출발해도 된다']]:[['dist[i] = INF','모두 INF'],['dist[1] = 0','1번만 0']],note:wm?'음수 사이클이 어디 있든 찾으려고 모든 dist를 0으로 둔다.':'1번 도시에서 출발한다.',hl:{tags:tags()},...st()});
 for(let i=1;i<=n;i++){round=i;upd=false;
  for(let j=0;j<E.length;j++){const [x,y,z]=E[j],dx=dist[x],dy=dist[y],reach=wm||dx<BIG,c=dx+z,ok=reach&&dy>c;if(ok){dist[y]=c;upd=true;if(i===n)neg=true}
   const L=wm?[42,43,...(ok?[44,45]:[]),...(ok&&i===n?[46,47]:[])]:[31,32,33,34,36,...(ok?[37]:[]),...(ok&&i===n?[39,40]:[])];
   R.add({L,ph:`라운드 ${i} · 간선 ${j+1}/${E.length}`,say:[[wm?'for (auto e : edges)':'x = from, y = to, z = cost',`${x}→${y}, 비용 ${z}`],[wm?'dist[e.to] > dist[e.from] + e.cost':'dist[x] != INF && dist[y] > dist[x] + z',reach?`${F(dy)} > ${F(dx)} + ${z} = ${c}`:`dist[${x}] = INF → 아직 못 가는 곳`,ok],...(ok?[[wm?'dist[e.to] = dist[e.from] + e.cost':'dist[y] = dist[x] + z',`dist[${y}] = ${c}`]]:[]),...(ok&&i===n?[[wm?'if (i == N)':'if(i == n)',(wm?'N':'n')+'번째 라운드인데 또 줄었다 → 음수 사이클!',true]]:[])],
    note:!reach?`${x}에 아직 도달하지 못했으니 이 간선은 건너뛴다.`:ok?`${x}를 거치면 ${y}까지 ${c}로 더 짧다 → 갱신.`:`${x}를 거쳐도 짧아지지 않는다.`,hl:{tags:tags(),cur:[x],tgt:[y],ecur:[ek(x,y)]},...st(x,y)})}
  if(wm&&!upd){R.add({L:[52,53],ph:`라운드 ${i} 끝`,say:[['if (!updated) break','이번 라운드에 아무것도 안 바뀜',true]],note:'더 돌려도 그대로다 → 일찍 끝낸다. 음수 사이클 없음.',hl:{tags:tags()},...st()});break}
  if(!wm)R.add({L:[30],ph:`라운드 ${i} 끝`,say:[['for(int i=1; i<=n; i++)',i<n?`라운드 ${i+1}로`:'n번 다 돌았다']],note:i<n?'모든 간선을 한 번씩 봤다. 다시 처음 간선부터.':(neg?'n번째에도 갱신이 있었다 → 음수 사이클.':'n번째 라운드에서 갱신 없음 → 음수 사이클 없음.'),hl:{tags:tags()},...st()})}
 const ans=wm?(neg?'YES':'NO'):neg?'-1':range(2,n).map(i=>dist[i]>=BIG?'-1':String(dist[i])).join(' ');
 R.add({L:wm?[56]:neg?[45,46]:[49,50,51,52,53],ph:'출력',say:[['cout',ans]],note:wm?(neg?'시간이 줄어든 채 출발점으로 돌아올 수 있다 → YES.':'음수 사이클이 없다 → NO.'):(neg?'음수 사이클 → −1 하나만 출력.':'2~n번 도시까지의 최단 시간 (못 가면 −1).'),hl:{tags:tags()},...st()});
 return R};

return(p,pi)=>{const f=W[p.sim.t]||(typeof WALK_X!=="undefined"&&WALK_X[p.sim.t]);const R=f?f(p.sim,pi):null;
 if(R)R.steps.forEach(s=>{s.note=JOSA(s.note);s.ph=JOSA(s.ph);if(s.say)s.say=s.say.map(x=>{const y=x.slice();y[1]=JOSA(y[1]);return y})});return R};
})();
