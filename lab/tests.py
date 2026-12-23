from pathlib import Path
import subprocess,json,ast
here=Path(__file__).parent
load_lab_data = """
import {stripTypeScriptTypes} from "node:module";
import {readFileSync} from "node:fs";
async function load(file) {
  const source = stripTypeScriptTypes(readFileSync(file,"utf8"));
  return import("data:text/javascript," + encodeURIComponent(source));
}
const {lessons} = await load("lab/catalog.ts");
const {guide} = await load("lab/guide.ts");
console.log(JSON.stringify([lessons, guide]));
"""
data, guides = json.loads(subprocess.check_output(['node','--input-type=module','-e',load_lab_data]))
for lesson in data:
 for op in lesson['ops']:
  assert guides[lesson['kind']][op].strip(), (lesson['kind'],op)
print(sum(len(l['ops']) for l in data), 'operation explanations checked across',len(data),'lessons')
src=ast.parse((here/'runtime.py').read_text())
src.body[-1]=ast.Assign([ast.Name('result',ast.Store())],src.body[-1].value)
prog=compile(ast.fix_missing_locations(src),'run_lab','exec')
helper=(here/'structures.py').read_text()
def run(kind,code,bench=False):
 env={'payload':json.dumps(dict(kind=kind,code=code,helper=helper,bench=bench))}
 exec(prog,env)
 return json.loads(env['result'])
count=0
for l in data:
 for k,op in [('initial',''),*l['ops'].items()]:
  result=run(l['kind'],l['code']+'\n'+op)
  expected=(l['kind'],k) in {('Tuple','Hash'),('Tuple','Assign'),('String','Assign'),('namedtuple','Assign'),('Dataclass','Index'),('Frozen dataclass','Index'),('Frozen dataclass','Assign')} or l['kind']=='Frozenset' and k in ('add','remove','pop','discard')
  assert bool(result['error'])==expected,(l['kind'],k,result['error'])
  assert result['frames'],l['kind']
  count+=1
print(len(data),'modules,',count,'cases')
checks = '''
a=Heap([5,3,9,1,4])
a.heapify()
a.push(7)
assert [a.pop() for _ in range(6)]==[1,3,4,5,7,9]
a=Table()
for i in range(15):a.put(Key(i),i)
a.delete(Key(5))
assert a.get(Key(14))==14 and a.get(Key(5)) is None
a=Graph(range(4),[(0,1,4),(0,2,2),(2,1,1),(1,3,2)])
assert a.run("Dijkstra")[3]==5
assert a.run("Bellman-Ford")[3]==5 and a.run("Floyd-Warshall")[0,3]==5
assert a.run("Prim")[1]==5 and sum(w for _,_,w in a.run("Kruskal"))==5
assert a.run("Cycle")
a=Chain([1,2,3,4])
a.reverse()
assert a.order[0].next.value==3
a.cycle(0)
assert a.scan()=="Cycle detected"
for f in [True,False]:
    a=Range([3,6,2,1,7],f)
    a.update(3,12)
    assert a.query(2,5)==21
for tree in ["BST","AVL","Red-black"]:
    a=Tree(tree)
    for i in [3,1,2,4,6,5]:a.insert(i)
    a.delete(3)
    assert a.walk("inorder")==[1,2,4,5,6]
a=Trie()
a.insert("cat")
a.insert("car")
assert a.matches("c.t")==["cat"]
a.delete("cat")
assert a.search("car") and not a.search("cat")
a=DSU(4)
a.union(0,2)
a.union(1,3)
a.union(0,1)
assert a.find(3)==0 and a.p[3]==0
'''
r=run("Checks",checks,True)
assert not r['error'],r['error']
r=run('Memory','a=[[1]]\nb=a.copy()\nc=copy.deepcopy(a)')
heap={item['id']:item for item in r['frames'][-1]['heap']}
ids=[heap[id]['links'][0] for k,id in r['frames'][-1]['refs']]
assert ids[0]==ids[1] and ids[0]!=ids[2]
print("Python invariants and aliasing passed")
