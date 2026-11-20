import * as THREE from 'three'
import { MeshTransmissionMaterial, useGLTF, useTexture } from '@react-three/drei'
import { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    bottel: THREE.Mesh
    bottel001: THREE.Mesh
    Circle: THREE.Mesh
    logo: THREE.Mesh
  }
  materials: {
    ['Material.002']: THREE.MeshPhysicalMaterial
    ['Material.003']: THREE.MeshPhysicalMaterial
    ['Material.001']: THREE.MeshStandardMaterial
    ['Material.004']: THREE.MeshStandardMaterial
  }
}

export function Bottle(props: JSX.IntrinsicElements['group']) {
  const { nodes, materials } = useGLTF('3d-models/Bottle-model.glb') as GLTFResult

  const texture = useTexture('textures/noiseTexture.png')
  const distortionTexture = useTexture('textures/Texturelabs_Water_146M.jpg')


  return (
    <group {...props} dispose={null}>
      {/* <group position={[0.138, -0.005, -0.746]} rotation={[0, -0.277, 0]} scale={0.213}> */}
      <group position={[0, 0, -.7]} rotation={[0, -0.277, 0]} scale={0.213}>
        <mesh
          castShadow
          receiveShadow
          geometry={nodes.bottel.geometry}
          // material={materials['Material.002']}
          position={[0.002, 0.389, 0.003]}
        >
          <meshPhysicalMaterial
            color={"red"}
            // {...materials['Material.002']}
            transmission={1}
            transparent={true}
            opacity={1}
            ior={1.52}
            thickness={0.5}
            roughness={0.05}
            metalness={0}
            reflectivity={0.9}
            clearcoat={1}
            clearcoatRoughness={0.05}
            side={THREE.DoubleSide}
          />
          {/* <MeshTransmissionMaterial {...materials['Material.002']}
            // backside
            // samples={6}
            thickness={0.02}
            chromaticAberration={0.1}
          /> */}

        </mesh>
        {/* <mesh
          castShadow
          receiveShadow
          geometry={nodes.bottel001.geometry}
          material={materials['Material.003']}
          position={[0.002, 0.439, 0.007]}
          scale={1.003}
        /> */}
        {/* BOCHON */}
        <mesh
          castShadow
          receiveShadow
          geometry={nodes.Circle.geometry}
          material={materials['Material.001']}
          position={[0.002, 0.793, 0.007]}
        >
          <meshPhysicalMaterial
            color="#151517"        // Deep charcoal-black (never pure #000000 so studs stay visible)
            roughness={0.55}       // Smooth matte-satin molded plastic finish
            metalness={0.05}
            ior={1.49}             // Standard ABS/acrylic cap refractive index
            reflectivity={0.45}
            clearcoat={0.15}       // Subtle edge catchlight on the pyramidal Rockstuds
            clearcoatRoughness={0.45}
            envMapIntensity={0.85}
          />
        </mesh>
        <mesh
          castShadow
          receiveShadow
          geometry={nodes.logo.geometry}
          material={materials['Material.004']}
          position={[0.002, 0.352, 0.215]}
        />

      </group>
    </group>
  )
}

useGLTF.preload('3d-models/Bottle-model.glb')