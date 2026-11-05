import { Html, Line } from "@react-three/drei";
import { Pause, Play, SkipForward } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LabCanvas } from "./LabCanvas";
import { LabButton, LabShell, ParamSelect, StatLine, type LabProps } from "./LabShell";
import { toEnum, toInt } from "./labUtils";

type Algorithm = "bfs" | "dfs";

const LABELS = ["A", "B", "C", "D", "E", "F"];

const NODE_POSITIONS: Array<[number, number, number]> = [
  [-4.2, 0.2, 0],
  [-2.2, 2.4, 1],
  [-2, -1.9, -1],
  [0.3, 0.4, 0.3],
  [2.7, 2.2, 1.1],
  [3.1, -1.6, -0.9],
];

const EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
  [3, 5],
  [4, 5],
];

const ADJACENCY: number[][] = LABELS.map((_, index) =>
  EDGES.filter(([a, b]) => a === index || b === index).map(([a, b]) =>
    a === index ? b : a,
  ),
);

interface TraversalStep {
  visited: number[];
  current: number;
  frontier: number[];
  message: string;
}

function buildSteps(start: number, algorithm: Algorithm): TraversalStep[] {
  const steps: TraversalStep[] = [];
  const visited: number[] = [];
  const seen = new Set<number>([start]);
  const frontier: number[] = [start];

  while (frontier.length > 0) {
    const current =
      algorithm === "bfs" ? (frontier.shift() as number) : (frontier.pop() as number);
    visited.push(current);

    const neighbors = ADJACENCY[current];
    const next = algorithm === "dfs" ? [...neighbors].reverse() : neighbors;
    for (const neighbor of next) {
      if (!seen.has(neighbor)) {
        seen.add(neighbor);
        frontier.push(neighbor);
      }
    }

    const frontierLabel = frontier.length
      ? frontier.map((index) => LABELS[index]).join(", ")
      : "empty";
    steps.push({
      visited: [...visited],
      current,
      frontier: [...frontier],
      message: `Visit ${LABELS[current]}. ${
        algorithm === "bfs" ? "Queue" : "Stack"
      }: ${frontierLabel}.`,
    });
  }

  return steps;
}

export function GraphTraversalLab({ params, accent = "#f472b6" }: LabProps) {
  const [algorithm, setAlgorithm] = useState<Algorithm>(
    toEnum(params.algorithm, ["bfs", "dfs"] as const, "bfs"),
  );
  const [start, setStart] = useState(Math.min(5, Math.max(0, toInt(params.start, 0))));
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => buildSteps(start, algorithm), [start, algorithm]);
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [start, algorithm]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIndex((index) => index + 1), 820);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, steps.length]);

  const reset = () => {
    setAlgorithm(toEnum(params.algorithm, ["bfs", "dfs"] as const, "bfs"));
    setStart(Math.min(5, Math.max(0, toInt(params.start, 0))));
    setStepIndex(0);
    setPlaying(false);
  };

  const visitedSet = new Set(step.visited);
  const frontierSet = new Set(step.frontier);

  return (
    <LabShell
      title="Graph Navigator"
      subtitle="Explore a network"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSelect
            label="Algorithm"
            value={algorithm}
            onChange={setAlgorithm}
            options={[
              { value: "bfs", label: "Breadth-first search" },
              { value: "dfs", label: "Depth-first search" },
            ]}
          />
          <ParamSelect
            label="Start node"
            value={String(start)}
            onChange={(value) => setStart(Number(value))}
            options={LABELS.map((label, index) => ({
              value: String(index),
              label: `Node ${label}`,
            }))}
          />
          <div className="flex gap-2">
            <LabButton onClick={() => setPlaying((value) => !value)} active={playing}>
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Play"}
            </LabButton>
            <LabButton
              onClick={() => {
                setPlaying(false);
                setStepIndex((index) => Math.min(index + 1, steps.length - 1));
              }}
              disabled={stepIndex >= steps.length - 1}
            >
              <SkipForward className="h-3 w-3" />
              Step
            </LabButton>
          </div>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Visited" value={`${step.visited.length} / ${LABELS.length}`} />
            <StatLine
              label={algorithm === "bfs" ? "Queue size" : "Stack size"}
              value={String(step.frontier.length)}
            />
            <StatLine
              label="Order"
              value={step.visited.map((index) => LABELS[index]).join(" ")}
            />
          </div>
        </>
      }
      footer={<span>{step.message}</span>}
    >
      <LabCanvas camera={[0, 4.6, 13]} fov={44}>
        {EDGES.map(([a, b]) => {
          const active = visitedSet.has(a) && visitedSet.has(b);
          return (
            <Line
              key={`${a}-${b}`}
              points={[NODE_POSITIONS[a], NODE_POSITIONS[b]]}
              color={active ? "#f472b6" : "#2b3049"}
              lineWidth={active ? 2.4 : 1}
              transparent
              opacity={active ? 0.9 : 0.6}
            />
          );
        })}

        {NODE_POSITIONS.map((position, index) => {
          const isCurrent = step.current === index;
          const isVisited = visitedSet.has(index);
          const isFrontier = frontierSet.has(index);
          const color = isCurrent
            ? "#fbbf24"
            : isVisited
              ? "#34d399"
              : isFrontier
                ? "#f472b6"
                : "#4b4f74";
          return (
            <group key={LABELS[index]} position={position}>
              <mesh scale={isCurrent ? 1.18 : 1}>
                <sphereGeometry args={[0.55, 26, 26]} />
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={isCurrent ? 0.85 : isVisited ? 0.35 : 0.14}
                  metalness={0.4}
                  roughness={0.28}
                />
              </mesh>
              <Html center distanceFactor={12} style={{ pointerEvents: "none" }}>
                <span className="font-mono text-[11px] font-bold text-white">
                  {LABELS[index]}
                </span>
              </Html>
            </group>
          );
        })}
      </LabCanvas>
    </LabShell>
  );
}
