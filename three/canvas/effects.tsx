import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { TSL } from "three/webgpu";
import * as THREE from "three/webgpu";

import { gaussianBlur } from "three/examples/jsm/tsl/display/GaussianBlurNode.js";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { vignette } from "three/addons/tsl/display/CRT.js";
import { rgbShift } from "three/addons/tsl/display/RGBShiftNode.js";
import { dof } from "three/addons/tsl/display/DepthOfFieldNode.js";
import { chromaticAberration } from "three/addons/tsl/display/ChromaticAberrationNode.js";
import { float, renderOutput } from "three/tsl";

export default function EffectsLayer() {
  const { gl, scene, camera } = useThree();
  const pipelineRef = useRef<THREE.RenderPipeline | null>(null);

  useEffect(() => {
    const pipeline = new THREE.RenderPipeline(
      gl as unknown as THREE.WebGPURenderer,
    );
    const scenePass = TSL.pass(scene, camera);
    const sceneColor = scenePass.getTextureNode("output");
    const bloomPass = bloom(scenePass, 0.5, 0.4, 1.15);
    const withBloom = sceneColor.add(bloomPass);

    // 3. Chromatic aberration (subtle lens fringe near screen edges)
    // chromaticAberration(node, strength, center, scale)
    const withCA = chromaticAberration(
      withBloom,
      float(0.25),
      new THREE.Vector2(0.5, 0.5),
      float(1.05),
    );

    // 4. Tone mapping & color space conversion
    const toneMapped = renderOutput(withCA);

    // 5. Vignette (applied on .rgb after tone mapping)
    // vignette(color, intensity, smoothness)
    const finalOutput = vignette(toneMapped.rgb, float(0.8), 0.65);
    pipeline.outputNode = finalOutput;
    pipelineRef.current = pipeline;

    return () => pipeline.dispose();
  }, [gl, scene, camera]);

  useFrame(() => {
    pipelineRef.current?.render();
  }, 1);
  return null;
}
