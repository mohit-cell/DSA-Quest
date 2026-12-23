import { Boss } from "./RPG";
import { guides } from "./hints";
import React, { useEffect, useRef, useState } from "react";
import {
  Star,
  Bookmark,
  Play,
  Square,
  Pause,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import * as S from "./store";
import {
  db,
  active as p,
  mode,
  save,
  details,
  clock,
  record,
  win,
  rate,
  go,
  openQ,
} from "./store";
import { Player, Runner } from "./Trace";
const refs = {
  "Lists, slicing & tuples · amortized O(1) append":
    "a = [3,1,2]\na.append(4)\nprint(a[::-1], tuple(enumerate(a)))",
  "Dictionary & set · expected O(1) lookup":
    'd = {}\nfor x in "banana":\n    d[x] = d.get(x, 0)+1\nprint(d,set(d))',
  "Sorting · O(n log n) · use sorted to keep the original":
    'print(sorted(["tea","a","go"],key=lambda s:len(s)))',
  "Binary search · O(log n) on sorted lists":
    "from bisect import bisect_left, bisect_right\na=[1,3,3,7]\nprint(bisect_left(a,3),bisect_right(a,3))",
  "Priority queue · O(log n) push and pop":
    "import heapq\nh=[4,2,5]\nheapq.heapify(h)\nheapq.heappush(h,1)\nprint(heapq.heappop(h))",
  "Frequency map · Counter defaults to zero":
    'from collections import Counter\nprint(Counter("banana").most_common(2))',
  "Queue · deque avoids O(n) list.pop(0)":
    "from collections import deque\nq=deque([1,2])\nq.append(3)\nprint(q.popleft())",
  "Bitwise · mask to keep 32 bits": "n=9\nprint(bin(n),n&-n,(~n)&0xffffffff)",
  "Recursion · memoize hashable arguments":
    "from functools import cache\n@cache\ndef fib(n):\n    return n if n<2 else fib(n-1)+fib(n-2)\nprint(fib(20),fib.cache_info())",
  "Mutability mistake · repeated rows share references":
    "a=[[0]*3]*2\na[0][1]=9\nprint(a,[[0]*3 for _ in range(2)])",
  "Standard library · combinations and products":
    'import math,itertools,operator,re\nprint(list(itertools.combinations(range(3),2)), math.prod([2,3]),operator.xor(2,3),re.findall("[0-9]+","abc123"))',
};
export function Reference() {
  let [q, Q] = useState("");
  return (
    <>
      <input
        placeholder="Search Python examples"
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      {Object.entries(refs)
        .filter((a) => a.join().toLowerCase().includes(q.toLowerCase()))
        .map(([s, c]) => (
          <details key={s}>
            <summary>{s}</summary>
            <Runner code={c} />
          </details>
        ))}
    </>
  );
}
let monacoPromise;
function editorLib() {
  return (monacoPromise ??= new Promise((resolve, reject) => {
    let script = document.createElement("script"),
      w = window as any;
    script.src = "/vs/loader.js";
    script.onerror = reject;
    script.onload = () => {
      w.require.config({ paths: { vs: "/vs" } });
      w.require(["vs/editor/editor.main"], () => resolve(w.monaco), reject);
    };
    document.head.append(script);
  }));
}
export function Editor({ value, change, light, line = 0 }) {
  const [ready, Ready] = useState(false),
    marks = useRef<any>(null),
    handler = useRef(change);
  handler.current = change;
  const el = useRef(null),
    ed = useRef(null),
    [failed, F] = useState(false);
  useEffect(() => {
    let mounted = true;
    editorLib()
      .then((m) => {
        if (!mounted) return;
        if (!m.questCompletion) {
          m.questCompletion = m.languages.registerCompletionItemProvider(
            "python",
            {
              provideCompletionItems(model, pos) {
                const word = model.getWordUntilPosition(pos);
                return {
                  suggestions:
                    "class def return import from in for while if else elif break continue True False None self print range enumerate zip len reversed sorted min max sum list tuple dict set str int float bool map filter abs any all collections Counter deque defaultdict heapq heappush heappop bisect_left bisect_right cache lru_cache append extend pop sort join split"
                      .split(" ")
                      .map((label) => ({
                        label,
                        insertText: label,
                        kind: m.languages.CompletionItemKind.Keyword,
                        range: new m.Range(
                          pos.lineNumber,
                          word.startColumn,
                          pos.lineNumber,
                          word.endColumn,
                        ),
                      })),
                };
              },
            },
          );
        }
        const editor = (ed.current = m.editor.create(el.current, {
          language: "python",
          value,
          theme: light ? "vs" : "vs-dark",
          automaticLayout: true,
          fontSize: 14,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          tabSize: 4,
          autoIndent: "full",
          wordBasedSuggestions: "currentDocument",
          padding: { top: 14 },
        }));
        marks.current = editor.createDecorationsCollection();
        Ready(true);
        editor.onDidChangeModelContent(() =>
          handler.current(editor.getValue()),
        );
      })
      .catch(() => F(true));
    return () => {
      mounted = false;
      ed.current?.getModel()?.dispose();
      ed.current?.dispose();
    };
  }, [light]);
  useEffect(() => {
    if (ed.current && ed.current.getValue() !== value)
      ed.current.setValue(value);
  }, [value]);
  useEffect(() => {
    if (!ready || !ed.current?.getModel()) return;
    marks.current?.set(
      line
        ? [
            {
              range: {
                startLineNumber: line,
                endLineNumber: line,
                startColumn: 1,
                endColumn: 1,
              },
              options: { isWholeLine: true, className: "labLine" },
            },
          ]
        : [],
    );
    if (line) ed.current.revealLineInCenterIfOutsideViewport(line);
  }, [ready, line]);
  return failed ? (
    <textarea value={value} onChange={(e) => change(e.target.value)} />
  ) : (
    <div ref={el} style={{ height: 385, overflow: "hidden" }} />
  );
}
const fields = [
  "notes",
  "Approach",
  "Time complexity",
  "Space complexity",
  "Collection",
  "mistake",
  "Missed edge cases",
  "Time complexity mistakes",
  "Python mistakes",
  "Missed patterns",
  "Observations",
  "Lessons learned",
];
export default function Workspace() {
  const d = details(p),
    sandbox = p === db.sandbox,
    debug = mode === "Debugging",
    key = debug ? "debugDraft" : "draft";
  const starter = debug
    ? "class Solution:\n    def twoSum(self, nums, target):\n        seen = {}\n        for i,x in enumerate(nums):\n            seen[x] = i\n            if target-x in seen:\n                return [seen[target-x], i]"
    : d.code || "class Solution:\n    def solve(self, *args):\n        pass";
  const code = p[key] ?? starter,
    tests = p.cases ?? "[]";
  let [tab, T] = useState("Problem"),
    [elapsed, E] = useState(0),
    [pause, P] = useState(false),
    [hint, H] = useState(0),
    [result, R] = useState<any>(),
    [busy, B] = useState(false);
  const worker = useRef<Worker>(null),
    timer = useRef<any>(null);
  const expired = S.limit && elapsed >= S.limit;
  useEffect(() => {
    if (expired && worker.current) {
      stop();
      R({ status: "Session expired" });
    }
  }, [expired]);
  function stop() {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
    B(false);
  }
  useEffect(() => {
    if (!sandbox) {
      db.resume = p.id;
      save();
    }
    return stop;
  }, []);
  useEffect(() => {
    if (pause || expired) return;
    let t = setInterval(() => {
      if (!document.hidden || S.limit) {
        E((x) => x + 1);
        p.seconds = (p.seconds || 0) + 1;
        save();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [pause, expired]);
  function change(v) {
    p[key] = v;
    save();
  }
  function run(submit = false, trace = false) {
    if (busy || expired || pause) return;
    let cases;
    try {
      let custom = JSON.parse(tests);
      if (
        !Array.isArray(custom) ||
        custom.some(
          (t) => !Array.isArray(t) || t.length !== 2 || !Array.isArray(t[0]),
        )
      )
        throw Error("Expected [[arguments, expected], …]");
      cases = [...(d.tests || []), ...custom];
      if (submit && !cases.length)
        throw Error("Add expected tests before submitting.");
    } catch (e) {
      R({ status: String(e) });
      return;
    }
    B(true);
    R({ status: "Starting Python…" });
    let w = (worker.current = new Worker("/engine.js"));
    function finish(data) {
      stop();
      R({ ...data, code });
      if (submit) {
        let event = {
          code,
          elapsed,
          ms: data.ms,
          results: data.results,
          output: data.output,
        };
        if (data.status === "Accepted — Local Tests") {
          win(p, data.status, event);
          P(true);
        } else {
          record(p, data.status, event);
          if (mode == "Survival") {
            S.resetChain();
            P(true);
          }
        }
      } else if (!sandbox) record(p, "Run · " + data.status, { elapsed });
    }
    w.onerror = (e) => finish({ status: "Runtime Error", output: e.message });
    timer.current = setTimeout(
      () => finish({ status: "Python startup timeout" }),
      30000,
    );
    w.onmessage = ({ data }) => {
      if (data.start) {
        R({ status: "Running…" });
        clearTimeout(timer.current);
        timer.current = setTimeout(
          () => finish({ status: "Time Limit Exceeded", ms: 5000 }),
          5000,
        );
      } else finish(data);
    };
    w.postMessage({
      code,
      tests: cases,
      trace,
      design: d.design,
      slug: p.diff === "Custom" ? "" : S.slug(p),
      method: d.code?.match(/class Solution:\s*def (\w+)/)?.[1],
    });
  }
  useEffect(() => {
    function handle(e) {
      if (e.key == "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        run(e.shiftKey && !sandbox);
      }
    }
    window.addEventListener("keydown", handle, true);
    return () => window.removeEventListener("keydown", handle, true);
  });
  const guide = guides[S.slug(p)] || guides[p.topic];
  const [body, extraQuestion] = d.body?.split(/follow[ -]?up\s*:/i) || [];
  const follow = db.list.find((q) => q.id === p.id + "F");
  const next = db.list.find(
    (q) =>
      !q.won &&
      details(q).tests?.length &&
      S.difficulty(q) === Math.min(2, S.chain),
  );
  const blind = ["Interview", "Mystery"].includes(mode);
  return (
    <>
      <div className="row flex-wrap mb-4">
        <button
          onClick={() =>
            go(
              mode === "Boss Battle"
                ? "Boss Battle"
                : sandbox
                  ? "Game Modes"
                  : "Problems",
            )
          }
        >
          ← Back
        </button>
        <b className="mint">{mode}</b>
        <b>{clock(S.limit ? S.limit - elapsed : elapsed)}</b>
        <button aria-label="Pause or resume" onClick={() => P(!pause)}>
          {pause ? <Play /> : <Pause />}
        </button>
        {!!expired && (
          <button
            onClick={() => {
              S.untimed();
            }}
          >
            Time up · Continue untimed
          </button>
        )}
        {mode == "Survival" && (
          <button disabled={!next || !p.won} onClick={() => openQ(next, mode)}>
            Next · {S.chain} streak
          </button>
        )}
        {!sandbox &&
          ["favorite", "bookmark"].map((f, i) => (
            <button
              key={f}
              aria-label={f}
              className={p[f] ? "gold" : ""}
              onClick={() => {
                p[f] = !p[f];
                save();
              }}
            >
              {i ? <Bookmark /> : <Star />}
            </button>
          ))}
      </div>
      {mode === "Boss Battle" && <Boss topic={p.topic} paused={busy} compact />}
      <div className="workspace">
        <section>
          <h2>{p.name}</h2>
          {mode === "Speed Run" && (
            <p>
              Personal best ·{" "}
              {db.log.some(
                (e) => e.id === p.id && e.status.startsWith("Accepted —"),
              )
                ? clock(
                    Math.min(
                      ...db.log
                        .filter(
                          (e) =>
                            e.id === p.id && e.status.startsWith("Accepted —"),
                        )
                        .map((e) => e.elapsed),
                    ),
                  )
                : "No timed pass yet"}
            </p>
          )}
          {!sandbox && (
            <div className="row my-3">
              <span className={p.diff}>{p.diff}</span>
              {p.status}
              {/^https?:/.test(p.url) && (
                <a target="_blank" rel="noreferrer" href={p.url}>
                  LeetCode ↗
                </a>
              )}
            </div>
          )}
          <div className="row flex-wrap my-3">
            {(sandbox
              ? ["Problem", "Reference"]
              : [
                  "Problem",
                  "Tests",
                  "Journal",
                  "History",
                  ...(!blind ? ["Reference"] : []),
                ]
            ).map((t) => (
              <button
                className={t == tab ? "selected" : ""}
                onClick={() => T(t)}
                key={t}
              >
                {t}
              </button>
            ))}
          </div>
          {tab == "Problem" && (
            <>
              {sandbox ? (
                <p>
                  Write a script and run it to see standard output. Wrap your
                  logic in a function for tracing.
                </p>
              ) : (
                <>
                  <p className="whitespace-pre-wrap">
                    {body ||
                      p.body ||
                      (p.diff == "Custom"
                        ? "Variation of " +
                          db.list.find((q) => q.id === p.id.slice(0, -1))
                            ?.name +
                          ". Use the base link for context. Define your own signature and tests."
                        : "Open the linked problem for its full specification. Define your signature and tests here.")}
                  </p>
                  {!blind && (
                    <>
                      <button
                        onClick={() => {
                          p.hint = true;
                          H(hint + 1);
                          save();
                        }}
                        disabled={hint >= 3}
                      >
                        Reveal hint {Math.min(3, hint + 1)}
                      </button>
                      {hint > 0 && (
                        <p>
                          Walk through the smallest valid input. What must hold
                          after each step?
                        </p>
                      )}
                      {hint > 1 && (
                        <p>
                          {guide?.[0] ||
                            "Explore " +
                              (d.tags?.join(" or ") || p.topic) +
                              ". Which operations dominate your running time?"}
                        </p>
                      )}
                      {hint > 2 && (
                        <p>
                          {guide?.[1] ||
                            "Compare a direct simulation with a version that stores intermediate results. Try the visual lab for " +
                              p.topic +
                              "."}
                        </p>
                      )}
                      <button
                        onClick={() => {
                          p.hint = true;
                          db.lab = p.topic;
                          db.labName = p.name;
                          db.labId = p.id;
                          save();
                          go("Visualizations");
                        }}
                      >
                        Unlock visual lab
                      </button>
                    </>
                  )}
                  <details>
                    <summary>Follow-up</summary>
                    {follow?.name ||
                      extraQuestion ||
                      "Can you reduce auxiliary space? Explain the trade-off and justify correctness."}
                  </details>
                  <details>
                    <summary>Record LeetCode result manually</summary>
                    <button
                      disabled={!!expired}
                      onClick={() => win(p, "Accepted · self-reported")}
                    >
                      Accepted
                    </button>
                    <button onClick={() => record(p, "Failed · self-reported")}>
                      Failed
                    </button>
                  </details>
                </>
              )}
            </>
          )}
          {tab == "Tests" && (
            <>
              <p>Built-in examples · {d.tests?.length || 0}</p>
              <pre>{JSON.stringify(d.tests || [])}</pre>
              <p>
                Custom JSON pairs of argument list and expected result. Example
                for Two Sum
              </p>
              <pre>[[[[3,3],6],[0,1]]]</pre>
              <textarea
                value={tests}
                onChange={(e) => {
                  p.cases = e.target.value;
                  save();
                }}
              />
            </>
          )}
          {tab == "Journal" &&
            fields.map((f) => (
              <label key={f}>
                {f == "mistake" ? "Incorrect approaches" : f}
                <textarea
                  value={p[f] || ""}
                  onChange={(e) => {
                    p[f] = e.target.value;
                    save();
                  }}
                />
              </label>
            ))}
          {tab == "History" && (
            <>
              <p>Runs and submissions</p>
              {db.log
                .filter((e) => e.id == p.id)
                .map((e, i) => (
                  <details key={i}>
                    <summary>
                      {e.date} · {e.status}
                    </summary>
                    <pre>
                      {e.code}
                      {e.output}
                      {JSON.stringify(e.results)}
                    </pre>
                  </details>
                ))}
            </>
          )}
          {tab == "Reference" && <Reference />}
          {p.won && (
            <>
              <h3 className="mt-4">Understanding · review {p.due}</h3>
              {[
                "Couldn't solve",
                "Solved with hints",
                "Solved independently",
                "Fully mastered",
              ].map((s, i) => (
                <button
                  key={s}
                  className={p.rating === i ? "selected" : ""}
                  onClick={() => rate(p, i)}
                >
                  {s}
                </button>
              ))}
            </>
          )}
        </section>
        <section>
          <div className="row mb-3">
            <b>Python 3</b>
            <button
              className="ml-auto"
              onClick={() => {
                if (confirm("Reset draft?")) change(starter);
              }}
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>
          <Editor value={code} change={change} light={db.light} />
          <div className="row flex-wrap my-3">
            {busy ? (
              <button
                onClick={() => {
                  stop();
                  R({ status: "Stopped" });
                }}
              >
                <Square /> Stop execution
              </button>
            ) : (
              <>
                <button
                  disabled={pause || !!expired}
                  onClick={() => run()}
                  title="Ctrl / ⌘ Enter"
                >
                  Run Code
                </button>
                <button
                  disabled={pause || !!expired}
                  onClick={() => run(false, true)}
                >
                  Trace
                </button>
                {!sandbox && (
                  <button
                    className="primary"
                    disabled={pause || !!expired}
                    title="Ctrl / ⌘ Shift Enter"
                    onClick={() => run(true)}
                  >
                    Submit Solution
                  </button>
                )}
              </>
            )}
          </div>
          <small>
            Console · local Python · 5s limit · {d.tests?.length || 0} built-in
            tests
          </small>
          {result && (
            <>
              <h3
                className={
                  result.status.startsWith("Accepted") ? "mint" : "gold"
                }
              >
                {result.status} {result.ms != null && result.ms + " ms"}
              </h3>
              {result.output && <pre>{result.output}</pre>}
              {result.results?.map((r, i) => (
                <pre key={i}>
                  {r.passed ? "✓" : "×"} Input {JSON.stringify(r.input)}
                  　Expected {JSON.stringify(r.expected)}　Actual{" "}
                  {JSON.stringify(r.actual)}
                </pre>
              ))}
              {result.frames?.length > 0 && (
                <Player frames={result.frames} code={result.code} />
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
