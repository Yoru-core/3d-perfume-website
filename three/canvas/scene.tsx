"use client";

import { Bottle } from "../components/bottle";
import * as THREE from "three/webgpu";
import WaterPlane from "@/three/components/water";
import { useRef } from "react";
import { Leafs } from "../components/leafsParticles";
import ScrollTrigger from "gsap/ScrollTrigger";

import gsap from "gsap";
import { useFrame, useThree } from "@react-three/fiber";
import { scrollStore } from "@/store/scrollStore";
import { TreeModel } from "../components/tree";
import { GpuPlaneScatter } from "../components/scatteredPlants";
import { FallingPetals } from "../components/fallingPetals";
gsap.registerPlugin(ScrollTrigger);

export default function Scene() {
  const bottleRef = useRef<THREE.Group>(null!);
  const envRef = useRef<THREE.Group>(null!);
  const treeOneRef = useRef<THREE.Group>(null!);
  const treeTwoRef = useRef<THREE.Group>(null!);

  const { size } = useThree();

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

    envRef.current.position.y = THREE.MathUtils.lerp(
      envRef.current.position.y,
      THREE.MathUtils.lerp(0, targetEnvY, p),
      damp,
    );
    envRef.current.visible = p < 0.98;
  });
  return (
    <group>
      <group ref={bottleRef}>
        <Bottle />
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
