export const guides = {
  Arrays: [
    "Write down which entries must survive an update.",
    "Compare a copied array with an in-place scan that tracks a boundary.",
  ],
  Hashing: [
    "What information about earlier elements would let you answer a query immediately?",
    "Compare a set of seen keys with a dictionary mapping keys to positions or counts.",
  ],
  "Two pointers": [
    "Which endpoint can safely be discarded after a comparison?",
    "Consider converging endpoints and a separate read/write pair.",
  ],
  "Sliding window": [
    "Describe when a contiguous segment becomes invalid.",
    "Track only what changes as one element enters or leaves.",
  ],
  "Binary search": [
    "Identify a yes/no predicate with a single transition.",
    "Try keeping a half-open interval and prove it shrinks. Compare bisect_left and bisect_right.",
  ],
  "Linked lists": [
    "Draw the next references before and after one update.",
    "Save the successor before rewiring. Compare a sentinel node with special handling for the head.",
  ],
  Stacks: [
    "Which unresolved item must be revisited first?",
    "Use a list with append and pop. Consider storing positions instead of values.",
  ],
  "Binary trees": [
    "What should an empty subtree return?",
    "Compare an explicit stack with returning information from each child.",
  ],
  Backtracking: [
    "List the legal choices for one partial answer.",
    "Choose, recurse and undo. Snapshot completed paths with path.copy().",
  ],
  "Graph BFS and DFS": [
    "Define a vertex and one legal transition.",
    "Compare a deque frontier with a recursive visit. Mark before adding neighbors.",
  ],
  "1D dynamic programming": [
    "Write a state for the answer up through index i.",
    "Compare a cached function with an iterative table. Check which previous states remain necessary.",
  ],
  "Heaps and priority queues": [
    "Which element should be immediately accessible?",
    "Compare sorting all values with keeping a heap of only the best candidates.",
  ],
  "Bit manipulation and mathematics": [
    "Write tiny inputs in binary and look at each bit independently.",
    "Try a one-bit mask and decide whether Python needs an explicit width.",
  ],
  "two-sum": [
    "Fix one index. What value must its partner have?",
    "Compare checking every pair with remembering values you have already passed. Avoid reusing the current index.",
  ],
  "best-time-to-buy-and-sell-stock-ii": [
    "Compare holding through a rising run with trading each adjacent pair.",
    "Split the price curve into daily changes. Which changes are worth taking? Compare a two-state model for holding and not holding.",
  ],
  "rotate-array": [
    "Where does the original element at index i end up after k steps?",
    "Reduce k by the length. Compare slicing with reversing contiguous blocks.",
  ],
};
