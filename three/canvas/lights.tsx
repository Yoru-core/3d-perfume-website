export default function Lights() {
  return (
    <>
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
  );
}
