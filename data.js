// 알고리즘 학습 노트 — 문제·코드·구조 데이터
// 노드: [id, 라벨, 층(0 입력 · 1 자료구조 · 2 처리 · 3 출력), 코드 줄 패턴('§'로 구분), 설명]
// 간선: [from, to, 라벨]   흐름: [노드들(','), 코드 줄 패턴, 설명]   조각: [시작 줄 패턴, 제목, 메모]
const N=(id,l,L,m,d)=>({id,l,L,m,d:d||''});

const CHAPTERS=[
 {id:'tree',name:'트리',probs:['trav']},
 {id:'uf',name:'유니온 파인드',probs:['uf','virus']},
 {id:'mst',name:'MST · Prim · Kruskal',probs:['prim','kruskal'],extra:'mst'},
 {id:'dag',name:'DAG · 위상 정렬',probs:['work','line','book'],extra:'topo',star:'work'},
 {id:'dij',name:'다익스트라 · 벨만-포드',probs:['minc1','tm','worm']},
 {id:'bt',name:'백트래킹',probs:['nm1','nqueen']}
];

const GRAPHS={
 G1:{dir:true,n:5,pos:{1:[.07,.5],2:[.36,.14],3:[.36,.86],4:[.63,.72],5:[.93,.16]},
  E:[[1,2,2],[1,3,3],[1,4,1],[1,5,10],[2,4,2],[3,4,1],[3,5,1],[4,5,3]]},
 G2:{dir:false,n:6,pos:{1:[.07,.5],2:[.36,.14],3:[.36,.86],4:[.64,.14],5:[.64,.86],6:[.93,.5]},
  E:[[1,2,5],[1,3,4],[2,3,2],[2,4,7],[3,4,6],[3,5,11],[4,5,3],[4,6,8],[5,6,8]]},
 WORK:{dir:true,n:7,pos:{1:[.07,.5],2:[.32,.2],4:[.32,.8],3:[.6,.1],5:[.6,.5],6:[.6,.9],7:[.93,.5]},
  E:[[1,2],[1,4],[2,3],[2,5],[4,5],[2,6],[4,6],[3,7],[5,7],[6,7]]},
 TOPO:{dir:true,n:6,pos:{4:[.12,.18],5:[.5,.18],6:[.88,.18],1:[.12,.82],2:[.5,.82],3:[.88,.82]},
  E:[[5,2],[4,1],[6,3],[2,3]]}
};

const P={};

/* ───────────── 다익스트라 ───────────── */
P.minc1={ch:'dij',title:'최소비용 구하기',algo:'다익스트라 · 배열로 최솟값 찾기 O(N²)',
sum:`음수 간선이 없는 그래프에서 시작 도시 하나로부터 모든 도시까지의 최소 비용을 구한다. 매 단계 아직 확정되지 않은 정점 중 dist가 가장 작은 정점을 골라 확정하고, 그 정점에서 나가는 간선으로 이웃의 dist를 줄인다(완화).`,
keys:['dist[i]: 시작점에서 i까지 지금까지 알려진 최소 비용','check[i]: i의 최소 비용이 확정되었는가','선택 → 확정 → 완화, 이 3단계를 n−1번 반복','완화 조건: dist[y] > dist[x] + cost'],
trap:['m = inf + 1로 시작해야 dist가 inf인 정점도 후보가 될 수 있다','x == -1이면 고를 정점이 없으니 break','음수 간선이 있으면 "확정"이 틀릴 수 있다 → 벨만-포드'],
cx:'O(N² + M)',
code:String.raw`#include <bits/stdc++.h>

using namespace std;

struct Edge {
    int to;
    int cost;
    Edge(int to, int cost) : to(to), cost(cost) {}
};

vector<Edge> a[1001];
int dist[1001];
bool check[1001];

int inf = 1000000000;

int main()
{
    int n, m;
    cin >> n >> m;

    for (int i = 0; i < m; i++) {
        int x, y, z;
        cin >> x >> y >> z;
        a[x].push_back(Edge(y, z));
    }

    int start, end;
    cin >> start >> end;

    for (int i = 1; i <= n; i++)
        dist[i] = inf;

    dist[start] = 0;

    for (int k = 0; k < n - 1; k++) {
        int m = inf + 1;
        int x = -1;

        for (int i = 1; i <= n; i++) {
            if (check[i] == false && m > dist[i]) {
                m = dist[i];
                x = i;
            }
        }

        if (x == -1)
            break;

        check[x] = true;

        for (int i = 0; i < a[x].size(); i++) {
            int y = a[x][i].to;

            if (dist[y] > dist[x] + a[x][i].cost) {
                dist[y] = dist[x] + a[x][i].cost;
            }
        }
    }

    cout << dist[end];

    return 0;
}`,
nodes:[N('in','n, m · 간선 x y z',0,'cin >> n >> m§cin >> x >> y >> z','정점 수, 간선 수, 그리고 x→y 비용 z인 간선 m개'),
 N('se','start, end',0,'int start, end§cin >> start >> end','출발 도시와 도착 도시'),
 N('edge','struct Edge',1,'struct Edge§int to;§int cost;§Edge(int to','간선 하나 = 도착 정점 to + 비용 cost'),
 N('adj','a[x] 인접 리스트',1,'vector<Edge> a§a[x].push_back§a[x].size()','a[x]에는 x에서 나가는 간선들이 들어 있다'),
 N('dist','dist[]',1,'int dist[1001]§dist[i] = inf§dist[start] = 0§m > dist[i]§m = dist[i]','시작점에서의 최소 비용 후보. inf로 시작, 시작점만 0'),
 N('chk','check[]',1,'bool check§check[i] == false§check[x] = true','최소 비용이 확정된 정점'),
 N('sel','① 미확정 최소 고르기',2,'int m = inf + 1§int x = -1§check[i] == false && m > dist[i]§m = dist[i]§x = i;§if (x == -1)','check가 false인 정점 중 dist가 가장 작은 x'),
 N('fix','② 확정',2,'check[x] = true','x의 dist는 더 줄어들 수 없으므로 확정'),
 N('rel','③ 완화',2,'int y = a[x][i].to§dist[y] > dist[x] + a[x][i].cost§dist[y] = dist[x] + a[x][i].cost','x를 거쳐 y로 가는 게 더 싸면 dist[y] 갱신'),
 N('out','dist[end] 출력',3,'cout << dist[end]','도착 도시까지의 최소 비용')],
edges:[['in','adj','push_back'],['edge','adj','원소 타입'],['se','dist','dist[start]=0'],['dist','sel','최솟값 비교'],['chk','sel','미확정만'],['sel','fix','x'],['fix','chk','check[x]=true'],['fix','rel','x의 간선'],['adj','rel','a[x][i]'],['rel','dist','갱신'],['dist','out','dist[end]']],
flow:[['in,adj,edge','cin >> x >> y >> z§a[x].push_back','간선을 읽어 a[x]에 Edge(y, z)로 저장한다. 방향 그래프라 한쪽만 넣는다.'],
 ['se,dist','dist[i] = inf§dist[start] = 0','모든 dist를 inf로, 시작점만 0으로.'],
 ['sel,dist,chk','int m = inf + 1§int x = -1§check[i] == false && m > dist[i]§m = dist[i]§x = i;','n−1번 반복: 미확정 정점 중 dist가 최소인 x를 선형 탐색으로 찾는다.'],
 ['sel','if (x == -1)§break;','고를 정점이 없으면(남은 정점이 전부 도달 불가) 종료.'],
 ['fix,chk','check[x] = true','x를 확정한다. 다시는 고르지 않는다.'],
 ['rel,adj,dist','int y = a[x][i].to§dist[y] > dist[x] + a[x][i].cost§dist[y] = dist[x] + a[x][i].cost','x에서 나가는 간선마다 dist[y]와 dist[x] + cost를 비교해 더 작은 값으로.'],
 ['out','cout << dist[end]','반복이 끝나면 dist[end]가 답.']],
chunks:[['#include','헤더',''],['struct Edge','간선 구조체','생성자 덕분에 Edge(y, z)로 바로 만들 수 있다.'],['vector<Edge> a','전역 변수','a = 인접 리스트, dist = 최소 비용, check = 확정 여부, inf = 무한대'],['int main','입력과 그래프 저장','x에서 y로 가는 비용 z'],['int start, end','시작점과 초기화',''],['for (int k = 0','최소 dist 정점 고르기','m, x 두 변수로 최솟값과 그 위치를 함께 기억한다.'],['if (x == -1)','확정과 완화','break → check → 이웃 완화'],['cout << dist[end]','출력','']],
sim:{t:'dijA',g:'G1',s:1,e:5}};

/* ───────────── 백트래킹 ───────────── */
P.nm1={ch:'bt',title:'N과 M (1)',algo:'백트래킹 · 순열 (중복 없이, 순서 있게)',
sum:`1~N에서 M개를 골라 나열하는 모든 순열을 출력한다. DFS(cnt)는 "지금까지 cnt개를 골랐다"는 상태이고, visited로 이미 쓴 수를 건너뛴다. 고르고(push) → 깊이 들어가고(DFS) → 되돌린다(pop, visited = false).`,
keys:['종료 조건: cnt == m이면 출력 후 return','visited[i]로 같은 수를 두 번 쓰지 않는다','선택 → 재귀 → 복구 3줄 세트','arr[i] = i + 1: 인덱스 0에 숫자 1'],
trap:['복구 두 줄(pop_back, visited=false)을 빠뜨리면 다음 가지에 상태가 남는다','#define MAX 8 → N ≤ 8'],
cx:'O(N! / (N−M)!)',
code:String.raw`#include <bits/stdc++.h>

using namespace std;
# define MAX 8

int arr[MAX];
bool visited[MAX];
vector<int>vec;

int cnt;
int n, m;

void Print()
{
    for (int i=0; i<vec.size(); i++)
        cout << vec[i] << ' ';
    cout << "\n";
    return;
}

void DFS (int cnt)
{
    if (cnt == m){
        Print();
        return;
    }

    for (int i=0; i<n; i++){
        if(visited[i]) continue;
        visited[i] = true;
        vec.push_back(arr[i]);
        DFS(cnt+1);
        vec.pop_back();
        visited[i]=false;
    }
}

int main()
{
    cin >> n >> m;
    for (int i=0; i<n; i++){
        arr[i]=i+1;
        visited[i]=false;
    }
    DFS(0);
}`,
nodes:[N('nm','n, m',0,'cin >> n >> m§int n, m'),N('arr','arr[] = 1..n',1,'int arr[MAX]§arr[i]=i+1','고를 수 있는 숫자'),N('vis','visited[]',1,'bool visited§if(visited[i])§visited[i] = true§visited[i]=false','이미 고른 숫자 표시'),N('vec','vec 현재 수열',1,'vector<int>vec§vec.push_back§vec.pop_back§cout << vec[i]','지금까지 고른 수들'),
 N('dfs','DFS(cnt)',2,'void DFS (int cnt)§DFS(cnt+1)§DFS(0)','cnt개를 고른 상태에서 다음 수 고르기'),N('base','종료: cnt == m',2,'if (cnt == m)§Print();','다 골랐으면 출력하고 되돌아감'),N('pick','선택 → 재귀 → 복구',2,'if(visited[i]) continue§visited[i] = true§vec.push_back(arr[i])§DFS(cnt+1)§vec.pop_back()§visited[i]=false','백트래킹의 핵심 6줄'),N('prt','Print()',3,'void Print()§cout << vec[i]','vec을 공백으로 출력')],
edges:[['nm','arr','arr[i]=i+1'],['nm','dfs','DFS(0)'],['dfs','base','cnt'],['base','prt','Print()'],['vec','prt','출력'],['dfs','pick','for i'],['vis','pick','확인 · 표시'],['arr','pick','arr[i]'],['pick','vec','push · pop'],['pick','dfs','DFS(cnt+1)']],
flow:[['nm,arr,vis','arr[i]=i+1§visited[i]=false','arr = {1, 2, …, n}, visited는 전부 false.'],['dfs','DFS(0);','아무것도 고르지 않은 상태(cnt = 0)에서 시작.'],['base,prt,vec','if (cnt == m)§Print();','m개를 다 골랐으면 vec을 출력하고 return.'],['pick,vis','if(visited[i]) continue§visited[i] = true','아직 안 쓴 숫자만 고르고 표시한다.'],['pick,vec,dfs','vec.push_back(arr[i])§DFS(cnt+1)','vec에 넣고 한 단계 깊이 들어간다.'],['pick,vec,vis','vec.pop_back()§visited[i]=false','돌아오면 넣었던 것을 빼고 표시도 지워 원상복구 → 다음 i.']],
chunks:[['#include','헤더와 MAX',''],['int arr[MAX]','전역 상태','arr 후보, visited 사용 여부, vec 현재 수열'],['void Print()','출력 함수',''],['void DFS','종료 조건',''],['for (int i=0; i<n; i++){','선택 · 재귀 · 복구','백트래킹의 심장'],['int main','main','']],
sim:{t:'nm',v:1,n:3,m:2}};

P.nqueen={ch:'bt',title:'N-Queen',algo:'백트래킹 · 가지치기 (promising)',
sum:`N×N 판에 퀸 N개를 서로 공격하지 못하게 놓는 경우의 수. 한 행에 퀸은 하나뿐이므로 queen_col[row] = 그 행 퀸의 열 번호. 행을 하나씩 내려가며 열을 놓아 보고, promising()이 false면 그 아래는 보지 않는다(가지치기).`,
keys:['queen_col[row]: row행 퀸의 열 → 같은 행 충돌은 구조상 불가','같은 열: queen_col[row] == queen_col[i]','같은 대각선: row − i == |queen_col[row] − queen_col[i]|','row == n이면 퀸 n개 완성 → cnt++'],
trap:['promising은 위쪽 0..row−1 행만 비교한다','queen_col을 되돌리지 않아도 되는 이유: 다음 col에서 덮어쓰고, 아래 행은 아직 안 본다'],
cx:'최악 O(N!) · 가지치기로 훨씬 적음',
code:String.raw`#include <bits/stdc++.h>

using namespace std;

int n;
int queen_col[15];
int cnt = 0;

bool promising(int row)
{
    for (int i=0; i<row; i++)
    {
        if(queen_col[row] == queen_col[i] || row-i == abs(queen_col[row]-queen_col[i]))
            return false;

    }

    return true;
}

void nqueen(int row)
{
    if (row == n)
    {
        cnt++;
        return;
    }

    for (int col = 0; col < n; col++)
    {
        queen_col[row] = col;

        if (promising(row))
        {
            nqueen(row + 1);
        }
    }
}

int main()
{
    ios::sync_with_stdio(0);
    cin.tie(0);

    cin >> n;
    nqueen(0);
    cout << cnt;
    return 0;
}`,
nodes:[N('n','n',0,'cin >> n;§int n;'),N('qc','queen_col[]',1,'int queen_col[15]§queen_col[row] = col','행 → 퀸의 열'),N('cnt','cnt',1,'int cnt = 0§cnt++','찾은 배치 수'),
 N('nq','nqueen(row)',2,'void nqueen(int row)§nqueen(row + 1)§nqueen(0)','row행에 퀸 놓기'),N('base','종료: row == n',2,'if (row == n)§cnt++','n행 모두 채움'),N('try','col 0..n−1 놓아보기',2,'for (int col = 0§queen_col[row] = col'),N('pr','promising(row)',2,'bool promising(int row)§if (promising(row))§for (int i=0; i<row','위 행들과 충돌 검사'),N('cond','열 · 대각선 검사',2,'if(queen_col[row] == queen_col[i]§return false§return true','같은 열 또는 |행 차| == |열 차|'),N('out','cnt 출력',3,'cout << cnt')],
edges:[['n','nq','nqueen(0)'],['nq','base','row'],['base','cnt','cnt++'],['nq','try','for col'],['try','qc','기록'],['try','pr','검사'],['pr','cond','i < row'],['qc','cond','비교'],['pr','nq','true면 row+1'],['cnt','out','출력']],
flow:[['n,nq','nqueen(0)','0행부터 시작.'],['base,cnt','if (row == n)§cnt++','모든 행에 놓았으면 하나 완성.'],['try,qc','for (int col = 0§queen_col[row] = col','row행의 각 열에 퀸을 놓아 본다.'],['pr,cond,qc','for (int i=0; i<row§if(queen_col[row] == queen_col[i]§return false','위쪽 퀸과 같은 열이거나 대각선이면 false.'],['pr,nq','if (promising(row))§nqueen(row + 1)','괜찮을 때만 다음 행으로 (가지치기).'],['out,cnt','cout << cnt','전체 경우의 수 출력.']],
chunks:[['#include','헤더와 전역',''],['bool promising','promising: 충돌 검사','열이 같거나 행 차 == 열 차'],['void nqueen','종료 조건',''],['for (int col = 0','열 놓아보기 + 가지치기',''],['int main','main','']],
sim:{t:'queen',n:4}};

/* ───────────── 트리 · MST ───────────── */
P.trav={ch:'tree',title:'트리의 순회',algo:'이진 트리 순회 · 재귀',
sum:`노드 이름 A~Z를 node − 'A'로 0~25 인덱스로 바꿔 leftChild, rightChild에 자식 이름을 저장한다. 세 순회는 "자기 자신을 출력하는 줄의 위치"만 다르다: 전위는 앞, 중위는 가운데, 후위는 뒤.`,
keys:['전위: 나 → 왼 → 오','중위: 왼 → 나 → 오','후위: 왼 → 오 → 나',`'.'은 자식 없음 → return (재귀 종료)`],
trap:[`node − 'A'로 문자를 배열 인덱스로`,'루트는 항상 A'],
cx:'O(N)',
code:String.raw`#include <bits/stdc++.h>

using namespace std;

char leftChild[26];
char rightChild[26];

void preorder(char node){
    if(node=='.')return;

    cout << node;
    preorder(leftChild[node-'A']);

    preorder(rightChild[node-'A']);
}

void inorder(char node){
    if(node == '.')return;

    inorder(leftChild[node-'A']);

    cout << node;
    inorder(rightChild[node-'A']);
}

void postorder(char node){
    if(node == '.') return;

    postorder(leftChild[node-'A']);

    postorder(rightChild[node-'A']);
    cout << node;
}

int main()
{
    int N;
    cin >> N;

    for (int i=0; i<N; i++){
        char node, left, right;

        cin >> node >> left >> right;

        leftChild[node-'A'] = left;
        rightChild[node-'A'] = right;
    }

    preorder('A');
    cout << '\n';

    inorder('A');
    cout << '\n';

    postorder('A');
    cout << '\n';

    return 0;
}`,
nodes:[N('in','N · node left right',0,'cin >> N§cin >> node >> left >> right'),N('lc','leftChild[]',1,'char leftChild§leftChild[node-'),N('rc','rightChild[]',1,'char rightChild§rightChild[node-'),N('idx',`node − 'A'`,1,`[node-'A']`,'문자 → 0~25'),
 N('pre','preorder',2,'void preorder§preorder('),N('ino','inorder',2,'void inorder§inorder('),N('post','postorder',2,'void postorder§postorder('),N('stop',`'.'이면 return`,2,`if(node=='.')§if(node == '.')`),N('out','세 줄 출력',3,'cout << node')],
edges:[['in','lc','left'],['in','rc','right'],['idx','lc','인덱스'],['idx','rc','인덱스'],['lc','pre','왼쪽'],['rc','pre','오른쪽'],['lc','ino',''],['rc','ino',''],['lc','post',''],['rc','post',''],['pre','stop','종료'],['ino','stop',''],['post','stop',''],['pre','out','앞에서'],['ino','out','가운데'],['post','out','뒤에서']],
flow:[['in,lc,rc,idx','cin >> node >> left >> right§leftChild[node-§rightChild[node-','각 노드의 왼쪽·오른쪽 자식 이름을 저장.'],['stop',`if(node=='.')§if(node == '.')`,'세 함수 모두 첫 줄은 "없는 노드면 return".'],['pre,out','void preorder§cout << node;§preorder(leftChild','전위: 출력 → 왼쪽 → 오른쪽.'],['ino,out','void inorder§inorder(leftChild§inorder(rightChild','중위: 왼쪽 → 출력 → 오른쪽.'],['post,out','void postorder§postorder(rightChild','후위: 왼쪽 → 오른쪽 → 출력.']],
chunks:[['#include','헤더와 자식 배열',''],['void preorder','전위 순회','나 → 왼 → 오'],['void inorder','중위 순회','왼 → 나 → 오'],['void postorder','후위 순회','왼 → 오 → 나'],['int main','입력',''],['preorder(\'A\')','세 순회 출력','']],
sim:{t:'trav'}};

P.prim={ch:'tree',title:'네트워크 연결 (Prim)',algo:'MST · Prim — 정점을 하나씩 붙인다',
sum:`1번 정점에서 시작해 "이미 연결된 정점들 ↔ 아직 안 연결된 정점"을 잇는 간선 중 가장 싼 것을 계속 붙인다. priority_queue는 최대 힙이라 비용에 −를 붙여 넣으면 가장 싼 간선이 맨 위로 온다.`,
keys:['check[v]: v가 이미 트리에 들어왔는가','q 원소 = {−비용, 정점}','꺼낸 정점이 이미 트리면 continue → 사이클이 생기지 않음','새 정점을 붙이면 그 정점의 간선을 q에 추가'],
trap:['양방향 그래프: mArr[a]와 mArr[b] 둘 다 넣는다','cost = −p.first로 부호를 되돌린다'],
cx:'O(M log M)',
code:String.raw`#include <bits/stdc++.h>
using namespace std;

#define MAX 1001

bool check[MAX] = {false, };
vector<pair<int, int>> mArr[MAX];

void prim() {
    check[1] = true;
    priority_queue<pair<int, int>> q;

    for (auto p : mArr[1]) {
        q.push({-p.second, p.first});
    }

    int answer = 0;

    while (!q.empty()) {
        pair<int, int> p = q.top();
        q.pop();

        int cost = -p.first;
        int next = p.second;
        if (check[next]) continue;
        check[next] = true;

        answer += cost;

        for (auto p : mArr[next]) {
            if (!check[p.first]) {
                q.push({-p.second, p.first});
            }
        }
    }

    cout << answer;
}

int main() {
    int N, M;
    cin >> N >> M;

    for (int i = 0; i < M; i++) {
        int a, b, c;
        cin >>a>>b>> c;

        mArr[a].push_back({b, c});
        mArr[b].push_back({a, c});
    }

    prim();

    return 0;
}`,
nodes:[N('in','N, M · a b c',0,'cin >> N >> M§cin >>a>>b>> c'),N('adj','mArr[] 양방향',1,'vector<pair<int, int>> mArr§mArr[a].push_back§mArr[b].push_back§mArr[1]§mArr[next]','{상대 정점, 비용}'),N('chk','check[]',1,'bool check§check[1] = true§if (check[next])§check[next] = true§if (!check[p.first])','트리에 들어온 정점'),N('q','q 최대 힙 (−비용)',1,'priority_queue<pair<int, int>> q§q.push§q.top()§q.pop()§q.empty()','−비용이라 사실상 최소 힙'),N('ans','answer',1,'int answer = 0§answer += cost'),
 N('start','① 1번에서 시작',2,'check[1] = true§for (auto p : mArr[1])','1번을 트리에 넣고 그 간선들을 q에'),N('pop','② 가장 싼 간선 꺼내기',2,'pair<int, int> p = q.top()§int cost = -p.first§int next = p.second'),N('skip','③ 이미 트리면 버림',2,'if (check[next]) continue','사이클 방지'),N('add','④ 붙이고 간선 추가',2,'check[next] = true§answer += cost§for (auto p : mArr[next])'),N('out','answer 출력',3,'cout << answer')],
edges:[['in','adj','양쪽 push'],['adj','start','mArr[1]'],['start','chk','check[1]'],['start','q','push'],['q','pop','top'],['pop','skip','next'],['chk','skip','확인'],['skip','add','새 정점'],['add','chk','true'],['add','ans','+= cost'],['add','q','이웃 push'],['adj','add','mArr[next]'],['ans','out','']],
flow:[['in,adj','mArr[a].push_back§mArr[b].push_back','무방향이므로 양쪽에 저장.'],['start,chk,q','check[1] = true§for (auto p : mArr[1])§q.push({-p.second, p.first})','1번을 트리에 넣고, 1번의 간선을 {−비용, 상대}로 q에.'],['pop,q','pair<int, int> p = q.top()§int cost = -p.first§int next = p.second','가장 싼 간선을 꺼낸다 (−를 다시 뒤집어 cost).'],['skip,chk','if (check[next]) continue','이미 트리 안 정점이면 이 간선은 사이클 → 버린다.'],['add,chk,ans','check[next] = true§answer += cost','새 정점을 트리에 붙이고 비용을 더한다.'],['add,adj,q','for (auto p : mArr[next])§if (!check[p.first])','새 정점에서 트리 밖으로 나가는 간선만 q에 추가.'],['out','cout << answer','q가 비면 끝.']],
chunks:[['#include','헤더와 전역','check, 인접 리스트 mArr'],['void prim','시작 정점 준비','check[1], q, 1번의 간선 push'],['int answer = 0','꺼내고 건너뛰기',''],['answer += cost','붙이고 간선 추가',''],['cout << answer','출력',''],['int main','main: 양방향 입력','']],
sim:{t:'prim',g:'G2'}};

P.kruskal={ch:'tree',title:'네트워크 연결 (Kruskal)',algo:'MST · Kruskal — 간선을 싼 순서로 고른다',
sum:`모든 간선을 비용 오름차순으로 정렬하고 싼 것부터 본다. 두 끝점이 이미 같은 집합(같은 조각)이면 그 간선은 사이클을 만드므로 버리고, 다르면 두 조각을 합친다(unite). V − 1개를 고르면 끝.`,
keys:['operator<로 w 기준 정렬','find: 루트 찾기 + 경로 압축','unite: 루트가 같으면 false, 다르면 rank가 큰 쪽 아래로','picked == V − 1이면 break'],
trap:['iota로 parent[i] = i 초기화','합이 클 수 있어 total은 long long'],
cx:'O(M log M)',
code:String.raw`#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int u, v;
    long long w;

    bool operator<(const Edge& other) const {
        return w < other.w;
    }
};

struct UnionFind {
    vector<int> parent;
    vector<int> rnk;

    explicit UnionFind(int n) : parent(n + 1), rnk(n + 1, 0) {
        iota(parent.begin(), parent.end(), 0);
    }

    int find(int x) {
        if (parent[x] == x) return x;
        return parent[x] = find(parent[x]);
    }

    bool unite(int a, int b) {
        a = find(a);
        b = find(b);

        if (a == b) return false;

        if (rnk[a] < rnk[b]) swap(a, b);

        parent[b] = a;

        if (rnk[a] == rnk[b]) rnk[a]++;

        return true;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int V, E;
    cin >> V >> E;

    vector<Edge> edges(E);

    for (auto& e : edges) {
        cin >> e.u >> e.v >> e.w;
    }

    sort(edges.begin(), edges.end());

    UnionFind uf(V);

    long long total = 0;
    int picked = 0;

    for (auto& e : edges) {
        if (uf.unite(e.u, e.v)) {
            total += e.w;
            picked++;

            if (picked == V - 1) break;
        }
    }

    cout << total << '\n';

    return 0;
}`,
nodes:[N('in','V, E · u v w',0,'cin >> V >> E§cin >> e.u >> e.v >> e.w'),N('edge','Edge + operator<',1,'struct Edge§bool operator<§return w < other.w','비용 기준 비교'),N('list','edges (간선 리스트)',1,'vector<Edge> edges§for (auto& e : edges)'),N('par','parent[] · rnk[]',1,'vector<int> parent§vector<int> rnk§explicit UnionFind§iota(','집합 트리'),
 N('sort','① 비용순 정렬',2,'sort(edges.begin()'),N('find','find(x) 경로 압축',2,'int find(int x)§if (parent[x] == x) return x§return parent[x] = find'),N('unite','② unite(u, v)',2,'bool unite§a = find(a)§b = find(b)§if (a == b) return false§if (rnk[a] < rnk[b])§parent[b] = a§rnk[a]++§return true;§if (uf.unite','루트가 다르면 합치고 true'),N('pick','③ 고르기 · V−1개면 끝',2,'total += e.w§picked++§if (picked == V - 1) break'),N('out','total 출력',3,'cout << total')],
edges:[['in','list','읽기'],['edge','list','원소'],['edge','sort','기준'],['list','sort','정렬'],['sort','unite','싼 간선부터'],['unite','find','루트'],['find','par','parent'],['unite','par','합치기'],['unite','pick','true면'],['pick','out','total']],
flow:[['in,list,edge','vector<Edge> edges§cin >> e.u >> e.v >> e.w','간선을 {u, v, w} 리스트로 그대로 받는다.'],['sort,edge','sort(edges.begin()§return w < other.w','operator< 덕분에 비용 오름차순 정렬.'],['par','iota(','UnionFind uf(V): parent[i] = i, rnk = 0.'],['unite,find,par','a = find(a)§b = find(b)§if (a == b) return false','두 끝점의 루트를 찾고, 같으면 사이클이므로 false.'],['unite,par','if (rnk[a] < rnk[b])§parent[b] = a§rnk[a]++','rank가 낮은 트리를 높은 트리 아래에 붙인다.'],['pick','total += e.w§picked++§if (picked == V - 1) break','합쳤으면 비용을 더하고, V−1개면 중단.'],['out','cout << total','MST 비용.']],
chunks:[['#include','Edge 구조체','operator<가 정렬 기준'],['struct UnionFind','UnionFind: 생성자','iota로 parent[i] = i'],['int find','find (경로 압축)',''],['bool unite','unite (rank 합치기)',''],['int main','입력과 정렬',''],['UnionFind uf(V)','간선 고르기',''],['cout << total','출력','']],
sim:{t:'kruskal',g:'G2'}};

/* ───────────── 힙 · 유니온 파인드 · BFS ───────────── */
const ufHead=(sz)=>String.raw`#include <bits/stdc++.h>
using namespace std;

int parent[${sz}];

int find(int x){
    if(parent[x] == x){
        return x;
    }
    return parent[x] = find(parent[x]);
}

void union_set(int a, int b){
    a = find(a);
    b = find(b);

    if(a != b){
        parent[b] = a;
    }
}
`;
P.uf={ch:'heap',title:'집합의 표현',algo:'유니온 파인드 · 경로 압축',
sum:`parent[x] = x의 부모이고, 루트는 자기 자신을 가리킨다. find는 루트까지 올라가면서 지나간 노드를 루트에 바로 붙여(경로 압축) 다음 탐색을 빠르게 한다. union은 두 루트를 찾아 다르면 b의 루트를 a의 루트 밑에 붙인다.`,
keys:['초기: parent[i] = i (각자 자기 집합)','find(x): parent[x] == x면 루트','return parent[x] = find(parent[x]) → 경로 압축','op 0 = 합치기, op 1 = 같은 집합이면 YES'],
trap:['원소가 0부터 있으므로 i = 0부터 초기화','같은 집합 판정은 find(a) == find(b) — parent[a] == parent[b]가 아니다'],
cx:'연산당 거의 O(1)',
code:ufHead(1000001)+String.raw`
int main(){

    int n, m;
    cin >> n >> m;

    for(int i = 0; i <= n; i++){
        parent[i] = i;
    }

    while(m--){
        int op, a, b;
        cin >> op >> a >> b;

        if(op == 0){
            union_set(a, b);
        }
        else{
            if(find(a) == find(b)){
                cout << "YES\n";
            }
            else{
                cout << "NO\n";
            }
        }
    }

    return 0;
}`,
nodes:[N('in','n, m · op a b',0,'cin >> n >> m§cin >> op >> a >> b'),N('par','parent[]',1,'int parent[§parent[i] = i§parent[b] = a','부모 포인터 (루트는 자기 자신)'),N('find','find(x)',2,'int find(int x)§if(parent[x] == x)§return parent[x] = find','루트 찾기 + 경로 압축'),N('uni','union_set(a, b)',2,'void union_set§a = find(a)§b = find(b)§if(a != b)§parent[b] = a','루트끼리 연결'),N('op','op 분기',2,'if(op == 0)§union_set(a, b);§if(find(a) == find(b))'),N('out','YES / NO',3,'cout << "YES§cout << "NO')],
edges:[['in','par','parent[i]=i'],['in','op','op'],['op','uni','op 0'],['op','find','op 1'],['uni','find','루트'],['find','par','압축'],['uni','par','parent[b]=a'],['find','out','비교']],
flow:[['in,par','for(int i = 0; i <= n§parent[i] = i','모두 자기 자신이 루트.'],['op,uni','if(op == 0)§union_set(a, b);','op 0: 합치기.'],['uni,find','a = find(a)§b = find(b)','각자의 루트를 찾는다.'],['uni,par','if(a != b)§parent[b] = a','루트가 다르면 b의 루트를 a의 루트 밑으로.'],['find,par','if(parent[x] == x)§return parent[x] = find','find는 재귀로 루트를 찾고, 돌아오며 parent[x]를 루트로 바꾼다.'],['op,find,out','if(find(a) == find(b))§cout << "YES§cout << "NO','op 1: 루트가 같으면 YES.']],
chunks:[['#include','parent 배열',''],['int find','find (경로 압축)','한 줄 return이 핵심'],['void union_set','union',''],['int main','초기화',''],['while(m--)','연산 처리','']],
sim:{t:'uf',n:7,ops:[[0,1,3],[1,1,7],[0,7,6],[1,7,1],[0,3,7],[0,4,2],[0,1,1],[1,1,1]]}};

P.virus={ch:'heap',title:'바이러스',algo:'유니온 파인드 · 연결 요소 크기',
sum:`연결된 컴퓨터 쌍을 전부 union한 뒤, 2~n번 중 1번과 루트가 같은 컴퓨터의 수를 센다. 그것이 1번을 통해 감염되는 컴퓨터 수다. (BFS/DFS로도 풀 수 있다.)`,
keys:['연결 = union_set(a, b)','감염 여부 = find(i) == find(1)','1번 자신은 세지 않으므로 i = 2부터'],
trap:['parent[i] == parent[1]로 비교하면 경로 압축 전 상태 때문에 틀릴 수 있다'],
cx:'O((N + M) α(N))',
code:ufHead(101)+String.raw`
int main(){

    int n, m;
    cin >> n >> m;

    for(int i = 1; i <= n; i++){
        parent[i] = i;
    }

    for(int i = 0; i < m; i++){
        int a, b;
        cin >> a >> b;

        union_set(a, b);
    }

    int cnt = 0;

    for(int i = 2; i <= n; i++){
        if(find(i) == find(1)){
            cnt++;
        }
    }

    cout << cnt;

    return 0;
}`,
nodes:[N('in','n, m · a b',0,'cin >> n >> m§cin >> a >> b'),N('par','parent[]',1,'int parent[§parent[i] = i§parent[b] = a'),N('find','find(x)',2,'int find(int x)§if(parent[x] == x)§return parent[x] = find'),N('uni','union_set',2,'void union_set§a = find(a)§b = find(b)§union_set(a, b);'),N('cnt','find(i) == find(1) 세기',2,'int cnt = 0§for(int i = 2§if(find(i) == find(1))§cnt++'),N('out','cnt 출력',3,'cout << cnt')],
edges:[['in','par','초기화'],['in','uni','연결 쌍'],['uni','find','루트'],['find','par','압축'],['uni','par','합치기'],['cnt','find','루트 비교'],['cnt','out','']],
flow:[['in,par','parent[i] = i','각 컴퓨터가 혼자.'],['in,uni,find,par','union_set(a, b);§a = find(a)§parent[b] = a','연결된 쌍마다 집합을 합친다.'],['cnt,find','for(int i = 2§if(find(i) == find(1))§cnt++','1번과 같은 집합이면 감염.'],['out','cout << cnt','']],
chunks:[['#include','parent 배열',''],['int find','find',''],['void union_set','union',''],['int main','입력과 union',''],['int cnt = 0','감염 수 세기','']],
sim:{t:'virus',n:7,ed:[[1,2],[2,3],[1,5],[5,2],[5,6],[4,7]]}};

/* ───────────── DAG · 벨만-포드 ───────────── */
P.work={ch:'dag',title:'작업',algo:'위상 정렬 + DP (가장 늦게 끝나는 시각)',
sum:`선행 작업이 모두 끝나야 시작할 수 있다. 진입 차수(ind)가 0인 작업부터 큐에 넣고, 하나 꺼낼 때마다 후속 작업 y의 d[y]를 max(d[y], d[x] + work[y])로 갱신한다. d[i] = i가 끝나는 가장 빠른 시각, 답은 d의 최댓값.`,
keys:['a[x].push_back(i): 선행 x → 후속 i','ind[i] = 아직 남은 선행 작업 수','d[i] = work[i]에서 출발','ind[y]가 0이 되는 순간 큐에 넣는다'],
trap:['for 안의 d[i]=work[i]는 if 밖이다 (중괄호 없는 if는 바로 다음 한 줄만)','DAG라서 pop이 정확히 n번'],
cx:'O(N + M)',
code:String.raw`#include <bits/stdc++.h>

using namespace std;

vector<int> a[10001];
int ind[10001];
int work[10001];
int d[10001];

int main()
{
    int n;
    cin >> n;
    for (int i=1; i<=n; i++){
        cin >> work[i];
        int cnt;
        cin >> cnt;
        for (int j=0; j<cnt; j++){
            int x;
            cin >> x;
            a[x].push_back(i);
            ind[i]+=1;
        }
    }
    queue<int> q;

    for(int i=1; i<=n; i++){
        if (ind[i]==0)
            q.push(i);
            d[i]=work[i];
    }

    for (int k=0; k<n; k++){
        int x=q.front();
        q.pop();
        for (int i=0; i<a[x].size(); i++){
            int y=a[x][i];
            ind[y]-=1;
            if(d[y]<d[x]+work[y]){
                d[y]=d[x]+work[y];
            }
            if (ind[y]==0)
                q.push(y);
        }
    }
    int ans=0;
    for (int i=1; i<=n; i++){
        if (ans<d[i])
            ans=d[i];
    }
    cout << ans;
}`,
nodes:[N('in','n · 시간, 선행 목록',0,'cin >> n§cin >> work[i]§cin >> cnt§cin >> x'),N('adj','a[x] 후속 목록',1,'vector<int> a§a[x].push_back(i)§a[x].size()§int y=a[x][i]'),N('ind','ind[] 진입 차수',1,'int ind[§ind[i]+=1§if (ind[i]==0)§ind[y]-=1§if (ind[y]==0)'),N('wk','work[]',1,'int work[§d[i]=work[i]'),N('d','d[] 끝나는 시각',1,'int d[§d[i]=work[i]§d[y]=d[x]+work[y]§if(d[y]<d[x]+work[y])'),N('q','queue',1,'queue<int> q§q.push§q.front()§q.pop()'),
 N('init','① ind 0 → 큐',2,'if (ind[i]==0)§q.push(i);'),N('pop','② 꺼내기',2,'int x=q.front()§q.pop();'),N('upd','③ 후속 갱신',2,'ind[y]-=1§if(d[y]<d[x]+work[y])§d[y]=d[x]+work[y]','max(d[y], d[x] + work[y])'),N('push','④ ind 0 되면 push',2,'if (ind[y]==0)§q.push(y)'),N('out','max d[i]',3,'int ans=0§ans=d[i]§cout << ans')],
edges:[['in','adj','선행 → 후속'],['in','ind','+1'],['in','wk','시간'],['wk','d','초기값'],['ind','init','0?'],['init','q','push'],['q','pop','front'],['pop','upd','x의 후속'],['adj','upd','a[x]'],['upd','d','max'],['upd','ind','−1'],['upd','push','0?'],['push','q','push'],['d','out','최댓값']],
flow:[['in,adj,ind','a[x].push_back(i)§ind[i]+=1','i의 선행 x마다 간선 x→i, ind[i] 증가.'],['init,q,d,wk','if (ind[i]==0)§q.push(i);§d[i]=work[i]','선행이 없는 작업은 큐에. 그리고 모든 d[i] = work[i] (if 밖!).'],['pop,q','int x=q.front()§q.pop();','완료 시각이 확정된 작업 x를 꺼낸다.'],['upd,adj,ind,d','int y=a[x][i]§ind[y]-=1§if(d[y]<d[x]+work[y])§d[y]=d[x]+work[y]','후속 y: 남은 선행 수를 줄이고, x가 끝난 뒤 시작하는 경우로 d[y]를 늘린다.'],['push,ind,q','if (ind[y]==0)§q.push(y)','y의 선행이 모두 끝났으면 큐에.'],['out,d','if (ans<d[i])§cout << ans','모든 작업이 끝나는 시각 = d의 최댓값.']],
chunks:[['#include','전역 배열',''],['int main','입력: 선행 관계','선행 x → 후속 i'],['queue<int> q;','시작 작업 넣기','d[i]=work[i]는 if 밖'],['for (int k=0','위상 정렬 + 갱신',''],['int ans=0','최댓값 출력','']],
sim:{t:'work',g:'WORK',work:[5,1,3,6,1,8,4],pre:[[],[1],[2],[1],[2,4],[2,4],[3,5,6]]}};

const topoCode=(pq)=>String.raw`#include <bits/stdc++.h>

using namespace std;

vector<int> a[32001];
int ind[32001];
int main()
{
    int n, m;
    cin >> n >> m;
    for (int i=0; i<m; i++){
        int x, y;
        cin >> x >> y;
        a[x].push_back(y);
        ind[y]+=1;
    }

    ${pq?'priority_queue<int>q;':'queue<int>q;'}
    for (int i=1; i<=n; i++){
        if(ind[i]==0)
            q.push(${pq?'-i':'i'});
    }
${pq?'\n':''}    for (int k=0; k<n; k++){
        int x=${pq?'-q.top()':'q.front()'};
        q.pop();
        cout << x <<' ';
        for (int i=0; i<a[x].size(); i++){
            int y=a[x][i];
            ind[y]-=1;
            if(ind[y]==0)
                q.push(${pq?'-y':'y'});
        }
    }
    cout<< "\n";
    return 0;
}`;
const topoSpec=(pq)=>({
 nodes:[N('in','n, m · x y',0,'cin >> n >> m§cin >> x >> y'),N('adj','a[x]',1,'vector<int> a§a[x].push_back(y)§a[x].size()§int y=a[x][i]'),N('ind','ind[]',1,'int ind[§ind[y]+=1§if(ind[i]==0)§ind[y]-=1§if(ind[y]==0)'),N('q',pq?'PQ (−번호)':'queue',1,pq?'priority_queue<int>q§q.push§q.top()§q.pop()':'queue<int>q§q.push§q.front()§q.pop()',pq?'최대 힙에 −를 넣어 작은 번호 먼저':'먼저 들어온 순서대로'),
  N('init','① ind 0 → 넣기',2,'if(ind[i]==0)§q.push('+(pq?'-i':'i')+')'),N('pop','② 꺼내서 출력',2,(pq?'int x=-q.top()':'int x=q.front()')+'§q.pop();§cout << x'),N('dec','③ 간선 지우기',2,'ind[y]-=1§if(ind[y]==0)§q.push('+(pq?'-y':'y')+')','새로 0이 되면 넣기'),N('out','줄 순서',3,'cout << x')],
 edges:[['in','adj','x → y'],['in','ind','+1'],['ind','init','0?'],['init','q','push'],['q','pop',pq?'가장 작은 번호':'front'],['pop','dec','x의 후속'],['adj','dec','a[x]'],['dec','ind','−1'],['dec','q','push'],['pop','out','출력']],
 flow:[['in,adj,ind','a[x].push_back(y)§ind[y]+=1','x가 y보다 앞 → 간선 x→y, y의 진입 차수 +1.'],['init,ind,q','if(ind[i]==0)§q.push('+(pq?'-i':'i')+')',pq?'앞에 와야 할 사람이 없는 번호를 −번호로 PQ에.':'앞에 와야 할 사람이 없는 학생을 큐에.'],['pop,q,out',(pq?'int x=-q.top()':'int x=q.front()')+'§q.pop();§cout << x',pq?'가장 작은 번호를 꺼내 출력 (−를 다시 뒤집기).':'큐 앞 학생을 꺼내 출력.'],['dec,adj,ind,q','ind[y]-=1§if(ind[y]==0)','그 학생에서 나가는 간선을 지우고, 0이 된 학생을 넣는다.']],
 chunks:[['#include','전역',''],['int main','간선 입력',''],[pq?'priority_queue<int>q;':'queue<int>q;','시작점 넣기',pq?'−i를 넣는다':''],['for (int k=0','꺼내고 간선 지우기',''],['cout<< "','마무리','']]
});
P.line=Object.assign({ch:'dag',title:'줄 세우기',algo:'위상 정렬 · 큐',
sum:`"A가 B 앞에 서야 한다"를 A→B 간선으로 보고, 앞에 와야 할 사람이 없는(진입 차수 0) 학생부터 세운다. 세운 학생에서 나가는 간선을 지우며(ind − 1) 새로 0이 된 학생을 큐에 넣는다.`,
keys:['ind[y]: y 앞에 와야 하는데 아직 안 선 학생 수','ind가 0이 된 순간 큐에 넣는다','답이 여러 개일 수 있다 (큐 순서에 따라)'],
trap:['n번 반복 안에서 q가 비면 사이클 — 이 문제는 DAG가 보장된다'],
cx:'O(N + M)',code:topoCode(false),sim:{t:'topo',g:'TOPO',pq:false,n:6,ed:[[5,2],[4,1],[6,3],[2,3]]}},topoSpec(false));
P.book=Object.assign({ch:'dag',title:'문제집',algo:'위상 정렬 · 우선순위 큐',
sum:`줄 세우기와 같지만 "풀 수 있다면 쉬운(번호가 작은) 문제부터"라는 조건 때문에 큐 대신 최소 힙을 쓴다. priority_queue는 최대 힙이므로 −i를 넣고, 꺼낼 때 −를 다시 붙인다.`,
keys:['큐 → priority_queue로 바꾸기만 하면 됨','q.push(−i), x = −q.top()','항상 지금 풀 수 있는 것 중 가장 작은 번호'],
trap:['같은 그래프에서 줄 세우기(큐)와 순서가 달라진다 — 실행 추적에서 비교해 보자'],
cx:'O((N + M) log N)',code:topoCode(true),sim:{t:'topo',g:'TOPO',pq:true,n:6,ed:[[5,2],[4,1],[6,3],[2,3]]}},topoSpec(true));

P.tm={ch:'dag',title:'타임머신',algo:'벨만-포드 · 음수 간선과 음수 사이클',
sum:`모든 간선을 n번 훑으며 완화한다. 최단 경로는 간선을 많아야 n − 1개 쓰므로 n − 1번이면 충분하고, n번째 라운드에도 갱신이 일어나면 음수 사이클이 있다는 뜻이다.`,
keys:['간선 리스트 {from, to, cost}를 그대로 순회','dist[x] != INF일 때만 완화 (출발점에서 도달한 정점만)','i == n에서 갱신 → negative_cycle','도달 불가 정점은 −1'],
trap:['dist[x] != INF 검사가 없으면 INF + 음수가 INF보다 작아져 잘못 갱신된다','dist가 아주 작아질 수 있어 실제 제출은 long long이 안전하다'],
cx:'O(N·M)',
code:String.raw`#include <bits/stdc++.h>
using namespace std;

struct Edge{
    int from;
    int to;
    int cost;
};

const int INF = 100000000;
int dist[501];

int main()
{
    int n, m;
    cin >> n >> m;

    vector<Edge> a(m);

    for(int i=0; i<m; i++)
        cin >> a[i].from >> a[i].to >> a[i].cost;

    for(int i=1; i<=n; i++)
        dist[i] = INF;

    dist[1] = 0;

    bool negative_cycle = false;

    for(int i=1; i<=n; i++){
        for(int j=0; j<m; j++){
            int x = a[j].from;
            int y = a[j].to;
            int z = a[j].cost;

            if(dist[x] != INF && dist[y] > dist[x] + z){
                dist[y] = dist[x] + z;

                if(i == n)
                    negative_cycle = true;
            }
        }
    }

    if(negative_cycle){
        cout << -1 << "\n";
    }
    else{
        for(int i=2; i<=n; i++){
            if(dist[i] == INF)
                cout << -1 << "\n";
            else
                cout << dist[i] << "\n";
        }
    }
}`,
nodes:[N('in','n, m · 간선',0,'cin >> n >> m§cin >> a[i].from'),N('edge','Edge 리스트 a',1,'struct Edge§vector<Edge> a(m)§int x = a[j].from§int y = a[j].to§int z = a[j].cost'),N('dist','dist[]',1,'int dist[501]§dist[i] = INF§dist[1] = 0§dist[y] = dist[x] + z','INF = 1억'),N('neg','negative_cycle',1,'bool negative_cycle§negative_cycle = true§if(negative_cycle)'),
 N('round','① n번 라운드',2,'for(int i=1; i<=n; i++){','라운드 i'),N('scan','② 모든 간선 훑기',2,'for(int j=0; j<m; j++)'),N('rel','③ 완화',2,'if(dist[x] != INF && dist[y] > dist[x] + z)§dist[y] = dist[x] + z','도달한 정점에서만'),N('det','④ n번째에도 갱신?',2,'if(i == n)§negative_cycle = true'),N('out','−1 또는 dist',3,'cout << -1§cout << dist[i]§if(dist[i] == INF)')],
edges:[['in','edge','그대로'],['round','scan','m개'],['edge','scan','a[j]'],['scan','rel','x, y, z'],['dist','rel','비교'],['rel','dist','갱신'],['rel','det','i == n?'],['det','neg','true'],['neg','out','−1'],['dist','out','INF면 −1']],
flow:[['in,edge','cin >> a[i].from','간선을 리스트에 저장 (인접 리스트 아님).'],['dist','dist[i] = INF§dist[1] = 0','1번만 0, 나머지 INF.'],['round,scan,edge','for(int i=1; i<=n; i++){§for(int j=0; j<m; j++)§int x = a[j].from','n번 반복하며 매번 모든 간선을 본다.'],['rel,dist','if(dist[x] != INF && dist[y] > dist[x] + z)§dist[y] = dist[x] + z','출발점에서 도달한 x에서만 완화.'],['det,neg','if(i == n)§negative_cycle = true','n번째 라운드에서도 줄어들면 음수 사이클.'],['out,neg,dist','if(negative_cycle)§cout << -1§if(dist[i] == INF)§cout << dist[i]','음수 사이클이면 −1 하나, 아니면 2..n번 거리(도달 불가는 −1).']],
chunks:[['#include','Edge와 전역',''],['int main','간선 리스트 입력',''],['for(int i=1; i<=n; i++)','초기화',''],['for(int i=1; i<=n; i++){','n번 완화',''],['if(negative_cycle)','출력','']],
sim:{t:'bf',presets:[{name:'예제 1',n:3,E:[[1,2,4],[1,3,3],[2,3,-1],[3,1,-2]]},{name:'예제 2 (음수 사이클)',n:3,E:[[1,2,4],[1,3,3],[2,3,-4],[3,1,-2]]}],pos:{1:[.1,.5],2:[.55,.14],3:[.9,.8]}}};

P.worm={ch:'dag',title:'웜홀',algo:'벨만-포드 · 음수 사이클만 판별',
sum:`도로는 양방향(+T), 웜홀은 한 방향(−T) 간선으로 만든다. dist를 전부 0으로 시작하면 모든 정점에서 동시에 출발하는 것과 같아서, 그래프 어디에 있든 음수 사이클을 찾을 수 있다.`,
keys:['도로: {S,E,T}와 {E,S,T} 둘 다','웜홀: {S,E,−T} 한쪽만','갱신이 없는 라운드면 break (조기 종료)','N번째 라운드에서 갱신 → YES'],
trap:['dist를 INF가 아닌 0으로 시작하는 이유 = 모든 정점이 출발점','테스트 케이스마다 edges를 새로 만든다'],
cx:'O(N·(2M + W)) / 케이스',
code:String.raw`#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int from, to, cost;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int TC;
    cin >> TC;

    while (TC--) {
        int N, M, W;
        cin >> N >> M >> W;

        vector<Edge> edges;
        for (int i = 0; i < M; i++) {
            int S, E, T;
            cin >> S >> E >> T;

            edges.push_back({S, E, T});
            edges.push_back({E, S, T});
        }

        for (int i = 0; i < W; i++) {
            int S, E, T;
            cin >> S >> E >> T;

            edges.push_back({S, E, -T});
        }

        vector<int> dist(N + 1, 0);

        bool negativeCycle = false;

        for (int i = 1; i <= N; i++) {
            bool updated = false;

            for (auto e : edges) {
                if (dist[e.to] > dist[e.from] + e.cost) {
                    dist[e.to] = dist[e.from] + e.cost;
                    updated = true;
                    if (i == N) {
                        negativeCycle = true;
                    }
                }
            }

            if (!updated)
                break;
        }

        cout << (negativeCycle ? "YES" : "NO") << '\n';
    }

    return 0;
}`,
nodes:[N('in','TC · N M W',0,'cin >> TC§cin >> N >> M >> W'),N('road','도로 S E T',0,'edges.push_back({S, E, T})§edges.push_back({E, S, T})','양방향'),N('worm','웜홀 S E T',0,'edges.push_back({S, E, -T})','한 방향, 음수'),N('edges','edges 리스트',1,'vector<Edge> edges§for (auto e : edges)'),N('dist','dist[] = 0',1,'vector<int> dist(N + 1, 0)§dist[e.to]','전부 0에서 시작'),N('flag','updated · negativeCycle',1,'bool updated§updated = true§bool negativeCycle§negativeCycle = true'),
 N('round','① N번 라운드',2,'for (int i = 1; i <= N; i++)'),N('rel','② 완화',2,'if (dist[e.to] > dist[e.from] + e.cost)§dist[e.to] = dist[e.from] + e.cost'),N('stop','③ 갱신 없으면 break',2,'if (!updated)§break;'),N('det','④ N번째 갱신 → 사이클',2,'if (i == N)§negativeCycle = true'),N('out','YES / NO',3,'cout << (negativeCycle')],
edges:[['road','edges','2개씩'],['worm','edges','−T'],['in','road','M개'],['in','worm','W개'],['round','rel','모든 간선'],['edges','rel','e'],['dist','rel','비교'],['rel','dist','갱신'],['rel','flag','updated'],['flag','stop','false?'],['rel','det','i == N?'],['det','flag','true'],['flag','out','']],
flow:[['in,road,worm,edges','edges.push_back({S, E, T})§edges.push_back({E, S, T})§edges.push_back({S, E, -T})','도로는 양방향, 웜홀은 한 방향 음수 간선.'],['dist','vector<int> dist(N + 1, 0)','모든 dist = 0 → 모든 정점이 출발점.'],['round,rel,dist,flag','for (auto e : edges)§if (dist[e.to] > dist[e.from] + e.cost)§updated = true','라운드마다 모든 간선을 완화.'],['stop,flag','if (!updated)§break;','한 번도 안 바뀌면 더 해도 그대로 → 종료.'],['det,flag','if (i == N)§negativeCycle = true','N번째 라운드에서 바뀌었다면 음수 사이클.'],['out','cout << (negativeCycle','YES = 시간이 줄어든 채로 돌아올 수 있음.']],
chunks:[['#include','Edge 구조체',''],['int main','케이스 입력',''],['vector<Edge> edges','도로와 웜홀 간선','도로 2개, 웜홀 1개'],['vector<int> dist','라운드 반복','updated로 조기 종료'],['cout << (negativeCycle','출력','']],
sim:{t:'bf',worm:true,presets:[{name:'케이스 1',n:3,road:[[1,2,2],[1,3,4],[2,3,1]],worm:[[3,1,3]]},{name:'케이스 2',n:3,road:[[1,2,3],[2,3,1]],worm:[[3,1,8]]}],pos:{1:[.1,.5],2:[.55,.14],3:[.9,.8]}}};

/* ───────────── 개념 지도 ───────────── */
const CONCEPTS=[
 {id:'graph',l:'그래프 표현',p:[0,.45],q:[.5,0],d:'정점과 간선. 이 노트의 코드는 인접 리스트(vector a[x]) 아니면 간선 리스트(struct Edge 배열) 둘 중 하나로 저장한다. 다익스트라·Prim·위상 정렬은 인접 리스트, Kruskal·벨만-포드는 간선 리스트.',probs:['minc1','prim','kruskal','work']},
 {id:'dfs',l:'DFS · 재귀',p:[.25,.1],q:[.15,.2],d:'한 방향으로 끝까지 들어갔다가 돌아오는 탐색. 함수가 자기 자신을 부르는 재귀로 짜면 "돌아오는 지점"이 자동으로 생긴다.',probs:['trav','nm1','nqueen']},
 {id:'heap',l:'힙 · 우선순위 큐',p:[.25,.5],q:[.5,.2],d:'가장 작은(큰) 값을 O(log N)에 꺼내는 완전 이진 트리. C++ priority_queue는 최대 힙이라 −를 붙이거나 greater를 써서 최소 힙처럼 쓴다. Prim의 후보 간선, 문제집의 "작은 번호 먼저"에 쓰인다.',probs:['prim','book']},
 {id:'dag',l:'DAG',p:[.25,.88],q:[.85,.2],d:'방향(Directed)이 있고 사이클(Cycle)이 없는(Acyclic) 그래프. "A가 끝나야 B" 같은 선후 관계를 표현한다. 사이클이 없으니 "앞선 것 먼저" 순서(위상 순서)가 반드시 있다.',probs:['work','line','book'],extra:'topo'},
 {id:'bt',l:'백트래킹',p:[.52,0],q:[0,.42],d:'DFS + "선택 → 재귀 → 복구". 조건에 안 맞으면 더 들어가지 않는 가지치기로 탐색량을 줄인다.',probs:['nm1','nqueen']},
 {id:'tree',l:'트리',p:[.52,.26],q:[.333,.42],d:'사이클 없는 연결 그래프. 정점 V개면 간선은 V−1개. 순회(전위·중위·후위)와 신장 트리(MST)의 바탕.',probs:['trav']},
 {id:'topo',l:'위상 정렬',p:[.52,.66],q:[.667,.42],d:'진입 차수(ind) 0인 정점부터 큐에 넣고, 꺼낼 때마다 뒤따르는 정점의 ind를 1씩 줄인다. 0이 되면 큐에 넣는다. "작업"은 여기에 d[y] = max(d[y], d[x] + work[y])를 얹은 것.',probs:['work','line','book'],extra:'topo'},
 {id:'dij',l:'다익스트라',p:[.52,.95],q:[1,.42],d:'가중치가 있는 최단 경로. 아직 확정 안 된 정점 중 dist가 가장 작은 것을 골라 확정하고, 그 정점에서 나가는 간선으로 dist를 줄인다. 음수 간선이 없어야 한다.',probs:['minc1']},
 {id:'mst',l:'MST',p:[.78,.26],q:[.333,.64],d:'모든 정점을 최소 비용으로 잇는 트리. Prim은 정점을 붙여 가고, Kruskal은 싼 간선부터 고른다.',probs:['prim','kruskal'],extra:'mst'},
 {id:'uf',l:'유니온 파인드',p:[.78,.62],q:[0,.64],d:'"같은 집합인가?"를 빠르게 답하는 자료구조. parent 포인터와 경로 압축. Kruskal의 사이클 검사에 쓰인다.',probs:['uf','virus','kruskal']},
 {id:'bf',l:'벨만-포드',p:[.78,.95],q:[1,.64],d:'모든 간선을 n−1번 완화. 느리지만 음수 간선이 있어도 되고, n번째 갱신으로 음수 사이클을 잡아낸다.',probs:['tm','worm']},
 {id:'prim',l:'Prim',p:[1,.08],q:[.333,.88],d:'한 정점에서 출발해, 트리 밖으로 나가는 간선 중 가장 싼 것을 우선순위 큐로 골라 정점을 하나씩 붙인다. 중간 모습은 항상 연결된 트리 하나.',probs:['prim'],extra:'mst'},
 {id:'kruskal',l:'Kruskal',p:[1,.44],q:[.667,.88],d:'간선을 비용순으로 정렬해 싼 것부터 본다. 두 끝의 루트(find)가 다르면 잇고, 같으면 사이클이라 버린다. 중간 모습은 여러 조각의 숲.',probs:['kruskal'],extra:'mst'}
];
const CEDGES=[['graph','dfs','깊이 우선'],['graph','dag','방향 · 사이클 없음'],['dfs','bt','가지치기'],['dfs','tree','순회'],['dag','topo','진입 차수 0부터'],['dag','dij','가중치 최단 경로'],['dij','bf','음수 간선이면'],['heap','topo','작은 번호 먼저 (문제집)'],['heap','prim','가장 싼 간선 꺼내기'],['tree','mst','신장 트리'],['mst','prim','정점을 붙여 감'],['mst','kruskal','간선을 골라 감'],['uf','kruskal','사이클 검사']];
