// 시간복잡도 (이가연 선생님 · cf) algorithm measurement) — 데이터와 채점 함수
// 표의 숫자는 tools/verify-bigo.js 가 실제 C++ 실행·BigInt 계산으로 대조한다.
const BIGO=(()=>{

/* ── 식 계산기: "n+1", "rows·(cols+1)", "2n²+2n+3", "n(n+1)/2", "2log n + 3" ── */
const NAMES=[['log2','log'],['log','log'],['lg','log'],['rows','rows'],['row','rows'],['cols','cols'],['col','cols'],['n','n'],['r','rows'],['c','cols']];
function lex(s){s=String(s).toLowerCase().replace(/[·•×∙⋅]/g,'*').replace(/²/g,'^2').replace(/³/g,'^3').replace(/ⁿ/g,'^n').replace(/[−–]/g,'-').replace(/log_2/g,'log2').replace(/log₂/g,'log2');
 const t=[];let i=0;
 while(i<s.length){const ch=s[i];
  if(/\s/.test(ch)){i++;continue}
  if(/[0-9.]/.test(ch)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;const v=+s.slice(i,j);if(isNaN(v))return null;t.push({k:'num',v});i=j;continue}
  if(/[a-z]/.test(ch)){let j=i;while(j<s.length&&/[a-z]/.test(s[j]))j++;let w=s.slice(i,j);
   if(w.endsWith('log')&&s[j]==='2'&&!/[0-9]/.test(s[j+1]||'')){w+='2';j++}
   while(w){const m=NAMES.find(([a])=>w.startsWith(a));if(!m)return null;t.push(m[1]==='log'?{k:'fn'}:{k:'var',v:m[1]});w=w.slice(m[0].length)}
   i=j;continue}
  if('+-*/^()'.includes(ch)){t.push({k:ch});i++;continue}
  return null}
 return t}
function parse(s){const t=lex(s);if(!t||!t.length)return null;let p=0;
 const peek=()=>t[p],eat=k=>{if(t[p]&&t[p].k===k){p++;return true}return false};
 const startsPrim=x=>x&&(x.k==='num'||x.k==='var'||x.k==='('||x.k==='fn');
 function expr(){let a=term();if(!a)return null;for(;;){if(eat('+')){const b=term();if(!b)return null;const x=a;a=e=>x(e)+b(e)}else if(eat('-')){const b=term();if(!b)return null;const x=a;a=e=>x(e)-b(e)}else return a}}
 function term(){let a=unary();if(!a)return null;for(;;){if(eat('*')){const b=unary();if(!b)return null;const x=a;a=e=>x(e)*b(e)}else if(eat('/')){const b=unary();if(!b)return null;const x=a;a=e=>x(e)/b(e)}else if(startsPrim(peek())){const b=power();if(!b)return null;const x=a;a=e=>x(e)*b(e)}else return a}}
 function unary(){if(eat('-')){const a=unary();return a&&(e=>-a(e))}return power()}
 function power(){const a=prim();if(!a)return null;if(eat('^')){const b=unary();return b&&(e=>Math.pow(a(e),b(e)))}return a}
 function prim(){const x=peek();if(!x)return null;
  if(x.k==='num'){p++;return()=>x.v}
  if(x.k==='var'){p++;return e=>e[x.v]}
  if(x.k==='fn'){p++;const a=power();return a&&(e=>Math.log2(a(e)))}
  if(eat('(')){const a=expr();if(!a||!eat(')'))return null;return a}
  return null}
 const f=expr();return f&&p===t.length?f:null}
function points(dom){let pts=[{}];Object.keys(dom).forEach(k=>{const n=[];pts.forEach(o=>dom[k].forEach(v=>n.push({...o,[k]:v})));pts=n});return pts}
function same(inp,ans,dom){const a=parse(inp),b=parse(ans);if(!a||!b)return false;
 return points(dom).every(e=>{const x=a(e),y=b(e);return isFinite(x)&&isFinite(y)&&Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(y))})}

/* ── Big-O 꼴 비교: "O(n log n)", "nlogn", "O(n^2)", "n²" ── */
function canonO(s){let t=String(s).toLowerCase().replace(/\s+/g,'').replace(/²/g,'^2').replace(/³/g,'^3').replace(/ⁿ/g,'^n').replace(/[·•×∙⋅*]/g,'');
 const m=t.match(/^[oθΩω]\((.*)\)$/);if(m)t=m[1];
 t=t.replace(/log_?2|lg|log₂/g,'log').replace(/log\(n\)/g,'logn').replace(/^n2$/,'n^2').replace(/^n3$/,'n^3').replace(/^2n$/,'×').replace(/\(n\)!/,'n!');
 t=t.replace(/rows?|r(?=c|$)/g,'R').replace(/cols?|c(?=r|$)/g,'C');if(t==='CR')t='RC';
 return t}
const sameO=(inp,ans)=>!!String(inp).trim()&&canonO(inp)===canonO(ans);

/* ── 1. 단계 수 표 (s/e · 빈도 · 총 단계) ──
   행: [코드, s/e, 빈도, 총 단계, 고정?]  고정 = 함수 머리·중괄호 줄(0으로 미리 채움) */
const N7={n:[0,1,2,3,4,5,6,7]};
const TABLES=[
 {id:'sum',title:'반복으로 합 구하기',src:'슬라이드 33 · 39',dom:N7,vars:['n'],
  rows:[['float sum(float list[], int n)',0,0,0,1],['{',0,0,0,1],['  float tempsum = 0;','1','1','1'],['  int i;','0','0','0'],['  for (i = 0; i < n; i++)','1','n+1','n+1'],['    tempsum += list[i];','1','n','n'],['  return tempsum;','1','1','1'],['}',0,0,0,1]],
  total:'2n+3',big:'n',show:{total:'2n + 3'},
  note:'for 머리줄은 조건 i < n 을 n번 참 + 마지막 거짓 1번 = n+1번 검사한다. int i; 는 선언만 하므로 0.',
  count:v=>{const c=Array(8).fill(0);c[2]++;for(let i=0;;i++){c[4]++;if(!(i<v.n))break;c[5]++}c[6]++;return c}},
 {id:'rsum',title:'재귀로 합 구하기',src:'슬라이드 35 · 40',dom:N7,vars:['n'],
  rows:[['float rsum(float list[], int n)',0,0,0,1],['{',0,0,0,1],['  if (n)','1','n+1','n+1'],['    return rsum(list, n-1) + list[n-1];','1','n','n'],['  return list[0];','1','1','1'],['}',0,0,0,1]],
  total:'2n+2',big:'n',show:{total:'2n + 2'},
  note:'rsum(n) → rsum(n−1) → … → rsum(0) 으로 모두 n+1번 호출된다. if (n)은 호출마다 1번씩 n+1번, 재귀 return은 n>0인 n번, return list[0]은 마지막 1번. (슬라이드 35의 "2n + 3"은 오타 — 표(슬라이드 40)와 실제 세기 모두 2n + 2.)',
  count:v=>{const c=Array(6).fill(0);(function r(n){c[2]++;if(n){c[3]++;return r(n-1)}c[4]++;return 0})(v.n);return c}},
 {id:'add',title:'행렬 덧셈',src:'슬라이드 36 · 41',dom:{rows:[0,1,2,3,4],cols:[0,1,2,3,4]},vars:['rows','cols'],
  rows:[['void add(int a[][MAX_SIZE], int b[][MAX_SIZE], int c[][MAX_SIZE], int rows, int cols)',0,0,0,1],['{',0,0,0,1],['  int i, j;','0','0','0'],['  for (i = 0; i < rows; i++)','1','rows+1','rows+1'],['    for (j = 0; j < cols; j++)','1','rows(cols+1)','rows*cols+rows'],['      c[i][j] = a[i][j] + b[i][j];','1','rows*cols','rows*cols'],['}',0,0,0,1]],
  total:'2rows*cols+2rows+1',big:'rows*cols',show:{total:'2·rows·cols + 2·rows + 1',big:'rows·cols',f4:'rows·(cols+1)',t4:'rows·cols + rows',f5:'rows·cols',t5:'rows·cols'},
  note:'바깥 for가 rows번 돌 때마다 안쪽 for 머리줄이 cols+1번 검사된다 → rows·(cols+1). rows ≫ cols 이면 두 for를 바꿔 2·rows·cols + 2·cols + 1 로 줄일 수 있다(슬라이드 38).',
  count:v=>{const c=Array(7).fill(0);for(let i=0;;i++){c[3]++;if(!(i<v.rows))break;for(let j=0;;j++){c[4]++;if(!(j<v.cols))break;c[5]++}}return c}},
 {id:'sumc',title:'이중 for로 더하기 (알고리즘 C)',src:'슬라이드 13의 알고리즘 C를 C++로',dom:N7,vars:['n'],
  rows:[['int sumC(int n)',0,0,0,1],['{',0,0,0,1],['  int sum = 0;','1','1','1'],['  for (int i = 1; i <= n; i++)','1','n+1','n+1'],['    for (int j = 1; j <= n; j++)','1','n(n+1)','n^2+n'],['      sum = sum + 1;','1','n^2','n^2'],['  return sum;','1','1','1'],['}',0,0,0,1]],
  total:'2n^2+2n+3',big:'n^2',show:{total:'2n² + 2n + 3',big:'n²',f4:'n(n+1)',t4:'n² + n',f5:'n²',t5:'n²'},
  note:'안쪽 for 머리줄은 바깥이 n번 돌 때마다 n+1번 → n(n+1). 최고차항이 n² 이므로 O(n²).',
  count:v=>{const c=Array(8).fill(0);c[2]++;for(let i=1;;i++){c[3]++;if(!(i<=v.n))break;for(let j=1;;j++){c[4]++;if(!(j<=v.n))break;c[5]++}}c[6]++;return c}},
 {id:'tri',title:'삼각형 모양 이중 for',src:'연습 (슬라이드 밖)',dom:N7,vars:['n'],
  rows:[['int tri(int n)',0,0,0,1],['{',0,0,0,1],['  int cnt = 0;','1','1','1'],['  for (int i = 0; i < n; i++)','1','n+1','n+1'],['    for (int j = 0; j < i; j++)','1','n(n+1)/2','n(n+1)/2'],['      cnt++;','1','n(n-1)/2','n(n-1)/2'],['  return cnt;','1','1','1'],['}',0,0,0,1]],
  total:'n^2+n+3',big:'n^2',show:{total:'n² + n + 3',big:'n²'},
  note:'i번째 바퀴에서 안쪽 머리줄은 i+1번 검사 → 1+2+…+n = n(n+1)/2. cnt++ 는 0+1+…+(n−1) = n(n−1)/2. 합치면 n² + n + 3 → O(n²).',
  count:v=>{const c=Array(8).fill(0);c[2]++;for(let i=0;;i++){c[3]++;if(!(i<v.n))break;for(let j=0;;j++){c[4]++;if(!(j<i))break;c[5]++}}c[6]++;return c}},
 {id:'half',title:'두 배씩 커지는 for',src:'연습 (슬라이드 밖) · n은 2의 거듭제곱',dom:{n:[1,2,4,8,16,32,64,128]},vars:['n'],cond:'pow2',
  rows:[['int halves(int n)',0,0,0,1],['{',0,0,0,1],['  int k = 0;','1','1','1'],['  for (int i = 1; i < n; i *= 2)','1','log n+1','log n+1'],['    k++;','1','log n','log n'],['  return k;','1','1','1'],['}',0,0,0,1]],
  total:'2log n+3',big:'log n',show:{total:'2·log n + 3',big:'log n',f3:'log n + 1',t3:'log n + 1'},
  note:'i = 1, 2, 4, …, n/2 일 때 참 → log₂n 번, 마지막 i = n 에서 거짓 1번. log는 밑이 2 (log n, lg n, log2 n 모두 같은 뜻으로 받는다).',
  count:v=>{const c=Array(7).fill(0);c[2]++;for(let i=1;;i*=2){c[3]++;if(!(i<v.n))break;c[4]++}c[5]++;return c}},

 /* ── 헷갈리는 연습 (lv 2) ── */
 {id:'for1',lv:2,title:'1부터 n 미만까지',src:'헷갈림 · 시작값과 부등호',dom:{n:[1,2,3,4,5,6,7,8]},vars:['n'],min:1,
  rows:[['int f(int n)   // n ≥ 1',0,0,0,1],['{',0,0,0,1],['  int s = 0;','1','1','1'],['  for (int i = 1; i < n; i++)','1','n','n'],['    s += i;','1','n-1','n-1'],['  return s;','1','1','1'],['}',0,0,0,1]],
  total:'2n+1',big:'n',show:{total:'2n + 1',f4:'n − 1',t4:'n − 1'},
  hint:'"for 머리줄은 무조건 n+1"이 아니다. 몸통이 몇 번 도는지 먼저 세고, 머리줄은 거기에 +1.',
  note:'i = 1 … n−1 → 몸통 n−1번. 머리줄은 참 n−1번 + 거짓 1번 = n번. 합 1 + n + (n−1) + 1 = 2n + 1.',
  count:v=>{const c=Array(7).fill(0);c[2]++;for(let i=1;;i++){c[3]++;if(!(i<v.n))break;c[4]++}c[5]++;return c}},
 {id:'step2',lv:2,title:'두 칸씩 건너뛰는 for',src:'헷갈림 · i += 2 · n은 짝수',dom:{n:[0,2,4,6,8,10]},vars:['n'],cond:'even',
  rows:[['int g(int n)   // n은 짝수',0,0,0,1],['{',0,0,0,1],['  int s = 0;','1','1','1'],['  for (int i = 0; i < n; i += 2)','1','n/2+1','n/2+1'],['    s += i;','1','n/2','n/2'],['  return s;','1','1','1'],['}',0,0,0,1]],
  total:'n+3',big:'n',show:{total:'n + 3',f3:'n/2 + 1',t3:'n/2 + 1'},
  hint:'i가 0, 2, 4, … 로 뛴다. n = 6 이면 몸통이 몇 번 도는지 직접 세어 보자.',
  note:'i = 0, 2, …, n−2 → 몸통 n/2번, 머리줄은 n/2 + 1번. 합 n + 3. 반으로 줄어도 여전히 O(n) — 계수 1/2는 버린다.',
  count:v=>{const c=Array(7).fill(0);c[2]++;for(let i=0;;i+=2){c[3]++;if(!(i<v.n))break;c[4]++}c[5]++;return c}},
 {id:'evens',lv:2,title:'for 안의 if / else',src:'헷갈림 · 조건문 빈도 · n은 짝수',dom:{n:[0,2,4,6,8,10]},vars:['n'],cond:'even',
  rows:[['int h(int n)   // n은 짝수',0,0,0,1],['{',0,0,0,1],['  int e = 0;','1','1','1'],['  int o = 0;','1','1','1'],['  for (int i = 0; i < n; i++)','1','n+1','n+1'],['    if (i % 2 == 0)','1','n','n'],['      e++;','1','n/2','n/2'],['    else','0','0','0'],['      o++;','1','n/2','n/2'],['  return e;','1','1','1'],['}',0,0,0,1]],
  total:'3n+4',big:'n',show:{total:'3n + 4'},
  hint:'if 조건 검사는 매 바퀴 한 번씩 한다. 그 아래 두 문장은 둘 중 하나만 실행된다. else 라는 글자 자체는 실행 단계가 아니다.',
  note:'if (i % 2 == 0) 검사는 n번. 짝수 i(n/2개)에서 e++, 홀수 i(n/2개)에서 o++. else 줄은 s/e 0. 합 1 + 1 + (n+1) + n + n/2 + n/2 + 1 = 3n + 4.',
  count:v=>{const c=Array(11).fill(0);c[2]++;c[3]++;for(let i=0;;i++){c[4]++;if(!(i<v.n))break;c[5]++;if(i%2===0)c[6]++;else c[8]++}c[9]++;return c}},
 {id:'search',lv:2,title:'중간에 return 하는 탐색 (최악)',src:'헷갈림 · 실행 안 되는 줄 · x가 배열에 없을 때',dom:N7,vars:['n'],
  rows:[['int search(int a[], int n, int x)   // 최악: x가 a에 없음',0,0,0,1],['{',0,0,0,1],['  for (int i = 0; i < n; i++)','1','n+1','n+1'],['    if (a[i] == x)','1','n','n'],['      return i;','1','0','0'],['  return -1;','1','1','1'],['}',0,0,0,1]],
  total:'2n+2',big:'n',show:{total:'2n + 2'},
  hint:'return i; 는 한 번 실행되면 1단계짜리 문장이다(s/e = 1). 그런데 x가 없으면 몇 번 실행될까?',
  note:'x가 없으면 if 검사는 n번 모두 거짓 → return i; 는 0번. s/e는 1이지만 빈도가 0이라 총 단계 0. 끝까지 돈 뒤 return -1 한 번. 합 2n + 2.',
  count:v=>{const c=Array(7).fill(0);const a=Array.from({length:v.n},(_,i)=>i),x=-5;for(let i=0;;i++){c[2]++;if(!(i<v.n))break;c[3]++;if(a[i]===x){c[4]++;return c}}c[5]++;return c}},
 {id:'dw',lv:2,title:'do-while',src:'헷갈림 · 조건을 뒤에서 검사 · n ≥ 1',dom:{n:[1,2,3,4,5,6,7,8]},vars:['n'],min:1,
  rows:[['int dw(int n)   // n ≥ 1',0,0,0,1],['{',0,0,0,1],['  int i = 0;','1','1','1'],['  do {','0','0','0'],['    i++;','1','n','n'],['  } while (i < n);','1','n','n'],['  return i;','1','1','1'],['}',0,0,0,1]],
  total:'2n+2',big:'n',show:{total:'2n + 2'},
  hint:'for나 while과 달리 몸통을 먼저 하고 조건을 나중에 본다. "마지막 거짓 검사"가 몸통 횟수에 +1이 될까?',
  note:'몸통 i++ 가 n번 돌고, 몸통이 한 번 끝날 때마다 조건을 1번 검사 → 조건도 n번 (n−1번 참 + 마지막 1번 거짓). for와 달리 +1이 없다. do { 줄은 실행 단계가 아니다.',
  count:v=>{const c=Array(8).fill(0);c[2]++;let i=0;do{c[4]++;i++}while(c[5]++,i<v.n);c[6]++;return c}},
 {id:'halve',lv:2,title:'n을 반씩 줄이는 while',src:'헷갈림 · 매개변수를 바꾸는 반복 · n은 2의 거듭제곱',dom:{n:[1,2,4,8,16,32,64,128]},vars:['n'],cond:'pow2',
  rows:[['int halve(int n)   // n은 2의 거듭제곱',0,0,0,1],['{',0,0,0,1],['  int k = 0;','1','1','1'],['  while (n > 1) {','1','log n+1','log n+1'],['    n = n / 2;','1','log n','log n'],['    k++;','1','log n','log n'],['  }',0,0,0,1],['  return k;','1','1','1'],['}',0,0,0,1]],
  total:'3log n+3',big:'log n',show:{total:'3·log n + 3',big:'log n',f3:'log n + 1',t3:'log n + 1'},
  hint:'처음 n을 기준으로 식을 세운다. n = 8 이면 8 → 4 → 2 → 1. 조건은 몇 번 검사될까?',
  note:'n = 8: 조건 8>1, 4>1, 2>1 참(3번) + 1>1 거짓(1번) → log 8 + 1 = 4번. 몸통 두 줄은 log n 번씩. 합 3·log n + 3 → O(log n).',
  count:v=>{const c=Array(9).fill(0);c[2]++;let m=v.n;for(;;){c[3]++;if(!(m>1))break;c[4]++;m=Math.floor(m/2);c[5]++}c[7]++;return c}},
 {id:'upper',lv:2,title:'안쪽 for가 i부터 시작',src:'헷갈림 · 줄어드는 안쪽 반복',dom:N7,vars:['n'],
  rows:[['int upper(int n)',0,0,0,1],['{',0,0,0,1],['  int c = 0;','1','1','1'],['  for (int i = 0; i < n; i++)','1','n+1','n+1'],['    for (int j = i; j < n; j++)','1','n(n+3)/2','n(n+3)/2'],['      c++;','1','n(n+1)/2','n(n+1)/2'],['  return c;','1','1','1'],['}',0,0,0,1]],
  total:'n^2+3n+3',big:'n^2',show:{total:'n² + 3n + 3'},
  hint:'i = 0 일 때 안쪽 몸통은 n번, i = 1 이면 n−1번, …, i = n−1 이면 1번. 안쪽 머리줄은 바퀴마다 몸통 + 1.',
  note:'c++ 는 n + (n−1) + … + 1 = n(n+1)/2. 안쪽 머리줄은 바퀴마다 1번씩 더 → n(n+1)/2 + n = n(n+3)/2. 합 n² + 3n + 3 → O(n²).',
  count:v=>{const c=Array(8).fill(0);c[2]++;for(let i=0;;i++){c[3]++;if(!(i<v.n))break;for(let j=i;;j++){c[4]++;if(!(j<v.n))break;c[5]++}}c[6]++;return c}},
 {id:'mult',lv:2,title:'행렬 곱셈 (3중 for)',src:'헷갈림 · 중간에 낀 문장',dom:{n:[0,1,2,3,4,5,6]},vars:['n'],
  rows:[['void mult(int a[][N], int b[][N], int c[][N], int n)',0,0,0,1],['{',0,0,0,1],['  for (int i = 0; i < n; i++)','1','n+1','n+1'],['    for (int j = 0; j < n; j++) {','1','n(n+1)','n^2+n'],['      c[i][j] = 0;','1','n^2','n^2'],['      for (int k = 0; k < n; k++)','1','n^2(n+1)','n^3+n^2'],['        c[i][j] += a[i][k] * b[k][j];','1','n^3','n^3'],['    }',0,0,0,1],['}',0,0,0,1]],
  total:'2n^3+3n^2+2n+1',big:'n^3',show:{total:'2n³ + 3n² + 2n + 1',big:'n³',f3:'n(n+1)',t3:'n² + n',f4:'n²',t4:'n²',f5:'n²(n+1)',t5:'n³ + n²',f6:'n³',t6:'n³'},
  hint:'c[i][j] = 0; 은 j 반복 안, k 반복 밖이다. 어느 반복문 몸통에 속하는지부터 보자.',
  note:'c[i][j] = 0; 은 (i, j) 쌍마다 1번 → n². k 머리줄은 (i, j) 쌍마다 n+1번 → n²(n+1). 곱셈 줄은 n³. 합 2n³ + 3n² + 2n + 1 → O(n³).',
  count:v=>{const c=Array(9).fill(0);for(let i=0;;i++){c[2]++;if(!(i<v.n))break;for(let j=0;;j++){c[3]++;if(!(j<v.n))break;c[4]++;for(let k=0;;k++){c[5]++;if(!(k<v.n))break;c[6]++}}}return c}},
 {id:'call',lv:2,title:'함수 호출이 들어 있는 줄',src:'헷갈림 · s/e가 1이 아닌 문장 · 반복 sum(1번 표)을 부른다',dom:{n:[1,2,3,4,5,6,7]},vars:['n'],min:1,
  rows:[['float avg(float list[], int n)   // n ≥ 1',0,0,0,1],['{',0,0,0,1],['  float s = sum(list, n);','2n+3','1','2n+3',0,'sum'],['  return s / n;','1','1','1'],['}',0,0,0,1]],
  total:'2n+4',big:'n',show:{total:'2n + 4',s2:'2n + 3',t2:'2n + 3'},
  hint:'이 줄은 한 번만 실행된다. 그런데 한 번 실행할 때 sum 함수 전체가 돈다. 1번 표 sum의 Total을 떠올리자.',
  note:'함수 호출 줄의 s/e는 1이 아니라 불린 함수의 단계 수다. sum(list, n)은 2n + 3단계 → s/e = 2n + 3, 빈도 1. 합 2n + 4 → O(n).',
  count:v=>{const c=Array(5).fill(0);c[2]++;c[3]++;return c}},
 {id:'fact',lv:2,title:'재귀 팩토리얼',src:'헷갈림 · 재귀의 기저 조건 · n ≥ 1',dom:{n:[1,2,3,4,5,6,7,8]},vars:['n'],min:1,
  rows:[['int fact(int n)   // n ≥ 1',0,0,0,1],['{',0,0,0,1],['  if (n <= 1)','1','n','n'],['    return 1;','1','1','1'],['  return n * fact(n - 1);','1','n-1','n-1'],['}',0,0,0,1]],
  total:'2n',big:'n',show:{total:'2n',f4:'n − 1',t4:'n − 1'},
  hint:'rsum과 비슷하지만 멈추는 곳이 n = 0 이 아니라 n = 1 이다. fact(4)가 부르는 호출을 모두 적어 보자.',
  note:'fact(n) → fact(n−1) → … → fact(1): 호출 n번 → if 검사 n번. 재귀 return 은 n > 1 인 n−1번, return 1 은 마지막 1번. 합 2n (rsum의 2n + 2와 비교).',
  count:v=>{const c=Array(6).fill(0);(function f(n){c[2]++;if(n<=1){c[3]++;return 1}c[4]++;return n*f(n-1)})(v.n);return c}}
];
TABLES.forEach(t=>{if(t.lv==null)t.lv=/슬라이드/.test(t.src)&&!/연습/.test(t.src)&&t.id!=='sumc'?0:1});

/* ── 2. 연산 횟수 표 (슬라이드 13) ── 반복문 제어는 빼고, 덧셈과 곱셈은 같은 비용 */
const OPS={dom:N7,algs:[['알고리즘 A','sum ← n * n;'],['알고리즘 B','for i ← 1 to n do\n    sum ← sum + n;'],['알고리즘 C','for i ← 1 to n do\n    for j ← 1 to n do\n        sum ← sum + 1;']],
 rows:['대입','덧셈','곱셈','나눗셈','총 연산'],
 ans:[['1','0','1','0','2'],['n','n','0','0','2n'],['n^2','n^2','0','0','2n^2']],
 show:[['1','0','1','0','2'],['n','n','0','0','2n'],['n²','n²','0','0','2n²']],
 count:[n=>({a:1,d:0,m:1,v:0}),n=>{let a=0,d=0;for(let i=1;i<=n;i++){d++;a++}return{a,d,m:0,v:0}},n=>{let a=0,d=0;for(let i=1;i<=n;i++)for(let j=1;j<=n;j++){d++;a++}return{a,d,m:0,v:0}}]};

/* ── 3. 증가율 표 (슬라이드 21) ── null = 고정으로 보여 주는 칸 */
const GROWTH={ns:[1,2,4,8,16,32],
 rows:[['1',['1','1','1','1','1','1']],['log n',['0','1','2','3','4','5']],['n',['1','2','4','8','16','32']],['n log n',['0','2','8','24','64','160']],['n²',['1','4','16','64','256','1024']],['n³',['1','8','64','512','4096','32768']],['2ⁿ',['2','4','16','256','65536','4294967296']],['n!',['1','2','24','40320','20922789888000','263130836933693530167218012160000000']]],
 fixed:{'7,4':'20922789888000','7,5':'약 2.63 × 10³⁵'},
 note:'슬라이드 표의 8! = 40326, 32! = 26313×10³³ 은 오타 — 실제는 8! = 40320, 32! ≈ 2.63 × 10³⁵.'};

/* ── 4. 순차 탐색: 최선·평균·최악 (슬라이드 27) ── */
const SEQS={rows:[[[5,9,10,17,21,29,33,37,38,43],5],[[5,9,10,17,21,29,33,37,38,43],43],[[2,7,16,19,20,26,35,42,46,50],26],[[5,9,10,17,21,29,33,37,38,43],37]],
 sum:[['최선 비교 횟수 (n = 10)','1'],['최악 비교 횟수 (n = 10)','10'],['평균 비교 횟수 (n = 10) = (n+1)/2','5.5'],['최선의 Big-O','1'],['최악의 Big-O','n'],['평균의 Big-O','n']]};

/* ── 5. Big-O 판정 표 (슬라이드 18 · 19 · 20 + 연습) ── [f(n), 답, c, n₀, 출처] */
const JUDGE=[['5','1',10,1,'18'],['2n + 1','n',3,2,'18'],['3n² + 100','n^2',5,100,'18'],['5·2ⁿ + 10n² + 100','2^n',10,1000,'18'],
 ['3n + 2','n',4,2,'19'],['3n + 3','n',4,3,'19'],['100n + 6','n',101,10,'19'],['10n² + 4n + 2','n^2',11,5,'19'],['6·2ⁿ + n²','2^n',7,4,'19'],
 ['10','1',10,1,'20'],['5n² + 6','n^2',6,3,'20'],['2n³ + 1','n^3',3,1,'20'],['2n³ + 5n² + 6','n^3',3,6,'20'],
 ['3n log n + 2n','nlogn',5,2,'연습'],['log n + 100','logn',101,2,'연습'],['1000n + n²','n^2',1001,1,'연습'],['n³ + 2ⁿ','2^n',2,10,'연습'],['n! + 2ⁿ','n!',2,4,'연습']];
const GSHOW={'1':'1','n':'n','n^2':'n²','n^3':'n³','2^n':'2ⁿ','nlogn':'n log n','logn':'log n','n!':'n!'};

/* ── 6. 확인 퀴즈 ── [질문, 보기, 정답 번호, 해설] */
const QUIZ=[
 ['실행 시간을 직접 재는 대신 복잡도 분석(연산 횟수 세기)을 쓰는 이유로 맞는 것은?',['구현하지 않고, 하드웨어와 상관없이 비교할 수 있어서','실제 시간이 더 정확해서','컴파일러가 대신 세 줘서'],0,'직접 재려면 두 알고리즘을 모두 구현해 같은 하드웨어에서 돌려야 한다. 연산 횟수를 n의 함수로 세면 그럴 필요가 없다.'],
 ['프로그램 A는 n²초, B는 2ⁿ초 걸린다. n = 100 이면?',['A 10,000초, B 약 4 × 10²²년','A가 더 느리다','둘 다 1분 안에 끝난다'],0,'n = 6 에선 36초 대 64초로 비슷하지만, n = 100 이면 2¹⁰⁰초 ≈ 4 × 10²²년. 데이터가 클수록 증가율이 전부다.'],
 ['T(n) = n² + n + 1, n = 1000 일 때 n² 항이 차지하는 비율은?',['약 99.9%','약 50%','약 0.1%'],0,'1,000,000 / 1,001,001 ≈ 99.9%. 그래서 최고차항만 남긴다.'],
 ['f(n) = O(g(n)) 의 정의는?',['어떤 c, n₀가 있어 n ≥ n₀ 이면 |f(n)| ≤ c·|g(n)|','모든 n에서 f(n) = g(n)','어떤 c가 있어 f(n) ≥ c·g(n)'],0,'Big-O는 상한. 충분히 큰 n부터는 g(n)의 상수배를 넘지 않는다는 뜻.'],
 ['Big-Ω(오메가)가 나타내는 것은?',['하한','상한','평균'],0,'n ≥ n₀ 에서 |f(n)| ≥ c·|g(n)| 이면 f(n) = Ω(g(n)). 예: 2n + 1 ≥ 2n 이므로 2n + 1 = Ω(n).'],
 ['f(n) = O(g(n)) 이고 f(n) = Ω(g(n)) 이면?',['f(n) = θ(g(n))','f(n) = O(1)','아무것도 알 수 없다'],0,'세타는 위아래를 모두 g(n)으로 묶는다. n ≤ 2n + 1 ≤ 3n (n ≥ 1) 이므로 2n + 1 = θ(n).'],
 ['순차 탐색에서 찾는 값이 맨 끝에 있을 때(최악)의 복잡도는?',['O(n)','O(1)','O(log n)'],0,'끝까지 n번 비교. 맨 앞이면 1번 → 최선 O(1). 평균은 (n+1)/2 번 → O(n).'],
 ['for (i = 0; i < n; i++) 머리줄의 빈도가 n이 아니라 n+1인 이유는?',['마지막에 조건이 거짓인지 한 번 더 검사하므로','i++가 한 번 더 실행되므로','초기화 i = 0 을 따로 세므로'],0,'조건 i < n 은 i = 0 … n−1 에서 참(n번), i = n 에서 거짓(1번) → n+1번.'],
 ['단계 수 표에서 int i; 줄의 s/e 가 0인 이유는?',['선언만 하고 실행되는 계산이 없어서','반복문 밖이라서','한 번만 실행되어서'],0,'초기값 없는 선언은 실행 단계로 세지 않는다. float tempsum = 0; 처럼 값을 넣으면 1.'],
 ['재귀 rsum(list, n)의 공간 복잡도는?',['O(n) — 호출이 n+1층 쌓인다','O(1) — 변수가 몇 개 없다','O(n²)'],0,'한 번 호출에 드는 공간은 상수지만 호출 깊이가 n에 비례 → 스택 공간 O(n).'],
 ['반복 sum(list, n)에서 S_sum(I)(입력에 따라 변하는 공간)은?',['0 — 배열은 첫 원소 주소만 넘긴다','n — 배열 크기만큼','n+1'],0,'list는 주소, n은 값으로 넘어오고 tempsum, i는 고정 크기 → 입력 크기와 상관없다.'],
 ['행렬 덧셈 add의 단계 수가 2·rows·cols + 2·rows + 1 이다. rows ≫ cols 이면?',['두 for를 바꿔 2·rows·cols + 2·cols + 1 로 줄인다','바꿔도 똑같다','rows를 줄인다'],0,'안쪽 머리줄의 "+1"이 바깥 반복 횟수만큼 생긴다. 바깥을 작은 쪽(cols)으로 두면 그 몫이 줄어든다.']
];

/* ── 개념 정리 (슬라이드 3 – 31) ── */
const CONCEPT=[
 ['알고리즘과 좋은 알고리즘','<p>알고리즘은 문제를 푸는 절차와 규칙이다. 입력을 받아 <b>유한한 단계</b>를 거쳐 출력을 낸다. 같은 문제도 어떤 알고리즘을 쓰느냐에 따라 속도와 메모리가 크게 달라진다.</p><ul><li><b>정확성</b> — 올바른 모든 입력에 맞는 답</li><li><b>효율성</b> — 시간 복잡도(연산 횟수), 공간 복잡도(메모리 사용량)</li><li><b>명확성</b> — 각 단계가 애매하지 않음</li></ul><p class="tip">설계 기법: 분할 정복 · 그리디 · 동적 계획법 · 백트래킹 · 분기 한정 … / 분석: 시간 복잡도 · 공간 복잡도</p>'],
 ['왜 아직도 효율이 중요한가','<p>컴퓨터가 빨라져도 프로그램 규모와 데이터 양이 훨씬 더 커졌다.</p><table class="tt bo-mini"><thead><tr><th>입력 수</th><th>프로그램 A: n²</th><th>프로그램 B: 2ⁿ</th></tr></thead><tbody><tr><td>n = 6</td><td>36초</td><td>64초</td></tr><tr><td>n = 100</td><td>10,000초</td><td>2¹⁰⁰초 ≈ 4 × 10²²년</td></tr></tbody></table>'],
 ['재는 법 두 가지','<p><b>① 실행 시간 측정</b> — 두 알고리즘을 실제로 구현해 같은 하드웨어에서 <code>clock()</code>으로 잰다.</p><p><b>② 복잡도 분석</b> — <b>구현 없이</b> 알고리즘이 하는 연산 횟수를 n의 함수로 세어 비교한다(가상 기계 + 의사 코드). 절대 시간이 아니라 "몇 번 하느냐"를 숫자로 나타낸 것이 <b>시간 복잡도 함수</b>다. 예: 3n + 2 대 5n² + 6.</p>'],
 ['Big-O 표기법','<p>n이 크면 <b>최고차항</b>이 거의 전부를 차지한다 (n = 1000 이면 n² + n + 1 에서 n²가 99.9%). 그래서 최고차항만 남기고 계수와 나머지 항을 버린다.</p><p class="bo-def">두 함수 f(n), g(n)에 대해 상수 c, n₀가 있어서 <b>모든 n ≥ n₀ 에서 |f(n)| ≤ c·|g(n)|</b> 이면 f(n) = O(g(n)). → Big-O는 <b>상한</b>.</p><p>예: n ≥ 5 이면 2n + 1 &lt; 10n 이므로 2n + 1 = O(n).</p><p>O(1) 상수 &lt; O(log n) 로그 &lt; O(n) 선형 &lt; O(n log n) &lt; O(n²) 2차 &lt; O(n³) 3차 &lt; O(2ⁿ) 지수 &lt; O(n!) 팩토리얼</p>'],
 ['Big-Ω 와 Big-θ','<p><b>Ω (오메가)</b> — n ≥ n₀ 에서 |f(n)| ≥ c·|g(n)| 이면 f(n) = Ω(g(n)). <b>하한</b>. 예: n ≥ 1 에서 2n + 1 ≥ 2n 이므로 2n + 1 = Ω(n).</p><p><b>θ (세타)</b> — n ≥ n₀ 에서 c₁|g(n)| ≤ |f(n)| ≤ c₂|g(n)| 이면 f(n) = θ(g(n)). <b>하한과 상한을 함께</b>. f = O(g) 이고 f = Ω(g) 이면 f = θ(g). 예: n ≥ 1 에서 n ≤ 2n + 1 ≤ 3n 이므로 2n + 1 = θ(n).</p>'],
 ['최선 · 평균 · 최악','<p>같은 n이라도 입력 모양에 따라 시간이 다르다. 순차 탐색(크기 n)이라면:</p><ul><li><b>최선</b> — 찾는 값이 맨 앞: 1번 비교 → O(1)</li><li><b>최악</b> — 맨 끝(또는 없음): n번 비교 → O(n)</li><li><b>평균</b> — 각 위치가 똑같이 나온다면 (1 + 2 + … + n) / n = (n + 1)/2 → O(n)</li></ul>'],
 ['공간 복잡도 S(P) = C + Sₚ(I)','<p><b>C (고정 공간)</b> — 입력·출력의 특성과 무관: 명령어 공간, 단순 변수, 고정 크기 구조체, 상수.</p><p><b>S<sub>P</sub>(I) (가변 공간)</b> — 입력 I의 개수·크기·값에 따라 달라짐: 재귀 스택, 매개변수, 지역 변수, 복귀 주소.</p><ul><li><code>abc(a, b, c)</code> — S<sub>abc</sub>(I) = 0</li><li><code>sum(list, n)</code> (반복) — 배열은 첫 원소 주소만 넘기므로 S<sub>sum</sub>(I) = 0</li><li><code>rsum(list, n)</code> (재귀) — 호출 한 번은 O(1)이지만 깊이가 n → 스택 O(n)</li></ul>'],
 ['시간 복잡도 T(P) = C + Tₚ(I) 와 단계 수 세기','<p>C는 컴파일 시간(입력과 무관), T<sub>P</sub>는 실행 시간. <b>프로그램 단계</b> = 입력 특성과 상관없이 실행 시간이 일정한 의미 있는 코드 조각. <code>abc = a + b + b * c + (a + b - c) / (a + b) + 4.0</code> 도 한 단계로 본다.</p><p><b>세는 법 ①</b> 코드에 <code>count++</code>를 넣는다. <b>세는 법 ②</b> 표로 센다 — 문장마다 <b>s/e(한 번 실행할 때 단계) × 빈도(실행 횟수) = 총 단계</b>를 구해 모두 더한다.</p><ul><li>함수 머리, <code>{</code>, <code>}</code>, 초기값 없는 선언(<code>int i;</code>) → s/e 0</li><li>for 머리줄 → 조건 검사 횟수 = 반복 횟수 + 1</li><li>return, 대입, if 조건 → s/e 1</li></ul><p class="tip">"단계 수 표" 탭에서 직접 채워 보자. 슬라이드의 세 예제(sum, rsum, add)와 연습 세 개가 있다.</p>']
];

return {parse,same,points,canonO,sameO,TABLES,OPS,GROWTH,SEQS,JUDGE,GSHOW,QUIZ,CONCEPT};
})();
if(typeof module!=='undefined')module.exports=BIGO;
