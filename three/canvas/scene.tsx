"use client";

import { Bottle } from "../components/bottle";
import * as THREE from "three/webgpu";
import WaterPlane from "@/three/components/water";
import { useRef } from "react";
import { Leafs } from "../components/leafsParticles";
import ScrollTrigger from "gsap/ScrollTrigger";

import { Float, useGLTF } from "@react-three/drei";
import { GLTF } from "three-stdlib";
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
import gsap from "gsap";
import { useFrame, useThree } from "@react-three/fiber";
import { scrollStore } from "@/store/scrollStore";
gsap.registerPlugin(ScrollTrigger);

export default function Scene() {
  const bottleRef = useRef<THREE.Group>(null!);
  const envRef = useRef<THREE.Group>(null!);
  const treeOneRef = useRef<THREE.Group>(null!);
  const treeTwoRef = useRef<THREE.Group>(null!);

  const { size } = useThree();
  // True when the 3D viewport is narrow (portrait mobile)
  const isMobile = size.width < 768;
  const targetBottleX = isMobile ? 0 : -0.15; // Keep centered on mobile
  const targetBottleY = isMobile ? -0.1 : -0.05; // Optional vertical offset for mobile text
  const targetEnvY = isMobile ? -1.5 : -2;
  const treeOnePositionX = isMobile ? -0.6 : -1.5;
  const treeTwoPositionX = isMobile ? 0.5 : 2.1;
  const treeOneScale = isMobile ? 0.4 : 0.3;
  const treeTwoScale = isMobile ? 0.05 : 0.2;
  useFrame((_, delta) => {
    if (!bottleRef.current || !envRef.current) return;

    const p = scrollStore.storyProgress;
    const damp = 1 - Math.exp(-6 * delta);

    // Move bottle smoothly
    bottleRef.current.position.y = THREE.MathUtils.lerp(
      bottleRef.current.position.y,
      THREE.MathUtils.lerp(0, targetBottleY, p),
      damp,
    );
    bottleRef.current.position.x = THREE.MathUtils.lerp(
      bottleRef.current.position.x,
      THREE.MathUtils.lerp(0, targetBottleX, p),
      damp,
    );

    const TreeOneScaleAni = THREE.MathUtils.lerp(
      treeOneRef.current.scale.x,
      THREE.MathUtils.lerp(treeOneScale, 0, p),
      damp,
    );
    const TreeTwoScaleAni = THREE.MathUtils.lerp(
      treeTwoRef.current.scale.x,
      THREE.MathUtils.lerp(treeTwoScale, 0, p),
      damp,
    );

    treeOneRef.current.scale.setScalar(TreeOneScaleAni);
    treeTwoRef.current.scale.setScalar(TreeTwoScaleAni);

    treeOneRef.current.position.x = THREE.MathUtils.lerp(
      treeOneRef.current.position.x,
      THREE.MathUtils.lerp(treeOnePositionX, -4, p),
      damp,
    );
    treeTwoRef.current.position.x = THREE.MathUtils.lerp(
      treeTwoRef.current.position.x,
      THREE.MathUtils.lerp(treeTwoPositionX, 4, p),
      damp,
    );
    // Sink water & petals, then disable rendering completely
    envRef.current.position.y = THREE.MathUtils.lerp(
      envRef.current.position.y,
      THREE.MathUtils.lerp(0, targetEnvY, p),
      damp,
    );
    envRef.current.visible = p < 0.98;
  });
  const floatSpeed = scrollStore.ingredientsProgress > 0 ? 1 : 0;
  return (
    <group>
      <group ref={bottleRef}>
        {/*<Float speed={0.5} floatingRange={[0.01, 0.015]} floatIntensity={0.5}>*/}
        <Bottle />
        {/*</Float>*/}
      </group>
      <group ref={envRef}>
        <WaterPlane />
        <GpuPlaneScatter />
        <TreeModel position={[treeOnePositionX, 0, -3]} ref={treeOneRef} />
        <TreeModel
          position={[treeTwoPositionX, 0, -4]}
          rotation={[0, 2, 0]}
          ref={treeTwoRef}
        />
      </group>
      <FallingPetals />
      <Leafs />
    </group>
  );
}

type GLTFResult = GLTF & {
  nodes: {
    Plant_3: THREE.Mesh;
  };
  materials: {
    Atlas: THREE.MeshStandardMaterial;
  };
};

export function GpuPlaneScatter({ count = 2500, areaSize = 15 }) {
  const { nodes } = useGLTF("/3d-models/Plant.glb") as unknown as GLTFResult;

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardNodeMaterial({ color: "red" });

    // Deterministic pseudo-random (x, z) from instanceIndex

    const idx = float(instanceIndex);

    const hashX = sin(idx.mul(12.9898)).mul(43758.5453).fract().sub(0.5);
    const hashZ = cos(idx.mul(78.233)).mul(43758.5453).fract().sub(0.5);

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
    const idx = float(instanceIndex);
    const seed1 = fract(sin(idx.mul(12.9898)).mul(43758.5453));
    const seed2 = fract(sin(idx.mul(78.233)).mul(43758.5453));
    const seed3 = fract(sin(idx.mul(39.425)).mul(43758.5453));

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

type TreeGLTFResult = GLTF & {
  nodes: {
    TwistedTree_3_1: THREE.Mesh;
    TwistedTree_3_2: THREE.Mesh;
  };
  materials: {
    Bark_TwistedTree: THREE.MeshStandardMaterial;
    Leaves_TwistedTree: THREE.MeshStandardMaterial;
  };
};

export function TreeModel(props: React.JSX.IntrinsicElements["group"]) {
  const { nodes, materials } = useGLTF(
    "3d-models/Twisted-Tree.glb",
  ) as unknown as TreeGLTFResult;

  const material = new THREE.MeshStandardNodeMaterial({
    // color: materials.Leaves_TwistedTree.color,
    map: materials.Leaves_TwistedTree.map,
    alphaMap: materials.Leaves_TwistedTree.alphaMap,
    alphaTest: 0.1,
    side: THREE.FrontSide,
    // forceSinglePass: true,
    emissive: "red",
    emissiveIntensity: 5,
    // emissiveMap: materials.Leaves_TwistedTree.map,
  });
  return (
    <group {...props} dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.TwistedTree_3_1.geometry}
        material={materials.Bark_TwistedTree}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.TwistedTree_3_2.geometry}
        material={material}
      />
    </group>
  );
}

useGLTF.preload("3d-models/Twisted-Tree.glb");
