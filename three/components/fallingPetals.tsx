import { useMemo } from "react";
import {
  sin,
  cos,
  vec3,
  positionLocal,
  float,
  instanceIndex,
  time,
  fract,
  mix,
  color,
  smoothstep,
} from "three/tsl";
import * as THREE from "three/webgpu";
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
      seed1.sub(time.mul(float(individualSpeed).mul(seed2.mul(0.5).add(0.75)))),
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
      frustumCulled={false}
    >
      <circleGeometry args={[0.06, 5]} />
    </instancedMesh>
  );
}
