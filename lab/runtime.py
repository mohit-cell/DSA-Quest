import collections.abc
import sys, json, traceback, time, io, contextlib, reprlib, itertools, collections, struct, types, math
from collections import deque,UserDict
req=json.loads(payload)
env={'__name__':'__main__'}
exec('import reprlib, collections, heapq, copy, bisect, math, functools, itertools, gc, sys, time, random, re\nfrom collections import *\nfrom dataclasses import dataclass\nfrom functools import cache',env)
frames=[]
objects={}
keep=[]
output=io.StringIO()
class Console:
 def write(self,s):
  if output.tell()<30000:output.write(s[:30000])
  return len(s)
 def flush(self):pass

def short(x):
 return reprlib.repr(x)[:200]
def ident(x):
 if id(x) not in objects:
  objects[id(x)]='O'+str(len(objects)+1)
  keep.append(x)
 return objects[id(x)]
def snapshot(f,line,action,extra=None):
 if len(frames)>=420:return
 a=env.get('a')
 stack=[];cur=f
 while cur and cur.f_code.co_filename in ('experiment.py','structures.py') and len(stack)<25:
  stack.append(dict(name=cur.f_code.co_name,line=cur.f_lineno,local={} if cur.f_code.co_name=='<module>' else {k:short(x) for k,x in list(cur.f_locals.items())[:15] if k[0]!='_' and cur.f_code.co_name!='<module>'}))
  cur=cur.f_back
 bindings={k:x for k,x in env.items() if not k.startswith('_') and k not in base and not isinstance(x,(types.FunctionType,type,types.ModuleType))}
 variables={k:short(x) for k,x in list(bindings.items())[:28]}
   # Record caller lines and arguments in the teaching implementations.
 state=dict(line=line,action=action,stack=stack[::-1],variables=variables,output=output.getvalue()[-1500:],cells=[],refs=[],nodes=[],edges=[],info={},items=[],type=type(a).__name__,extra=extra or {})
 def cell(x):
  return dict(value=short(x),id=ident(x),type=type(x).__name__)
 if isinstance(a,(list,tuple,str,deque,bytes,set,frozenset)):
  state['cells']=[cell(x) for x in itertools.islice(a,64)]
  state['info']['Length']=len(a)
  if type(a)==list:
   state['info']['Allocated slots']=(a.__sizeof__()-[].__sizeof__())//struct.calcsize('P')
  if isinstance(a,deque):state['info']['Limit']=a.maxlen or '∞'
  if type(a)==str:state['codes']=[f'U+{ord(x):04X}' for x in a[:64]]
 if isinstance(a,(dict,collections.ChainMap)):
  state['items']=[[short(k),short(a[k])] for k in itertools.islice(a,48)]
  state['info']['Keys']=len(a)
  if isinstance(a,collections.ChainMap):state['layers']=[short(m) for m in a.maps[:8]]
 if isinstance(a,(set,frozenset,dict)):
  state['hashes']=[[short(k),str(hash(k))] for k in itertools.islice(a,48)]
 if hasattr(a,'visual'):
  state.update(a.visual())
  if hasattr(a,'comparisons') and hasattr(a,'a'):
   state['cells']=[cell(x) for x in a.a[:63]]
 elif hasattr(a,'__dataclass_fields__') or hasattr(a,'_fields'):
  state['items']=[[k,short(getattr(a,k))] for k in getattr(a,'_fields',None) or a.__dataclass_fields__]
 if req['kind'] in ('Set','Frozenset') and isinstance(a,(set,frozenset)) and isinstance(env.get('b'),(set,frozenset)):
  b=env['b'];state['venn']=[short(a-b),short(a&b),short(b-a)]
 if req['kind']=='Memory' or req['kind'] in ('List','Tuple','Iterators','Generators'):
  queue=deque()
  for name,obj in list(bindings.items())[:10]:
   state['refs'].append([name,ident(obj)]);queue.append(obj)
  seen=set();heap=[]
  while queue and len(heap)<40:
   item=queue.popleft()
   if id(item) in seen:continue
   seen.add(id(item))
   children=list(itertools.islice(item,20)) if isinstance(item,(tuple,list,deque)) else list(itertools.islice(item.values(),20)) if isinstance(item,dict) else []
   heap.append(dict(**cell(item),links=[ident(z) for z in children]))
   queue.extend(children)
  state['heap']=heap
 if req['kind']=='Tuple' and isinstance(env.get('b'),list):
  state['comparison']=[cell(x) for x in env['b'][:64]]
 if req['kind']=='Iterators' and isinstance(env.get('source'),list):
  import operator
  state['iterState']=dict(index=len(env['source'])-operator.length_hint(a),values=[cell(v) for v in env['source'][:64]])
 if isinstance(a,types.GeneratorType):
  import inspect
  state['info']['Generator']=inspect.getgeneratorstate(a)
  if a.gi_frame:state['suspended']=short(a.gi_frame.f_locals)
 elif isinstance(a,collections.abc.Iterator):
  import operator
  state['info']['Length hint']=operator.length_hint(a,-1)
 if a is not None:state['info']['Shallow bytes']=sys.getsizeof(a)
 if len(state['nodes'])>80:
  state['nodes']=state['nodes'][:80]
  state['info']['Diagram']='First 80 nodes'
 state['edges']=state['edges'][:160]
 frames.append(state)

def emit(label,**kw):
 if req.get('bench'):return
 f=sys._getframe(1)
 while f and f.f_code.co_filename!='experiment.py':f=f.f_back
 if f:snapshot(sys._getframe(1),f.f_lineno,label,kw)
env['show']=emit
if req.get('helper'):exec(compile(req["helper"],'structures.py','exec'),env)
base=set(env)
source=req['code']
lines=source.splitlines()
last={}
def trace(f,event,arg):
 if f.f_code.co_filename!='experiment.py' or len(frames)>=420:return
 if event=='call':
  if f.f_code.co_name!='<module>':snapshot(f,f.f_lineno,'Call '+f.f_code.co_name)
 elif event in ('line','return','exception'):
  prior=last.get(id(f))
  if prior and event!='exception':
   snapshot(f,prior,lines[prior-1].strip()[:130])
  if event=='line':last[id(f)]=f.f_lineno
  elif event=='exception':
   if arg[0] not in (StopIteration,GeneratorExit):snapshot(f,f.f_lineno,arg[0].__name__+': '+str(arg[1])[:140])
   last.pop(id(f),None)
  else:
   last.pop(id(f),None)
   if f.f_code.co_name!='<module>':snapshot(f,f.f_lineno,'Return '+short(arg))
 return trace
err=''
with contextlib.redirect_stdout(Console()),contextlib.redirect_stderr(Console()):
 start=time.perf_counter()
 try:
  prog=compile(source,'experiment.py','exec')
  if not req.get('bench'):
   frames.append(dict(line=0,action='Before execution',stack=[],variables={},output='',cells=[],refs=[],nodes=[],edges=[],info={},items=[],extra={}))
   sys.settrace(trace)
  exec(prog,env)
 except BaseException:
  sys.settrace(None);err=traceback.format_exc(limit=6)[-1800:]
 finally:sys.settrace(None)
elapsed=(time.perf_counter()-start)*1000
json.dumps(dict(frames=frames,output=output.getvalue(),error=err,ms=round(elapsed,2),bench=env.get('_bench')),default=short,allow_nan=False)
