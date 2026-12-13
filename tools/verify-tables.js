/* 실행 추적 표 검사기: 각 C++ 코드를 그대로 옮긴 독립 구현으로 기대 표를 만들고, 사이트의 표(SIMS)와 칸마다 비교한다.
   사이트 코드(sim.js / lgy.js)는 전혀 쓰지 않는다. */
global.window={};global.document={};const fs=require('fs');const D=require('path').join(__dirname,'..')+'/';
const load=f=>fs.readFileSync(D+f,'utf8');
eval(load('data.js')+';global.P=P;global.GRAPHS=GRAPHS');
eval(load('sim.js')+';global.SIMS=SIMS;global.range=range;global.ek=ek;global.F=F;global.BIG=BIG;global.PQ=PQ;global.adjOf=adjOf;');
eval(load('lgy.js'));
const R=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r};const INF='∞';const S=x=>x>=1e8?INF:String(x);
let fails=0,checked=0;
function cmp(id,label,exp,got){ // exp/got: 2차원 배열(문자열)
 const e=exp.map(r=>r.map(String)),g=got.map(r=>r.map(String));let bad=[];
 if(e.length!==g.length)bad.push(`줄 수 다름: 기대 ${e.length}, 표 ${g.length}`);
 for(let i=0;i<Math.min(e.length,g.length);i++){if(e[i].length!==g[i].length){bad.push(`${i}번 줄 칸 수 다름`);continue}
  for(let j=0;j<e[i].length;j++){checked++;if(e[i][j].trim()!==g[i][j].trim())bad.push(`${i}번 줄 ${j}칸: 기대 "${e[i][j]}" / 표 "${g[i][j]}"`)}}
 if(bad.length){fails++;console.log(`✗ ${id} ${label}\n   `+bad.slice(0,8).join('\n   '))}else console.log(`✓ ${id} ${label} (${e.length}줄)`)}
const rowsOf=sim=>sim.rows.map(r=>r.c);
const extraOf=sim=>(sim.extra||[]).map(x=>x.val);

/* 최소비용 구하기 (minc1.cpp 36~59줄) */
{const p=P.minc1,E=GRAPHS[p.sim.g].E,n=5,a={};R(1,n).forEach(i=>a[i]=[]);E.forEach(([x,y,z])=>a[x].push({to:y,cost:z}));
 const inf=1e9,dist=[],check=[];R(1,n).forEach(i=>dist[i]=inf);dist[p.sim.s]=0;const rows=[['초기','-',...R(1,n).map(i=>S(dist[i]))]];
 for(let k=0;k<n-1;k++){let m=inf+1,x=-1;for(let i=1;i<=n;i++)if(!check[i]&&m>dist[i]){m=dist[i];x=i}if(x===-1)break;check[x]=true;
  for(const e of a[x])if(dist[e.to]>dist[x]+e.cost)dist[e.to]=dist[x]+e.cost;rows.push([k,x,...R(1,n).map(i=>S(dist[i]))])}
 const sim=SIMS.dijA(p.sim,0);cmp('minc1','표',rows,rowsOf(sim));cmp('minc1','답',[[S(dist[p.sim.e])]],[extraOf(sim)])}

/* N과 M (1) */
{const n=3,m=2,arr=R(1,n),vis=[],vec=[],out=[];const DFS=c=>{if(c===m){out.push(vec.join(' '));return}for(let i=0;i<n;i++){if(vis[i])continue;vis[i]=1;vec.push(arr[i]);DFS(c+1);vec.pop();vis[i]=0}};DFS(0);
 const sim=SIMS.nm(P.nm1.sim,0);cmp('nm1','표',out.map((o,i)=>[i+1,o]),rowsOf(sim));cmp('nm1','답',[[out.length]],[extraOf(sim)])}

/* N-Queen: 첫 해까지의 시도 */
{const n=4,qc=[],rows=[];let cnt=0,stop=false,total=0;
 const prom=r=>{for(let i=0;i<r;i++)if(qc[r]===qc[i]||r-i===Math.abs(qc[r]-qc[i]))return false;return true};
 const nq=r=>{if(r===n){cnt++;return}for(let c=0;c<n;c++){if(stop)return;qc[r]=c;const ok=prom(r);rows.push([rows.length+1,r,c,ok?'O':'X',cnt+(ok&&r===n-1?1:0)]);if(ok){nq(r+1);if(cnt>0)stop=true}}};nq(0);
 const all=()=>{let t=0;const q=[];const go=r=>{if(r===n){t++;return}for(let c=0;c<n;c++){q[r]=c;let ok=true;for(let i=0;i<r;i++)if(q[r]===q[i]||r-i===Math.abs(q[r]-q[i]))ok=false;if(ok)go(r+1)}};go(0);return t};
 const sim=SIMS.queen(P.nqueen.sim,0);cmp('nqueen','표',rows,rowsOf(sim));cmp('nqueen','답',[[all()]],[extraOf(sim)])}

/* 트리 순회 */
{const T={A:'BC',B:'D.',C:'EF',E:'..',F:'.G',D:'..',G:'..'};let o='';const pre=x=>{if(x==='.')return;o+=x;pre(T[x][0]);pre(T[x][1])};const ino=x=>{if(x==='.')return;ino(T[x][0]);o+=x;ino(T[x][1])};const post=x=>{if(x==='.')return;post(T[x][0]);post(T[x][1]);o+=x};
 const r=[];o='';pre('A');r.push(o);o='';ino('A');r.push(o);o='';post('A');r.push(o);
 const sim=SIMS.trav(P.trav.sim,0);cmp('trav','출력',r.map(x=>[x]),rowsOf(sim).map(c=>[c[1]]))}

/* Prim: priority_queue<pair<int,int>> = 큰 pair부터 */
{const E=GRAPHS.G2.E,n=6,mA={};R(1,n).forEach(i=>mA[i]=[]);E.forEach(([a,b,c])=>{mA[a].push([b,c]);mA[b].push([a,c])});
 const q=[],ck={},rows=[['시작','-','-',0]];const pop=()=>{let bi=0;for(let i=1;i<q.length;i++)if(q[i][0]>q[bi][0]||(q[i][0]===q[bi][0]&&q[i][1]>q[bi][1]))bi=i;return q.splice(bi,1)[0]};
 ck[1]=1;mA[1].forEach(p=>q.push([-p[1],p[0]]));let ans=0,k=0;
 while(q.length){const p=pop();const cost=-p[0],nx=p[1];k++;if(ck[nx]){rows.push([k,`${cost} → ${nx}`,'O',ans]);continue}ck[nx]=1;ans+=cost;rows.push([k,`${cost} → ${nx}`,'X',ans]);mA[nx].forEach(r=>{if(!ck[r[0]])q.push([-r[1],r[0]])})}
 const sim=SIMS.prim(P.prim.sim,0);cmp('prim','표',rows,rowsOf(sim));cmp('prim','답',[[ans]],[extraOf(sim)])}

/* Kruskal: sort(작은 배열 → 삽입 정렬, 같은 w는 입력 순서), rank 합치기, 경로 압축 */
{const n=6,ed=GRAPHS.G2.E.map(([u,v,w])=>({u,v,w}));for(let i=1;i<ed.length;i++){const t=ed[i];let j=i;while(j>0&&t.w<ed[j-1].w){ed[j]=ed[j-1];j--}ed[j]=t}
 const par=R(0,n),rk=Array(n+1).fill(0);const find=x=>par[x]===x?x:(par[x]=find(par[x]));let tot=0,pk=0;const rows=[];
 for(const e of ed){let a=find(e.u),b=find(e.v);const fa=a,fb=b,ok=a!==b;if(ok){if(rk[a]<rk[b])[a,b]=[b,a];par[b]=a;if(rk[a]===rk[b])rk[a]++;tot+=e.w;pk++}
  rows.push([rows.length+1,`${e.u}-${e.v}`,e.w,fa,fb,ok?'O':'X',tot]);if(pk===n-1)break}
 const sim=SIMS.kruskal(P.kruskal.sim,0);cmp('kruskal','표',rows,rowsOf(sim));cmp('kruskal','답',[[tot]],[extraOf(sim)])}

/* 집합의 표현 */
{const s=P.uf.sim,n=s.n,par=R(0,n);const find=x=>par[x]===x?x:(par[x]=find(par[x]));const rows=[['초기','-',...R(1,n),'']];
 s.ops.forEach(([op,a,b],i)=>{let out='';if(op===0){a=find(a);b=find(b);if(a!==b)par[b]=a}else out=find(a)===find(b)?'YES':'NO';rows.push([i+1,`${op} ${a} ${b}`.replace(/.*/,`${s.ops[i].join(' ')}`),...R(1,n).map(j=>par[j]),out])});
 cmp('uf','표',rows,rowsOf(SIMS.uf(s,0)))}

/* 바이러스 */
{const s=P.virus.sim,n=s.n,par=R(0,n);const find=x=>par[x]===x?x:(par[x]=find(par[x]));const rows=[['초기','-',...R(1,n)]];
 s.ed.forEach(([a,b],i)=>{const A=find(a),B=find(b);if(A!==B)par[B]=A;rows.push([i+1,`${a} ${b}`,...R(1,n).map(j=>par[j])])});
 let cnt=0;for(let i=2;i<=n;i++)if(find(i)===find(1))cnt++;rows.push(['세기','find',...R(1,n).map(j=>par[j])]);
 const sim=SIMS.virus(s,0);cmp('virus','표',rows,rowsOf(sim));cmp('virus','답',[[cnt]],[extraOf(sim)])}

/* 작업 */
{const s=P.work.sim,n=s.work.length,work=[0,...s.work],a={},ind=Array(n+1).fill(0),d=[];R(1,n).forEach(i=>a[i]=[]);
 for(let i=1;i<=n;i++)for(const x of s.pre[i-1]){a[x].push(i);ind[i]++}
 const q=[];for(let i=1;i<=n;i++){if(ind[i]===0)q.push(i);d[i]=work[i]}const rows=[['초기','-',...R(1,n).map(i=>d[i]),q.join(' ')]];
 for(let k=0;k<n;k++){const x=q.shift();for(const y of a[x]){ind[y]--;if(d[y]<d[x]+work[y])d[y]=d[x]+work[y];if(ind[y]===0)q.push(y)}rows.push([k+1,x,...R(1,n).map(i=>d[i]),q.join(' ')])}
 const sim=SIMS.work(s,0);cmp('work','표',rows,rowsOf(sim));cmp('work','답',[[Math.max(...d.slice(1))]],[extraOf(sim)])}

/* 줄 세우기 / 문제집 */
for(const id of ['line','book']){const s=P[id].sim,n=s.n,a={},ind=Array(n+1).fill(0);R(1,n).forEach(i=>a[i]=[]);s.ed.forEach(([x,y])=>{a[x].push(y);ind[y]++});
 const q=[];const push=v=>{q.push(v);if(s.pq)q.sort((x,y)=>x-y)};for(let i=1;i<=n;i++)if(ind[i]===0)push(i);
 const rows=[['초기','-',...R(1,n).map(i=>ind[i]),q.join(' ')]],out=[];
 for(let k=0;k<n;k++){const x=q.shift();out.push(x);for(const y of a[x]){ind[y]--;if(ind[y]===0)push(y)}rows.push([k+1,x,...R(1,n).map(i=>ind[i]),q.join(' ')])}
 const sim=SIMS.topo(s,0);cmp(id,'표',rows,rowsOf(sim));cmp(id,'답',[[out.join(' ')]],[extraOf(sim)])}

/* 타임머신 / 웜홀 */
for(const id of ['tm','worm']){const s=P[id].sim;s.presets.forEach((P0,pi)=>{const n=P0.n;let E;
  if(s.worm){E=[];P0.road.forEach(([a,b,t])=>{E.push([a,b,t]);E.push([b,a,t])});P0.worm.forEach(([a,b,t])=>E.push([a,b,-t]))}else E=P0.E;
  const INFV=1e8,dist=Array(n+1).fill(s.worm?0:INFV);if(!s.worm)dist[1]=0;const rows=[['초기',...R(1,n).map(i=>S(dist[i])),'-']];let neg=false;
  for(let i=1;i<=n;i++){let upd=false;for(const [x,y,z] of E){if((s.worm||dist[x]!==INFV)&&dist[y]>dist[x]+z){dist[y]=dist[x]+z;upd=true;if(i===n)neg=true}}
   rows.push([i,...R(1,n).map(j=>S(dist[j])),upd?'O':'X']);if(s.worm&&!upd)break}
  const ans=s.worm?(neg?'YES':'NO'):(neg?'-1':R(2,n).map(i=>dist[i]===INFV?-1:dist[i]).join(' '));
  const sim=SIMS.bf(s,pi);cmp(id,P0.name+' 표',rows,rowsOf(sim));cmp(id,P0.name+' 답',[[ans]],[extraOf(sim)])})}

/* 벌레 먹은 곱셈: mushikuizan.cpp의 재귀를 그대로 */
{const s=P.mushi.sim;const iv=(v,p)=>{const t=String(v);if(t.length!==p.length)return false;for(let i=0;i<t.length;i++){if(p[i]==='*')continue;if(p[i]!==t[i])return false}return true};
 const ivs=(v,k,p)=>{const c=p[p.length-1-k];return c==='*'||c===String(v)};const dec=v=>v.reduce((s,d,i)=>s+d*10**i,0);const res=[];
 const plier=(pc,v)=>{if(v.length===s.jo.length){const pl=dec(v);if(!iv(pc*pl,s.seki))return;res.push([pc,pl]);return}for(let ad=1;ad<=9;ad++){if(!ivs(ad,v.length,s.jo))continue;if(!iv(pc*ad,s.mid[v.length]))continue;v.push(ad);plier(pc,v);v.pop()}};
 const plic=v=>{if(v.length===s.hi.length){plier(dec(v),[]);return}for(let ad=0;ad<=9;ad++){if(v.length===s.hi.length-1&&ad===0)continue;if(!ivs(ad,v.length,s.hi))continue;v.push(ad);plic(v);v.pop()}};plic([]);
 const u=Number(s.jo[s.jo.length-1]);const rows=[];for(let pc=10;pc<=19;pc++){const ok=iv(pc*u,s.mid[0]);const r=res.find(x=>x[0]===pc);rows.push([pc,pc*u,ok?'O':'X',r?r[1]:'-',r?r[0]*r[1]:'-'])}
 const sim=SIMS.mushi(s,0);cmp('mushi','표',rows,rowsOf(sim));cmp('mushi','답',[[res.length]],[extraOf(sim)])}

/* 미로: maze solver.cpp의 층별 BFS, DIR = 아래, 오른쪽, 위, 왼쪽 */
{const B=P.maze.sim.board,H=B.length,W=B[0].length,DIR=[[1,0],[0,1],[-1,0],[0,-1]];let st,gl;for(let x=0;x<H;x++)for(let y=0;y<W;y++){if(B[x][y]==='S')st=[x,y];if(B[x][y]==='G')gl=[x,y]}
 const dist=B.map(r=>[...r].map(()=>-1));dist[st[0]][st[1]]=0;const nodes=[[st]];
 while(nodes[nodes.length-1].length){const cur=nodes[nodes.length-1],nex=[];for(const [x,y] of cur)for(const [dx,dy] of DIR){const nx=x+dx,ny=y+dy;if(nx<0||nx>=H||ny<0||ny>=W)continue;if(B[nx][ny]==='#')continue;if(dist[nx][ny]!==-1)continue;dist[nx][ny]=dist[x][y]+1;nex.push([nx,ny])}nodes.push(nex)}
 const sim=SIMS.bmaze(P.maze.sim,0);cmp('maze','격자',dist.map(r=>r.map(v=>v<0?'':v)),sim.grid.ans);cmp('maze','답',[[dist[gl[0]][gl[1]]]],[extraOf(sim)])}

/* 도미노: domino solver.cpp — while 한 바퀴에 증가 경로 하나 찾고 break */
{const B=P.domino.sim.board,H=B.length,W=B[0].length,dx=[1,0,-1,0],dy=[0,1,0,-1];const list={};const N=H*W;
 // dx/dy 순서는 C++ 원본에서 읽는다
 const code=P.domino.code;const mx=code.match(/dx(?:\[\])?\s*=\s*\{([^}]*)\}/),my=code.match(/dy(?:\[\])?\s*=\s*\{([^}]*)\}/);const DX=mx?mx[1].split(',').map(Number):dx,DY=my?my[1].split(',').map(Number):dy;
 for(let i=0;i<H;i++)for(let j=0;j<W;j++){if(B[i][j]==='x'||(i+j)%2)continue;list[i*W+j]=[];for(let d=0;d<4;d++){const ni=i+DX[d],nj=j+DY[d];if(ni<0||ni>=H||nj<0||nj>=W||B[ni][nj]==='x')continue;list[i*W+j].push(ni*W+nj)}}
 const l2r=Array(N).fill(-1),r2l=Array(N).fill(-1);const dfs=(l,seen)=>{if(seen[l])return false;seen[l]=true;for(const r of (list[l]||[]))if(r2l[r]===-1||dfs(r2l[r],seen)){l2r[l]=r;r2l[r]=l;return true}return false};
 const blacks=Object.keys(list).map(Number);const rows=[['초기','-',...blacks.map(()=>-1),0]];let w=0;
 while(true){w++;let upd=false;const seen=Array(N).fill(false);for(let l=0;l<N;l++){if(l2r[l]!==-1)continue;if(dfs(l,seen)){upd=true;rows.push([w,l,...blacks.map(b=>l2r[b]),blacks.filter(b=>l2r[b]!==-1).length]);break}}if(!upd)break}
 const sim=SIMS.domino(P.domino.sim,0);cmp('domino','표',rows,rowsOf(sim));cmp('domino','도미노 수',[[blacks.filter(b=>l2r[b]!==-1).length]],[[extraOf(sim)[0]]]);
 console.log('   (도미노 dx/dy를 원본에서 읽음:',!!mx,')')}

console.log(`\n비교한 칸 ${checked}개, 틀린 표 ${fails}개`);process.exit(fails?1:0);
