import { bits } from "./guide";
import React, { useState, useEffect } from "react";
import { db, save, rank, reactTo, toast } from "../store";
import { Cells } from "./diagram";
import { badgeNames } from "./badges";
const puzzles = [
  [
    "After a = [3, 5, 8] and a.insert(-1, 4), what is a[2]?",
    "4",
    "8",
    "5",
    "Insertion occurs just before the old last slot.",
  ],
  [
    "In an 8-slot linear table, 3 already occupies slot 3. Where does key 11 land if all other slots are free?",
    "4",
    "3",
    "0",
    "11 % 8 is 3, so probing advances to 4.",
  ],
  [
    "Which operation removes the top of a list stack?",
    "a.pop()",
    "a.pop(0)",
    "a[0]",
    "The top is at the right end.",
  ],
  [
    "Which structure supports constant-time removal at both ends?",
    "deque",
    "tuple",
    "list",
    "Deque blocks support efficient endpoint changes.",
  ],
  [
    "Predict the heap after heappush([2, 5, 6], 1).",
    "[1, 2, 6, 5]",
    "[1, 5, 6, 2]",
    "[2, 5, 6, 1]",
    "The new leaf moves above 5, then above 2.",
  ],
  [
    "To insert n after x, which assignment must precede x.next = n?",
    "n.next = x.next",
    "n.next = x",
    "x.next = None",
    "Retain the old successor before replacing the link.",
  ],
  [
    "BST insertions 3, 2, 1 create a left-left imbalance. Which rotation restores balance?",
    "Right at 3",
    "Left at 3",
    "Right at 1",
    "2 becomes the root.",
  ],
  [
    "BFS just removed A. Queue contains B. A discovers C then D. Which vertex runs next?",
    "B",
    "C",
    "D",
    "B arrived before the newly discovered neighbors.",
  ],
  [
    "What does 12 & (12 - 1) return?",
    "8",
    "4",
    "11",
    "1100 AND 1011 leaves 1000.",
  ],
  [
    "A recursive factorial makes one call per level. What are its time and stack costs in a unit-cost model?",
    "O(n), O(n)",
    "O(n), O(1)",
    "O(2ⁿ), O(n)",
    "There are n active frames at the base case.",
  ],
  [
    "a = [[1]]; b = a.copy(); b[0].append(2). What is a?",
    "[[1, 2]]",
    "[[1]]",
    "[1, 2]",
    "Shallow copies share the inner list.",
  ],
  [
    "Which operation safely reads an absent dict key as zero without inserting it?",
    "a.get(k, 0)",
    "a.setdefault(k, 0)",
    "a[k]",
    "get leaves the mapping unchanged.",
  ],
];
export function Challenges() {
  const [n, N] = useState(0),
    [answer, A] = useState("");
  const q = puzzles[n],
    earned = db.badges?.[n];
  function attempt(s) {
    A(s);
    if (s === q[1] && !db.badges?.[n]) {
      const before = rank();
      db.badges ??= {};
      db.badges[n] = true;
      save();
      reactTo(
        rank() > before ? "win level" : "win",
        badgeNames[n] + " · +15 XP",
      );
      toast("Badge unlocked · +15 XP");
    }
  }
  return (
    <div className="labGrid">
      <section>
        <strong className="eyebrow">
          Prediction {n + 1} / 12 · {earned ? "Completed" : "+15 XP"}
        </strong>
        <h2 className="my-4">{q[0]}</h2>
        {[0, 1, 2]
          .map((i) => q[1 + ((i + n * 5 + 1) % 3)])
          .map((s) => (
            <button
              key={s}
              className={"challenge " + (s === answer ? "selected" : "")}
              onClick={() => attempt(s)}
            >
              {s}
            </button>
          ))}
        <p>
          {answer &&
            (answer === q[1] ? "Correct. " + q[4] : "Try again. No XP lost.")}
        </p>
        <button
          onClick={() => {
            A("");
            N((n + 1) % 12);
          }}
        >
          Next challenge →
        </button>
      </section>
      <section>
        <h3>Mastery badges · {Object.keys(db.badges || {}).length}/12</h3>
        <small>First badge unlocks the Scholar blade in Character.</small>
        {badgeNames.map((b, i) => (
          <button
            key={b}
            className={"challenge " + (n === i ? "selected" : "")}
            onClick={() => {
              N(i);
              A("");
            }}
          >
            {db.badges?.[i] ? "✓ " : "◇ "}
            {b}
          </button>
        ))}
      </section>
    </div>
  );
}
export function BitBoard({ onCode }) {
  let [a, A] = useState("13"),
    [b, B] = useState("2"),
    [width, W] = useState("16"),
    [op, O] = useState("XOR"),
    [signed, S] = useState(false),
    [cursor, C] = useState(0),
    [playing, P] = useState(false);
  useEffect(() => {
    if (playing) {
      const t = setInterval(() => C((i) => i + 1), 180);
      return () => clearInterval(t);
    }
  }, [playing]);
  const fixed = width !== "Python",
    bits = fixed
      ? +width
      : Math.min(
          512,
          Math.max(
            8,
            Math.abs(Number(b)) < 256 ? Number(b) + 2 : 8,
            a.length * 4 + 2,
            b.length * 4 + 2,
          ),
        );
  useEffect(() => {
    if (cursor >= bits) P(false);
  }, [cursor, bits]);
  let x = 0n,
    y = 0n;
  try {
    x = BigInt(a);
    y = BigInt(b);
  } catch {}
  const wrap = (n) =>
    fixed ? (signed ? BigInt.asIntN(bits, n) : BigInt.asUintN(bits, n)) : n;
  x = wrap(x);
  const shifts = ["<<", ">>", "Set", "Clear", "Toggle", "Check"],
    invalid =
      shifts.includes(op) && (y < 0n || y >= BigInt(fixed ? bits : 256)),
    j = invalid ? 0n : y;
  const operations = {
    AND: x & y,
    OR: x | y,
    XOR: x ^ y,
    NOT: ~x,
    "<<": x << j,
    ">>": x >> j,
    Set: x | (1n << j),
    Clear: x & ~(1n << j),
    Toggle: x ^ (1n << j),
    Check: (x >> j) & 1n,
    "Ones complement": ~x,
    "Twos complement": -x,
    "Remove lowest": x & (x - 1n),
    "Extract lowest": x & -x,
    Population: BigInt(
      (fixed ? BigInt.asUintN(bits, x) : x < 0n ? -x : x)
        .toString(2)
        .replaceAll("0", "").length,
    ),
  };
  let z = wrap(operations[op]);
  function board(n, edit = false) {
    const v = BigInt.asUintN(bits, n);
    return (
      <>
        <div className="bits">
          {Array.from({ length: bits }, (_, i) => bits - i - 1).map((i) => (
            <button
              key={i}
              title={"Bit " + i}
              disabled={!edit}
              className={(v >> BigInt(i)) & 1n ? "selected" : ""}
              style={{ opacity: !edit && cursor && i >= cursor ? 0.28 : 1 }}
              onClick={() => A(String(wrap(x ^ (1n << BigInt(i)))))}
            >
              {String((v >> BigInt(i)) & 1n)}
            </button>
          ))}
        </div>
        <small>
          {String(n)} ·{" "}
          {fixed
            ? "0x" + v.toString(16)
            : n < 0n
              ? "-0x" + (-n).toString(16)
              : "0x" + n.toString(16)}
        </small>
      </>
    );
  }
  return (
    <>
      <div className="row flex-wrap">
        <select
          value={width}
          onChange={(e) => {
            W(e.target.value);
            C(0);
          }}
        >
          {[8, 16, 32, 64, "Python"].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            disabled={!fixed}
            checked={signed}
            onChange={() => S(!signed)}
          />{" "}
          Signed
        </label>
        <input
          aria-label="A decimal"
          value={a}
          onChange={(e) => {
            if (/^-?\d{0,120}$/.test(e.target.value)) A(e.target.value);
          }}
        />
        <select value={op} onChange={(e) => O(e.target.value)}>
          {Object.keys(operations).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <input
          aria-label="B decimal"
          value={b}
          onChange={(e) => {
            if (/^-?\d{0,120}$/.test(e.target.value)) B(e.target.value);
          }}
        />
      </div>
      <div className="operationGuide" role="status">
        <div>
          <strong>{op}</strong>{" "}
          {fixed && op === "Population"
            ? "Counts the 1 bits in the selected fixed-width representation."
            : bits[op]}
        </div>
      </div>
      {board(x, true)}
      {invalid ? (
        <p>Use a nonnegative position below {fixed ? bits : 256}.</p>
      ) : (
        <>
          <h3 className="mt-4">Result</h3>
          {board(z)}
          <div className="row flex-wrap my-3">
            <button
              onClick={() => {
                if (cursor >= bits) C(0);
                P(!playing);
              }}
            >
              {playing ? "Pause" : "Play bits"}
            </button>
            <button
              onClick={() => {
                P(false);
                C(Math.max(0, cursor - 1));
              }}
            >
              ←
            </button>
            <button
              onClick={() => {
                P(false);
                C(Math.min(bits, cursor + 1));
              }}
            >
              →
            </button>
            <button
              onClick={() => {
                P(false);
                C(0);
              }}
            >
              Reset
            </button>
            <button onClick={() => A(String(z))}>Apply to A</button>
          </div>
        </>
      )}
      <p>
        Fixed widths wrap and truncate. Python mode shows a finite low-bit
        window on an unbounded signed value. The board uses BigInt. Test Python
        expressions in the editor.
      </p>
    </>
  );
}
export const pairs = [
  [
    "Queue removal",
    "List",
    "deque",
    "list(range(n))",
    "deque(range(n))",
    "a.pop(0)",
    "a.popleft()",
    "O(n)",
    "O(1)",
  ],
  [
    "Membership",
    "List",
    "Set",
    "list(range(n))",
    "set(range(n))",
    "(n+i) in a",
    "(n+i) in a",
    "O(n)",
    "O(1) expected",
  ],
  [
    "Key lookup",
    "List",
    "Dictionary",
    "list(range(n))",
    "{k:k for k in range(n)}",
    "a.index(n-1-i)",
    "a[n-1-i]",
    "O(n)",
    "O(1) expected",
  ],
  [
    "Priority insert",
    "Sorted list",
    "Heap",
    "list(range(n))",
    "list(range(n))",
    "bisect.insort(a,-i)",
    "heapq.heappush(a,-i)",
    "O(n)",
    "O(log n)",
  ],
  [
    "Front insert",
    "Array",
    "Linked list",
    "list(range(n))",
    "linked(n)",
    "a.insert(0,-i)",
    "a=(-i,a)",
    "O(n)",
    "O(1)",
  ],
  [
    "Materialization",
    "List",
    "Generator",
    "[]",
    "iter(())",
    "a=[x*x for x in range(n)]",
    "a=(x*x for x in range(n))",
    "O(n)",
    "O(1) setup",
  ],
  [
    "Summation",
    "Recursive",
    "Iterative",
    "0",
    "0",
    "a=total(n)",
    "a=sum(range(n+1))",
    "O(n) stack",
    "O(1) space",
  ],
  [
    "Edge lookup",
    "Adjacency list",
    "Matrix",
    "[list(range(n)) for _ in range(n)]",
    "[[1]*n for _ in range(n)]",
    "(n-1) in a[i]",
    "a[i][n-1]",
    "O(degree)",
    "O(1)",
  ],
  [
    "Sorted inserts",
    "BST",
    "AVL",
    'Tree("BST")',
    'Tree("AVL")',
    "a.insert(i)",
    "a.insert(i)",
    "O(n) worst",
    "O(n) here · height recomputed",
  ],
];
export function compareCode(p, n) {
  return `n=${n}
def linked(n):
    head=None
    for i in reversed(range(n)): head=(i,head)
    return head
def total(n):
    return n+total(n-1) if n else 0
def measure(side):
    a = ${p[3]} if side==0 else ${p[4]}
    results = []
    elapsed = 0
    for i in range(min(n,32)):
        t = time.perf_counter()
        if side==0:
            ${p[5]}
        else:
            ${p[6]}
        elapsed += time.perf_counter()-t
        state = a.visual()['info'] if isinstance(a,Tree) else reprlib.repr(a)
        cells=[]
        if isinstance(a,Tree):
            diagram=a.visual()
        else:
            if isinstance(a,tuple):
                node=a
                while node and len(cells)<12:
                    cells.append(node[0])
                    node=node[1]
            elif isinstance(a,(list,set,deque,dict)):
                cells=list(itertools.islice(a,12))
                if cells and isinstance(cells[0],list):cells=cells[i%len(cells)][:12]
            elif isinstance(a,int):cells=[a]
            else:cells=['lazy']
            diagram=dict(cells=[dict(id=str(v),value=str(v)) for v in cells])
        results.append([round(elapsed*1000,5),sys.getsizeof(a),state,diagram])
    return results
_bench=[measure(0),measure(1)]
print("Operations per side",len(_bench[0]))`;
}
