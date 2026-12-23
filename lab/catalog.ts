export type Lesson = {
  kind: string;
  code: string;
  ops: Record<string, string>;
  note: string;
  group: string;
};
export const lessons: Lesson[] = [];
let group = "Sequences";
function add(
  kind: string,
  code: string,
  ops: Record<string, string>,
  note: string,
) {
  lessons.push({ kind, code, ops, note, group });
}
const probe = {
  Index: "print(a[-1])",
  Slice: "b = a[1:4]\nprint(b)",
  Unpack: "first, *rest = a\nprint(first, rest)",
  Assign: "a[1] = 42",
};
add(
  "List",
  "a = [8, 3, 5, 2]",
  {
    append: "a.append(9)",
    extend: "a.extend([4, 6])",
    insert: "a.insert(1, 7)",
    pop: "print(a.pop())",
    remove: "a.remove(3)",
    reverse: "a.reverse()",
    sort: "a.sort()",
    clear: "a.clear()",
    ...probe,
    Copy: "b = a.copy()",
    Alias: "b = a\nb.append(7)",
  },
  "Each slot holds a reference. Capacity is inferred from CPython list.__sizeof__() and the local pointer width. Moving slots illustrates index changes, not physical memory movement.",
);
add(
  "Tuple",
  "a = (8, 3, [1, 2], 5)",
  {
    ...probe,
    Pack: "a = (3, 4, 5)",
    Nest: "a = (a, (2, 3))",
    "Mutate inside": "a[2].append(7)",
    Hash: "print(hash(a))",
    Hashable: "a = (1,2,3)\nprint(hash(a))",
    Concatenate: "a += (6,)",
    Compare: "b = list(a)\nb.append(5)\nprint(a,b)",
  },
  "Tuple slots cannot be reassigned. Referenced mutable objects can change and can prevent hashing.",
);
const stackExamples = {
  "Balanced brackets": `a = []
pairs = {')':'(', ']':'['}
for ch in '([()])':
    if ch in pairs:
        assert a and a.pop() == pairs[ch]
    else:
        a.append(ch)
print(not a)`,
  "Postfix expression": `a = []
for token in '52+3*':
    if token.isdigit():
        a.append(int(token))
    else:
        y, x = a.pop(), a.pop()
        a.append(x+y if token=='+' else x*y)
print(a[-1])`,
  "Next greater": `a = []
values = [3, 1, 6, 4, 8]
result = [-1]*len(values)
for i, x in enumerate(values):
    while a and values[a[-1]] < x:
        result[a.pop()] = x
    a.append(i)
print(result)`,
};
add(
  "Stack",
  "a = [4, 8, 2]",
  {
    Push: "a.append(6)",
    Pop: "print(a.pop())",
    Peek: "print(a[-1])",
    Empty: "print(not a)",
    Size: "print(len(a))",
    "Use deque": "a = deque(a)",
    ...stackExamples,
  },
  "The last item pushed is the first removed. Follow the top block during playback.",
);
const queues = {
  append: "a.append(6)",
  appendleft: "a.appendleft(7)",
  pop: "print(a.pop())",
  popleft: "print(a.popleft())",
  rotate: "a.rotate(2)",
  extend: "a.extend([4, 7])",
  extendleft: "a.extendleft([4, 7])",
  Bounded: "a = deque(a, maxlen=4)",
  BFS: `a = deque([0])
g = {0:[1,2], 1:[3], 2:[], 3:[]}
while a:
    v = a.popleft()
    print(v)
    a.extend(g[v])`,
  "Window maximum": `a = deque()
values = [4,2,1,6,3,9]
for i,x in enumerate(values):
    while a and a[0] <= i-3:
        a.popleft()
    while a and values[a[-1]] <= x:
        a.pop()
    a.append(i)
    if i>=2: print(values[a[0]])`,
};
add(
  "Queue",
  "a = deque([3, 5, 7])",
  { Enqueue: queues.append, Dequeue: queues.popleft, BFS: queues.BFS },
  "FIFO removes the oldest item first. Removing list index zero shifts later references. A deque advances its front.",
);
add(
  "Deque",
  "a = deque([3, 5, 7])",
  queues,
  "Both ends support fast insertion and removal. The displayed blocks are conceptual. A full bounded deque discards from the opposite end.",
);
add(
  "String",
  `a = "banana🍌"`,
  {
    Index: probe.Index,
    Slice: probe.Slice,
    Assign: probe.Assign,
    Concat: 'a += "!"',
    Copy: "b = a[:]",
    Compare: 'print(a == "banana")',
    Encode: 'b = a.encode("utf-8")\nprint(b)',
    Decode: "print(a.encode().decode())",
    Frequency: "print(Counter(a))",
    Palindrome: "print(a == a[::-1])",
    Anagram: 'print(Counter(a) == Counter("🍌ananab"))',
    Prefix: 'print(a.startswith("ban"))',
    Join: 'a = "".join([ch.upper() for ch in a])',
    Window: `seen = {}
left = best = 0
for i,ch in enumerate(a):
    left = max(left,seen.get(ch,-1)+1)
    seen[ch] = i
    best = max(best,i-left+1)
print(best)`,
    KMP: `p = "ana"
lps = [0]*len(p)
j = 0
for i in range(1,len(p)):
    while j and p[i]!=p[j]: j=lps[j-1]
    if p[i]==p[j]: j+=1
    lps[i]=j
j=0
for i,ch in enumerate(a):
    while j and ch!=p[j]: j=lps[j-1]
    if ch==p[j]: j+=1
    if j==len(p):
        print(i-j+1)
        j=lps[j-1]`,
    "Rabin-Karp": `p = "ana"
size = len(p)
target = rolling = 0
for c in p: target = (target*257+ord(c))%1009
for i,c in enumerate(a):
    rolling = (rolling*257+ord(c))%1009
    if i>=size:
        rolling = (rolling-ord(a[i-size])*pow(257,size,1009))%1009
    if rolling==target and a[i-size+1:i+1]==p: print(i-size+1)`,
    "Z algorithm": `a="ana#"+a
left=right=0
z=[0]*len(a)
for i in range(1,len(a)):
    if i<=right: z[i]=min(right-i+1,z[i-left])
    while i+z[i]<len(a) and a[z[i]]==a[i+z[i]]: z[i]+=1
    if i+z[i]-1>right: left,right=i,i+z[i]-1
print(z)`,
  },
  "Unicode code points are shown per Python character. Repeated concatenation may copy growing strings. Accumulating parts then joining avoids repeated copies.",
);
group = "Hashing & collections";
add(
  "Dictionary",
  `a = {"red": 2, "blue": 4}`,
  {
    Insert: 'a["green"] = 3',
    Lookup: 'print(a["red"])',
    Delete: 'del a["blue"]',
    get: 'print(a.get("green",0))',
    setdefault: 'a.setdefault("gold",1)',
    update: "a.update(red=7, blue=6)",
    pop: 'print(a.pop("red"))',
    Iterate: "for k,v in a.items():\n    print(k,v)",
    Collision: 'a[Key("X")] = 1\na[Key("Y")] = 2',
  },
  "Rows preserve insertion order. Hash values are computed by this Python runtime. Use Hash table for simulated slots and probing.",
);
add(
  "Hash table",
  `a = Table(perturb=True)
a.put(Key("A"), 7)
a.put(Key("B"), 4)`,
  {
    Collision: 'a.put(Key("C"), 12)',
    Lookup: 'print(a.get(Key("B")))',
    Delete: 'a.delete(Key("A"))',
    Resize: "for i in range(7):\n    a.put(i,i*i)",
    Linear: "a = Table(False)\na.put(3,1)\na.put(11,2)",
    Perturb: "a = Table(True)\na.put(3,1)\na.put(11,2)",
  },
  "Educational model only. Linear mode advances one slot. CPython-inspired perturbation uses a power-of-two mask. ∅ is free and × is a tombstone. Key objects deliberately hash to 3.",
);
for (const k of ["Set", "Frozenset"])
  add(
    k,
    "a = " + k.toLowerCase() + "([1, 2, 2, 3])\nb = {2, 3, 4}",
    {
      add: "a.add(4)",
      remove: "a.remove(2)",
      discard: "a.discard(8)",
      pop: "print(a.pop())",
      Contains: "print(2 in a)",
      Union: "print(a | b)",
      Intersection: "print(a & b)",
      Difference: "print(a - b)",
      Symmetric: "print(a ^ b)",
      Subset: "print(a <= b)",
      Superset: "print(a >= b)",
      Collision: 'a = a | {Key("X"),Key("Y")}',
      Grow: "a = a | set(range(18))",
    },
    "Set order is unspecified. Equal keys collapse. Frozen sets reject mutations. The slot view uses a linear probing model, independent of actual set iteration order.",
  );
add(
  "Counter",
  'a = Counter("banana")',
  {
    Increment: 'a["x"] += 1',
    update: 'a.update("apple")',
    most_common: "print(a.most_common(2))",
    Missing: 'print(a["?"])',
    Add: 'a += Counter("abc")',
    Subtract: 'a.subtract("aba")',
  },
  "Missing keys read as zero. Arithmetic operators discard nonpositive totals, while subtract keeps them.",
);
add(
  "defaultdict",
  'a = defaultdict(list)\na["red"].append(3)',
  {
    Missing: 'print(a["blue"])',
    Group: "for x in range(6):\n    a[x%2].append(x)",
    Adjacency: "a[0].append(1)\na[1].append(2)",
    Count: 'a = defaultdict(int)\nfor ch in "banana":\n    a[ch] += 1',
  },
  "An indexed miss invokes the factory and inserts the new value. get does not.",
);
add(
  "OrderedDict",
  "a = OrderedDict(red=1,blue=2)",
  {
    move_to_end: 'a.move_to_end("red")',
    popitem: "print(a.popitem(last=False))",
    LRU: 'for key in "abcba":\n    a[key] = key\n    a.move_to_end(key)\n    if len(a)>2: a.popitem(last=False)',
  },
  "Move a used key to the end and evict the least recently used entry from the front.",
);
add(
  "ChainMap",
  'a = ChainMap({"x":2},{"x":1,"y":5})',
  {
    Lookup: 'print(a["x"])',
    Shadow: 'a["y"] = 9',
    Push: 'a = a.new_child({"x":42})',
    Parents: "a = a.parents",
  },
  "Lookups scan layers left to right. Assignments modify the first layer.",
);
for (const k of ["namedtuple", "Dataclass", "Frozen dataclass"])
  add(
    k,
    (k === "namedtuple"
      ? 'Point = namedtuple("Point","x y")'
      : "@dataclass(frozen=" +
        (k === "Dataclass" ? "False" : "True") +
        ")\nclass Point:\n    x: int\n    y: int") + "\na = Point(2,5)",
    {
      Field: "print(a.x)",
      Index: "print(a[0])",
      Assign: "a.x = 7",
      Replace:
        k === "namedtuple"
          ? "a = a._replace(x=8)"
          : "from dataclasses import replace\na = replace(a,x=8)",
    },
    "Named records expose fields. Only named tuples support tuple indexing here. Frozen records reject field assignment.",
  );
group = "Priority & pointers";
const heapExamples = {
  "Top K frequent":
    'a = heapq.nlargest(2,Counter("abbccc").items(),key=lambda p:p[1])',
  "Kth largest": "print(heapq.nlargest(2,[5,7,2,4])[-1])",
  "Merge K": "a = list(heapq.merge([1,4],[2,5],[3,6]))",
  Median: `lo,hi=[],[]
for x in [4,1,7,6]:
    heapq.heappush(lo,-x)
    heapq.heappush(hi,-heapq.heappop(lo))
    if len(hi)>len(lo): heapq.heappush(lo,-heapq.heappop(hi))
    print(-lo[0] if len(lo)>len(hi) else (hi[0]-lo[0])/2)
    a=hi.copy()`,
};
for (const k of ["Min-heap", "Max-heap", "Priority queue"]) {
  const x = k == "Priority queue" ? '(1, 3, "write")' : "2";
  add(
    k,
    "a = Heap(" +
      (k == "Priority queue"
        ? '[(2,0,"read"),(1,1,"test"),(1,2,"fix")]'
        : "[9,5,7,4,8,3,6]") +
      ", " +
      (k === "Max-heap" ? "True" : "False") +
      ")\na.heapify()",
    {
      heapify: "a.heapify()",
      heappush: "a.push(" + x + ")",
      heappop: "print(a.pop())",
      heapreplace: "print(a.replace(" + x + "))",
      heappushpop: "print(a.pushpop(" + x + "))",
      nlargest: "print(heapq.nlargest(2,a.a))",
      nsmallest: "print(heapq.nsmallest(2,a.a))",
    },
    "Instrumented Python heap. Both views share the same snapshots. Children of i are 2i+1 and 2i+2. Tuple priorities compare lexicographically.",
  );
}
add(
  "heapq",
  "a = [7, 3, 8, 1]\nheapq.heapify(a)",
  {
    heappush: "heapq.heappush(a, 2)",
    heappop: "print(heapq.heappop(a))",
    heapreplace: "print(heapq.heapreplace(a, 6))",
    heappushpop: "print(heapq.heappushpop(a, 3))",
    ...heapExamples,
  },
  "Actual heapq results. Internal C comparisons are opaque. Choose Min-heap for instrumented sifts.",
);
for (const k of ["Singly linked", "Doubly linked", "Circular linked"])
  add(
    k,
    "a = Chain([2,4,6,8], " +
      (k === "Doubly linked" ? "True" : "False") +
      ", " +
      (k === "Circular linked" ? "True" : "False") +
      ")",
    {
      Insert: "a.insert(1,3)",
      Delete: "print(a.delete(1))",
      Search: "print(a.search(6))",
      Reverse: "a.reverse()",
      Merge: "a.merge([1,5,9])",
      Cycle: "a.cycle(1)",
      "Floyd / middle": "print(a.scan())",
      "Nth from end": "a.delete(-2)",
    },
    "Node labels stay fixed as references change. This teaching chain keeps an order list for edits and rewires links after each edit. Search and Floyd scans are separate operations.",
  );
group = "Trees & networks";
const walks = {
  Preorder: 'print(a.walk("preorder"))',
  Inorder: 'print(a.walk("inorder"))',
  Postorder: 'print(a.walk("postorder"))',
  Level: 'print(a.walk("level"))',
};
for (const k of ["Binary tree", "N-ary tree"])
  add(
    k,
    "a = Branches(" +
      (k === "Binary tree" ? 2 : 8) +
      ")\na.add(1,2)\na.add(1,3)\na.add(2,4)",
    {
      Add: "a.add(2,5)",
      Delete: "a.delete(4)",
      Search: "print(3 in a.children)",
      Modify: "a.rename(4,7)",
      ...walks,
    },
    "Add by parent and child value. Deleting a node removes its subtree. Labels must be unique.",
  );
for (const k of ["BST", "AVL", "Red-black"])
  add(
    k,
    'a = Tree("' + k + '")\nfor key in [8,4,10,2,6,9,12]:\n    a.insert(key)',
    {
      Insert: "a.insert(1)",
      Delete: "a.delete(4)",
      Search: "print(a.search(6))",
      Modify: "a.delete(6)\na.insert(7)",
      ...walks,
      LCA: "print(a.lca(2,6))",
      ...(k === "BST"
        ? {
            "Rotate left": "a.root = a.rotate(a.root,True)",
            "Rotate right": "a.root = a.rotate(a.root,False)",
          }
        : {}),
    },
    "d is depth, h is height in nodes and n is subtree size. AVL recomputes heights. Left-leaning red-black deletion rebuilds by insertion.",
  );
for (const k of ["Segment tree", "Fenwick tree"])
  add(
    k,
    "a = Range([2,3,1,7,4,6,9,5]," +
      (k === "Fenwick tree" ? "True" : "False") +
      ")",
    {
      Update: "a.update(2,5)",
      Prefix: "print(a.prefix(4))",
      Range: "print(a.query(2,6))",
    },
    "Data indexes start at zero. Queries exclude the right endpoint. Tree labels show one-based internal indexes.",
  );
add(
  "Trie",
  'a = Trie()\nfor w in ["car","cat","cap","tea"]:\n    a.insert(w)',
  {
    Insert: 'a.insert("cart")',
    Delete: 'a.delete("cat")',
    Search: 'print(a.search("car"))',
    Prefix: 'print(a.follow("ca") is not None)',
    Autocomplete: 'print(a.matches("ca",True))',
    Wildcard: 'print(a.matches("c.t"))',
  },
  "Words sharing a prefix share nodes. $ marks a complete word and a dot matches one character.",
);
add(
  "Union-Find",
  "a = DSU(7)\na.union(1,2)\na.union(3,4)\na.union(1,3)",
  {
    Find: "print(a.find(4))",
    Union: "a.union(4,6)",
    Connected: "print(a.find(1)==a.find(6))",
    "By rank": 'a.mode="rank"',
    "By size": 'a.mode="size"',
    "No compression": "a.compress=False",
    Compare:
      'for strategy in ("plain","size"):\n    a=DSU(8,strategy,strategy!="plain")\n    for i in range(1,8): a.union(i,i-1)\n    a.find(0)\n    print(strategy,a.steps)',
  },
  "Root labels show rank and component size. Find can shorten paths. Compare counts actual parent hops.",
);
export const graphCode =
  "a = Graph([0,1,2,3,4,5],\n    [(0,1,3),(0,2,1),(1,3,4),\n     (2,3,1),(3,4,2),(4,5,3)], False)";
add(
  "Graph",
  graphCode,
  {
    ...Object.fromEntries(
      [
        "BFS",
        "DFS",
        "Dijkstra",
        "Bellman-Ford",
        "Floyd-Warshall",
        "Prim",
        "Kruskal",
        "Topological",
        "Cycle",
        "Components",
        "SCC",
      ].map((k) => [k, 'print(a.run("' + k + '",0))']),
    ),
    Topological:
      'if not a.directed:\n    a = Graph(a.g, [(u,v,w) for u,v,w in a.edges() if u<v], True)\nprint(a.run("Topological"))',
    Vertex: "a.g.setdefault(6,{})",
    Edge: "a.edge(0,5,2)",
    "Delete edge": "a.remove(0,1)",
    "Delete vertex": "a.delete(5)",
    Directed: graphCode.replace("False", "True"),
    Undirected: graphCode,
    Random:
      "random.seed(43)\na = Graph(range(8),[(i,j,random.randint(1,9)) for i in range(8) for j in range(i+1,8) if random.random()<.32])",
  },
  "Drag vertices to arrange them. Edit the Python arguments for custom graphs. Prim spans the start component. Undirected edges appear once. Topological converts undirected inputs to edges from smaller to larger IDs.",
);
group = "Runtime";
add(
  "Memory",
  "a = [1, [2, 3]]\nb = a",
  {
    Alias: "b = a",
    Shallow: "b = a.copy()",
    Slice: "b = a[:]",
    Deep: "b = copy.deepcopy(a)",
    Append: "b.append(4)",
    Nested: "b[1].append(5)",
    Cycle: "a.append(a)",
    Unbind: "del b",
    Argument: "def add(x):\n    x.append(7)\nadd(a)",
    Collect: "print(gc.collect())",
  },
  "O labels are local identities, never addresses. Arrows show visible references only. Snapshots keep objects alive, so gc.collect() reports a runtime count, not proof that a pictured object was reclaimed.",
);
add(
  "Iterators",
  "source = [3,5,7]\na = iter(source)",
  {
    Next: "print(next(a))",
    Restart: "a = iter(source)",
    Exhaust: "print(list(a))",
  },
  "A length hint can estimate remaining values. next raises StopIteration after exhaustion.",
);
add(
  "Generators",
  "def squares(n):\n    for i in range(n):\n        yield i*i\na = squares(5)",
  {
    Next: "print(next(a))",
    Expression: "a = (x*x for x in range(8))",
    Eager: "b = [x*x for x in range(8)]",
    Exhaust: "print(list(a))",
  },
  "Each yield suspends the function with its local variables. A comprehension materializes all results.",
);
add(
  "Recursion",
  "def fact(n):\n    if n<=1: return 1\n    return n*fact(n-1)\nprint(fact(5))",
  {
    Factorial: "print(fact(6))",
    Fibonacci:
      "def fib(n):\n    if n<2: return n\n    return fib(n-1)+fib(n-2)\nprint(fib(5))",
    Memoization:
      "@cache\ndef dp(n):\n    return n if n<2 else dp(n-1)+dp(n-2)\nprint(dp(9),dp.cache_info())",
    "Binary search":
      "a=[1,3,5,6,9]\ndef search(l,r):\n    if l>=r: return l\n    mid=(l+r)//2\n    return search(mid+1,r) if a[mid]<6 else search(l,mid)\nprint(search(0,len(a)))",
    Traversal:
      "a=[1,2,3,4,5]\ndef visit(i):\n    if i>=len(a):return\n    print(a[i])\n    visit(i*2+1)\n    visit(i*2+2)\nvisit(0)",
    Backtracking:
      "a=[]\ndef choose(i):\n    if i==3:\n        print(a)\n        return\n    a.append(i)\n    choose(i+1)\n    a.pop()\n    choose(i+1)\nchoose(0)",
  },
  "Trace frames are captured at calls, lines and returns. A cached result skips the recursive body.",
);
add(
  "Bits",
  "x = 13\ny = 5\na = x ^ y\nprint(a, bin(a), hex(a))",
  {
    AND: "a=x & y",
    OR: "a=x | y",
    XOR: "a=x ^ y",
    NOT: "a=~x",
    Population: "print(x.bit_count())",
  },
  "Use the bit board for width-limited simulations. Python integers have no fixed bit width.",
);
