"""Curated, offline lesson content used by the mock AI provider.

The content is deliberately structured exactly like real model output. When an
AI key is configured the same schema is used, so switching providers requires no
frontend or database changes.
"""

from __future__ import annotations

import copy

CURATED: dict[str, dict] = {
    "binary-search": {
        "summary": (
            "Binary search finds a value in a sorted array by repeatedly halving the "
            "search interval. Each comparison discards the half that cannot contain "
            "the target, so a list of a million values takes only about twenty checks."
        ),
        "objectives": [
            "Explain why binary search requires a sorted collection",
            "Trace the low, high, and mid pointers through a search",
            "Derive the O(log n) time complexity from the halving process",
        ],
        "prerequisites": ["Arrays and zero-based indexing", "Sorted order", "Basic logarithms"],
        "sections": [
            {
                "heading": "The sorted array is the contract",
                "body": (
                    "Binary search is not a general-purpose search. Its correctness depends "
                    "on the data being sorted. At every step the algorithm compares the "
                    "target with the middle element; because the array is ordered, it knows "
                    "that everything to the left is smaller and everything to the right is "
                    "larger. If the input is unsorted, that inference is invalid and the "
                    "search can silently miss a value that is present."
                ),
                "key_points": [
                    "Precondition: the collection is sorted",
                    "The middle element divides the remaining candidates",
                    "Compute mid as low + (high - low) // 2 to avoid overflow",
                ],
            },
            {
                "heading": "Halving the problem",
                "body": (
                    "Start with low at index 0 and high at the last index. Compare the "
                    "target with array[mid]. If they match, return mid. If the target is "
                    "smaller, move high to mid - 1; if it is larger, move low to mid + 1. "
                    "When low becomes greater than high, the search space is empty and the "
                    "target is absent. The loop performs one comparison per halving."
                ),
                "key_points": [
                    "Three outcomes: found, search left, search right",
                    "The active window shrinks from n to n/2 to n/4",
                    "An empty window (low > high) means not found",
                ],
            },
            {
                "heading": "Why the cost is logarithmic",
                "body": (
                    "After k comparisons at most n / 2^k elements remain. The search ends "
                    "when that quantity falls below one, which happens after about log₂(n) "
                    "comparisons. For one million elements that is roughly twenty checks. "
                    "The same halving idea powers binary search trees, balanced indexes, "
                    "and many divide-and-conquer algorithms."
                ),
                "key_points": [
                    "Time complexity: O(log n)",
                    "Space complexity: O(1) for the iterative version",
                    "The array must support fast random access",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "What precondition must hold before binary search can be used?",
                "options": [
                    "The array must contain unique values",
                    "The array must be sorted",
                    "The array length must be a power of two",
                    "The target must be the first element",
                ],
                "answer_index": 1,
                "explanation": "Binary search discards half the array based on ordering, so the data must be sorted.",
            },
            {
                "prompt": "In [2, 4, 6, 8, 10, 12], what is the first midpoint value compared when searching for 8?",
                "options": ["4", "6", "8", "10"],
                "answer_index": 1,
                "explanation": "low = 0 and high = 5, so mid = 2 and the value at index 2 is 6.",
            },
            {
                "prompt": "If the target is larger than the middle value, which part of the array is discarded?",
                "options": [
                    "The left half, including the midpoint",
                    "The right half, including the midpoint",
                    "Only the midpoint",
                    "No part; the array is searched again",
                ],
                "answer_index": 0,
                "explanation": "If the target is larger, it cannot be in the sorted left half, so low moves to mid + 1.",
            },
        ],
        "related": ["Linear Search", "Binary Search Trees", "Sorting Algorithms"],
        "visualization": {
            "key": "array-search",
            "params": {"algorithm": "binary", "target": 44},
            "caption": "Step through the comparisons and watch the active window shrink.",
        },
    },
    "linear-search": {
        "summary": (
            "Linear search checks elements one by one until it finds the target or reaches "
            "the end. It is simple, works on unsorted data, and is the right choice for "
            "small collections or a single unsorted pass."
        ),
        "objectives": [
            "Describe the sequential scan performed by linear search",
            "Compare its best, average, and worst-case costs",
            "Decide when linear search is preferable to binary search",
        ],
        "prerequisites": ["Arrays and iteration", "Basic comparison operations"],
        "sections": [
            {
                "heading": "One element at a time",
                "body": (
                    "Linear search starts at index zero and compares each element with the "
                    "target. It stops immediately on a match. If it reaches the end without "
                    "a match, the target is not present. There are no ordering requirements, "
                    "which makes it the fallback when the data cannot be sorted or is only "
                    "searched once."
                ),
                "key_points": [
                    "Works on sorted and unsorted data",
                    "Best case: target is the first element, O(1)",
                    "Worst case: target is last or absent, O(n)",
                ],
            },
            {
                "heading": "Cost and trade-offs",
                "body": (
                    "For n elements, the worst case performs n comparisons, so time grows "
                    "linearly. If you will search the same large collection many times, "
                    "sorting it once and using binary search is usually cheaper overall. If "
                    "you search once, sorting first may cost more than a single linear pass."
                ),
                "key_points": [
                    "Average case: n/2 comparisons",
                    "No extra memory required",
                    "Repeated searches favour sorting plus binary search",
                ],
            },
            {
                "heading": "Reading the visualisation",
                "body": (
                    "In the array lab, each comparison highlights the current element. "
                    "Watch how the pointer moves from left to right; unlike binary search, "
                    "the candidate window shrinks by one each step rather than by half. "
                    "Change the target to see the best case, worst case, and an unsuccessful "
                    "search."
                ),
                "key_points": [
                    "The scan is sequential, not halving",
                    "An absent target forces a full scan",
                    "The algorithm is stable and easy to reason about",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "Which statement about linear search is true?",
                "options": [
                    "It requires sorted input",
                    "It works on unsorted input",
                    "It always runs in O(log n)",
                    "It can only find numbers",
                ],
                "answer_index": 1,
                "explanation": "Linear search compares elements sequentially and does not depend on order.",
            },
            {
                "prompt": "What is the worst-case time complexity of linear search on n elements?",
                "options": ["O(1)", "O(log n)", "O(n)", "O(n²)"],
                "answer_index": 2,
                "explanation": "In the worst case every element is checked once, giving O(n).",
            },
            {
                "prompt": "When is linear search likely the better choice?",
                "options": [
                    "When the data is huge and searched repeatedly",
                    "When the data is unsorted and searched only once",
                    "When the data is sorted and stored in an array",
                    "When you need guaranteed logarithmic time",
                ],
                "answer_index": 1,
                "explanation": "Sorting has a cost; for a single unsorted search, one linear pass is often cheaper.",
            },
        ],
        "related": ["Binary Search", "Sorting Algorithms", "Big-O Notation"],
        "visualization": {
            "key": "array-search",
            "params": {"algorithm": "linear", "target": 67},
            "caption": "See why an absent or late target forces a full scan.",
        },
    },
    "bubble-sort": {
        "summary": (
            "Bubble sort repeatedly compares adjacent elements and swaps them when they "
            "are out of order. After each pass the next-largest value has bubbled to the "
            "end of the array."
        ),
        "objectives": [
            "Trace adjacent comparisons and swaps during a pass",
            "Explain why each pass fixes one more element at the end",
            "State the best and worst-case complexity and stability",
        ],
        "prerequisites": ["Arrays", "Loops and swapping", "Big-O notation"],
        "sections": [
            {
                "heading": "Adjacent comparisons",
                "body": (
                    "For each pair of neighbours, bubble sort asks whether the left value "
                    "is larger than the right. If it is, the two values swap. Moving from "
                    "left to right pushes larger values toward the end, exactly like bubbles "
                    "rising in a liquid. One complete pass guarantees that the largest "
                    "remaining value reaches its final position."
                ),
                "key_points": [
                    "Only adjacent elements are compared",
                    "Each swap fixes a local inversion",
                    "One pass places the maximum at the end",
                ],
            },
            {
                "heading": "Repeating with a smaller range",
                "body": (
                    "After the first pass, the last element is sorted, so the next pass can "
                    "stop one position earlier. A useful optimization tracks whether any "
                    "swap occurred; if a pass makes no swaps, the array is already sorted "
                    "and the algorithm can stop early. This makes bubble sort O(n) on "
                    "already-sorted input."
                ),
                "key_points": [
                    "The sorted suffix grows by one each pass",
                    "No swaps in a pass means the array is sorted",
                    "Best case O(n), worst case O(n²)",
                ],
            },
            {
                "heading": "Stability and practical use",
                "body": (
                    "Bubble sort is stable: equal values keep their relative order because "
                    "the comparison uses strict greater-than. It is also in-place. Despite "
                    "those nice properties, its quadratic comparison count makes it a poor "
                    "choice for large datasets; it is best used for teaching, tiny arrays, "
                    "or nearly sorted data with the early-exit optimization."
                ),
                "key_points": [
                    "Stable and in-place",
                    "Rarely the fastest general-purpose sort",
                    "The swap flag enables early termination",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "After one complete bubble-sort pass, what is guaranteed?",
                "options": [
                    "The array is fully sorted",
                    "The smallest value is at the front",
                    "The largest value is at the end",
                    "Half of the array is sorted",
                ],
                "answer_index": 2,
                "explanation": "Each pass moves the largest remaining value to the end of the active range.",
            },
            {
                "prompt": "What is bubble sort's best-case time complexity with an early-exit flag?",
                "options": ["O(1)", "O(n)", "O(n log n)", "O(n²)"],
                "answer_index": 1,
                "explanation": "A single pass with no swaps proves the array is sorted, so the best case is O(n).",
            },
            {
                "prompt": "Why is bubble sort considered stable?",
                "options": [
                    "It uses extra memory",
                    "Equal elements keep their relative order",
                    "It always terminates early",
                    "It sorts in one pass",
                ],
                "answer_index": 1,
                "explanation": "Strict greater-than comparisons avoid swapping equal values, preserving their order.",
            },
        ],
        "related": ["Selection Sort", "Insertion Sort", "Sorting Algorithms"],
        "visualization": {
            "key": "sorting",
            "params": {"algorithm": "bubble"},
            "caption": "Play the sort and watch the largest bars settle at the end of each pass.",
        },
    },
    "selection-sort": {
        "summary": (
            "Selection sort scans the unsorted region for its smallest value and swaps "
            "that value into the next sorted position. It performs at most n - 1 swaps, "
            "which makes it attractive when writes are expensive."
        ),
        "objectives": [
            "Describe how the sorted prefix grows each iteration",
            "Count the comparisons and swaps performed",
            "Explain why selection sort is not stable by default",
        ],
        "prerequisites": ["Arrays", "Loops", "Minimum-finding"],
        "sections": [
            {
                "heading": "Find the minimum, then place it",
                "body": (
                    "At iteration i, the prefix before i is already sorted. Selection sort "
                    "searches indices i through n - 1 for the smallest value and swaps it "
                    "with position i. The sorted prefix grows by one every iteration and "
                    "no value in it ever moves again."
                ),
                "key_points": [
                    "The sorted prefix is final after each swap",
                    "Exactly n - 1 swaps in the worst case",
                    "Comparisons remain O(n²)",
                ],
            },
            {
                "heading": "Swaps versus comparisons",
                "body": (
                    "Selection sort always performs about n(n - 1)/2 comparisons regardless "
                    "of the input order. Unlike bubble or insertion sort, it cannot detect "
                    "that the data is already sorted. Its advantage is the small number of "
                    "writes: one swap per position, which matters on flash memory or when "
                    "records are large."
                ),
                "key_points": [
                    "No best-case shortcut for comparisons",
                    "Minimal swaps among simple sorts",
                    "In-place with O(1) auxiliary space",
                ],
            },
            {
                "heading": "Stability caveat",
                "body": (
                    "A long-distance swap can jump an equal element past another equal "
                    "element, so the usual array implementation is not stable. If equal "
                    "keys must preserve their original order, use insertion sort or a "
                    "stable variant. The core idea remains useful: repeatedly select the "
                    "best remaining candidate."
                ),
                "key_points": [
                    "Not stable by default",
                    "Time complexity O(n²) in every case",
                    "Useful when the cost of writing dominates",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "How many swaps does selection sort perform on an array of n elements?",
                "options": ["n²", "At most n - 1", "Always n", "n log n"],
                "answer_index": 1,
                "explanation": "Each iteration places one value, so at most n - 1 swaps are needed.",
            },
            {
                "prompt": "What is selection sort's time complexity on already-sorted input?",
                "options": ["O(1)", "O(n)", "O(n log n)", "O(n²)"],
                "answer_index": 3,
                "explanation": "It still scans the unsorted region for the minimum on every iteration, so it remains O(n²).",
            },
            {
                "prompt": "Why is the standard array implementation of selection sort not stable?",
                "options": [
                    "It compares too few elements",
                    "A long-distance swap can change the order of equal values",
                    "It uses recursion",
                    "It requires sorted input",
                ],
                "answer_index": 1,
                "explanation": "Swapping the minimum into place can move equal elements past one another.",
            },
        ],
        "related": ["Bubble Sort", "Insertion Sort", "Sorting Algorithms"],
        "visualization": {
            "key": "sorting",
            "params": {"algorithm": "selection"},
            "caption": "Watch the minimum value move into the next sorted slot.",
        },
    },
    "insertion-sort": {
        "summary": (
            "Insertion sort grows a sorted prefix by taking the next value and inserting "
            "it where it belongs. It is stable, in-place, and especially fast on nearly "
            "sorted data."
        ),
        "objectives": [
            "Trace the sorted prefix and the shifting step",
            "Explain why insertion sort is stable and adaptive",
            "Identify when its O(n²) worst case is acceptable",
        ],
        "prerequisites": ["Arrays", "Loops", "Comparisons"],
        "sections": [
            {
                "heading": "The playing-card analogy",
                "body": (
                    "Imagine holding sorted cards in one hand. To add a new card, you slide "
                    "it left until it sits after every smaller card and before every larger "
                    "one. Insertion sort does the same with array positions: it stores the "
                    "current value, shifts larger elements one slot right, and drops the "
                    "value into the gap."
                ),
                "key_points": [
                    "The prefix is sorted at the start of each iteration",
                    "Larger values shift right, not swap",
                    "The key value is inserted into the gap",
                ],
            },
            {
                "heading": "Adaptive behaviour",
                "body": (
                    "If the data is already sorted, each new value is compared once and "
                    "stays put, giving O(n) time. If the data is reversed, every new value "
                    "travels to the front, giving O(n²). For small arrays or nearly sorted "
                    "input, these low constant factors often beat more complex sorts."
                ),
                "key_points": [
                    "Best case O(n) on sorted input",
                    "Worst case O(n²) on reversed input",
                    "Stable because equal values are not shifted past each other",
                ],
            },
            {
                "heading": "Where it is used",
                "body": (
                    "Production sorting libraries often use insertion sort for small "
                    "partitions inside quicksort or timsort. Its low overhead and excellent "
                    "behaviour on short, nearly ordered runs make it a practical building "
                    "block rather than just a teaching example. It is also an online "
                    "algorithm: it can sort data as it arrives."
                ),
                "key_points": [
                    "In-place with O(1) extra space",
                    "Good for small or nearly sorted arrays",
                    "Online: new elements can be inserted incrementally",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "What is insertion sort's best-case time complexity?",
                "options": ["O(1)", "O(n)", "O(n log n)", "O(n²)"],
                "answer_index": 1,
                "explanation": "On sorted input, each element is compared once and no shifting is needed.",
            },
            {
                "prompt": "Why is insertion sort stable?",
                "options": [
                    "It uses a queue",
                    "It never moves equal elements past each other",
                    "It sorts in one pass",
                    "It uses O(n) extra memory",
                ],
                "answer_index": 1,
                "explanation": "It only shifts values strictly greater than the key, preserving the order of equal keys.",
            },
            {
                "prompt": "Insertion sort is especially efficient when the input is:",
                "options": ["Completely random", "Reverse sorted", "Nearly sorted", "Stored in a linked list"],
                "answer_index": 2,
                "explanation": "Nearly sorted data requires very few shifts, approaching linear time.",
            },
        ],
        "related": ["Bubble Sort", "Selection Sort", "Sorting Algorithms"],
        "visualization": {
            "key": "sorting",
            "params": {"algorithm": "insertion"},
            "caption": "Follow the sorted prefix as each new value slides into place.",
        },
    },
    "binary-search-tree": {
        "summary": (
            "A binary search tree stores values in a hierarchy where every left descendant "
            "is smaller than its parent and every right descendant is larger. Searching "
            "follows one branch at each node, giving O(log n) time when the tree is balanced."
        ),
        "objectives": [
            "State the binary search tree ordering invariant",
            "Search for and insert a value by following comparisons",
            "Explain how an unbalanced tree can degrade to a linked list",
        ],
        "prerequisites": ["Binary trees", "Recursion", "Comparisons"],
        "sections": [
            {
                "heading": "The ordering invariant",
                "body": (
                    "For every node, all values in its left subtree are smaller and all "
                    "values in its right subtree are larger. This invariant holds recursively, "
                    "which means a comparison at the root tells you which entire subtree can "
                    "be ignored. An inorder traversal visits the values in ascending order."
                ),
                "key_points": [
                    "Left subtree < node < right subtree",
                    "The invariant applies at every node",
                    "Inorder traversal produces sorted output",
                ],
            },
            {
                "heading": "Search and insertion",
                "body": (
                    "To search, compare the target with the current node. Move left if it is "
                    "smaller, right if it is larger, and stop when you find it or reach a "
                    "null child. Insertion follows the same path and adds the new value at "
                    "the first empty slot. Duplicate handling must be defined explicitly; "
                    "many implementations reject or count them."
                ),
                "key_points": [
                    "Search follows one root-to-leaf path",
                    "Insertion creates a new leaf at the failed search point",
                    "Balance determines whether the height is logarithmic",
                ],
            },
            {
                "heading": "Balanced versus degenerate",
                "body": (
                    "If values arrive in sorted order, each new node becomes a right child "
                    "and the tree collapses into a linked list of height n. Search then "
                    "costs O(n). Self-balancing trees such as AVL and red-black trees rotate "
                    "nodes after updates to keep height O(log n). A balanced BST is the basis "
                    "for many ordered maps and database indexes."
                ),
                "key_points": [
                    "Balanced height: O(log n)",
                    "Degenerate height: O(n)",
                    "Rotations restore balance in AVL and red-black trees",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "Which traversal of a binary search tree returns values in sorted order?",
                "options": ["Preorder", "Inorder", "Postorder", "Level order"],
                "answer_index": 1,
                "explanation": "Inorder visits left subtree, node, then right subtree, producing ascending order.",
            },
            {
                "prompt": "What happens to a BST when sorted values are inserted one by one?",
                "options": [
                    "It stays perfectly balanced",
                    "It becomes a linked list with O(n) search",
                    "It rejects the values",
                    "It becomes a heap",
                ],
                "answer_index": 1,
                "explanation": "Each new value becomes a right child, creating a degenerate tree of height n.",
            },
            {
                "prompt": "At a node with value 50, where do you search for 30?",
                "options": ["The right subtree", "The left subtree", "The root again", "No subtree; 30 cannot exist"],
                "answer_index": 1,
                "explanation": "30 is smaller than 50, so it can only be in the left subtree under the BST invariant.",
            },
        ],
        "related": ["Tree Traversals", "Binary Search", "Balanced Trees"],
        "visualization": {
            "key": "binary-tree",
            "params": {"traversal": "inorder"},
            "caption": "Animate an inorder traversal and confirm that the values come out sorted.",
        },
    },
    "tree-traversals": {
        "summary": (
            "A tree traversal is a systematic order for visiting every node. Inorder, "
            "preorder, and postorder use depth-first recursion; level order uses a queue "
            "to visit nodes breadth-first."
        ),
        "objectives": [
            "Distinguish inorder, preorder, postorder, and level order",
            "Predict the output of each traversal on a given tree",
            "Choose a traversal for copying, evaluating, or searching a tree",
        ],
        "prerequisites": ["Tree terminology", "Recursion", "Queues"],
        "sections": [
            {
                "heading": "Three depth-first orders",
                "body": (
                    "The name describes when the node itself is visited relative to its "
                    "children. Preorder visits node, left, right: useful for copying a tree "
                    "because a parent is created before its children. Inorder visits left, "
                    "node, right: produces sorted output for a BST. Postorder visits left, "
                    "right, node: useful for deleting a tree or evaluating an expression "
                    "tree because children are processed first."
                ),
                "key_points": [
                    "Preorder: node → left → right",
                    "Inorder: left → node → right",
                    "Postorder: left → right → node",
                ],
            },
            {
                "heading": "Level order with a queue",
                "body": (
                    "Level order visits every node at depth d before any node at depth d + 1. "
                    "It uses a queue: enqueue the root, then repeatedly dequeue a node, visit "
                    "it, and enqueue its children. This is breadth-first search on a tree and "
                    "is useful for printing a hierarchy or finding the shallowest occurrence "
                    "of a value."
                ),
                "key_points": [
                    "Uses a FIFO queue",
                    "Visits nodes by increasing depth",
                    "The basis of BFS on graphs",
                ],
            },
            {
                "heading": "Choosing the right order",
                "body": (
                    "If you need sorted BST values, choose inorder. If you need to clone or "
                    "serialize the shape of a tree, preorder is natural. If you need to free "
                    "nodes safely or evaluate child expressions first, choose postorder. If "
                    "you care about distance from the root, choose level order. The traversal "
                    "is a tool; the task determines which one is correct."
                ),
                "key_points": [
                    "Traversal choice depends on the question",
                    "Depth-first orders are naturally recursive",
                    "Breadth-first order requires extra queue memory",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "Which traversal visits the root first?",
                "options": ["Inorder", "Preorder", "Postorder", "Level order after the leaves"],
                "answer_index": 1,
                "explanation": "Preorder records the node before traversing its left and right subtrees.",
            },
            {
                "prompt": "Which traversal should you use to delete a tree safely?",
                "options": ["Preorder", "Inorder", "Postorder", "Level order"],
                "answer_index": 2,
                "explanation": "Postorder processes both children before the parent, so children are freed first.",
            },
            {
                "prompt": "What data structure drives level-order traversal?",
                "options": ["Stack", "Queue", "Hash table", "Heap"],
                "answer_index": 1,
                "explanation": "A FIFO queue ensures nodes are visited in the order they are discovered, level by level.",
            },
        ],
        "related": ["Binary Search Trees", "Breadth-First Search", "Depth-First Search"],
        "visualization": {
            "key": "binary-tree",
            "params": {"traversal": "levelorder"},
            "caption": "Switch between traversal orders and compare the visit sequence.",
        },
    },
    "breadth-first-search": {
        "summary": (
            "Breadth-first search explores a graph level by level using a queue. It visits "
            "every node reachable from the start, and on an unweighted graph the first time "
            "it reaches a node is via a shortest path."
        ),
        "objectives": [
            "Trace BFS using a queue and a visited set",
            "Explain why BFS finds shortest paths in unweighted graphs",
            "State the O(V + E) time complexity",
        ],
        "prerequisites": ["Graphs and adjacency lists", "Queues", "Sets"],
        "sections": [
            {
                "heading": "The frontier is a queue",
                "body": (
                    "BFS starts by enqueueing the source and marking it visited. It then "
                    "repeatedly dequeues a node, processes it, and enqueues every unvisited "
                    "neighbour. Because the queue is FIFO, all nodes at distance d are "
                    "processed before any node at distance d + 1. The visited set prevents "
                    "the same node from being enqueued twice and prevents infinite loops."
                ),
                "key_points": [
                    "Queue order creates level-by-level exploration",
                    "Mark nodes visited when enqueued, not when dequeued",
                    "The visited set is essential for cyclic graphs",
                ],
            },
            {
                "heading": "Shortest paths without weights",
                "body": (
                    "When every edge costs the same, the number of edges on a path is its "
                    "length. BFS reaches a node for the first time using the fewest possible "
                    "edges, so recording each node's parent builds a shortest-path tree. "
                    "Weighted graphs need Dijkstra's algorithm instead because a longer edge "
                    "can make a path with more hops cheaper."
                ),
                "key_points": [
                    "BFS gives shortest paths in unweighted graphs",
                    "Store parent pointers to reconstruct a path",
                    "Weighted graphs require a different algorithm",
                ],
            },
            {
                "heading": "Applications and cost",
                "body": (
                    "BFS powers social-network degrees, maze solving, web crawlers, and "
                    "connected-component discovery. With an adjacency list it runs in O(V + E) "
                    "time and uses O(V) space for the queue and visited set. On very wide "
                    "graphs, the queue can hold a large fraction of the vertices, which is "
                    "the main memory trade-off compared with DFS."
                ),
                "key_points": [
                    "Time: O(V + E) with adjacency lists",
                    "Space: O(V) for queue and visited set",
                    "Wide graphs can produce large frontiers",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "Which data structure is central to breadth-first search?",
                "options": ["Stack", "Queue", "Priority queue", "Hash table"],
                "answer_index": 1,
                "explanation": "A FIFO queue processes nodes in the order they are discovered, level by level.",
            },
            {
                "prompt": "Why does BFS find shortest paths in an unweighted graph?",
                "options": [
                    "It sorts edges by weight",
                    "It reaches each node first using the fewest edges",
                    "It explores one branch completely",
                    "It visits every edge exactly once",
                ],
                "answer_index": 1,
                "explanation": "Level-order exploration guarantees the first arrival uses the minimum number of edges.",
            },
            {
                "prompt": "What is BFS's time complexity with an adjacency list?",
                "options": ["O(V)", "O(E)", "O(V + E)", "O(V²)"],
                "answer_index": 2,
                "explanation": "Each vertex is enqueued once and each edge is examined once.",
            },
        ],
        "related": ["Depth-First Search", "Tree Traversals", "Graphs"],
        "visualization": {
            "key": "graph-traversal",
            "params": {"algorithm": "bfs", "start": 0},
            "caption": "Watch the frontier expand in rings from the start node.",
        },
    },
    "depth-first-search": {
        "summary": (
            "Depth-first search follows a branch as far as possible before backtracking. "
            "It uses a stack (often through recursion) and is the foundation of cycle "
            "detection, topological sorting, and maze exploration."
        ),
        "objectives": [
            "Trace DFS using recursion or an explicit stack",
            "Compare DFS with BFS on the same graph",
            "Name problems where DFS is the natural choice",
        ],
        "prerequisites": ["Graphs", "Recursion", "Stacks"],
        "sections": [
            {
                "heading": "Go deep, then backtrack",
                "body": (
                    "DFS marks a node visited, then recursively visits each unvisited "
                    "neighbour before returning. When a node has no unvisited neighbours, "
                    "the recursion unwinds and the search backtracks to the most recent "
                    "branching point. An explicit stack can replace recursion when depth "
                    "might exceed the call-stack limit."
                ),
                "key_points": [
                    "Explore one neighbour completely before the next",
                    "Recursion uses the call stack implicitly",
                    "An explicit stack avoids recursion-depth limits",
                ],
            },
            {
                "heading": "What DFS reveals",
                "body": (
                    "DFS assigns discovery and finish times. A back edge to an ancestor "
                    "indicates a cycle in a directed graph; finishing order supports "
                    "topological sorting; connected components emerge from repeated searches "
                    "over unvisited vertices. Unlike BFS, DFS does not generally find "
                    "shortest paths because it may reach a node via a long branch first."
                ),
                "key_points": [
                    "Back edges detect cycles",
                    "Finish order enables topological sort",
                    "DFS is not a shortest-path algorithm",
                ],
            },
            {
                "heading": "Applications and cost",
                "body": (
                    "DFS is ideal for exhaustive exploration: solving mazes, generating "
                    "permutations, checking bipartiteness with colouring, and finding "
                    "strongly connected components. Its time complexity is O(V + E) with an "
                    "adjacency list. Space is O(V) for the visited set, plus O(V) recursion "
                    "depth in the worst case."
                ),
                "key_points": [
                    "Time: O(V + E)",
                    "Space: O(V) including recursion depth",
                    "Great for structure, not distance",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "Which data structure naturally implements DFS?",
                "options": ["Queue", "Stack", "Priority queue", "Bloom filter"],
                "answer_index": 1,
                "explanation": "DFS is last-in, first-out; recursion uses the call stack or you can use an explicit stack.",
            },
            {
                "prompt": "Which task is DFS especially suited for?",
                "options": [
                    "Finding the shortest unweighted path",
                    "Detecting cycles in a directed graph",
                    "Visiting nodes level by level",
                    "Implementing a printer queue",
                ],
                "answer_index": 1,
                "explanation": "A back edge discovered during DFS reveals a directed cycle.",
            },
            {
                "prompt": "Why might DFS fail to find a shortest path?",
                "options": [
                    "It ignores edge weights",
                    "It may reach a node through a long branch before a short one",
                    "It cannot handle cycles",
                    "It requires sorted vertices",
                ],
                "answer_index": 1,
                "explanation": "DFS commits to a branch depth-first, so first discovery is not guaranteed to be shortest.",
            },
        ],
        "related": ["Breadth-First Search", "Tree Traversals", "Topological Sorting"],
        "visualization": {
            "key": "graph-traversal",
            "params": {"algorithm": "dfs", "start": 0},
            "caption": "Follow the recursion into one branch and watch it backtrack.",
        },
    },
    "linked-lists": {
        "summary": (
            "A linked list stores each value in a node that also holds a pointer to the "
            "next node. Insertion at the front is O(1), but reaching the k-th element "
            "requires walking the chain in O(k) time."
        ),
        "objectives": [
            "Describe the node structure of a singly linked list",
            "Insert and remove nodes by rewiring pointers",
            "Compare linked lists with arrays for access and insertion",
        ],
        "prerequisites": ["Pointers or references", "Basic classes or structs"],
        "sections": [
            {
                "heading": "Nodes and links",
                "body": (
                    "Each node contains a value and a reference to the next node. The list "
                    "holds a head pointer; the final node points to null. Nodes do not need "
                    "to sit next to each other in memory, so the structure can grow without "
                    "a large contiguous allocation. The price is that there is no constant-time "
                    "indexing."
                ),
                "key_points": [
                    "Value plus next pointer per node",
                    "Head identifies the start",
                    "Last node points to null",
                ],
            },
            {
                "heading": "Insertion and removal",
                "body": (
                    "To insert after a node, create the new node, point it at the current "
                    "next node, then redirect the current node to the new one. Order matters: "
                    "if you overwrite next first, you lose the rest of the list. Removing a "
                    "node requires its predecessor so the predecessor's next pointer can skip "
                    "over it."
                ),
                "key_points": [
                    "Rewire the new node before changing its predecessor",
                    "Removal needs the previous node",
                    "A doubly linked list stores previous pointers too",
                ],
            },
            {
                "heading": "Array versus linked list",
                "body": (
                    "Arrays win on random access and cache locality. Linked lists win when "
                    "you insert or delete frequently at known positions and cannot afford to "
                    "shift elements. Real systems often use a hybrid such as an array-backed "
                    "list with occasional resizing, because the constant factors of contiguous "
                    "memory are hard to beat."
                ),
                "key_points": [
                    "Access: array O(1), linked list O(n)",
                    "Insert at head: linked list O(1)",
                    "Cache locality usually favours arrays",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "What is the time complexity of accessing the k-th element of a singly linked list?",
                "options": ["O(1)", "O(log k)", "O(k)", "O(k log k)"],
                "answer_index": 2,
                "explanation": "You must follow k next pointers from the head, so access is linear.",
            },
            {
                "prompt": "Which operation is O(1) for a singly linked list?",
                "options": ["Accessing the last element", "Inserting at the head", "Sorting the list", "Finding the middle"],
                "answer_index": 1,
                "explanation": "Inserting at the head only requires rewiring the new node and the head pointer.",
            },
            {
                "prompt": "Why should you set the new node's next pointer before changing its predecessor?",
                "options": [
                    "To save memory",
                    "To avoid losing the rest of the list",
                    "To keep the list sorted",
                    "To make access O(1)",
                ],
                "answer_index": 1,
                "explanation": "Overwriting the predecessor's next first would drop the reference to the remaining nodes.",
            },
        ],
        "related": ["Stacks", "Queues", "Arrays"],
        "visualization": {
            "key": "linked-list",
            "params": {"values": [12, 27, 43, 58, 71]},
            "caption": "Walk the chain and see how each pointer connects a node to the next.",
        },
    },
    "stacks": {
        "summary": (
            "A stack is a last-in, first-out structure. The most recently pushed item is "
            "the first one popped, which makes stacks ideal for undo history, function "
            "calls, and matching nested delimiters."
        ),
        "objectives": [
            "Explain the LIFO principle",
            "Implement push, pop, peek, and isEmpty",
            "Recognise stack-shaped problems such as bracket matching",
        ],
        "prerequisites": ["Arrays or linked lists", "Basic operations and complexity"],
        "sections": [
            {
                "heading": "One accessible end",
                "body": (
                    "A stack exposes only its top. Push adds an item at the top, pop removes "
                    "and returns the top item, and peek reads the top without removing it. "
                    "Array-backed stacks keep an index; linked-list stacks manipulate the "
                    "head. All core operations are O(1)."
                ),
                "key_points": [
                    "LIFO: last in, first out",
                    "Push, pop, and peek are O(1)",
                    "Popping an empty stack is an error",
                ],
            },
            {
                "heading": "The call stack",
                "body": (
                    "Every function call pushes a frame containing parameters, local variables, "
                    "and a return address. When the function returns, its frame pops. Infinite "
                    "recursion overflows this stack. The same model explains why recursion can "
                    "be replaced with an explicit stack and why deeply recursive algorithms "
                    "need careful depth limits."
                ),
                "key_points": [
                    "Function calls create stack frames",
                    "Recursion depth is bounded by stack memory",
                    "Explicit stacks can replace recursion",
                ],
            },
            {
                "heading": "Classic uses",
                "body": (
                    "Balanced-bracket checkers push opening delimiters and pop a matching "
                    "opening delimiter for every closing one. Undo systems push previous "
                    "states. Expression evaluators convert infix to postfix and evaluate with "
                    "a stack. Browsers use a stack for back navigation. The pattern is always "
                    "the same: the most recent unfinished item is the next one to handle."
                ),
                "key_points": [
                    "Bracket matching and syntax validation",
                    "Undo/redo and back navigation",
                    "Expression evaluation and depth-first search",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "If you push A, B, and C onto a stack, which item pops first?",
                "options": ["A", "B", "C", "It is random"],
                "answer_index": 2,
                "explanation": "A stack is last-in, first-out, so the most recent item C pops first.",
            },
            {
                "prompt": "Which problem is a natural fit for a stack?",
                "options": [
                    "Serving customers in arrival order",
                    "Checking whether brackets are balanced",
                    "Finding the shortest path in a graph",
                    "Sorting a large array",
                ],
                "answer_index": 1,
                "explanation": "Opening brackets push and closing brackets must match the most recent opening one.",
            },
            {
                "prompt": "What is the time complexity of push and pop on a stack?",
                "options": ["O(1)", "O(log n)", "O(n)", "O(n²)"],
                "answer_index": 0,
                "explanation": "Both operations touch only the top of the stack.",
            },
        ],
        "related": ["Queues", "Recursion", "Depth-First Search"],
        "visualization": {
            "key": "stack-queue",
            "params": {"mode": "stack"},
            "caption": "Push and pop to see why the newest item leaves first.",
        },
    },
    "queues": {
        "summary": (
            "A queue is a first-in, first-out structure. Items join at the back and leave "
            "from the front, which models fair service, breadth-first search, and buffered "
            "data streams."
        ),
        "objectives": [
            "Explain the FIFO principle",
            "Implement enqueue, dequeue, front, and isEmpty",
            "Choose a queue for scheduling and traversal problems",
        ],
        "prerequisites": ["Arrays or linked lists", "Basic complexity analysis"],
        "sections": [
            {
                "heading": "Joining at the back, leaving from the front",
                "body": (
                    "Enqueue adds an item at the back; dequeue removes and returns the item "
                    "at the front. A queue preserves arrival order. Implementations use a "
                    "linked list or a circular buffer, because repeatedly shifting an array "
                    "would make dequeue O(n). With a head index and a tail index, both "
                    "operations are O(1) amortized."
                ),
                "key_points": [
                    "FIFO: first in, first out",
                    "Enqueue at the back, dequeue from the front",
                    "Circular buffers avoid shifting elements",
                ],
            },
            {
                "heading": "Queues in algorithms",
                "body": (
                    "Breadth-first search uses a queue so that nodes are processed in "
                    "increasing distance from the source. Level-order tree traversal uses "
                    "the same pattern. Task schedulers, printer spoolers, and message brokers "
                    "queue work so producers can move on without waiting for consumers. A "
                    "priority queue is a different structure: it orders by priority rather "
                    "than arrival time."
                ),
                "key_points": [
                    "BFS and level-order traversal",
                    "Producer-consumer buffering",
                    "Priority queues are not FIFO queues",
                ],
            },
            {
                "heading": "Variants and trade-offs",
                "body": (
                    "A deque allows insertion and removal at both ends. A circular queue "
                    "reuses fixed storage and is common in embedded systems and audio buffers. "
                    "Unbounded queues can grow without limit if producers outpace consumers, "
                    "so production systems add capacity limits and backpressure. The core "
                    "FIFO contract stays the same."
                ),
                "key_points": [
                    "Deques support both ends",
                    "Circular queues reuse fixed memory",
                    "Bounded queues provide backpressure",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "If customers A, B, and C join a queue in that order, who is served first?",
                "options": ["A", "B", "C", "The last arrival"],
                "answer_index": 0,
                "explanation": "A queue is first-in, first-out, so A leaves first.",
            },
            {
                "prompt": "Which algorithm relies on a FIFO queue?",
                "options": ["Depth-first search", "Breadth-first search", "Binary search", "Bubble sort"],
                "answer_index": 1,
                "explanation": "BFS uses a queue to process nodes level by level.",
            },
            {
                "prompt": "Why is a circular buffer useful for a queue?",
                "options": [
                    "It sorts items automatically",
                    "It reuses fixed storage without shifting elements",
                    "It makes dequeue O(n)",
                    "It allows random access by priority",
                ],
                "answer_index": 1,
                "explanation": "Head and tail indices wrap around the buffer, keeping enqueue and dequeue efficient.",
            },
        ],
        "related": ["Stacks", "Breadth-First Search", "Tree Traversals"],
        "visualization": {
            "key": "stack-queue",
            "params": {"mode": "queue"},
            "caption": "Enqueue and dequeue to see the oldest item leave first.",
        },
    },
    "quadratic-functions": {
        "summary": (
            "A quadratic function has the form f(x) = ax² + bx + c. Its graph is a parabola "
            "that opens upward when a is positive and downward when a is negative, with a "
            "vertex that marks the minimum or maximum."
        ),
        "objectives": [
            "Identify a, b, and c and their effect on the parabola",
            "Find the vertex and axis of symmetry",
            "Use the discriminant to count real roots",
        ],
        "prerequisites": ["Plotting points", "Basic algebra", "Square roots"],
        "sections": [
            {
                "heading": "Shape and direction",
                "body": (
                    "The squared term dominates for large x, so the graph is a parabola. "
                    "When a > 0 the arms open upward and the vertex is a minimum. When a < 0 "
                    "the arms open downward and the vertex is a maximum. The magnitude of a "
                    "controls the width: larger |a| makes a narrower parabola, while a "
                    "fraction makes it wider."
                ),
                "key_points": [
                    "a > 0 opens upward; a < 0 opens downward",
                    "|a| controls the width",
                    "The vertex is the turning point",
                ],
            },
            {
                "heading": "Vertex and axis of symmetry",
                "body": (
                    "The axis of symmetry is the vertical line x = -b / (2a). The vertex lies "
                    "on this line, so substitute that x back into the function to get its "
                    "y-coordinate. In vertex form f(x) = a(x - h)² + k, the vertex is (h, k). "
                    "Completing the square converts standard form to vertex form and makes "
                    "the maximum or minimum easy to read."
                ),
                "key_points": [
                    "Axis of symmetry: x = -b / (2a)",
                    "Vertex form: a(x - h)² + k with vertex (h, k)",
                    "The vertex gives the optimal value",
                ],
            },
            {
                "heading": "Roots and the discriminant",
                "body": (
                    "Roots are x-values where f(x) = 0. The quadratic formula gives them, and "
                    "the discriminant b² - 4ac determines how many real roots exist. A positive "
                    "discriminant gives two real roots, zero gives one repeated root at the "
                    "vertex, and a negative discriminant gives no real roots (the parabola "
                    "never crosses the x-axis)."
                ),
                "key_points": [
                    "Discriminant: Δ = b² - 4ac",
                    "Δ > 0: two real roots; Δ = 0: one; Δ < 0: none",
                    "Roots are where the graph crosses the x-axis",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "For f(x) = ax² + bx + c, what is the axis of symmetry?",
                "options": ["x = b / (2a)", "x = -b / (2a)", "x = -b / a", "x = c / a"],
                "answer_index": 1,
                "explanation": "The axis of symmetry passes through the vertex at x = -b / (2a).",
            },
            {
                "prompt": "What happens to the parabola when a is negative?",
                "options": ["It opens upward", "It opens downward", "It becomes a straight line", "It has no vertex"],
                "answer_index": 1,
                "explanation": "A negative leading coefficient reflects the parabola so it opens downward.",
            },
            {
                "prompt": "If the discriminant is negative, how many real roots does the quadratic have?",
                "options": ["Two", "One", "None", "Infinitely many"],
                "answer_index": 2,
                "explanation": "A negative discriminant means the square root is imaginary, so there are no real x-intercepts.",
            },
        ],
        "related": ["Function Transformations", "The Unit Circle", "Sine and Cosine"],
        "visualization": {
            "key": "function-graph",
            "params": {"kind": "quadratic", "a": 1, "b": 0, "c": -4},
            "caption": "Adjust a, b, and c and watch the vertex and roots move.",
        },
    },
    "function-transformations": {
        "summary": (
            "Function transformations describe how changing a formula reshapes its graph. "
            "Multiplying by a stretches or reflects, adding outside shifts vertically, and "
            "changing the input shifts or compresses horizontally."
        ),
        "objectives": [
            "Apply vertical and horizontal shifts to a parent function",
            "Distinguish stretches from compressions",
            "Predict the effect of each coefficient before graphing",
        ],
        "prerequisites": ["Function notation", "The coordinate plane", "Quadratic graphs"],
        "sections": [
            {
                "heading": "Outside changes move or stretch",
                "body": (
                    "Starting from y = f(x), adding k outside gives y = f(x) + k, a vertical "
                    "shift: up for positive k, down for negative k. Multiplying outside by a "
                    "gives y = a·f(x). If |a| > 1 the graph stretches vertically; if 0 < |a| < 1 "
                    "it compresses. A negative a reflects the graph across the x-axis."
                ),
                "key_points": [
                    "f(x) + k shifts vertically by k",
                    "a·f(x) stretches or compresses vertically",
                    "Negative a reflects across the x-axis",
                ],
            },
            {
                "heading": "Inside changes move horizontally",
                "body": (
                    "Replacing x with x - h gives y = f(x - h), a horizontal shift right by h. "
                    "This is the opposite of the sign inside the parentheses: (x - 3) moves "
                    "the graph right, not left. Replacing x with bx compresses the graph "
                    "horizontally when |b| > 1 and stretches it when 0 < |b| < 1. Horizontal "
                    "changes feel reversed because they act on the input before the function runs."
                ),
                "key_points": [
                    "f(x - h) shifts right by h",
                    "f(bx) compresses horizontally when |b| > 1",
                    "Inside changes act in the opposite direction to their sign",
                ],
            },
            {
                "heading": "Combining transformations",
                "body": (
                    "When several changes appear together, apply them in a deliberate order: "
                    "horizontal scaling, horizontal shift, vertical scaling, then vertical "
                    "shift. For a quadratic written as a(x - h)² + k, the vertex moves to "
                    "(h, k) and the shape is controlled by a. Reading the structure before "
                    "expanding the expression makes the graph easy to predict without plotting "
                    "dozens of points."
                ),
                "key_points": [
                    "Vertex form exposes the transformation directly",
                    "Order matters when combining changes",
                    "Predict first, then verify with the graph",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "How does y = f(x) + 3 differ from y = f(x)?",
                "options": ["Shifted left 3", "Shifted up 3", "Stretched vertically", "Reflected"],
                "answer_index": 1,
                "explanation": "Adding outside the function changes the output, shifting every point up by 3.",
            },
            {
                "prompt": "What does a negative value of a do in y = a·f(x)?",
                "options": ["Shifts right", "Reflects across the x-axis", "Shifts up", "Compresses horizontally"],
                "answer_index": 1,
                "explanation": "A negative multiplier flips the sign of every output, reflecting the graph over the x-axis.",
            },
            {
                "prompt": "How does y = f(x - 4) move the graph of f?",
                "options": ["Left 4", "Right 4", "Up 4", "Down 4"],
                "answer_index": 1,
                "explanation": "The input must be 4 larger to produce the same output, so the graph shifts right.",
            },
        ],
        "related": ["Quadratic Functions", "Sine and Cosine", "The Unit Circle"],
        "visualization": {
            "key": "function-graph",
            "params": {"kind": "quadratic", "a": 2, "b": -3, "c": 1},
            "caption": "Change one coefficient at a time and predict the movement first.",
        },
    },
    "unit-circle": {
        "summary": (
            "The unit circle is a circle of radius one centred at the origin. A point at "
            "angle θ has coordinates (cos θ, sin θ), which connects geometry to trigonometry "
            "and to the graphs of sine and cosine."
        ),
        "objectives": [
            "Read sine and cosine from coordinates on the unit circle",
            "Convert between degrees and radians",
            "Determine signs of sine and cosine by quadrant",
        ],
        "prerequisites": ["The coordinate plane", "Right-triangle trigonometry", "Pythagorean theorem"],
        "sections": [
            {
                "heading": "Coordinates are cosine and sine",
                "body": (
                    "Draw a radius from the origin to a point on the circle at angle θ measured "
                    "counterclockwise from the positive x-axis. The x-coordinate is cos θ and "
                    "the y-coordinate is sin θ. Because the radius is one, the Pythagorean "
                    "identity sin²θ + cos²θ = 1 follows directly from x² + y² = 1."
                ),
                "key_points": [
                    "Point = (cos θ, sin θ)",
                    "sin²θ + cos²θ = 1",
                    "Angles are measured from the positive x-axis",
                ],
            },
            {
                "heading": "Degrees and radians",
                "body": (
                    "A full turn is 360° or 2π radians. Multiply degrees by π/180 to get "
                    "radians. Common landmarks include 0°, 30°, 45°, 60°, and 90°, with "
                    "coordinates built from √2/2 and √3/2. Radians are natural in calculus "
                    "because arc length equals the angle on a unit circle."
                ),
                "key_points": [
                    "360° = 2π radians",
                    "45° = π/4, 90° = π/2",
                    "Arc length on the unit circle equals the angle in radians",
                ],
            },
            {
                "heading": "Quadrants and signs",
                "body": (
                    "In quadrant I both coordinates are positive. In quadrant II x is negative "
                    "and y positive, so cosine is negative and sine positive. Quadrant III has "
                    "both negative. Quadrant IV has positive x and negative y. The mnemonic "
                    "ASTC (All, Sine, Tangent, Cosine) records which functions are positive in "
                    "each quadrant."
                ),
                "key_points": [
                    "QI: both positive",
                    "QII: sine positive, cosine negative",
                    "QIII: both negative; QIV: cosine positive, sine negative",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "What are the coordinates of the unit-circle point at 90°?",
                "options": ["(1, 0)", "(0, 1)", "(-1, 0)", "(0, -1)"],
                "answer_index": 1,
                "explanation": "At 90° the radius points straight up, so cos 90° = 0 and sin 90° = 1.",
            },
            {
                "prompt": "What is sin²θ + cos²θ for any angle?",
                "options": ["0", "1", "2", "It depends on the angle"],
                "answer_index": 1,
                "explanation": "The point lies on x² + y² = 1, so the squares of cosine and sine add to 1.",
            },
            {
                "prompt": "In which quadrant is sine positive but cosine negative?",
                "options": ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"],
                "answer_index": 1,
                "explanation": "Quadrant II has negative x and positive y, so cosine is negative and sine is positive.",
            },
        ],
        "related": ["Sine and Cosine", "Quadratic Functions", "Function Transformations"],
        "visualization": {
            "key": "unit-circle",
            "params": {"angle_deg": 45, "show_wave": True},
            "caption": "Drag the angle and watch cosine and sine trace their waves.",
        },
    },
    "sine-and-cosine": {
        "summary": (
            "Sine and cosine are periodic functions that describe circular motion and waves. "
            "Their graphs repeat every 2π radians, with an amplitude that sets the height and "
            "a phase that sets the starting position."
        ),
        "objectives": [
            "Identify amplitude, period, and phase shift",
            "Connect the unit circle to the sine and cosine graphs",
            "Model a simple periodic situation with a sinusoid",
        ],
        "prerequisites": ["The unit circle", "Function notation", "Radians"],
        "sections": [
            {
                "heading": "From circle to wave",
                "body": (
                    "As a point travels around the unit circle, its y-coordinate traces sine "
                    "and its x-coordinate traces cosine. One full revolution produces one "
                    "complete wave. Sine starts at 0 and rises; cosine starts at 1 and falls. "
                    "The cosine graph is the sine graph shifted left by π/2."
                ),
                "key_points": [
                    "Sine and cosine are periodic with period 2π",
                    "cos θ = sin(θ + π/2)",
                    "The unit circle supplies the wave values",
                ],
            },
            {
                "heading": "Amplitude, period, and phase",
                "body": (
                    "For y = a·sin(bx + c) + d, the amplitude is |a|, the period is 2π/|b|, "
                    "the phase shift is -c/b, and d is the vertical shift. Amplitude changes "
                    "how tall the wave is; b changes how tightly it repeats; c slides it "
                    "horizontally; d moves the midline up or down. These four numbers describe "
                    "a huge range of wave behaviour."
                ),
                "key_points": [
                    "Amplitude = |a|",
                    "Period = 2π / |b|",
                    "d shifts the midline vertically",
                ],
            },
            {
                "heading": "Why waves matter",
                "body": (
                    "Sound, light, alternating current, tides, and springs all produce "
                    "oscillations that sinusoids approximate. Fourier analysis shows that "
                    "complex periodic signals can be built by adding sine and cosine waves of "
                    "different frequencies. Understanding the basic graph is the gateway to "
                    "signal processing, acoustics, and electrical engineering."
                ),
                "key_points": [
                    "Sinusoids model many natural oscillations",
                    "Fourier analysis combines simple waves",
                    "Frequency and period are reciprocals",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "What is the amplitude of y = 3 sin x?",
                "options": ["1", "3", "2π", "π/3"],
                "answer_index": 1,
                "explanation": "For y = a sin x, the amplitude is |a|, which is 3.",
            },
            {
                "prompt": "What is the period of y = sin(2x)?",
                "options": ["π", "2π", "4π", "1"],
                "answer_index": 0,
                "explanation": "The period is 2π divided by the coefficient of x, so 2π/2 = π.",
            },
            {
                "prompt": "How does the cosine graph relate to the sine graph?",
                "options": [
                    "It is the sine graph shifted left by π/2",
                    "It is unrelated",
                    "It has twice the amplitude",
                    "It has period π",
                ],
                "answer_index": 0,
                "explanation": "cos θ = sin(θ + π/2), so the cosine wave is the sine wave shifted left by π/2.",
            },
        ],
        "related": ["The Unit Circle", "Function Transformations", "Waves and Oscillations"],
        "visualization": {
            "key": "function-graph",
            "params": {"kind": "sine", "a": 1, "b": 1, "c": 0},
            "caption": "Change amplitude and frequency and watch the sine wave respond.",
        },
    },
    "projectile-motion": {
        "summary": (
            "Projectile motion is the two-dimensional motion of an object launched into the "
            "air, influenced only by gravity. Horizontal and vertical motion are independent, "
            "which lets us analyse the curved path with two simple sets of equations."
        ),
        "objectives": [
            "Separate horizontal and vertical motion",
            "Calculate range, maximum height, and flight time",
            "Explain why 45° maximises range on level ground",
        ],
        "prerequisites": ["Kinematics equations", "Vectors", "Trigonometry"],
        "sections": [
            {
                "heading": "Two independent axes",
                "body": (
                    "Neglecting air resistance, no horizontal force acts on a projectile, so "
                    "horizontal velocity stays constant. Vertically, gravity accelerates the "
                    "object downward at about 9.8 m/s². The horizontal position changes at a "
                    "steady rate while the vertical position follows a parabola. Combining the "
                    "two motions produces the familiar curved trajectory."
                ),
                "key_points": [
                    "Horizontal velocity is constant (no air resistance)",
                    "Vertical acceleration is g downward",
                    "The trajectory is a parabola",
                ],
            },
            {
                "heading": "Launch components",
                "body": (
                    "A launch speed v at angle θ has horizontal component v·cos θ and vertical "
                    "component v·sin θ. Flight time on level ground is 2v·sin θ / g. Maximum "
                    "height is (v·sin θ)² / (2g). Range is v²·sin(2θ) / g. Doubling the speed "
                    "quadruples the range because the speed is squared."
                ),
                "key_points": [
                    "vx = v cos θ, vy = v sin θ",
                    "Flight time: 2v sin θ / g on level ground",
                    "Range: v² sin(2θ) / g",
                ],
            },
            {
                "heading": "Why 45 degrees is special",
                "body": (
                    "The range formula contains sin(2θ), which reaches its maximum of 1 when "
                    "2θ = 90°, so θ = 45°. This is true only for a level landing and no air "
                    "resistance. Launching from a height shifts the optimum slightly lower, "
                    "and air resistance favours shallower angles. Changing gravity changes the "
                    "time and range but not the angle that maximises range."
                ),
                "key_points": [
                    "45° maximises range on level ground",
                    "Launch height and drag change the optimum",
                    "Changing g rescales the trajectory",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "Ignoring air resistance, which quantity stays constant during projectile motion?",
                "options": ["Vertical velocity", "Horizontal velocity", "Speed", "Acceleration direction"],
                "answer_index": 1,
                "explanation": "No horizontal force acts, so the horizontal velocity component remains constant.",
            },
            {
                "prompt": "Which launch angle maximises range on level ground with no air resistance?",
                "options": ["30°", "45°", "60°", "90°"],
                "answer_index": 1,
                "explanation": "Range contains sin(2θ), which peaks at 1 when 2θ = 90°, giving θ = 45°.",
            },
            {
                "prompt": "What is the direction of a projectile's acceleration?",
                "options": ["Along the velocity", "Upward", "Downward", "It is zero"],
                "answer_index": 2,
                "explanation": "Gravity acts downward throughout the flight, even while the projectile is rising.",
            },
        ],
        "related": ["Simple Pendulum", "Waves and Oscillations", "Vectors"],
        "visualization": {
            "key": "projectile",
            "params": {"speed": 28, "angle": 45, "gravity": 9.8, "height": 0},
            "caption": "Vary speed, angle, and gravity and compare the trajectories.",
        },
    },
    "simple-pendulum": {
        "summary": (
            "A simple pendulum is a mass on a string that swings under gravity. For small "
            "angles its period depends only on the string length and gravitational "
            "acceleration, not on the mass."
        ),
        "objectives": [
            "Explain the restoring force that drives the swing",
            "Use T = 2π√(L/g) to predict the period",
            "State the small-angle approximation and its limits",
        ],
        "prerequisites": ["Newton's laws", "Circular motion", "Square roots"],
        "sections": [
            {
                "heading": "Restoring force",
                "body": (
                    "Gravity pulls the mass downward while tension acts along the string. The "
                    "component of gravity perpendicular to the string pulls the mass back "
                    "toward the equilibrium position. At the extremes the displacement is "
                    "largest and the speed is zero; at the bottom the restoring force is zero "
                    "and the speed is greatest."
                ),
                "key_points": [
                    "The restoring force points toward equilibrium",
                    "Speed is maximum at the lowest point",
                    "Tension and gravity combine along the arc",
                ],
            },
            {
                "heading": "The period formula",
                "body": (
                    "For small oscillations, T = 2π√(L/g). A longer string increases the "
                    "period, stronger gravity decreases it, and mass cancels out entirely. "
                    "Doubling the length multiplies the period by √2, not by 2. This "
                    "counter-intuitive result is a classic demonstration that gravitational "
                    "acceleration is independent of mass."
                ),
                "key_points": [
                    "T = 2π√(L/g)",
                    "Period is independent of mass",
                    "Doubling L multiplies T by √2",
                ],
            },
            {
                "heading": "Small-angle limits",
                "body": (
                    "The formula assumes sin θ ≈ θ for small angles measured in radians. At "
                    "10° the error is tiny; at 45° the real period is noticeably longer. Larger "
                    "amplitudes require an elliptic integral or numerical simulation. The "
                    "interactive lab solves the motion numerically, so you can compare the "
                    "small-angle prediction with the actual swing."
                ),
                "key_points": [
                    "Small-angle approximation: sin θ ≈ θ",
                    "Large angles increase the period",
                    "Numerical simulation handles the general case",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "How does the period of a simple pendulum depend on its mass?",
                "options": ["It increases with mass", "It decreases with mass", "It is independent of mass", "It depends on mass squared"],
                "answer_index": 2,
                "explanation": "Mass cancels out of the small-angle period formula T = 2π√(L/g).",
            },
            {
                "prompt": "If you double the length of a pendulum, what happens to its period?",
                "options": ["It doubles", "It is multiplied by √2", "It halves", "It stays the same"],
                "answer_index": 1,
                "explanation": "Period is proportional to √L, so doubling L multiplies T by √2.",
            },
            {
                "prompt": "Where is the pendulum's speed greatest?",
                "options": ["At the highest point", "At the lowest point", "It is constant", "At the endpoints only"],
                "answer_index": 1,
                "explanation": "Potential energy is lowest at the bottom, so kinetic energy and speed are highest there.",
            },
        ],
        "related": ["Projectile Motion", "Waves and Oscillations", "Newton's Laws"],
        "visualization": {
            "key": "pendulum",
            "params": {"length": 2, "gravity": 9.8, "initial_angle": 30},
            "caption": "Change length and gravity and verify the period formula.",
        },
    },
    "waves-and-oscillations": {
        "summary": (
            "A wave is a disturbance that transfers energy through space without transferring "
            "matter. Waves are described by amplitude, wavelength, frequency, and speed, "
            "linked by the wave equation v = fλ."
        ),
        "objectives": [
            "Define amplitude, wavelength, frequency, and period",
            "Apply the wave equation v = fλ",
            "Distinguish transverse from longitudinal waves",
        ],
        "prerequisites": ["Oscillations", "Graphs of sine functions", "Basic units"],
        "sections": [
            {
                "heading": "The anatomy of a wave",
                "body": (
                    "Amplitude is the maximum displacement from equilibrium. Wavelength λ is "
                    "the distance between consecutive crests. Frequency f is the number of "
                    "cycles per second, measured in hertz, and period T = 1/f is the time for "
                    "one cycle. Increasing amplitude adds energy without changing wavelength or "
                    "frequency."
                ),
                "key_points": [
                    "Amplitude measures height, not speed",
                    "Wavelength is crest-to-crest distance",
                    "Frequency and period are reciprocals",
                ],
            },
            {
                "heading": "The wave equation",
                "body": (
                    "Speed equals frequency times wavelength: v = fλ. A wave travelling at "
                    "340 m/s with a frequency of 170 Hz has a wavelength of 2 m. When a wave "
                    "enters a new medium, its speed and wavelength can change, but its frequency "
                    "is set by the source and stays the same unless the source changes."
                ),
                "key_points": [
                    "v = fλ",
                    "Frequency is determined by the source",
                    "Speed changes with the medium",
                ],
            },
            {
                "heading": "Transverse and longitudinal",
                "body": (
                    "In a transverse wave the displacement is perpendicular to the direction of "
                    "travel, as with a wave on a string or an electromagnetic wave. In a "
                    "longitudinal wave the displacement is parallel to travel, as with sound "
                    "compressions in air. Both obey the same wave equation and can be reflected, "
                    "refracted, and diffracted."
                ),
                "key_points": [
                    "Transverse: displacement perpendicular to travel",
                    "Longitudinal: displacement parallel to travel",
                    "Both transfer energy, not matter",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": "Which equation relates wave speed, frequency, and wavelength?",
                "options": ["v = f / λ", "v = fλ", "v = λ / f", "v = f + λ"],
                "answer_index": 1,
                "explanation": "Speed equals frequency multiplied by wavelength, v = fλ.",
            },
            {
                "prompt": "What happens to a wave's frequency when it enters a new medium?",
                "options": ["It always doubles", "It stays the same (set by the source)", "It becomes zero", "It depends only on wavelength"],
                "answer_index": 1,
                "explanation": "The source determines frequency; speed and wavelength adjust when the medium changes.",
            },
            {
                "prompt": "In a transverse wave, the displacement is:",
                "options": ["Parallel to travel", "Perpendicular to travel", "Always vertical", "Zero"],
                "answer_index": 1,
                "explanation": "Transverse displacement is perpendicular to the direction of energy transfer.",
            },
        ],
        "related": ["Sine and Cosine", "Simple Pendulum", "Projectile Motion"],
        "visualization": {
            "key": "wave",
            "params": {"amplitude": 1, "frequency": 1.5, "speed": 1},
            "caption": "Tune amplitude, frequency, and speed and watch the travelling wave.",
        },
    },
}


KEY_ALIASES = {
    "bfs": "breadth-first-search",
    "dfs": "depth-first-search",
    "sine-cosine": "sine-and-cosine",
    "pendulum": "simple-pendulum",
    "waves": "waves-and-oscillations",
}


def curated_lesson(topic_title: str, subject_slug: str, topic_key: str | None) -> dict | None:
    key = topic_key
    if key is None:
        from catalog.visualizations import match_topic_key

        key = match_topic_key(topic_title)
    key = KEY_ALIASES.get(key, key)
    if key and key in CURATED:
        data = copy.deepcopy(CURATED[key])
        data["related_topics"] = data.pop("related", [])
        return data
    return None


def generic_lesson(
    topic_title: str,
    subject_name: str,
    subject_slug: str,
    difficulty: str,
    description: str = "",
) -> dict:
    from catalog.visualizations import fallback_for_topic

    viz_key, params = fallback_for_topic(subject_slug, topic_title)
    description = description.strip() or (
        f"{topic_title} is a {difficulty} concept in {subject_name}."
    )
    return {
        "summary": (
            f"{topic_title} is a {difficulty}-level {subject_name} concept. This guided "
            "lesson breaks it into a core definition, a mental model, and a practice loop "
            "you can run in the interactive lab."
        ),
        "objectives": [
            f"Define {topic_title} in your own words",
            "Break the concept into smaller, testable parts",
            "Use the interactive lab to predict and verify behaviour",
        ],
        "prerequisites": [
            f"Introductory {subject_name} vocabulary",
            "Willingness to predict before you click",
        ],
        "sections": [
            {
                "heading": "What it is",
                "body": (
                    f"{description} Start by writing a one-sentence definition without "
                    "looking anything up. Then list the two or three ideas that definition "
                    "depends on. If you cannot explain a dependency, that is the next thing "
                    "to study, not the whole topic again."
                ),
                "key_points": [
                    "State the definition in your own words",
                    "Name the prerequisite ideas it relies on",
                    "Identify one example and one non-example",
                ],
            },
            {
                "heading": "Build a mental model",
                "body": (
                    f"A strong mental model of {topic_title} lets you predict what happens "
                    "when one variable changes. In the lab, adjust a single control, write "
                    "down your prediction, and only then run the simulation. When the result "
                    "differs from your prediction, inspect the assumption that failed. That "
                    "gap is the most valuable part of the lesson."
                ),
                "key_points": [
                    "Change one variable at a time",
                    "Write a prediction before running the lab",
                    "Explain surprises instead of memorising them",
                ],
            },
            {
                "heading": "Practice deliberately",
                "body": (
                    "Close the lesson and explain the concept aloud as if teaching a friend. "
                    "Then answer the quiz without looking back. For each wrong answer, return "
                    "to the section that owns the idea and retry the question later. Spacing "
                    "the retrieval across days is what turns recognition into durable recall."
                ),
                "key_points": [
                    "Retrieve before reviewing",
                    "Treat errors as pointers, not failures",
                    "Revisit the topic after a day",
                ],
            },
        ],
        "quiz": [
            {
                "prompt": f"Which statement best describes {topic_title}?",
                "options": [
                    description,
                    f"{topic_title} is unrelated to {subject_name}.",
                    f"{topic_title} can be mastered by memorising a single formula.",
                    f"{topic_title} has no prerequisites or applications.",
                ],
                "answer_index": 0,
                "explanation": f"The lesson defines {topic_title} in the context of {subject_name}.",
            },
            {
                "prompt": f"What is the best first step when studying {topic_title}?",
                "options": [
                    "Read the whole chapter three times",
                    "Identify the core definition and its prerequisites",
                    "Memorise every worked example",
                    "Skip the basics and jump to advanced problems",
                ],
                "answer_index": 1,
                "explanation": "A definition plus its dependencies gives you a map for everything that follows.",
            },
            {
                "prompt": "How should you use an interactive simulation while learning?",
                "options": [
                    "Change many controls at once",
                    "Watch it without making predictions",
                    "Predict one change, test it, and explain the result",
                    "Ignore the simulation and reread the text",
                ],
                "answer_index": 2,
                "explanation": "Prediction, a controlled test, and explanation create an active learning loop.",
            },
        ],
        "related": [],
        "visualization": {
            "key": viz_key,
            "params": params,
            "caption": "Use the controls to test one variable at a time.",
        },
    }
