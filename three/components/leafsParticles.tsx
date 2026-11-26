import * as THREE from "three/webgpu";

import {
  positionLocal,
  time,
  mod,
  instancedBufferAttribute,
  rotate,
  screenUV,
  color,
  vec2,
  vec3,
  float,
} from "three/tsl";

import { useThree } from "@react-three/fiber";
import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";

const COUNT = 5000;
const LAYER_COLORS = [0xd70654, 0xffd95f, 0xb8d576];

export function Leafs() {
  const { camera } = useThree();

  const sprite = useLoader(THREE.TextureLoader, "textures/blossom.png");
  sprite.colorSpace = THREE.SRGBColorSpace;

  camera.layers.enable(0);
  camera.layers.enable(1);
  camera.layers.enable(2);

  const geo = useMemo(() => new THREE.PlaneGeometry(0.025, 0.025), []);
  const materials = useMemo(
    () => LAYER_COLORS.map((hex) => createLeafMaterial(COUNT, hex, sprite)),
    [sprite],
  );

  // Dispose GPU resources on unmount
  useEffect(() => {
    return () => {
      geo.dispose();
      materials.forEach((mat) => mat.dispose());
    };
  }, [geo, materials]);

  return (
    <group>
      {materials.map((material, i) => (
        <mesh
          key={i}
          geometry={geo}
          material={material}
          count={COUNT}
          layers={i}
        />
      ))}
    </group>
  );
}

function createLeafMaterial(
  count: number,
  leafColor: number,
  sprite: THREE.Texture,
) {
  const positions: number[] = [];
  const rotations: number[] = [];
  const directions: number[] = [];
  const timeOffsets: number[] = [];
  const v = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    positions.push(
      THREE.MathUtils.randFloat(-8, 0),
      THREE.MathUtils.randFloat(-5, 5),
      THREE.MathUtils.randFloat(-5, 2),
    );

    v.set(
      THREE.MathUtils.randFloat(0.7, 0.9),
      THREE.MathUtils.randFloat(-0.3, -0.15),
      0,
    ).normalize();

    rotations.push(Math.random(), Math.random(), Math.random());
    directions.push(v.x, v.y, v.z);
    timeOffsets.push(i / count);
  }

  const positionAttribute = new THREE.InstancedBufferAttribute(
    new Float32Array(positions),
    3,
  );
  const rotationAttribute = new THREE.InstancedBufferAttribute(
    new Float32Array(rotations),
    3,
  );
  const directionAttribute = new THREE.InstancedBufferAttribute(
    new Float32Array(directions),
    3,
  );
  const timeAttribute = new THREE.InstancedBufferAttribute(
    new Float32Array(timeOffsets),
    1,
  );

  const material = new THREE.MeshPhysicalNodeMaterial({
    color: leafColor,
    map: sprite,
    alphaMap: sprite,
    alphaTest: 0.1,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    emissive: leafColor,
    emissiveIntensity: 2,
    emissiveMap: sprite,
  });

  // Explicit TSL casts fix all TypeScript overload/property errors
  const instancePosition = instancedBufferAttribute<"vec3">(
    positionAttribute,
    "vec3",
  );
  const instanceDirection = instancedBufferAttribute<"vec3">(
    directionAttribute,
    "vec3",
  );
  const instanceRotation = instancedBufferAttribute<"vec3">(
    rotationAttribute,
    "vec3",
  );
  const instanceTime = instancedBufferAttribute<"float">(
    timeAttribute,
    "float",
  );

  const localTime = instanceTime.add(time.mul(0.02));
  const modTime = mod(localTime, 1.0);

  const rotatedPosition = rotate(
    positionLocal,
    instanceRotation.mul(modTime.mul(20)),
  );

  material.positionNode = rotatedPosition
    .add(instancePosition)
    .add(instanceDirection.mul(modTime.mul(5)));

  return material;
}
