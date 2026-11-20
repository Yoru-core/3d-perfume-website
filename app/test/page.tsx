'use client'

import { AdaptiveDpr, Environment, MeshReflectorMaterial, MeshTransmissionMaterial, OrbitControls, PerformanceMonitor, PerspectiveCamera, Stats, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Model } from "../bg";
import { Bottle } from "../bottle";
import { Autofocus, Bloom, ChromaticAberration, DepthOfField, EffectComposer, Sharpness, SSAO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useRef, useState } from "react";
import * as THREE from 'three'


function WaterPlane() {

  const materialRef = useRef<MeshReflectorMaterialProps>()

  // Load a seamless water normal map (or a radial ripple normal map)
  const normalMap = useTexture('textures/noiseTexture.png')
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(4, 4)

  // Gently animate the water ripples
  useFrame((state, delta) => {
    normalMap.offset.x += delta * 0.02
    normalMap.offset.y += delta * 0.015
  })
  const distortionTexture = useTexture('textures/Texturelabs_Water_146M.jpg')
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} >
      <planeGeometry args={[12, 12]} />
      {/* <meshPhysicalMaterial
        color="dark"
        // color='lightblue'
        transmission={0.9}        // Enables transparency and refraction
        opacity={1}
        transparent={true}
        roughness={0.08}          // Sharp specular sun highlights
        metalness={0.0}
        ior={1.333}               // Physical IOR of water
        reflectivity={0.9}
        thickness={2}           // Volume depth for refraction
        attenuationColor="#084081"
        attenuationDistance={1.8}
        bumpMap={texture}
        bumpScale={10}
      // clearcoat={1.0}           // Adds an extra glossy surface sheen
      // clearcoatRoughness={0.05}
      /> */}
      <MeshReflectorMaterial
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
      />
    </mesh>
  )
}

export default function Home() {
  const [dpr, setDpr] = useState(1.5)



  // 87CEEB sky hex
  // 800020 burgndi hex
  // camera={{ fov: 28.719, far: 1000, near: 0.01, position: [-0.212, 0.029, 0.263], rotation: [0.046, -0.154, 0.007] }}
  return (
    <Canvas shadows className="size-full" >
      <color attach="background" args={['#c87c7c']} />
      <Stats />
      <Environment files='hdri/cape_hill_2k.exr' backgroundRotation={[0, -1.2, 0.2]} backgroundIntensity={2} environmentRotation={[0, 4, 0]} environmentIntensity={.5} />
      {/* <Environment preset="night" backgroundRotation={[0, 7, 0]} backgroundIntensity={2} environmentRotation={[0, 7, 0]} environmentIntensity={1} /> */}
      {/* <ambientLight intensity={1} /> */}
      <Bottle />
      <WaterPlane />
      {/* <Model /> */}
      {/* <AdaptiveDpr /> */}

      {/* <PerspectiveCamera
        // ref={cameraRef}
        makeDefault
        far={1000}
        near={0.1}
        fov={28.719}
        position={[-0.132, 0.005, 0.263]}
        rotation={[0.064, -0.136, 0.009]}
      /> */}
      <PerspectiveCamera
        // ref={cameraRef}
        makeDefault
        far={1000}
        near={0.1}
        fov={28.719}
        position={[0, 0.08, .25]}
      />
      <Lights />
      {/* <OrbitControls /> */}

      <fogExp2 attach="fog" args={['#c87c7c', .4]} />
      {/* <fog attach="fog" args={['#a1acb3', .6, 3]} /> */}

      <EffectComposer >
        <Bloom />
        <DepthOfField focusDistance={1} bokehScale={5} />
        <Sharpness opacity={0.3} />
        <ChromaticAberration />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <Vignette eskil={false} offset={0.2} darkness={0.8} />
      </EffectComposer>
    </Canvas>
  )
}

function Lights() {
  return (<>
    <directionalLight
      intensity={2}
      castShadow
      position={[0.854, 0.546, 0.05]}
      rotation={[-0.843, 0.966, 0.745]}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.02}
      shadow-camera-near={1}
      shadow-camera-far={50}
      shadow-camera-left={-15}
      shadow-camera-right={15}
      shadow-camera-top={15}
      shadow-camera-bottom={-15}

    />
    <directionalLight
      intensity={2}
      castShadow
      position={[1.003, 0.52, -1.031]}
      rotation={[-2.581, -0.862, -2.697]}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.02}
      shadow-camera-near={1}
      shadow-camera-far={50}
      shadow-camera-left={-15}
      shadow-camera-right={15}
      shadow-camera-top={15}
      shadow-camera-bottom={-15}
    />

    <directionalLight
      intensity={2}
      // decay={2}
      color="#fff3ab"
      position={[-39.086, 3.525, 29.677]}
      rotation={[-0.135, -1.021, 3.026]}
    />
  </>
  )
}
