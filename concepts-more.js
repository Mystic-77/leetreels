// Second batch of DSA concepts: array patterns, strings, recursion, divide &
// conquer, trees (incl. balanced/advanced), DFS/BFS, graphs, shortest paths,
// MST/Union-Find, DP and geometry. `section` is the path circle it belongs to;
// the final order is assigned in concepts-dsa.js (TOPIC_ORDER).
const A = require('./scenes-a');
const B = require('./scenes-b');
const Cc = require('./scenes-c');
const D = require('./scenes-d');

const MORE = [
  // ------------------------------------------------------- Array Patterns
  {
    title: 'Two Pointers', section: 'Array Patterns', topics: ['two-pointers', 'arrays'],
    description: 'Walk an array with two indices instead of nested loops. Pointers either start at opposite ends and move inward (sorted data, pairs, palindromes) or move in the same direction at different speeds (in-place filtering and deduplication).',
    keyPoints: [
      'Opposite ends: works when the data is sorted or symmetric, because each comparison tells you which pointer to move.',
      'Same direction (slow/fast): "slow" marks where the next kept element goes, "fast" scans ahead.',
      'Turns many O(n²) pair searches into O(n), usually with O(1) extra space.',
      'Typical problems: two-sum on sorted input, 3-sum, container with most water, remove duplicates, move zeroes, palindromes.',
    ],
    takeaway: 'If a brute force checks every pair, ask whether sorted order lets two pointers close in on the answer in one pass.',
    solutions: [
      {
        title: 'Opposite Ends — pair sum',
        explanation: 'On a sorted array put L at the start and R at the end. If the sum is too big, no pair using the current R can work with any larger left value, so R moves left; if too small, L moves right. Each step discards one element, so it is O(n).',
        pseudocode: `l, r = 0, len(nums) - 1
while l < r:
    s = nums[l] + nums[r]
    if s == target:
        return [l, r]
    if s > target:
        r -= 1          # need a smaller sum
    else:
        l += 1          # need a bigger sum
return None`,
        svg: A.twoPointersSum(),
      },
      {
        title: 'Slow & Fast — dedupe in place',
        explanation: 'fast scans every element; slow marks the end of the unique prefix. When fast finds a value different from nums[slow], advance slow and copy it there. At the end the first slow+1 elements are the unique values, with no extra array.',
        pseudocode: `slow = 0
for fast in range(1, len(nums)):
    if nums[fast] != nums[slow]:
        slow += 1
        nums[slow] = nums[fast]
return slow + 1         # length of the unique prefix`,
        svg: A.fastSlow(),
      },
    ],
  },
  {
    title: 'Sliding Window', section: 'Array Patterns', topics: ['sliding-window', 'arrays', 'strings'],
    description: 'Maintain a window [L, R] over an array or string and update an answer incrementally as the window slides, instead of recomputing from scratch. Fixed-size windows slide one step at a time; variable-size windows grow on the right and shrink on the left to keep a condition true.',
    keyPoints: [
      'Fixed window: add the new element, drop the old one — an O(1) update per step.',
      'Variable window: expand R each step; while the window is invalid, advance L.',
      'Both pointers only move forward, so every element enters and leaves once: O(n).',
      'Typical problems: max sum of size k, longest substring without repeats, minimum window substring, longest subarray with sum ≤ k.',
    ],
    takeaway: 'Contiguous subarray or substring + a running condition → slide a window; keep the state (sum, counts, set) updated incrementally.',
    solutions: [
      {
        title: 'Fixed Size — max sum of k',
        explanation: 'Compute the first window sum, then slide: add the entering element and subtract the leaving one. That is O(1) per step, O(n) in total, versus O(n·k) for re-summing every window.',
        pseudocode: `s = sum(nums[:k])
best = s
for i in range(k, len(nums)):
    s += nums[i] - nums[i - k]    # slide by one
    best = max(best, s)
return best`,
        svg: A.slidingFixed(),
      },
      {
        title: 'Variable Size — no repeats',
        explanation: 'Grow R one character at a time, tracking the characters in the window in a set. If s[R] is already inside, shrink from the left (removing characters) until the duplicate is gone, then add it. The best length seen is the answer.',
        pseudocode: `seen, l, best = set(), 0, 0
for r, ch in enumerate(s):
    while ch in seen:
        seen.remove(s[l])
        l += 1
    seen.add(ch)
    best = max(best, r - l + 1)
return best`,
        svg: A.slidingVariable(),
      },
    ],
  },
  {
    title: 'Prefix Sum', section: 'Array Patterns', topics: ['prefix-sum', 'arrays'],
    description: 'Precompute running totals so that the sum of any subarray becomes a single subtraction. With p[i] = sum of the first i elements, the sum of arr[l..r] is p[r+1] − p[l].',
    keyPoints: [
      'Build once in O(n), then answer every range-sum query in O(1).',
      'Use an extra leading 0 (p[0] = 0) so ranges starting at index 0 need no special case.',
      'Combine with a hash map of earlier prefix values to count subarrays with sum k in one pass.',
      '2D version: prefix sums over a matrix give any rectangle sum in O(1) (inclusion–exclusion).',
    ],
    takeaway: 'Many range queries over fixed data? Pay O(n) once for prefix sums and make each query O(1).',
    solutions: [
      {
        title: 'Build & Query',
        explanation: 'p[i+1] = p[i] + arr[i] builds the table in one pass. For arr[l..r], everything before l is counted in p[l] and everything up to r in p[r+1]; their difference is exactly the range.',
        pseudocode: `p = [0]
for x in arr:
    p.append(p[-1] + x)         # O(n)

def range_sum(l, r):            # inclusive
    return p[r + 1] - p[l]      # O(1)`,
        svg: A.prefixSum(),
      },
    ],
  },
  {
    title: "Kadane's Algorithm", section: 'Array Patterns', topics: ['dp', 'arrays', 'kadane'],
    description: 'Finds the maximum-sum contiguous subarray in one pass. At each element the best subarray ending there is either the element alone or the previous best-ending-here plus the element; the global best is the maximum of those values.',
    keyPoints: [
      'cur = max(x, cur + x): extend the running subarray or start over — a negative running sum is never worth keeping.',
      'best = max(best, cur) tracks the overall answer.',
      'O(n) time, O(1) space; it is a tiny dynamic program.',
      'Track start/end indices to recover the subarray itself. If all numbers are negative, the answer is the largest single element.',
    ],
    takeaway: 'Maximum subarray in O(n): carry a running sum, and reset it whenever it drops below the next element on its own.',
    solutions: [
      {
        title: 'Running Best',
        explanation: 'Walk the array keeping cur, the best sum of a subarray that ends at the current index. If cur + x is smaller than x alone, the old subarray only hurts, so restart at x. Record the best cur you ever see.',
        pseudocode: `cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)       # extend or restart
    best = max(best, cur)
return best`,
        svg: A.kadane(),
      },
    ],
  },

  // ---------------------------------------------------------------- Strings
  {
    title: 'Rabin-Karp', section: 'Strings', topics: ['strings', 'hashing', 'pattern-matching'],
    description: 'Substring search with a rolling hash. Hash the pattern once, then hash every window of the text; a window is compared character-by-character only when its hash equals the pattern hash. Because the hash can be updated in O(1) as the window slides, the scan is fast.',
    keyPoints: [
      'Rolling update: remove the leading character\'s contribution, shift, add the new one — O(1) per step.',
      'Real implementations use a polynomial hash modulo a large prime; collisions are possible, so equal hashes must be verified.',
      'Average O(n + m); worst case O(n·m) if many collisions happen.',
      'Shines for searching many patterns at once (compare against a set of hashes) and for plagiarism detection.',
    ],
    takeaway: 'Hash the window, slide the hash in O(1), verify only on matches — expected O(n + m).',
    solutions: [
      {
        title: 'Rolling Hash',
        explanation: 'Treat each window of m characters as a number. Sliding right subtracts the outgoing digit times base^(m-1), multiplies by the base, and adds the incoming digit. Compare with the pattern hash; on equality confirm by comparing characters.',
        pseudocode: `def search(text, pat, base=256, mod=1_000_000_007):
    m = len(pat)
    hp = hw = 0
    for i in range(m):
        hp = (hp * base + ord(pat[i])) % mod
        hw = (hw * base + ord(text[i])) % mod
    high = pow(base, m - 1, mod)
    for i in range(len(text) - m + 1):
        if hw == hp and text[i:i+m] == pat:
            return i
        if i + m < len(text):
            hw = ((hw - ord(text[i]) * high) * base + ord(text[i+m])) % mod
    return -1`,
        svg: Cc.rabinKarp(),
      },
    ],
  },
  {
    title: 'KMP', section: 'Strings', topics: ['strings', 'pattern-matching'],
    description: 'Knuth–Morris–Pratt finds a pattern in a text in linear time by never re-reading text characters. A preprocessing table (lps) records, for each prefix of the pattern, the longest proper prefix that is also a suffix; on a mismatch it tells you how far the pattern can slide while keeping the matched part.',
    keyPoints: [
      'lps (failure function) is computed from the pattern alone in O(m).',
      'The text index i never moves backwards; only the pattern index j jumps back via lps.',
      'Total O(n + m) time, O(m) space — no worst case blow-up like the naive scan.',
      'The same lps idea powers "shortest repeating unit" and "longest prefix-suffix" problems.',
    ],
    takeaway: 'Precompute the border table once; on a mismatch fall back along it instead of restarting the match.',
    solutions: [
      {
        title: 'Build the LPS table',
        explanation: 'For each position i, extend the current border k if p[i] equals p[k]; if not, fall back k = lps[k-1] until it fits or hits 0. lps[i] is the resulting border length. This is the same matching logic KMP uses on the text.',
        pseudocode: `lps = [0] * len(p)
k = 0
for i in range(1, len(p)):
    while k and p[i] != p[k]:
        k = lps[k - 1]
    if p[i] == p[k]:
        k += 1
    lps[i] = k`,
        svg: Cc.kmpTable(),
      },
      {
        title: 'Search with LPS',
        explanation: 'Compare text[i] with pattern[j]. On a match advance both; a full match ends the search. On a mismatch with j > 0 set j = lps[j-1] and retry the same text character; with j = 0 just advance i. The text pointer only moves forward.',
        pseudocode: `i = j = 0
while i < len(t):
    if t[i] == p[j]:
        i += 1; j += 1
        if j == len(p):
            return i - j            # match start
    elif j:
        j = lps[j - 1]              # slide, keep the border
    else:
        i += 1
return -1`,
        svg: Cc.kmpSearch(),
      },
    ],
  },
  {
    title: 'Z-Algorithm', section: 'Strings', topics: ['strings', 'pattern-matching'],
    description: 'Computes, for every position i of a string, the length z[i] of the longest substring starting at i that matches a prefix of the string. It keeps a "match box" [l, r) from the rightmost match so far and reuses earlier z-values inside it, giving linear time.',
    keyPoints: [
      'z[i] = longest common prefix of s and s[i..]; by convention z[0] = n.',
      'Inside the box, z[i] starts from min(r − i, z[i − l]) and only extends by comparing past r.',
      'Pattern search: build z for pattern + "$" + text; positions with z = len(pattern) are matches.',
      'O(n) time and space; an alternative to KMP that many find easier to reason about.',
    ],
    takeaway: 'Keep the rightmost match box and reuse it — each character is compared past the box at most once, so the whole thing is O(n).',
    solutions: [
      {
        title: 'Match Box',
        explanation: 'For each i: if i lies inside the current box [l, r), copy a safe starting value from z[i − l]; then extend by direct comparison. If the match reaches beyond r, the box moves to [i, i + z[i]). Comparisons beyond r only happen once per character.',
        pseudocode: `n = len(s); z = [0] * n; z[0] = n
l = r = 0
for i in range(1, n):
    if i < r:
        z[i] = min(r - i, z[i - l])
    while i + z[i] < n and s[z[i]] == s[i + z[i]]:
        z[i] += 1
    if i + z[i] > r:
        l, r = i, i + z[i]`,
        svg: Cc.zAlgo(),
      },
    ],
  },

  // -------------------------------------------------------------- Recursion
  {
    title: 'Recursion', section: 'Recursion', topics: ['recursion', 'call-stack'],
    description: 'A function that solves a problem by calling itself on a smaller version of the same problem, until it reaches a base case it can answer directly. Each pending call waits on the call stack until the calls below it return.',
    keyPoints: [
      'Every recursive function needs a base case (stops the recursion) and a recursive case that makes progress toward it.',
      'Calls pile up on the call stack: depth n uses O(n) space, and missing a base case causes a stack overflow.',
      'Trace small inputs by drawing the call tree; overlapping subproblems (like fib) signal memoization.',
      'Any recursion can be rewritten with an explicit stack or a loop.',
    ],
    takeaway: 'Trust the recursion: define the base case, assume the smaller call works, and combine its answer.',
    solutions: [
      {
        title: 'Factorial — the call stack',
        explanation: 'fact(n) = n × fact(n−1) with fact(1) = 1. Each call pauses until the smaller call returns, so frames stack up to the base case and then unwind, multiplying on the way back.',
        pseudocode: `def fact(n):
    if n <= 1:          # base case
        return 1
    return n * fact(n - 1)`,
        svg: A.recFactorial(),
      },
      {
        title: 'Fibonacci — the call tree',
        explanation: 'fib(n) calls fib(n−1) and fib(n−2), so the calls form a tree. The same subproblems (fib(2), fib(1)…) are solved again and again, giving exponential O(2ⁿ) time — the motivation for memoization.',
        pseudocode: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)   # two branches`,
        svg: A.recFibTree(),
      },
    ],
  },
  {
    title: 'Backtracking', section: 'Recursion', topics: ['recursion', 'backtracking'],
    description: 'Build a solution one choice at a time. After making a choice, recurse to extend it; if it leads nowhere (or after recording a result), undo the choice and try the next one. It explores a tree of decisions and prunes branches that cannot work.',
    keyPoints: [
      'Template: choose → explore (recurse) → un-choose.',
      'Keep a shared "path" that you push to and pop from; copy it only when saving a result.',
      'Prune early: stop as soon as a partial choice already violates a constraint.',
      'Classics: subsets, permutations, combinations, N-Queens, sudoku, word search, generating parentheses.',
    ],
    takeaway: 'Try, recurse, undo. Pruning dead ends early is what keeps the search tractable.',
    solutions: [
      {
        title: 'Subsets',
        explanation: 'Every call records the current path as a subset, then tries adding each remaining number: push it, recurse on the later numbers, then pop it to restore the state. The recursion enumerates all 2ⁿ subsets without repeats.',
        pseudocode: `def subsets(nums):
    res, path = [], []
    def go(start):
        res.append(path[:])          # record a copy
        for i in range(start, len(nums)):
            path.append(nums[i])     # choose
            go(i + 1)                # explore
            path.pop()               # un-choose
    go(0)
    return res`,
        svg: A.btSubsets(),
      },
      {
        title: 'N-Queens',
        explanation: 'Place one queen per row. For each row try every column that is not attacked by earlier queens; recurse to the next row. If a row has no safe column, return — the caller removes its queen and tries its next column.',
        pseudocode: `def solve(row, cols):
    if row == n:
        return True                       # all queens placed
    for c in range(n):
        if safe(row, c, cols):            # column + diagonals
            cols.append(c)                # choose
            if solve(row + 1, cols):
                return True
            cols.pop()                    # un-choose
    return False`,
        svg: A.btQueens(),
      },
    ],
  },

  // ------------------------------------------------------ Divide & Conquer
  {
    title: 'Divide & Conquer', section: 'Divide & Conquer', topics: ['divide-and-conquer', 'recursion'],
    description: 'Solve a problem by splitting it into smaller independent subproblems, solving each recursively, and combining their answers. Unlike dynamic programming, the subproblems do not overlap, so nothing needs caching.',
    keyPoints: [
      'Three steps: divide, conquer (recurse), combine.',
      'Running time follows a recurrence, e.g. T(n) = 2T(n/2) + O(n) → O(n log n) (merge sort).',
      'Halving the input each time often yields O(log n) levels of recursion.',
      'Classics: merge sort, quicksort, binary search, fast exponentiation, closest pair of points, Karatsuba multiplication.',
    ],
    takeaway: 'Split, solve the halves, combine — and check the recurrence to know the cost.',
    solutions: [
      {
        title: 'Max by Splitting',
        explanation: 'Divide the array into halves until single elements remain (each is its own max), then combine by taking the larger of two answers. T(n) = 2T(n/2) + O(1) = O(n). The same shape, with a costlier combine step, gives merge sort.',
        pseudocode: `def max_dc(a, lo, hi):
    if lo == hi:
        return a[lo]                  # base case
    mid = (lo + hi) // 2
    return max(max_dc(a, lo, mid),    # conquer left
               max_dc(a, mid + 1, hi))# conquer right, combine`,
        svg: A.dcMax(),
      },
      {
        title: 'Fast Exponentiation',
        explanation: 'x^n = (x^(n/2))² for even n, and x·(x^(n//2))² for odd n. Only one recursive call is needed, and the exponent halves every time, so it takes O(log n) multiplications instead of n.',
        pseudocode: `def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return x * half * half`,
        svg: A.dcPower(),
      },
    ],
  },

  // ------------------------------------------------------------------ Trees
  {
    title: 'Binary Trees', section: 'Trees', topics: ['tree', 'binary-tree', 'recursion'],
    description: 'A tree where every node has at most two children, left and right. Most tree problems are solved by recursing on the two subtrees and combining the results; the order in which you handle the node relative to its children defines the classic traversals.',
    keyPoints: [
      'Preorder (node, left, right), inorder (left, node, right), postorder (left, right, node) are all depth-first.',
      'Each traversal visits every node once: O(n) time, O(h) recursion space (h = height).',
      'Height = 1 + max(height(left), height(right)) is the model for "compute something bottom-up".',
      'Level-order traversal is breadth-first and uses a queue (see BFS).',
    ],
    takeaway: 'Solve the left and right subtrees recursively, then combine at the node. Pick the traversal order that matches what you need first.',
    solutions: [
      {
        title: 'Preorder',
        explanation: 'Visit the node first, then the left subtree, then the right. Useful for copying a tree or serializing it, because a parent always appears before its children.',
        pseudocode: `def preorder(node):
    if not node:
        return
    visit(node)             # node first
    preorder(node.left)
    preorder(node.right)`,
        svg: B.treePreorder(),
      },
      {
        title: 'Inorder',
        explanation: 'Left subtree, then the node, then the right subtree. On a binary search tree this visits values in sorted order, which also gives a quick BST validity check.',
        pseudocode: `def inorder(node):
    if not node:
        return
    inorder(node.left)
    visit(node)             # between the subtrees
    inorder(node.right)`,
        svg: B.treeInorder(),
      },
      {
        title: 'Postorder',
        explanation: 'Left, right, then the node. Children are finished before their parent, which is exactly what deleting a tree, computing subtree sizes or evaluating an expression tree needs.',
        pseudocode: `def postorder(node):
    if not node:
        return
    postorder(node.left)
    postorder(node.right)
    visit(node)             # children first`,
        svg: B.treePostorder(),
      },
      {
        title: 'Height — bottom-up',
        explanation: 'The height of a node is 1 plus the larger height of its children, with empty subtrees counting 0. Results flow upward in a postorder pass. The same pattern computes diameter, balance, path sums and more.',
        pseudocode: `def height(node):
    if not node:
        return 0
    return 1 + max(height(node.left), height(node.right))`,
        svg: B.treeHeight(),
      },
    ],
  },
  {
    title: 'Binary Search Trees', section: 'Trees', topics: ['tree', 'bst', 'searching'],
    description: 'A binary tree where every node is greater than everything in its left subtree and smaller than everything in its right subtree. That ordering lets search, insert and delete discard half the remaining tree at each step — O(h), which is O(log n) when the tree is balanced.',
    keyPoints: [
      'Search/insert: compare, go left or right, repeat until found or you reach an empty spot.',
      'Delete has three cases: leaf, one child, or two children (replace with the inorder successor).',
      'Inorder traversal yields the keys in sorted order.',
      'Inserting sorted data builds a chain (O(n) operations) — self-balancing trees (AVL, red-black) prevent that.',
    ],
    takeaway: 'Ordered data with O(log n) operations — as long as the tree stays balanced.',
    solutions: [
      {
        title: 'Search',
        explanation: 'Compare the target with the current node: equal means found; smaller goes left; larger goes right. Reaching an empty child means the key is not present. At most one root-to-leaf path is walked.',
        pseudocode: `def search(node, target):
    while node:
        if target == node.val:
            return node
        node = node.left if target < node.val else node.right
    return None`,
        svg: B.bstSearch(),
      },
      {
        title: 'Insert',
        explanation: 'Search for where the value would be; the empty spot you reach is where the new leaf attaches. Existing nodes never move, so insertion is O(h).',
        pseudocode: `def insert(node, v):
    if not node:
        return Node(v)
    if v < node.val:
        node.left = insert(node.left, v)
    else:
        node.right = insert(node.right, v)
    return node`,
        svg: B.bstInsertScene(),
      },
      {
        title: 'Delete',
        explanation: 'A leaf is simply removed; a node with one child is replaced by that child. With two children, copy in the inorder successor (smallest value of the right subtree), then delete that successor from the right subtree — it has at most one child.',
        pseudocode: `def delete(node, v):
    if not node: return None
    if v < node.val: node.left = delete(node.left, v)
    elif v > node.val: node.right = delete(node.right, v)
    else:
        if not node.left: return node.right
        if not node.right: return node.left
        s = node.right
        while s.left: s = s.left          # inorder successor
        node.val = s.val
        node.right = delete(node.right, s.val)
    return node`,
        svg: B.bstDeleteScene(),
      },
    ],
  },
  {
    title: 'Tries', section: 'Trees', topics: ['trie', 'tree', 'strings'],
    description: 'A trie (prefix tree) stores strings one character per edge, so words with a common prefix share the same path. Insert, search and prefix queries cost O(length of the word), independent of how many words are stored — ideal for autocomplete and dictionaries.',
    keyPoints: [
      'Each node maps a character to a child; a flag marks nodes where a word ends.',
      'search(word) must end on a word-end node; startsWith(prefix) only needs the path to exist.',
      'Space is proportional to the total characters stored, shared across common prefixes.',
      'Used for autocomplete, spell checking, longest-prefix matching (IP routing) and word-search puzzles.',
    ],
    takeaway: 'When many strings share prefixes, a trie gives O(word length) operations and cheap prefix queries.',
    solutions: [
      {
        title: 'Insert',
        explanation: 'Walk the word one character at a time from the root, following existing children and creating new nodes when a character is missing. Mark the last node as the end of a word.',
        pseudocode: `def insert(root, word):
    node = root
    for ch in word:
        if ch not in node.children:
            node.children[ch] = TrieNode()
        node = node.children[ch]
    node.is_end = True`,
        svg: B.trieInsert(),
      },
      {
        title: 'Search & Prefix',
        explanation: 'Follow the characters from the root; a missing child means the word (or prefix) is absent. For an exact word the final node must also be marked as a word end; for a prefix, reaching the node is enough.',
        pseudocode: `def walk(root, s):
    node = root
    for ch in s:
        node = node.children.get(ch)
        if node is None:
            return None
    return node

def search(root, w):      n = walk(root, w); return bool(n and n.is_end)
def starts_with(root, p): return walk(root, p) is not None`,
        svg: B.trieSearch(),
      },
    ],
  },

  // ----------------------------------------------- Balanced & Advanced Trees
  {
    title: 'Segment Tree', section: 'Balanced & Advanced Trees', topics: ['segment-tree', 'tree', 'range-queries'],
    description: 'A binary tree over index ranges where each node stores an aggregate (sum, min, max…) of its range. It answers range queries and supports point updates in O(log n), a sweet spot between an array (slow queries) and prefix sums (slow updates).',
    keyPoints: [
      'Leaves are single elements; every internal node combines its two children.',
      'Build is O(n); roughly 2n nodes (often stored in an array like a heap).',
      'Range query decomposes [l, r] into O(log n) fully-covered nodes.',
      'Point update fixes only the nodes on one root-to-leaf path. Lazy propagation extends it to range updates.',
    ],
    takeaway: 'Frequent range queries AND updates on an array? A segment tree makes both O(log n).',
    solutions: [
      {
        title: 'Build',
        explanation: 'Recursively split the range in half. A leaf stores the element; an internal node stores the combination (here the sum) of its children. Building bottom-up touches each node once, so it is O(n).',
        pseudocode: `def build(a, lo, hi):
    if lo == hi:
        return Node(lo, hi, a[lo])
    mid = (lo + hi) // 2
    left, right = build(a, lo, mid), build(a, mid + 1, hi)
    return Node(lo, hi, left.val + right.val, left, right)`,
        svg: B.segBuildScene(),
      },
      {
        title: 'Range Query',
        explanation: 'Visit nodes recursively: skip a node whose range is outside the query, take its value when it is fully inside, and otherwise recurse into both children. At most about two nodes per level are partially covered, hence O(log n).',
        pseudocode: `def query(node, l, r):
    if node.hi < l or node.lo > r:
        return 0                         # outside
    if l <= node.lo and node.hi <= r:
        return node.val                  # fully inside
    return query(node.left, l, r) + query(node.right, l, r)`,
        svg: B.segQueryScene(),
      },
      {
        title: 'Point Update',
        explanation: 'Walk down to the leaf containing the index, change it, and then fix every ancestor on the way back up. Only about log n nodes lie on that path, so the update is O(log n).',
        pseudocode: `def update(node, i, v):
    if node.lo == node.hi:
        node.val = v
        return
    mid = (node.lo + node.hi) // 2
    update(node.left if i <= mid else node.right, i, v)
    node.val = node.left.val + node.right.val   # recompute`,
        svg: B.segUpdateScene(),
      },
    ],
  },
  {
    title: 'Red-Black Trees', section: 'Balanced & Advanced Trees', topics: ['red-black-tree', 'tree', 'balanced'],
    description: 'A self-balancing binary search tree. Each node is red or black, and a few rules keep the longest root-to-leaf path at most twice the shortest, guaranteeing O(log n) search, insert and delete. Violations after an insert are repaired by recoloring and at most two rotations.',
    keyPoints: [
      'Rules: the root is black; a red node has no red child; every path from a node to its null leaves has the same number of black nodes.',
      'New nodes are inserted red, then fixed: red uncle → recolor; black uncle → rotate (one or two rotations).',
      'Height ≤ 2·log₂(n + 1), so every operation is O(log n).',
      'Used in std::map / TreeMap and the Linux scheduler; fewer rotations than AVL on writes.',
    ],
    takeaway: 'Recolor when the uncle is red, rotate when it is black — a few local fixes keep the tree balanced.',
    solutions: [
      {
        title: 'Insert & Rebalance',
        explanation: 'Insert like a normal BST, colouring the node red. If its parent is red, look at the uncle: a red uncle means recolor parent and uncle black and the grandparent red, then continue upward; a black uncle means rotate (after straightening a "triangle" with a first rotation). Finally make the root black.',
        pseudocode: `insert(z)            # BST insert, z.color = RED
while z.parent.color == RED:
    u = uncle(z)
    if u and u.color == RED:
        z.parent.color = u.color = BLACK
        z.parent.parent.color = RED
        z = z.parent.parent             # push the problem up
    else:
        if z is an inner child: rotate(z.parent)   # triangle -> line
        z.parent.color = BLACK
        z.parent.parent.color = RED
        rotate(z.parent.parent)         # opposite direction
root.color = BLACK`,
        svg: B.rbInsertScene(),
      },
      {
        title: 'Rotation',
        explanation: 'A rotation re-shapes two nodes locally without changing the inorder order: a left rotation lifts the right child y above x, makes x its left child, and hands y\'s old left subtree to x. It is O(1) — three pointer updates — and right rotation is its mirror.',
        pseudocode: `def rotate_left(x):
    y = x.right
    x.right = y.left            # beta moves to x
    if y.left: y.left.parent = x
    y.parent = x.parent         # y takes x's place
    replace_child(x.parent, x, y)
    y.left = x
    x.parent = y`,
        svg: B.rotationScene(),
      },
    ],
  },
  {
    title: 'B-Trees', section: 'Balanced & Advanced Trees', topics: ['b-tree', 'tree', 'databases'],
    description: 'A balanced multiway search tree where each node holds many sorted keys and has one more child than keys. Wide nodes make the tree very shallow, so a lookup touches only a few nodes — exactly what you want when each node is a disk page. All leaves sit at the same depth.',
    keyPoints: [
      'A node with k keys has k + 1 children; keys split the child ranges.',
      'Insert into a leaf; if it overflows, split around the median and push the median key up.',
      'Splits can cascade to the root, which is the only way the tree grows taller — so it stays perfectly balanced.',
      'Search, insert and delete are O(log n) node visits with a large base (the fan-out), so very few disk reads.',
    ],
    takeaway: 'Wide nodes, equal depth, split-and-promote on overflow: the structure behind database and filesystem indexes.',
    solutions: [
      {
        title: 'Insert & Split',
        explanation: 'Descend to the proper leaf and insert the key in sorted order. If the node now exceeds its maximum keys, split it: the median key moves up into the parent and the halves become two children. If the root splits, a new root is created.',
        pseudocode: `def insert(node, k):
    if node.leaf:
        node.keys.insert_sorted(k)
    else:
        child = node.child_for(k)
        split = insert(child, k)
        if split:
            node.keys.insert_sorted(split.mid)
            node.children.insert_after(child, split.right)
    if len(node.keys) > MAX:
        return split_around_median(node)   # (mid, right sibling)`,
        svg: B.bTreeScene(),
      },
    ],
  },
  {
    title: 'B+ Trees', section: 'Balanced & Advanced Trees', topics: ['b-plus-tree', 'tree', 'databases'],
    description: 'A B-tree variant where every key (and its data) lives in the leaves, internal nodes only hold signpost keys to route the search, and the leaves are linked in sorted order. That makes range scans a simple walk along the leaf chain, which is why most database indexes are B+ trees.',
    keyPoints: [
      'Internal nodes are smaller (no data), so even more of them fit in memory/cache.',
      'Every lookup ends at a leaf at the same depth: predictable performance.',
      'Leaves are linked, so a range query descends once and then follows the links.',
      'On a leaf split, the first key of the new leaf is COPIED up to the parent (a B-tree moves it up).',
    ],
    takeaway: 'Data in the leaves + linked leaves = fast point lookups and fast range scans.',
    solutions: [
      {
        title: 'Search & Range Scan',
        explanation: 'Point search: at each internal node pick the child whose key range contains the target, ending at a leaf. Range scan: descend once to the leaf holding the lower bound, then follow the next-leaf links collecting keys until you pass the upper bound.',
        pseudocode: `def range_scan(root, lo, hi):
    leaf = descend_to_leaf(root, lo)
    out = []
    while leaf:
        for k in leaf.keys:
            if k > hi: return out
            if k >= lo: out.append(k)
        leaf = leaf.next            # follow the leaf link
    return out`,
        svg: B.bPlusScene(),
      },
      {
        title: 'Insert & Split (copy-up)',
        explanation: 'Insert into the correct leaf. If it overflows, split it into two leaves and copy the first key of the right leaf up into the parent as a separator; the key also stays in the leaf. If the parent overflows, it splits like a B-tree internal node (that key moves up).',
        pseudocode: `def insert_leaf(leaf, k):
    leaf.keys.insert_sorted(k)
    if len(leaf.keys) > MAX:
        right = Leaf(leaf.keys[len(leaf.keys)//2:])
        leaf.keys = leaf.keys[:len(leaf.keys)//2]
        right.next, leaf.next = leaf.next, right
        return right.keys[0]            # COPY up into the parent`,
        svg: B.bPlusInsertScene(),
      },
    ],
  },

  // ----------------------------------------------------------- DFS and BFS
  {
    title: 'Depth-First Search', section: 'DFS & BFS', topics: ['dfs', 'graph', 'tree', 'recursion'],
    description: 'Explore as deep as possible along one path before backing up and trying the next. Implemented with recursion (the call stack) or an explicit stack, it visits every reachable vertex once and is the workhorse behind connectivity, cycle detection, flood fill and backtracking.',
    keyPoints: [
      'Mark vertices visited so cycles do not loop forever.',
      'O(V + E) time; O(V) space for the visited set and the stack/recursion depth.',
      'The visit order follows the neighbour order; the recursion path is the current "stack".',
      'Grid problems are graphs too: each cell is a vertex and its 4 neighbours are the edges (flood fill, island counting).',
    ],
    takeaway: 'Go deep, mark visited, backtrack. O(V + E), and the natural tool for "explore everything connected to this".',
    solutions: [
      {
        title: 'On a Graph',
        explanation: 'Start from a vertex, mark it visited, then recursively visit each unvisited neighbour. When a vertex has no unvisited neighbours left, the call returns and the search backtracks to the previous vertex. Green edges form the DFS tree.',
        pseudocode: `def dfs(u):
    visited.add(u)
    for v in adj[u]:
        if v not in visited:
            dfs(v)
# iterative: push u on a stack, pop, push unvisited neighbours`,
        svg: B.dfsGraph(),
      },
      {
        title: 'Grid — count islands',
        explanation: 'Scan every cell; when you meet unvisited land, you have found a new island — flood-fill it with DFS (visit the 4 neighbours recursively), marking cells so they are never counted twice. The number of flood fills started is the island count.',
        pseudocode: `def count_islands(g):
    seen, count = set(), 0
    def dfs(r, c):
        if not (0 <= r < R and 0 <= c < C) or g[r][c] == 0 or (r, c) in seen:
            return
        seen.add((r, c))
        for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
            dfs(r + dr, c + dc)
    for r in range(R):
        for c in range(C):
            if g[r][c] == 1 and (r, c) not in seen:
                count += 1; dfs(r, c)
    return count`,
        svg: B.dfsIslands(),
      },
    ],
  },
  {
    title: 'Breadth-First Search', section: 'DFS & BFS', topics: ['bfs', 'graph', 'tree', 'queue'],
    description: 'Explore level by level: visit the start, then all its neighbours, then their neighbours, using a queue. Because it expands in order of distance, the first time BFS reaches a vertex is along a path with the fewest edges, making it the standard shortest-path tool for unweighted graphs.',
    keyPoints: [
      'A queue holds the frontier; mark vertices when enqueued to avoid duplicates.',
      'O(V + E) time, O(V) space (the queue can hold a whole level).',
      'Distance = number of BFS levels from the source.',
      'Used for shortest paths in mazes/grids, level-order tree traversal, word ladders, multi-source spreading and bipartite checks.',
    ],
    takeaway: 'Queue + visited set = shortest path (fewest edges) from a source in O(V + E).',
    solutions: [
      {
        title: 'On a Graph',
        explanation: 'Dequeue a vertex, enqueue every unvisited neighbour with distance + 1, and repeat. The numbers above the nodes are the shortest distances from the start; green edges form the BFS tree.',
        pseudocode: `from collections import deque
dist = {start: 0}
q = deque([start])
while q:
    u = q.popleft()
    for v in adj[u]:
        if v not in dist:
            dist[v] = dist[u] + 1
            q.append(v)`,
        svg: B.bfsGraph(),
      },
      {
        title: 'Level Order on a Tree',
        explanation: 'Process the queue one whole level at a time: record len(queue) nodes, enqueue their children, and move on. The result is the tree grouped by depth — useful for right-side view, zigzag order and minimum depth.',
        pseudocode: `q, levels = deque([root]), []
while q:
    level = []
    for _ in range(len(q)):        # exactly one level
        node = q.popleft()
        level.append(node.val)
        if node.left:  q.append(node.left)
        if node.right: q.append(node.right)
    levels.append(level)`,
        svg: B.bfsLevelOrder(),
      },
      {
        title: 'Grid Shortest Path',
        explanation: 'Treat each open cell as a vertex with edges to its 4 neighbours. BFS from the start spreads one step per level; the first time it touches the goal, that level number is the shortest path length. Walls are simply never enqueued.',
        pseudocode: `q = deque([(sr, sc, 0)])
seen = {(sr, sc)}
while q:
    r, c, d = q.popleft()
    if (r, c) == goal:
        return d
    for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
        nr, nc = r + dr, c + dc
        if in_bounds(nr, nc) and grid[nr][nc] != '#' and (nr, nc) not in seen:
            seen.add((nr, nc)); q.append((nr, nc, d + 1))
return -1`,
        svg: B.bfsMaze(),
      },
    ],
  },

  // ----------------------------------------------------------------- Graphs
  {
    title: 'Graph Basics', section: 'Graphs', topics: ['graph', 'representation'],
    description: 'A graph is a set of vertices connected by edges, directed or undirected, weighted or not. How you store it decides what is cheap: an adjacency matrix gives O(1) edge lookups at O(V²) space, while an adjacency list uses O(V + E) space and is the default for sparse graphs.',
    keyPoints: [
      'Directed edges go one way; undirected edges appear in both endpoints\' lists.',
      'Adjacency list: dict/array of neighbour lists — iterate neighbours in O(degree).',
      'Adjacency matrix: V × V grid — checking one edge is O(1), listing neighbours is O(V).',
      'Trees are connected acyclic graphs; most traversal and shortest-path algorithms start from an adjacency list.',
    ],
    takeaway: 'Store sparse graphs as adjacency lists; use a matrix only for dense graphs or when you need O(1) edge checks.',
    solutions: [
      {
        title: 'Matrix vs List',
        explanation: 'The matrix marks cell [i][j] when an edge i–j exists (symmetric for undirected graphs). The list stores, per vertex, just its neighbours. Same graph, different trade-offs between lookup speed and memory.',
        pseudocode: `# adjacency list (undirected)
adj = {i: [] for i in range(n)}
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)

# adjacency matrix
m = [[0] * n for _ in range(n)]
for u, v in edges:
    m[u][v] = m[v][u] = 1`,
        svg: Cc.graphBasics(),
      },
    ],
  },
  {
    title: 'Topological Sort', section: 'Graphs', topics: ['graph', 'dag', 'topological-sort'],
    description: 'A linear ordering of the vertices of a directed acyclic graph (DAG) in which every edge points forward: each task appears after the tasks it depends on. Kahn\'s algorithm repeatedly removes vertices with no incoming edges.',
    keyPoints: [
      'Compute the indegree of every vertex; start a queue with the indegree-0 vertices.',
      'Pop a vertex, output it, and decrement the indegree of its neighbours; enqueue those that reach 0.',
      'If fewer than V vertices get output, the graph has a cycle and no valid order exists.',
      'O(V + E). A DFS that appends vertices in reverse finishing order is an alternative.',
    ],
    takeaway: 'Dependencies → topological order. Peel off indegree-0 vertices; leftovers mean a cycle.',
    solutions: [
      {
        title: "Kahn's Algorithm",
        explanation: 'Take any vertex with nothing left to wait for, add it to the order, and delete its outgoing edges, which may free more vertices. Repeat until the queue is empty. The order produced respects every dependency.',
        pseudocode: `indeg = {u: 0 for u in nodes}
for u in nodes:
    for v in adj[u]: indeg[v] += 1
q = deque(u for u in nodes if indeg[u] == 0)
order = []
while q:
    u = q.popleft(); order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0: q.append(v)
return order if len(order) == len(nodes) else None   # None = cycle`,
        svg: Cc.topoSort(),
      },
    ],
  },
  {
    title: 'Cycles & Bipartite Graphs', section: 'Graphs', topics: ['graph', 'cycle-detection', 'bipartite'],
    description: 'Two classic structural checks. A directed graph has a cycle exactly when DFS meets a vertex that is still on the current recursion path (a back edge). A graph is bipartite — its vertices can be split into two groups with no edge inside a group — exactly when it has no odd cycle, which a BFS 2-colouring detects.',
    keyPoints: [
      'Directed cycle: colour vertices white (new), gray (on the path), black (done); an edge to a gray vertex is a cycle.',
      'Undirected cycle: an edge to an already-visited vertex that is not the parent (or use Union-Find).',
      'Bipartite: colour the start, give neighbours the opposite colour; a clash on an edge means an odd cycle.',
      'All of these are O(V + E).',
    ],
    takeaway: 'Gray-to-gray means a directed cycle; same-colour neighbours mean an odd cycle (not bipartite).',
    solutions: [
      {
        title: 'Directed Cycle — DFS colors',
        explanation: 'Mark a vertex gray when DFS enters it and black when it finishes. If DFS follows an edge to a gray vertex, that vertex is an ancestor on the current path, so the edge closes a cycle. Edges to black vertices are harmless.',
        pseudocode: `state = {}                      # 1 = gray, 2 = black
def dfs(u):
    state[u] = 1
    for v in adj[u]:
        if state.get(v) == 1: return True       # back edge: cycle
        if v not in state and dfs(v): return True
    state[u] = 2
    return False`,
        svg: Cc.cycleDirected(),
      },
      {
        title: 'Bipartite ✓ — even cycle',
        explanation: 'BFS from any vertex, giving it colour 0 and every neighbour the opposite colour. If every edge ends up joining different colours, the graph is bipartite; an even cycle always 2-colours cleanly.',
        pseudocode: `color = {start: 0}
q = deque([start])
while q:
    u = q.popleft()
    for v in adj[u]:
        if v not in color:
            color[v] = 1 - color[u]; q.append(v)
        elif color[v] == color[u]:
            return False        # odd cycle
return True`,
        svg: Cc.bipartiteYes(),
      },
      {
        title: 'Bipartite ✗ — odd cycle',
        explanation: 'On a 5-cycle the alternating colours collide: going around an odd number of vertices, the last vertex gets the same colour as its neighbour. Finding two adjacent vertices with the same colour proves the graph is not bipartite.',
        pseudocode: `# same algorithm; on a 5-cycle:
# 0:A  1:B  4:B  2:A  3:A   -> edge 2-3 joins two A's
# odd cycles can never be 2-coloured`,
        svg: Cc.bipartiteNo(),
      },
    ],
  },
  {
    title: 'Strongly Connected Components', section: 'Graphs', topics: ['graph', 'scc', 'kosaraju'],
    description: 'In a directed graph, a strongly connected component (SCC) is a maximal set of vertices in which every vertex can reach every other. Kosaraju\'s algorithm finds them with two DFS passes: one to record finishing times, and one on the reversed graph, processing vertices from latest to earliest finish.',
    keyPoints: [
      'Pass 1: DFS the original graph; push each vertex when it finishes.',
      'Pass 2: reverse all edges, then DFS from vertices in decreasing finish order; each tree is one SCC.',
      'O(V + E). Tarjan\'s algorithm does it in a single DFS with low-link values.',
      'Collapsing every SCC to one node yields a DAG — useful for 2-SAT, dependency analysis and condensation graphs.',
    ],
    takeaway: 'Two DFS passes — finish order, then the reversed graph — peel the graph into its strongly connected pieces.',
    solutions: [
      {
        title: 'Pass 1 — finish order',
        explanation: 'Run DFS over the original graph and record each vertex as it finishes (after all of its descendants). The vertex that finishes last lies in a component that has no incoming edges from the others.',
        pseudocode: `order, seen = [], set()
def dfs1(u):
    seen.add(u)
    for v in adj[u]:
        if v not in seen: dfs1(v)
    order.append(u)             # post-order finish
for u in nodes:
    if u not in seen: dfs1(u)`,
        svg: Cc.sccPass1(),
      },
      {
        title: 'Pass 2 — reverse & collect',
        explanation: 'Reverse every edge. Taking vertices from last-finished to first-finished, start a DFS on the reversed graph from each unassigned one. Because edges between components now point the wrong way, each DFS can only reach its own component.',
        pseudocode: `radj = reverse(adj)
comp = {}
def dfs2(u, c):
    comp[u] = c
    for v in radj[u]:
        if v not in comp: dfs2(v, c)
c = 0
for u in reversed(order):
    if u not in comp:
        dfs2(u, c); c += 1      # one new SCC`,
        svg: Cc.sccPass2(),
      },
    ],
  },

  // -------------------------------------------------------- Shortest Paths
  {
    title: "Dijkstra's Algorithm", section: 'Shortest Paths', topics: ['graph', 'shortest-path', 'priority-queue'],
    description: 'Finds the shortest path from one source to every other vertex in a graph with non-negative edge weights. It repeatedly finalizes the closest unfinished vertex (using a min-heap) and relaxes its outgoing edges.',
    keyPoints: [
      'dist[source] = 0, others ∞; a min-heap orders vertices by tentative distance.',
      'Pop the closest vertex: its distance is final (no cheaper route can exist with non-negative weights).',
      'Relax: if dist[u] + w < dist[v], update dist[v] and push it.',
      'O((V + E) log V) with a binary heap. Fails with negative weights — use Bellman-Ford then.',
    ],
    takeaway: 'Greedy on distance: always finalize the nearest unfinished vertex, then relax its edges.',
    solutions: [
      {
        title: 'Relax & Pop',
        explanation: 'Start with A at distance 0. Each round pops the unfinished vertex with the smallest distance, marks it final, and tries to shorten the distances of its neighbours. Green edges end up forming the shortest-path tree.',
        pseudocode: `import heapq
dist = {s: 0}
pq = [(0, s)]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist.get(u, inf): continue     # stale entry
    for v, w in adj[u]:
        nd = d + w
        if nd < dist.get(v, inf):
            dist[v] = nd
            heapq.heappush(pq, (nd, v))`,
        svg: Cc.dijkstra(),
      },
    ],
  },
  {
    title: 'Bellman-Ford', section: 'Shortest Paths', topics: ['graph', 'shortest-path', 'dp'],
    description: 'Single-source shortest paths that also works with negative edge weights. It relaxes every edge V − 1 times: after k passes all shortest paths using at most k edges are correct. A further pass that still improves something reveals a negative cycle.',
    keyPoints: [
      'Initialize dist[source] = 0 and the rest ∞.',
      'Repeat V − 1 times: for every edge (u, v, w), relax dist[v] = min(dist[v], dist[u] + w).',
      'Stop early if a full pass changes nothing.',
      'O(V · E). A V-th pass that still relaxes an edge means a reachable negative cycle.',
    ],
    takeaway: 'Slower than Dijkstra but handles negative weights and detects negative cycles.',
    solutions: [
      {
        title: 'Relax Every Edge',
        explanation: 'Sweep over all edges, improving distances whenever a cheaper route is found. Information about shortest paths travels one edge further per pass, so V − 1 passes suffice. Here S→B→A (5 − 3 = 2) beats S→A (4), which Dijkstra would miss.',
        pseudocode: `dist = {v: inf for v in nodes}; dist[s] = 0
for _ in range(len(nodes) - 1):
    changed = False
    for u, v, w in edges:
        if dist[u] + w < dist[v]:
            dist[v] = dist[u] + w; changed = True
    if not changed: break
# one more pass improving anything => negative cycle`,
        svg: Cc.bellmanFord(),
      },
    ],
  },
  {
    title: 'Floyd-Warshall', section: 'Shortest Paths', topics: ['graph', 'shortest-path', 'dp'],
    description: 'Computes shortest paths between all pairs of vertices with a triple loop. After processing vertex k, d[i][j] is the shortest path from i to j that uses only vertices 0..k as intermediate stops. Simple, handles negative edges (but not negative cycles).',
    keyPoints: [
      'd[i][j] starts as the edge weight (0 on the diagonal, ∞ if no edge).',
      'For each intermediate k, for all i and j: d[i][j] = min(d[i][j], d[i][k] + d[k][j]).',
      'The k loop must be the OUTERMOST loop.',
      'O(V³) time, O(V²) space — practical for a few hundred vertices.',
    ],
    takeaway: 'Dynamic programming over "allowed intermediate vertices": try each vertex as a stop for every pair.',
    solutions: [
      {
        title: 'Try Every Middle Stop',
        explanation: 'For each vertex k in turn, check whether going i → k → j is shorter than the best known i → j and update the matrix. After all k, every entry is a true shortest distance.',
        pseudocode: `for k in range(n):
    for i in range(n):
        for j in range(n):
            if d[i][k] + d[k][j] < d[i][j]:
                d[i][j] = d[i][k] + d[k][j]`,
        svg: Cc.floydWarshall(),
      },
    ],
  },
  {
    title: 'A* Search', section: 'Shortest Paths', topics: ['graph', 'shortest-path', 'heuristic', 'priority-queue'],
    description: 'Dijkstra guided by a heuristic. Each vertex is prioritised by f = g + h, where g is the cost so far and h is an estimate of the remaining distance to the goal. With an admissible heuristic (never overestimates) A* is still optimal but explores far fewer vertices.',
    keyPoints: [
      'Priority queue ordered by f(n) = g(n) + h(n).',
      'Manhattan distance is a standard admissible heuristic on 4-direction grids.',
      'h = 0 reduces A* to Dijkstra; a perfect h marches straight to the goal.',
      'Widely used in game pathfinding and route planning.',
    ],
    takeaway: 'Dijkstra + a smart guess about the distance left, as long as the guess never overestimates.',
    solutions: [
      {
        title: 'Guided by f = g + h',
        explanation: 'Always expand the open cell with the smallest f. Cells along the optimal route keep f equal to the true cost (here 8), so the search heads towards the goal instead of spreading in all directions like BFS.',
        pseudocode: `open = [(h(start), 0, start)]
g = {start: 0}
while open:
    f, cost, u = heappop(open)
    if u == goal: return cost
    for v in neighbours(u):
        ng = cost + 1
        if ng < g.get(v, inf):
            g[v] = ng
            heappush(open, (ng + h(v), ng, v))`,
        svg: Cc.aStar(),
      },
    ],
  },

  // ------------------------------------------------------ MST & Union-Find
  {
    title: 'Union-Find', section: 'MST & Union-Find', topics: ['union-find', 'disjoint-set', 'graph'],
    description: 'A data structure that tracks a partition of elements into disjoint sets. find(x) returns the set\'s representative (root) and union(a, b) merges two sets. With union by size and path compression both operations run in nearly constant amortized time.',
    keyPoints: [
      'Each set is a tree stored in a parent[] array; a root is its own parent.',
      'Union by size/rank: attach the smaller tree under the larger root to keep trees shallow.',
      'Path compression: during find, point every visited node directly at the root.',
      'Amortized O(α(n)) per operation (inverse Ackermann — effectively constant). Used by Kruskal\'s MST, connected components and cycle detection.',
    ],
    takeaway: 'Dynamic connectivity in ~O(1): "are these two in the same group?" and "merge the groups".',
    solutions: [
      {
        title: 'Union & Find',
        explanation: 'Union finds both roots and links the smaller tree under the larger. Find walks parent pointers up to the root and, with path compression, re-points everything it passed directly at the root, so later finds are one hop.',
        pseudocode: `parent = list(range(n)); size = [1] * n
def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])    # path compression
    return parent[x]
def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb: return False
    if size[ra] < size[rb]: ra, rb = rb, ra
    parent[rb] = ra; size[ra] += size[rb]
    return True`,
        svg: Cc.unionFind(),
      },
    ],
  },
  {
    title: 'Minimum Spanning Tree', section: 'MST & Union-Find', topics: ['graph', 'mst', 'greedy'],
    description: 'A minimum spanning tree (MST) connects all vertices of a weighted undirected graph using V − 1 edges with the smallest possible total weight. Both Kruskal\'s and Prim\'s algorithms are greedy and produce an MST; they differ in how they grow it.',
    keyPoints: [
      'Cut property: the cheapest edge crossing any cut belongs to some MST — the basis for both algorithms.',
      'Kruskal: sort edges, add each unless it closes a cycle (checked with Union-Find). O(E log E).',
      'Prim: grow one tree from a start vertex, always adding the cheapest edge leaving it (heap). O(E log V).',
      'Kruskal suits sparse graphs and edge lists; Prim suits dense graphs.',
    ],
    takeaway: 'Greedy works: repeatedly take the cheapest safe edge — Kruskal across the whole graph, Prim outward from one vertex.',
    solutions: [
      {
        title: "Kruskal's — sort & union",
        explanation: 'Process edges from lightest to heaviest. An edge whose endpoints are already connected would form a cycle and is skipped; otherwise it is added and the two groups are merged. Stop after V − 1 edges.',
        pseudocode: `edges.sort(key=lambda e: e.w)
total = 0
for u, v, w in edges:
    if union(u, v):            # different components
        total += w
        chosen.append((u, v, w))
        if len(chosen) == n - 1: break`,
        svg: Cc.kruskal(),
      },
      {
        title: "Prim's — grow a tree",
        explanation: 'Start from any vertex. Among all edges with exactly one endpoint inside the tree, pick the cheapest and add its outside endpoint. Repeat until every vertex is in. A min-heap of crossing edges makes each step O(log V).',
        pseudocode: `import heapq
seen = {start}
pq = [(w, start, v) for v, w in adj[start]]
heapq.heapify(pq)
while pq and len(seen) < n:
    w, u, v = heapq.heappop(pq)
    if v in seen: continue
    seen.add(v); total += w
    for x, wx in adj[v]:
        if x not in seen: heapq.heappush(pq, (wx, v, x))`,
        svg: Cc.prim(),
      },
    ],
  },

  // ------------------------------------------------------------ DP Basics
  {
    title: 'Memoization (Top-Down)', section: 'DP Basics', topics: ['dp', 'memoization', 'recursion'],
    description: 'Dynamic programming starts from recursion: if the same subproblems are solved repeatedly, store each result the first time and reuse it. Plain recursion plus a cache turns exponential time into polynomial time without changing the recursive structure.',
    keyPoints: [
      'Two signs a problem fits DP: overlapping subproblems and optimal substructure.',
      'Define the state (what parameters identify a subproblem) and the recurrence.',
      'Add a memo (dict or array); check it before computing and store before returning.',
      'Time = (number of states) × (work per state); space = states + recursion depth.',
    ],
    takeaway: 'Write the recursion, then cache it. Each distinct state is computed once.',
    solutions: [
      {
        title: 'Fibonacci with a cache',
        explanation: 'The memo records each fib(n) the first time it is computed. A repeated call (dashed nodes) returns immediately instead of recursing again, so only O(n) distinct calls do real work — compare with the 15-call tree of the naive version.',
        pseudocode: `memo = {}
def fib(n):
    if n < 2:
        return n
    if n in memo:
        return memo[n]              # cache hit
    memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]`,
        svg: A.dpMemo(),
      },
    ],
  },
  {
    title: 'Tabulation (Bottom-Up)', section: 'DP Basics', topics: ['dp', 'tabulation'],
    description: 'Instead of recursing from the answer down, fill a table starting from the base cases and compute larger subproblems from smaller ones in a loop. There is no recursion overhead, and you can often shrink the table to a few variables.',
    keyPoints: [
      'Choose the table dimensions from the state, and an iteration order where dependencies are already filled.',
      'Initialize base cases, then apply the recurrence to every cell.',
      'The answer is a specific cell (often the last one).',
      'Space optimisation: if a row depends only on the previous one or two, keep just those.',
    ],
    takeaway: 'Same recurrence as memoization, evaluated iteratively from the base cases up.',
    solutions: [
      {
        title: 'Climbing Stairs',
        explanation: 'dp[i] is the number of ways to reach step i. You arrive from step i−1 (one step) or i−2 (two steps), so dp[i] = dp[i−1] + dp[i−2], starting from dp[0] = dp[1] = 1. Filling left to right needs only the two previous cells.',
        pseudocode: `dp = [1, 1]
for i in range(2, n + 1):
    dp.append(dp[i - 1] + dp[i - 2])
return dp[n]
# O(1) space: keep only a, b = b, a + b`,
        svg: A.dpStairs(),
      },
    ],
  },

  // ----------------------------------------------------------- DP Patterns
  {
    title: '1D DP', section: 'DP Patterns', topics: ['dp', 'arrays'],
    description: 'Problems whose state is a single index or value: dp[i] depends on a few earlier entries. They show up as "take it or leave it" choices, "fewest/most to reach a target" and "best ending at i" problems.',
    keyPoints: [
      'House Robber: dp[i] = max(dp[i−1], dp[i−2] + a[i]) — skip or take.',
      'Coin Change: dp[x] = min over coins of dp[x − c] + 1 — unbounded choices.',
      'Longest Increasing Subsequence: dp[i] = 1 + max dp[j] over smaller earlier values — O(n²) (or O(n log n) with binary search).',
      'Write the meaning of dp[i] in words first; the recurrence follows.',
    ],
    takeaway: 'Define dp[i] precisely, write the transition from earlier states, fill left to right.',
    solutions: [
      {
        title: 'House Robber',
        explanation: 'dp[i] is the best loot from houses 0..i with no two adjacent. At house i you either skip it (keep dp[i−1]) or rob it and add to dp[i−2]. The answer is the last cell.',
        pseudocode: `def rob(a):
    prev2, prev = 0, 0
    for x in a:
        prev2, prev = prev, max(prev, prev2 + x)
    return prev`,
        svg: A.dpRob(),
      },
      {
        title: 'Coin Change',
        explanation: 'dp[x] is the fewest coins that make amount x. For each x try every coin c ≤ x: using it costs dp[x − c] + 1. Take the minimum. Greedy fails here (coins 1,3,4 for 6): DP finds 3 + 3 instead of 4 + 1 + 1.',
        pseudocode: `dp = [0] + [inf] * amount
for x in range(1, amount + 1):
    for c in coins:
        if c <= x:
            dp[x] = min(dp[x], dp[x - c] + 1)
return dp[amount] if dp[amount] < inf else -1`,
        svg: A.dpCoin(),
      },
      {
        title: 'Longest Increasing Subsequence',
        explanation: 'dp[i] is the length of the longest increasing subsequence ending exactly at i: one more than the best dp[j] among earlier smaller values (or 1 if none). The answer is the maximum over all i.',
        pseudocode: `dp = [1] * n
for i in range(n):
    for j in range(i):
        if a[j] < a[i]:
            dp[i] = max(dp[i], dp[j] + 1)
return max(dp)`,
        svg: A.dpLIS(),
      },
    ],
  },
  {
    title: '2D DP', section: 'DP Patterns', topics: ['dp', 'grid', 'strings'],
    description: 'Problems with two changing parameters — a position in a grid, or positions in two strings — use a table dp[i][j]. Each cell is computed from its top, left and diagonal neighbours.',
    keyPoints: [
      'Grid paths: dp[r][c] = dp[r−1][c] + dp[r][c−1].',
      'Two-string problems (LCS, edit distance): dp[i][j] relates the first i characters of one string with the first j of the other.',
      'Add a row/column of base cases for the empty prefix.',
      'O(m × n) time and space; often reducible to O(n) by keeping only the previous row.',
    ],
    takeaway: 'Two parameters → a 2D table; fill it so that top, left and diagonal cells are ready first.',
    solutions: [
      {
        title: 'Grid Paths',
        explanation: 'The number of ways to reach cell (r, c) moving only right or down is the sum of the ways to reach the cell above and the cell to the left. The first row and column have exactly one path.',
        pseudocode: `dp = [[1] * cols for _ in range(rows)]
for r in range(1, rows):
    for c in range(1, cols):
        dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
return dp[-1][-1]`,
        svg: A.dpGrid(),
      },
      {
        title: 'Longest Common Subsequence',
        explanation: 'If the current letters match, extend the diagonal: dp[i][j] = dp[i−1][j−1] + 1. Otherwise take the better of dropping a letter from either string: max(dp[i−1][j], dp[i][j−1]). The bottom-right cell is the LCS length.',
        pseudocode: `dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        if a[i-1] == b[j-1]:
            dp[i][j] = dp[i-1][j-1] + 1
        else:
            dp[i][j] = max(dp[i-1][j], dp[i][j-1])
return dp[-1][-1]`,
        svg: A.dpLCS(),
      },
      {
        title: 'Edit Distance',
        explanation: 'dp[i][j] is the fewest insert/delete/replace operations to turn the first i letters of a into the first j of b. Equal letters cost nothing (copy the diagonal); otherwise 1 + the cheapest of replace (diagonal), delete (up) or insert (left).',
        pseudocode: `for i in range(m + 1): dp[i][0] = i
for j in range(n + 1): dp[0][j] = j
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if a[i-1] == b[j-1]:
            dp[i][j] = dp[i-1][j-1]
        else:
            dp[i][j] = 1 + min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1])`,
        svg: A.dpEdit(),
      },
    ],
  },
  {
    title: 'Knapsack', section: 'DP Patterns', topics: ['dp', 'knapsack'],
    description: 'Choose items with weights and values to maximize total value without exceeding a capacity. In the 0/1 version each item is used at most once; the DP table dp[i][w] records the best value using the first i items with capacity w.',
    keyPoints: [
      'dp[i][w] = max(dp[i−1][w], value_i + dp[i−1][w − weight_i]) — skip the item or take it.',
      'If the item is heavier than w, it cannot be taken: dp[i][w] = dp[i−1][w].',
      'O(items × capacity) time; a 1D array works if capacity is looped downwards.',
      'Variants: unbounded knapsack (loop capacity upwards), subset sum, partition equal subset, target-sum counting.',
    ],
    takeaway: 'Each item is a take-it-or-leave-it decision; the table remembers the best value for every capacity.',
    solutions: [
      {
        title: '0/1 Knapsack',
        explanation: 'Fill row by row: for each item and each capacity, compare skipping it (the value above) with taking it (its value plus the best for the remaining capacity in the row above). The bottom-right cell is the maximum value.',
        pseudocode: `dp = [[0] * (W + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    wt, val = items[i - 1]
    for w in range(1, W + 1):
        dp[i][w] = dp[i - 1][w]                   # skip
        if wt <= w:
            dp[i][w] = max(dp[i][w], val + dp[i - 1][w - wt])   # take
return dp[n][W]`,
        svg: A.dpKnap(),
      },
    ],
  },

  // --------------------------------------------------------------- Geometry
  {
    title: 'Convex Hull', section: 'Geometry', topics: ['geometry', 'convex-hull', 'sorting'],
    description: 'The convex hull of a set of points is the smallest convex polygon that contains them all — the shape of a rubber band stretched around nails. The monotone chain (Andrew\'s) algorithm sorts the points by x and builds the lower and upper chains with a stack, discarding any point that causes a non-left turn.',
    keyPoints: [
      'Cross product of (a→b, a→c) tells the turn direction: positive = counter-clockwise (left), ≤ 0 = clockwise or collinear.',
      'Lower hull: scan left to right; while the last two points and the new one do not turn left, pop.',
      'Upper hull: repeat scanning right to left; joining the chains gives the full hull.',
      'O(n log n) for the sort, O(n) for the scans. Graham scan and Jarvis march are alternatives.',
    ],
    takeaway: 'Sort, then keep only left turns with a stack — popping every point that falls inside.',
    solutions: [
      {
        title: 'Lower Hull',
        explanation: 'Sort points by x. Walk left to right, pushing each point onto the chain. Before pushing, pop the last point while the turn (second-to-last, last, new) is not a counter-clockwise turn, because that last point lies inside the hull.',
        pseudocode: `pts.sort()
lower = []
for p in pts:
    while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
        lower.pop()                 # not a left turn: inside
    lower.append(p)`,
        svg: Cc.hullLower(),
      },
      {
        title: 'Upper Hull & Result',
        explanation: 'Run the same scan from right to left to build the upper chain. The two chains share their endpoints; concatenating them (dropping the duplicates) gives the hull vertices in counter-clockwise order.',
        pseudocode: `upper = []
for p in reversed(pts):
    while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
        upper.pop()
    upper.append(p)
return lower[:-1] + upper[:-1]      # hull, counter-clockwise`,
        svg: Cc.hullUpper(),
      },
    ],
  },
];


// ---- additions: greedy topic + more DP patterns ---------------------------
const byTitle = t => MORE.find(c => c.title === t);

byTitle('1D DP').solutions.push(
  {
    title: 'Decode Ways',
    explanation: 'dp[i] counts the ways to decode the first i digits. A single digit 1–9 extends dp[i−1]; a valid two-digit number 10–26 also extends dp[i−2]. Add whichever transitions are allowed — it is climbing stairs with validity checks.',
    pseudocode: `dp = [1, 1]                       # dp[0] = empty, dp[1] = first digit ok
for i in range(2, len(s) + 1):
    ways = 0
    if s[i-1] != '0':
        ways += dp[i-1]               # one digit
    if 10 <= int(s[i-2:i]) <= 26:
        ways += dp[i-2]               # two digits
    dp.append(ways)
return dp[-1]`,
    svg: D.dpDecode(),
  },
  {
    title: 'Word Break',
    explanation: 'dp[i] is true if the first i letters can be split into dictionary words. It is true when some earlier position j has dp[j] true and s[j:i] is a word. dp[0] = true (the empty prefix) seeds the chain.',
    pseudocode: `words = set(dict)
dp = [True] + [False] * len(s)
for i in range(1, len(s) + 1):
    for j in range(i):
        if dp[j] and s[j:i] in words:
            dp[i] = True
            break
return dp[-1]`,
    svg: D.dpWordBreak(),
  },
);

byTitle('2D DP').solutions.push({
  title: 'Min Path Sum',
  explanation: 'Each cell stores the cheapest cost to reach it: its own cost plus the cheaper of the cell above and the cell to the left. The first row and column are running sums. The bottom-right cell is the answer — and the table lets you trace the path back.',
  pseudocode: `for r in range(rows):
    for c in range(cols):
        if r == 0 and c == 0:   dp[r][c] = cost[r][c]
        elif r == 0:            dp[r][c] = dp[r][c-1] + cost[r][c]
        elif c == 0:            dp[r][c] = dp[r-1][c] + cost[r][c]
        else:                   dp[r][c] = cost[r][c] + min(dp[r-1][c], dp[r][c-1])
return dp[-1][-1]`,
  svg: D.dpMinPath(),
});

byTitle('Knapsack').solutions.push(
  {
    title: 'Unbounded — Coin Change II',
    explanation: 'Count the combinations that make an amount when each coin can be reused. Loop over coins on the OUTSIDE and amounts inside: dp[x] += dp[x − coin]. That order counts each combination once; swapping the loops would count 2+1 and 1+2 as different.',
    pseudocode: `dp = [1] + [0] * amount
for coin in coins:                 # coins outside -> combinations
    for x in range(coin, amount + 1):
        dp[x] += dp[x - coin]
return dp[amount]`,
    svg: D.dpCoinWays(),
  },
  {
    title: 'Subset Sum',
    explanation: 'A boolean knapsack: dp[s] says whether some subset sums to s. For each number, update sums from high to low (so the number is used at most once): dp[s] |= dp[s − num]. Partition-equal-subset is subset sum with target = total/2.',
    pseudocode: `dp = [True] + [False] * target
for x in nums:
    for s in range(target, x - 1, -1):   # downwards: use x once
        dp[s] = dp[s] or dp[s - x]
return dp[target]`,
    svg: D.dpSubsetSum(),
  },
);

MORE.push(
  // ------------------------------------------------------------- Advanced DP
  {
    title: 'Interval DP', section: 'Advanced DP', topics: ['dp', 'interval-dp'],
    description: 'DP over contiguous ranges [i, j]. The answer for a range is built from answers for smaller ranges inside it, so the table is filled by increasing range length. It fits problems about splitting, merging or matching the two ends of a segment.',
    keyPoints: [
      'State dp[i][j] = best answer for the substring / sub-array i..j.',
      'Transition either looks at both ends (palindromes) or tries every split point k between i and j (matrix chain, burst balloons).',
      'Fill by length: all length-1 ranges first, then length 2, and so on.',
      'Usually O(n²) states; with a split loop, O(n³) time.',
    ],
    takeaway: 'When a problem is about ranges, define dp[i][j] and grow ranges from small to large.',
    solutions: [
      {
        title: 'Palindromic Subsequence',
        explanation: 'For s[i..j]: if the two ends match they wrap the best palindrome of the inside (+2); otherwise drop one end and take the better result. Cells are filled in order of increasing length; the top-right cell is the answer.',
        pseudocode: `dp = [[0] * n for _ in range(n)]
for i in range(n): dp[i][i] = 1
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        if s[i] == s[j]:
            dp[i][j] = dp[i+1][j-1] + 2
        else:
            dp[i][j] = max(dp[i+1][j], dp[i][j-1])
return dp[0][n-1]`,
        svg: D.dpPalSub(),
      },
      {
        title: 'Matrix Chain Multiplication',
        explanation: 'To multiply matrices i..j you split at some k, multiply each side, then multiply the two results. Try every k and keep the cheapest: dp[i][j] = min(dp[i][k] + dp[k+1][j] + p[i]·p[k+1]·p[j+1]). The parenthesisation changes the cost enormously.',
        pseudocode: `for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        dp[i][j] = min(
            dp[i][k] + dp[k+1][j] + p[i] * p[k+1] * p[j+1]
            for k in range(i, j)
        )
return dp[0][n-1]`,
        svg: D.dpMatrixChain(),
      },
    ],
  },
  {
    title: 'State Machine DP', section: 'Advanced DP', topics: ['dp', 'state-machine', 'stocks'],
    description: 'Model the problem as a small set of states with allowed transitions, and keep one DP value per state per step. The stock-trading family (cooldown, transaction fees, at most k trades) is the classic example: each day you are holding, just sold, or resting.',
    keyPoints: [
      'Name the states (e.g. hold, sold, rest) and draw the arrows between them.',
      'Each state\'s new value is the best over the states that can move into it.',
      'Often only the previous day matters, so O(1) space.',
      'Add a dimension (transactions left) for "at most k trades" variants.',
    ],
    takeaway: 'Draw the state diagram first; the recurrence is just "best over incoming arrows".',
    solutions: [
      {
        title: 'Stock with Cooldown',
        explanation: 'hold = max(keep holding, buy after resting); sold = hold + price (sell today); rest = max(keep resting, come from a sale yesterday). The cooldown shows up because buying only comes from rest, never directly from sold. The answer is the best of sold or rest on the last day.',
        pseudocode: `hold, sold, rest = -prices[0], float('-inf'), 0
for p in prices[1:]:
    hold, sold, rest = (
        max(hold, rest - p),     # keep, or buy (only from rest)
        hold + p,                # sell today
        max(rest, sold),         # rest again, or cool down after a sale
    )
return max(sold, rest)`,
        svg: D.dpStocks(),
      },
    ],
  },
  {
    title: 'Tree DP', section: 'Advanced DP', topics: ['dp', 'tree'],
    description: 'DP on a tree: each node computes a small result from its children\'s results (postorder), usually as a pair describing two scenarios, such as "this node is taken" vs "not taken". One pass over the tree solves the whole problem in O(n).',
    keyPoints: [
      'Recurse on children first, then combine at the node.',
      'Return a tuple of states (e.g. rob, skip) instead of a single number.',
      'The pair makes the dependence on the parent explicit, avoiding recomputation.',
      'Same idea: tree diameter, maximum independent set, tree coloring, subtree counts.',
    ],
    takeaway: 'Solve each subtree for both "parent used" and "parent not used" cases, and combine upward.',
    solutions: [
      {
        title: 'House Robber III',
        explanation: 'Each node returns (rob, skip): robbing it forces both children to be skipped; skipping it lets each child take its better option. The root\'s best of the pair is the answer, found in one postorder visit per node.',
        pseudocode: `def dfs(node):
    if not node:
        return (0, 0)                      # (rob, skip)
    lr, ls = dfs(node.left)
    rr, rs = dfs(node.right)
    rob  = node.val + ls + rs              # children must be skipped
    skip = max(lr, ls) + max(rr, rs)       # children free to choose
    return (rob, skip)
return max(dfs(root))`,
        svg: D.dpTreeRob(),
      },
    ],
  },

  // ------------------------------------------------------------------ Greedy
  {
    title: 'Greedy Basics', section: 'Greedy', topics: ['greedy'],
    description: 'A greedy algorithm builds a solution by always taking the choice that looks best right now and never reconsidering. It is fast and simple, but only correct when a local best choice is provably part of some global optimum — otherwise you need dynamic programming.',
    keyPoints: [
      'Typical shape: sort (or use a heap), then make one pass picking the best available option.',
      'Correctness is justified with an exchange argument: swapping an optimal solution\'s first choice for the greedy one never makes it worse.',
      'Greedy works for coin change only on special coin systems (1/5/10/25); with {1, 3, 4} it fails.',
      'If a counter-example exists, switch to DP: it considers all choices through its table.',
    ],
    takeaway: 'Greedy = best local choice, no regrets. Use it only when you can argue (or test) that local optimum equals global optimum.',
    solutions: [
      {
        title: 'When Greedy Fails',
        explanation: 'Making 6 from {1, 3, 4}: greedy takes 4 first (largest) and ends with 4+1+1 = 3 coins, but 3+3 needs only 2. With coins {1, 5, 10, 25} greedy is optimal. Same algorithm, different guarantee — always check the structure of the problem.',
        pseudocode: `def greedy_coins(coins, amount):
    count = 0
    for c in sorted(coins, reverse=True):
        count += amount // c
        amount %= c
    return count        # optimal for 1/5/10/25, NOT for {1,3,4}`,
        svg: D.coinGreedy(),
      },
    ],
  },
  {
    title: 'Interval Scheduling', section: 'Greedy', topics: ['greedy', 'intervals', 'sorting'],
    description: 'A family of problems on ranges of time or position: choose the most non-overlapping ones, merge overlapping ones, or count how many rooms are needed. Sorting by the right key (end time or start time) makes a single greedy sweep correct.',
    keyPoints: [
      'Maximum non-overlapping intervals: sort by END time, take each interval that starts after the last taken one ends.',
      'Merge intervals: sort by START, extend the last merged interval while the next one overlaps it.',
      'Minimum rooms/resources: sort by start and keep a min-heap of end times.',
      'All are O(n log n), dominated by the sort.',
    ],
    takeaway: 'Sort intervals by the right key, then sweep once. End time for "fit the most", start time for "merge / overlap".',
    solutions: [
      {
        title: 'Activity Selection',
        explanation: 'Finishing earliest leaves the most room for later activities. Sort by end time, take the first, then take every interval whose start is ≥ the end of the last taken one. An exchange argument shows no other choice can fit more.',
        pseudocode: `intervals.sort(key=lambda x: x[1])      # by end time
count, last_end = 0, float('-inf')
for start, end in intervals:
    if start >= last_end:
        count += 1
        last_end = end
return count`,
        svg: D.intervalSchedule(),
      },
      {
        title: 'Merge Intervals',
        explanation: 'Sort by start. Keep a result list: if the next interval starts at or before the end of the last result interval they overlap, so extend that end to the larger of the two; otherwise start a new result interval.',
        pseudocode: `intervals.sort()
merged = [intervals[0]]
for s, e in intervals[1:]:
    if s <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], e)   # overlap
    else:
        merged.append([s, e])                   # gap`,
        svg: D.mergeIntervals(),
      },
      {
        title: 'Meeting Rooms (min-heap)',
        explanation: 'Sort meetings by start and keep a min-heap of the end times of rooms in use. If the earliest-ending room is free by the time the next meeting starts, reuse it (pop, push the new end); otherwise open a new room. The heap size is the number of rooms needed.',
        pseudocode: `import heapq
meetings.sort()
rooms = []                                  # min-heap of end times
for start, end in meetings:
    if rooms and rooms[0] <= start:
        heapq.heapreplace(rooms, end)       # reuse a room
    else:
        heapq.heappush(rooms, end)          # need a new room
return len(rooms)`,
        svg: D.meetingRooms(),
      },
    ],
  },
  {
    title: 'Jump Game', section: 'Greedy', topics: ['greedy', 'arrays'],
    description: 'Given jump lengths on an array, decide whether the end is reachable, or find the fewest jumps to get there. The greedy insight is to track the farthest index you could reach rather than exploring every path.',
    keyPoints: [
      'Reachability: keep farthest = max(farthest, i + nums[i]); if i ever exceeds farthest you are stuck.',
      'Minimum jumps: treat the reachable region as BFS layers — when you pass the end of the current layer, count a jump.',
      'Both are single passes: O(n) time, O(1) space.',
      'Greedy works because reaching farther never hurts — any index before the frontier is also reachable.',
    ],
    takeaway: 'Track the reachable frontier instead of every path: one pass answers both questions.',
    solutions: [
      {
        title: 'Can Reach the End',
        explanation: 'Scan left to right maintaining the farthest reachable index. If the current index is beyond it, the end is unreachable. If farthest ever covers the last index, it is reachable.',
        pseudocode: `far = 0
for i, jump in enumerate(nums):
    if i > far:
        return False          # stuck before reaching i
    far = max(far, i + jump)
    if far >= len(nums) - 1:
        return True
return True`,
        svg: D.jumpGame(),
      },
      {
        title: 'Minimum Jumps',
        explanation: 'Think of each jump as a BFS layer: all indices reachable with k jumps form a window. While scanning the window track the farthest reach; when you hit the window\'s end, you must jump, and the farthest index becomes the next window\'s end.',
        pseudocode: `jumps = cur_end = far = 0
for i in range(len(nums) - 1):
    far = max(far, i + nums[i])
    if i == cur_end:          # end of this layer
        jumps += 1
        cur_end = far
return jumps`,
        svg: D.jumpGame2(),
      },
    ],
  },
  {
    title: 'Huffman Coding', section: 'Greedy', topics: ['greedy', 'heap', 'tree', 'compression'],
    description: 'Builds an optimal prefix code for compression: frequent symbols get short bit strings, rare ones get long strings, and no code is a prefix of another. The greedy step repeatedly merges the two least frequent nodes using a min-heap, producing a binary tree whose root-to-leaf paths are the codes.',
    keyPoints: [
      'Start with one leaf per symbol (weight = frequency) in a min-heap.',
      'Repeat: pop the two smallest, merge into a node whose weight is their sum, push it back.',
      'Read codes off the final tree: left edge = 0, right edge = 1.',
      'O(n log n); minimizes the total encoded length among all prefix codes.',
    ],
    takeaway: 'Always merge the two rarest nodes — greedy on a heap gives an optimal prefix code.',
    solutions: [
      {
        title: 'Build the Tree',
        explanation: 'Each iteration removes the two lowest-frequency nodes, joins them under a new parent, and reinserts the parent. After n−1 merges one tree remains; symbols near the root (frequent ones) get the shortest codes.',
        pseudocode: `import heapq
heap = [(f, i, Leaf(ch)) for i, (ch, f) in enumerate(freq.items())]
heapq.heapify(heap)
while len(heap) > 1:
    f1, _, a = heapq.heappop(heap)
    f2, _, b = heapq.heappop(heap)
    heapq.heappush(heap, (f1 + f2, next_id(), Node(a, b)))
root = heap[0][2]      # walk it: left = '0', right = '1'`,
        svg: D.huffman(),
      },
    ],
  },
  {
    title: 'Fractional Knapsack', section: 'Greedy', topics: ['greedy', 'sorting'],
    description: 'Like knapsack, but items can be split, so you can take any fraction. The greedy rule — take items in decreasing value-per-weight order, splitting the last one — is optimal here, whereas the 0/1 version needs dynamic programming.',
    keyPoints: [
      'Compute value/weight for every item and sort descending.',
      'Take whole items while they fit; take a fraction of the next one to fill the bag.',
      'O(n log n) for the sort.',
      'Splittability is what makes greedy valid — with indivisible items the best ratio can waste capacity.',
    ],
    takeaway: 'When items are divisible, best value-per-weight first is optimal; when they are not, use DP.',
    solutions: [
      {
        title: 'Best Ratio First',
        explanation: 'Sort by value per kg: A (6), B (5), C (4). Take all of A and B (30kg), then fill the remaining 20kg with two thirds of C, for a total of 60 + 100 + 80 = 240.',
        pseudocode: `items.sort(key=lambda it: it.value / it.weight, reverse=True)
total, room = 0, capacity
for it in items:
    take = min(it.weight, room)
    total += it.value * take / it.weight
    room -= take
    if room == 0: break
return total`,
        svg: D.fracKnapsack(),
      },
    ],
  },
);

module.exports = { MORE };
