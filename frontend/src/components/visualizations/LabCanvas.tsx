import { Grid, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, type ReactNode } from "react";

export function LabCanvas({
  children,
  camera = [0, 4, 11],
  fov = 45,
}: {
  children: ReactNode;
  camera?: [number, number, number];
  fov?: number;
}) {
  return (
    <Canvas
      camera={{ position: camera, fov }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false }}
      fallback={
        <div className="flex h-full min-h-[360px] items-center justify-center p-6 text-center text-sm text-mist-400">
          WebGL is not available in this browser. The lesson text and quiz still work.
        </div>
      }
    >
      <color attach="background" args={["#070812"]} />
      <fog attach="fog" args={["#070812", 15, 34]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, 10, 8]} intensity={1.8} color="#ffffff" />
      <pointLight position={[-8, 4, -6]} intensity={26} color="#8b7cf6" />
      <pointLight position={[8, 2, 6]} intensity={18} color="#22d3ee" />
      <Suspense fallback={null}>{children}</Suspense>
      <Grid
        position={[0, -0.02, 0]}
        args={[24, 24]}
        cellSize={0.6}
        cellThickness={0.5}
        cellColor="#171a29"
        sectionSize={3}
        sectionThickness={0.8}
        sectionColor="#262b44"
        fadeDistance={26}
        fadeStrength={1.4}
        infiniteGrid
      />
      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={22}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2.02}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  );
}
