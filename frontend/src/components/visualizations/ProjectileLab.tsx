import { Html, Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { LabCanvas } from "./LabCanvas";
import { LabButton, LabShell, ParamSlider, StatLine, type LabProps } from "./LabShell";
import { toFloat } from "./labUtils";

function FlyingBall({
  points,
  flight,
  playing,
  color,
}: {
  points: Array<[number, number, number]>;
  flight: number;
  playing: boolean;
  color: string;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (!playing) return;
    elapsed.current = (elapsed.current + delta) % flight;
    const progress = elapsed.current / flight;
    const index = Math.min(points.length - 1, Math.floor(progress * (points.length - 1)));
    const point = points[index];
    if (point && ref.current) {
      ref.current.position.set(point[0], point[1], point[2]);
    }
  });

  return (
    <mesh ref={ref} position={points[0]}>
      <sphereGeometry args={[0.26, 24, 24]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.1}
        metalness={0.3}
        roughness={0.25}
      />
    </mesh>
  );
}

export function ProjectileLab({ params, accent = "#fb7185" }: LabProps) {
  const [speed, setSpeed] = useState(toFloat(params.speed, 28));
  const [angle, setAngle] = useState(toFloat(params.angle, 45));
  const [gravity, setGravity] = useState(toFloat(params.gravity, 9.8));
  const [height, setHeight] = useState(toFloat(params.height, 0));
  const [playing, setPlaying] = useState(true);
  const [runKey, setRunKey] = useState(0);

  const physics = useMemo(() => {
    const theta = (angle * Math.PI) / 180;
    const vx = speed * Math.cos(theta);
    const vy = speed * Math.sin(theta);
    const flight = (vy + Math.sqrt(vy * vy + 2 * gravity * height)) / gravity;
    const range = vx * flight;
    const apex = height + (vy * vy) / (2 * gravity);
    return { vx, vy, flight: Math.max(flight, 0.1), range, apex };
  }, [speed, angle, gravity, height]);

  const scale = useMemo(
    () => Math.min(9.5 / Math.max(physics.range, 0.2), 6.5 / Math.max(physics.apex, 0.2), 0.9),
    [physics.range, physics.apex],
  );

  const points = useMemo(() => {
    const samples = 140;
    const created: Array<[number, number, number]> = [];
    for (let index = 0; index <= samples; index += 1) {
      const t = (physics.flight * index) / samples;
      const x = physics.vx * t;
      const y = height + physics.vy * t - 0.5 * gravity * t * t;
      created.push([(x - physics.range / 2) * scale, Math.max(0, y) * scale, 0]);
    }
    return created;
  }, [physics, gravity, height, scale]);

  const launch = points[0];
  const landing = points[points.length - 1];

  const reset = () => {
    setSpeed(toFloat(params.speed, 28));
    setAngle(toFloat(params.angle, 45));
    setGravity(toFloat(params.gravity, 9.8));
    setHeight(toFloat(params.height, 0));
    setPlaying(true);
    setRunKey((value) => value + 1);
  };

  return (
    <LabShell
      title="Projectile Lab"
      subtitle="Launch parameters"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSlider
            label="Speed"
            value={speed}
            min={5}
            max={50}
            step={0.5}
            suffix=" m/s"
            accent={accent}
            onChange={setSpeed}
          />
          <ParamSlider
            label="Launch angle"
            value={angle}
            min={5}
            max={85}
            step={1}
            suffix="°"
            accent={accent}
            onChange={setAngle}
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
            label="Start height"
            value={height}
            min={0}
            max={30}
            step={0.5}
            suffix=" m"
            accent={accent}
            onChange={setHeight}
          />
          <div className="flex gap-2">
            <LabButton onClick={() => setPlaying((value) => !value)} active={playing}>
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Launch"}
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
            <StatLine label="Range" value={`${physics.range.toFixed(1)} m`} />
            <StatLine label="Max height" value={`${physics.apex.toFixed(1)} m`} />
            <StatLine label="Flight time" value={`${physics.flight.toFixed(2)} s`} />
          </div>
        </>
      }
      footer={
        <span>
          Horizontal velocity stays constant at {physics.vx.toFixed(1)} m/s while gravity pulls the
          vertical velocity down at {gravity.toFixed(1)} m/s². Best range on flat ground appears
          near 45°.
        </span>
      }
    >
      <LabCanvas camera={[0, 5.4, 13.5]} fov={44}>
        <group>
          <Line
            points={points}
            color={accent}
            lineWidth={1.4}
            dashed
            dashSize={0.18}
            gapSize={0.14}
            transparent
            opacity={0.5}
          />
          <Line points={points} color={accent} lineWidth={2.6} transparent opacity={0.9} />

          <FlyingBall
            key={`${runKey}-${speed}-${angle}-${gravity}-${height}`}
            points={points}
            flight={physics.flight}
            playing={playing}
            color={accent}
          />

          <mesh position={[launch[0], 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.5, 32]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.8} />
          </mesh>
          <mesh position={[landing[0], 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.56, 32]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} />
          </mesh>

          <Html
            center
            position={[launch[0], 0.85, 0]}
            distanceFactor={13}
            style={{ pointerEvents: "none" }}
          >
            <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-amber-300">
              launch
            </span>
          </Html>
          <Html
            center
            position={[landing[0], 0.85, 0]}
            distanceFactor={13}
            style={{ pointerEvents: "none" }}
          >
            <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-cyan-300">
              {physics.range.toFixed(0)} m
            </span>
          </Html>

          <mesh position={[0, physics.apex * scale + 0.35, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
          </mesh>
        </group>
      </LabCanvas>
    </LabShell>
  );
}
