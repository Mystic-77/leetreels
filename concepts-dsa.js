// DSA concept content. Each concept becomes one item: an overview card plus
// one solution card per entry in `solutions` (tab label = text before " — ").
//
// section = the topic circle on /concepts.html (all concepts sharing a section
// open together as one feed); order/icon place it on the path.
// section/order/icon drive the learning path and live in the
// overview card's JSON, so no schema change is needed. `order` is global (the
// path reads top to bottom); sections appear in the order of their first item.
const S = require('./concept-svgs');

// Path placement for concepts that were seeded earlier (see seed.js). The
// upsert in seed-concepts.js patches these onto the existing overview cards.
const EXISTING_PATH_META = {
  'Linear Search': { section: 'Searching', order: 2, icon: '🔍' },
  'Binary Search': { section: 'Searching', order: 3, icon: '🔍' },
  'Bubble Sort': { section: 'Sorting', order: 4, icon: '🔀' },
  'Merge Sort': { section: 'Sorting', order: 5, icon: '🔀' },
  'Quick Sort': { section: 'Sorting', order: 6, icon: '🔀' },
};

const BASE = [
  // ------------------------------------------------------------ Foundations
  {
    title: 'Arrays',
    section: 'Arrays', order: 1, icon: '🧱',
    topics: ['arrays', 'data-structures'],
    description: 'The simplest data structure: values stored back to back in one block of memory and addressed by index. Because every slot is the same size, the computer can compute where arr[i] lives and jump straight to it.',
    keyPoints: [
      'Read or write by index is O(1): address = start + i × slot size.',
      'Inserting or deleting in the middle is O(n): everything after the spot has to shift.',
      'Fixed length at the hardware level; "dynamic arrays" (Python list, Java ArrayList) resize by doubling.',
      'Contiguous memory is cache-friendly, which is why arrays are fast in practice.',
    ],
    takeaway: 'O(1) access, O(n) middle insert/delete, amortized O(1) append — reach for an array unless you need cheap inserts in the middle.',
    solutions: [
      {
        title: 'Access — O(1) index jump',
        explanation: 'Slots are contiguous and equally sized, so arr[i] is found with one multiply and one add. It costs the same whether the array has 5 or 5 million elements. Reading past the end is an error.',
        pseudocode: `x = arr[3]        # read  -> O(1)
arr[2] = 7        # write -> O(1)
arr[len(arr)]     # IndexError: out of bounds`,
        svg: S.arrayAccess(),
      },
      {
        title: 'Insert — shift right',
        explanation: 'To insert at index i, every element from i onward moves one slot right to open a gap, working from the back so nothing is overwritten. Then the new value drops into the gap. Inserting at the front is the worst case (n shifts).',
        pseudocode: `def insert(arr, i, val):
    arr.append(None)              # make room
    for j in range(len(arr) - 1, i, -1):
        arr[j] = arr[j - 1]       # shift right
    arr[i] = val                  # O(n)`,
        svg: S.arrayInsert(),
      },
      {
        title: 'Delete — shift left',
        explanation: 'Deleting at index i leaves a hole, so each later element slides one slot left to close it, front to back. The length then shrinks by one. Deleting the last element needs no shifting at all, so pop() from the end is O(1).',
        pseudocode: `def delete(arr, i):
    for j in range(i, len(arr) - 1):
        arr[j] = arr[j + 1]       # shift left
    arr.pop()                     # drop the duplicate tail  -> O(n)`,
        svg: S.arrayDelete(),
      },
      {
        title: 'Append — doubling resize',
        explanation: 'A dynamic array keeps spare capacity. When it is full, it allocates an array twice as big, copies everything over once, and carries on. That copy is O(n) but happens so rarely that append averages out to O(1) (amortized).',
        pseudocode: `def append(self, val):
    if self.size == self.capacity:
        self.grow()               # new array, capacity * 2
    self.data[self.size] = val
    self.size += 1                # amortized O(1)`,
        svg: S.arrayAppend(),
      },
    ],
  },
  {
    title: 'Linked Lists',
    section: 'Linked Lists', order: 8, icon: '🔗',
    topics: ['linked-list', 'pointers', 'data-structures'],
    description: 'A chain of nodes, where each node stores a value and a pointer to the next node. Nodes can live anywhere in memory, so the list can grow and shrink freely — but there is no index jump, you have to follow the pointers.',
    keyPoints: [
      'Insert/delete is O(1) once you hold the node (just rewire pointers), no shifting.',
      'Access by position, or search, is O(n): walk from the head.',
      'Doubly linked lists add a prev pointer: delete in O(1) without finding the previous node, at the cost of extra memory.',
      'Pointer order matters: attach the new node to the tail first, or you lose the rest of the list.',
    ],
    takeaway: 'Great for cheap inserts/removals at a known spot; poor for random access. Reversal and "slow/fast pointer" tricks are classic interview patterns.',
    solutions: [
      {
        title: 'Traverse — follow the pointers',
        explanation: 'Start at head and repeatedly move curr = curr.next until it becomes null. Reaching the k-th node costs k steps — there is no shortcut like an array index.',
        pseudocode: `curr = head
while curr is not None:
    visit(curr.val)
    curr = curr.next        # O(n) for the whole list`,
        svg: S.llTraverse(),
      },
      {
        title: 'Insert — rewire two pointers',
        explanation: 'To insert after a node you already hold: point the new node at node.next first, then point node at the new node. Doing it in the other order loses the rest of the list. No elements shift, so it is O(1).',
        pseudocode: `def insert_after(node, val):
    new = Node(val)
    new.next = node.next    # 1. keep the tail
    node.next = new         # 2. splice in  -> O(1)`,
        svg: S.llInsert(),
      },
      {
        title: 'Delete — skip over it',
        explanation: 'Find the node before the target, then set prev.next = prev.next.next. The deleted node becomes unreachable and is reclaimed. Finding prev is the O(n) part; the unlink itself is O(1).',
        pseudocode: `def delete_after(prev):
    if prev.next:
        prev.next = prev.next.next   # skip the node  -> O(1)

# deleting the head: head = head.next`,
        svg: S.llDelete(),
      },
      {
        title: 'Reverse — flip every pointer',
        explanation: 'Walk the list with prev and curr. At each node, save curr.next, point curr back at prev, then advance both. When curr falls off the end, prev is the new head. One pass, O(n) time, O(1) space.',
        pseudocode: `prev, curr = None, head
while curr:
    nxt = curr.next     # save
    curr.next = prev    # flip
    prev = curr         # advance
    curr = nxt
return prev             # new head`,
        svg: S.llReverse(),
      },
    ],
  },
  {
    title: 'Stacks',
    section: 'Stacks', order: 9, icon: '🥞',
    topics: ['stack', 'lifo', 'data-structures'],
    description: 'A last-in, first-out (LIFO) collection: you only ever add to or remove from the top, like a stack of plates. Anything that needs "undo the most recent thing" — matching brackets, backtracking, the call stack itself — is a stack in disguise.',
    keyPoints: [
      'push, pop and peek are all O(1) (use a list/array with the top at the end).',
      'Popping from an empty stack is an error, so check before you pop.',
      'Classic uses: balanced brackets, undo/redo, DFS, evaluating expressions, monotonic stacks.',
      'Recursion uses the call stack — any recursion can be rewritten with an explicit stack.',
    ],
    takeaway: 'When the most recent unfinished thing must be handled first, reach for a stack. O(1) per operation.',
    solutions: [
      {
        title: 'Push & Pop — LIFO',
        explanation: 'push places an item on top, pop removes and returns the top, peek reads the top without removing it. The last item pushed is always the first one out. With a dynamic array, each operation works at the end, so each is O(1).',
        pseudocode: `stack = []
stack.append(3)     # push
stack.append(7)
stack.append(4)
stack[-1]           # peek -> 4
stack.pop()         # pop  -> 4
stack.pop()         # pop  -> 7`,
        svg: S.stackBasics(),
      },
      {
        title: 'Balanced Brackets',
        explanation: 'Push every opening bracket. For each closing bracket, the most recent unclosed opener must be its partner — that is exactly the top of the stack, so pop it and compare. If a pop fails, a pair mismatches, or anything is left at the end, the string is invalid.',
        pseudocode: `pairs = {')': '(', ']': '[', '}': '{'}
stack = []
for ch in s:
    if ch in pairs:
        if not stack or stack.pop() != pairs[ch]:
            return False
    else:
        stack.append(ch)
return not stack`,
        svg: S.stackBrackets(),
      },
    ],
  },
  {
    title: 'Queues',
    section: 'Queues', order: 10, icon: '🚶',
    topics: ['queue', 'fifo', 'data-structures'],
    description: 'A first-in, first-out (FIFO) collection: items join at the back and leave from the front, like a line at a shop. It preserves arrival order, which makes it the engine behind breadth-first search, schedulers and buffers.',
    keyPoints: [
      'enqueue (add at back) and dequeue (remove from front) should both be O(1).',
      'A plain Python list is a poor queue (pop(0) is O(n)) — use collections.deque or a circular buffer.',
      'A circular buffer reuses freed slots by wrapping indices with % capacity.',
      'BFS, level-order traversal and sliding-window problems lean on queues (or deques).',
    ],
    takeaway: 'First in, first out — O(1) at both ends when implemented with a deque or ring buffer.',
    solutions: [
      {
        title: 'Enqueue & Dequeue — FIFO',
        explanation: 'New items join at the back; the item waiting longest is at the front and leaves first. Order of arrival is exactly order of departure. Use a deque so both ends are O(1).',
        pseudocode: `from collections import deque
q = deque()
q.append(4)         # enqueue
q.append(9)
q.append(2)
q.popleft()         # dequeue -> 4
q.popleft()         # dequeue -> 9`,
        svg: S.queueBasics(),
      },
      {
        title: 'Circular Buffer',
        explanation: 'Back a queue with a fixed array plus a head index and a size. Enqueue writes at (head + size) % capacity; dequeue just advances head. Indices wrap around the end, so freed slots are reused and nothing ever shifts.',
        pseudocode: `class RingQueue:
    def __init__(self, cap):
        self.buf, self.head, self.size = [None] * cap, 0, 0
    def enqueue(self, x):
        self.buf[(self.head + self.size) % len(self.buf)] = x
        self.size += 1
    def dequeue(self):
        x = self.buf[self.head]
        self.head = (self.head + 1) % len(self.buf)
        self.size -= 1
        return x`,
        svg: S.queueCircular(),
      },
    ],
  },

  // ---------------------------------------------------------------- Hashing
  {
    title: 'Sets',
    section: 'Sets & Maps', order: 11, icon: '🗺️',
    topics: ['set', 'hashing', 'data-structures'],
    description: 'A collection of unique values with very fast membership tests. A hash function turns each value into a slot number, so add, remove and "is it in here?" jump straight to the right place instead of scanning.',
    keyPoints: [
      'add, remove and contains are O(1) on average.',
      'Duplicates are ignored automatically — adding an existing value does nothing.',
      'No index and no guaranteed order (Python sets are unordered).',
      'Values must be hashable: numbers, strings, tuples are fine; lists are not.',
    ],
    takeaway: 'Need "have I seen this before?" in O(1)? Use a set. Trades order and indexing for speed.',
    solutions: [
      {
        title: 'Add & Contains — O(1)',
        explanation: 'hash(value) picks a slot. add stores the value there (or ignores it if already present); contains looks only in that one slot. The other slots are never touched, which is why lookups stay fast as the set grows.',
        pseudocode: `seen = set()
seen.add(7)         # hash -> slot, store
seen.add(3)
seen.add(7)         # already there: no change
3 in seen           # True   (one slot checked)
4 in seen           # False`,
        svg: S.setBasics(),
      },
      {
        title: 'Contains Duplicate',
        explanation: 'Scan once, remembering what you have seen in a set. If the current value is already in the set, you found a duplicate. Brute force compares every pair (O(n²)); the set makes each check O(1) for O(n) total.',
        pseudocode: `def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
        svg: S.setDuplicate(),
      },
    ],
  },
  {
    title: 'Maps',
    section: 'Sets & Maps', order: 12, icon: '🗺️',
    topics: ['hash-map', 'hashing', 'data-structures'],
    description: 'A hash map (dictionary) stores key → value pairs. The key is hashed to find a slot, so you can fetch, update or delete by key without searching. It is the single most useful tool for turning an O(n²) scan into O(n).',
    keyPoints: [
      'put, get and delete are O(1) on average.',
      'Collisions (two keys, one slot) are handled with chaining or probing; a good hash keeps them rare.',
      'Keys are unique: putting an existing key overwrites its value.',
      'Common patterns: frequency counting, two-sum (value → index), grouping, caching.',
    ],
    takeaway: 'Key lookup in O(1) average. If a problem says "find / count / group by something", think map first.',
    solutions: [
      {
        title: 'Put & Get',
        explanation: 'hash(key) selects a slot. put stores the pair there (overwriting if the key exists); get hashes the same key, goes straight to that slot and returns the value, or reports a miss if the slot is empty.',
        pseudocode: `d = {}
d["cat"] = 5        # put
d["dog"] = 9
d["cat"] = 7        # same key: overwrite
d["cat"]            # get -> 7
d.get("emu")        # -> None (missing)`,
        svg: S.mapBasics(),
      },
      {
        title: 'Collisions — chaining',
        explanation: 'Different keys can hash to the same slot. With chaining, each slot holds a short list of pairs: put appends to it, and get walks the chain comparing keys until it matches. If the hash spreads keys evenly chains stay tiny; if everything collided, lookups would degrade to O(n).',
        pseudocode: `def get(self, key):
    for k, v in self.buckets[hash(key) % self.n]:
        if k == key:
            return v        # found in the chain
    return None`,
        svg: S.mapCollision(),
      },
      {
        title: 'Frequency Count',
        explanation: 'The most common map pattern: walk the data once, and for every item bump its count in a map. New keys start at 1, existing keys increment. One pass, O(n) time — the building block for anagrams, majority element and top-k problems.',
        pseudocode: `counts = {}
for ch in "banana":
    counts[ch] = counts.get(ch, 0) + 1
# {'b': 1, 'a': 3, 'n': 2}`,
        svg: S.mapFrequency(),
      },
    ],
  },

  // ------------------------------------------------------------------ Heaps
  {
    title: 'Heaps',
    section: 'Heaps', order: 13, icon: '🏔️',
    topics: ['heap', 'tree', 'data-structures'],
    description: 'A heap is a complete binary tree stored in an array where every parent is ≤ its children (min-heap) or ≥ them (max-heap). The smallest (or largest) element is always at the root, and fixing the tree after an insert or removal takes one walk up or down — O(log n).',
    keyPoints: [
      'Array layout: for index i, the parent is (i-1)//2 and the children are 2i+1 and 2i+2 — no pointers needed.',
      'peek is O(1); insert (sift up) and extract (sift down) are O(log n).',
      'Building a heap from n items with heapify is O(n), not O(n log n).',
      'A heap is only partially ordered: it gives you the min/max fast, not a fully sorted list.',
    ],
    takeaway: 'Fast access to the min (or max) with cheap updates: peek O(1), push/pop O(log n), heapify O(n).',
    solutions: [
      {
        title: 'Insert — sift up',
        explanation: 'Place the new value in the first free slot at the bottom so the tree stays complete, then swap it with its parent while it is smaller (for a min-heap). It climbs at most one level per swap, so at most log n swaps.',
        pseudocode: `def push(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i > 0 and heap[i] < heap[(i - 1) // 2]:
        p = (i - 1) // 2
        heap[i], heap[p] = heap[p], heap[i]
        i = p                       # O(log n)`,
        svg: S.heapInsert(),
      },
      {
        title: 'Extract Min — sift down',
        explanation: 'The min is the root. Swap it with the last element, remove the last slot, then sift the new root down: while it is bigger than a child, swap it with the smaller child. At most one swap per level, so O(log n).',
        pseudocode: `def pop(heap):
    top = heap[0]
    heap[0] = heap[-1]; heap.pop()
    i = 0
    while True:
        l, r, s = 2*i+1, 2*i+2, i
        if l < len(heap) and heap[l] < heap[s]: s = l
        if r < len(heap) and heap[r] < heap[s]: s = r
        if s == i: break
        heap[i], heap[s] = heap[s], heap[i]; i = s
    return top`,
        svg: S.heapExtract(),
      },
      {
        title: 'Build Heap — heapify',
        explanation: 'Start from the last parent and sift each node down, working back to the root. Leaves are already valid heaps, and most nodes are near the bottom where sifting is short, so the total is O(n) — faster than n separate inserts.',
        pseudocode: `def heapify(a):
    for i in range(len(a) // 2 - 1, -1, -1):
        sift_down(a, i, len(a))     # O(n) overall`,
        svg: S.heapBuild(),
      },
    ],
  },
  {
    title: 'Heapsort',
    section: 'Sorting', order: 7, icon: '🔀',
    topics: ['sorting', 'heap'],
    description: 'Sort by building a max-heap in place, then repeatedly swapping the biggest element (the root) to the end and shrinking the heap. The sorted region grows from the right while the heap shrinks on the left — no extra array required.',
    keyPoints: [
      'Phase 1: heapify the array into a max-heap, O(n).',
      'Phase 2: n times, swap root with the last heap slot, shrink the heap, sift down — O(n log n).',
      'In place: O(1) extra space, unlike merge sort.',
      'Worst case is O(n log n) (unlike quicksort), but it is not stable and has poorer cache behaviour.',
    ],
    takeaway: 'O(n log n) always, O(1) space, not stable — a guaranteed in-place sort built from a heap.',
    solutions: [
      {
        title: 'Phase 1 — Build Max-Heap',
        explanation: 'Heapify the array so every parent is ≥ its children (a max-heap), sifting down from the last parent to the root. Afterwards the largest value sits at index 0, ready to be moved to its final place.',
        pseudocode: `def build_max_heap(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(a, i, n)      # O(n)`,
        svg: S.heapsortBuild(),
      },
      {
        title: 'Phase 2 — Swap & Sift',
        explanation: 'Swap the root (the max) with the last heap slot: it is now in its final sorted position, so shrink the heap by one. The swapped-in value may violate the heap, so sift it down. Repeat until the heap is empty — the array is sorted ascending.',
        pseudocode: `def heapsort(a):
    build_max_heap(a)
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]   # max -> final spot
        sift_down(a, 0, end)          # heap is now a[:end]`,
        svg: S.heapsortSort(),
      },
    ],
  },
  {
    title: 'Priority Queues',
    section: 'Heaps', order: 14, icon: '🏔️',
    topics: ['priority-queue', 'heap', 'data-structures'],
    description: 'A queue where each item has a priority and pop returns the most urgent item rather than the oldest. A binary heap is the standard implementation, giving O(log n) push and pop with O(1) peek.',
    keyPoints: [
      'Python: heapq is a min-heap; push (priority, item) tuples, or negate numbers for max-heap behaviour.',
      'push and pop are O(log n); peek is O(1).',
      'Top-K problems: keep a heap of size K so each item costs O(log K), not O(log n).',
      'Powers Dijkstra, task schedulers, merging K sorted lists and "running median".',
    ],
    takeaway: 'Whenever you repeatedly need "the best remaining item", a priority queue does it in O(log n) per step.',
    solutions: [
      {
        title: 'Push & Pop by Priority',
        explanation: 'Items go in with a priority; pop always returns the lowest number (most urgent), regardless of arrival order. Internally a heap keeps the best item at the root without keeping everything sorted.',
        pseudocode: `import heapq
pq = []
heapq.heappush(pq, (3, "email"))
heapq.heappush(pq, (1, "bug"))
heapq.heappush(pq, (5, "lunch"))
heapq.heappush(pq, (2, "deploy"))
heapq.heappop(pq)   # (1, "bug")
heapq.heappop(pq)   # (2, "deploy")`,
        svg: S.pqBasics(),
      },
      {
        title: 'Top-K with a Min-Heap',
        explanation: 'To keep the K largest values of a stream, hold a min-heap of size K. Its root is the weakest keeper: a new value only gets in if it beats the root, which is then evicted. Each step is O(log K), giving O(n log K) overall with O(K) memory.',
        pseudocode: `import heapq
def top_k(stream, k):
    heap = []
    for x in stream:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)   # pop min, push x
    return sorted(heap, reverse=True)`,
        svg: S.pqTopK(),
      },
    ],
  },

  // ------------------------------------------------------- Stack patterns
  {
    title: 'Monotonic Stack',
    section: 'Monotonic Stack', order: 15, icon: '📈',
    topics: ['stack', 'monotonic-stack', 'arrays'],
    description: 'A stack whose elements are kept in sorted order (always increasing or always decreasing) by popping anything that breaks the order before pushing. It answers "nearest greater / smaller element to the left or right" for every position in a single O(n) pass. Four variants cover every combination.',
    keyPoints: [
      'Store indices on the stack (you can read values via nums[i], and compute distances).',
      'Next greater / next smaller: when a value pops an element, it IS that element\'s answer.',
      'Previous greater / previous smaller: after popping, whatever is left on top IS the current answer.',
      'Each index is pushed once and popped at most once, so the whole pass is O(n) despite the inner while loop.',
      'Decreasing stack finds greater elements; increasing stack finds smaller elements.',
    ],
    takeaway: 'Pick the variant by two questions: greater or smaller? left or right? Then the stack order and pop rule follow. O(n) time, O(n) space.',
    solutions: [
      {
        title: 'Next Greater — decreasing stack',
        explanation: 'Scan left to right, keeping a decreasing stack of indices waiting for a bigger value. When nums[i] is bigger than the top, nums[i] is the next greater element of that index: record it and pop. Repeat while it keeps winning, then push i. Leftovers get -1.',
        pseudocode: `ans = [-1] * n
stack = []                      # indices, values decreasing
for i, x in enumerate(nums):
    while stack and nums[stack[-1]] < x:
        ans[stack.pop()] = x    # x is their next greater
    stack.append(i)`,
        svg: S.monoNextGreater(),
      },
      {
        title: 'Next Smaller — increasing stack',
        explanation: 'Mirror image: keep an increasing stack of indices waiting for a smaller value. When nums[i] is smaller than the top, it is that index\'s next smaller element: record it and pop. Then push i. Leftovers get -1.',
        pseudocode: `ans = [-1] * n
stack = []                      # indices, values increasing
for i, x in enumerate(nums):
    while stack and nums[stack[-1]] > x:
        ans[stack.pop()] = x    # x is their next smaller
    stack.append(i)`,
        svg: S.monoNextSmaller(),
      },
      {
        title: 'Previous Greater — decreasing stack',
        explanation: 'Look left instead: before pushing i, pop everything ≤ nums[i], because those values can never be the nearest greater for anything later (nums[i] is closer and at least as big). Whatever remains on top is the previous greater element of i; if the stack is empty, there is none.',
        pseudocode: `ans = [-1] * n
stack = []                      # indices, values decreasing
for i, x in enumerate(nums):
    while stack and nums[stack[-1]] <= x:
        stack.pop()
    ans[i] = nums[stack[-1]] if stack else -1
    stack.append(i)`,
        svg: S.monoPrevGreater(),
      },
      {
        title: 'Previous Smaller — increasing stack',
        explanation: 'Same idea for smaller values on the left: pop everything ≥ nums[i] (they are dominated by the closer, smaller-or-equal nums[i]). The remaining top is the previous smaller element, or none if the stack is empty. Then push i.',
        pseudocode: `ans = [-1] * n
stack = []                      # indices, values increasing
for i, x in enumerate(nums):
    while stack and nums[stack[-1]] >= x:
        stack.pop()
    ans[i] = nums[stack[-1]] if stack else -1
    stack.append(i)`,
        svg: S.monoPrevSmaller(),
      },
    ],
  },
];

// ---- final assembly: path order + icons -----------------------------------
// One circle per topic on /concepts.html, in this order. Within a topic,
// concepts keep the order they are listed in (earlier-seeded ones first).
const TOPICS = [
  ['Arrays', '🧱'], ['Array Patterns', '🧭'], ['Searching', '🔍'], ['Sorting', '🔀'],
  ['Linked Lists', '🔗'], ['Stacks', '🥞'], ['Queues', '🚶'], ['Monotonic Stack', '📈'],
  ['Sets & Maps', '🗺️'], ['Strings', '🔤'], ['Recursion', '🔁'], ['Divide & Conquer', '🪓'],
  ['Trees', '🌳'], ['Heaps', '🏔️'], ['Balanced & Advanced Trees', '🌲'], ['DFS & BFS', '🔦'],
  ['Graphs', '🕸️'], ['Shortest Paths', '🛣️'], ['MST & Union-Find', '🌉'], ['Greedy', '🪙'],
  ['DP Basics', '🧮'], ['DP Patterns', '🧩'], ['Advanced DP', '🧬'], ['Geometry', '📐'],
];
const topicIdx = name => {
  const i = TOPICS.findIndex(t => t[0] === name);
  if (i < 0) throw new Error('unknown topic: ' + name);
  return i;
};

const { MORE } = require('./concepts-more');
const EXISTING_TITLES = Object.keys(EXISTING_PATH_META); // seeded earlier by seed.js

const entries = [
  ...EXISTING_TITLES.map(title => ({ title, section: EXISTING_PATH_META[title].section, existing: true })),
  ...[...BASE, ...MORE].map(c => ({ title: c.title, section: c.section, concept: c })),
].map((e, i) => ({ ...e, i }));
entries.sort((a, b) => topicIdx(a.section) - topicIdx(b.section) || a.i - b.i);

const CONCEPTS = [];
const META = {};
entries.forEach((e, k) => {
  const order = k + 1, icon = TOPICS[topicIdx(e.section)][1];
  if (e.existing) META[e.title] = { section: e.section, order, icon };
  else { e.concept.order = order; e.concept.icon = icon; CONCEPTS.push(e.concept); }
});
Object.assign(EXISTING_PATH_META, META);

module.exports = { CONCEPTS, EXISTING_PATH_META };
