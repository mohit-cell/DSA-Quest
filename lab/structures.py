# Collision lab
class Key:
    def __init__(self, name): self.name=name
    def __repr__(self): return f'Key({self.name!r})'
    def __hash__(self): return 3
    def __eq__(self, other): return isinstance(other,Key) and other.name==self.name

class Table:
    """Teaching model. Python dict supplies observable key order and equality."""
    removed=object()
    def __init__(self, perturb=True):
        self.slots=[None]*8
        self.data={}
        self.perturb=perturb
        self.probes=0
        self.used=0
    def locate(self,key,insert=False):
        mask=len(self.slots)-1
        h=hash(key)&((1<<sys.hash_info.width)-1)
        i=h&mask
        free=None
        while True:
            k=self.slots[i]
            self.probes+=1
            match=k is not None and k is not self.removed and k==key
            show('Probe '+str(i)+(' · equal' if match else ' · empty' if k is None else ' · deleted' if k is self.removed else ' · collision'),active=[i],key=repr(key),hash=str(hash(key)))
            if match:return i
            if k is None:return free if free is not None else i
            if k is self.removed and free is None:free=i
            h>>=5
            i=(5*i+1+h if self.perturb else i+1)&mask
    def put(self,key,value):
        if key not in self.data and (self.used+1)*3>len(self.slots)*2:
            self.slots=[None]*(2*len(self.slots));self.used=0
            show('Grow model table and reinsert keys')
            for k in self.data:
                self.slots[self.locate(k)]=k;self.used+=1
        i=self.locate(key,True)
        if self.slots[i] is None:self.used+=1
        self.slots[i]=key;self.data[key]=value
        show('Store value',active=[i])
    def get(self,key,default=None):
        self.locate(key)
        return self.data.get(key,default)
    def delete(self,key):
        i=self.locate(key)
        value=self.data.pop(key)
        self.slots[i]=self.removed
        return value
    def visual(self):
        entries=[dict(value='∅' if k is None else '×' if k is self.removed else repr(k),id=str(i)) for i,k in enumerate(self.slots[:64])]
        return dict(cells=entries,items=[[repr(k),repr(v)] for k,v in self.data.items()],info={'Probes':self.probes,'Slots':len(self.slots),'Load':round(len(self.data)/len(self.slots),3)})

# Heap
class Heap:
    """Instrumented binary heap. Negative ordering is implemented by reversing comparisons."""
    def __init__(self,values,maximum=False):
        self.a=list(values);self.maximum=maximum;self.comparisons=self.swaps=0
    def before(self,i,j):
        self.comparisons+=1
        show('Compare priorities',active=[i,j])
        return self.a[i]>self.a[j] if self.maximum else self.a[i]<self.a[j]
    def swap(self,i,j):
        self.a[i],self.a[j]=self.a[j],self.a[i];self.swaps+=1
        show('Swap positions',active=[i,j])
    def down(self,i):
        while 2*i+1<len(self.a):
            child=2*i+1
            if child+1<len(self.a) and self.before(child+1,child):child+=1
            if not self.before(child,i):break
            self.swap(i,child);i=child
    def heapify(self):
        for i in reversed(range(len(self.a)//2)):self.down(i)
    def push(self,x):
        self.a.append(x);i=len(self.a)-1
        while i and self.before(i,(i-1)//2):
            self.swap(i,(i-1)//2);i=(i-1)//2
    def pop(self):
        self.swap(0,len(self.a)-1)
        top=self.a.pop();self.down(0)
        return top
    def replace(self,x):
        old=self.a[0];self.a[0]=x;self.down(0);return old
    def pushpop(self,x):
        if not self.a:return x
        self.comparisons+=1
        show('Compare root with '+repr(x),active=[0])
        return self.replace(x) if (x<self.a[0] if self.maximum else self.a[0]<x) else x
    def visual(self):
        return dict(cells=[dict(value=repr(x),id=str(i)) for i,x in enumerate(self.a[:63])],info={'Comparisons':self.comparisons,'Swaps':self.swaps,'Size':len(self.a)})

# Linked
class Link:
    def __init__(self,value,label):
        self.value=value;self.label=label
        self.next=self.prev=None
class Chain:
    def __init__(self,values,double=False,circular=False):
        self.double=double;self.circular=circular;self.all=[]
        self.order=[self.new(x) for x in values]
        self.connect(False)
    def new(self,x):
        node=Link(x,len(self.all));self.all.append(node);return node
    def connect(self,animate=True):
        for i,node in enumerate(self.order):
            for attr,target in [('next',self.order[(i+1)%len(self.order)] if i+1<len(self.order) or self.circular else None),('prev',self.order[i-1] if self.double and (i or self.circular) else None)]:
                if getattr(node,attr)!=target:
                    if animate:show('Before reassignment · '+attr,active=[node.label])
                    setattr(node,attr,target)
                    if animate:show('Redirect '+attr,active=[node.label])
    def insert(self,i,x):
        self.order.insert(i,self.new(x));self.connect()
    def delete(self,i):
        n=self.order.pop(i);n.next=n.prev=None;self.connect();return n.value
    def reverse(self):
        self.order.reverse();self.connect()
    def search(self,x):
        for i,n in enumerate(self.order):
            show('Compare node',active=[n.label])
            if n.value==x:return i
        return -1
    def merge(self,other):
        self.order.extend(self.new(x) for x in other)
        self.order.sort(key=lambda n:n.value)
        self.connect()
    def cycle(self,i):
        self.order[-1].next=self.order[i]
    def scan(self):
        slow=fast=self.order[0] if self.order else None
        while fast and fast.next:
            slow,fast=slow.next,fast.next.next
            show('Slow +1 · fast +2',active=[slow.label]+([fast.label] if fast else []))
            if fast==slow:return 'Cycle detected'
        return ('Middle',slow.value if slow else None)
    def visual(self):
        nodes=[[n.label,str(n.value),('head ' if self.order and n==self.order[0] else '')+('tail' if self.order and n==self.order[-1] else '')+('detached' if n not in self.order else '')] for n in self.all[:36]]
        edges=[[n.label,m.label,k] for n in self.all[:36] for k,m in [('next',n.next),('prev',n.prev)] if m]
        return dict(nodes=nodes,edges=edges,info={'Length':len(self.order)})

# Trees
class Node:
    def __init__(self,key):
        self.key=key;self.left=self.right=None;self.red=True
class Tree:
    def __init__(self,mode='BST'):
        self.mode=mode;self.root=None;self.path=[];self.balances=0
    def height(self,n):
        return 0 if not n else 1+max(self.height(n.left),self.height(n.right))
    def size(self,n):
        return 0 if not n else 1+self.size(n.left)+self.size(n.right)
    def rotate(self,h,left):
        x=h.right if left else h.left
        if not x:raise ValueError('Missing pivot child')
        show('Rotate '+('left' if left else 'right'),active=[h.key,x.key])
        if left:h.right,x.left=x.left,h
        else:h.left,x.right=x.right,h
        x.red,h.red=h.red,True
        self.balances+=1
        return x
    def balance(self,n):
        if self.mode=='AVL':
            delta=self.height(n.left)-self.height(n.right)
            if delta>1:
                if self.height(n.left.right)>self.height(n.left.left):n.left=self.rotate(n.left,True)
                return self.rotate(n,False)
            if delta< -1:
                if self.height(n.right.left)>self.height(n.right.right):n.right=self.rotate(n.right,False)
                return self.rotate(n,True)
        if self.mode=='Red-black':
            red=lambda x:x and x.red
            if red(n.right) and not red(n.left):n=self.rotate(n,True)
            if red(n.left) and red(n.left.left):n=self.rotate(n,False)
            if red(n.left) and red(n.right):
                n.red=not n.red;n.left.red=not n.left.red;n.right.red=not n.right.red
        return n
    def insert(self,key):
        def add(n):
            if not n:return Node(key)
            show('Compare '+str(key),active=[n.key])
            if key<n.key:n.left=add(n.left)
            if key>n.key:n.right=add(n.right)
            return self.balance(n)
        self.root=add(self.root);self.root.red=False
        show('Inserted '+str(key),active=[key])
    def search(self,key):
        n=self.root
        while n:
            show('Search',active=[n.key])
            if key==n.key:return True
            n=n.left if key<n.key else n.right
        return False
    def delete(self,key):
        if self.mode=='Red-black':
            keys=[n[0] for n in self.visual()['nodes'] if n[0]!=key]
            self.root=None
            for k in keys:self.insert(k)
            return
        def remove(n,k):
            if not n:return None
            if k<n.key:n.left=remove(n.left,k)
            elif k>n.key:n.right=remove(n.right,k)
            else:
                if not n.left:return n.right
                if not n.right:return n.left
                m=n.right
                while m.left:m=m.left
                n.key=m.key;n.right=remove(n.right,m.key)
            return self.balance(n)
        self.root=remove(self.root,key)
    def lca(self,x,y):
        if not self.search(x) or not self.search(y):return None
        n=self.root
        while n:
            show('Span both targets?',active=[n.key])
            if min(x,y)<=n.key<=max(x,y):return n.key
            n=n.left if x<n.key else n.right
    def walk(self,order):
        self.path=[]
        def visit(n):
            self.path.append(n.key);show(order,active=[n.key],order=self.path.copy())
        def dfs(n):
            if not n:return
            if order=='preorder':visit(n)
            dfs(n.left)
            if order=='inorder':visit(n)
            dfs(n.right)
            if order=='postorder':visit(n)
        if order=='level':
            q=deque([self.root])
            while q:
                n=q.popleft()
                if n:visit(n);q.extend([n.left,n.right])
        else:dfs(self.root)
        return self.path
    def visual(self):
        nodes=[];edges=[]
        def draw(n,d):
            if not n or len(nodes)>=63:return
            nodes.append([n.key,str(n.key),f'd{d} h{self.height(n)} n{self.size(n)}',self.mode=='Red-black' and n.red])
            for k,c in [('L',n.left),('R',n.right)]:
                if c:edges.append([n.key,c.key,k]);draw(c,d+1)
        draw(self.root,0)
        return dict(nodes=nodes,edges=edges,info={'Height':self.height(self.root),'Rotations':self.balances})

# Branches
class Branches:
    def __init__(self,limit=2):
        self.limit=limit;self.children={1:[]}
    def add(self,parent,value):
        if value in self.children or len(self.children[parent])>=self.limit:raise ValueError('Duplicate value or parent full')
        self.children[parent].append(value);self.children[value]=[]
    def delete(self,value):
        for v in list(self.children[value]):self.delete(v)
        del self.children[value]
        for vs in self.children.values():
            if value in vs:vs.remove(value)
    def rename(self,old,new):
        if new in self.children:raise ValueError('Duplicate')
        self.children={new if k==old else k:[new if v==old else v for v in vs] for k,vs in self.children.items()}
    def walk(self,order):
        out=[]
        def visit(x):
            out.append(x);show(order,active=[x],order=out.copy())
        def dfs(x):
            vs=self.children[x]
            if order=='preorder':visit(x)
            for v in vs[:1]:dfs(v)
            if order=='inorder':visit(x)
            for v in vs[1:]:dfs(v)
            if order=='postorder':visit(x)
        if self.children:
            root=next(iter(self.children))
            if order=='level':
                q=deque([root])
                while q:
                    x=q.popleft();visit(x);q.extend(self.children[x])
            else:dfs(root)
        return out
    def visual(self):
        return dict(nodes=[[x,str(x),''] for x in self.children],edges=[[u,v,''] for u,vs in self.children.items() for v in vs])

# Range
class Range:
    def __init__(self,values,fenwick=False):
        self.values=[0]*len(values);self.fenwick=fenwick;self.n=len(values)
        self.data=[0]*(self.n+1 if fenwick else self.n*2)
        for i,v in enumerate(values):self.update(i,v,False)
    def update(self,i,x,animate=True):
        assert 0<=i<self.n
        change=x-self.values[i];self.values[i]=x
        i+=1 if self.fenwick else self.n
        while 0<i<len(self.data):
            self.data[i]+=change
            if animate:show('Update ancestor',active=[i])
            i=i+(i&-i) if self.fenwick else i//2
    def prefix(self,end):
        assert 0<=end<=self.n
        if not self.fenwick:return self.query(0,end)
        total=0
        while end:
            total+=self.data[end];show('Add block',active=[end],total=total);end-=end&-end
        return total
    def query(self,l,r):
        assert 0<=l<=r<=self.n
        if self.fenwick:return self.prefix(r)-self.prefix(l)
        l+=self.n;r+=self.n;total=0
        while l<r:
            if l%2:total+=self.data[l];show('Left block',active=[l],total=total);l+=1
            if r%2:r-=1;total+=self.data[r];show('Right block',active=[r],total=total)
            l//=2;r//=2
        return total
    def visual(self):
        edges=[]
        for i in range(1,len(self.data)):
            p=i+(i&-i) if self.fenwick else i//2
            if 0<p<len(self.data):edges.append([p,i,''])
        return dict(nodes=[[i,str(x),'i='+str(i)] for i,x in enumerate(self.data) if i],edges=edges,cells=[dict(value=str(x),id=str(i)) for i,x in enumerate(self.values)])
# Prefix
class Trie:
    def __init__(self):self.root={}
    def insert(self,word):
        n=self.root
        for i,c in enumerate(word):
            if c=='$':raise ValueError('Reserved character')
            n=n.setdefault(c,{})
            show('Follow '+c,active=[word[:i+1]])
        n['$']=True
    def follow(self,word):
        n=self.root
        for i,c in enumerate(word):
            if c not in n:return None
            n=n[c];show('Match '+c,active=[word[:i+1]])
        return n
    def search(self,w):return '$' in (self.follow(w) or {})
    def delete(self,w):
        if not self.search(w):return
        def prune(n,i):
            if i==len(w):del n['$']
            else:
                prune(n[w[i]],i+1)
                if not n[w[i]]:del n[w[i]]
        prune(self.root,0)
    def matches(self,pattern,prefix=False):
        out=[]
        def walk(n,w):
            if '$' in n and (len(w)==len(pattern) or prefix and len(w)>=len(pattern)):out.append(w)
            for c in n:
                if c!='$' and (len(w)<len(pattern) and pattern[len(w)] in ('.',c) or prefix and len(w)>=len(pattern)):
                    show('Explore '+w+c,active=[w+c]);walk(n[c],w+c)
        walk(self.root,'');return out
    def visual(self):
        nodes=[];edges=[]
        def walk(n,w):
            nodes.append([w,w[-1:] or '∅','end' if '$' in n else ''])
            for c in n:
                if c!='$':edges.append([w,w+c,'']);walk(n[c],w+c)
        walk(self.root,'')
        return dict(nodes=nodes,edges=edges,items=[['root',repr(self.root)[:800]]])

# Disjoint
class DSU:
    def __init__(self,n,mode='size',compress=True):
        self.p=list(range(n));self.rank=[0]*n;self.size=[1]*n
        self.mode=mode;self.compress=compress;self.steps=0
    def find(self,x):
        if not 0<=x<len(self.p):raise IndexError(x)
        path=[]
        while self.p[x]!=x:
            path.append(x);self.steps+=1;show('Follow parent',active=[x]);x=self.p[x]
        if self.compress:
            for i in path:
                self.p[i]=x;show('Compress path',active=[i,x])
        return x
    def union(self,u,v):
        x,y=self.find(u),self.find(v)
        if x==y:return
        weights=self.rank if self.mode=='rank' else self.size
        if self.mode!='plain' and weights[x]<weights[y]:x,y=y,x
        self.p[y]=x;self.size[x]+=self.size[y]
        if self.rank[x]==self.rank[y]:self.rank[x]+=1
        show('Join components',active=[x,y])
    def visual(self):
        return dict(nodes=[[i,str(i),f'r{self.rank[i]} · {self.size[i]}' if i==p else ''] for i,p in enumerate(self.p)],edges=[[p,i,''] for i,p in enumerate(self.p) if i!=p],items=[['parent',str(self.p)],['rank',str(self.rank)],['root sizes',str({i:self.size[i] for i,p in enumerate(self.p) if i==p})]],info={'Parent hops':self.steps})

# Network
class Graph:
    def __init__(self,vertices,edges,directed=False):
        self.g={i:{} for i in vertices};self.directed=directed
        for u,v,w in edges:self.edge(u,v,w)
    def edge(self,u,v,w=1):
        self.g.setdefault(u,{})[v]=w;self.g.setdefault(v,{})
        if not self.directed:self.g[v][u]=w
    def remove(self,u,v):
        self.g[u].pop(v,None)
        if not self.directed:self.g[v].pop(u,None)
    def delete(self,u):
        del self.g[u]
        for m in self.g.values():m.pop(u,None)
    def edges(self):
        return [(u,v,w) for u in self.g for v,w in self.g[u].items()]
    def visual(self):
        g=self.g
        return dict(nodes=[[i,str(i),''] for i in g],edges=[[u,v,w] for u,v,w in self.edges() if self.directed or u<=v],directed=self.directed,items=[[str(k),str(list(v.items()))] for k,v in g.items()],matrix=[[g[x].get(y) for y in g] for x in g],neighbors=repr(g))
    def run(self,op,start=0):
        g=self.g;seen=set();order=[];prev={};dist={i:math.inf for i in g}
        def step(x,**state):
            show(op,active=[x],visited=list(seen),order=order.copy(),previous=prev.copy(),distances={k:v for k,v in dist.items() if v!=math.inf},**state)
        if op in ('BFS','DFS','Components'):
            if op=='Components' and self.directed:raise ValueError('Use SCC for directed graphs')
            components=[]
            for root in (g if op=='Components' else [start]):
                if root in seen:continue
                q=deque([root]);part=[]
                while q:
                    x=q.pop() if op=='DFS' else q.popleft()
                    if x in seen:continue
                    seen.add(x);order.append(x);part.append(x)
                    for y in g[x]:
                        if y not in seen:q.append(y)
                    step(x,frontier=list(q))
                components.append(part)
            return components if op=='Components' else order
        if op in ('Dijkstra','Prim'):
            if op=='Prim' and self.directed:raise ValueError('Choose an undirected graph')
            if op=='Dijkstra' and any(w<0 for _,_,w in self.edges()):raise ValueError('Use Bellman-Ford for negative weights')
            q=[(0,start)];dist[start]=0
            while q:
                d,x=heapq.heappop(q)
                if x in seen:continue
                seen.add(x);order.append(x)
                for y,w in g[x].items():
                    cost=w if op=='Prim' else d+w
                    if y not in seen and cost<dist[y]:
                        prev[y]=x;dist[y]=cost;heapq.heappush(q,(cost,y))
                step(x,heap=q.copy())
            return (prev,sum(dist[i] for i in seen)) if op=='Prim' else dist
        if op=='Bellman-Ford':
            dist[start]=0
            for i in range(len(g)):
                changed=False
                for x,y,w in self.edges():
                    if dist[x]+w<dist[y]:
                        dist[y]=dist[x]+w;prev[y]=x;step(y);changed=True
                if not changed:return dist
            raise ValueError('Reachable negative cycle')
        if op=='Floyd-Warshall':
            d={(i,j):min(0 if i==j else math.inf,g[i].get(j,math.inf)) for i in g for j in g}
            for k in g:
                for i in g:
                    for j in g:d[i,j]=min(d[i,j],d[i,k]+d[k,j])
                step(k,paths=[[str(d[i,j]) for j in g] for i in g])
            return d
        if op=='Kruskal':
            if self.directed:raise ValueError('Choose an undirected graph')
            parent={i:i for i in g}
            def root(i):
                while parent[i]!=i:i=parent[i]
                return i
            mst=[]
            for x,y,w in sorted(self.edges(),key=lambda e:e[2]):
                if root(x)!=root(y):
                    parent[root(x)]=root(y);mst.append((x,y,w));step(x,forest=mst.copy())
            return mst
        if op=='Topological':
            if not self.directed:raise ValueError('Choose a directed graph')
            degree=Counter(v for u,v,w in self.edges())
            q=[i for i in g if not degree[i]]
            while q:
                x=q.pop();order.append(x)
                for y in g[x]:
                    degree[y]-=1
                    if not degree[y]:q.append(y)
                step(x,queue=q.copy())
            return order if len(order)==len(g) else 'Cycle'
        if op in ('SCC','Cycle'):
            active=set()
            def visit(x,parent=None):
                seen.add(x);active.add(x);step(x,stack=list(active))
                for y in g[x]:
                    if y not in seen:
                        if visit(y,x):return True
                    elif op=='Cycle' and (y in active if self.directed else y!=parent):return True
                active.remove(x);order.append(x)
            for x in g:
                if x not in seen and visit(x):return True
            if op=='Cycle':return False
            seen.clear();groups=[]
            for root in reversed(order):
                if root in seen:continue
                q=[root];part=[]
                while q:
                    x=q.pop()
                    if x in seen:continue
                    seen.add(x);part.append(x);q.extend(y for y in g if x in g[y])
                    step(x,component=part.copy())
                groups.append(part)
            return groups
        raise ValueError(op)
