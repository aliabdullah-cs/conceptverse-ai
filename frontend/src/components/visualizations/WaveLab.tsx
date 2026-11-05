import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import type * as THREE from "three";
import { LabCanvas } from "./LabCanvas";
import { LabButton, LabShell, ParamSlider, StatLine, type LabProps } from "./LabShell";
import { toFloat } from "./labUtils";

function WaveSurface({
  amplitude,
  frequency,
  speed,
  playing,
  accent,
}: {
  amplitude: number;
  frequency: number;
  speed: number;
  playing: boolean;
  accent: string;
}) {
  const geometry = useRef<THREE.PlaneGeometry>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (playing) elapsed.current += delta;
    const geo = geometry.current;
    if (!geo) return;
    const position = geo.attributes.position;
    const k = frequency * 0.85;
    const omega = speed * 2.1;
    const time = elapsed.current;

    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      const y = position.getY(index);
      position.setZ(
        index,
        amplitude * 0.72 * Math.sin(k * x - omega * time + y * 0.32),
      );
    }

    position.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.6, 0]}>
      <planeGeometry ref={geometry} args={[14, 9, 64, 42]} />
      <meshStandardMaterial
        color={accent}
        emissive={accent}
        emissiveIntensity={0.28}
        metalness={0.45}
        roughness={0.3}
        flatShading
        side={2}
      />
    </mesh>
  );
}

export function WaveLab({ params, accent = "#2dd4bf" }: LabProps) {
  const [amplitude, setAmplitude] = useState(toFloat(params.amplitude, 1));
  const [frequency, setFrequency] = useState(toFloat(params.frequency, 1.5));
  const [speed, setSpeed] = useState(toFloat(params.speed, 1));
  const [playing, setPlaying] = useState(true);
  const [runKey, setRunKey] = useState(0);

  const wavelength = (2 * Math.PI) / (frequency * 0.85);
  const waveSpeed = (speed * 2.1) / (frequency * 0.85);

  const reset = () => {
    setAmplitude(toFloat(params.amplitude, 1));
    setFrequency(toFloat(params.frequency, 1.5));
    setSpeed(toFloat(params.speed, 1));
    setPlaying(true);
    setRunKey((value) => value + 1);
  };

  return (
    <LabShell
      title="Wave Tank"
      subtitle="Shape a travelling wave"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSlider
            label="Amplitude"
            value={amplitude}
            min={0.2}
            max={2}
            step={0.05}
            suffix=" m"
            accent={accent}
            onChange={setAmplitude}
          />
          <ParamSlider
            label="Frequency"
            value={frequency}
            min={0.5}
            max={4}
            step={0.05}
            suffix=" Hz"
            accent={accent}
            onChange={setFrequency}
          />
          <ParamSlider
            label="Speed"
            value={speed}
            min={0.5}
            max={2}
            step={0.05}
            suffix="×"
            accent={accent}
            onChange={setSpeed}
          />
          <div className="flex gap-2">
            <LabButton onClick={() => setPlaying((value) => !value)} active={playing}>
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Animate"}
            </LabButton>
            <LabButton
              onClick={() => {
                setRunKey((value) => value + 1);
                setPlaying(true);
              }}
            >
              <RotateCcw className="h-3 w-3" />
              Restart
            </LabButton>
          </div>
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="Amplitude" value={amplitude.toFixed(2)} />
            <StatLine label="Wavelength" value={`${wavelength.toFixed(2)}`} />
            <StatLine label="Wave speed" value={waveSpeed.toFixed(2)} />
          </div>
        </>
      }
      footer={
        <span>
          Higher amplitude means taller peaks. Higher frequency packs more cycles into the same
          space, while speed controls how quickly the pattern travels across the tank.
        </span>
      }
    >
      <LabCanvas camera={[0, 6.4, 13]} fov={44}>
        <group>
          <WaveSurface
            key={`${runKey}`}
            amplitude={amplitude}
            frequency={frequency}
            speed={speed}
            playing={playing}
            accent={accent}
          />
          <Html
            center
            position={[-7, 2.4, 0]}
            distanceFactor={14}
            style={{ pointerEvents: "none" }}
          >
            <span className="font-mono text-[8px] uppercase tracking-widest text-teal-300">
              wave direction →
            </span>
          </Html>
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[14.4, 9.4]} />
            <meshStandardMaterial color="#0b1118" metalness={0.2} roughness={0.9} />
          </mesh>
        </group>
      </LabCanvas>
    </LabShell>
  );
}
