import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { GLTF } from "three-stdlib";
import { KTX2Loader } from "three/examples/jsm/Addons.js";
import * as THREE from "three/webgpu";

const ktx2Loader = new KTX2Loader().setTranscoderPath(
  "https://unpkg.com/three@0.168.0/examples/jsm/libs/basis/",
);
type TreeGLTFResult = GLTF & {
  nodes: {
    TwistedTree_3_1: THREE.Mesh;
    TwistedTree_3_2: THREE.Mesh;
  };
  materials: {
    Bark_TwistedTree: THREE.MeshStandardMaterial;
    Leaves_TwistedTree: THREE.MeshStandardMaterial;
  };
};

export function TreeModel(props: React.JSX.IntrinsicElements["group"]) {
  const { gl } = useThree();
  const renderer = gl as unknown as THREE.WebGPURenderer;

  const { nodes, materials } = useGLTF(
    "3d-models/twisted-tree-ktx.glb",
    true,
    true,
    (loader) => {
      loader.setKTX2Loader(ktx2Loader.detectSupport(renderer) as any);
    },
  ) as unknown as TreeGLTFResult;

  const material = new THREE.MeshStandardNodeMaterial({
    map: materials.Leaves_TwistedTree.map,
    alphaMap: materials.Leaves_TwistedTree.alphaMap,
    alphaTest: 0.1,
    side: THREE.FrontSide,
    // forceSinglePass: true,
    emissive: "red",
    emissiveIntensity: 5,
  });
  return (
    <group {...props} dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.TwistedTree_3_1.geometry}
        material={materials.Bark_TwistedTree}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.TwistedTree_3_2.geometry}
        material={material}
      />
    </group>
  );
}

// useGLTF.preload("3d-models/twisted-tree-ktx.glb");
