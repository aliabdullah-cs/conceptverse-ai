"""Approved visualization templates.

AI output is never treated as executable code. It may only select one of these
templates and supply parameters that are validated and clamped here.
"""

from __future__ import annotations

import copy
import re
from typing import Any

VISUALIZATIONS: dict[str, dict[str, Any]] = {
    "array-search": {
        "name": "Array Search Lab",
        "description": "Step through linear and binary search on a 3D array of bars.",
        "engine": "3d",
        "accent": "#8b7cf6",
        "params": {
            "array": {
                "type": "int_list",
                "min_items": 5,
                "max_items": 12,
                "min": 1,
                "max": 99,
                "default": [4, 9, 15, 22, 31, 44, 58, 67, 79, 92],
            },
            "target": {"type": "int", "min": 1, "max": 99, "default": 44},
            "algorithm": {
                "type": "enum",
                "values": ["binary", "linear"],
                "default": "binary",
            },
        },
    },
    "sorting": {
        "name": "Sorting Studio",
        "description": "Watch bubble, selection, and insertion sort compare and swap in 3D.",
        "engine": "3d",
        "accent": "#38bdf8",
        "params": {
            "array": {
                "type": "int_list",
                "min_items": 5,
                "max_items": 12,
                "min": 1,
                "max": 99,
                "default": [34, 7, 23, 32, 5, 62, 14, 45],
            },
            "algorithm": {
                "type": "enum",
                "values": ["bubble", "selection", "insertion"],
                "default": "bubble",
            },
        },
    },
    "binary-tree": {
        "name": "Binary Tree Explorer",
        "description": "Inspect a balanced binary search tree and animate its traversals.",
        "engine": "3d",
        "accent": "#34d399",
        "params": {
            "values": {
                "type": "int_list",
                "min_items": 3,
                "max_items": 10,
                "min": 1,
                "max": 99,
                "default": [50, 30, 70, 20, 40, 60, 80],
            },
            "traversal": {
                "type": "enum",
                "values": ["inorder", "preorder", "postorder", "levelorder"],
                "default": "inorder",
            },
        },
    },
    "graph-traversal": {
        "name": "Graph Navigator",
        "description": "Explore a 3D network with breadth-first or depth-first traversal.",
        "engine": "3d",
        "accent": "#f472b6",
        "params": {
            "algorithm": {
                "type": "enum",
                "values": ["bfs", "dfs"],
                "default": "bfs",
            },
            "start": {"type": "int", "min": 0, "max": 5, "default": 0},
        },
    },
    "linked-list": {
        "name": "Linked List Builder",
        "description": "Walk a chain of nodes and see how pointers connect each element.",
        "engine": "3d",
        "accent": "#fbbf24",
        "params": {
            "values": {
                "type": "int_list",
                "min_items": 3,
                "max_items": 8,
                "min": 1,
                "max": 99,
                "default": [12, 27, 43, 58, 71],
            }
        },
    },
    "stack-queue": {
        "name": "Stack & Queue Lab",
        "description": "Push, pop, enqueue, and dequeue to see LIFO and FIFO behaviour.",
        "engine": "3d",
        "accent": "#fb923c",
        "params": {
            "mode": {
                "type": "enum",
                "values": ["stack", "queue"],
                "default": "stack",
            }
        },
    },
    "function-graph": {
        "name": "Function Grapher",
        "description": "Adjust coefficients and watch quadratic, sine, cubic, and exponential graphs respond.",
        "engine": "2d",
        "accent": "#22d3ee",
        "params": {
            "kind": {
                "type": "enum",
                "values": ["quadratic", "sine", "cubic", "exponential"],
                "default": "quadratic",
            },
            "a": {"type": "float", "min": -5, "max": 5, "default": 1, "digits": 2},
            "b": {"type": "float", "min": -5, "max": 5, "default": 0, "digits": 2},
            "c": {"type": "float", "min": -5, "max": 5, "default": -4, "digits": 2},
        },
    },
    "unit-circle": {
        "name": "Unit Circle",
        "description": "Rotate an angle around the unit circle and connect it to sine and cosine waves.",
        "engine": "2d",
        "accent": "#a78bfa",
        "params": {
            "angle_deg": {"type": "int", "min": 0, "max": 360, "default": 45},
            "show_wave": {"type": "bool", "default": True},
        },
    },
    "projectile": {
        "name": "Projectile Lab",
        "description": "Launch a projectile in 3D and vary speed, angle, height, and gravity.",
        "engine": "3d",
        "accent": "#fb7185",
        "params": {
            "speed": {"type": "float", "min": 5, "max": 50, "default": 28, "digits": 1},
            "angle": {"type": "float", "min": 5, "max": 85, "default": 45, "digits": 1},
            "gravity": {
                "type": "float",
                "min": 1.6,
                "max": 20,
                "default": 9.8,
                "digits": 1,
            },
            "height": {
                "type": "float",
                "min": 0,
                "max": 30,
                "default": 0,
                "digits": 1,
            },
        },
    },
    "pendulum": {
        "name": "Pendulum Simulator",
        "description": "Swing a 3D pendulum and investigate how length and gravity change its period.",
        "engine": "3d",
        "accent": "#f59e0b",
        "params": {
            "length": {"type": "float", "min": 0.5, "max": 3, "default": 2, "digits": 2},
            "gravity": {
                "type": "float",
                "min": 1.6,
                "max": 20,
                "default": 9.8,
                "digits": 1,
            },
            "initial_angle": {
                "type": "float",
                "min": 5,
                "max": 60,
                "default": 30,
                "digits": 1,
            },
        },
    },
    "wave": {
        "name": "Wave Tank",
        "description": "Tune amplitude, frequency, and speed on a travelling 3D wave.",
        "engine": "3d",
        "accent": "#2dd4bf",
        "params": {
            "amplitude": {
                "type": "float",
                "min": 0.2,
                "max": 2,
                "default": 1,
                "digits": 2,
            },
            "frequency": {
                "type": "float",
                "min": 0.5,
                "max": 4,
                "default": 1.5,
                "digits": 2,
            },
            "speed": {"type": "float", "min": 0.5, "max": 2, "default": 1, "digits": 2},
        },
    },
}


def _clamp_number(value: Any, low: float, high: float, default: float) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default
    if number != number:  # NaN
        return default
    return max(low, min(high, number))


def _sanitize_value(rule: dict[str, Any], raw: Any) -> Any:
    kind = rule["type"]
    default = rule.get("default")
    if kind == "int":
        number = _clamp_number(raw, rule["min"], rule["max"], default)
        return int(round(number))
    if kind == "float":
        number = _clamp_number(raw, rule["min"], rule["max"], default)
        return round(number, int(rule.get("digits", 2)))
    if kind == "bool":
        if isinstance(raw, bool):
            return raw
        if isinstance(raw, str):
            return raw.lower() in {"true", "1", "yes", "on"}
        return bool(default)
    if kind == "enum":
        return raw if raw in rule["values"] else default
    if kind == "int_list":
        if not isinstance(raw, (list, tuple)):
            raw = default
        numbers = []
        for item in raw:
            if isinstance(item, bool):
                continue
            try:
                numbers.append(int(round(float(item))))
            except (TypeError, ValueError):
                continue
        numbers = [max(rule["min"], min(rule["max"], n)) for n in numbers]
        minimum = rule.get("min_items", 1)
        maximum = rule.get("max_items", 20)
        if len(numbers) < minimum:
            filler = list(default)
            numbers.extend(filler[: minimum - len(numbers)])
        return numbers[:maximum]
    return default


def sanitize_visualization(
    key: str | None, raw_params: dict[str, Any] | None
) -> tuple[str, dict[str, Any]]:
    """Return a known visualization key with safe, validated parameters."""

    if key not in VISUALIZATIONS:
        key = "array-search"
    spec = VISUALIZATIONS[key]
    raw = raw_params if isinstance(raw_params, dict) else {}
    params = {
        name: _sanitize_value(rule, raw.get(name, rule.get("default")))
        for name, rule in spec["params"].items()
    }

    if key == "array-search":
        params["array"] = sorted(set(params["array"]))
        while len(params["array"]) < 5:
            last = params["array"][-1] if params["array"] else 0
            candidate = last + 7 if last + 7 <= 99 else max(1, last - 7)
            if candidate in params["array"]:
                candidate = next(
                    value
                    for value in range(1, 100)
                    if value not in params["array"]
                )
            params["array"].append(candidate)
            params["array"] = sorted(set(params["array"]))
        params["array"] = params["array"][:12]
    elif key == "binary-tree":
        seen: list[int] = []
        for value in params["values"]:
            if value not in seen:
                seen.append(value)
        while len(seen) < 3:
            candidate = (seen[-1] if seen else 20) + 10
            if candidate > 99:
                candidate = max(1, min(seen) - 10) if seen else 50
            if candidate not in seen:
                seen.append(candidate)
        params["values"] = seen[:10]
    elif key == "linked-list":
        seen = []
        for value in params["values"]:
            if value not in seen:
                seen.append(value)
        while len(seen) < 3:
            last = seen[-1] if seen else 10
            candidate = last + 11 if last + 11 <= 99 else max(1, last - 11)
            if candidate in seen:
                candidate = next(
                    value for value in range(1, 100) if value not in seen
                )
            seen.append(candidate)
        params["values"] = seen[:8]
    elif key == "graph-traversal":
        params["start"] = max(0, min(5, params["start"]))

    return key, params


def defaults_for(key: str) -> dict[str, Any]:
    spec = VISUALIZATIONS.get(key) or VISUALIZATIONS["array-search"]
    return {
        name: copy.deepcopy(rule.get("default"))
        for name, rule in spec["params"].items()
    }


def fallback_for_topic(subject_slug: str | None, title: str) -> tuple[str, dict[str, Any]]:
    """Pick a sensible approved visual when curated content is unavailable."""

    text = (title or "").lower()
    if subject_slug == "mathematics" or subject_slug == "math":
        if "circle" in text:
            return "unit-circle", defaults_for("unit-circle")
        return "function-graph", defaults_for("function-graph")
    if subject_slug == "physics":
        if "pendulum" in text:
            return "pendulum", defaults_for("pendulum")
        if "wave" in text or "oscillat" in text or "sound" in text:
            return "wave", defaults_for("wave")
        return "projectile", defaults_for("projectile")
    if "sort" in text:
        return "sorting", defaults_for("sorting")
    if "tree" in text:
        return "binary-tree", defaults_for("binary-tree")
    if "graph" in text or "bfs" in text or "dfs" in text or "path" in text:
        return "graph-traversal", defaults_for("graph-traversal")
    if "stack" in text or "queue" in text:
        return "stack-queue", defaults_for("stack-queue")
    if "link" in text:
        return "linked-list", defaults_for("linked-list")
    if "search" in text:
        return "array-search", defaults_for("array-search")
    return "array-search", defaults_for("array-search")


def visualization_catalog() -> list[dict[str, Any]]:
    return [
        {
            "key": key,
            "name": spec["name"],
            "description": spec["description"],
            "engine": spec["engine"],
            "accent": spec["accent"],
            "defaults": defaults_for(key),
        }
        for key, spec in VISUALIZATIONS.items()
    ]


def match_topic_key(title: str) -> str | None:
    normalized = re.sub(r"[^a-z0-9]+", " ", (title or "").lower()).strip()
    aliases = {
        "binary search": "binary-search",
        "linear search": "linear-search",
        "bubble sort": "bubble-sort",
        "selection sort": "selection-sort",
        "insertion sort": "insertion-sort",
        "binary search trees": "binary-search-tree",
        "binary search tree": "binary-search-tree",
        "tree traversals": "tree-traversals",
        "binary trees": "binary-search-tree",
        "breadth first search": "bfs",
        "depth first search": "dfs",
        "linked lists": "linked-lists",
        "linked list": "linked-lists",
        "stacks": "stacks",
        "queues": "queues",
        "quadratic functions": "quadratic-functions",
        "function transformations": "function-transformations",
        "the unit circle": "unit-circle",
        "unit circle": "unit-circle",
        "sine and cosine": "sine-cosine",
        "projectile motion": "projectile-motion",
        "simple pendulum": "pendulum",
        "waves and oscillations": "waves",
    }
    return aliases.get(normalized)
