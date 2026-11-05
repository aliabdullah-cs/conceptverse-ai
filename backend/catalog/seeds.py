"""Curated launch catalog for ConceptVerse AI."""

SUBJECTS = [
    {
        "name": "Computer Science",
        "slug": "computer-science",
        "tagline": "Algorithms, data structures, and the machinery of computation.",
        "description": (
            "Trace how programs search, sort, store, and traverse information. "
            "Every topic pairs a concise explanation with a lab you can step through."
        ),
        "icon": "cpu",
        "accent": "#8b7cf6",
        "order": 1,
    },
    {
        "name": "Mathematics",
        "slug": "mathematics",
        "tagline": "Functions, geometry, and the language of patterns.",
        "description": (
            "Change a coefficient and watch the graph respond. Mathematics becomes "
            "intuitive when you can see the relationship, not just the formula."
        ),
        "icon": "sigma",
        "accent": "#22d3ee",
        "order": 2,
    },
    {
        "name": "Physics",
        "slug": "physics",
        "tagline": "Motion, forces, and the rules of the physical world.",
        "description": (
            "Launch, swing, and oscillate. Interactive simulations make the equations "
            "behind motion tangible and testable."
        ),
        "icon": "atom",
        "accent": "#fb7185",
        "order": 3,
    },
]

TOPICS = [
    # Computer Science -------------------------------------------------------
    {
        "subject": "computer-science",
        "title": "Binary Search",
        "slug": "binary-search",
        "description": (
            "A divide-and-conquer search that halves a sorted collection on every "
            "comparison, finding a target in O(log n) time."
        ),
        "difficulty": "beginner",
        "visualization": "array-search",
        "params": {"algorithm": "binary", "target": 44},
        "tags": ["algorithms", "search", "divide and conquer"],
        "featured": True,
        "minutes": 8,
        "order": 1,
    },
    {
        "subject": "computer-science",
        "title": "Linear Search",
        "slug": "linear-search",
        "description": (
            "The straightforward search that checks each element in order. It works "
            "on unsorted data and costs O(n) time."
        ),
        "difficulty": "beginner",
        "visualization": "array-search",
        "params": {"algorithm": "linear", "target": 67},
        "tags": ["algorithms", "search"],
        "featured": False,
        "minutes": 6,
        "order": 2,
    },
    {
        "subject": "computer-science",
        "title": "Bubble Sort",
        "slug": "bubble-sort",
        "description": (
            "Repeatedly compare adjacent elements and swap them when they are out of "
            "order until the largest values bubble to the end."
        ),
        "difficulty": "beginner",
        "visualization": "sorting",
        "params": {"algorithm": "bubble"},
        "tags": ["algorithms", "sorting", "arrays"],
        "featured": False,
        "minutes": 8,
        "order": 3,
    },
    {
        "subject": "computer-science",
        "title": "Selection Sort",
        "slug": "selection-sort",
        "description": (
            "Find the smallest remaining value and move it to the front, building a "
            "sorted prefix one position at a time."
        ),
        "difficulty": "beginner",
        "visualization": "sorting",
        "params": {"algorithm": "selection"},
        "tags": ["algorithms", "sorting"],
        "featured": False,
        "minutes": 7,
        "order": 4,
    },
    {
        "subject": "computer-science",
        "title": "Insertion Sort",
        "slug": "insertion-sort",
        "description": (
            "Grow a sorted prefix by inserting each new value into its correct place, "
            "much like arranging a hand of playing cards."
        ),
        "difficulty": "beginner",
        "visualization": "sorting",
        "params": {"algorithm": "insertion"},
        "tags": ["algorithms", "sorting"],
        "featured": False,
        "minutes": 7,
        "order": 5,
    },
    {
        "subject": "computer-science",
        "title": "Binary Search Trees",
        "slug": "binary-search-trees",
        "description": (
            "A hierarchical structure where every left descendant is smaller and every "
            "right descendant is larger, enabling fast search and insertion."
        ),
        "difficulty": "intermediate",
        "visualization": "binary-tree",
        "params": {"traversal": "inorder"},
        "tags": ["data structures", "trees", "algorithms"],
        "featured": True,
        "minutes": 11,
        "order": 6,
    },
    {
        "subject": "computer-science",
        "title": "Tree Traversals",
        "slug": "tree-traversals",
        "description": (
            "Four systematic ways to visit every node in a tree: inorder, preorder, "
            "postorder, and level order."
        ),
        "difficulty": "intermediate",
        "visualization": "binary-tree",
        "params": {
            "values": [45, 25, 65, 15, 35, 55, 75],
            "traversal": "levelorder",
        },
        "tags": ["data structures", "trees", "traversal"],
        "featured": False,
        "minutes": 9,
        "order": 7,
    },
    {
        "subject": "computer-science",
        "title": "Breadth-First Search",
        "slug": "breadth-first-search",
        "description": (
            "Explore a graph level by level with a queue. BFS finds the shortest path "
            "in an unweighted graph."
        ),
        "difficulty": "intermediate",
        "visualization": "graph-traversal",
        "params": {"algorithm": "bfs", "start": 0},
        "tags": ["algorithms", "graphs", "queues"],
        "featured": True,
        "minutes": 10,
        "order": 8,
    },
    {
        "subject": "computer-science",
        "title": "Depth-First Search",
        "slug": "depth-first-search",
        "description": (
            "Follow one branch as far as possible before backtracking. DFS is the basis "
            "for cycle detection, topological sorting, and maze solving."
        ),
        "difficulty": "intermediate",
        "visualization": "graph-traversal",
        "params": {"algorithm": "dfs", "start": 0},
        "tags": ["algorithms", "graphs", "recursion"],
        "featured": False,
        "minutes": 10,
        "order": 9,
    },
    {
        "subject": "computer-science",
        "title": "Linked Lists",
        "slug": "linked-lists",
        "description": (
            "A chain of nodes where each node stores a value and a pointer to the next "
            "node, allowing efficient insertion without shifting an array."
        ),
        "difficulty": "beginner",
        "visualization": "linked-list",
        "params": {},
        "tags": ["data structures", "pointers"],
        "featured": False,
        "minutes": 8,
        "order": 10,
    },
    {
        "subject": "computer-science",
        "title": "Stacks",
        "slug": "stacks",
        "description": (
            "A last-in, first-out structure. Push adds to the top and pop removes the "
            "most recently added item."
        ),
        "difficulty": "beginner",
        "visualization": "stack-queue",
        "params": {"mode": "stack"},
        "tags": ["data structures", "lifo"],
        "featured": False,
        "minutes": 6,
        "order": 11,
    },
    {
        "subject": "computer-science",
        "title": "Queues",
        "slug": "queues",
        "description": (
            "A first-in, first-out structure. Enqueue adds to the back and dequeue "
            "removes from the front."
        ),
        "difficulty": "beginner",
        "visualization": "stack-queue",
        "params": {"mode": "queue"},
        "tags": ["data structures", "fifo"],
        "featured": False,
        "minutes": 6,
        "order": 12,
    },
    # Mathematics ------------------------------------------------------------
    {
        "subject": "mathematics",
        "title": "Quadratic Functions",
        "slug": "quadratic-functions",
        "description": (
            "Functions of the form ax² + bx + c, whose graphs are parabolas with a "
            "vertex, axis of symmetry, and roots."
        ),
        "difficulty": "beginner",
        "visualization": "function-graph",
        "params": {"kind": "quadratic", "a": 1, "b": 0, "c": -4},
        "tags": ["functions", "algebra", "parabolas"],
        "featured": True,
        "minutes": 9,
        "order": 1,
    },
    {
        "subject": "mathematics",
        "title": "Function Transformations",
        "slug": "function-transformations",
        "description": (
            "Shift, stretch, compress, and reflect a parent function by changing the "
            "coefficients in its equation."
        ),
        "difficulty": "intermediate",
        "visualization": "function-graph",
        "params": {"kind": "quadratic", "a": 2, "b": -3, "c": 1},
        "tags": ["functions", "transformations", "graphs"],
        "featured": False,
        "minutes": 10,
        "order": 2,
    },
    {
        "subject": "mathematics",
        "title": "The Unit Circle",
        "slug": "the-unit-circle",
        "description": (
            "A circle of radius one that connects angles to the coordinates (cos θ, "
            "sin θ) and unlocks trigonometry."
        ),
        "difficulty": "beginner",
        "visualization": "unit-circle",
        "params": {"angle_deg": 45, "show_wave": True},
        "tags": ["trigonometry", "geometry", "angles"],
        "featured": False,
        "minutes": 8,
        "order": 3,
    },
    {
        "subject": "mathematics",
        "title": "Sine and Cosine",
        "slug": "sine-and-cosine",
        "description": (
            "Periodic functions that model waves and circular motion. Their graphs "
            "repeat every 2π radians."
        ),
        "difficulty": "intermediate",
        "visualization": "function-graph",
        "params": {"kind": "sine", "a": 1, "b": 1, "c": 0},
        "tags": ["trigonometry", "waves", "functions"],
        "featured": False,
        "minutes": 9,
        "order": 4,
    },
    # Physics ----------------------------------------------------------------
    {
        "subject": "physics",
        "title": "Projectile Motion",
        "slug": "projectile-motion",
        "description": (
            "The curved path of an object launched into the air, shaped by its initial "
            "velocity, launch angle, height, and gravity."
        ),
        "difficulty": "beginner",
        "visualization": "projectile",
        "params": {"speed": 28, "angle": 45, "gravity": 9.8, "height": 0},
        "tags": ["kinematics", "motion", "vectors"],
        "featured": True,
        "minutes": 10,
        "order": 1,
    },
    {
        "subject": "physics",
        "title": "Simple Pendulum",
        "slug": "simple-pendulum",
        "description": (
            "A mass hanging from a string that swings with a period determined by its "
            "length and gravity."
        ),
        "difficulty": "intermediate",
        "visualization": "pendulum",
        "params": {"length": 2, "gravity": 9.8, "initial_angle": 30},
        "tags": ["oscillation", "gravity", "period"],
        "featured": False,
        "minutes": 9,
        "order": 2,
    },
    {
        "subject": "physics",
        "title": "Waves and Oscillations",
        "slug": "waves-and-oscillations",
        "description": (
            "Travelling disturbances described by amplitude, frequency, wavelength, "
            "and speed. Waves transfer energy without transferring matter."
        ),
        "difficulty": "intermediate",
        "visualization": "wave",
        "params": {"amplitude": 1, "frequency": 1.5, "speed": 1},
        "tags": ["waves", "frequency", "energy"],
        "featured": False,
        "minutes": 9,
        "order": 3,
    },
]
