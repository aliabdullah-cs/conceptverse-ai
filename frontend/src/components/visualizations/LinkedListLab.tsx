import { Html } from "@react-three/drei";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LabCanvas } from "./LabCanvas";
import { LabButton, LabShell, StatLine, type LabProps } from "./LabShell";
import { toIntArray } from "./labUtils";

const DEFAULT_VALUES = [12, 27, 43, 58, 71];

export function LinkedListLab({ params, accent = "#fbbf24" }: LabProps) {
  const initialValues = useMemo(() => {
    const values = toIntArray(params.values, DEFAULT_VALUES).slice(0, 8);
    return values.length >= 3 ? values : DEFAULT_VALUES;
  }, [params.values]);
  const [values, setValues] = useState(initialValues);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  const length = values.length;

  useEffect(() => {
    setCurrent(0);
    setPlaying(false);
  }, [values]);

  useEffect(() => {
    if (!playing) return;
    if (current >= length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setCurrent((index) => index + 1), 760);
    return () => window.clearTimeout(timer);
  }, [playing, current, length]);

  const reset = () => {
    setValues(initialValues);
    setCurrent(0);
    setPlaying(false);
  };

  const regenerate = () => {
    const unique = new Set<number>();
    while (unique.size < 5) unique.add(Math.floor(Math.random() * 90) + 5);
    setValues([...unique]);
  };

  const spacing = 1.95;
  const positions = values.map((_, index) => (index - (length - 1) / 2) * spacing);

  const message =
    current === length - 1
      ? `Node ${current} holds ${values[current]}. Its next pointer is null — this is the tail.`
      : `Current node ${current} holds ${values[current]}. Its next pointer leads to ${values[current + 1]}.`;

  return (
    <LabShell
      title="Linked List Builder"
      subtitle="Walk the pointers"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <div className="flex gap-2">
            <LabButton
              onClick={() => {
                setPlaying(false);
                setCurrent((index) => Math.max(0, index - 1));
              }}
              disabled={current <= 0}
            >
              <SkipBack className="h-3 w-3" />
              Prev
            </LabButton>
            <LabButton
              onClick={() => {
                setPlaying(false);
                setCurrent((index) => Math.min(length - 1, index + 1));
              }}
              disabled={current >= length - 1}
            >
              <SkipForward className="h-3 w-3" />
              Next
            </LabButton>
          </div>
          <LabButton
            onClick={() => {
              if (current >= length - 1) setCurrent(0);
              setPlaying((value) => !value);
            }}
            active={playing}
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? "Pause walk" : "Walk the chain"}
          </LabButton>
          <LabButton onClick={regenerate}>New chain</LabButton>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Nodes" value={String(length)} />
            <StatLine label="Current index" value={`${current} / ${length - 1}`} />
            <StatLine label="Value" value={String(values[current])} />
            <StatLine
              label="Next"
              value={current < length - 1 ? String(values[current + 1]) : "null"}
            />
          </div>
        </>
      }
      footer={<span>{message}</span>}
    >
      <LabCanvas camera={[0, 3.2, 10.5]} fov={44}>
        <group position={[0, 0, 0]}>
          {positions.slice(0, -1).map((x, index) => {
            const nextX = positions[index + 1];
            const mid = (x + nextX) / 2;
            const active = index < current;
            return (
              <group key={`link-${index}`} position={[mid, 0, 0]}>
                <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.1, 0, 0]}>
                  <cylinderGeometry args={[0.035, 0.035, 0.66, 10]} />
                  <meshStandardMaterial
                    color={active ? "#fbbf24" : "#4b4f74"}
                    emissive={active ? "#fbbf24" : "#000000"}
                    emissiveIntensity={active ? 0.4 : 0}
                    metalness={0.4}
                    roughness={0.4}
                  />
                </mesh>
                <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.33, 0, 0]}>
                  <coneGeometry args={[0.11, 0.24, 14]} />
                  <meshStandardMaterial
                    color={active ? "#fbbf24" : "#4b4f74"}
                    emissive={active ? "#fbbf24" : "#000000"}
                    emissiveIntensity={active ? 0.5 : 0}
                    metalness={0.4}
                    roughness={0.4}
                  />
                </mesh>
              </group>
            );
          })}

          {positions.map((x, index) => {
            const isCurrent = index === current;
            const isVisited = index < current;
            const color = isCurrent ? "#fbbf24" : isVisited ? "#34d399" : "#5b5f86";
            return (
              <group key={`${index}-${values[index]}`} position={[x, 0, 0]}>
                <mesh scale={isCurrent ? 1.08 : 1}>
                  <boxGeometry args={[1.16, 0.92, 0.92]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={isCurrent ? 0.65 : isVisited ? 0.28 : 0.1}
                    metalness={0.45}
                    roughness={0.3}
                  />
                </mesh>
                <Html center distanceFactor={11} style={{ pointerEvents: "none" }}>
                  <span className="font-mono text-[11px] font-bold text-white">
                    {values[index]}
                  </span>
                </Html>
                <Html
                  center
                  position={[0, -0.78, 0]}
                  distanceFactor={13}
                  style={{ pointerEvents: "none" }}
                >
                  <span className="font-mono text-[8px] text-mist-500">{index}</span>
                </Html>
                {index === 0 && isCurrent ? (
                  <Html
                    center
                    position={[0, 0.95, 0]}
                    distanceFactor={12}
                    style={{ pointerEvents: "none" }}
                  >
                    <span className="rounded border border-amber-300/40 bg-amber-400/15 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-widest text-amber-200">
                      head · current
                    </span>
                  </Html>
                ) : null}
                {index === 0 && !isCurrent ? (
                  <Html
                    center
                    position={[0, 0.95, 0]}
                    distanceFactor={12}
                    style={{ pointerEvents: "none" }}
                  >
                    <span className="rounded border border-amber-300/40 bg-amber-400/15 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-widest text-amber-200">
                      head
                    </span>
                  </Html>
                ) : null}
                {isCurrent && index !== 0 ? (
                  <Html
                    center
                    position={[0, 0.95, 0]}
                    distanceFactor={12}
                    style={{ pointerEvents: "none" }}
                  >
                    <span className="rounded border border-white/30 bg-white/15 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-widest text-white">
                      current
                    </span>
                  </Html>
                ) : null}
              </group>
            );
          })}
        </group>
      </LabCanvas>
    </LabShell>
  );
}
