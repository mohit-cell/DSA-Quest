import json,ast
from pathlib import Path
data=json.loads(Path('content.json').read_text())
source=Path('public/judge.py').read_text()
tree=ast.parse(source)
tree.body[-1]=ast.Assign([ast.Name('result',ast.Store())],tree.body[-1].value)
judge=compile(ast.fix_missing_locations(tree),'judge','exec')
def run(slug,code=None,trace=False):
 d=data[slug]
 env={'payload':json.dumps(dict(d,slug=slug,code=code or d['code'],trace=trace))}
 exec(judge,env)
 return json.loads(env['result'])
if __name__=='__main__':
 for k in data:
  r=run(k)
  if r['status'].startswith('Accepted'):print('blank pass',k)
  if 'NameError' in r['output'] or 'SyntaxError' in r['output']:print(k,r['output'][-100:])
 for k,body in [('two-sum','return next([i,j] for i,x in enumerate(nums) for j,y in enumerate(nums) if i<j and x+y==target)'),('rotate-array','nums[:]=nums[-(k%len(nums)):] + nums[:-(k%len(nums))]'),('reverse-linked-list','prev=None\nwhile head:\n    head.next,prev,head=prev,head,head.next\nreturn prev'),('maximum-depth-of-binary-tree','return 0 if not root else 1+max(self.maxDepth(root.left),self.maxDepth(root.right))')]:
  if k not in data:continue
  code=data[k]['code'].split('        pass')[0]+'\n        '+body.replace('\n','\n        ')
  r=run(k,code,True)
  assert r['status'].startswith('Accepted') and r['frames'],(k,r['output'],r['results'])
 print('Checked',len(data),'starters')
if __name__=='__main__':
 import re,textwrap
 demos=re.findall(r'"([^"]+)": `([^`]+)`',Path('Lab.tsx').read_text())
 for title,body in demos:
  pre='''def convert_list(a):
    head=None
    for x in reversed(a):head=ListNode(x,head)
    return head
def demo():
    k=5
    a=[5,2,4,2,1,3]
    edges=[[0,1,2],[0,2,5],[1,2,1],[2,3,1]]
    graph={i:[] for e in edges for i in e[:2]}
    for u,v,w in edges:graph[u].append((v,w))
'''
  env={'payload':json.dumps(dict(code=pre+textwrap.indent(body,'    ')+'\nprint(demo())',trace=True))}
  exec(judge,env)
  result=json.loads(env['result'])
  assert result['frames'] and 'Error' not in result['status'],(title,result['output'])
 print('Checked',len(demos),'trace demonstrations')
