// 예제 입력 · 출력과 "이 줄은 무슨 뜻인지" 풀이. 모든 그림 · 실행이 이 예제로 돌아간다.
// SAMPLE(p, pi) → {inp:[[줄들, 뜻]], out:[[줄들, 뜻]]}
function SAMPLE(p,pi){const s=p.sim,t=s.t;pi=pi||0;let S;try{S=SIMS[t]?SIMS[t](s,pi):null}catch(e){S=null}
 const xv=k=>S&&S.extra&&S.extra[k]?S.extra[k].val:'';
 if(t==='dijA'){const G=GRAPHS[s.g];return{inp:[[[`${G.n}`],`도시 ${G.n}개`],[[`${G.E.length}`],`버스 ${G.E.length}대`],[G.E.map(e=>e.join(' ')),'버스 한 대 = 출발 도시 · 도착 도시 · 요금 (한 방향)'],[[`${s.s} ${s.e}`],`${s.s}번 도시에서 ${s.e}번 도시까지의 최소 요금을 묻는다`]],out:[[[xv(0)],`${s.s} → ${s.e} 최소 요금`]]}}
 if(t==='nm'){const L=S.rows.map(r=>r.c[1]);return{inp:[[[`${s.n} ${s.m}`],`1~${s.n} 중에서 ${s.m}개를 골라 줄 세우기`]],out:[[L,`가능한 수열 ${L.length}개, 사전 순 (한 줄에 하나)`]]}}
 if(t==='queen')return{inp:[[[`${s.n}`],`${s.n} × ${s.n} 판에 퀸 ${s.n}개`]],out:[[['2'],'서로 공격하지 않게 놓는 방법의 수']]};
 if(t==='trav'){const T=[['A','B','C'],['B','D','.'],['C','E','F'],['E','.','.'],['F','.','G'],['D','.','.'],['G','.','.']];return{inp:[[['7'],'노드 7개'],[T.map(r=>r.join(' ')),'노드 · 왼쪽 자식 · 오른쪽 자식 (. = 자식 없음)']],out:[[[S.rows[0].c[1]],'1줄: 전위 순회'],[[S.rows[1].c[1]],'2줄: 중위 순회'],[[S.rows[2].c[1]],'3줄: 후위 순회']]}}
 if(t==='prim'||t==='kruskal'){const G=GRAPHS[s.g];return{inp:[[[`${G.n}`],`컴퓨터 ${G.n}대`],[[`${G.E.length}`],`연결할 수 있는 선 ${G.E.length}개`],[G.E.map(e=>e.join(' ')),'a b c = a와 b를 잇는 비용 c (양방향)']],out:[[[xv(0)],'모든 컴퓨터를 잇는 최소 비용']]}}
 if(t==='uf'){const outs=S.rows.map(r=>r.c[r.c.length-1]).filter(Boolean);return{inp:[[[`${s.n} ${s.ops.length}`],`원소 0~${s.n}, 연산 ${s.ops.length}개`],[s.ops.map(o=>o.join(' ')),'0 a b = a와 b의 집합을 합친다 · 1 a b = 같은 집합인지 묻는다']],out:[[outs,'1로 시작한 연산마다 YES / NO 한 줄']]}}
 if(t==='virus')return{inp:[[[`${s.n}`],`컴퓨터 ${s.n}대`],[[`${s.ed.length}`],`연결된 쌍 ${s.ed.length}개`],[s.ed.map(e=>e.join(' ')),'서로 연결된 두 컴퓨터 번호']],out:[[[xv(0)],'1번 컴퓨터 때문에 감염되는 컴퓨터 수 (1번 제외)']]};
 if(t==='work')return{inp:[[[`${s.work.length}`],`작업 ${s.work.length}개`],[s.work.map((w,i)=>[w,s.pre[i].length,...s.pre[i]].join(' ')),'i번째 줄 = 작업 i: 걸리는 시간 · 먼저 끝나야 하는 작업 수 · 그 작업 번호들']],out:[[[xv(0)],'모든 작업을 끝내는 최소 시간']]};
 if(t==='topo')return{inp:[[[`${s.n} ${s.ed.length}`],s.pq?`문제 ${s.n}개, 순서 정보 ${s.ed.length}개`:`학생 ${s.n}명, 키 비교 ${s.ed.length}번`],[s.ed.map(e=>e.join(' ')),s.pq?'a b = a번 문제를 b번보다 먼저 풀어야 한다':'a b = a가 b보다 앞에 서야 한다']],out:[[[xv(0)],s.pq?'푸는 순서 (가능하면 번호가 작은 = 쉬운 문제부터)':'줄 선 순서 (답이 여러 개일 수 있다. 이 코드가 내는 답)']]};
 if(t==='bf'){const P0=s.presets[pi],ans=xv(s.worm?0:0);
  if(s.worm)return{inp:[[['1'],'테스트 케이스 1개 (실제 입력은 여러 개가 이어진다)'],[[`${P0.n} ${P0.road.length} ${P0.worm.length}`],`지점 ${P0.n}개, 도로 ${P0.road.length}개, 웜홀 ${P0.worm.length}개`],[P0.road.map(e=>e.join(' ')),'도로: S E T = S와 E 사이 양방향, T초 걸림'],[P0.worm.map(e=>e.join(' ')),'웜홀: S E T = S → E 한 방향, 시간이 T초 되돌아감']],out:[[[ans],'출발한 곳으로 시간이 줄어든 채 돌아올 수 있으면 YES']]};
  return{inp:[[[`${P0.n} ${P0.E.length}`],`도시 ${P0.n}개, 버스 ${P0.E.length}개`],[P0.E.map(e=>e.join(' ')),'A B C = A → B, 걸리는 시간 C (음수면 시간이 되돌아감)']],out:[[ans==='-1'?['-1']:ans.split(' '),ans==='-1'?'시간을 무한히 되돌릴 수 있으면(음수 사이클) -1 하나만':'2번, 3번 … 도시까지의 가장 빠른 시간 (한 줄에 하나, 못 가면 -1)']]}}
 if(t==='mushi'){const all=[];mushiAll(s).forEach(({pc,sols})=>sols.forEach(pl=>all.push([pc,pl])));
  return{inp:[[[`${s.A} ${s.B}`],`피승수 ${s.A}자리, 승수 ${s.B}자리`],[[s.hi],'피승수 모양 (* = 벌레가 먹어서 안 보이는 숫자)'],[[s.jo],'승수 모양'],[s.mid,`부분곱 ${s.B}줄: 위에서부터 피승수 × (승수의 일의 자리), × (십의 자리) …`],[[s.seki],'곱 모양']],
   out:[[['Mushikuizan Input: '],'맨 처음 cout으로 나오는 안내 문구'],[[`The num of solutions: ${all.length}`],'가능한 식의 개수'],[all.map(([a,b],i)=>`${i} th solution: ${a} * ${b} = ${a*b}`),'찾은 식을 하나씩 (0번부터)']]}}
 if(t==='bmaze'){const M=mazeRun(s.board);return{inp:[[[`${M.H} ${M.W}`],`세로 ${M.H}칸, 가로 ${M.W}칸`],[s.board,'보드: S 출발, G 도착, # 벽, . 길']],out:[[['Maze Input: '],'맨 처음 안내 문구'],[['----- solution -----'],'구분선'],[M.res,'최단 경로를 o로 표시한 보드 (S는 그대로)'],[[`length = ${M.len}`],'최단 경로의 길이 (걸음 수)']]}}
 if(t==='domino'){const D=domSetup(s.board),m=SIMS.domino(s);return{inp:[[[`${D.H} ${D.W}`],`세로 ${D.H}칸, 가로 ${D.W}칸`],[s.board,'보드: . 빈칸, x 못 쓰는 칸']],out:[[['Domino Tiling Input:'],'맨 처음 안내 문구'],[[`num of domino: ${m.extra[0].val}`],'깔 수 있는 도미노의 최대 개수'],[m.extra[1].val.split('/'),'- 가로 도미노, | 세로 도미노']]}}
 return null}
