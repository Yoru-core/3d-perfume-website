import * as THREE from "three/webgpu";
import { useGLTF } from "@react-three/drei";
import { GLTF } from "three-stdlib";
import React from "react";

type GLTFResult = GLTF & {
  nodes: {
    bottel: THREE.Mesh;
    bottel001: THREE.Mesh;
    Circle: THREE.Mesh;
    logo: THREE.Mesh;
  };
  materials: {
    ["Material.002"]: THREE.MeshPhysicalNodeMaterial;
    ["Material.003"]: THREE.MeshPhysicalNodeMaterial;
    ["Material.001"]: THREE.MeshStandardNodeMaterial;
    ["Material.004"]: THREE.MeshStandardNodeMaterial;
  };
};

export function Bottle(props: React.JSX.IntrinsicElements["group"]) {
  const { nodes, materials } = useGLTF(
    "3d-models/Bottle-model.glb",
  ) as unknown as GLTFResult;

  const glassmaterial = new THREE.MeshPhysicalNodeMaterial({
    // {...materials['Material.002']}
    color: "pink",
    transmission: 1,
    // transparent: true,
    // opacity: 1,
    ior: 1.52,
    thickness: 0.5,
    roughness: 0.05,
    metalness: 0,
    reflectivity: 0.9,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    side: THREE.FrontSide,
  });

  const capMaterial = new THREE.MeshStandardNodeMaterial({
    color: "#151517", // Deep charcoal-black (never pure #000000 so studs stay visible)
    roughness: 0.55, // Smooth matte-satin molded plastic finish
    metalness: 0.05,
    // ior: 1.49, // Standard ABS/acrylic cap refractive index
    // reflectivity: 0.45,
    // clearcoat: 0.15, // Subtle edge catchlight on the pyramidal Rockstuds
    // clearcoatRoughness: 0.45,
  });

  const FluidMaterial = new THREE.MeshStandardNodeMaterial({
    color: "darkred", // Deep charcoal-black (never pure #000000 so studs stay visible)
    roughness: 0.95, // Smooth matte-satin molded plastic finish
  });

  return (
    <group {...props} dispose={null}>
      {/* <group position={[0.138, -0.005, -0.746]} rotation={[0, -0.277, 0]} scale={0.213}> */}
      <group position={[0, 0, -0.7]} rotation={[0, -0.277, 0]} scale={0.213}>
        <mesh
          castShadow
          receiveShadow
          geometry={nodes.bottel.geometry}
          // material={materials['Material.002']}
          material={glassmaterial}
          position={[0.002, 0.389, 0.003]}
        />

        {/*<mesh
          castShadow
          receiveShadow
          geometry={nodes.bottel001.geometry}
          // material={materials["Material.003"]}
          material={FluidMaterial}
          position={[0.002, 0.439, 0.007]}
          scale={1.003}
        />*/}
        {/* BOCHON */}
        <mesh
          castShadow
          receiveShadow
          geometry={nodes.Circle.geometry}
          // material={materials["Material.001"]}
          material={capMaterial}
          position={[0.002, 0.793, 0.007]}
        />
        <mesh
          castShadow
          receiveShadow
          geometry={nodes.logo.geometry}
          material={materials["Material.004"]}
          position={[0.002, 0.352, 0.215]}
        />
      </group>
    </group>
  );
}

useGLTF.preload("3d-models/Bottle-model.glb");
