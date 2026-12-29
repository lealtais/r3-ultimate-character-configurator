import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

function App() {
  return (
    <>
      <h1>R3 Ultimate Character Configurator</h1>

      <Canvas
        camera={{ position: [3,3,3],

        }}
        >
      <OrbitControls />
      <mesh>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshNormalMaterial color="orange" />
      </mesh>
      </Canvas>
    </>
  )
}

export default App
