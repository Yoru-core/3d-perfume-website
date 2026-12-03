import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { GLTF } from "three-stdlib";
import {
  cos,
  float,
  instanceIndex,
  mx_noise_float,
  positionLocal,
  sin,
  time,
  vec3,
} from "three/tsl";
import * as THREE from "three/webgpu";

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
