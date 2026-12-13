// 시간복잡도 페이지(bigo.js)의 표를 독립적으로 대조한다.
// 사용: node tools/verify-bigo.js [g++ 경로]   (g++가 있으면 실제 C++ 실행 횟수와도 대조)
const path=require('path'),fs=require('fs'),os=require('os'),cp=require('child_process');
const B=require(path.join(__dirname,'..','bigo.js'));
let bad=0,ok=0;const fail=m=>{bad++;console.log('✗ '+m)},pass=()=>ok++;
const chk=(c,m)=>c?pass():fail(m);

/* 1. 단계 수 표: 식 ↔ JS 실제 세기 */
for(const t of B.TABLES){
 const pts=B.points(t.dom);
 t.rows.forEach((r,i)=>{if(r[4])chk(r[1]===0&&r[2]===0&&r[3]===0,`${t.id} ${i}행 고정 줄은 0`);
  chk(B.same(r[3],`(${r[1]})*(${r[2]})`,t.dom),`${t.id} ${i}행: 총 단계 ${r[3]} ≠ s/e × 빈도`)});
 chk(B.same(t.total,t.rows.map(r=>`(${r[3]})`).join('+'),t.dom),`${t.id}: Total ${t.total} ≠ 행 합`);
 for(const v of pts){const c=t.count(v);
  t.rows.forEach((r,i)=>{const f=B.parse(String(r[2]));const want=+r[1]===0?0:f(v);chk(Math.abs(want-c[i])<1e-9,`${t.id} ${JSON.stringify(v)} ${i}행 "${r[0].trim()}": 표 빈도 ${want}, 실제 ${c[i]}`)});
  const tot=t.rows.reduce((s,r,i)=>s+B.parse(String(r[1]))(v)*c[i],0);chk(Math.abs(B.parse(t.total)(v)-tot)<1e-9,`${t.id} ${JSON.stringify(v)}: Total`)}
 // 함수 호출 줄: s/e = 불린 함수의 실제 단계 수
 t.rows.forEach((r,i)=>{if(!r[5])return;const callee=B.TABLES.find(x=>x.id===r[5]);chk(B.same(String(r[1]),callee.total,t.dom),`${t.id} ${i}행: s/e ${r[1]} ≠ ${r[5]} Total`);
  for(const v of pts){const cc=callee.count(v);const real=callee.rows.reduce((s,q,k)=>s+B.parse(String(q[1]))(v)*cc[k],0);chk(Math.abs(B.parse(String(r[1]))(v)-real)<1e-9,`${t.id} ${JSON.stringify(v)}: 호출 s/e ${r[1]} vs 실제 ${real}`)}});
 // Big-O: 큰 n에서 Total / g 가 상수로 수렴
 const g=B.parse(t.big.replace('logn','log n'));const big=t.vars.length===2?[{rows:1e3,cols:1e3},{rows:1e6,cols:1e6}]:[{n:2**10},{n:2**20}];
 const r1=B.parse(t.total)(big[0])/g(big[0]),r2=B.parse(t.total)(big[1])/g(big[1]);chk(r1>0.5&&r2>0.5&&r2<10&&Math.abs(r1-r2)/r2<0.2,`${t.id}: Big-O ${t.big} 이 Total ${t.total} 과 안 맞음 (${r1}, ${r2})`);
}

/* 2. 실제 C++ 실행 횟수 */
const gxx=process.argv[2];
if(gxx){const src=`#include <cstdio>
long long C[12];void Z(){for(int i=0;i<12;i++)C[i]=0;}void P(const char*id,int a,int b){printf("%s %d %d",id,a,b);for(int i=0;i<12;i++)printf(" %lld",C[i]);printf("\\n");}
float sum(float list[], int n){float tempsum=0;C[2]++;int i;for(i=0;(C[4]++,i<n);i++){C[5]++;tempsum+=list[i];}C[6]++;return tempsum;}
float rsum(float list[], int n){C[2]++;if(n){C[3]++;return rsum(list,n-1)+list[n-1];}C[4]++;return list[0];}
int a[8][8],b[8][8],c[8][8];
void add(int rows,int cols){int i,j;for(i=0;(C[3]++,i<rows);i++)for(j=0;(C[4]++,j<cols);j++){C[5]++;c[i][j]=a[i][j]+b[i][j];}}
int sumC(int n){int s=0;C[2]++;for(int i=1;(C[3]++,i<=n);i++)for(int j=1;(C[4]++,j<=n);j++){C[5]++;s=s+1;}C[6]++;return s;}
int tri(int n){int cnt=0;C[2]++;for(int i=0;(C[3]++,i<n);i++)for(int j=0;(C[4]++,j<i);j++){C[5]++;cnt++;}C[6]++;return cnt;}
int halves(int n){int k=0;C[2]++;for(int i=1;(C[3]++,i<n);i*=2){C[4]++;k++;}C[5]++;return k;}
int f1(int n){int s=0;C[2]++;for(int i=1;(C[3]++,i<n);i++){C[4]++;s+=i;}C[5]++;return s;}
int g2(int n){int s=0;C[2]++;for(int i=0;(C[3]++,i<n);i+=2){C[4]++;s+=i;}C[5]++;return s;}
int h3(int n){int e=0;C[2]++;int o=0;C[3]++;for(int i=0;(C[4]++,i<n);i++){C[5]++;if(i%2==0){C[6]++;e++;}else{C[8]++;o++;}}C[9]++;return e+o*0;}
int srch(int a[],int n,int x){for(int i=0;(C[2]++,i<n);i++){C[3]++;if(a[i]==x){C[4]++;return i;}}C[5]++;return -1;}
int dw(int n){int i=0;C[2]++;do{C[4]++;i++;}while(C[5]++,i<n);C[6]++;return i;}
int halve(int n){int k=0;C[2]++;while(C[3]++,n>1){C[4]++;n=n/2;C[5]++;k++;}C[7]++;return k;}
int upper(int n){int c=0;C[2]++;for(int i=0;(C[3]++,i<n);i++)for(int j=i;(C[4]++,j<n);j++){C[5]++;c++;}C[6]++;return c;}
int ma[8][8],mb[8][8],mc[8][8];
void mult(int n){for(int i=0;(C[2]++,i<n);i++)for(int j=0;(C[3]++,j<n);j++){C[4]++;mc[i][j]=0;for(int k=0;(C[5]++,k<n);k++){C[6]++;mc[i][j]+=ma[i][k]*mb[k][j];}}}
float avg(float list[],int n){C[2]++;float s=sum(list,n);C[3]++;return s/n;}
int fact(int n){C[2]++;if(n<=1){C[3]++;return 1;}C[4]++;return n*fact(n-1);}
int main(){float L[16]={0};int A[16];for(int i=0;i<16;i++)A[i]=i;
 for(int n=1;n<=8;n++){Z();f1(n);P("for1",n,0);Z();dw(n);P("dw",n,0);Z();fact(n);P("fact",n,0);}
 for(int n=0;n<=10;n+=2){Z();g2(n);P("step2",n,0);Z();h3(n);P("evens",n,0);}
 for(int n=0;n<=7;n++){Z();srch(A,n,-5);P("search",n,0);Z();upper(n);P("upper",n,0);}
 for(int n=0;n<=6;n++){Z();mult(n);P("mult",n,0);}
 for(int n=1;n<=128;n*=2){Z();halve(n);P("halve",n,0);}
 for(int n=0;n<=7;n++){Z();sum(L,n);P("sum",n,0);Z();rsum(L,n);P("rsum",n,0);Z();sumC(n);P("sumc",n,0);Z();tri(n);P("tri",n,0);}
 for(int r=0;r<=4;r++)for(int q=0;q<=4;q++){Z();add(r,q);P("add",r,q);}
 for(int n=1;n<=128;n*=2){Z();halves(n);P("half",n,0);}
 for(int n=0;n<=7;n++){long long A=0,D=0,M=0;long long s;s=n*n;A++;M++;printf("opsA %d %lld %lld %lld\\n",n,A,D,M);
  A=D=M=0;s=0;for(int i=1;i<=n;i++){s=s+n;D++;A++;}printf("opsB %d %lld %lld %lld\\n",n,A,D,M);
  A=D=M=0;s=0;for(int i=1;i<=n;i++)for(int j=1;j<=n;j++){s=s+1;D++;A++;}printf("opsC %d %lld %lld %lld\\n",n,A,D,M);}
}`;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bigo-'));fs.writeFileSync(path.join(dir,'b.cpp'),src);
 cp.execFileSync(gxx,['-O0','-o',path.join(dir,'b.exe'),path.join(dir,'b.cpp')]);
 const out=cp.execFileSync(path.join(dir,'b.exe')).toString().trim().split(/\r?\n/);let runs=0;
 for(const line of out){const w=line.split(' ');
  if(w[0].startsWith('ops')){const k='ABC'.indexOf(w[0][3]),n=+w[1],[A,D,M]=w.slice(2).map(Number);const ans=B.OPS.ans[k],v={n};
   const e=s=>B.parse(s)(v);chk(e(ans[0])===A&&e(ans[1])===D&&e(ans[2])===M&&e(ans[3])===0&&e(ans[4])===A+D+M,`연산표 ${w[0]} n=${n}: 표 ${ans.map(e)} / 실제 ${A},${D},${M}`);
   const j=B.OPS.count[k](n);chk(j.a===A&&j.d===D&&j.m===M,`연산표 JS 세기 ${w[0]} n=${n}`);runs++;continue}
  const t=B.TABLES.find(x=>x.id===w[0]);const v=t.vars.length===2?{rows:+w[1],cols:+w[2]}:{n:+w[1]};const real=w.slice(3).map(Number),js=t.count(v);
  for(let i=0;i<t.rows.length;i++)chk(real[i]===js[i],`C++ ${t.id} ${JSON.stringify(v)} ${i}행: C++ ${real[i]} / JS ${js[i]}`);runs++}
 console.log(`C++ 실행 ${runs}건 대조`)}
else console.log('(g++ 경로 없음 — C++ 대조는 건너뜀)');

/* 3. 연산 횟수 표 ↔ JS 세기 */
for(let k=0;k<3;k++)for(const n of B.OPS.dom.n){const j=B.OPS.count[k](n),v={n},e=s=>B.parse(s)(v),a=B.OPS.ans[k];
 chk(e(a[0])===j.a&&e(a[1])===j.d&&e(a[2])===j.m&&e(a[3])===j.v&&e(a[4])===j.a+j.d+j.m+j.v,`연산표 ${k} n=${n}`)}

/* 4. 증가율 표 ↔ BigInt */
const fact=n=>{let r=1n;for(let i=2n;i<=n;i++)r*=i;return r};
const lg=n=>BigInt(Math.round(Math.log2(n)));
const FN=[n=>1n,n=>lg(n),n=>BigInt(n),n=>BigInt(n)*lg(n),n=>BigInt(n)**2n,n=>BigInt(n)**3n,n=>2n**BigInt(n),n=>fact(BigInt(n))];
B.GROWTH.rows.forEach(([lab,vals],i)=>vals.forEach((s,j)=>{const n=B.GROWTH.ns[j];chk(String(FN[i](n))===s,`증가율 ${lab} n=${n}: 표 ${s}, 실제 ${FN[i](n)}`)}));
const f32=fact(32n).toString();chk(f32.length===36&&f32.startsWith('263'),'32! ≈ 2.63 × 10³⁵');chk(B.GROWTH.fixed['7,4']===fact(16n).toString(),'16! 고정값');

/* 5. 순차 탐색 */
const S=B.SEQS;const res=S.rows.map(([a,x])=>{let c=0;for(let i=0;i<a.length;i++){c++;if(a[i]===x)return[i,c]}return[-1,c]});
chk(JSON.stringify(res)===JSON.stringify([[0,1],[9,10],[5,6],[7,8]]),`순차 탐색 결과 ${JSON.stringify(res)}`);
const n10=10;let avg=0;for(let i=1;i<=n10;i++)avg+=i;avg/=n10;chk(+S.sum[2][1]===avg&&+S.sum[0][1]===1&&+S.sum[1][1]===n10,'순차 탐색 최선·평균·최악');

/* 6. Big-O 판정: c, n₀ 부등식과 하한(f ≥ g) — 정수 n에서 BigInt, log 들어간 것은 실수 */
const F={'5':n=>5n,'2n + 1':n=>2n*n+1n,'3n² + 100':n=>3n*n*n+100n,'5·2ⁿ + 10n² + 100':n=>5n*2n**n+10n*n*n+100n,'3n + 2':n=>3n*n+2n,'3n + 3':n=>3n*n+3n,'100n + 6':n=>100n*n+6n,
 '10n² + 4n + 2':n=>10n*n*n+4n*n+2n,'6·2ⁿ + n²':n=>6n*2n**n+n*n,'10':n=>10n,'5n² + 6':n=>5n*n*n+6n,'2n³ + 1':n=>2n*n**3n+1n,'2n³ + 5n² + 6':n=>2n*n**3n+5n*n*n+6n,'1000n + n²':n=>1000n*n+n*n,'n³ + 2ⁿ':n=>n**3n+2n**n,'n! + 2ⁿ':n=>fact(n)+2n**n};
const G={'1':n=>1n,'n':n=>n,'n^2':n=>n*n,'n^3':n=>n**3n,'2^n':n=>2n**n,'n!':n=>fact(n)};
const FR={'3n log n + 2n':n=>3*n*Math.log2(n)+2*n,'log n + 100':n=>Math.log2(n)+100},GR={'nlogn':n=>n*Math.log2(n),'logn':n=>Math.log2(n)};
for(const [f,g,c,n0] of B.JUDGE){
 if(F[f]){chk(!!G[g],`판정 ${f}: g`);const hi=n0+1500;let okU=true,okL=true,tight=true;
  for(let n=BigInt(n0);n<=BigInt(hi);n++){const fv=F[f](n),gv=G[g](n);if(fv>BigInt(c)*gv)okU=false;if(fv<gv)okL=false}
  if(n0>1){const m=BigInt(n0-1);tight=F[f](m)>BigInt(c)*G[g](m)}
  chk(okU,`판정 ${f}: n ≥ ${n0} 에서 ≤ ${c}·${g} 가 아님`);chk(okL,`판정 ${f}: f ≥ ${g} (하한) 아님`)}
 else if(FR[f]){let okU=true,okL=true;for(let n=n0;n<=n0+5000;n++){const fv=FR[f](n),gv=GR[g](n);if(fv>c*gv+1e-9)okU=false;if(fv<gv-1e-9)okL=false}
  chk(okU,`판정 ${f}: 상한`);chk(okL,`판정 ${f}: 하한`)}
 else fail(`판정 ${f}: 검사 함수 없음`);
 chk(!!B.GSHOW[g],`판정 ${f}: 표시 이름`)}

/* 7. 채점기 */
const D={n:[0,1,2,3,4,5,6,7]},DR={rows:[0,1,2,3],cols:[0,1,2,3]},DL={n:[1,2,4,8,16,32]};
const yes=[['n+1','1+n',D],['n(n+1)','n^2+n',D],['n(n+1)','n²+n',D],['n(n+1)/2','(n^2+n)/2',D],['n(n-1)/2','n*(n−1)/2',D],['2n²+2n+3','2n^2+2n+3',D],['2n^2+2n+3','2(n^2+n)+3',D],
 ['rows(cols+1)','rows·cols+rows',DR],['rows*cols+rows','r(c+1)',DR],['2rows*cols+2rows+1','2·rows·cols + 2·rows + 1',DR],['rowscols','cols rows',DR],['row*(col+1)','rows·cols+rows',DR],
 ['log n+1','lg n + 1',DL],['log n+1','log2 n+1',DL],['log n+1','log(n)+1',DL],['2log n+3','2 log₂n + 3',DL],['2log n+3','log n + log n + 3',DL],['n','n',D],['0','0',D]];
const no=[['n+1','n',D],['n(n+1)','n^2',D],['n(n+1)/2','n(n-1)/2',D],['2n+3','2n+2',D],['rows(cols+1)','rows·cols',DR],['rows(cols+1)','cols(rows+1)',DR],['log n+1','log n',DL],['n+1','n+',D],['n+1','',D],['n+1','x+1',D],['2n^2+2n+3','2n^2+2n+2',D]];
yes.forEach(([a,b,d])=>chk(B.same(b,a,d),`채점: "${b}" 은 "${a}" 와 같아야 함`));no.forEach(([a,b,d])=>chk(!B.same(b,a,d),`채점: "${b}" 은 "${a}" 와 달라야 함`));
const oy=[['n','O(n)'],['n','n'],['n^2','O(n²)'],['n^2','n^2'],['n^2','O(n2)'],['n^2','O(n * n)'.replace(' * n','^2')],['nlogn','O(n log n)'],['nlogn','nlgn'],['nlogn','n·log n'],['logn','O(log n)'],['logn','lg n'],['logn','log(n)'],['2^n','O(2ⁿ)'],['2^n','2^n'],['n!','O(n!)'],['1','O(1)'],['n^3','n³'],['rows*cols','O(rows·cols)'],['rows*cols','rows*cols'],['rows*cols','O(cols·rows)'],['rows*cols','rc']];
const on=[['n','O(2n)'],['n','2n'],['n^2','n'],['nlogn','n'],['2^n','n^2'],['n','O(n²)'],['n','O(n+1)'],['rows*cols','rows'],['1','']];
oy.forEach(([a,b])=>chk(B.sameO(b,a),`Big-O 채점: "${b}" = "${a}"`));on.forEach(([a,b])=>chk(!B.sameO(b,a),`Big-O 채점: "${b}" ≠ "${a}"`));

console.log(`${ok} 통과 · ${bad} 틀림`);process.exit(bad?1:0);
