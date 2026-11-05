import { Html } from "@react-three/drei";
import { ArrowDownToLine, ArrowUpFromLine, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { LabCanvas } from "./LabCanvas";
import { LabButton, LabShell, ParamSelect, StatLine, type LabProps } from "./LabShell";
import { toEnum } from "./labUtils";

type Mode = "stack" | "queue";

const INITIAL_STACK = [14, 23, 38];
const INITIAL_QUEUE = [11, 24, 38, 52];

export function StackQueueLab({ params, accent = "#fb923c" }: LabProps) {
  const [mode, setMode] = useState<Mode>(
    toEnum(params.mode, ["stack", "queue"] as const, "stack"),
  );
  const [items, setItems] = useState<number[]>(
    mode === "stack" ? INITIAL_STACK : INITIAL_QUEUE,
  );
  const [nextValue, setNextValue] = useState(67);
  const [message, setMessage] = useState(
    mode === "stack"
      ? "A stack adds and removes from the same end — last in, first out."
      : "A queue adds at the back and removes from the front — first in, first out.",
  );

  useEffect(() => {
    setItems(mode === "stack" ? INITIAL_STACK : INITIAL_QUEUE);
    setNextValue(67);
    setMessage(
      mode === "stack"
        ? "A stack adds and removes from the same end — last in, first out."
        : "A queue adds at the back and removes from the front — first in, first out.",
    );
  }, [mode]);

  const size = items.length;
  const full = size >= 8;
  const empty = size === 0;

  const add = () => {
    if (full) return;
    setItems((current) => [...current, nextValue]);
    setNextValue((value) => value + 6);
    setMessage(
      mode === "stack"
        ? `Push ${nextValue} onto the top of the stack.`
        : `Enqueue ${nextValue} at the back of the queue.`,
    );
  };

  const remove = () => {
    if (empty) return;
    const removed = mode === "stack" ? items[size - 1] : items[0];
    setItems((current) =>
      mode === "stack" ? current.slice(0, -1) : current.slice(1),
    );
    setMessage(
      mode === "stack"
        ? `Pop ${removed} from the top. The item below becomes the new top.`
        : `Dequeue ${removed} from the front. The next item moves forward.`,
    );
  };

  const reset = () => {
    setMode(toEnum(params.mode, ["stack", "queue"] as const, "stack"));
    setItems(mode === "stack" ? INITIAL_STACK : INITIAL_QUEUE);
    setNextValue(67);
    setMessage(
      mode === "stack"
        ? "A stack adds and removes from the same end — last in, first out."
        : "A queue adds at the back and removes from the front — first in, first out.",
    );
  };

  const stackPositions = items.map((_, index) => 0.42 + index * 0.84);
  const queuePositions = items.map((_, index) => (index - (size - 1) / 2) * 1.45);

  return (
    <LabShell
      title="Stack & Queue Lab"
      subtitle="Push, pop, enqueue, dequeue"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSelect
            label="Data structure"
            value={mode}
            onChange={setMode}
            options={[
              { value: "stack", label: "Stack — LIFO" },
              { value: "queue", label: "Queue — FIFO" },
            ]}
          />
          <div className="flex gap-2">
            <LabButton onClick={add} disabled={full}>
              {mode === "stack" ? (
                <ArrowDownToLine className="h-3 w-3" />
              ) : (
                <ArrowUpFromLine className="h-3 w-3" />
              )}
              {mode === "stack" ? "Push" : "Enqueue"}
            </LabButton>
            <LabButton onClick={remove} disabled={empty}>
              {mode === "stack" ? "Pop" : "Dequeue"}
            </LabButton>
          </div>
          <LabButton
            onClick={() => {
              setItems(mode === "stack" ? INITIAL_STACK : INITIAL_QUEUE);
              setNextValue(67);
              setMessage("Reset to the starting contents.");
            }}
          >
            <RotateCcw className="h-3 w-3" />
            Clear & restart
          </LabButton>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Mode" value={mode === "stack" ? "LIFO" : "FIFO"} />
            <StatLine label="Size" value={`${size} / 8`} />
            <StatLine
              label={mode === "stack" ? "Top" : "Front"}
              value={empty ? "—" : String(mode === "stack" ? items[size - 1] : items[0])}
            />
            <StatLine label="Next value" value={String(nextValue)} />
          </div>
        </>
      }
      footer={<span>{message}</span>}
    >
      <LabCanvas camera={[0, 4.4, 11]} fov={44}>
        {mode === "stack" ? (
          <group position={[0, -0.3, 0]}>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[2.8, 0.24, 1.8]} />
              <meshStandardMaterial color="#2b3049" metalness={0.35} roughness={0.5} />
            </mesh>
            {items.length === 0 ? (
              <Html center position={[0, 1.2, 0]} distanceFactor={11}>
                <span className="rounded-lg border border-white/15 bg-ink-900/90 px-3 py-1.5 text-[10px] text-mist-400">
                  Empty stack — press Push
                </span>
              </Html>
            ) : null}
            {items.map((value, index) => {
              const isTop = index === size - 1;
              const color = isTop ? "#fbbf24" : "#7c6cf0";
              return (
                <group key={`${index}-${value}`} position={[0, stackPositions[index], 0]}>
                  <mesh>
                    <boxGeometry args={[2.4, 0.74, 1.4]} />
                    <meshStandardMaterial
                      color={color}
                      emissive={color}
                      emissiveIntensity={isTop ? 0.6 : 0.16}
                      metalness={0.4}
                      roughness={0.32}
                    />
                  </mesh>
                  <Html center distanceFactor={11} style={{ pointerEvents: "none" }}>
                    <span className="font-mono text-[11px] font-bold text-white">
                      {value}
                    </span>
                  </Html>
                  {isTop ? (
                    <Html
                      center
                      position={[1.07, 0, 0]}
                      distanceFactor={11}
                      style={{ pointerEvents: "none" }}
                    >
                      <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-amber-300">
                        top
                      </span>
                    </Html>
                  ) : null}
                </group>
              );
            })}
          </group>
        ) : (
          <group position={[0, 0.2, 0]}>
            {items.length === 0 ? (
              <Html center position={[0, 1.2, 0]} distanceFactor={11}>
                <span className="rounded-lg border border-white/15 bg-ink-900/90 px-3 py-1.5 text-[10px] text-mist-400">
                  Empty queue — press Enqueue
                </span>
              </Html>
            ) : null}
            {items.map((value, index) => {
              const isFront = index === 0;
              const isBack = index === size - 1;
              const color = isFront ? "#fbbf24" : "#7c6cf0";
              return (
                <group key={`${index}-${value}`} position={[queuePositions[index], 0, 0]}>
                  <mesh>
                    <boxGeometry args={[1.2, 1.05, 1.2]} />
                    <meshStandardMaterial
                      color={color}
                      emissive={color}
                      emissiveIntensity={isFront ? 0.6 : 0.16}
                      metalness={0.4}
                      roughness={0.32}
                    />
                  </mesh>
                  <Html center distanceFactor={11} style={{ pointerEvents: "none" }}>
                    <span className="font-mono text-[11px] font-bold text-white">
                      {value}
                    </span>
                  </Html>
                  {isFront ? (
                    <Html
                      center
                      position={[0, 0.88, 0]}
                      distanceFactor={11}
                      style={{ pointerEvents: "none" }}
                    >
                      <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-amber-300">
                        front
                      </span>
                    </Html>
                  ) : null}
                  {isBack && !isFront ? (
                    <Html
                      center
                      position={[0, 0.88, 0]}
                      distanceFactor={11}
                      style={{ pointerEvents: "none" }}
                    >
                      <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-violet-300">
                        back
                      </span>
                    </Html>
                  ) : null}
                </group>
              );
            })}
            <Html
              center
              position={[0, -1.1, 0]}
              distanceFactor={12}
              style={{ pointerEvents: "none" }}
            >
              <span className="font-mono text-[8px] uppercase tracking-widest text-mist-500">
                dequeue ← front · back ← enqueue
              </span>
            </Html>
          </group>
        )}
      </LabCanvas>
    </LabShell>
  );
}
