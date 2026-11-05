import { Html, Line } from "@react-three/drei";
import { Pause, Play, SkipForward } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LabCanvas } from "./LabCanvas";
import { LabButton, LabShell, ParamSelect, StatLine, type LabProps } from "./LabShell";
import { toEnum, toIntArray } from "./labUtils";

type Traversal = "inorder" | "preorder" | "postorder" | "levelorder";

interface TreeNode {
  id: number;
  value: number;
  depth: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

const DEFAULT_VALUES = [50, 30, 70, 20, 40, 60, 80];
const TRAVERSALS: Traversal[] = ["inorder", "preorder", "postorder", "levelorder"];

function buildTree(values: number[]): TreeNode | null {
  let root: TreeNode | null = null;
  let nextId = 0;

  for (const value of values) {
    if (root === null) {
      root = { id: nextId++, value, depth: 0, left: null, right: null };
      continue;
    }
    let current: TreeNode = root;
    while (true) {
      if (value === current.value) break;
      if (value < current.value) {
        if (current.left === null) {
          current.left = {
            id: nextId++,
            value,
            depth: current.depth + 1,
            left: null,
            right: null,
          };
          break;
        }
        current = current.left;
      } else {
        if (current.right === null) {
          current.right = {
            id: nextId++,
            value,
            depth: current.depth + 1,
            left: null,
            right: null,
          };
          break;
        }
        current = current.right;
      }
    }
  }

  return root;
}

function flatten(root: TreeNode | null): TreeNode[] {
  if (!root) return [];
  return [root, ...flatten(root.left), ...flatten(root.right)];
}

function traversalOrder(root: TreeNode | null, mode: Traversal): TreeNode[] {
  if (!root) return [];
  const out: TreeNode[] = [];

  if (mode === "levelorder") {
    const queue: TreeNode[] = [root];
    while (queue.length > 0) {
      const node = queue.shift();
      if (!node) continue;
      out.push(node);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    return out;
  }

  const walk = (node: TreeNode | null) => {
    if (!node) return;
    if (mode === "preorder") out.push(node);
    walk(node.left);
    if (mode === "inorder") out.push(node);
    walk(node.right);
    if (mode === "postorder") out.push(node);
  };

  walk(root);
  return out;
}

export function BinaryTreeLab({ params, accent = "#34d399" }: LabProps) {
  const initialValues = useMemo(() => {
    const values = toIntArray(params.values, DEFAULT_VALUES).slice(0, 10);
    return values.length >= 3 ? values : DEFAULT_VALUES;
  }, [params.values]);
  const [values, setValues] = useState(initialValues);
  const [traversal, setTraversal] = useState<Traversal>(
    toEnum(params.traversal, TRAVERSALS, "inorder"),
  );
  const [visitedCount, setVisitedCount] = useState(0);
  const [playing, setPlaying] = useState(false);

  const tree = useMemo(() => buildTree(values), [values]);
  const nodes = useMemo(() => flatten(tree), [tree]);
  const order = useMemo(() => traversalOrder(tree, traversal), [tree, traversal]);

  const layout = useMemo(() => {
    const inorder: TreeNode[] = [];
    const walk = (node: TreeNode | null) => {
      if (!node) return;
      walk(node.left);
      inorder.push(node);
      walk(node.right);
    };
    walk(tree);

    const maxDepth = nodes.reduce((max, node) => Math.max(max, node.depth), 0);
    const yStep = maxDepth === 0 ? 0 : 5.2 / maxDepth;
    const xStep = inorder.length > 7 ? 1.35 : 1.7;
    const map = new Map<number, { x: number; y: number }>();
    inorder.forEach((node, index) => {
      map.set(node.id, {
        x: (index - (inorder.length - 1) / 2) * xStep,
        y: -node.depth * yStep,
      });
    });
    return map;
  }, [tree, nodes]);

  useEffect(() => {
    setVisitedCount(0);
    setPlaying(false);
  }, [values, traversal]);

  useEffect(() => {
    if (!playing) return;
    if (visitedCount >= order.length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setVisitedCount((count) => count + 1), 780);
    return () => window.clearTimeout(timer);
  }, [playing, visitedCount, order.length]);

  const reset = () => {
    setValues(initialValues);
    setTraversal(toEnum(params.traversal, TRAVERSALS, "inorder"));
    setVisitedCount(0);
    setPlaying(false);
  };

  const regenerate = () => {
    const unique = new Set<number>();
    while (unique.size < 7) unique.add(Math.floor(Math.random() * 90) + 5);
    setValues([...unique]);
    setVisitedCount(0);
    setPlaying(false);
  };

  const visitedIds = useMemo(
    () => new Set(order.slice(0, visitedCount).map((node) => node.id)),
    [order, visitedCount],
  );
  const currentNode = visitedCount > 0 ? order[visitedCount - 1] : null;
  const maxDepth = nodes.reduce((max, node) => Math.max(max, node.depth), 0);

  const message =
    visitedCount === 0
      ? `Press Play or Step to walk the tree in ${traversal} order.`
      : visitedCount >= order.length
        ? `Traversal complete. ${traversal} order: ${order.map((node) => node.value).join(" → ")}.`
        : `Visit ${currentNode?.value} — node ${visitedCount} of ${order.length}.`;

  const sequence = order
    .slice(0, Math.max(visitedCount, 0))
    .map((node) => node.value)
    .join(" ");

  return (
    <LabShell
      title="Binary Tree Explorer"
      subtitle="Animate a traversal"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSelect
            label="Traversal order"
            value={traversal}
            onChange={setTraversal}
            options={[
              { value: "inorder", label: "Inorder — left, root, right" },
              { value: "preorder", label: "Preorder — root, left, right" },
              { value: "postorder", label: "Postorder — left, right, root" },
              { value: "levelorder", label: "Level order — BFS" },
            ]}
          />
          <div className="flex gap-2">
            <LabButton onClick={() => setPlaying((value) => !value)} active={playing}>
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Play"}
            </LabButton>
            <LabButton
              onClick={() => {
                setPlaying(false);
                setVisitedCount((count) => Math.min(count + 1, order.length));
              }}
              disabled={visitedCount >= order.length}
            >
              <SkipForward className="h-3 w-3" />
              Step
            </LabButton>
          </div>
          <LabButton onClick={regenerate}>New random tree</LabButton>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Nodes" value={String(nodes.length)} />
            <StatLine label="Height" value={String(maxDepth + 1)} />
            <StatLine label="Visited" value={`${visitedCount} / ${order.length}`} />
            <StatLine label="Order" value={sequence || "—"} />
          </div>
        </>
      }
      footer={<span>{message}</span>}
    >
      <LabCanvas camera={[0, 3.2, 13]} fov={44}>
        <group position={[0, 1.7, 0]}>
          {nodes.map((node) => {
            if (!node.left) return null;
            const from = layout.get(node.id);
            const to = layout.get(node.left.id);
            if (!from || !to) return null;
            const active = visitedIds.has(node.id) && visitedIds.has(node.left.id);
            return (
              <Line
                key={`edge-${node.id}-l`}
                points={[
                  [from.x, from.y, 0],
                  [to.x, to.y, 0],
                ]}
                color={active ? "#34d399" : "#2b3049"}
                lineWidth={active ? 2 : 1}
                transparent
                opacity={active ? 0.9 : 0.65}
              />
            );
          })}
          {nodes.map((node) => {
            if (!node.right) return null;
            const from = layout.get(node.id);
            const to = layout.get(node.right.id);
            if (!from || !to) return null;
            const active = visitedIds.has(node.id) && visitedIds.has(node.right.id);
            return (
              <Line
                key={`edge-${node.id}-r`}
                points={[
                  [from.x, from.y, 0],
                  [to.x, to.y, 0],
                ]}
                color={active ? "#34d399" : "#2b3049"}
                lineWidth={active ? 2 : 1}
                transparent
                opacity={active ? 0.9 : 0.65}
              />
            );
          })}

          {nodes.map((node) => {
            const position = layout.get(node.id);
            if (!position) return null;
            const isCurrent = currentNode?.id === node.id;
            const isVisited = visitedIds.has(node.id);
            const color = isCurrent ? "#fbbf24" : isVisited ? "#34d399" : "#4b4f74";
            return (
              <group key={node.id} position={[position.x, position.y, 0]}>
                <mesh scale={isCurrent ? 1.16 : 1}>
                  <sphereGeometry args={[0.42, 24, 24]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={isCurrent ? 0.8 : isVisited ? 0.35 : 0.12}
                    metalness={0.35}
                    roughness={0.3}
                  />
                </mesh>
                <Html center distanceFactor={12} style={{ pointerEvents: "none" }}>
                  <span className="font-mono text-[10px] font-bold text-white">
                    {node.value}
                  </span>
                </Html>
              </group>
            );
          })}
        </group>
      </LabCanvas>
    </LabShell>
  );
}
