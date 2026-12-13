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
 {id:'bt',name:'백트래킹',probs:['nm1','nqueen']},
 {id:'lgy',name:'이가연 선생님',probs:['mushi','maze','domino'],extra:'bigo'}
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
sim:{t:'uf',n:7,ops:[[0,1,3],[0,7,6],[1,1,6],[0,1,7],[1,6,3],[0,4,2],[0,2,5],[0,3,5],[1,2,1]]}};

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
sim:{t:'bf',worm:true,presets:[{name:'케이스 1',n:3,road:[[1,2,2],[1,3,4],[2,3,1]],worm:[[3,1,3]]},{name:'케이스 2',n:3,road:[[1,2,3],[2,3,4]],worm:[[3,1,8]]}],pos:{1:[.1,.5],2:[.55,.14],3:[.9,.8]}}};

/* ───────────── 개념 지도 ───────────── */
/* ───────────── 이가연 선생님 ───────────── */
P.mushi={ch:'lgy',title:'벌레 먹은 곱셈 (충식산)',algo:'백트래킹 · 빈칸(*)에 숫자를 넣어 보며 가지치기',
sum:`곱셈식의 일부 숫자가 *로 가려져 있다. 가려진 칸에 숫자를 하나씩 넣어 보며 식이 성립하는 경우를 모두 찾는다. 피승수의 빈칸을 오른쪽 자리부터 다 채운 뒤, 승수의 빈칸을 오른쪽 자리부터 채운다. 승수의 한 자리를 넣을 때마다 "피승수 × 그 자리 숫자"가 부분곱 모양과 맞는지 바로 검사해서, 안 맞으면 그 뒤는 보지 않는다(가지치기).`,
keys:['함수 3개가 "검사 도구": is_valid(수 전체가 모양과 맞나), is_valid_sub(한 자리가 맞나), decode(숫자 목록 → 수)','재귀 2개가 "채우기": rec_plicand(피승수) → 다 차면 rec_plier(승수) → 다 차면 곱 검사','vec[0]이 일의 자리. 오른쪽 자리부터 채운다 (decode가 1, 10, 100…을 곱함)','부분곱 middle_[k] = 피승수 × (승수의 오른쪽에서 k번째 숫자)','가지치기: 승수 한 자리를 넣자마자 부분곱을 검사 → 안 맞으면 그 아래 자리는 아예 안 본다'],
trap:['피승수 맨 앞자리에는 0이 올 수 없다 (vec.size() == 자릿수 − 1 && add == 0이면 continue)','승수는 1~9만 넣는다 (0이면 부분곱이 0이 돼서 모양이 안 맞음)','is_valid는 길이부터 비교한다. 52와 "5*"는 길이 2로 같아야 통과','is_valid_sub의 k는 "오른쪽에서 k번째". str[str.size() − 1 − k]','이미 숫자가 적힌 칸은 그 숫자만 통과한다 (is_valid_sub이 걸러 줌)'],
cx:'최악 O(10^(빈칸 수)) · 부분곱 검사로 크게 줄어듦',
code:`#include <iostream>
#include <vector>
#include <string>
#include <utility>
#include <cstdint>
using namespace std;

//정수 val가 문자열 str에 정합한가? 
bool is_valid(int64_t val, const string& str) {
    //정수 val을 문자열로 변환 
    string sval = to_string(val);

    //둘의 길이가 일치해야 함 
    if (sval.size() != str.size()) return false;

    //한 문자씩 정합성을 확인함 
    for (int i = 0; i < sval.size(); ++i) {
        //□의 값은 신경쓰지 않음 
        if (str[i] == '*') continue;

        //일치하지 않는 부분이 있으면 
        if (sval[i] != str[i]) return false;
    }
    return true;
}

//수v를 문자열str의 오른쪽에서 k번째에 적용했을 때 정합한가?  
bool is_valid_sub(int v, int k, const string& str) {
    //오른쪽에서 k번째 문자를 얻는다 
    char c = str[str.size() - 1 - k];
    //공백일 경우 문제 없음 
    if (c == '*') return true;
    
    int real_val = c - '0';
    //값이 일치하는지 여부를 판단함 
    return (v == real_val);
}

//□에 넣은 수에서 정수 전체를 복원함 
int64_t decode(const vector<int>& vec) {
    int64_t res = 0;  //답 
    int64_t order = 1;  // 1, 10, 100, ...
    for (int v : vec) {
        res += order * v;
        order *= 10;
    }
    return res;
}

//충식산 프로그램 클래스 
class Mushikuizan {
 private:
    //피승수, 승수, 곱 
    string multiplicand_, multiplier_, product_;
    //부분곱 
    vector<string> middle_;
    // 답을 나타내는 배열(피승수와 승수 쌍을 저장) 
    vector<pair<int64_t, int64_t>> res_;

 public:
    //생성자 
    Mushikuizan(const string& multiplicand,
                const string& multiplier,
                const string& product,
                const vector<string>& middle) :
        multiplicand_(multiplicand), multiplier_(multiplier),
        product_(product), middle_(middle) {
    }

    //승수의 □에 수를 넣어 나가는 재귀함수 
    //plicand: 피승수에 넣은 수, vec: 승수의 □에 수를 넣은 결과 
    void rec_plier(int64_t plicand, vector<int>& vec) {
        // 종료조건: 승수의 모든 □에 수가 들어갔을 때 
        if (vec.size() == multiplier_.size()) {
            // 승수를 구한다 
            int64_t plier = decode(vec);
            // 곱의 적합성을 확인함 
            if (!is_valid(plicand * plier, product_)) return;
            //답을 저장함 
            res_.emplace_back(plicand, plier);
            return;
        }

        //새 □에 수를 넣는다(승수에 0은 들어가지 않는 것으로 한다) 
        for (int add = 1; add <= 9; ++add) {
            //이미 수가 들어 있어 모순될 경우 건너뛴다 
            if (!is_valid_sub(add, vec.size(), multiplier_))
                continue;
            // □에 수 add를 넣어 정합성을 확인한다 
            if (!is_valid(plicand * add, middle_[vec.size()]))
                continue;
            // vec에 수 add를 추가해 재귀 호출을 함 
            vec.push_back(add);
            rec_plier(plicand, vec);
            vec.pop_back();
        }
    }

    //피승수의 □에 수를 넣어 나가는 재귀함수 
    // vec: 피승수의 □에 수를 넣은 결과 
    void rec_plicand(vector<int>& vec) {
        //종료 조건? 피승수의 모든 □에 수가 들어갔을 때 
        if (vec.size() == multiplicand_.size()) {
            //승수의 □에 수를 넣어나간다 
            vector<int> vec2;
            rec_plier(decode(vec), vec2);
            return;
        }

        //새 ㅁ에 수를 넣는다 
        for (int add = 0; add <= 9; ++add) {
            //맨 왼쪽에는 0이 들어갈 수 없다 
            if (vec.size() == multiplicand_.size() - 1 && add == 0) continue;
            //이미 수가 들어 있어 모순될 경우 건너뛴다 
            if (!is_valid_sub(add, vec.size(), multiplicand_))
                continue;
            // vec에 값 add를 넣어 재귀 호출을 한다 
            vec.push_back(add);
            rec_plicand(vec);
            vec.pop_back();
        }
    }

    //충신산을 푼다(피승수와 승수 쌍을 저장한 배열을 반환함) 
    vector<pair<int64_t, int64_t>> solve() {
        // 답을 나타내는 배열을 비운다 
        res_.clear();
        //피승수의 □에서부터 수를 넣어 나간다 
        vector<int> vec;  //빈 배열 
        rec_plicand(vec);
        return res_;
    }
};

int main() {
    //입력 
    cout << "Mushikuizan Input: " << endl;
    int A, B;  //피승수, 승수 자릿수 
    cin >> A >> B;
    string hijou, jou, seki;  //피승수, 승수, 곱 
    vector<string> middle(B);  // 중간부분 
    cin >> hijou >> jou;
    for (int i = 0; i < B; ++i) cin >> middle[i];
    cin >> seki;

    // 재귀적으로 푼다 
    Mushikuizan mu(hijou, jou, seki, middle);
    const vector<pair<int64_t, int64_t>>& res = mu.solve();

    //해를 출력한다 
    cout << "The num of solutions: " << res.size() << endl;
    for (int i = 0; i < res.size(); ++i) {
        cout << i << " th solution: "
             << res[i].first << " * " << res[i].second
             << " = " << res[i].first * res[i].second << endl;
    }
}`,
nodes:[N('in','입력 A B · 모양 문자열',0,'cin >> A >> B§cin >> hijou >> jou§cin >> middle[i]§cin >> seki','자릿수와, *가 섞인 피승수 · 승수 · 부분곱들 · 곱'),
 N('pat','모양 문자열들',1,'string multiplicand_, multiplier_, product_§vector<string> middle_;','multiplicand_ 피승수, multiplier_ 승수, middle_ 부분곱들, product_ 곱'),
 N('vec','vec (넣은 숫자들)',1,'vector<int>& vec§vec.push_back(add)§vec.pop_back()','지금까지 빈칸에 넣은 숫자. vec[0] = 일의 자리'),
 N('res','res_ 답 목록',1,'vector<pair<int64_t, int64_t>> res_;§res_.emplace_back§res_.clear()','찾은 (피승수, 승수) 쌍'),
 N('valid','is_valid(val, str)',2,"bool is_valid(int64_t val§string sval = to_string(val)§if (sval.size() != str.size())§if (str[i] == '*') continue§if (sval[i] != str[i])",'수 val을 글자로 바꿔 모양 str과 한 글자씩 비교'),
 N('sub','is_valid_sub(v, k, str)',2,"bool is_valid_sub§char c = str[str.size() - 1 - k]§if (c == '*') return true§return (v == real_val)",'숫자 v를 오른쪽에서 k번째 칸에 넣어도 되나'),
 N('dec','decode(vec)',2,'int64_t decode§res += order * v§order *= 10','{3, 1} → 13 처럼 숫자 목록을 수로'),
 N('solve','solve()',2,'vector<pair<int64_t, int64_t>> solve()§res_.clear()§return res_;','답 목록을 비우고 rec_plicand로 출발'),
 N('rpc','rec_plicand(vec)',2,'void rec_plicand§if (vec.size() == multiplicand_.size())§for (int add = 0; add <= 9; ++add)§multiplicand_.size() - 1 && add == 0§is_valid_sub(add, vec.size(), multiplicand_)§rec_plicand(vec);','피승수 빈칸 채우기 (재귀)'),
 N('rpl','rec_plier(plicand, vec)',2,'void rec_plier§for (int add = 1; add <= 9; ++add)§is_valid_sub(add, vec.size(), multiplier_)§is_valid(plicand * add, middle_[vec.size()])§rec_plier(plicand, vec);','승수 빈칸 채우기 (재귀) + 부분곱 가지치기'),
 N('chk','곱 검사',2,'if (vec.size() == multiplier_.size())§int64_t plier = decode(vec)§is_valid(plicand * plier, product_)','승수까지 다 차면 곱이 모양과 맞는지'),
 N('out','해 출력',3,'cout << "The num of solutions: "§th solution','답 개수와 식')],
edges:[['in','pat','생성자'],['solve','rpc','빈 vec'],['vec','rpc','push/pop'],['pat','rpc','피승수 모양'],['rpc','sub','자리 검사'],['rpc','dec','다 차면'],['rpc','rpl','피승수 완성'],['vec','rpl','push/pop'],['rpl','sub','자리 검사'],['rpl','valid','부분곱 검사'],['rpl','chk','승수 완성'],['chk','dec','승수 수로'],['chk','valid','곱 검사'],['chk','res','emplace_back'],['res','out','출력']],
flow:[['in,pat','cin >> A >> B§cin >> hijou >> jou§cin >> middle[i]§cin >> seki§Mushikuizan mu(','입력을 받아 Mushikuizan 객체에 넣는다.'],
 ['solve,res,vec','res_.clear()§vector<int> vec;§rec_plicand(vec);','답 목록을 비우고, 빈 vec으로 피승수 채우기를 시작한다.'],
 ['rpc,sub,vec','for (int add = 0; add <= 9; ++add)§multiplicand_.size() - 1 && add == 0§is_valid_sub(add, vec.size(), multiplicand_)§vec.push_back(add);§rec_plicand(vec);','피승수 칸을 오른쪽부터 0~9로 채운다. 적힌 숫자와 다르면 건너뛰고, 맨 앞자리는 0 금지.'],
 ['rpc,dec,rpl','if (vec.size() == multiplicand_.size())§rec_plier(decode(vec), vec2)','피승수가 다 차면 수로 바꿔서 승수 채우기로 넘어간다.'],
 ['rpl,sub,valid','for (int add = 1; add <= 9; ++add)§is_valid_sub(add, vec.size(), multiplier_)§is_valid(plicand * add, middle_[vec.size()])§rec_plier(plicand, vec);','승수 칸을 오른쪽부터 1~9로. 자리 숫자가 맞고, 피승수 × 그 숫자가 부분곱 모양과 맞을 때만 다음 자리로.'],
 ['chk,dec,valid,res','if (vec.size() == multiplier_.size())§int64_t plier = decode(vec)§is_valid(plicand * plier, product_)§res_.emplace_back','승수까지 다 차면 곱이 모양과 맞는지 보고, 맞으면 답에 저장.'],
 ['out','cout << "The num of solutions: "§th solution','답 개수와 식을 출력.']],
chunks:[['#include','헤더',''],['//정수 val가','is_valid: 수가 모양과 맞나','길이 비교 → 한 글자씩 비교 (*는 통과)'],['//수v를','is_valid_sub: 한 칸이 맞나','오른쪽에서 k번째 칸만 본다'],['//□에 넣은 수에서','decode: 숫자 목록 → 수','vec[0]이 일의 자리'],['//충식산 프로그램 클래스','클래스: 멤버 변수와 생성자',''],['//승수의 □에','rec_plier: 승수 채우기','다 차면 곱 검사, 아니면 1~9 시도'],['//피승수의 □에','rec_plicand: 피승수 채우기','다 차면 rec_plier, 아니면 0~9 시도'],['//충신산을 푼다','solve: 출발',''],['int main','main: 입력과 출력','']],
sim:{t:'mushi',A:2,B:2,hi:'1*',jo:'*4',mid:['5*','**'],seki:'3**'}};

P.maze={ch:'lgy',title:'미로 찾기 (최단 경로)',algo:'BFS · 층별로 넓혀 가며 거리 숫자 적기 · 화살표로 경로 복원',
sum:`S에서 G까지 가장 짧은 길을 찾는다. S에 0을 적고, 0이 적힌 칸에서 한 걸음에 갈 수 있는 칸에 1, 1이 적힌 칸에서 갈 수 있는 칸에 2 … 이렇게 물결이 퍼지듯 숫자를 적는다(BFS). 숫자를 적을 때 "어느 칸에서 왔는지" 화살표도 남겨 두고, 마지막에 G에서 화살표를 거꾸로 따라가면 최단 경로가 나온다.`,
keys:['nodes[k] = 숫자 k가 적힌 칸들 = k층. 큐 대신 "층 목록"으로 BFS를 한다','dist[x][y] = 그 칸까지의 최단 거리. −1(NOTIN)이면 아직 안 감','arrow[x][y] = 그 칸에 처음 도착했을 때 출발한 칸 (거꾸로 가는 화살표)','건너뛰는 칸 3종류: 보드 밖, 벽(#), 이미 숫자가 적힌 칸','경로 복원은 G → S 방향. 화살표가 없는 칸(S)에서 멈춘다'],
trap:['좌표는 (행, 열) = (x, y). x가 세로(아래로 증가)다','DIR 순서는 아래 → 오른쪽 → 위 → 왼쪽. 순서가 바뀌면 길이는 같아도 그려지는 경로가 달라질 수 있다','이미 숫자가 적힌 칸을 다시 적지 않기 때문에 처음 적힌 숫자가 곧 최단 거리','while은 "가장 최근 층이 비면" 끝난다 → 마지막에 빈 층이 하나 들어가 있다','경로 표시 루프는 S에는 o를 찍지 않는다 (S의 화살표가 없어서 그 전에 멈춤)'],
cx:'O(H × W)',
code:`#include <iostream>
#include <vector>
#include <string>
#include <utility>
using namespace std;

// 「좌표」 타입을 정수값 쌍으로 정의
using Cor = pair<int, int>;

// 상하좌우 이동 정의 (0: 아래, 1: 오른쪽, 2: 위, 3: 왼쪽)
const vector<Cor> DIR = {Cor(1, 0), Cor(0, 1), Cor(-1, 0), Cor(0, -1)};

// 아직 방문하지 않았음을 나타내는 값
const int NOTIN = -1;

// 미로 솔버
// board: 미로의 보드. 칸 (x, y)의 정보는 board[x][y]에서 얻음
// start: 시작 칸 좌표, goal: 도착 칸 좌표
void solve(const vector<string>& board,
           const Cor& start, const Cor& goal) {
    // 보드의 세로, 가로 크기
    int H = board.size(), W = board[0].size();

    // nodes[k] := k 라는 숫자가 적힌 칸들의 집합
    vector<vector<Cor>> nodes;

    // dist[x][y] := 칸 (x, y)에 적히는 숫자
    vector<vector<int>> dist(H, vector<int>(W, NOTIN));

    // arrow[x][y] := 칸 (x, y)에서 시작하는 화살표의 끝 좌표
    vector<vector<Cor>> arrow(H, vector<Cor>(W, Cor(NOTIN, NOTIN)));

    // 시작 칸 정보를 이용하여 탐색 정보 초기화
    nodes.push_back(vector<Cor>(1, start));
    dist[start.first][start.second] = 0;

    // BFS 실행 (가장 최근의 nodes가 비게 될 때까지 반복)
    while (!nodes.back().empty()) {
        // 최신 숫자가 적힌 칸들의 집합
        const vector<Cor>& cur = nodes.back();

        // 최신 칸들에서 한 번에 이동 가능한 칸을 구함
        vector<Cor> nex;
        for (const Cor& cell : cur) {
            // cell의 좌표
            int x = cell.first, y = cell.second;

            // 상하좌우 칸을 차례대로 확인
            for (int direction = 0; direction < 4; ++direction) {
                int nex_x = x + DIR[direction].first;
                int nex_y = y + DIR[direction].second;

                // 새 칸이 보드 밖이면 스킵
                if (nex_x < 0 || nex_x >= H) continue;
                if (nex_y < 0 || nex_y >= W) continue;

                // 벽이면 스킵
                if (board[nex_x][nex_y] == '#') continue;

                // 이미 숫자가 적혀 있으면 스킵
                if (dist[nex_x][nex_y] != NOTIN) continue;

                // 새 칸에 숫자 기록 (cell보다 1 더 길다)
                dist[nex_x][nex_y] = dist[x][y] + 1;
                arrow[nex_x][nex_y] = Cor(x, y);
                nex.push_back(Cor(nex_x, nex_y));
            }
        }

        // 새로 숫자가 적힌 칸들을 nodes에 추가
        nodes.push_back(nex);
    }

    // 도달할 수 없는 경우 예외 처리
    if (dist[goal.first][goal.second] == NOTIN) {
        cout << "No Path" << endl;
        return;
    }

    // 화살표를 따라 경로 복원 시작
    vector<string> res = board;  // 답을 출력할 보드
    int cur_x = goal.first, cur_y = goal.second;

    // 시작 칸은 화살표가 없음에 주의
    while (arrow[cur_x][cur_y] != Cor(NOTIN, NOTIN)) {
        // 최단 경로를 'o'로 표시
        res[cur_x][cur_y] = 'o';

        // 화살표 거슬러 올라가기
        int nex_x = arrow[cur_x][cur_y].first;
        int nex_y = arrow[cur_x][cur_y].second;
        cur_x = nex_x, cur_y = nex_y;
    }

    // 최단 경로 출력
    cout << "----- solution -----" << endl;
    for (const string& str : res) cout << str << endl;
    cout << "length = " << dist[goal.first][goal.second] << endl;
}

int main() {
    // 입력
    cout << "Maze Input: " << endl;
    int H, W;  // 세로 길이, 가로 길이
    cin >> H >> W;
    vector<string> board(H);  // 보드
    for (int x = 0; x < H; ++x) cin >> board[x];

    // 시작 칸과 도착 칸 찾기
    Cor start, goal;
    for (int x = 0; x < H; ++x) {
        for (int y = 0; y < W; ++y) {
            if (board[x][y] == 'S')
                start = Cor(x, y);
            else if (board[x][y] == 'G')
                goal = Cor(x, y);
        }
    }

    // 미로 해결
    solve(board, start, goal);
}`,
nodes:[N('in','H, W · board',0,'cin >> H >> W§cin >> board[x]','세로 H, 가로 W, 보드 문자열 H줄'),
 N('se','start, goal',0,"if (board[x][y] == 'S')§start = Cor(x, y)§else if (board[x][y] == 'G')§goal = Cor(x, y)",'S와 G의 좌표'),
 N('dir','DIR 4방향',1,'const vector<Cor> DIR§DIR[direction].first§DIR[direction].second','(1,0) 아래, (0,1) 오른쪽, (−1,0) 위, (0,−1) 왼쪽'),
 N('nodes','nodes[k] 층 목록',1,'vector<vector<Cor>> nodes§nodes.push_back(vector<Cor>(1, start))§while (!nodes.back().empty())§const vector<Cor>& cur = nodes.back()§nodes.push_back(nex)','k층 = 숫자 k가 적힌 칸들'),
 N('dist','dist[x][y]',1,'vector<vector<int>> dist(H§dist[start.first][start.second] = 0§if (dist[nex_x][nex_y] != NOTIN)§dist[nex_x][nex_y] = dist[x][y] + 1','칸에 적힌 숫자 = S부터 걸음 수'),
 N('arrow','arrow[x][y]',1,'vector<vector<Cor>> arrow(H§arrow[nex_x][nex_y] = Cor(x, y)§while (arrow[cur_x][cur_y] != Cor(NOTIN, NOTIN))§int nex_x = arrow[cur_x][cur_y].first','이 칸에 오기 직전 칸'),
 N('nex','nex 다음 층',1,'vector<Cor> nex;§nex.push_back(Cor(nex_x, nex_y))','이번에 새로 숫자가 적힌 칸들'),
 N('look','이웃 칸 보기',2,'for (const Cor& cell : cur)§for (int direction = 0; direction < 4; ++direction)§int nex_x = x + DIR§int nex_y = y + DIR','지금 층의 칸마다 4방향'),
 N('skip','건너뛰기 3가지',2,"if (nex_x < 0 || nex_x >= H) continue§if (nex_y < 0 || nex_y >= W) continue§if (board[nex_x][nex_y] == '#') continue§if (dist[nex_x][nex_y] != NOTIN) continue",'밖 · 벽 · 이미 적힌 칸'),
 N('rec','숫자 · 화살표 기록',2,'dist[nex_x][nex_y] = dist[x][y] + 1§arrow[nex_x][nex_y] = Cor(x, y)§nex.push_back(Cor(nex_x, nex_y))','지금 칸 + 1, 화살표, 다음 층에 추가'),
 N('back','경로 되짚기',2,"int cur_x = goal.first§res[cur_x][cur_y] = 'o'§cur_x = nex_x, cur_y = nex_y",'G에서 화살표를 거꾸로'),
 N('out','출력',3,'cout << "No Path"§cout << "----- solution -----"§cout << str << endl§cout << "length = "','경로가 그려진 보드와 길이')],
edges:[['in','se','S, G 찾기'],['se','nodes','0층 = {S}'],['se','dist','dist[S] = 0'],['nodes','look','최근 층'],['dir','look','4방향'],['look','skip','검사'],['dist','skip','이미 적힘?'],['skip','rec','통과하면'],['rec','dist','+1'],['rec','arrow','온 칸'],['rec','nex','추가'],['nex','nodes','다음 층'],['arrow','back','거꾸로'],['back','out','o 표시'],['dist','out','length']],
flow:[['in,se','cin >> H >> W§cin >> board[x]§start = Cor(x, y)§goal = Cor(x, y)','보드를 읽고 S와 G의 좌표를 찾는다.'],
 ['nodes,dist,arrow','vector<vector<int>> dist(H§vector<vector<Cor>> arrow(H§nodes.push_back(vector<Cor>(1, start))§dist[start.first][start.second] = 0','dist와 arrow를 "아직 없음(−1)"으로 채우고, 0층 = {S}, S에 0을 적는다.'],
 ['nodes,look,dir','while (!nodes.back().empty())§const vector<Cor>& cur = nodes.back()§for (const Cor& cell : cur)§for (int direction = 0; direction < 4; ++direction)','가장 최근 층의 칸마다 아래 · 오른쪽 · 위 · 왼쪽을 본다.'],
 ['skip,dist',"if (nex_x < 0 || nex_x >= H) continue§if (nex_y < 0 || nex_y >= W) continue§if (board[nex_x][nex_y] == '#') continue§if (dist[nex_x][nex_y] != NOTIN) continue",'보드 밖, 벽, 이미 숫자가 적힌 칸은 건너뛴다.'],
 ['rec,dist,arrow,nex','dist[nex_x][nex_y] = dist[x][y] + 1§arrow[nex_x][nex_y] = Cor(x, y)§nex.push_back(Cor(nex_x, nex_y))§nodes.push_back(nex)','새 칸에 (지금 칸 + 1)을 적고, 어디서 왔는지 화살표를 남기고, 다음 층에 넣는다.'],
 ['back,arrow',"if (dist[goal.first][goal.second] == NOTIN)§int cur_x = goal.first§while (arrow[cur_x][cur_y] != Cor(NOTIN, NOTIN))§res[cur_x][cur_y] = 'o'§cur_x = nex_x, cur_y = nex_y",'G에서 화살표를 거꾸로 따라가며 o를 찍는다.'],
 ['out','cout << "----- solution -----"§cout << str << endl§cout << "length = "','경로가 그려진 보드와 길이를 출력.']],
chunks:[['#include','헤더',''],['// 「좌표」','Cor 타입 · DIR · NOTIN','DIR 순서: 아래, 오른쪽, 위, 왼쪽'],['// 미로 솔버','solve: 준비','nodes · dist · arrow 만들기, S에 0'],['// BFS 실행','BFS: 층별로 넓혀 가기','while → 칸마다 → 방향마다'],['// 도달할 수 없는 경우','경로 복원과 출력','G에서 화살표 거꾸로'],['int main','main: 입력, S · G 찾기','']],
sim:{t:'bmaze',board:['S..#..','##.#.#','......','.####.','....#G']}};

P.domino={ch:'lgy',title:'도미노 깔기 (최대 매칭)',algo:'이분 매칭 · 체스판 색칠 + 증가 경로 DFS',
sum:`보드에 1×2 도미노를 겹치지 않게 최대한 많이 깐다. 보드를 체스판처럼 칠하면 도미노 하나는 언제나 "검은 칸 하나 + 흰 칸 하나"를 덮는다. 그래서 검은 칸(왼쪽)과 붙어 있는 흰 칸(오른쪽)을 간선으로 이은 이분 그래프에서 짝을 최대한 많이 만드는 문제(최대 매칭)가 된다. 짝을 만들 때 흰 칸이 이미 다른 검은 칸의 짝이면, 그 검은 칸에게 다른 흰 칸으로 옮길 수 있는지 물어보고(dfs), 옮길 수 있으면 자리를 넘겨받는다.`,
keys:['칸 번호 = i × W + j. 왼쪽 정점 = 검은 칸((i + j)가 짝수), 오른쪽 정점 = 흰 칸','l2r[l] = 검은 칸 l의 짝(흰 칸), r2l[r] = 흰 칸 r의 짝. 없으면 −1','dfs(l) = "l에게 짝을 찾아 줄 수 있나?" 빈 흰 칸이 있으면 바로, 없으면 그 칸의 짝을 다른 데로 옮겨 본다','seen[l]로 한 번의 탐색에서 같은 검은 칸을 두 번 묻지 않는다 (무한 반복 방지)','짝을 하나 늘릴 때마다 while을 처음부터 다시 → 더 못 늘리면 끝. 짝 수 = 도미노 수'],
trap:['BipartiteMatching(H*W, H*W): 정점 번호를 칸 번호 그대로 쓰므로 크기를 H×W로 잡는다 (안 쓰는 번호도 있음)','간선은 검은 칸 → 흰 칸 방향만 추가한다 ((i + j) % 2가 1이면 continue)','r2l[r] == −1 || dfs(r2l[r], seen) — 앞이 참이면 뒤는 실행되지 않는다 (단락 평가)','dfs가 true로 돌아올 때마다 그 단계의 l2r, r2l이 바뀐다 → 경로 위 짝이 한 칸씩 밀린다','같은 행이면 가로 도미노 -, 다른 행이면 세로 도미노 |'],
cx:'O(V × E) — 칸 수 V, 인접 쌍 E',
code:`#include <iostream>
#include <vector>
#include <string>
#include <utility>
using namespace std;

// 이분 매칭을 해결하기 위한 클래스
class BipartiteMatching {
 private:
    // 왼쪽 정점 수와 오른쪽 정점 수
    int size_left, size_right;

    // list[l]: 왼쪽 정점 l과 인접한 오른쪽 정점들의 집합
    vector<vector<int>> list;

    // 계산 결과
    // l2r[l]: 왼쪽 정점 l과 짝이 되는 오른쪽 정점
    // r2l[r]: 오른쪽 정점 r과 짝이 되는 왼쪽 정점
    // 매칭되지 않은 부분은 -1로 둔다
    vector<int> l2r, r2l;

 public:
    // 생성자
    BipartiteMatching(int sl, int sr) :
        size_left(sl), size_right(sr), list(sl) {}

    // 이분 그래프의 간선을 추가한다
    // 왼쪽 정점 l과 오른쪽 정점 r을 잇는다
    void add_edge(int l, int r) { list[l].push_back(r); }

    // 왼쪽 정점 l을 시작점으로 하는 증가 경로를 탐색한다
    // seen[l]: 왼쪽 정점 l에서의 탐색이 이미 수행되었는지 여부
    // 반환값: 증가 경로가 존재하면 true, 없으면 false
    bool dfs(int l, vector<bool>& seen) {
        // 이미 탐색한 정점이면 false를 반환한다
        if (seen[l]) return false;

        // 탐색했다고 표시한다
        seen[l] = true;

        // 오른쪽 정점들을 순서대로 탐색한다
        for (int r : list[l]) {
            // 오른쪽 정점 r이 아직 아무와도 매칭되지 않았다면 true를 반환한다
            // 또는 이미 매칭된 왼쪽 정점으로 되돌아가서
            // 증가 경로를 찾을 수 있으면 true를 반환한다
            if (r2l[r] == -1 || dfs(r2l[r], seen)) {
                l2r[l] = r;
                r2l[r] = l;
                return true;
            }
        }

        // 증가 경로를 찾지 못한 경우 false를 반환한다
        return false;
    }

    // 이분 매칭 문제를 해결한다
    // 반환값: (왼쪽 정점, 오른쪽 정점) 쌍으로 이루어진 매칭 간선들의 집합
    vector<pair<int, int>> solve() {
        // 매칭 간선 목록
        vector<pair<int, int>> res;

        // 초기화
        l2r.assign(size_left, -1);
        r2l.assign(size_right, -1);

        // 더 이상 증가 경로를 찾을 수 없을 때까지 반복한다
        while (true) {
            // 매칭이 갱신되었는지 나타내는 플래그 변수
            bool update = false;

            // 같은 왼쪽 정점을 중복 탐색하는 것을 막기 위한 배열
            vector<bool> seen(size_left, false);

            // 왼쪽 정점 l을 순서대로 탐색한다
            for (int l = 0; l < size_left; ++l) {
                // 이미 매칭된 정점이면 건너뛴다
                if (l2r[l] != -1) continue;

                // 증가 경로를 찾으면 플래그를 세우고 반복을 계속한다
                if (dfs(l, seen)) {
                    update = true;
                    break;
                }
            }

            // 더 이상 증가 경로가 없으면 반복을 종료한다
            if (!update) break;
        }

        // 최종적으로 매칭된 간선들을 모아 반환한다
        for (int l = 0; l < size_left; ++l) {
            if (l2r[l] != -1) res.emplace_back(l, l2r[l]);
        }
        return res;
    }
};

// 도미노 타일링 솔버 (보드에 타일링을 채워 넣는다)
// 반환값은 채워 넣은 도미노의 개수
int solve(vector<string>& board) {
    // 상하좌우 4방향 이동을 나타내는 벡터
    static const vector<int> dx = {1, 0, -1, 0};
    static const vector<int> dy = {0, 1, 0, -1};

    // 보드의 세로, 가로 크기
    int H = board.size(), W = board[0].size();

    // 이분 그래프를 구성한다
    BipartiteMatching bm(H * W, H * W);
    for (int i = 0; i < H; ++i) {
        for (int j = 0; j < W; ++j) {
            // 'x'인 칸은 사용할 수 없으므로 건너뛴다
            if (board[i][j] == 'x') continue;

            // 흑백 체스판 색칠에서 검은 칸이 아닌 경우 건너뛴다
            if ((i + j) % 2) continue;

            // 상하좌우 인접 칸을 확인한다
            for (int dir = 0; dir < 4; ++dir) {
                int ni = i + dx[dir];
                int nj = j + dy[dir];

                // 보드 바깥이면 건너뛴다
                if (ni < 0 || ni >= H || nj < 0 || nj >= W) continue;

                // 'x'인 칸은 사용할 수 없으므로 건너뛴다
                if (board[ni][nj] == 'x') continue;

                // 이분 그래프의 간선을 추가한다
                bm.add_edge(i * W + j, ni * W + nj);
            }
        }
    }

    // 이분 매칭의 결과(최대 매칭)를 구한다
    const vector<pair<int, int>>& res = bm.solve();

    // 매칭 결과를 보드 위 도미노 배치로 반영한다
    for (const pair<int, int>& lr : res) {
        int l = lr.first, r = lr.second;
        int li = l / W, lj = l % W;
        int ri = r / W, rj = r % W;

        if (li == ri) {
            // 같은 행에 있다면 가로 도미노
            board[li][lj] = '-';
            board[ri][rj] = '-';
        } else {
            // 같은 열에 있다면 세로 도미노
            board[li][lj] = '|';
            board[ri][rj] = '|';
        }
    }
    return res.size();
}

int main() {
    // 입력
    cout << "Domino Tiling Input:" << endl;
    int H, W;
    cin >> H >> W;
    vector<string> board(H);
    for (string& row : board) cin >> row;

    // 도미노 타일링을 수행한다
    int max_num = solve(board);

    // 결과를 출력한다
    cout << "num of domino: " << max_num << endl;
    for (const string& row : board) cout << row << endl;
}`,
nodes:[N('in','H, W · board',0,'cin >> H >> W§for (string& row : board) cin >> row','. = 빈칸, x = 못 쓰는 칸'),
 N('bm','BipartiteMatching bm',1,'BipartiteMatching bm(H * W, H * W)§BipartiteMatching(int sl, int sr)','이분 매칭을 푸는 객체'),
 N('list','list[l] 인접 목록',1,'vector<vector<int>> list;§void add_edge(int l, int r)§for (int r : list[l])','검은 칸 l과 붙어 있는 흰 칸들'),
 N('match','l2r[] · r2l[]',1,'vector<int> l2r, r2l;§l2r.assign(size_left, -1)§r2l.assign(size_right, -1)§l2r[l] = r;§r2l[r] = l;','서로의 짝. −1 = 짝 없음'),
 N('seen','seen[]',1,'vector<bool> seen(size_left, false)§if (seen[l]) return false§seen[l] = true','이번 탐색에서 이미 물어본 검은 칸'),
 N('build','그래프 만들기',2,"if (board[i][j] == 'x') continue§if ((i + j) % 2) continue§for (int dir = 0; dir < 4; ++dir)§bm.add_edge(i * W + j, ni * W + nj)",'검은 칸마다 4방향 흰 칸으로 간선'),
 N('dfs','dfs(l) 증가 경로',2,'bool dfs(int l, vector<bool>& seen)§if (r2l[r] == -1 || dfs(r2l[r], seen))§return true;§return false;','l에게 짝을 찾아 준다. 필요하면 남의 짝을 옮긴다'),
 N('loop','solve 반복',2,'while (true)§bool update = false§if (l2r[l] != -1) continue§if (dfs(l, seen))§update = true§if (!update) break','짝 없는 검은 칸마다 dfs, 늘면 처음부터'),
 N('put','보드에 그리기',2,"int li = l / W, lj = l % W§int ri = r / W, rj = r % W§board[li][lj] = '-'§board[li][lj] = '|'",'짝 → 도미노 기호'),
 N('out','출력',3,'cout << "num of domino: "§for (const string& row : board) cout << row','도미노 수와 보드')],
edges:[['in','build','보드'],['build','list','add_edge'],['bm','list','멤버'],['bm','match','멤버'],['loop','dfs','짝 없는 l'],['seen','dfs','중복 방지'],['list','dfs','이웃 흰 칸'],['dfs','dfs','짝을 옮겨 보기'],['dfs','match','짝 갱신'],['match','loop','l2r[l] != −1?'],['match','put','결과 쌍'],['put','out','보드']],
flow:[['in','cin >> H >> W§for (string& row : board) cin >> row','보드를 읽는다. x는 쓸 수 없는 칸.'],
 ['build,bm,list',"BipartiteMatching bm(H * W, H * W)§if (board[i][j] == 'x') continue§if ((i + j) % 2) continue§bm.add_edge(i * W + j, ni * W + nj)",'체스판처럼 칠해서, 검은 칸마다 붙어 있는 흰 칸으로 간선을 잇는다.'],
 ['loop,match,seen','l2r.assign(size_left, -1)§r2l.assign(size_right, -1)§while (true)§vector<bool> seen(size_left, false)§if (l2r[l] != -1) continue','짝이 없는 검은 칸을 앞에서부터 찾아 dfs를 시도한다.'],
 ['dfs,seen,list','if (seen[l]) return false§seen[l] = true§for (int r : list[l])','dfs(l): 이미 물어본 칸이면 실패, 아니면 표시하고 이웃 흰 칸을 차례로 본다.'],
 ['dfs,match','if (r2l[r] == -1 || dfs(r2l[r], seen))§l2r[l] = r;§r2l[r] = l;§return true;','흰 칸이 비어 있으면 바로 짝. 이미 짝이 있으면 그 짝에게 dfs로 "다른 칸으로 옮길 수 있니?"라고 묻고, 되면 자리를 넘겨받는다.'],
 ['loop','update = true§if (!update) break','짝을 하나 늘렸으면 처음부터 다시. 더 못 늘리면 끝.'],
 ['put,out',"int li = l / W, lj = l % W§board[li][lj] = '-'§board[li][lj] = '|'§cout << \"num of domino: \"",'짝 하나 = 도미노 하나. 같은 행이면 -, 아니면 | 로 그리고 출력.']],
chunks:[['#include','헤더',''],['// 이분 매칭을 해결하기 위한 클래스','클래스: 멤버 변수 · 생성자 · add_edge','l2r, r2l = 짝 기록'],['// 왼쪽 정점 l을 시작점으로','dfs: 증가 경로 찾기','핵심 한 줄: r2l[r] == −1 || dfs(r2l[r], seen)'],['// 이분 매칭 문제를 해결한다','solve: 짝이 안 늘 때까지 반복',''],['// 도미노 타일링 솔버','보드 → 이분 그래프','검은 칸만 왼쪽 정점'],['// 매칭 결과를 보드 위','짝 → 도미노 기호',''],['int main','main','']],
sim:{t:'domino',board:['...','.x.','...']}};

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

/* 구조 탭: 글자 검색이 다른 함수 줄까지 잡던 단계는 줄 번호를 직접 지정 (1부터) */
P.nm1.fl={0:[40,41,42,43],5:[33,34]};
P.trav.fl={0:[40,43,45,46],2:[8,11,12,14],3:[17,20,22,23],4:[26,29,31,32]};
P.prim.fl={1:[10,11,13,14],5:[30,31,32]};
P.line.fl={3:[27,28,29,30,31]};
P.book.fl={3:[28,29,30,31,32]};
P.worm.fl={2:[39,42,43,44,45]};
P.mushi.fl={1:[127,129,130],2:[111,113,115,118,119,120]};
P.virus.fl={1:[33,35]};
P.virus.flow[3][2]='1번과 같은 무리인 컴퓨터 수(1번 자신은 빼고)를 출력한다.';
P.book.flow[3][2]='푼 문제 다음에 풀어야 하는 문제들의 기다림 수를 줄이고, 0이 된 문제를 PQ에 넣는다.';
