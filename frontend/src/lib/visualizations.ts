export const VISUALIZATION_LABELS: Record<string, string> = {
  "array-search": "Array Search Lab",
  sorting: "Sorting Studio",
  "binary-tree": "Binary Tree Explorer",
  "graph-traversal": "Graph Navigator",
  "linked-list": "Linked List Builder",
  "stack-queue": "Stack & Queue Lab",
  "function-graph": "Function Grapher",
  "unit-circle": "Unit Circle",
  projectile: "Projectile Lab",
  pendulum: "Pendulum Simulator",
  wave: "Wave Tank",
};

export const VISUALIZATION_ACCENTS: Record<string, string> = {
  "array-search": "#8b7cf6",
  sorting: "#38bdf8",
  "binary-tree": "#34d399",
  "graph-traversal": "#f472b6",
  "linked-list": "#fbbf24",
  "stack-queue": "#fb923c",
  "function-graph": "#22d3ee",
  "unit-circle": "#a78bfa",
  projectile: "#fb7185",
  pendulum: "#f59e0b",
  wave: "#2dd4bf",
};

export function visualizationLabel(key: string): string {
  return VISUALIZATION_LABELS[key] ?? "Interactive Lab";
}
