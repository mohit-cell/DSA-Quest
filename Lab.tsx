import { View } from "./RPG";
import { go } from "./store";
import React, { useState } from "react";
import { Runner } from "./Trace";
import { db, openQ } from "./store";
const algorithms = {
  "Two pointers · reverse": `left,right=0,len(a)-1
while left<right:
    a[left],a[right]=a[right],a[left]
    left+=1
    right-=1
return a`,
  "Sliding window · fixed": `left=total=0
freq=Counter()
for right,x in enumerate(a):
    total+=x
    freq[x]+=1
    if right-left+1>k:
        freq[a[left]]-=1
        total-=a[left]
        left+=1
    length=right-left+1
return total`,
  "Sliding window · unique": `left=total=0
freq=Counter()
for right,x in enumerate(a):
    freq[x]+=1
    total+=x
    while freq[x]>1:
        total-=a[left]
        freq[a[left]]-=1
        left+=1
    length=right-left+1
return length`,
  "Binary search · bounds": `a.sort()
left,right=0,len(a)
while left<right:
    mid=(left+right)//2
    if a[mid]<k:
        left=mid+1
    else:
        right=mid
return left,bisect.bisect_left(a,k),bisect.bisect_right(a,k)`,
  "Sorting · bubble O(n²)": `for right in reversed(range(len(a))):
    for i in range(right):
        if a[i]>a[i+1]:
            a[i],a[i+1]=a[i+1],a[i]
return a`,
  "Sorting · quick partition": `def sort(b):
    if not b:return []
    pivot=b[0]
    low=[x for x in b if x<pivot]
    high=[x for x in b if x>pivot]
    return sort(low)+[pivot]*b.count(pivot)+sort(high)
return sort(a)`,
  "Sorting · merge O(n log n)": `def merge(b):
    if len(b)<2:return b
    mid=len(b)//2
    l=merge(b[:mid])
    r=merge(b[mid:])
    c=list(heapq.merge(l,r))
    return c
return merge(a)`,
  "Sorting · custom key": `a.sort(key=lambda n:(n%2,n))
return a`,
  "Linked lists · reverse": `head=convert_list(a)
prev=None
while head:
    nxt=head.next
    head.next=prev
    prev=head
    head=nxt
return prev.val`,
  "Linked lists · cycle detection": `slow=fast=head=convert_list(a)
tail=head
while tail.next:tail=tail.next
tail.next=head
while fast and fast.next:
    slow=slow.next
    fast=fast.next.next
    if slow is fast:return True
return False`,
  "Linked lists · insert and delete": `head=convert_list(a)
head.next=ListNode(k,head.next)
inserted=head.next
head.next=inserted.next
return head.val`,
  "Linked lists · merge": `x=convert_list(sorted(a[::2]))
y=convert_list(sorted(a[1::2]))
tail=dummy=ListNode()
while x and y:
    if x.val>y.val:x,y=y,x
    tail.next=x
    x=x.next
    tail=tail.next
tail.next=x or y
return dummy.next.val`,
  "Binary trees · recursive DFS": `order=[]
def visit(i):
    if i>=len(a):return 0
    order.append(a[i])
    l=visit(2*i+1)
    r=visit(2*i+2)
    return 1+max(l,r)
return visit(0),order`,
  "Binary trees · BFS": `q=deque([0])
order=[]
while q:
    i=q.popleft()
    order.append(a[i])
    for j in (2*i+1,2*i+2):
        if j<len(a):q.append(j)
return order`,
  "Binary search trees · insert": `tree={}
for value in a:
    i=0
    while i in tree:
        i=2*i+1+(value>=tree[i])
    tree[i]=value
return tree`,
  "Graph BFS": `q=deque([0])
seen={0}
while q:
    u=q.popleft()
    for v,w in graph[u]:
        if v not in seen:
            seen.add(v)
            q.append(v)
return seen`,
  "Graph DFS": `seen=set()
def visit(u):
    seen.add(u)
    for v,w in graph[u]:
        if v not in seen:visit(v)
visit(0)
return seen`,
  "Graph · Dijkstra": `dist={0:0}
heap=[(0,0)]
while heap:
    cost,u=heapq.heappop(heap)
    if cost!=dist[u]:continue
    for v,w in graph[u]:
        if cost+w<dist.get(v,math.inf):
            dist[v]=cost+w
            heapq.heappush(heap,(dist[v],v))
return dist`,
  "Graph · topological sorting": `degree=Counter(v for u,v,w in edges)
q=[u for u in graph if not degree[u]]
order=[]
while q:
    u=q.pop()
    order.append(u)
    for v,w in graph[u]:
        degree[v]-=1
        if not degree[v]:q.append(v)
return order if len(order)==len(graph) else "cycle"`,
  "Graph · Union-Find": `parent={v:v for v in graph}
def root(i):
    while parent[i]!=i:i=parent[i]
    return i
for u,v,w in edges:
    parent[root(u)]=root(v)
return parent`,
  "DP · top-down cache": `@cache
def fib(i):
    if i<2:return i
    return fib(i-1)+fib(i-2)
result=fib(k)
return result,fib.cache_info()`,
  "DP · bottom-up table": `dp=[0,1]+[0]*k
for i in range(2,k+1):
    dp[i]=dp[i-1]+dp[i-2]
return dp[k]`,
  "DP · constant space": `prev,cur=0,1
for i in range(k):
    prev,cur=cur,prev+cur
return prev`,
  "Backtracking · prune subset sum": `path=[]
def search(i,total):
    if total==k:return list(path)
    if i==len(a) or total>k:return None
    path.append(a[i])
    found=search(i+1,total+a[i])
    path.pop()
    return found or search(i+1,total)
return search(0,0)`,
  "Bits · Single Number": `result=0
for x in a:
    result^=x
return result`,
  "Bits · Single Number II": `ones=twos=0
for x in a:
    ones=(ones^x)&~twos
    twos=(twos^x)&~ones
return ones`,
  "Bits · Counting Bits": `dp=[0]*(k+1)
for i in range(1,k+1):
    dp[i]=dp[i>>1]+(i&1)
return dp`,
  "Bits · Number of 1 Bits": `count=0
while k:
    k&=k-1
    count+=1
return count`,
  "Bits · Reverse Bits": `n=0
for i in range(32):
    n=(n<<1)|(k&1)
    k>>=1
return n`,
  "Bits · Power of Two": `check=k&(k-1)
return k>0 and check==0`,
  "Bits · Missing Number": `result=len(a)
for i,x in enumerate(a):
    result^=i^x
return result`,
  "Python · lists, tuples and references": `import copy
b=[a]
alias=b
shallow=b.copy()
deep=copy.deepcopy(b)
a.append(k)
fixed=tuple(a)
a.pop()
return alias,shallow,deep,fixed`,
  "Python · dict, Counter and set": `freq={}
counts=Counter()
seen=set()
for x in a:
    freq[x]=freq.get(x,0)+1
    counts[x]+=1
    seen.add(x)
return seen`,
  "Python · deque and stack": `stack=[]
q=deque()
for x in a:
    q.append(x)
    stack.append(x)
while stack:
    first=q.popleft()
    last=stack.pop()
return first,last`,
  "Python · min and max heaps": `low=[]
high=[]
for x in a:
    heapq.heappush(low,x)
    heapq.heappush(high,-x)
return heapq.heappop(low),-heapq.heappop(high)`,
};
function Bits() {
  let [a, A] = useState(13),
    [b, B] = useState(2),
    [op, O] = useState("XOR");
  let ops = {
    XOR: a ^ b,
    AND: a & b,
    OR: a | b,
    NOT: ~a,
    "<<": a << b,
    ">>": a >> b,
    set: a | (1 << b),
    clear: a & ~(1 << b),
    check: (a >>> b) & 1,
    toggle: a ^ (1 << b),
    "n & (n - 1)": a & (a - 1),
  };
  let x = ops[op];
  return (
    <section>
      <h2>32-bit playground</h2>
      <p>
        Toggle a bit or edit A. Python integers grow as needed. This model keeps
        the lowest 32 bits and uses two’s complement for negatives. Shift and
        bit positions use B modulo 32.
      </p>
      <div className="row flex-wrap">
        A
        <input
          type="number"
          value={a}
          onChange={(e) => A(+e.target.value | 0)}
        />
        <select value={op} onChange={(e) => O(e.target.value)}>
          {Object.keys(ops).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        B
        <input
          type="number"
          value={b}
          onChange={(e) => B(+e.target.value | 0)}
        />
      </div>
      <View
        kind="trace"
        bits={Array.from({ length: 32 }, (_, j) => (a >>> (31 - j)) & 1)}
        select={(j) => A(a ^ (1 << (31 - j)))}
      />
      <div className="grid grid-cols-8 md:grid-cols-16 my-4">
        {Array.from({ length: 32 }, (_, i) => (
          <button
            key={i}
            title={"Bit " + (31 - i)}
            className={(a >>> (31 - i)) & 1 ? "selected" : ""}
            onClick={() => A(a ^ (1 << (31 - i)))}
          >
            {(a >>> (31 - i)) & 1}
          </button>
        ))}
      </div>
      <pre>
        {(x >>> 0).toString(2).padStart(32, "0")}　{x} signed　{x >>> 0}{" "}
        unsigned　0x{(x >>> 0).toString(16)}
      </pre>
      <button onClick={() => A(x)}>Apply to A</button>
    </section>
  );
}
export default function Lab() {
  let keys = Object.keys(algorithms),
    [name, N] = useState(
      keys.find((k) => k.endsWith("· " + db.labName)) ||
        keys.find((k) =>
          k.toLowerCase().startsWith(db.lab?.toLowerCase() || "!"),
        ) ||
        keys[0],
    ),
    [input, A] = useState("[5,2,4,2,1,3]"),
    [k, K] = useState(5),
    [edges, E] = useState("[[0,1,2],[0,2,5],[1,2,1],[2,3,1]]");
  let graph = name.startsWith("Graph"),
    code = "";
  try {
    let a = JSON.parse(input),
      g = graph ? JSON.parse(edges) : [];
    if (name.startsWith("Backtracking") && a.some((x) => x < 0)) throw 0;
    if (
      !Array.isArray(a) ||
      a.length > 50 ||
      !a.length ||
      !a.every(Number.isSafeInteger) ||
      !Number.isInteger(k) ||
      k < 0 ||
      k > 10000000000 ||
      (k > 100 && !name.startsWith("Bits")) ||
      (name.includes("Counting") && k > 100) ||
      !Array.isArray(g) ||
      !g.every(
        (x) =>
          Array.isArray(x) &&
          x.length === 3 &&
          x.every((n) => Number.isInteger(n) && n >= 0),
      )
    )
      throw 0;
    code =
      "def demo():\n    " +
      (
        "k=" +
        k +
        "\n" +
        (graph
          ? "edges=" +
            JSON.stringify(g) +
            "\ngraph={i:[] for e in edges for i in e[:2]}\nfor u,v,w in edges:graph[u].append((v,w))"
          : name.startsWith("DP") || name.includes("Counting")
            ? ""
            : "a=" + JSON.stringify(a)) +
        "\n" +
        algorithms[name]
      ).replaceAll("\n", "\n    ") +
      "\n" +
      (name.startsWith("Linked")
        ? "def convert_list(a):\n    head=None\n    for x in reversed(a):head=ListNode(x,head)\n    return head\n"
        : "") +
      "print(demo())";
  } catch {}
  return (
    <>
      <section className="mb-5">
        <div className="row flex-wrap">
          <h2>Algorithm lab</h2>
          <button className="ml-auto" onClick={() => go("Python Lab")}>
            Python data structures →
          </button>
          {db.labId && (
            <button
              onClick={() => openQ(db.list.find((p) => p.id === db.labId))}
            >
              Return to {db.labName}
            </button>
          )}
        </div>
        <p>
          Pick a demonstration and generate up to 500 steps from local Python.
          Each line shows state before execution.
        </p>
        <select value={name} onChange={(e) => N(e.target.value)}>
          {keys.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {graph ? (
          <label>
            Directed edges [from, to, weight]
            <input value={edges} onChange={(e) => E(e.target.value)} />
          </label>
        ) : (
          <div className="row flex-wrap">
            <label>
              Integer list
              <input value={input} onChange={(e) => A(e.target.value)} />
            </label>
            <label>
              k / target
              <input
                type="number"
                value={k}
                onChange={(e) => K(+e.target.value)}
              />
            </label>
          </div>
        )}
        {code ? (
          <Runner code={code} trace />
        ) : (
          "Use a nonempty array of up to 50 integers, valid nonnegative edges and a small nonnegative k."
        )}
      </section>
      <Bits />
      <section className="mt-5">
        <h2>Python data structures</h2>
        <p>
          Inspect object references, edit structures and compare operations.
        </p>
        <button className="primary" onClick={() => go("Python Lab")}>
          Open Python Lab →
        </button>
      </section>
    </>
  );
}
