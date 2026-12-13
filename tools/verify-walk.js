/* '코드 따라 실행' 검사기
   각 C++ 코드를 그대로 옮긴 독립 구현을 돌리면서, 변수가 바뀔 때마다 메모리 상태를 기록한다(기준 기록).
   사이트의 단계(WALK)가 보여 주는 배열·큐·변수 상태를 순서대로 꺼내서
     1) 모든 단계의 상태가 실제로 존재했던 상태인지
     2) 순서가 실제 실행 순서와 같은지 (단계가 중간 상태를 건너뛰는 것은 허용)
     3) 마지막 상태가 실제 마지막 상태와 같은지
   를 본다. 또 단계마다 강조한 줄 번호가 코드 범위 안이고 빈 줄이 아닌지도 본다. */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'..')+'/';
const src=['data.js','sim.js','guide.js','lgy.js','walk.js','sample.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n;\n')+'\n;return {P,WALK,GRAPHS};';
const {P,WALK,GRAPHS}=new Function('window','document',src)({},{});
const R=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r};const J=a=>a.map(String).join(',');
const A=(st,name)=>{const x=(st.A||[]).find(a=>a[0]===name);return x?J(x[2]):'?'};
const Q=(st,name)=>{const x=(st.Q||[]).find(a=>a[0].startsWith(name));return x?J(x[1]):'?'};
const V=(st,name)=>{const x=(st.V||[]).find(a=>a[0]===name);return x?String(x[1]):'?'};
let fails=0,steps=0;const report=[];

function check(id,pi,pick,ref,opt={}){
 const W=WALK(P[id],pi);const L=P[id].code.split('\n');const bad=[];
 W.steps.forEach((s,i)=>(s.L||[]).forEach(n=>{if(n<1||n>L.length||!L[n-1].trim())bad.push(`${i+1}단계: ${n}번 줄은 빈 줄/범위 밖`)}));
 const ws=W.steps.map(pick);steps+=ws.length;
 const dd=a=>a.filter((x,i)=>i===0||x!==a[i-1]);let rs=dd(ref);
 /* CPP_REFS 폴더가 있으면: 실제 C++ 실행 기록을 기준으로 쓰고, JS 기준 기록과도 똑같은지 확인 */
 const cf=process.env.CPP_REFS&&path.join(process.env.CPP_REFS,`${id}_${pi}.snap`);
 if(cf){if(!fs.existsSync(cf))bad.push('C++ 기록 없음');else{const cr=dd(fs.readFileSync(cf,'utf8').split(/\r?\n/).filter(Boolean));
  if(cr.join('\n')!==rs.join('\n')){let k=0;while(k<cr.length&&cr[k]===rs[k])k++;bad.push(`JS 기준 기록이 실제 C++ 기록과 ${k}번째 상태부터 다름\n      C++: ${cr[k]}\n      JS : ${rs[k]}`)}rs=cr}}
 let j=0;
 for(let i=0;i<ws.length;i++){let k=j;while(k<rs.length&&rs[k]!==ws[i])k++;
  if(k===rs.length){const ever=rs.indexOf(ws[i]);
   bad.push(`${i+1}단계 [${W.steps[i].ph}] 상태가 ${ever<0?'실제로 한 번도 없던 상태':'순서가 실제와 다름'}\n      단계: ${ws[i]}\n      실제(이 시점 근처): ${rs.slice(j,j+3).join('  ⟶  ')}`);break}
  j=k}
 if(!opt.partial&&!bad.length&&ws[ws.length-1]!==rs[rs.length-1])bad.push(`마지막 상태가 실제 마지막과 다름\n      단계: ${ws[ws.length-1]}\n      실제: ${rs[rs.length-1]}`);
 const name=`${id}${P[id].sim.presets?' #'+(pi+1):''}`;
 if(bad.length){fails++;report.push(`✗ ${name}\n   `+bad.slice(0,4).join('\n   '))}else report.push(`✓ ${name} (${ws.length}단계, 실제 상태 ${rs.length}개와 대조${opt.partial?', 앞부분만 보여 주는 문제':''})`)}

/* 최소비용 구하기 */
{const s=P.minc1.sim,E=GRAPHS[s.g].E,n=5,inf=1e9,a={},dist=[],ck=[],out=[];R(1,n).forEach(i=>{a[i]=[];ck[i]=false});E.forEach(([x,y,z])=>a[x].push([y,z]));
 const snap=()=>out.push(`dist=${J(R(1,n).map(i=>dist[i]>=inf?'∞':dist[i]))}|check=${J(R(1,n).map(i=>ck[i]?'T':'F'))}`);
 R(1,n).forEach(i=>dist[i]=inf);snap();dist[s.s]=0;snap();
 for(let k=0;k<n-1;k++){let m=inf+1,x=-1;for(let i=1;i<=n;i++)if(!ck[i]&&m>dist[i]){m=dist[i];x=i}ck[x]=true;snap();for(const [y,c] of a[x])if(dist[y]>dist[x]+c){dist[y]=dist[x]+c;snap()}}
 check('minc1',0,st=>`dist=${A(st,'dist')}|check=${A(st,'check')}`,out)}

/* N과 M (1) */
{const n=3,m=2,vis=[0,0,0],vec=[],lines=[],out=[];const snap=()=>out.push(`v=${J(vis.map(x=>x?'T':'F'))}|vec=${J(vec)}|out=${lines.join('/')}`);
 const DFS=c=>{if(c===m){lines.push(vec.join(' '));snap();return}for(let i=0;i<n;i++){if(vis[i])continue;vis[i]=1;vec.push(i+1);snap();DFS(c+1);vec.pop();vis[i]=0;snap()}};snap();DFS(0);
 check('nm1',0,st=>`v=${A(st,'visited')}|vec=${Q(st,'vec')}|out=${(st.Q.find(q=>q[0].startsWith('출력'))||[0,[]])[1].join('/')}`,out)}

/* N-Queen: 전역 배열 queen_col은 처음에 0, 되돌아가도 값이 지워지지 않는다 */
{const n=4,qc=Array(n).fill(0),out=[];let cnt=0;const snap=()=>out.push(`qc=${J(qc)}|cnt=${cnt}`);
 const prom=r=>{for(let i=0;i<r;i++)if(qc[r]===qc[i]||r-i===Math.abs(qc[r]-qc[i]))return false;return true};
 const nq=r=>{if(r===n){cnt++;snap();return}for(let c=0;c<n;c++){qc[r]=c;snap();if(prom(r))nq(r+1)}};snap();nq(0);
 check('nqueen',0,st=>`qc=${A(st,'queen_col')}|cnt=${V(st,'cnt')}`,out,{partial:true})}

/* 트리 순회 */
{const T={A:'BC',B:'D.',C:'EF',D:'..',E:'..',F:'.G',G:'..'},stack=[],o=[],out=[];const snap=()=>out.push(`stack=${J(stack)}|out=${J(o)}`);
 const go=(kind,x)=>{if(x==='.')return;stack.push(x);snap();if(kind==='pre'){o.push(x);snap()}go(kind,T[x][0]);if(kind==='in'){o.push(x);snap()}go(kind,T[x][1]);if(kind==='post'){o.push(x);snap()}stack.pop();snap()};
 snap();for(const k of ['pre','in','post']){go(k,'A');o.length=0;snap()}
 check('trav',0,st=>`stack=${Q(st,'호출 스택')}|out=${Q(st,'출력')}`,out,{partial:true})}

/* Prim: priority_queue<pair<int,int>>, 꺼내는 순서 = pair가 큰 것부터 */
{const E=GRAPHS.G2.E,n=6,mA={};R(1,n).forEach(i=>mA[i]=[]);E.forEach(([a,b,c])=>{mA[a].push([b,c]);mA[b].push([a,c])});
 const q=[],ck=Array(n+1).fill(false),out=[];let ans=0;
 const ord=()=>q.slice().sort((x,y)=>y[0]-x[0]||y[1]-x[1]).map(p=>`${-p[0]}→${p[1]}`);
 const snap=()=>out.push(`check=${J(R(1,n).map(i=>ck[i]?'T':'F'))}|q=${J(ord())}|ans=${ans}`);
 ck[1]=true;snap();for(const [v,c] of mA[1]){q.push([-c,v]);snap()}
 while(q.length){let bi=0;q.forEach((p,i)=>{if(p[0]>q[bi][0]||(p[0]===q[bi][0]&&p[1]>q[bi][1]))bi=i});const p=q.splice(bi,1)[0];snap();
  const cost=-p[0],nx=p[1];if(ck[nx])continue;ck[nx]=true;snap();ans+=cost;snap();for(const [v,c] of mA[nx])if(!ck[v]){q.push([-c,v]);snap()}}
 check('prim',0,st=>`check=${A(st,'check')}|q=${Q(st,'q')}|ans=${V(st,'answer')}`,out)}

/* Kruskal */
{const n=6,ed=GRAPHS.G2.E.map(([u,v,w])=>({u,v,w}));for(let i=1;i<ed.length;i++){const t=ed[i];let j=i;while(j>0&&t.w<ed[j-1].w){ed[j]=ed[j-1];j--}ed[j]=t}
 const par=R(0,n),rk=Array(n+1).fill(0),out=[];let tot=0,pk=0;const snap=()=>out.push(`p=${J(par.slice(1))}|r=${J(rk.slice(1))}|t=${tot}|k=${pk}`);
 const find=x=>{if(par[x]===x)return x;par[x]=find(par[x]);snap();return par[x]};snap();
 for(const e of ed){let a=find(e.u),b=find(e.v);if(a!==b){if(rk[a]<rk[b])[a,b]=[b,a];par[b]=a;snap();if(rk[a]===rk[b]){rk[a]++;snap()}tot+=e.w;snap();pk++;snap();if(pk===n-1)break}}
 check('kruskal',0,st=>`p=${A(st,'parent')}|r=${A(st,'rnk')}|t=${V(st,'total')}|k=${V(st,'picked')}`,out)}

/* 집합의 표현 */
{const s=P.uf.sim,n=s.n,par=R(0,n),o=[],out=[];const snap=()=>out.push(`p=${J(par.slice(1))}|o=${J(o)}`);
 const find=x=>{if(par[x]===x)return x;par[x]=find(par[x]);snap();return par[x]};snap();
 for(const [op,a,b] of s.ops){if(op===0){const A_=find(a),B_=find(b);if(A_!==B_){par[B_]=A_;snap()}}else{o.push(find(a)===find(b)?'YES':'NO');snap()}}
 check('uf',0,st=>`p=${A(st,'parent')}|o=${Q(st,'출력')}`,out)}

/* 바이러스 */
{const s=P.virus.sim,n=s.n,par=R(0,n),out=[];let cnt=0;const snap=()=>out.push(`p=${J(par.slice(1))}|c=${cnt}`);
 const find=x=>{if(par[x]===x)return x;par[x]=find(par[x]);snap();return par[x]};snap();
 for(const [a,b] of s.ed){const A_=find(a),B_=find(b);if(A_!==B_){par[B_]=A_;snap()}}
 for(let i=2;i<=n;i++)if(find(i)===find(1)){cnt++;snap()}
 check('virus',0,st=>`p=${A(st,'parent')}|c=${V(st,'cnt')}`,out)}

/* 작업: d[i]=work[i]는 if 밖이라 모든 i에서 실행된다 */
{const s=P.work.sim,n=s.work.length,work=Array(n+1).fill(0),ind=Array(n+1).fill(0),d=Array(n+1).fill(0),a={},q=[],pop=[],out=[];R(1,n).forEach(i=>a[i]=[]);
 const snap=()=>out.push(`w=${J(work.slice(1))}|i=${J(ind.slice(1))}|d=${J(d.slice(1))}|q=${J(q)}|p=${J(pop)}`);snap();
 for(let i=1;i<=n;i++){work[i]=s.work[i-1];snap();for(const x of s.pre[i-1]){a[x].push(i);ind[i]++;snap()}}
 for(let i=1;i<=n;i++){if(ind[i]===0){q.push(i);snap()}d[i]=work[i];snap()}
 for(let k=0;k<n;k++){const x=q.shift();pop.push(x);snap();for(const y of a[x]){ind[y]--;snap();if(d[y]<d[x]+work[y]){d[y]=d[x]+work[y];snap()}if(ind[y]===0){q.push(y);snap()}}}
 check('work',0,st=>`w=${A(st,'work')}|i=${A(st,'ind')}|d=${A(st,'d')}|q=${Q(st,'큐 q')}|p=${Q(st,'꺼낸 순서')}`,out)}

/* 줄 세우기(queue) / 문제집(priority_queue에 -번호) */
for(const id of ['line','book']){const s=P[id].sim,n=s.n,ind=Array(n+1).fill(0),a={},q=[],o=[],out=[];R(1,n).forEach(i=>a[i]=[]);
 const qv=()=>id==='book'?q.slice().sort((x,y)=>x-y):q;const snap=()=>out.push(`i=${J(ind.slice(1))}|q=${J(qv())}|o=${J(o)}`);snap();
 for(const [x,y] of s.ed){a[x].push(y);ind[y]++;snap()}
 for(let i=1;i<=n;i++)if(ind[i]===0){q.push(i);snap()}
 for(let k=0;k<n;k++){let x;if(id==='book'){x=Math.min(...q);q.splice(q.indexOf(x),1)}else x=q.shift();snap();o.push(x);snap();for(const y of a[x]){ind[y]--;snap();if(ind[y]===0){q.push(y);snap()}}}
 check(id,0,st=>`i=${A(st,'ind')}|q=${Q(st,id==='book'?'PQ':'큐 q')}|o=${Q(st,'출력')}`,out)}

/* 타임머신: n라운드를 끝까지 돈다 */
P.tm.sim.presets.forEach((P0,pi)=>{const n=P0.n,INF=1e8,dist=Array(n+1).fill(0),out=[];let neg=false;
 const snap=()=>out.push(`d=${J(R(1,n).map(i=>dist[i]===INF?'∞':dist[i]))}|neg=${neg}`);
 for(let i=1;i<=n;i++)dist[i]=INF;snap();dist[1]=0;snap();
 for(let i=1;i<=n;i++)for(const [x,y,z] of P0.E)if(dist[x]!==INF&&dist[y]>dist[x]+z){dist[y]=dist[x]+z;snap();if(i===n){neg=true;snap()}}
 check('tm',pi,st=>`d=${A(st,'dist')}|neg=${V(st,'negative_cycle')}`,out)});

/* 웜홀: 도로는 (S,E),(E,S) 순서로, 웜홀은 그 뒤에 -T. 라운드에서 갱신이 없으면 break */
P.worm.sim.presets.forEach((P0,pi)=>{const n=P0.n,E=[],out=[];P0.road.forEach(([a,b,t])=>{E.push([a,b,t]);E.push([b,a,t])});P0.worm.forEach(([a,b,t])=>E.push([a,b,-t]));
 const dist=Array(n+1).fill(0);let neg=false;const snap=()=>out.push(`d=${J(dist.slice(1))}|neg=${neg}`);snap();
 for(let i=1;i<=n;i++){let up=false;for(const [x,y,z] of E)if(dist[y]>dist[x]+z){dist[y]=dist[x]+z;up=true;snap();if(i===n){neg=true;snap()}}if(!up)break}
 check('worm',pi,st=>`d=${A(st,'dist')}|neg=${V(st,'negativeCycle')}`,out)});

/* 벌레 먹은 곱셈 */
{const s=P.mushi.sim,v1=[],v2=[],res=[],out=[];const snap=()=>out.push(`a=${J(v1)}|b=${J(v2)}|r=${J(res)}`);
 const iv=(v,p)=>{const t=String(v);if(t.length!==p.length)return false;for(let i=0;i<t.length;i++)if(p[i]!=='*'&&p[i]!==t[i])return false;return true};
 const ivs=(v,k,p)=>{const c=p[p.length-1-k];return c==='*'||c===String(v)};const dec=v=>v.reduce((s,d,i)=>s+d*10**i,0);
 const plier=pc=>{if(v2.length===s.jo.length){const pl=dec(v2);if(iv(pc*pl,s.seki)){res.push(`${pc}×${pl}`);snap()}return}
  for(let ad=1;ad<=9;ad++){if(!ivs(ad,v2.length,s.jo))continue;if(!iv(pc*ad,s.mid[v2.length]))continue;v2.push(ad);snap();plier(pc);v2.pop();snap()}};
 const plic=()=>{if(v1.length===s.hi.length){plier(dec(v1));return}for(let ad=0;ad<=9;ad++){if(v1.length===s.hi.length-1&&ad===0)continue;if(!ivs(ad,v1.length,s.hi))continue;v1.push(ad);snap();plic();v1.pop();snap()}};
 snap();plic();
 check('mushi',0,st=>`a=${Q(st,'피승수 vec')}|b=${Q(st,'승수 vec')}|r=${Q(st,'res_').replace(/ ?= ?\d+/g,'').replace(/ /g,'')}`,out)}

/* 미로: 층별 BFS, DIR = 아래, 오른쪽, 위, 왼쪽 */
{const B=P.maze.sim.board,H=B.length,W=B[0].length,DIR=[[1,0],[0,1],[-1,0],[0,-1]];let st;B.forEach((r,x)=>[...r].forEach((c,y)=>{if(c==='S')st=[x,y]}));
 const dist=B.map(r=>[...r].map(()=>-1)),nodes=[],out=[];let nex=[];const f=c=>`(${c[0]},${c[1]})`;
 const snap=()=>out.push(`cur=${J((nodes[nodes.length-1]||[]).map(f))}|nex=${J(nex.map(f))}`);
 snap();nodes.push([st]);dist[st[0]][st[1]]=0;snap();
 while(nodes[nodes.length-1].length){const cur=nodes[nodes.length-1];nex=[];snap();
  for(const [x,y] of cur)for(const [dx,dy] of DIR){const nx=x+dx,ny=y+dy;if(nx<0||nx>=H||ny<0||ny>=W||B[nx][ny]==='#'||dist[nx][ny]!==-1)continue;dist[nx][ny]=dist[x][y]+1;nex.push([nx,ny]);snap()}
  nodes.push(nex);nex=[];snap()}
 check('maze',0,s=>{const qs=s.Q||[];const c=qs.find(q=>q[0].startsWith('nodes.back()')),n=qs.find(q=>q[0].startsWith('nex'));return `cur=${c?J(c[1]):''}|nex=${n?J(n[1]):''}`},out,{partial:true})}

/* 도미노: while 한 바퀴에 증가 경로 하나(성공하면 break), seen은 바퀴마다 새로 */
{const Bd=P.domino.sim.board,H=Bd.length,W=Bd[0].length,dx=[1,0,-1,0],dy=[0,1,0,-1],list={},N=H*W;
 for(let i=0;i<H;i++)for(let j=0;j<W;j++){if(Bd[i][j]==='x'||(i+j)%2)continue;list[i*W+j]=[];for(let d=0;d<4;d++){const ni=i+dx[d],nj=j+dy[d];if(ni<0||ni>=H||nj<0||nj>=W||Bd[ni][nj]==='x')continue;list[i*W+j].push(ni*W+nj)}}
 const L=Object.keys(list).map(Number),Rr=[];for(let c=0;c<N;c++)if(!list[c]&&Bd[Math.floor(c/W)][c%W]!=='x')Rr.push(c);
 const l2r=Array(N).fill(-1),r2l=Array(N).fill(-1);let seen=Array(N).fill(false),cnt=0;const out=[];
 const snap=()=>out.push(`l=${J(L.map(c=>l2r[c]))}|r=${J(Rr.map(c=>r2l[c]))}|s=${J(L.map(c=>seen[c]?'T':'F'))}|n=${cnt}`);
 const dfs=l=>{if(seen[l])return false;seen[l]=true;snap();for(const r of list[l])if(r2l[r]===-1||dfs(r2l[r])){l2r[l]=r;snap();r2l[r]=l;snap();return true}return false};
 snap();while(true){let up=false;seen=Array(N).fill(false);snap();for(let l=0;l<N;l++){if(!list[l]||l2r[l]!==-1)continue;if(dfs(l)){up=true;cnt++;snap();break}}if(!up)break}
 check('domino',0,st=>`l=${A(st,'l2r')}|r=${A(st,'r2l')}|s=${A(st,'seen')}|n=${V(st,'매칭 수 (도미노 수)')}`,out)}

console.log(report.join('\n'));console.log(`\n단계 ${steps}개 대조, 틀린 문제 ${fails}개`);process.exit(fails?1:0);
