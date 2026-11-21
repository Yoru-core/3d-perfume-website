import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  color,
  float,
  mix,
  mx_noise_float,
  positionWorld,
  reflector,
  smoothstep,
  vec3,
} from "three/tsl";
import * as THREE from "three/webgpu";
import { TSL } from "three/webgpu";

export default function WaterPlane() {
  //   const materialRef = useRef<ComponentRef<typeof MeshReflectorMaterial>>(null);
  //
  //   // Load a seamless water normal map (or a radial ripple normal map)
  //   const normalMap = useTexture('textures/noiseTexture.png')

  //

  const noise = TSL.mx_noise_float(TSL.uv().mul(100.0));
  const noiseTexture = TSL.rtt(noise, 1024, 1024);
  const normalMap = useTexture("textures/noiseTexture.png");
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(4, 4);
  // Create WebGPU-compatible reflection and animated normal nodes
  const { reflection, normalNode, offsetUniform } = useMemo(() => {
    const refl = THREE.TSL.reflector({ resolution: 0.5 }); // 0.5 = half screen res
    refl.target.rotateX(-Math.PI / 2);

    // Animate UVs directly on the GPU via TSL
    noiseTexture.uvNode = TSL.uv().add(TSL.time.mul(TSL.vec2(0.02, 0.015)));

    const offset = TSL.uniform(new THREE.Vector2(0, 0));

    // Scroll the baked texture's UVs using the uniform
    noiseTexture.uvNode = TSL.uv().add(offset);
    return {
      reflection: refl,
      normalNode: TSL.bumpMap(noiseTexture),
      offsetUniform: offset,
    };
  }, [noiseTexture]);

  const { scene } = useThree();

  const { floorMat, reflectionTarget } = useMemo(() => {
    // 1. Planar reflector
    const reflection = reflector({ resolution: 0.5 });
    reflection.target.rotateX(-Math.PI / 2);

    // 2. Animated noise for drifting puddles & water ripples
    const speed = TSL.time.mul(0.25);

    // 2. Puddle mask using 3D world coordinates (prevents vec2 noise issues)
    const noiseCoord = vec3(
      positionWorld.x.mul(6).add(speed.mul(0.2)),
      speed.mul(0.15), // Animating Y makes the 3D noise smoothly morph in place
      positionWorld.z.mul(6),
    );
    const n = mx_noise_float(noiseCoord);
    // 0 = dry olive sand, 1 = smooth water puddle
    const puddleMask = smoothstep(float(-0.05), float(0.03), n);

    // 3. Water surface ripples (distorts the reflection UVs)
    const rippleCoord1 = vec3(
      positionWorld.x.mul(12.0).add(speed),
      float(0.0),
      positionWorld.z.mul(12.0).sub(speed.mul(0.7)),
    );
    const rippleCoord2 = vec3(
      positionWorld.x.mul(18.0).sub(speed.mul(0.8)),
      float(1.0),
      positionWorld.z.mul(18.0).add(speed),
    );

    const rippleOffset = TSL.vec2(
      mx_noise_float(rippleCoord1),
      mx_noise_float(rippleCoord2),
    ).mul(0.015); // Ripple strength (increase for choppier water)

    // Apply distortion to the reflection UVs (only inside puddles)
    reflection.uvNode = reflection.uvNode!.add(rippleOffset.mul(puddleMask));

    // 3. Dry sand vs. wet water base
    const sandColor = color("lightblue");
    const waterTint = color("#3a322d");
    const surfaceBase = mix(sandColor, waterTint, puddleMask);

    const floorMat = new THREE.MeshStandardNodeMaterial({
      roughnessNode: mix(float(0.9), float(0.03), puddleMask),
      metalnessNode: float(0.0),
      // Add reflection ONLY inside the puddle mask
      colorNode: surfaceBase.add(reflection.mul(puddleMask).mul(0.95)),
    });
    return {
      floorMat,
      reflectionTarget: reflection.target,
    };
  }, []);

  useEffect(() => {
    scene.add(reflectionTarget);
    return () => {
      scene.remove(reflectionTarget);
    };
  }, [scene, reflectionTarget]);
  return (
    <>
      {/* Puddle & Sand Ground Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 1]}
        material={floorMat}
      >
        <planeGeometry args={[100, 100]} />
      </mesh>
    </>
    // <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} material={material}>
    /* <planeGeometry args={[60, 60]} /> */
    /* <MeshReflectorMaterial
          ref={materialRef}
          blur={[300, 100]}          // Softens the reflection vertically like the bottle's reflection
          resolution={1024}          // Reflection texture quality
          mixBlur={1}                // Blends the blur with surface roughness
          mixStrength={1.5}          // Intensity of the reflections
          roughness={0.15}           // Keeps highlights glossy yet slightly diffused
          depthScale={1.2}           // Adds depth fade to reflections
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          // color={'lightblue'}
          // color="#080305"            // Very dark plum/black base color
          metalness={0.8}            // High metalness creates the mirror-like sheen
          normalMap={normalMap}
          normalScale={[0.15, 0.15]} // Subtle distortion so reflections stay readable
        /> */
    /* <meshStandardNodeMaterial
          colorNode={reflection}
          normalNode={normalNode} // Or wire normalNode into normalNode={normalMap(normalNode)}
          roughness={0.15}
          metalness={0.8}
        /> */
    /* The reflector camera must be added to the scene */
    /* <primitive object={reflection.target} /> */
    // </mesh>
  );
}
