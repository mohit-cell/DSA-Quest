const sequence = {
  Index:
    "Reads the last item without removing it. Index −1 counts from the end. An empty sequence raises IndexError.",
  Slice:
    "Takes items at indices 1 through 3, stopping before index 4. Shorter sequences give a shorter slice.",
  Unpack:
    "Binds the first item to first and collects the remaining items in a new list called rest. An empty sequence raises ValueError.",
};
const pop =
  "Removes and returns the rightmost item. An empty container raises IndexError.";
const front =
  "Removes and returns the leftmost item, the oldest one in this queue. An empty queue raises IndexError.";
const bfs =
  "Visits the example tree level by level. Each step removes the oldest vertex from the left and adds its children on the right.";
const sets = {
  Contains:
    "Returns True if 2 belongs to the set. Membership checks leave the set unchanged.",
  Union: "Returns a new set with every distinct element from either input.",
  Intersection:
    "Returns a new set containing only the elements shared by both inputs.",
  Difference:
    "Returns a new set of elements in a that are missing from b. Swapping the inputs changes which side you keep.",
  Symmetric:
    "Returns a new set of elements found in exactly one input. Shared elements drop out.",
  Subset:
    "Returns True if every element of a also belongs to b. Equal sets qualify.",
  Superset:
    "Returns True if a contains every element of b. Equal sets qualify.",
  Collision:
    "Combines a with two unequal keys that share a hash. Both survive because Python also checks equality.",
  Grow: "Replaces a with its union with the integers 0 through 17. Existing values appear only once.",
};
const frozen =
  "A frozenset cannot change after creation. This method raises AttributeError. ";
const record = {
  Field: "Reads and prints the value of the field named x.",
  Index:
    "This dataclass has no positional lookup. Accessing a[0] raises TypeError. Use a.x to read the field.",
  Replace:
    "Creates a new record with x set to 8 and the other fields copied, then points a to it. The original record stays unchanged.",
};
function heap(root: string) {
  return {
    heapify:
      "Rearranges items in place so each parent has priority over its children. The root holds the " +
      root +
      " item.",
    heappush:
      "Adds an item and moves it up past lower-priority parents until the " +
      root +
      " item is at the root.",
    heappop:
      "Removes and returns the " +
      root +
      " item, then restores heap order. An empty heap raises IndexError.",
    heapreplace:
      "Returns the old " +
      root +
      " item and puts the new item into the heap. Size stays constant. An empty heap raises IndexError.",
    heappushpop:
      "Considers the new item alongside the heap and returns the " +
      root +
      " item. The new item can come straight back out, even on an empty heap.",
    nlargest:
      "Returns the two largest entries in descending order without removing them.",
    nsmallest:
      "Returns the two smallest entries in ascending order without removing them.",
  };
}
const links = {
  Insert:
    "Places a new node holding 3 at index 1 and reconnects the links around it.",
  Delete:
    "Unlinks the node at index 1 and returns its value. An invalid index raises IndexError.",
  Search:
    "Checks nodes in order and returns the first index containing 6, or −1 if absent.",
  Reverse:
    "Reverses the node order and rebuilds the links. The old tail becomes the head.",
  Merge:
    "Adds nodes for 1, 5 and 9, sorts all nodes by value and reconnects them.",
  Cycle:
    "Points the tail back to the node at index 1. Following next repeatedly now loops.",
  "Floyd / middle":
    "Moves one pointer one step and another two steps. If they meet, there is a cycle. Otherwise the slower pointer reaches the middle.",
  "Nth from end":
    "Index −2 selects the second node from the end. This removes it and reconnects the list. Fewer than two nodes raises IndexError.",
};
const walks = {
  Preorder:
    "Lists each node before visiting its children, starting with the root.",
  Inorder:
    "Visits the left subtree, the node, then the right subtree. In a search tree this lists keys in sorted order.",
  Postorder: "Lists each node after all its children. The root comes last.",
  Level:
    "Uses a queue to list nodes one level at a time, starting at the root.",
};
const branches = {
  ...walks,
  Add: "Adds 5 as a child of 2. A duplicate value or a full parent raises ValueError.",
  Delete:
    "Removes node 4 and every descendant below it. A missing node raises KeyError.",
  Search:
    "Checks whether 3 is a registered node, including leaves. Prints True or False.",
  Modify:
    "Renames node 4 to 7 while keeping its links. An existing 7 raises ValueError.",
};
const tree = {
  ...walks,
  Insert:
    "Follows smaller keys left and larger keys right to place 1 in search order.",
  Delete:
    "Removes 4. If it has two children, its successor from the right subtree takes its place.",
  Search:
    "Compares 6 with each key to choose left or right. Returns True on a match and False at a missing branch.",
  Modify:
    "Deletes 6 and inserts 7 so the new key lands in the correct position.",
  LCA: "Finds the lowest common ancestor of 2 and 6 by following their shared search path until it splits or reaches either key.",
};
const range = {
  Update:
    "Sets the item at zero-based index 2 to 5 and adjusts all affected sums by the change in value.",
  Prefix:
    "Returns the sum of the first four values. The endpoint 4 is excluded.",
  Range:
    "Adds stored blocks covering indices 2 through 5. The right endpoint 6 is excluded.",
};
const next =
  "Returns the next value and advances once. After the last value, next() raises StopIteration.";
const exhaust =
  "Collects all remaining values into a list and consumes them. Running this again produces an empty list.";
export const bits: Record<string, string> = {
  AND: "Keeps a 1 only where both inputs have a 1. Use this to isolate selected bits.",
  OR: "Sets a bit to 1 wherever either input has a 1.",
  XOR: "Sets a bit to 1 wherever the inputs differ. A 1 in the second input flips the corresponding bit.",
  NOT: "Flips every bit. For a Python integer, ~x equals −x − 1.",
  Population: "Counts the 1 bits in the absolute value of x.",
  "<<": "Shifts left by B places, multiplying by 2 to the power B before any width limit.",
  ">>": "Shifts right by B places, rounding division by 2 to the power B down.",
  Set: "Turns bit B on. Position 0 is the rightmost bit.",
  Clear: "Turns bit B off, counting from zero on the right.",
  Toggle: "Flips bit B between 0 and 1 without changing the other bits.",
  Check: "Reads bit B as 0 or 1, counting from zero on the right.",
  "Ones complement": "Flips all bits, exchanging zeros and ones.",
  "Twos complement":
    "Flips the bits and adds 1 to negate the value within the selected width.",
  "Remove lowest": "Clears the rightmost 1 bit. Zero stays zero.",
  "Extract lowest":
    "Isolates the rightmost 1 bit, leaving every other bit zero.",
};
export const guide: Record<string, Record<string, string>> = {
  List: {
    ...sequence,
    append:
      "Adds one item to the end of the list. The list changes in place and append returns None.",
    extend:
      "Adds each item from the iterable to the end of the list. Here 4 and 6 become separate items.",
    insert:
      "Places 7 before the item at index 1. Later items shift one position to the right.",
    pop: "Removes and returns the last item by default. Pass an index to remove a different item. An invalid index or empty list raises IndexError.",
    remove:
      "Deletes the first item equal to 3. If there is no match, Python raises ValueError.",
    reverse: "Reverses the list in place and returns None.",
    sort: "Orders the list in place from smallest to largest and returns None. Equal items keep their relative order.",
    clear:
      "Removes every item in place. Other names for the same list also see an empty list.",
    Assign:
      "Replaces the second item with 42. If index 1 is missing, Python raises IndexError.",
    Copy: "Makes a shallow copy in b. Each list has its own outer container, but both share any nested objects.",
    Alias:
      "Makes b refer to the same list as a. Appending 7 through b changes what you see through a too.",
  },
  Tuple: {
    ...sequence,
    Assign:
      "Replacing the second item raises TypeError because tuple positions are fixed after creation.",
    Pack: "Groups the three numbers into a new tuple and assigns it to a.",
    Nest: "Creates a pair containing the entire previous tuple and the tuple (2, 3).",
    "Mutate inside":
      "Appends 7 to the list stored at index 2. The tuple still references the same list, whose contents can change.",
    Hash: "Computes a hash only if every item is hashable. The example contains a list, so hash(a) raises TypeError.",
    Hashable:
      "Builds a tuple of integers and prints its hash. This tuple can serve as a dictionary key.",
    Concatenate:
      "Builds a new tuple ending in 6 and assigns it to a. The comma makes (6,) a one-item tuple.",
    Compare:
      "Copies the tuple’s items into a list, appends 5 to that list and prints both. The tuple keeps its original length.",
  },
  Stack: {
    Push: "Adds 6 to the top of the stack. It will be the next item popped.",
    Pop: "Removes and returns the most recently pushed item. An empty stack raises IndexError.",
    Peek: "Reads the top item without removing it. An empty stack raises IndexError.",
    Empty: "Prints True when the stack contains no items.",
    Size: "Prints the current number of items.",
    "Use deque":
      "Copies the stack into a deque in the same order. The right end remains the top.",
    "Balanced brackets":
      "Pushes opening brackets and checks each closing bracket against the top. A mismatch raises AssertionError. An empty stack at the end means all pairs matched.",
    "Postfix expression":
      "Pushes numbers and combines the top two for each operator. Here 5 and 2 add to 7, then multiplying by 3 gives 21.",
    "Next greater":
      "Keeps indices waiting for a larger value. Each larger value resolves earlier indices, with −1 left for any that never find a match.",
  },
  Queue: {
    Enqueue: "Adds 6 at the back, behind all items already waiting.",
    Dequeue: front,
    BFS: bfs,
  },
  Deque: {
    append: "Adds 6 at the right end.",
    appendleft: "Adds 7 at the left end.",
    pop,
    popleft:
      "Removes and returns the leftmost item. An empty deque raises IndexError.",
    rotate:
      "Moves the last two items around to the front. Negative steps rotate left.",
    extend: "Adds 4 then 7 on the right, preserving their order.",
    extendleft:
      "Adds 4 then 7 on the left. Each goes in front, so the result starts with 7, 4.",
    Bounded:
      "Creates a deque holding at most four items. Appending to a full deque drops an item from the opposite end.",
    BFS: bfs,
    "Window maximum":
      "Keeps candidate indices in decreasing order of value. Old indices expire at the front, where the current maximum is found.",
  },
  String: {
    Index: sequence.Index,
    Slice: sequence.Slice,
    Assign:
      "Strings are immutable. Assigning to an individual character raises TypeError.",
    Concat: "Builds a new string with ! at the end and assigns it to a.",
    Copy: "Takes the entire string into b. Python may reuse the original object because strings cannot change.",
    Compare:
      "Tests whether the text equals banana exactly, including case and extra characters.",
    Encode:
      "Converts the text to UTF-8 bytes and prints them. One character can occupy several bytes.",
    Decode:
      "Encodes the text to bytes and decodes them back into a string using UTF-8.",
    Frequency:
      "Counts how many times each character occurs and prints the Counter.",
    Palindrome:
      "Compares the text with its reverse. True means it reads the same in both directions.",
    Anagram:
      "Checks whether the two strings have identical character counts, regardless of order.",
    Prefix: "Returns True if the text starts with ban.",
    Join: "Uppercases each character and joins the pieces with an empty separator into a new string.",
    Window:
      "Tracks the longest substring without repeated characters by moving the left boundary past each repeated character’s previous position.",
    KMP: "Uses a table of matching prefixes to resume after mismatches and prints every starting index of ana, including overlaps.",
    "Rabin-Karp":
      "Slides a rolling hash across the text. When hashes match, it checks the actual characters before printing the match position.",
    "Z algorithm":
      "Prefixes the text with ana# and prints how many characters at each later position match the start of this combined string.",
  },
  Dictionary: {
    Insert: "Stores 3 under green, replacing the old value if the key exists.",
    Lookup: "Returns the value under red. A missing key raises KeyError.",
    Delete: "Removes the blue entry. A missing key raises KeyError.",
    get: "Returns the value under green or 0 if missing. This leaves the dictionary unchanged.",
    setdefault:
      "Returns the value under gold. If absent, inserts 1 and returns it.",
    update:
      "Writes both key-value pairs into the dictionary, overwriting matching entries and leaving other keys alone.",
    pop: "Removes red and returns its value. A missing key raises KeyError unless you supply a default.",
    Iterate:
      "Loops through key-value pairs in insertion order and prints each pair.",
    Collision:
      "Stores unequal keys with identical hashes. Equality checks keep their values separate.",
  },
  "Hash table": {
    Collision:
      "Inserts another key with the same hash and probes for a free slot.",
    Lookup: "Probes for key B and returns its value, or None if missing.",
    Delete:
      "Removes key A and marks its slot as deleted so searches can continue past it. A missing key raises KeyError.",
    Resize:
      "Inserts numbers and their squares to trigger growth. Existing keys move to slots in a larger table.",
    Linear:
      "Creates a fresh table and tries consecutive slots when 3 and 11 collide.",
    Perturb:
      "Creates a fresh table and uses bits from the hash to vary the next slot after a collision.",
  },
  Set: {
    ...sets,
    add: "Inserts 4 if absent. Adding it again leaves the set unchanged.",
    remove: "Deletes 2 from the set. If 2 is absent, Python raises KeyError.",
    discard:
      "Deletes 8 if present. If it is missing, nothing changes and no error is raised.",
    pop: "Removes and returns an arbitrary element. You cannot predict which one from insertion order. An empty set raises KeyError.",
  },
  Frozenset: {
    ...sets,
    add: frozen + "Use union to create a set with another element.",
    remove: frozen + "Use difference to create a set without 2.",
    discard: frozen + "Use difference to exclude 8 even if absent.",
    pop:
      frozen + "Convert to a mutable set before removing an arbitrary element.",
  },
  Counter: {
    Increment:
      "Increases the count of x by one, starting from zero if missing.",
    update:
      "Adds one count per character in apple. The two occurrences of p increase its count by two.",
    most_common:
      "Returns up to two (item, count) pairs with the highest counts. Ties follow first appearance.",
    Missing: "Reading an absent key returns zero without inserting the key.",
    Add: "Adds the counts for a, b and c in place, keeping only positive results.",
    Subtract:
      "Subtracts two from a’s count and one from b’s. Zero and negative counts remain stored.",
  },
  defaultdict: {
    Missing:
      "Reads blue. If missing, the list factory creates and stores an empty list for it.",
    Group:
      "Groups 0 through 5 by remainder after division by two. Key 0 collects evens and key 1 collects odds.",
    Adjacency:
      "Appends each destination to its source’s neighbor list. Missing sources get a new list automatically.",
    Count:
      "Starts a fresh integer dictionary. Missing characters start at zero, so each occurrence in banana can increment its count.",
  },
  OrderedDict: {
    move_to_end:
      "Moves red to the last position without changing its value. A missing key raises KeyError.",
    popitem:
      "With last=False, removes and returns the first key-value pair. An empty dictionary raises KeyError.",
    LRU: "Keeps two entries. Each use moves a key to the end, and exceeding capacity removes the least recently used key from the front.",
  },
  ChainMap: {
    Lookup:
      "Searches mappings from first to last and returns the first value for x. If none contain x, lookup raises KeyError.",
    Shadow:
      "Writes y into the first mapping. Lookups now see 9 while the deeper mapping keeps its old value.",
    Push: "Adds a new first mapping where x is 42. Other keys can still come from earlier mappings.",
    Parents:
      "Rebinds a to a view that skips the first mapping, revealing any values it hid.",
  },
  namedtuple: {
    ...record,
    Index:
      "Reads the first field by position. Here a[0] and a.x refer to the same value.",
    Assign:
      "A named tuple is immutable. Assigning to x raises AttributeError. Use _replace to create an updated record.",
  },
  Dataclass: {
    ...record,
    Assign:
      "Updates field x to 7 on the existing record. Any other reference sees the same change.",
  },
  "Frozen dataclass": {
    ...record,
    Assign:
      "Assigning to x raises FrozenInstanceError. Use replace to create an updated record.",
  },
  "Min-heap": heap("smallest"),
  "Max-heap": heap("largest"),
  "Priority queue": {
    ...heap("lowest-numbered priority"),
    heappush:
      "Queues write at priority 1. Lower numbers run first, with the second tuple field breaking ties.",
    nlargest:
      "Returns the two largest tuples, comparing priority numbers first and sequence numbers next. Larger priority numbers run later.",
    nsmallest:
      "Returns up to two tasks that would run first, leaving the queue intact.",
  },
  heapq: {
    ...heap("smallest"),
    "Top K frequent":
      "Counts the characters and keeps the two pairs with the highest frequencies, comparing by count.",
    "Kth largest":
      "Finds the two largest numbers and prints the last of those two, which is the second largest.",
    "Merge K":
      "Takes the next smallest item across three sorted inputs and collects the merged sequence into a list.",
    Median:
      "Balances a lower and upper heap after each number. Prints the middle value for odd counts or the average of the middle pair for even counts.",
  },
  "Singly linked": links,
  "Doubly linked": links,
  "Circular linked": {
    ...links,
    Cycle:
      "Redirects the tail from the head to the node at index 1. The first node now sits outside the loop.",
  },
  "Binary tree": branches,
  "N-ary tree": {
    ...branches,
    Inorder:
      "This lab visits the first child’s subtree, then the parent, then each remaining subtree. N-ary trees have no universal inorder convention.",
  },
  BST: {
    ...tree,
    "Rotate left":
      "Promotes the root’s right child and moves the old root to its left, preserving sorted order.",
    "Rotate right":
      "Promotes the root’s left child and moves the old root to its right, preserving sorted order.",
  },
  AVL: {
    ...tree,
    Insert: tree.Insert + " Rotations restore height balance when needed.",
    Delete: tree.Delete + " The tree rebalances on the way back up.",
  },
  "Red-black": {
    ...tree,
    Insert: tree.Insert + " Rotations and color changes maintain balance.",
    Delete:
      "This example removes 4 by rebuilding the red-black tree from the remaining keys.",
  },
  "Segment tree": range,
  "Fenwick tree": {
    ...range,
    Range:
      "Subtracts the sum of the first two items from the sum of the first six. This leaves indices 2 through 5.",
  },
  Trie: {
    Insert:
      "Follows the letters of cart, creating missing branches and marking the final node as a complete word.",
    Delete:
      "Removes the word cat while keeping prefixes needed by other words.",
    Search:
      "Returns True only if car ends at a complete word. A matching prefix alone is insufficient.",
    Prefix:
      "Checks whether a path for ca exists, even if ca is not a complete word.",
    Autocomplete: "Follows ca and collects complete words below that prefix.",
    Wildcard:
      "Finds words matching c.t. The dot stands for exactly one character.",
  },
  "Union-Find": {
    Find: "Returns the root representing 4’s group. With compression enabled, visited nodes link directly to that root.",
    Union: "Joins the groups containing 4 and 6 if their roots differ.",
    Connected:
      "Compares the roots of 1 and 6. Equal roots mean the two elements are connected.",
    "By rank":
      "Future unions attach the lower-rank root under the higher one. A tie raises the new root’s rank.",
    "By size":
      "Future unions attach the smaller group under the larger group’s root.",
    "No compression":
      "Disables path shortening on future searches. Existing parent links stay as they are.",
    Compare:
      "Builds the same groups twice and prints step counts for plain unions and size-based unions with path compression.",
  },
  Graph: {
    BFS: "Uses a queue to visit vertices reachable from 0 in order of fewest edges. Returns the visit order.",
    DFS: "Uses a stack to explore one branch as far as possible before backtracking. Returns the visit order from 0.",
    Dijkstra:
      "Returns shortest distances from 0 by expanding the nearest pending vertex. Negative edges raise ValueError.",
    "Bellman-Ford":
      "Repeatedly tests whether each edge shortens a route from 0. Allows negative weights and raises ValueError for a reachable negative cycle.",
    "Floyd-Warshall":
      "Computes distances for every pair by testing each vertex as an intermediate stop. Unreachable pairs stay at infinity.",
    Prim: "Grows a minimum spanning tree from 0 using the cheapest edge to a new vertex. Returns parent links and total cost for that undirected component.",
    Kruskal:
      "Considers undirected edges from cheapest to most expensive. Keeps only edges joining separate groups and returns a minimum spanning forest.",
    Topological:
      "Orders vertices so each directed edge goes forward, or reports a cycle. The preset first orients undirected edges from lower to higher IDs.",
    Cycle:
      "Tracks the current search path to detect a loop. Returns True if any component contains a cycle.",
    Components:
      "Groups mutually reachable vertices in an undirected graph. Each isolated vertex forms its own group.",
    SCC: "Groups vertices that can reach one another in both directions by traversing the graph and then its reverse.",
    Vertex:
      "Adds vertex 6 with no neighbors if missing. An existing vertex keeps its edges.",
    Edge: "Creates or updates the edge from 0 to 5 with weight 2. An undirected graph also gets the reverse edge.",
    "Delete edge":
      "Removes the connection from 0 to 1, including its reverse in an undirected graph. Both vertices remain.",
    "Delete vertex":
      "Removes vertex 5 and all edges touching it. A missing vertex raises KeyError.",
    Directed:
      "Replaces the graph with a fresh example where edges can be followed only in their stated direction.",
    Undirected:
      "Replaces the graph with a fresh example where each edge can be followed either way.",
    Random:
      "Builds a new eight-vertex graph. A fixed random seed makes the same edges and weights appear on each run.",
  },
  Memory: {
    Alias:
      "Points b at the same list as a. Changes through either name affect that one list.",
    Shallow:
      "Copies the outer list into b. The inner list still belongs to both copies.",
    Slice:
      "Copies the full outer list with a slice. Nested objects remain shared.",
    Deep: "Recursively copies the nested lists into b so edits to the copied inner list leave a unchanged.",
    Append:
      "Adds 4 to the outer list referenced by b. Only an alias of that same outer list sees the change.",
    Nested:
      "Appends 5 to the inner list at b[1]. A shallow copy shares this change with a.",
    Cycle:
      "Adds the list itself as its last element, creating a reference back to the same object.",
    Unbind:
      "Removes the name b. The list remains alive while other references exist.",
    Argument:
      "Passes a to a function that appends 7 through its parameter x. The caller sees the same modified list.",
    Collect:
      "Runs Python’s garbage collector and prints the number of unreachable objects found. Objects still reachable through a stay alive.",
  },
  Iterators: {
    Next: next,
    Restart:
      "Creates a new iterator over the original source so reading starts at the beginning again.",
    Exhaust: exhaust,
  },
  Generators: {
    Next: next,
    Expression:
      "Creates a generator that computes squares from 0² through 7² one at a time as requested.",
    Eager:
      "Computes all eight squares immediately and stores them in a reusable list called b.",
    Exhaust: exhaust,
  },
  Recursion: {
    Factorial:
      "Multiplies each positive number by the factorial of the one below it until the base case. The result for 6 is 720.",
    Fibonacci:
      "Adds the previous two Fibonacci numbers recursively until each branch reaches 0 or 1. Many calls repeat the same work.",
    Memoization:
      "Caches each Fibonacci result by input. Later calls for the same number reuse the stored answer.",
    "Binary search":
      "Halves the sorted search interval until it finds the first index where 6 could be inserted without breaking order.",
    Traversal:
      "Treats the array as a binary tree. Prints each node, then recursively visits its left and right children.",
    Backtracking:
      "Prints every subset of 0, 1 and 2. Each call tries including a value, undoes that choice, then tries leaving it out.",
  },
  Bits: bits,
};
