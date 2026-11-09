import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { LabCanvas } from "./LabCanvas";
import { LabButton, LabShell, ParamSlider, StatLine, type LabProps } from "./LabShell";
import { toFloat } from "./labUtils";

const PIVOT_Y = 5.2;

function PendulumScene({
  length,
  gravity,
  initialAngle,
  playing,
  accent,
}: {
  length: number;
  gravity: number;
  initialAngle: number;
  playing: boolean;
  accent: string;
}) {
  const swing = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const rod = length * 1.35;
  const omega = Math.sqrt(gravity / length);
  const start = (initialAngle * Math.PI) / 180;

  useFrame((_, delta) => {
    if (playing) elapsed.current += delta;
    const phi = start * Math.cos(omega * elapsed.current);
    if (swing.current) swing.current.rotation.z = phi;
  });

  const arcPoints = useMemo(() => {
    const points: Array<[number, number, number]> = [];
    for (let index = 0; index <= 40; index += 1) {
      const phi = -start + (2 * start * index) / 40;
      points.push([Math.sin(phi) * rod, -Math.cos(phi) * rod, 0]);
    }
    return points;
  }, [rod, start]);

  return (
    <group position={[0, PIVOT_Y, 0]}>
      <mesh>
        <boxGeometry args={[3.6, 0.18, 0.24]} />
        <meshStandardMaterial color="#3a3f5c" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.34, 18]} />
        <meshStandardMaterial color="#9da2b8" metalness={0.7} roughness={0.25} />
      </mesh>

      <Line
        points={arcPoints}
        color={accent}
        lineWidth={1}
        transparent
        opacity={0.18}
        dashed
        dashSize={0.12}
        gapSize={0.12}
      />
      <Line
        points={[
          [0, 0, 0],
          [0, -rod - 0.3, 0],
        ]}
        color="#ffffff"
        lineWidth={0.6}
        transparent
        opacity={0.08}
        dashed
        dashSize={0.1}
        gapSize={0.1}
      />

      <group ref={swing} rotation={[0, 0, start]}>
        <mesh position={[0, -rod / 2, 0]}>
          <cylinderGeometry args={[0.035, 0.035, rod, 12]} />
          <meshStandardMaterial color="#c3c6d6" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -rod, 0]}>
          <sphereGeometry args={[0.42, 28, 28]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.65}
            metalness={0.4}
            roughness={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

export function PendulumLab({ params, accent = "#f59e0b" }: LabProps) {
  const [length, setLength] = useState(toFloat(params.length, 2));
  const [gravity, setGravity] = useState(toFloat(params.gravity, 9.8));
  const [initialAngle, setInitialAngle] = useState(toFloat(params.initial_angle, 30));
  const [playing, setPlaying] = useState(true);
  const [runKey, setRunKey] = useState(0);

  const period = 2 * Math.PI * Math.sqrt(length / gravity);
  const frequency = 1 / period;

  const reset = () => {
    setLength(toFloat(params.length, 2));
    setGravity(toFloat(params.gravity, 9.8));
    setInitialAngle(toFloat(params.initial_angle, 30));
    setPlaying(true);
    setRunKey((value) => value + 1);
  };

  return (
    <LabShell
      title="Pendulum Simulator"
      subtitle="Swing parameters"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSlider
            label="Length"
            value={length}
            min={0.5}
            max={3}
            step={0.05}
            suffix=" m"
            accent={accent}
            onChange={setLength}
          />
          <ParamSlider
            label="Gravity"
            value={gravity}
            min={1.6}
            max={20}
            step={0.1}
            suffix=" m/s²"
            accent={accent}
            onChange={setGravity}
          />
          <ParamSlider
            label="Release angle"
            value={initialAngle}
            min={5}
            max={60}
            step={1}
            suffix="°"
            accent={accent}
            onChange={setInitialAngle}
          />
          <div className="flex gap-2">
            <LabButton onClick={() => setPlaying((value) => !value)} active={playing}>
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Swing"}
            </LabButton>
            <LabButton
              onClick={() => {
                setRunKey((value) => value + 1);
                setPlaying(true);
              }}
            >
              <RotateCcw className="h-3 w-3" />
              Again
            </LabButton>
          </div>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Period T" value={`${period.toFixed(2)} s`} />
            <StatLine label="Frequency" value={`${frequency.toFixed(2)} Hz`} />
            <StatLine label="Rod length" value={`${length.toFixed(2)} m`} />
          </div>
        </>
      }
      footer={
        <span>
          A pendulum&apos;s period depends on length and gravity — not on the mass of the bob. For
          small angles, T = 2π√(L/g) ≈ {period.toFixed(2)} s here.
        </span>
      }
    >
      <LabCanvas camera={[0, 4.6, 11]} fov={44}>
        <PendulumScene
          key={`${runKey}-${length}-${gravity}-${initialAngle}`}
          length={length}
          gravity={gravity}
          initialAngle={initialAngle}
          playing={playing}
          accent={accent}
        />
      </LabCanvas>
    </LabShell>
  );
}
