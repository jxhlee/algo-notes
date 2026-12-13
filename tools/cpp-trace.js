/* 실제 C++ 실행으로 중간 상태 뽑기
   사용: node tools/cpp-trace.js <작업 폴더> <g++ 경로>
   - data.js의 C++ 원본 각 줄 뒤에 "지금 메모리 상태를 출력"하는 코드를 끼워 넣고(원본 로직은 그대로)
   - g++로 컴파일해 사이트 예제 입력으로 실행한 뒤
   - 상태 기록을 <작업 폴더>/<문제>_<예제>.snap 으로 저장한다.
   그다음 CPP_REFS=<작업 폴더> node tools/verify-walk.js 로 사이트 단계와 대조한다. */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const D=path.join(__dirname,'..')+'/';const OUT=process.argv[2],GPP=process.argv[3]||'g++';fs.mkdirSync(OUT,{recursive:true});
const src=['data.js','sim.js','guide.js','lgy.js','walk.js','sample.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n;\n')+'\n;return {P,SAMPLE};';
const {P,SAMPLE}=new Function('window','document',src)({},{});
const TOP=`#include <bits/stdc++.h>
static std::string J_(const std::vector<std::string>& v){std::string s;for(size_t i=0;i<v.size();i++){if(i)s+=",";s+=v[i];}return s;}
#define S_(x) std::to_string(x)
`;
const TF=x=>`(${x}?"T":"F")`;
/* 문제마다: top = 전역 보조 변수와 SNAP(상태 출력) 매크로, ins = {줄번호: 그 줄 뒤에 넣을 코드}, rep = {줄번호: 바꿔 쓸 줄}
   (같은 상태를 두 번 출력하는 것은 상관없다. 비교할 때 연속 중복은 하나로 친다.) */
const SPEC={
 minc1:{top:`int N_;
#define SNAP {std::vector<std::string> a,b;for(int i=1;i<=N_;i++){a.push_back(dist[i]>=inf?"∞":S_(dist[i]));b.push_back(${TF('check[i]')});}std::cerr<<"dist="<<J_(a)<<"|check="<<J_(b)<<"\\n";}`,
  ins:{20:'N_=n;',32:'SNAP',34:'SNAP',50:'SNAP',56:'SNAP'}},
 nm1:{top:`std::vector<std::string> O_;
#define SNAP {std::vector<std::string> a,b;for(int i=0;i<n;i++)a.push_back(${TF('visited[i]')});for(int x:vec)b.push_back(S_(x));std::string o;for(size_t i=0;i<O_.size();i++){if(i)o+="/";o+=O_[i];}std::cerr<<"v="<<J_(a)<<"|vec="<<J_(b)<<"|out="<<o<<"\\n";}`,
  ins:{24:'{std::string s;for(size_t i=0;i<vec.size();i++){if(i)s+=" ";s+=S_(vec[i]);}O_.push_back(s);SNAP}',31:'SNAP',34:'SNAP',44:'SNAP'}},
 nqueen:{top:`#define SNAP {std::vector<std::string> a;for(int i=0;i<n;i++)a.push_back(S_(queen_col[i]));std::cerr<<"qc="<<J_(a)<<"|cnt="<<cnt<<"\\n";}`,
  ins:{25:'SNAP',31:'SNAP',45:'SNAP'}},
 trav:{top:`std::vector<std::string> ST_,OUT_;
#define SNAP {std::cerr<<"stack="<<J_(ST_)<<"|out="<<J_(OUT_)<<"\\n";}
#define PUSH {ST_.push_back(std::string(1,node));SNAP}
#define PRINT {OUT_.push_back(std::string(1,node));SNAP}
#define POP {ST_.pop_back();SNAP}`,
  ins:{9:'PUSH',11:'PRINT',14:'POP',18:'PUSH',22:'PRINT',23:'POP',27:'PUSH',32:'PRINT POP',47:'SNAP',50:'OUT_.clear();SNAP',53:'OUT_.clear();SNAP',56:'OUT_.clear();SNAP'}},
 prim:{top:`int N_;
#define SNAPQ(ans) {auto c_=q;std::vector<std::string> a,b;for(int i=1;i<=N_;i++)a.push_back(${TF('check[i]')});while(!c_.empty()){auto t=c_.top();c_.pop();b.push_back(S_(-t.first)+"→"+S_(t.second));}std::cerr<<"check="<<J_(a)<<"|q="<<J_(b)<<"|ans="<<(ans)<<"\\n";}`,
  ins:{11:'SNAPQ(0)',14:'SNAPQ(0)',21:'SNAPQ(answer)',26:'SNAPQ(answer)',28:'SNAPQ(answer)',32:'SNAPQ(answer)',42:'N_=N;'}},
 kruskal:{top:`std::vector<int>*PAR_=0,*RNK_=0;long long T_=0;int K_=0,V_=0;
#define SNAP if(PAR_){std::vector<std::string> a,b;for(int i=1;i<=V_;i++){a.push_back(S_((*PAR_)[i]));b.push_back(S_((*RNK_)[i]));}std::cerr<<"p="<<J_(a)<<"|r="<<J_(b)<<"|t="<<T_<<"|k="<<K_<<"\\n";}`,
  rep:{23:'        {int r_=find(parent[x]);parent[x]=r_;SNAP return parent[x];}'},ins:{34:'SNAP',36:'SNAP',60:'PAR_=&uf.parent;RNK_=&uf.rnk;V_=V;SNAP',64:'T_=total;SNAP',65:'K_=picked;SNAP'}},
 uf:{top:`int N_;std::vector<std::string> O_;
#define SNAP {std::vector<std::string> a;for(int i=1;i<=N_;i++)a.push_back(S_(parent[i]));std::cerr<<"p="<<J_(a)<<"|o="<<J_(O_)<<"\\n";}`,
  rep:{10:'    int r_=find(parent[x]);parent[x]=r_;SNAP return parent[x];'},ins:{18:'SNAP',25:'N_=n;',29:'SNAP',40:'O_.push_back("YES");SNAP',43:'O_.push_back("NO");SNAP'}},
 virus:{top:`int N_,C_=0;
#define SNAP {std::vector<std::string> a;for(int i=1;i<=N_;i++)a.push_back(S_(parent[i]));std::cerr<<"p="<<J_(a)<<"|c="<<C_<<"\\n";}`,
  rep:{10:'    int r_=find(parent[x]);parent[x]=r_;SNAP return parent[x];'},ins:{18:'SNAP',25:'N_=n;',29:'SNAP',42:'C_=cnt;SNAP'}},
 work:{top:`int N_;std::queue<int>*Q_=0;std::vector<int> P_;
#define SNAP {std::vector<std::string> w,i_,d_,q_,p_;for(int i=1;i<=N_;i++){w.push_back(S_(work[i]));i_.push_back(S_(ind[i]));d_.push_back(S_(d[i]));}if(Q_){auto c=*Q_;while(!c.empty()){q_.push_back(S_(c.front()));c.pop();}}for(int x:P_)p_.push_back(S_(x));std::cerr<<"w="<<J_(w)<<"|i="<<J_(i_)<<"|d="<<J_(d_)<<"|q="<<J_(q_)<<"|p="<<J_(p_)<<"\\n";}`,
  ins:{13:'N_=n;SNAP',15:'SNAP',22:'SNAP',25:'Q_=&q;',29:'SNAP',30:'SNAP',35:'P_.push_back(x);SNAP',38:'SNAP',40:'SNAP',43:'SNAP'}},
 line:{top:`int N_;std::queue<int>*Q_=0;std::vector<int> O_;
#define SNAP {std::vector<std::string> i_,q_,o_;for(int i=1;i<=N_;i++)i_.push_back(S_(ind[i]));if(Q_){auto c=*Q_;while(!c.empty()){q_.push_back(S_(c.front()));c.pop();}}for(int x:O_)o_.push_back(S_(x));std::cerr<<"i="<<J_(i_)<<"|q="<<J_(q_)<<"|o="<<J_(o_)<<"\\n";}`,
  ins:{10:'N_=n;SNAP',15:'SNAP',18:'Q_=&q;',21:'SNAP',25:'SNAP',26:'O_.push_back(x);SNAP',29:'SNAP',31:'SNAP'}},
 book:{top:`int N_;std::priority_queue<int>*Q_=0;std::vector<int> O_;
#define SNAP {std::vector<std::string> i_,q_,o_;for(int i=1;i<=N_;i++)i_.push_back(S_(ind[i]));if(Q_){auto c=*Q_;while(!c.empty()){q_.push_back(S_(-c.top()));c.pop();}}for(int x:O_)o_.push_back(S_(x));std::cerr<<"i="<<J_(i_)<<"|q="<<J_(q_)<<"|o="<<J_(o_)<<"\\n";}`,
  ins:{10:'N_=n;SNAP',15:'SNAP',18:'Q_=&q;',21:'SNAP',26:'SNAP',27:'O_.push_back(x);SNAP',30:'SNAP',32:'SNAP'}},
 tm:{top:`int N_;bool NEG_=false;
#define SNAP {std::vector<std::string> a;for(int i=1;i<=N_;i++)a.push_back(dist[i]==INF?"∞":S_(dist[i]));std::cerr<<"d="<<J_(a)<<"|neg="<<(NEG_?"true":"false")<<"\\n";}`,
  ins:{16:'N_=n;',24:'SNAP',26:'SNAP',37:'SNAP',40:'NEG_=negative_cycle;SNAP'}},
 worm:{top:`std::vector<int>*D_=0;bool*NG_=0;int N_;
#define SNAP {std::vector<std::string> a;for(int i=1;i<=N_;i++)a.push_back(S_((*D_)[i]));std::cerr<<"d="<<J_(a)<<"|neg="<<(*NG_?"true":"false")<<"\\n";}`,
  ins:{37:'D_=&dist;NG_=&negativeCycle;N_=N;SNAP',44:'SNAP',47:'SNAP'}},
 mushi:{top:`std::vector<int>*A_=0,*B_=0;std::vector<std::string> R_;
#define SNAP {std::vector<std::string> a,b;if(A_)for(int x:*A_)a.push_back(S_(x));if(B_)for(int x:*B_)b.push_back(S_(x));std::cerr<<"a="<<J_(a)<<"|b="<<J_(b)<<"|r="<<J_(R_)<<"\\n";}`,
  ins:{72:'B_=&vec;',80:'R_.push_back(S_(plicand)+"×"+S_(plier));SNAP',93:'SNAP',95:'SNAP',101:'A_=&vec;',106:'B_=0;',118:'SNAP',120:'SNAP',129:'A_=&vec;SNAP'}},
 maze:{top:`std::vector<std::vector<std::pair<int,int>>>*ND_=0;std::vector<std::pair<int,int>>*NX_=0;
#define F_(c) ("("+S_(c.first)+","+S_(c.second)+")")
#define SNAP {std::vector<std::string> a,b;if(ND_&&!ND_->empty())for(auto&c:ND_->back())a.push_back(F_(c));if(NX_)for(auto&c:*NX_)b.push_back(F_(c));std::cerr<<"cur="<<J_(a)<<"|nex="<<J_(b)<<"\\n";}`,
  ins:{25:'ND_=&nodes;SNAP',35:'SNAP',43:'NX_=&nex;SNAP',66:'SNAP',71:'NX_=0;SNAP'}},
 domino:{top:`std::vector<bool>*SEEN_=0;int CNT_=0; /* C++엔 매칭 수 변수가 없다: dfs 성공(82줄) 때 하나씩 센다 */
#define SNAP {const int L_[4]={0,2,6,8},R_[4]={1,3,5,7};std::vector<std::string> a,b,s;int n_=0;for(int k=0;k<4;k++){a.push_back(S_(l2r[L_[k]]));b.push_back(S_(r2l[R_[k]]));s.push_back(SEEN_&&(*SEEN_)[L_[k]]?"T":"F");}n_=CNT_;std::cerr<<"l="<<J_(a)<<"|r="<<J_(b)<<"|s="<<J_(s)<<"|n="<<n_<<"\\n";}`,
  ins:{39:'SNAP',47:'SNAP',48:'SNAP',65:'SNAP',73:'SEEN_=&seen;SNAP',82:'CNT_++;SNAP'}},
};
let ok=0;
for(const id in SPEC){const sp=SPEC[id],L=P[id].code.split('\n');
 const out=L.map((l,i)=>{const n=i+1;let t=sp.rep&&sp.rep[n]!=null?sp.rep[n]:l;if(sp.ins&&sp.ins[n]!=null)t+='\n'+sp.ins[n];return t});
 const cpp=TOP+sp.top+'\n'+out.join('\n');const f=path.join(OUT,id+'_trace.cpp'),exe=path.join(OUT,id+'_trace.exe');fs.writeFileSync(f,cpp);
 try{cp.execFileSync(GPP,['-O0','-std=c++17','-o',exe,f],{stdio:['ignore','ignore','pipe']})}catch(e){console.log('✗ 컴파일 실패',id,String(e.stderr).slice(0,600));continue}
 const n=P[id].sim.presets?P[id].sim.presets.length:1;
 for(let pi=0;pi<n;pi++){const sm=SAMPLE(P[id],pi),inp=sm.inp.map(x=>x[0].join('\n')).join('\n')+'\n';
  const r=cp.spawnSync(exe,[],{input:inp,encoding:'utf8'});const snaps=r.stderr.split(/\r?\n/).filter(Boolean);
  fs.writeFileSync(path.join(OUT,`${id}_${pi}.snap`),snaps.join('\n'));console.log(`· ${id} 예제 ${pi+1}: 실제 C++ 상태 ${snaps.length}개 기록`);ok++}}
console.log('완료',ok);
