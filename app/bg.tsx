import * as THREE from 'three'
import { MeshReflectorMaterial, MeshTransmissionMaterial, useGLTF, useTexture } from '@react-three/drei'
import { GLTF } from 'three-stdlib'
import React, { useLayoutEffect } from 'react'

type GLTFResult = GLTF & {
  nodes: {
    Circle001: THREE.Mesh
    Circle002: THREE.Mesh
    Plane001: THREE.Mesh
    Plane008: THREE.Mesh
  }
  materials: {
    ['Onyx marble']: THREE.MeshStandardMaterial
    ['The one.010']: THREE.MeshStandardMaterial
  }
}

export function Model(props: React.JSX.IntrinsicElements['group']) {
  const { nodes, materials } = useGLTF('3d-models/env.glb') as GLTFResult

  const texture = useTexture('textures/noiseTexture.png')
  const distortionTexture = useTexture('textures/Texturelabs_Water_146M.jpg')



  return (
    <group {...props} dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Circle001.geometry}
        material={materials['Onyx marble']}
        position={[0.35, 1.049, -2.36]} />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Circle002.geometry}
        material={materials['Onyx marble']}
        position={[0.141, -0.026, -0.744]}
        scale={[0.8, 0.52, 0.8]}
      />

      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Plane001.geometry}
        // material={materials.marble_rock_02}
        position={[0, -0.047, 1.712]}

      >
        <meshPhysicalMaterial
          color="#2b8cbe"
          // color='lightblue'
          transmission={0.9}        // Enables transparency and refraction
          opacity={1}
          transparent={true}
          roughness={0.08}          // Sharp specular sun highlights
          metalness={0.0}
          ior={1.333}               // Physical IOR of water
          reflectivity={0.9}
          // thickness={2.0}           // Volume depth for refraction
          // attenuationColor="#084081"
          // attenuationDistance={1.8}
          bumpMap={texture}
          bumpScale={10}
        // clearcoat={1.0}           // Adds an extra glossy surface sheen
        // clearcoatRoughness={0.05}
        />


      </mesh>
    </group>
  )
}

useGLTF.preload('3d-models/env.glb')