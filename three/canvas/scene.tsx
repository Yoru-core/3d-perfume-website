"use client";

import {
  Environment,
  Html,
  OrbitControls,
  PerspectiveCamera,
  Stats,
  useProgress,
} from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Model } from "../components/bg";
import { Bottle } from "../components/bottle";
import * as THREE from "three/webgpu";
import Lights from "@/three/canvas/lights";
import WaterPlane from "@/three/components/water";
import EffectsLayer from "@/three/canvas/effects";
import { Suspense } from "react";
import { Leafs } from "../components/leafsParticles";

function LoaderBox() {
  return (
    <mesh position={[0, 0.1, -0.5]}>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshStandardMaterial color="orange" wireframe />
    </mesh>
  );
}
function Loader() {
  const { progress } = useProgress();
  return <Html center>{progress} % loaded</Html>;
}
export default function Scene() {
  // 87CEEB sky hex
  // 800020 burgndi hex
  const bgColor = "#c87c7c";
  return (
    <Canvas
      shadows
      className="h-screen w-screen"
      gl={async (props) => {
        const renderer = new THREE.WebGPURenderer(props as any);
        await renderer.init();
        // renderer.toneMapping = THREE.AgXToneMapping;
        return renderer;
      }}
    >
      <Stats />

      <color attach="background" args={[bgColor]} />
      {/*<OrbitControls />*/}

      <PerspectiveCamera
        makeDefault
        far={1000}
        near={0.1}
        fov={28.719}
        position={[0, 0.08, 0.25]}
      />

      <Environment
        files="hdri/cape_hill_2k.exr"
        backgroundRotation={[0, -1.2, 0.2]}
        backgroundIntensity={2}
        environmentRotation={[0, 4.2, 0]}
        environmentIntensity={1}
      />
      <Suspense fallback={<Loader />}>
        <Bottle />
        <WaterPlane />
        {/*<Model />*/}
        <Lights />
        <Leafs />
      </Suspense>
      <EffectsLayer />
      <fogExp2 attach="fog" args={[bgColor, 0.3]} />
    </Canvas>
  );
}
