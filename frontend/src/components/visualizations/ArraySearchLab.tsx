import { Html } from "@react-three/drei";
import { Pause, Play, Plus, SkipForward } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LabButton, LabShell, ParamSelect, StatLine, type LabProps } from "./LabShell";
import { LabCanvas } from "./LabCanvas";
import { toEnum, toInt, toIntArray } from "./labUtils";

type Algorithm = "binary" | "linear";

interface SearchStep {
  active: number;
  low: number;
  high: number;
  found: boolean;
  eliminated: number[];
  comparisons: number;
  message: string;
}

const DEFAULT_ARRAY = [4, 9, 15, 22, 31, 44, 58, 67, 79, 92];

function buildSteps(array: number[], target: number, algorithm: Algorithm): SearchStep[] {
  const steps: SearchStep[] = [];
  if (algorithm === "binary") {
    let low = 0;
    let high = array.length - 1;
    let comparisons = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      comparisons += 1;
      const found = array[mid] === target;
      const eliminated = array
        .map((_, index) => index)
        .filter((index) => index < low || index > high);
      steps.push({
        active: mid,
        low,
        high,
        found,
        eliminated,
        comparisons,
        message: found
          ? `array[${mid}] = ${array[mid]} — target found after ${comparisons} comparison${comparisons === 1 ? "" : "s"}.`
          : `Compare target ${target} with array[${mid}] = ${array[mid]}. ${
              array[mid] < target ? "Search the right half." : "Search the left half."
            }`,
      });
      if (found) return steps;
      if (array[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    steps.push({
      active: -1,
      low,
      high,
      found: false,
      eliminated: array.map((_, index) => index),
      comparisons,
      message: `The window is empty (low ${low} > high ${high}). ${target} is not in the array.`,
    });
    return steps;
  }

  let comparisons = 0;
  for (let index = 0; index < array.length; index += 1) {
    comparisons += 1;
    const found = array[index] === target;
    steps.push({
      active: index,
      low: 0,
      high: array.length - 1,
      found,
      eliminated: [],
      comparisons,
      message: found
        ? `array[${index}] = ${array[index]} — target found after ${comparisons} comparison${comparisons === 1 ? "" : "s"}.`
        : `Check array[${index}] = ${array[index]}. Not a match; move one step right.`,
    });
    if (found) return steps;
  }
  steps.push({
    active: -1,
    low: 0,
    high: array.length - 1,
    found: false,
    eliminated: [],
    comparisons,
    message: `Reached the end after ${comparisons} comparisons. ${target} is not in the array.`,
  });
  return steps;
}

export function ArraySearchLab({ params, accent = "#8b7cf6" }: LabProps) {
  const initialArray = useMemo(
    () => toIntArray(params.array, DEFAULT_ARRAY).slice(0, 12),
    [params.array],
  );
  const [array, setArray] = useState(initialArray);
  const [algorithm, setAlgorithm] = useState<Algorithm>(
    toEnum(params.algorithm, ["binary", "linear"] as const, "binary"),
  );
  const [target, setTarget] = useState(toInt(params.target, 44));
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => buildSteps(array, target, algorithm), [array, target, algorithm]);
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [array, target, algorithm]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIndex((current) => current + 1), 900);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, steps.length]);

  const reset = () => {
    setArray(initialArray);
    setTarget(toInt(params.target, 44));
    setAlgorithm(toEnum(params.algorithm, ["binary", "linear"] as const, "binary"));
    setStepIndex(0);
    setPlaying(false);
  };

  const shuffle = () => {
    const values = new Set<number>();
    while (values.size < 10) values.add(Math.floor(Math.random() * 96) + 2);
    setArray([...values].sort((a, b) => a - b));
    setTarget((current) => (values.has(current) ? current : [...values][4]));
    setStepIndex(0);
    setPlaying(false);
  };

  const highest = Math.max(...array, 1);

  return (
    <LabShell
      title="Array Search Lab"
      subtitle="Step the algorithm"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSelect
            label="Algorithm"
            value={algorithm}
            onChange={setAlgorithm}
            options={[
              { value: "binary", label: "Binary search — O(log n)" },
              { value: "linear", label: "Linear search — O(n)" },
            ]}
          />
          <label className="block">
            <span className="mb-1 flex items-center justify-between text-[11px] font-medium text-mist-400">
              Target value
              <span className="font-mono text-mist-200">{target}</span>
            </span>
            <input
              type="number"
              min={1}
              max={99}
              value={target}
              onChange={(event) => {
                const next = Number(event.target.value);
                setTarget(Number.isFinite(next) ? Math.max(1, Math.min(99, Math.round(next))) : 1);
              }}
              className="w-full rounded-lg border border-white/10 bg-ink-900 px-2.5 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none"
            />
          </label>
          <div className="flex gap-2">
            <LabButton onClick={() => setPlaying((value) => !value)} active={playing}>
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Play"}
            </LabButton>
            <LabButton
              onClick={() => {
                setPlaying(false);
                setStepIndex((current) => Math.min(current + 1, steps.length - 1));
              }}
              disabled={stepIndex >= steps.length - 1}
            >
              <SkipForward className="h-3 w-3" />
              Step
            </LabButton>
          </div>
          <LabButton onClick={shuffle}>
            <Plus className="h-3 w-3" />
            New sorted array
          </LabButton>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Comparisons" value={String(step.comparisons)} />
            <StatLine
              label="Active window"
              value={step.active === -1 ? "empty" : `${step.low}…${step.high}`}
            />
            <StatLine label="Array length" value={String(array.length)} />
          </div>
        </>
      }
      footer={<span>{step.message}</span>}
    >
      <LabCanvas camera={[0, 4.6, 11]} fov={42}>
        <group position={[0, -0.4, 0]}>
          {array.map((value, index) => {
            const height = 0.7 + (value / highest) * 2.9;
            const x = (index - (array.length - 1) / 2) * 0.92;
            const isActive = step.active === index;
            const isEliminated = step.eliminated.includes(index);
            const isFound = isActive && step.found;
            const color = isFound
              ? "#34d399"
              : isActive
                ? "#fbbf24"
                : isEliminated
                  ? "#232636"
                  : "#7c6cf0";
            return (
              <group key={`${index}-${value}`} position={[x, 0, 0]}>
                <mesh position={[0, height / 2, 0]} castShadow>
                  <boxGeometry args={[0.56, height, 0.56]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={isActive ? 0.65 : 0.16}
                    metalness={0.35}
                    roughness={0.3}
                  />
                </mesh>
                <Html
                  center
                  position={[0, height + 0.34, 0]}
                  distanceFactor={12}
                  style={{ pointerEvents: "none" }}
                >
                  <span
                    className={`font-mono text-[10px] ${
                      isActive ? "font-bold text-white" : "text-mist-400"
                    }`}
                  >
                    {value}
                  </span>
                </Html>
                <Html
                  center
                  position={[0, -0.3, 0]}
                  distanceFactor={14}
                  style={{ pointerEvents: "none" }}
                >
                  <span className="font-mono text-[8px] text-mist-600">{index}</span>
                </Html>
              </group>
            );
          })}
        </group>
      </LabCanvas>
    </LabShell>
  );
}
