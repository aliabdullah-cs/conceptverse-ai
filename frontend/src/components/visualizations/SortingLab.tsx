import { Html } from "@react-three/drei";
import { Pause, Play, Shuffle, SkipForward } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LabButton, LabShell, ParamSelect, StatLine, type LabProps } from "./LabShell";
import { LabCanvas } from "./LabCanvas";
import { toEnum, toIntArray } from "./labUtils";

type Algorithm = "bubble" | "selection" | "insertion";

interface SortStep {
  values: number[];
  compared: [number, number] | null;
  swapped: [number, number] | null;
  sorted: number[];
  comparisons: number;
  swaps: number;
  message: string;
}

const DEFAULT_ARRAY = [34, 7, 23, 32, 5, 62, 14, 45];

function buildSteps(source: number[], algorithm: Algorithm): SortStep[] {
  const values = [...source];
  const steps: SortStep[] = [];
  let comparisons = 0;
  let swaps = 0;
  const push = (
    compared: [number, number] | null,
    swapped: [number, number] | null,
    sorted: number[],
    message: string,
  ) => {
    steps.push({
      values: [...values],
      compared,
      swapped,
      sorted: [...sorted],
      comparisons,
      swaps,
      message,
    });
  };

  if (algorithm === "bubble") {
    for (let pass = 0; pass < values.length - 1; pass += 1) {
      let swappedThisPass = false;
      const sorted = Array.from({ length: pass }, (_, index) => values.length - 1 - index);
      for (let index = 0; index < values.length - 1 - pass; index += 1) {
        comparisons += 1;
        push(
          [index, index + 1],
          null,
          sorted,
          `Compare ${values[index]} and ${values[index + 1]}.`,
        );
        if (values[index] > values[index + 1]) {
          [values[index], values[index + 1]] = [values[index + 1], values[index]];
          swaps += 1;
          swappedThisPass = true;
          push(
            [index, index + 1],
            [index, index + 1],
            sorted,
            `${values[index + 1]} > ${values[index]} — swap them.`,
          );
        }
      }
      if (!swappedThisPass) {
        push(
          null,
          null,
          values.map((_, index) => index),
          "A full pass made no swaps, so the array is sorted.",
        );
        return steps;
      }
    }
    push(
      null,
      null,
      values.map((_, index) => index),
      "All passes complete. The array is sorted.",
    );
    return steps;
  }

  if (algorithm === "selection") {
    const sorted: number[] = [];
    for (let index = 0; index < values.length - 1; index += 1) {
      let minimum = index;
      for (let scan = index + 1; scan < values.length; scan += 1) {
        comparisons += 1;
        push(
          [minimum, scan],
          null,
          sorted,
          `Compare current minimum ${values[minimum]} with ${values[scan]}.`,
        );
        if (values[scan] < values[minimum]) minimum = scan;
      }
      if (minimum !== index) {
        [values[index], values[minimum]] = [values[minimum], values[index]];
        swaps += 1;
        push(
          [index, minimum],
          [index, minimum],
          sorted,
          `Place the smallest remaining value ${values[index]} at index ${index}.`,
        );
      }
      sorted.push(index);
    }
    sorted.push(values.length - 1);
    push(null, null, sorted, "The sorted prefix has consumed the whole array.");
    return steps;
  }

  const sorted = [0];
  for (let index = 1; index < values.length; index += 1) {
    const key = values[index];
    let scan = index - 1;
    while (scan >= 0 && values[scan] > key) {
      comparisons += 1;
      push([scan, scan + 1], null, sorted, `Shift ${values[scan]} right to make room for ${key}.`);
      values[scan + 1] = values[scan];
      swaps += 1;
      push([scan, scan + 1], [scan, scan + 1], sorted, `Shifted ${values[scan]} one slot right.`);
      scan -= 1;
    }
    values[scan + 1] = key;
    sorted.push(index);
    push(null, null, sorted, `Insert ${key} at index ${scan + 1}.`);
  }
  push(
    null,
    null,
    values.map((_, index) => index),
    "The sorted prefix now covers the array.",
  );
  return steps;
}

export function SortingLab({ params, accent = "#38bdf8" }: LabProps) {
  const initialArray = useMemo(() => {
    const values = toIntArray(params.array, DEFAULT_ARRAY).slice(0, 12);
    return values.length >= 5 ? values : DEFAULT_ARRAY;
  }, [params.array]);
  const [array, setArray] = useState(initialArray);
  const [algorithm, setAlgorithm] = useState<Algorithm>(
    toEnum(params.algorithm, ["bubble", "selection", "insertion"] as const, "bubble"),
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => buildSteps(array, algorithm), [array, algorithm]);
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [array, algorithm]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIndex((current) => current + 1), 460);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, steps.length]);

  const reset = () => {
    setArray(initialArray);
    setAlgorithm(toEnum(params.algorithm, ["bubble", "selection", "insertion"] as const, "bubble"));
    setStepIndex(0);
    setPlaying(false);
  };

  const shuffle = () => {
    const values = new Set<number>();
    while (values.size < 8) values.add(Math.floor(Math.random() * 94) + 4);
    setArray([...values]);
    setStepIndex(0);
    setPlaying(false);
  };

  const highest = Math.max(...step.values, 1);

  return (
    <LabShell
      title="Sorting Studio"
      subtitle="Play the sort"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSelect
            label="Algorithm"
            value={algorithm}
            onChange={setAlgorithm}
            options={[
              { value: "bubble", label: "Bubble sort" },
              { value: "selection", label: "Selection sort" },
              { value: "insertion", label: "Insertion sort" },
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
                setStepIndex((current) => Math.min(current + 1, steps.length - 1));
              }}
              disabled={stepIndex >= steps.length - 1}
            >
              <SkipForward className="h-3 w-3" />
              Step
            </LabButton>
          </div>
          <LabButton onClick={shuffle}>
            <Shuffle className="h-3 w-3" />
            Shuffle values
          </LabButton>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Comparisons" value={String(step.comparisons)} />
            <StatLine label="Swaps / shifts" value={String(step.swaps)} />
            <StatLine
              label="Step"
              value={`${Math.min(stepIndex + 1, steps.length)} / ${steps.length}`}
            />
          </div>
        </>
      }
      footer={<span>{step.message}</span>}
    >
      <LabCanvas camera={[0, 4.8, 12]} fov={42}>
        <group position={[0, -0.3, 0]}>
          {step.values.map((value, index) => {
            const height = 0.65 + (value / highest) * 2.9;
            const x = (index - (step.values.length - 1) / 2) * 0.94;
            const isSorted = step.sorted.includes(index);
            const isCompared = step.compared?.includes(index) ?? false;
            const isSwapped = step.swapped?.includes(index) ?? false;
            const color = isSwapped
              ? "#22d3ee"
              : isCompared
                ? "#fbbf24"
                : isSorted
                  ? "#34d399"
                  : "#7c6cf0";
            return (
              <group key={`${index}-${value}`} position={[x, 0, 0]}>
                <mesh position={[0, height / 2, 0]}>
                  <boxGeometry args={[0.58, height, 0.58]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={isCompared || isSwapped ? 0.6 : 0.14}
                    metalness={0.3}
                    roughness={0.32}
                  />
                </mesh>
                <Html
                  center
                  position={[0, height + 0.32, 0]}
                  distanceFactor={12}
                  style={{ pointerEvents: "none" }}
                >
                  <span
                    className={`font-mono text-[10px] ${
                      isCompared || isSwapped ? "font-bold text-white" : "text-mist-400"
                    }`}
                  >
                    {value}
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
