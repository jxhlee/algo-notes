/* 채점 회귀 검사: node tools/test-grading.js
   맞아야 하는 답은 맞다고, 틀려야 하는 답은 틀리다고 하는지 16문제 전체 코드로 확인한다. */
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'..')+'/';
const app=fs.readFileSync(D+'app.js','utf8');const a=app.indexOf('const VAR=String.raw'),b=app.indexOf('function rng(');
const {normCode,gradeCode,canonBraces}=new Function(app.slice(a,b)+';return {normCode,gradeCode,canonBraces}')();
const src=['data.js','sim.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n;\n')+'\n;return {P};';const {P}=new Function('window','document',src)({},{});
let pass=0,fail=0;const t=(name,cond,info)=>{if(cond)pass++;else{fail++;if(fail<=25)console.log('✗',name,info?'\n   '+String(info).slice(0,300):'')}};
const ok=(exp,txt)=>gradeCode(exp.split('\n'),txt).all;

/* 1) 작은 예 */
const cases=[
 ['if(x){\n a=1;\n}','if(x) a=1;',true,'한 문장 몸통의 중괄호 생략'],
 ['if(x) a=1;','if(x){ a=1; }',true,'한 문장 몸통에 중괄호 추가'],
 ['for(int i=0;i<n;i++){\n a++;\n b++;\n}','for(int i=0;i<n;i++)\n a++;\n b++;',false,'두 문장 몸통의 중괄호 생략 = 뜻이 바뀜'],
 ['for(int i=0;i<n;i++){\n a++;\n b++;\n}','for(int i=0;i<n;i++){\n a++;\n b++;',false,'닫는 } 누락'],
 ['for(int i=0;i<n;i++){\n a++;\n b++;\n}','for(int i=0;i<n;i++)\n a++;\n b++;\n}',false,'여는 { 누락'],
 ['for(int i=0;i<n;i++){\n a++;\n}\nb++;','for(int i=0;i<n;i++){\n a++;\nb++;\n}',false,'} 위치가 다름'],
 ['if(a){\n if(b) x;\n}\nelse y;','if(a) if(b) x;\nelse y;',false,'dangling else: 중괄호를 빼면 뜻이 바뀜'],
 ['if(a) x;\nelse y;','if(a){ x; }else{ y; }',true,'if / else 양쪽 중괄호'],
 ['while(q){\n for(int i=0;i<n;i++){\n  a++;\n }\n}','while(q) for(int i=0;i<n;i++) a++;',true,'겹친 한 문장 몸통'],
 ['int main(){\n return 0;\n}','int main()\n return 0;',false,'함수 몸통 중괄호는 생략 불가'],
 ['cout << "{";','cout << "}";',false,'문자열 안 중괄호는 그대로 비교'],
];
cases.forEach(([e,u,want,name])=>t(name,ok(e,u)===want,`정답:${JSON.stringify(e)} 입력:${JSON.stringify(u)} → ${!want}`));

/* 2) 16문제 전체 코드 */
for(const id in P){const code=P[id].code,L=code.split('\n');
 t(id+' 원본 그대로',ok(code,code));
 t(id+' 띄어쓰기·줄바꿈 바꿈',ok(code,code.replace(/\n\s*/g,'\n').replace(/ +/g,' ')));
 // 중괄호를 하나씩 지우면 반드시 틀려야 한다 (문자열 · 문자 안의 중괄호 제외)
 const pos=[];let q=0;for(let i=0;i<code.length;i++){const c=code[i];if(q){if(c==='\\')i++;else if(c===q)q=0;continue}if(c==='"'||c==="'"){q=c;continue}if(c==='/'&&code[i+1]==='/'){while(i<code.length&&code[i]!=='\n')i++;continue}if(c==='{'||c==='}')pos.push(i)}
 let miss=0;for(const i of pos){const u=code.slice(0,i)+code.slice(i+1);if(ok(code,u)){miss++;if(miss<=2)t(`${id} ${code[i]} 하나 지움(${code.slice(0,i).split('\n').length}줄)`,false)}}
 if(!miss)t(id+' 중괄호 하나씩 지우기 '+pos.length+'개 모두 틀림 처리',true);
 // 한 문장 몸통에서 중괄호 쌍을 빼면 맞아야 한다
 const r=code.replace(/(\b(?:if|for|while)\s*\((?:[^()]|\([^()]*\))*\)|\belse)\s*\{\s*\n([^\n{};]*;)[ \t]*(\/\/[^\n]*)?\n\s*\}/g,'$1 $2');
 if(r!==code)t(id+' 한 문장 몸통 중괄호 빼기',ok(code,r));
 // 줄 하나의 글자 하나를 바꾸면 틀려야 한다
 L.forEach((l,i)=>{const m=l.match(/[A-Za-z0-9]/);if(!m||/^\s*(\/\/|#)/.test(l))return;const j=l.indexOf(m[0]),ch=m[0]==='x'?'y':'x';const u=L.slice();u[i]=l.slice(0,j)+ch+l.slice(j+1);if(normCode(l)===normCode(u[i]))return;t(`${id} ${i+1}줄 한 글자 바꿈`,!ok(code,u.join('\n')))});
}
console.log(`\n통과 ${pass}, 실패 ${fail}`);process.exit(fail?1:0);
