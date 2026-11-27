import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { TSL } from "three/webgpu";
import * as THREE from "three/webgpu";

import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { vignette } from "three/addons/tsl/display/CRT.js";
import { dof } from "three/addons/tsl/display/DepthOfFieldNode.js";
import { chromaticAberration } from "three/addons/tsl/display/ChromaticAberrationNode.js";
import { float, renderOutput, uniform } from "three/tsl";
import { QualityTier } from "./scene";

export default function EffectsLayer({ quality }: { quality: QualityTier }) {
  const { gl, scene, camera } = useThree();
  const pipelineRef = useRef<THREE.RenderPipeline | null>(null);
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);

  useEffect(() => {
    const pipeline = new THREE.RenderPipeline(
      gl as unknown as THREE.WebGPURenderer,
    );
    const scenePass = TSL.pass(scene, camera);
    const sceneColor = scenePass.getTextureNode("output");
    const sceneViewZ = scenePass.getViewZNode();

    // Convert DepthOfFieldNode output to a standard vec4 shader node for TypeScript
    const bloomPass = bloom(sceneColor, 0.5, 0.4, 1.15);
    const withBloom = sceneColor.add(bloomPass);

    const postDof = isMobile
      ? withBloom
      : dof(withBloom, sceneViewZ, uniform(0.95), uniform(0.77), uniform(2));

    let currentPass: any = sceneColor.add(bloomPass);

    // 2. Only run heavy Bokeh DOF on High quality
    if (quality === "high") {
      currentPass = dof(
        currentPass,
        sceneViewZ,
        uniform(0.95),
        uniform(0.77),
        uniform(2),
      );
    }

    // 3. Skip Chromatic Aberration on Low quality
    if (quality !== "low" || isMobile) {
      currentPass = chromaticAberration(
        currentPass,
        float(0.25),
        new THREE.Vector2(0.5, 0.5),
        float(1.05),
      );
    }

    // 3. Chromatic aberration (subtle lens fringe near screen edges)
    // chromaticAberration(node, strength, center, scale)
    // const withCA = chromaticAberration(
    //   postDof,
    //   float(0.25),
    //   new THREE.Vector2(0.5, 0.5),
    //   float(1.05),
    // );

    // 4. Tone mapping & color space conversion
    const toneMapped = renderOutput(currentPass);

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
