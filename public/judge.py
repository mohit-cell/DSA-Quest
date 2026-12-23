import inspect,sys,io,traceback,json,time,contextlib,math
from collections import deque
class ListNode:
 def __init__(self,val=0,next=None):self.val,self.next=val,next
class TreeNode:
 def __init__(self,val=0,left=None,right=None):self.val,self.left,self.right=val,left,right
class Node:
 def __init__(self,val=0,neighbors=None):self.val,self.neighbors=val,neighbors or []
class MountainArray:
 def __init__(self,a):self.a=a;self.reads=0
 def length(self):return len(self.a)
 def get(self,i):
  self.reads+=1
  if self.reads>100:raise ValueError('Read limit exceeded')
  return self.a[i]
class RandomNode:
 def __init__(self,x,next=None,random=None):self.val,self.next,self.random=x,next,random
class Quad:
 def __init__(self,val=False,isLeaf=False,topLeft=None,topRight=None,bottomLeft=None,bottomRight=None):
  self.val,self.isLeaf=val,isLeaf
  self.topLeft,self.topRight,self.bottomLeft,self.bottomRight=topLeft,topRight,bottomLeft,bottomRight
def expand(n,size):
 if n.isLeaf:return [[int(n.val)]*size for _ in range(size)]
 if size<=1:raise ValueError('Invalid quad tree')
 return [a+b for left,right in [(n.topLeft,n.topRight),(n.bottomLeft,n.bottomRight)] for a,b in zip(expand(left,size//2),expand(right,size//2))]
def findnode(n,v):
 if not n or n.val==v:return n
 return findnode(n.left,v) or findnode(n.right,v)
def chain(head):
 nodes=[]
 while head and head not in nodes:nodes.append(head);head=head.next
 return nodes
def convert(v,ann):
 if not isinstance(v,list):return v
 if 'ListNode' in ann:
  if 'List[' in ann:return [convert(i,'ListNode') for i in v]
  head=None
  for item in reversed(v):head=ListNode(item,head)
  return head
 if 'TreeNode' in ann:
  nodes=[None if x is None else TreeNode(x) for x in v]
  children=iter(nodes[1:])
  for n in nodes:
   if n:n.left,n.right=next(children,None),next(children,None)
  return nodes[0] if nodes else None
 if 'Node' in ann:
  nodes=[Node(i+1) for i in range(len(v))]
  for n,l in zip(nodes,v):n.neighbors=[nodes[j-1] for j in l]
  return nodes[0] if nodes else None
 return v
def plain(x):
 if isinstance(x,ListNode):
  out=[]
  while x:
   out.append(x.val);x=x.next
   if len(out)>100000:raise ValueError("Cycle in returned list")
  return out
 if isinstance(x,TreeNode):
  out=[];q=deque([x])
  while q:
   n=q.popleft();out.append(n.val if n else None)
   if n:q.extend([n.left,n.right])
   if len(out)>200000:raise ValueError("Invalid tree")
  while out and out[-1] is None:out.pop()
  return out
 if isinstance(x,Node):
  seen={};q=[x]
  while q:
   n=q.pop()
   if n.val not in seen:seen[n.val]=sorted(i.val for i in n.neighbors);q.extend(n.neighbors)
  return [seen[k] for k in sorted(seen)]
 if isinstance(x,(list,set,tuple,deque)):return [plain(a) for a in x]
 if isinstance(x,dict):return {str(k):plain(v) for k,v in x.items()}
 return x
def equal(a,b):
 if type(a) in (int,float) and type(b) in (int,float):return math.isclose(a,b,abs_tol=1e-6)
 if isinstance(a,list) and isinstance(b,list):return len(a)==len(b) and all(equal(x,y) for x,y in zip(a,b))
 return type(a)==type(b) and a==b
req=json.loads(payload)
out=io.StringIO();frames=[];results=[];status="Executed · no tests"
def show(x):
 if isinstance(x,(TreeNode,ListNode,Node)):return f'{x.val} @{id(x)} → {id(getattr(x,"next",None))}'
 return repr(x)[:400]
def trace(f,event,arg):
 if f.f_code.co_filename!="quest.py" or len(frames)>=500:return
 stack=[];cur=f
 while cur and cur.f_code.co_filename=="quest.py":
  stack.append(cur.f_code.co_name);cur=cur.f_back
 if stack!=['<module>']:
  context={}
  parent=f
  while parent and parent.f_code.co_filename=='quest.py':
   if parent.f_code.co_name!='<module>':context.update(parent.f_locals)
   parent=parent.f_back
  edges=context.get('edges')
  if not isinstance(edges,list) or not all(isinstance(x,list) and len(x)==3 and all(type(k)==int for k in x) for x in edges):edges=[]
  tree=context.get('a',[])
  if 'visit' in stack and not edges and isinstance(tree,list) and all(type(x)==int for x in tree) and 'i' in f.f_locals:
   edges=[[(i-1)//2,i,tree[i]] for i in range(1,min(len(tree),26))]
  links=[]
  known={}
  for name,node in context.items():
   if isinstance(node,ListNode):
    while node and id(node) not in known and len(known)<40:
     known[id(node)]=node
     node=node.next
  for ident,node in known.items():
   links.append([ident,str(node.val)[:12],id(node.next),','.join(k for k,n in context.items() if n is node)])
  frames.append(dict(links=links,edges=edges[:50],line=f.f_lineno,event=event+(' '+show(arg) if event=='return' else ''),stack=stack[::-1],vars={k:show(v) for k,v in f.f_locals.items() if k!='self' and not k.startswith('_')},cells=next((v[:50].copy() for v in context.values() if isinstance(v,list) and all(type(z) in (int,str,bool,type(None)) for z in v)),[])))
 return trace
with contextlib.redirect_stdout(out),contextlib.redirect_stderr(out):
 start=time.perf_counter()
 try:
  for case in req.get('tests') or [None]:
   slug=req.get('slug')
   env=dict(MountainArray=MountainArray,ListNode=ListNode,TreeNode=TreeNode,Node=RandomNode if slug=='copy-list-with-random-pointer' else Quad if slug=='construct-quad-tree' else Node)
   exec('from typing import *\nimport collections,heapq,itertools,bisect,functools,math,operator,re\nfrom collections import Counter,deque,defaultdict\nfrom functools import cache,lru_cache',env)
   if req.get('trace'):sys.settrace(trace)
   exec(compile(req['code'],'quest.py','exec'),env)
   if not case:break
   args,expected=case
   design=req.get('design')
   if design:
    if design=='Codec':
     codec=env[design]()
     data=codec.serialize(convert(args[0],'TreeNode'))
     if not isinstance(data,str):raise TypeError('Expected a string')
     actual=plain(codec.deserialize(data))
    else:
     init,calls=json.loads(json.dumps(args))
     if design=='BSTIterator':init[0]=convert(init[0],'TreeNode')
     obj=env[design](*init)
     actual=[plain(getattr(obj,m)(*values)) for m,values in calls]
    sys.settrace(None)
    ok=equal(actual,expected)
    results.append(dict(input=args,expected=expected,actual=actual,passed=ok))
    status='Accepted — Local Tests' if ok else 'Wrong Answer'
    if not ok:break
    continue
   obj=env['Solution']()
   name=req.get('method') or next(k for k,v in vars(type(obj)).items() if callable(v) and not k.startswith('_'))
   fn=getattr(obj,name)
   params=list(inspect.signature(fn).parameters.values())
   if name=='copyRandomList':
    nodes=[RandomNode(x) for x,_ in args[0]]
    for i,(_,j) in enumerate(args[0]):
     if i+1<len(nodes):nodes[i].next=nodes[i+1]
     if j!=None:nodes[i].random=nodes[j]
    inputs=[nodes[0] if nodes else None]
   else:inputs=[convert(v,str(p.annotation)) for v,p in zip(json.loads(json.dumps(args)),params)]
   if name in ['hasCycle','detectCycle'] and len(args)==2:
    nodes=chain(inputs[0])
    if args[1]>=0:nodes[-1].next=nodes[args[1]]
   elif any(p.kind==p.VAR_POSITIONAL for p in params):inputs=json.loads(json.dumps(args))
   elif len(args)>len(params):raise ValueError("Too many arguments")
   if name=='findInMountainArray':inputs[1]=MountainArray(args[1])
   if name in ['distanceK','lowestCommonAncestor']:
    inputs[1]=findnode(inputs[0],args[1])
    if name=='lowestCommonAncestor':inputs[2]=findnode(inputs[0],args[2])
   val=fn(*inputs)
   if name=='detectCycle':val=nodes.index(val) if val else -1
   if name=='lowestCommonAncestor':val=val.val
   if name=='construct':val=expand(val,len(args[0]))
   if name=='cloneGraph' and val and val is inputs[0]:raise ValueError('Return a copy')
   if name=='copyRandomList':
    copies=chain(val)
    if any(n in nodes for n in copies):raise ValueError('Return a copy')
    val=[[n.val,copies.index(n.random) if n.random else None] for n in copies]
   sys.settrace(None)
   if name=='removeDuplicates' and isinstance(expected,list) and type(val)==int:val=[val,inputs[0][:val]]
   if val is None and (slug=='surrounded-regions' or name in ['solveSudoku','recoverTree','flatten','wallsAndGates','wiggleSort','rotate','sortColors','moveZeroes','nextPermutation','setZeroes','reverseString','merge','reorderList']):val=inputs[0]
   a=plain(val)
   if a is None and expected==[] and 'Node' in str(inspect.signature(fn).return_annotation):a=[]
   ok=equal(a,expected)
   if name=='findPeakElement' and type(a)==int:
    values=args[0]
    ok=0<=a<len(values) and (a==0 or values[a]>values[a-1]) and (a==len(values)-1 or values[a]>values[a+1])
   if name=='frequencySort' and isinstance(a,str) and isinstance(args[0],str):
    from collections import Counter
    counts=Counter(a)
    groups=[(k,len(list(g))) for k,g in __import__('itertools').groupby(a)]
    ok=counts==Counter(args[0]) and len(groups)==len(counts) and [n for _,n in groups]==sorted(counts.values(),reverse=True)
   if name=='alienOrder' and expected and isinstance(a,str):
    words=args[0]
    ok=len(a)==len(set(a)) and set(a)==set(''.join(words)) and sorted(words,key=lambda word:[a.index(x) for x in word])==words
   if name in ['criticalConnections','findCriticalAndPseudoCriticalEdges'] and isinstance(a,list):
    norm=[sorted(row) for row in a]
    target=[sorted(row) for row in expected]
    ok=sorted(norm)==sorted(target) if name=='criticalConnections' else norm==target
   if name=='findOrder' and expected and isinstance(a,list):
    ok=sorted(a)==list(range(args[0])) and all(a.index(u)>a.index(v) for u,v in args[1])
   if name=='longestPalindrome' and isinstance(a,str) and isinstance(expected,str):ok=len(a)==len(expected) and a==a[::-1] and a in args[0]
   if name=='sortedArrayToBST' and val:
    def check_tree(n):
     if not n:return [],0
     left,l=check_tree(n.left)
     right,r=check_tree(n.right)
     if abs(l-r)>1:raise ValueError('Unbalanced')
     return left+[n.val]+right,1+max(l,r)
    ok=check_tree(val)[0]==args[0]
   if name in ['letterCombinations','findSubstring','wordBreak','diffWaysToCompute','findMinHeightTrees','findAnagrams','accountsMerge','allPathsSourceTarget','kClosest','findSmallestSetOfVertices','findAllRecipes','distanceK','twoSum' ,'intersection','intersect','topKFrequent','findDisappearedNumbers','singleNumber'] and isinstance(a,list) and isinstance(expected,list):ok=sorted(a)==sorted(expected)
   if name=='generateTrees' and isinstance(a,list):ok=sorted(map(str,a))==sorted(map(str,expected))
   if name=='wiggleSort' and isinstance(a,list):ok=sorted(a)==sorted(expected) and all((a[i]<a[i+1] if i%2==0 else a[i]>a[i+1]) for i in range(len(a)-1))
   if isinstance(a,list) and name in ['threeSum' ,'fourSum','subsets','subsetsWithDup','combinationSum','combinationSum2','groupAnagrams','permute','permuteUnique','combine','solveNQueens']:
    def norm(l):return sorted([sorted(i) if name not in ['permute','permuteUnique','solveNQueens'] else i for i in l])
    ok=norm(a)==norm(expected)
   results.append(dict(input=args,expected=expected,actual=a,passed=ok))
   status='Accepted — Local Tests' if ok else 'Wrong Answer'
   if not ok:break
 except BaseException as e:
  sys.settrace(None)
  status='Syntax Error' if isinstance(e,SyntaxError) else 'Runtime Error'
  if 'case' in globals() and case:results.append(dict(input=case[0],expected=case[1]))
  traceback.print_exc()
 finally:sys.settrace(None)
json.dumps(dict(status=status,output=out.getvalue()[:30000],results=results,frames=frames,ms=round((time.perf_counter()-start)*1000,2)),default=str)
