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
import { float, nodeObject, vec3 } from "three/tsl";

export default function EffectsLayer() {
  const { gl, scene, camera } = useThree();
  const pipelineRef = useRef<THREE.RenderPipeline | null>(null);

  useEffect(() => {
    const pipeline = new THREE.RenderPipeline(
      gl as unknown as THREE.WebGPURenderer,
    );
    const scenePass = TSL.pass(scene, camera);
    const sceneColor = scenePass.getTextureNode("output");
    const colorTexture = scenePass.getTextureNode();
    const viewZTexture = scenePass.getViewZNode();

    // 2. Apply Depth of Field bokeh blur focused on the central model
    const focusDistance = 4.5;
    const focalLength = 1.2;
    const bokehScale = 5;

    const bloomPass = bloom(sceneColor, 1.2);
    // const chromaticAberrationPass = chromaticAberration(bloomPass);
    const withRgbShift = rgbShift(bloomPass, 0.002);
    const dofPass = dof(
      bloomPass,
      viewZTexture,
      focusDistance,
      focalLength,
      bokehScale,
    );

    const vignettePass = vignette(vec3(0), float(0.5), 0.5, TSL.screenUV);

    const finalOutput = withRgbShift;
    // const shiftedPass = rgbShift(scenePass, 0.003, 0.0);
    pipeline.outputNode = finalOutput;
    pipelineRef.current = pipeline;

    return () => pipeline.dispose();
  }, [gl, scene, camera]);

  useFrame(() => {
    pipelineRef.current?.render();
  }, 1);
  return null;
}
