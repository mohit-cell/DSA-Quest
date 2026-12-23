export function cost(kind, op) {
  const o = op.toLowerCase();
  let best = "O(1)",
    average = "O(1)",
    worst = "O(1)",
    space = "O(1)",
    why = "A single slot or endpoint is accessed.",
    amortized = "—";
  function bounds(avg, w = avg, s = "O(1)", reason = "", b = "O(1)") {
    average = avg;
    worst = w;
    space = s;
    why = reason;
    best = b;
  }
  const linear = (why, copy = false) =>
    bounds("O(n)", "O(n)", copy ? "O(n)" : "O(1)", why);
  if (o === "merge" && kind.includes("linked"))
    bounds(
      "O(n log n)",
      undefined,
      "O(n)",
      "The teaching implementation sorts references before reconnecting them.",
      "O(n)",
    );
  else if (o === "cycle" && kind.includes("linked"))
    bounds(
      "O(1)",
      undefined,
      "O(1)",
      "The teaching chain keeps direct index access to nodes.",
    );
  else if (o === "median")
    bounds(
      "O(n log n)",
      undefined,
      "O(n)",
      "Maintain two heaps across the stream.",
      "O(n log n)",
    );
  else if (o === "merge k")
    bounds(
      "O(n log k)",
      undefined,
      "O(n + k)",
      "A heap tracks the next candidate per input list. This example materializes the output.",
    );
  else if (o === "hash" || o === "hashable")
    bounds(
      "O(n)",
      undefined,
      "O(1)",
      "A successful tuple hash visits every item, assuming constant-time item hashes.",
      "O(n)",
    );
  else if (o === "bfs" && kind !== "Graph")
    bounds(
      "O(V + E)",
      undefined,
      "O(V)",
      "Queue traversal of the example tree.",
      "O(V + E)",
    );
  else if (/balanced|postfix|window maximum|next greater/.test(o))
    bounds(
      "O(n)",
      undefined,
      "O(n)",
      "Each item enters and leaves the structure at most once.",
      "O(n)",
    );
  else if (kind === "Deque" && o === "append")
    bounds("O(1)", undefined, "O(1)", "Only the endpoint block changes.");
  else if (kind === "List" && o === "pop")
    bounds(
      "O(1)",
      "O(n)",
      "O(1)",
      "An end pop may occasionally shrink the array. Interior pops also shift references.",
    );
  else if (kind === "List" && o === "clear")
    bounds("O(n)", undefined, "O(1)", "Release each reference.", "O(n)");
  else if (kind === "List" && o === "reverse")
    bounds(
      "O(n)",
      undefined,
      "O(1)",
      "Swap opposite references in place.",
      "O(n)",
    );
  else if (kind === "List" && o === "remove")
    bounds(
      "O(n)",
      undefined,
      "O(1)",
      "Search for the first equal element then shift later references.",
      "O(n)",
    );
  else if (kind === "List" && o === "insert")
    bounds(
      "O(n)",
      undefined,
      "O(1)",
      "Insertion near the front shifts later references. Storage growth can allocate a new buffer.",
    );
  else if (kind === "List" && o === "alias")
    bounds(
      "O(1)",
      "O(n)",
      "O(1)",
      "Alias binding is constant time. The appended item may trigger list growth.",
    );
  else if (kind === "Memory" && o === "deep")
    bounds(
      "O(V + E)",
      undefined,
      "O(V)",
      "Copy reachable containers with a memo of visited identities.",
      "O(V + E)",
    );
  else if (kind === "Memory" && o === "collect")
    bounds(
      "runtime dependent",
      undefined,
      "runtime dependent",
      "Collection depends on the entire tracked heap.",
      "—",
    );
  else if (kind === "Bits")
    bounds(
      "O(w)",
      undefined,
      "O(w)",
      "w is the number of digits in the Python integer including any left-shift growth.",
    );
  else if (/Binary tree|N-ary tree/.test(kind))
    bounds(
      /add|search/.test(o) ? "O(1)" : "O(n)",
      o === "delete" ? "O(n²)" : "O(n)",
      "O(n)",
      "This representation indexes parents in a dictionary. Subtree deletion can scan the child lists repeatedly.",
    );
  else if (o.includes("rotate ") && kind === "BST")
    bounds(
      "O(1)",
      undefined,
      "O(1)",
      "A root rotation redirects a constant number of links.",
    );
  else if (kind === "Graph") {
    if (["bfs", "dfs", "topological", "cycle", "components", "scc"].includes(o))
      bounds(
        o === "scc" ? "O(V² + E)" : "O(V + E)",
        undefined,
        "O(V + E)",
        "Traversal scans reachable edges. SCC here scans for predecessors.",
      );
    else if (["dijkstra", "prim", "kruskal"].includes(o))
      bounds(
        "O((V + E) log(V + E))",
        undefined,
        "O(V + E)",
        "Heap operations or sorting order the edges.",
      );
    else if (o === "floyd-warshall")
      bounds(
        "O(V³)",
        undefined,
        "O(V²)",
        "Every vertex is considered as an intermediate.",
        "O(V³)",
      );
    else if (o === "bellman-ford")
      bounds("O(VE)", undefined, "O(V + E)", "Relax edges up to V times.");
    else if (o === "random")
      bounds("O(V²)", undefined, "O(V + E)", "Test each vertex pair.", "O(V²)");
    else if (o === "delete vertex")
      linear("Remove incoming edges by scanning vertices.");
    else bounds("O(1)", "O(V)", "O(1)", "Hash-based adjacency lookup.");
  } else if (/heap|Priority/.test(kind)) {
    if (o === "heapify") linear("Most nodes are close to the leaves.");
    else if (
      o.includes("largest") ||
      o.includes("smallest") ||
      o.includes("top k")
    )
      bounds("O(n log k)", undefined, "O(k)", "Keep k candidates.");
    else
      bounds(
        "O(log n)",
        undefined,
        "O(1)",
        "Sifting follows a root-to-leaf path. Array growth can occasionally add a linear copy.",
      );
  } else if (/linked/.test(kind))
    linear(
      "The teaching implementation scans nodes or rebuilds links after editing.",
      true,
    );
  else if (/Trie/.test(kind))
    bounds(
      "O(m)",
      /wildcard|autocomplete/.test(o) ? "O(nodes)" : "O(m)",
      "O(m + output)",
      "m is the number of characters. Branching can visit every node.",
    );
  else if (/Segment|Fenwick/.test(kind))
    bounds(
      "O(log n)",
      undefined,
      "O(1)",
      "An index moves across powers of two.",
    );
  else if (/BST|AVL|Red-black|tree/.test(kind)) {
    if (/order|level/.test(o))
      linear("Visit each node. Traversal stores the result.", true);
    else if (kind === "AVL" && /insert|delete|modify/.test(o))
      linear("This implementation recomputes subtree heights.", true);
    else if (kind === "Red-black" && /delete|modify/.test(o))
      bounds("O(n log n)", undefined, "O(n)", "Deletion rebuilds the tree.");
    else
      bounds(
        "O(log n)",
        /BST|Binary|N-ary/.test(kind) ? "O(n)" : "O(log n)",
        "O(h)",
        "Ordered tree operations descend a path of height h. Unordered subtree edits may scan the tree.",
      );
  } else if (kind === "Union-Find") {
    bounds(
      "O(α(n))",
      "O(log n)",
      "O(log n)",
      "Rank or size plus path compression. Plain linking can take linear time.",
    );
    amortized = "O(α(n))";
  } else if (
    /Dictionary|Hash table|Counter|Set|Frozenset|OrderedDict|defaultdict/.test(
      kind,
    )
  ) {
    if (
      /iterate|group|resize|union|symmetric|intersection|difference|count|most_common|subset|superset|grow/.test(
        o,
      )
    )
      bounds(
        "O(n + m)",
        "O((n + m)²)",
        "O(n + m)",
        "Bulk operation over input keys. Adversarial collisions can force repeated probes.",
      );
    else
      bounds(
        "O(1)",
        "O(n)",
        "O(1)",
        "Expected short probes. Collisions or table growth can require a scan.",
      );
  } else if (kind === "ChainMap")
    linear("A missing key can require checking every mapping.");
  else if (kind === "Recursion") {
    if (o === "fibonacci")
      bounds(
        "O(2ⁿ)",
        undefined,
        "O(n)",
        "Repeated recursive branches recompute the same values.",
      );
    else if (o === "binary search")
      bounds("O(log n)", undefined, "O(log n)", "The remaining range halves.");
    else if (o === "backtracking")
      bounds("O(n·2ⁿ)", undefined, "O(n)", "All subsets are printed.");
    else linear("One frame per recursive level or cached subproblem.", true);
  } else if (o === "sort")
    bounds(
      "O(n log n)",
      undefined,
      "O(n)",
      "Timsort can use existing runs.",
      "O(n)",
    );
  else if (o === "append" || (o === "push" && kind === "Stack")) {
    bounds(
      "O(1)",
      "O(n)",
      "O(1)",
      "List growth occasionally reallocates storage.",
    );
    amortized = "O(1)";
  } else if (kind === "String" && o !== "index")
    bounds(
      "O(n + m)",
      o === "rabin-karp" ? "O(nm)" : "O(n + m)",
      "O(n + m)",
      "Processing the text and pattern can scan both inputs.",
    );
  else if (
    /extend|insert|remove|slice|copy|reverse|clear|rotate|exhaust|eager|join|nested|unpack|concatenate|window|balanced|postfix|greater|bfs|collect|deep|shallow|compare/.test(
      o,
    )
  )
    linear("Work scales with moved, visited or copied elements.", true);
  if (kind === "List" && ["append", "alias", "pop"].includes(o))
    amortized = "O(1)";
  if (o === "dfs" && kind === "Graph") space = "O(V + E)";
  if (
    (kind === "Frozenset" && ["add", "discard", "pop", "remove"].includes(o)) ||
    (kind === "Tuple" && o === "assign") ||
    (kind === "String" && o === "assign")
  )
    return {
      best: "—",
      average: "—",
      worst: "—",
      space: "—",
      amortized: "—",
      why: "Mutation is unsupported and raises an exception.",
    };
  return { best, average, worst, space, amortized, why };
}
