// 이가연 선생님 문제 3개: 벌레 먹은 곱셈 · 미로 찾기 · 도미노 깔기
// SIMS[...]  = 실행 추적 표,  WALK_X[...] = 코드 따라 실행 (줄 번호는 원본 코드 기준)
const mIsValid=(val,str)=>{const s=String(val);if(s.length!==str.length)return false;for(let i=0;i<s.length;i++){if(str[i]==='*')continue;if(s[i]!==str[i])return false}return true};
const mSub=(v,k,str)=>{const c=str[str.length-1-k];return c==='*'||v===+c};
const mDec=vec=>vec.reduce((a,v,i)=>a+v*10**i,0);
const mDisp=(vec,pat)=>[...pat].map((ch,i)=>{const k=pat.length-1-i;return k<vec.length?String(vec[k]):(ch==='*'?'?':ch)}).join('');
const PLACE=['일의','십의','백의','천의'];

/* ── 벌레 먹은 곱셈 ── */
function mushiAll(s){const pls=[];(function rp(vec){if(vec.length===s.A){pls.push(mDec(vec));return}for(let a=0;a<=9;a++){if(vec.length===s.A-1&&a===0)continue;if(!mSub(a,vec.length,s.hi))continue;vec.push(a);rp(vec);vec.pop()}})([]);
 return pls.map(pc=>{const sols=[];(function rl(vec){if(vec.length===s.B){const pl=mDec(vec);if(mIsValid(pc*pl,s.seki))sols.push(pl);return}for(let a=1;a<=9;a++){if(!mSub(a,vec.length,s.jo))continue;if(!mIsValid(pc*a,s.mid[vec.length]))continue;vec.push(a);rl(vec);vec.pop()}})([]);return{pc,sols}})}
SIMS.mushi=s=>{const d0=range(1,9).filter(a=>mSub(a,0,s.jo)),one=d0.length===1?d0[0]:null;let total=0;
 const rows=mushiAll(s).map(({pc,sols})=>{total+=sols.length;const m0=one!=null?pc*one:null,ok0=one!=null&&mIsValid(m0,s.mid[0]);
  let hl;if(sols.length){const pl=sols[0],ds=String(pl).split('').reverse().map(Number);hl={pcv:String(pc),plv:String(pl),mids:ds.map(d=>pc*d),prod:pc*pl}}
  else hl={pcv:String(pc),plv:one!=null?mDisp([one],s.jo):mDisp([],s.jo),mids:one!=null?[m0]:[]};
  return{c:[String(pc),one!=null?String(m0):'-',one!=null?(ok0?'O':'X'):'-',sols.length?sols.join(' '):'-',sols.length?sols.map(pl=>pc*pl).join(' '):'-'],hl,
   note:!ok0&&one!=null?`${pc} × ${one} = ${m0} → "${s.mid[0]}" 모양이 아니라서 바로 탈락`:sols.length?`답: ${sols.map(pl=>`${pc} × ${pl} = ${pc*pl}`).join(', ')}`:`부분곱 1은 통과했지만 곱 "${s.seki}"와 맞는 승수가 없다`}});
 return{cols:['피승수',one!=null?`× ${one}`:'× ?',`"${s.mid[0]}" 모양?`,'찾은 승수','곱'],fixed:1,rows,vis:{type:'mushi',s},
  intro:`피승수 후보 하나가 한 줄이다. 승수의 일의 자리는 ${one!=null?one+'로 정해져':'정해지지 않아'} 있으니, 먼저 "피승수 × ${one!=null?one:'?'}"가 첫 부분곱 "${s.mid[0]}" 모양(두 자리, 앞자리 ${s.mid[0][0]})인지 본다 (O/X). 통과한 후보만 승수의 나머지 칸을 채워 곱 "${s.seki}"와 맞는 승수를 찾는다. 없으면 - 를 적는다.`,
  extra:[{label:'해의 개수',val:String(total)}]}};

/* ── 미로 ── */
const MDIR=[[1,0],[0,1],[-1,0],[0,-1]],MDN=['아래','오른쪽','위','왼쪽'];
function mazeFind(B){let S,G;B.forEach((r,x)=>[...r].forEach((c,y)=>{if(c==='S')S=[x,y];else if(c==='G')G=[x,y]}));return{S,G}}
function mazeRun(B){const H=B.length,W=B[0].length,{S,G}=mazeFind(B),dist=B.map(r=>[...r].map(()=>-1)),arrow=B.map(r=>[...r].map(()=>null)),nodes=[[S]],order=[[S[0],S[1],0]];dist[S[0]][S[1]]=0;
 while(nodes[nodes.length-1].length){const nex=[];for(const [x,y] of nodes[nodes.length-1])for(const [dx,dy] of MDIR){const a=x+dx,b=y+dy;if(a<0||a>=H||b<0||b>=W||B[a][b]==='#'||dist[a][b]!==-1)continue;dist[a][b]=dist[x][y]+1;arrow[a][b]=[x,y];nex.push([a,b]);order.push([a,b,dist[a][b]])}nodes.push(nex)}
 const path=[];if(dist[G[0]][G[1]]>=0){let c=G;while(arrow[c[0]][c[1]]){path.push(c);c=arrow[c[0]][c[1]]}}
 const res=B.map(r=>[...r]);path.forEach(([x,y])=>res[x][y]='o');return{H,W,S,G,dist,arrow,nodes,order,path,res:res.map(r=>r.join('')),len:dist[G[0]][G[1]]}}
SIMS.bmaze=s=>{const M=mazeRun(s.board);
 return{grid:{R:M.H,C:M.W,wall:s.board.map(r=>[...r].map(c=>c==='#')),ans:M.dist.map(r=>r.map(v=>v>=0?String(v):'')),given:[M.S],order:M.order},
  rows:[{c:[],hl:{d:M.dist,path:M.path,arrow:M.arrow}}],vis:{type:'mgrid',board:s.board},
  intro:`검은 칸 = 벽(#). 왼쪽 위 0이 적힌 칸이 S(출발), 오른쪽 아래가 G(도착). 각 칸에 "S에서 몇 걸음 만에 처음 도착하는지"(dist)를 적어 보자. 0 옆 칸은 1, 1 옆의 새 칸은 2 … 처럼 물결이 퍼지듯 적으면 된다. 좌표는 (행, 열)이고 0부터 센다.`,
  extra:[{label:'length = dist[G]',val:String(M.len)}]}};

/* ── 도미노 ── */
function domSetup(B){const H=B.length,W=B[0].length,L=[],R=[],list={};
 for(let i=0;i<H;i++)for(let j=0;j<W;j++){if(B[i][j]==='x')continue;const v=i*W+j;if((i+j)%2){R.push(v);continue}L.push(v);list[v]=[];
  for(const [dx,dy] of MDIR){const a=i+dx,b=j+dy;if(a<0||a>=H||b<0||b>=W||B[a][b]==='x')continue;list[v].push(a*W+b)}}
 return{H,W,L,R,list}}
function domBoard(B,W,pairs){const b=B.map(r=>[...r]);pairs.forEach(([l,r])=>{const li=Math.floor(l/W),lj=l%W,ri=Math.floor(r/W),rj=r%W,c=li===ri?'-':'|';b[li][lj]=c;b[ri][rj]=c});return b.map(r=>r.join(''))}
SIMS.domino=s=>{const D=domSetup(s.board),{L,list}=D,l2r={},r2l={};L.forEach(l=>l2r[l]=-1);D.R.forEach(r=>r2l[r]=-1);
 const pairs=()=>L.filter(l=>l2r[l]>=0).map(l=>[l,l2r[l]]),cnt=()=>pairs().length;
 const rows=[{c:['초기','-',...L.map(l=>String(l2r[l])),'0'],hl:{pairs:[]},note:'모든 짝 = −1'}];let k=0;
 while(true){const seen=new Set();let up=null;
  const dfs=l=>{if(seen.has(l))return false;seen.add(l);for(const r of list[l])if(r2l[r]===-1||dfs(r2l[r])){l2r[l]=r;r2l[r]=l;return true}return false};
  for(const l of L){if(l2r[l]!==-1)continue;if(dfs(l)){up=l;break}}
  if(up==null)break;k++;rows.push({c:[k,String(up),...L.map(l=>String(l2r[l])),String(cnt())],hl:{pairs:pairs(),cur:up},note:`dfs(${up}) 성공 → 짝 ${cnt()}개`})}
 return{cols:['while','dfs 시작 l',...L.map(l=>`l2r[${l}]`),'매칭 수'],fixed:2,rows,vis:{type:'dom',H:D.H,W:D.W,board:s.board},
  intro:`칸 번호 = 행 × ${D.W} + 열. 검은 칸(왼쪽 정점) ${L.join(', ')}의 짝(흰 칸 번호)을 적는다. 한 줄 = dfs가 성공해서 짝이 하나 늘어난 직후. 짝이 바뀐(옮겨 간) 칸도 놓치지 말자.`,
  extra:[{label:'도미노 수',val:String(cnt())},{label:'출력 보드 (줄을 / 로 구분)',val:domBoard(s.board,D.W,pairs()).join('/')}]}};

/* ── 코드 따라 실행 ── */
const WALK_X={};
WALK_X.mushi=s=>{const R={vis:{type:'mushi',s},steps:[]},res=[],add=o=>R.steps.push(o);
 const st=(pv,lv,V)=>({Q:[['피승수 vec (일의 자리부터)',pv.map(String)],['승수 vec (일의 자리부터)',lv.map(String)],['res_ 찾은 답',res.map(([a,b])=>`${a} × ${b}`)]],V:V||[]});
 add({L:[127,129,130],ph:'solve() 시작',say:[['res_.clear()','답 목록 비우기'],['rec_plicand(vec)','빈 vec으로 피승수 채우기 시작']],note:`먼저 피승수 "${s.hi}"의 빈칸을 채운다. 오른쪽(일의 자리)부터 넣는다.`,hl:{pcv:mDisp([],s.hi),plv:mDisp([],s.jo),focus:'pc'},...st([],[])});
 (function rp(vec){const k=vec.length,ch=s.hi[s.hi.length-1-k],lead=k===s.A-1;
  for(let a=0;a<=9;a++){if(lead&&a===0)continue;if(!mSub(a,k,s.hi))continue;vec.push(a);
   if(!lead)add({L:[111,113,115,118,119],ph:`피승수 ${PLACE[k]} 자리 = ${a}`,say:[['for (int add = 0; add <= 9; ++add)',`add = ${a}`],[`is_valid_sub(add, ${k}, "${s.hi}")`,ch==='*'?`오른쪽 ${k}번째 칸은 * → 아무 숫자나 OK`:`오른쪽 ${k}번째 칸은 ${ch} → ${ch}만 통과`,true],['vec.push_back(add); rec_plicand(vec)',`vec = {${vec.join(', ')}}`]],note:ch==='*'?`빈칸(*)이라 0부터 9까지 차례로 넣어 본다. 지금은 ${a}.`:`이 칸은 ${ch}로 적혀 있어서 ${ch}만 들어간다.`,hl:{pcv:mDisp(vec,s.hi),plv:mDisp([],s.jo),focus:'pc'},...st(vec,[])});
   else{const pc=mDec(vec);
    add({L:[111,113,115,118,119,103,105,106],ph:`피승수 = ${pc}`,say:[[`맨 앞자리 (오른쪽 ${k}번째)`,ch==='*'?`0은 금지, 1~9 중 ${a}`:`0은 금지, 적힌 숫자 ${ch}만 통과 → ${a}`,true],['vec.size() == multiplicand_.size()',`${vec.length} == ${s.A} → 피승수 완성`,true],['decode(vec)',`{${vec.join(', ')}} → ${vec.map((d,i)=>`${d}×${10**i}`).join(' + ')} = ${pc}`],['rec_plier(decode(vec), vec2)',`피승수 ${pc}로 승수 채우기 시작`]],note:`피승수가 ${pc}로 정해졌다. 이제 승수 "${s.jo}"의 빈칸을 오른쪽부터 채운다.`,hl:{pcv:String(pc),plv:mDisp([],s.jo),focus:'pl'},...st(vec,[],[['plicand',String(pc)]])});
    rl(pc,vec.slice(),[])}
   if(!lead)rp(vec);vec.pop()}})([]);
 function rl(pc,pv,vec){const k=vec.length,ch=s.jo[s.jo.length-1-k],last=k===s.B-1;
  for(let a=1;a<=9;a++){if(!mSub(a,k,s.jo))continue;const m=pc*a,ok=mIsValid(m,s.mid[k]),nv=[...vec,a],mids=[...vec.map(d=>pc*d),m];
   const say=[[`is_valid_sub(add, ${k}, "${s.jo}")`,ch==='*'?`* 칸 → ${a} 통과`:`이 칸은 ${ch} → ${ch}만 통과 (다른 숫자는 건너뜀)`,true],[`is_valid(plicand * add, middle_[${k}])`,`${pc} × ${a} = ${m} vs "${s.mid[k]}"`,ok]];
   if(!ok){add({L:[85,87,90,91],ph:`승수 ${PLACE[k]} 자리 = ${a}`,say,note:`부분곱 ${m}이 "${s.mid[k]}" 모양과 안 맞는다 → continue로 건너뛴다(가지치기). push_back 전에 걸러지므로 승수 vec에는 ${a}가 들어가지 않는다.`,hl:{pcv:String(pc),plv:mDisp(nv,s.jo),mids,focus:'m'+k},...st(pv,vec,[['plicand',String(pc)]])});continue}
   if(!last){add({L:[85,87,90,93,94],ph:`승수 ${PLACE[k]} 자리 = ${a}`,say:[...say,['vec.push_back(add); rec_plier(plicand, vec)',`승수 vec = {${nv.join(', ')}}`]],note:`부분곱 ${m}이 "${s.mid[k]}" 모양과 맞는다 → 다음 자리로.`,hl:{pcv:String(pc),plv:mDisp(nv,s.jo),mids,focus:'m'+k},...st(pv,nv,[['plicand',String(pc)]])});rl(pc,pv,nv);continue}
   const pl=mDec(nv),pr=pc*pl,ok2=mIsValid(pr,s.seki);if(ok2)res.push([pc,pl]);
   add({L:[85,87,90,93,94,74,76,78,...(ok2?[80]:[])],ph:`${pc} × ${pl}`,say:[...say,['vec.size() == multiplier_.size()','승수 완성',true],['int64_t plier = decode(vec)',`{${nv.join(', ')}} → ${pl}`],['is_valid(plicand * plier, product_)',`${pc} × ${pl} = ${pr} vs "${s.seki}"`,ok2],...(ok2?[['res_.emplace_back(plicand, plier)',`답 추가: ${pc} × ${pl}`]]:[])],note:ok2?`곱 ${pr}이 "${s.seki}" 모양과 맞는다 → 답!`:`부분곱은 맞지만 곱 ${pr}이 "${s.seki}" 모양이 아니다 → 버림.`,hl:{pcv:String(pc),plv:String(pl),mids,prod:pr,focus:'pr'},...st(pv,nv,[['plicand',String(pc)],['plier',String(pl)]])})}}
 add({L:[148,151,152,153,154,155],ph:'출력',say:[['res.size()',`해 ${res.length}개`],...res.map(([a,b],i)=>[`${i} th solution`,`${a} * ${b} = ${a*b}`])],note:`가능한 식은 ${res.length}개. 출력 순서는 찾은 순서(피승수의 일의 자리 0 → 9 순)다.`,hl:res.length?{pcv:String(res[0][0]),plv:String(res[0][1]),mids:String(res[0][1]).split('').reverse().map(d=>res[0][0]*d),prod:res[0][0]*res[0][1]}:{},...st([],[])});
 return R};

WALK_X.bmaze=s=>{const B=s.board,H=B.length,W=B[0].length,{S,G}=mazeFind(B),R={vis:{type:'mgrid',board:B},steps:[]};
 const dist=B.map(r=>[...r].map(()=>-1)),arrow=B.map(r=>[...r].map(()=>null)),nodes=[];const P=c=>`(${c[0]},${c[1]})`;
 const add=(o,ex)=>R.steps.push({...o,hl:{d:dist.map(r=>r.slice()),arrow:arrow.map(r=>r.slice()),...ex},Q:[[`nodes.back() = ${Math.max(0,nodes.length-1)}층`,(nodes[nodes.length-1]||[]).map(P)],...(o.nex?[['nex (다음 층)',o.nex.map(P)]]:[])],V:o.V||[]});
 add({L:[22,25,28,31],ph:'준비',say:[['int H = board.size(), W = board[0].size()',`H = ${H}, W = ${W}`],['dist, arrow',`모든 칸 NOTIN(−1)으로 채움`]],note:`S = ${P(S)}, G = ${P(G)}. 아직 아무 칸에도 숫자가 없다.`},{});
 nodes.push([S]);dist[S[0]][S[1]]=0;
 add({L:[34,35],ph:'0층 = {S}',say:[['nodes.push_back(vector<Cor>(1, start))',`0층 = {${P(S)}}`],['dist[start] = 0',`dist${P(S)} = 0`]],note:'출발 칸에 0을 적는다. 이제 0이 적힌 칸에서 한 걸음 갈 수 있는 칸을 찾는다.'},{layer:[S]});
 while(nodes[nodes.length-1].length){const k=nodes.length-1,cur=nodes[k],nex=[];
  add({L:[38,40,43],ph:`${k}층 넓히기 시작`,say:[['while (!nodes.back().empty())',`${k}층에 칸 ${cur.length}개 → 계속`,true],['const vector<Cor>& cur = nodes.back()',`cur = {${cur.map(P).join(', ')}}`]],note:`숫자 ${k}가 적힌 칸들에서 한 걸음 갈 수 있는 새 칸에 ${k+1}을 적을 차례다.`,nex:[]},{layer:cur});
  for(const c of cur){const [x,y]=c,say=[],L=[44,46,49,50,51],got=[];
   MDIR.forEach(([dx,dy],d)=>{const a=x+dx,b=y+dy,n=`${MDN[d]} (${a},${b})`;
    if(a<0||a>=H){say.push([n,'보드 밖 → continue']);L.push(54);return}if(b<0||b>=W){say.push([n,'보드 밖 → continue']);L.push(55);return}
    if(B[a][b]==='#'){say.push([n,'벽 # → continue']);L.push(58);return}if(dist[a][b]!==-1){say.push([n,`이미 ${dist[a][b]} 적힘 → continue`]);L.push(61);return}
    dist[a][b]=dist[x][y]+1;arrow[a][b]=[x,y];nex.push([a,b]);got.push([a,b]);say.push([n,`dist = ${dist[x][y]} + 1 = ${dist[a][b]}, 화살표 → (${x},${y})`,true]);L.push(64,65,66)});
   add({L:[...new Set(L)].sort((p,q)=>p-q),ph:`칸 (${x},${y}) 의 4방향`,say,note:got.length?`(${x},${y})에서 새로 ${got.map(P).join(', ')}에 ${dist[x][y]+1}을 적었다. 그 칸의 화살표는 (${x},${y})를 가리킨다.`:`(${x},${y})에서는 새로 갈 칸이 없다 (밖 · 벽 · 이미 적힌 칸뿐).`,nex:nex.slice(),V:[['dist[x][y]',String(dist[x][y])]]},{layer:cur,cur:c,nex:nex.slice()})}
  nodes.push(nex);
  add({L:[71],ph:`${k+1}층 완성`,say:[['nodes.push_back(nex)',nex.length?`${k+1}층 = {${nex.map(P).join(', ')}}`:`${k+1}층 = { } (비어 있음)`]],note:nex.length?`숫자 ${k+1}이 적힌 칸 ${nex.length}개가 다음 층이 된다.`:'새로 적은 칸이 없다 → 더 퍼질 곳이 없으니 while이 끝난다.'},{layer:nex})}
 add({L:[38],ph:'BFS 끝',say:[['while (!nodes.back().empty())','마지막 층이 비었다 → 종료',false]],note:`G까지의 거리 dist${P(G)} = ${dist[G[0]][G[1]]}.`},{});
 if(dist[G[0]][G[1]]<0){add({L:[75,76,77],ph:'도달 불가',say:[['dist[goal] == NOTIN','true',true],['cout','No Path']],note:'G에 숫자가 없다 = 갈 수 없다.'},{});return R}
 const path=[];let c=G;
 add({L:[75,81,82],ph:'경로 복원 시작',say:[['dist[goal] == NOTIN',`dist = ${dist[G[0]][G[1]]} → 도달 가능`,false],['int cur_x = goal.first, cur_y = goal.second',`cur = ${P(G)}`]],note:'이제 G에서 출발해 화살표를 거꾸로 따라간다. 화살표는 "이 칸에 처음 온 칸"이라서, 따라가면 숫자가 1씩 줄어든다.'},{path:[],cur:G});
 while(arrow[c[0]][c[1]]){const a=arrow[c[0]][c[1]];path.push(c);
  add({L:[85,87,90,91,92],ph:`o 찍기 ${P(c)}`,say:[['arrow[cur] != (NOTIN, NOTIN)','화살표 있음',true],["res[cur_x][cur_y] = 'o'",`${P(c)}에 o (숫자 ${dist[c[0]][c[1]]})`],['cur = arrow[cur]',`→ ${P(a)}`]],note:`${P(c)}의 화살표는 ${P(a)}를 가리킨다. 한 칸 거슬러 올라간다.`},{path:path.slice(),cur:a});c=a}
 add({L:[85],ph:'S 도착',say:[['arrow[cur] != (NOTIN, NOTIN)',`${P(c)} = S는 화살표가 없다 → 멈춤`,false]],note:'S에는 o를 찍지 않는다.'},{path:path.slice(),cur:c});
 add({L:[96,97,98],ph:'출력',say:[['cout << str','o가 찍힌 보드'],['length',String(dist[G[0]][G[1]])]],note:`최단 경로 길이 ${dist[G[0]][G[1]]}. o는 ${path.length}개 (G 포함, S 제외).`},{path:path.slice(),done:true});
 return R};

WALK_X.domino=s=>{const B=s.board,D=domSetup(B),{H,W,L,list}=D,l2r={},r2l={},seen=new Set(),R={vis:{type:'dom',H,W,board:B},steps:[]};L.forEach(l=>l2r[l]=-1);D.R.forEach(r=>r2l[r]=-1);
 const pairs=()=>L.filter(l=>l2r[l]>=0).map(l=>[l,l2r[l]]),cnt=()=>pairs().length,rc=v=>`(${Math.floor(v/W)},${v%W})`;
 const add=o=>R.steps.push({...o,hl:{pairs:pairs(),cur:o.x,tr:o.y,stack:o.stack||[],seen:[...seen],edges:o.edges,marks:o.marks},
  A:[['l2r',L,L.map(l=>String(l2r[l])),{x:o.x}],['r2l',D.R,D.R.map(r=>String(r2l[r])),{y:o.y}],['seen',L,L.map(l=>seen.has(l)?'T':'F'),{x:o.x}]],Q:o.stack&&o.stack.length?[['dfs 호출 사슬',o.stack.map(v=>'dfs('+v+')')]]:[],V:[['매칭 수 (도미노 수)',String(cnt())]]});
 add({L:[161,162,163,164],ph:'입력',say:[['cin >> H >> W',`${H} ${W}`],['cin >> row',B.join(' / ')]],note:`칸 번호 = 행 × ${W} + 열. (i + j)가 짝수인 칸이 "검은 칸"(왼쪽 정점), 홀수면 "흰 칸"(오른쪽 정점). x는 못 쓴다.`});
 L.forEach((l,k)=>{const i=Math.floor(l/W),j=l%W;
  add({L:[111,112,114,117,120,121,122,125,128,131],ph:`간선 만들기 · 칸 ${l}`,say:[[`(i + j) % 2`,`(${i} + ${j}) % 2 = 0 → 검은 칸 = 왼쪽 정점 ${l}`],['bm.add_edge(i * W + j, ni * W + nj)',list[l].map(r=>`${l}–${r}`).join(', ')]],note:(k===0?'흰 칸과 x 칸은 continue로 건너뛰고, 검은 칸에서만 간선을 만든다. ':'')+`칸 ${l}${rc(l)}에 붙어 있는 흰 칸: ${list[l].join(', ')} (아래 → 오른쪽 → 위 → 왼쪽 순).`,x:l,edges:list[l].map(r=>[l,r])})});
 add({L:[64,65],ph:'짝 초기화',say:[['l2r.assign(size_left, -1)','검은 칸 짝 모두 −1'],['r2l.assign(size_right, -1)','흰 칸 짝 모두 −1']],note:'아직 도미노가 하나도 없다.'});
 function dfs(l,stack){const stk=[...stack,l];
  if(seen.has(l)){add({L:[34,36],ph:`dfs(${l})`,say:[['if (seen[l]) return false',`seen[${l}] = true → 이번에 이미 물어본 칸`,true]],note:`${l}에게는 이번 탐색에서 이미 물어봤다 → false (빙빙 돌지 않게).`,x:l,stack:stk});return false}
  seen.add(l);
  add({L:[34,36,39,42],ph:`dfs(${l})`,say:[['if (seen[l]) return false','처음 묻는 칸',false],['seen[l] = true',`seen[${l}] = true`],['for (int r : list[l])',`이웃 흰 칸 ${list[l].join(', ')}`]],note:stack.length?`${stack[stack.length-1]}가 흰 칸을 쓰려면 ${l}가 비켜 줘야 한다. ${l}에게 "다른 흰 칸으로 옮길 수 있니?"라고 묻는다.`:`검은 칸 ${l}${rc(l)}에게 짝을 찾아 준다.`,x:l,stack:stk});
  for(const r of list[l]){const o=r2l[r];
   if(o===-1){l2r[l]=r;r2l[r]=l;add({L:[42,46,47,48,49],ph:`dfs(${l}) · r = ${r}`,say:[['r2l[r] == -1',`r2l[${r}] = −1 → 비어 있음`,true],['l2r[l] = r; r2l[r] = l',`${l} ↔ ${r}`],['return true','성공']],note:`흰 칸 ${r}이 비어 있다 → ${l}과 ${r}을 짝으로 (도미노 하나).`,x:l,y:r,stack:stk});return true}
   add({L:[42,46],ph:`dfs(${l}) · r = ${r}`,say:[['r2l[r] == -1',`r2l[${r}] = ${o} → 이미 ${o}의 짝`,false],['dfs(r2l[r], seen)',`dfs(${o}) 호출 — ${o}가 비켜 줄 수 있나?`]],note:`흰 칸 ${r}은 이미 검은 칸 ${o}가 쓰고 있다. ${o}가 다른 흰 칸으로 옮길 수 있으면 ${r}을 넘겨받는다.`,x:l,y:r,stack:stk});
   if(dfs(o,stk)){l2r[l]=r;r2l[r]=l;add({L:[46,47,48,49],ph:`dfs(${l}) · r = ${r}`,say:[['dfs(r2l[r], seen)',`dfs(${o}) = true`,true],['l2r[l] = r; r2l[r] = l',`${l} ↔ ${r} (자리 넘겨받음)`],['return true','성공']],note:`${o}가 다른 칸으로 옮겼으니 흰 칸 ${r}은 이제 ${l}의 짝. 짝이 하나 늘었다.`,x:l,y:r,stack:stk});return true}
   add({L:[46],ph:`dfs(${l}) · r = ${r}`,say:[['dfs(r2l[r], seen)',`dfs(${o}) = false`,false]],note:`${o}는 옮길 곳이 없다 → 다음 흰 칸을 본다.`,x:l,y:r,stack:stk})}
  add({L:[54],ph:`dfs(${l}) 실패`,say:[['return false',`${l}의 이웃 흰 칸을 다 봤지만 짝을 못 찾음`]],note:`${l}에게는 짝을 찾아 줄 수 없다.`,x:l,stack:stk});return false}
 let round=0;
 while(true){round++;seen.clear();let up=false;const done=L.filter(l=>l2r[l]!==-1);
  add({L:[68,70,73],ph:`while ${round}번째`,say:[['bool update = false',''],['vector<bool> seen(size_left, false)','seen 전부 false로 새로 시작']],note:`짝 ${cnt()}개인 상태에서 짝을 하나 더 늘릴 수 있는지 본다.`});
  for(const l of L){if(l2r[l]!==-1)continue;
   add({L:[76,78,81],ph:`while ${round} · l = ${l}`,say:[['if (l2r[l] != -1) continue',done.length?`짝 있는 ${done.join(', ')}는 건너뜀 → 짝 없는 ${l}`:`${l}은 짝 없음`],['dfs(l, seen)',`dfs(${l}) 시작`]],note:`짝이 없는 검은 칸 ${l}부터 시도한다.`,x:l});
   if(dfs(l,[])){up=true;add({L:[81,82,83],ph:`while ${round} · 성공`,say:[['if (dfs(l, seen))','true',true],['update = true; break',`짝 ${cnt()}개 → while 처음부터`]],note:'짝이 늘면 seen을 지우고 처음부터 다시 찾는다.',x:l});break}
   add({L:[81],ph:`while ${round} · l = ${l} 실패`,say:[['if (dfs(l, seen))','false',false]],note:`${l}은 이번엔 짝을 못 찾았다. 다음 짝 없는 칸으로.`,x:l})}
  if(!up){add({L:[88],ph:'반복 끝',say:[['if (!update) break','이번 while에서 하나도 못 늘림',true]],note:`더 늘릴 수 없다 → 최대 매칭 ${cnt()}개.`});break}}
 const marks=B.map(r=>[...r]);
 pairs().forEach(([l,r])=>{const li=Math.floor(l/W),lj=l%W,ri=Math.floor(r/W),rj=r%W,h=li===ri,c=h?'-':'|';marks[li][lj]=c;marks[ri][rj]=c;
  add({L:[140,141,142,143,145,...(h?[147,148]:[151,152])],ph:`보드에 그리기 ${l}–${r}`,say:[['li = l / W, lj = l % W',`${l} → ${rc(l)}`],['ri = r / W, rj = r % W',`${r} → ${rc(r)}`],['if (li == ri)',`${li} == ${ri}`,h],[h?"board = '-'":"board = '|'",h?'가로 도미노':'세로 도미노']],note:`짝 ${l}–${r}을 ${h?'가로(-)':'세로(|)'} 도미노로 표시.`,x:l,y:r,marks:marks.map(r=>r.join(''))})});
 add({L:[155,167,170,171],ph:'출력',say:[['num of domino',String(cnt())],...marks.map((r,i)=>[`${i}행`,r.join('')])],note:`도미노 ${cnt()}개. 남은 칸 ${B.join('').split('').filter(c=>c==='.').length-2*cnt()}개는 덮지 못한다.`,marks:marks.map(r=>r.join(''))});
 return R};
