"use client";

import {
  Environment,
  PerformanceMonitor,
  PerspectiveCamera,
  Stats,
  TransformFn,
} from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bottle } from "../components/bottle";
import * as THREE from "three/webgpu";
import Lights from "@/three/canvas/lights";
import WaterPlane from "@/three/components/water";
import EffectsLayer from "@/three/canvas/effects";
import { Suspense, useState } from "react";
import { Leafs } from "../components/leafsParticles";
import { FancyVeloraLoader } from "../components/scene-loader";

export type QualityTier = "high" | "medium" | "low";

export default function Scene() {
  // 87CEEB sky hex
  // 800020 burgndi hex
  const bgColor = "#c87c7c";

  const transformInstance: TransformFn = ({ dummy, position, normal }) => {
    // Position on the sampled point
    dummy.position.copy(position);

    // Orient the instance to face outward along the surface normal
    const target = position.clone().add(normal);
    dummy.lookAt(target);

    // Optional: Rotate if your geometry points up (+Y) instead of forward (+Z)
    dummy.rotateX(Math.PI / 2);

    // Randomize scale
    const scale = 0.5 + Math.random() * 0.8;
    dummy.scale.setScalar(scale);
  };
  const [quality, setQuality] = useState<QualityTier>("high");
  const [dpr, setDpr] = useState(1.5);

  const handleDecline = () => {
    setDpr((prev) => Math.max(0.75, prev - 0.25));
    setQuality((prev) => (prev === "high" ? "medium" : "low"));
  };

  const handleIncline = () => {
    setDpr((prev) => Math.min(1.5, prev + 0.25));
    setQuality((prev) => (prev === "low" ? "medium" : "high"));
  };

  return (
    <>
      <FancyVeloraLoader />
      {/*{ antialias: false }*/}
      {/*{ antialias: false, transmissionResolutionScale: 0.5 }*/}
      <Canvas
        dpr={dpr}
        shadows
        className="h-screen w-screen"
        gl={async (props: any) => {
          const renderer = new THREE.WebGPURenderer({
            ...props,
            antialias: false,
          });
          await renderer.init();
          return renderer;
        }}
      >
        <PerformanceMonitor
          onDecline={handleDecline}
          onIncline={handleIncline}
          flipflops={3}
          onFallback={() => {
            setDpr(0.75);
            setQuality("low");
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

          <Suspense fallback={null}>
            <Environment
              files="hdri/cape_hill_2k.exr"
              backgroundRotation={[0, -1.2, 0.2]}
              backgroundIntensity={2}
              environmentRotation={[0, 4.2, 0]}
              environmentIntensity={1}
            />
            <Bottle />
            <WaterPlane quality={quality} />
            <GpuPlaneScatter />
            <FallingPetals />
            <Lights />
            <Leafs />
          </Suspense>
          <EffectsLayer quality={quality} />
          <fogExp2 attach="fog" args={[bgColor, 0.3]} />
        </PerformanceMonitor>
      </Canvas>
    </>
  );
}

import { useGLTF } from "@react-three/drei";
import { GLTF } from "three-stdlib";

type GLTFResult = GLTF & {
  nodes: {
    Plant_3: THREE.Mesh;
  };
  materials: {
    Atlas: THREE.MeshStandardMaterial;
  };
};

import { useMemo } from "react";
import {
  sin,
  cos,
  vec3,
  positionLocal,
  mx_noise_float,
  float,
  instanceIndex,
  time,
  fract,
  mix,
  color,
  smoothstep,
} from "three/tsl";

export function GpuPlaneScatter({ count = 2500, areaSize = 15 }) {
  const { nodes, materials } = useGLTF(
    "/3d-models/Plant.glb",
  ) as unknown as GLTFResult;

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardNodeMaterial({ color: "red" });

    // Deterministic pseudo-random (x, z) from instanceIndex
    const hashX = sin(
      float(instanceIndex.mul(12.9898)).mul(43758.5453).fract().sub(0.5),
    );
    const hashZ = cos(
      float(instanceIndex.mul(78.233)).mul(43758.5453).fract().sub(0.5),
    );

    const worldPos = vec3(hashX.mul(areaSize), 0, hashZ.mul(areaSize));

    // Built-in MaterialX 3D simplex/gradient noise in TSL!
    const density = mx_noise_float(worldPos.mul(0.15)).add(0.5); // ~0 to 1

    // Scale to 0 if density is below threshold (effectively hides sparse instances)
    const scale = density.step(0.45).mul(density);

    // Subtle out-of-phase bobbing & water drift
    const phase = instanceIndex.mul(1.37);
    // const bobY = sin(time.mul(1.8).add(phase)).mul(0.012);
    const driftX = cos(time.mul(0.3).add(phase)).mul(0.02);
    const driftZ = sin(time.mul(0.6).add(phase)).mul(0.02);

    mat.positionNode = positionLocal
      .mul(scale)
      .add(worldPos)
      .add(vec3(driftX, 0, driftZ));
    return mat;
  }, [areaSize]);

  return (
    <instancedMesh
      args={[nodes.Plant_3.geometry, undefined, count]}
      material={material}
      frustumCulled={false} // Required since GPU moves vertices outside base bounds
    />
  );
}

export function useFallingPetalsMaterial({
  areaSize = 25,
  maxHeight = 8,
  fallSpeed = 0.08,
} = {}) {
  return useMemo(() => {
    const mat = new THREE.MeshStandardNodeMaterial({
      side: THREE.DoubleSide,
      roughness: 0.5,
      transparent: true,
    });

    // 1. Deterministic random seeds per petal from instanceIndex
    const seed1 = fract(sin(float(instanceIndex.mul(12.9898)).mul(43758.5453)));
    const seed2 = fract(sin(float(instanceIndex.mul(78.233)).mul(43758.5453)));
    const seed3 = fract(sin(float(instanceIndex.mul(39.425)).mul(43758.5453)));

    // 2. Tumbling 3D rotation in local space before world offset
    const tumbleSpeed = seed1.mul(2.0).add(1.5);
    const angleX = time.mul(tumbleSpeed).add(seed2.mul(6.28));
    const angleZ = time.mul(tumbleSpeed.mul(0.8)).add(seed3.mul(6.28));

    // Rotate around X axis
    const pos = positionLocal;
    const y1 = pos.y.mul(cos(angleX)).sub(pos.z.mul(sin(angleX)));
    const z1 = pos.y.mul(sin(angleX)).add(pos.z.mul(cos(angleX)));

    // Rotate around Z axis
    const x2 = pos.x.mul(cos(angleZ)).sub(y1.mul(sin(angleZ)));
    const y2 = pos.x.mul(sin(angleZ)).add(y1.mul(cos(angleZ)));
    const rotatedPos = vec3(x2, y2, z1);

    // 3. Continuous downward fall loop (1.0 at top -> 0.0 at water)
    const individualSpeed = fallSpeed * (0.7 + 0.6 * 1.0); // base speed multiplier
    const life = fract(
      seed1.sub(time.mul(float(fallSpeed).mul(seed2.mul(0.5).add(0.75)))),
    );
    const worldY = life.mul(maxHeight);

    // 4. Horizontal base position + gentle wind flutter
    const baseX = seed2.sub(0.5).mul(areaSize);
    const baseZ = seed3.sub(0.5).mul(areaSize);
    const flutterX = sin(time.mul(1.2).add(seed1.mul(10.0))).mul(0.6);
    const flutterZ = cos(time.mul(1.0).add(seed2.mul(10.0))).mul(0.6);

    // 5. Fade in near top & fade out right before touching water (no harsh popping)
    const fadeTop = smoothstep(1.0, 0.9, life);
    const fadeBottom = smoothstep(0.0, 0.08, life);
    const scale = fadeTop.mul(fadeBottom).mul(seed3.mul(0.5).add(0.75));

    mat.positionNode = rotatedPos
      .mul(scale)
      .add(vec3(baseX.add(flutterX), worldY, baseZ.add(flutterZ)));

    // 6. Soft color variation (matching your warm coral/pink & pale gold petals)
    mat.colorNode = mix(color("#ff6b81"), color("#ffeaa7"), seed2);
    // Optional subtle emissive glow so golden petals catch the horizon light
    mat.emissiveNode = mix(
      color("#000000"),
      color("#ffbe76"),
      seed2.step(0.75),
    ).mul(0.35);

    return mat;
  }, [areaSize, maxHeight, fallSpeed]);
}

export function FallingPetals({ count = 400 }) {
  const petalMaterial = useFallingPetalsMaterial({
    areaSize: 10,
    maxHeight: 5,
    fallSpeed: 0.07,
  });

  return (
    <instancedMesh
      args={[undefined, undefined, count]}
      material={petalMaterial}
      frustumCulled={false} // Essential since TSL moves petals across the whole sky
    >
      {/* Simple curved or tapered petal quad */}
      <circleGeometry args={[0.06, 5]} />
    </instancedMesh>
  );
}

// type TreeGLTFResult = GLTF & {
//   nodes: {
//     TwistedTree_3_1: THREE.Mesh;
//     TwistedTree_3_2: THREE.Mesh;
//   };
//   materials: {
//     Bark_TwistedTree: THREE.MeshStandardMaterial;
//     Leaves_TwistedTree: THREE.MeshStandardMaterial;
//   };
// };

// export function Model(props: React.JSX.IntrinsicElements["group"]) {
//   const { nodes, materials } = useGLTF("/Twisted-Tree.glb") as TreeGLTFResult;
//   return (
//     <group {...props} dispose={null}>
//       <mesh
//         castShadow
//         receiveShadow
//         geometry={nodes.TwistedTree_3_1.geometry}
//         material={materials.Bark_TwistedTree}
//       />
//       <mesh
//         castShadow
//         receiveShadow
//         geometry={nodes.TwistedTree_3_2.geometry}
//         material={materials.Leaves_TwistedTree}
//       />
//     </group>
//   );
// }

// useGLTF.preload("/Twisted-Tree.glb");
