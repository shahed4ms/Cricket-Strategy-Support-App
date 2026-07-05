import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Stars, Float, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";

function CricketPitch() {
  const pitchRef = useRef<THREE.Mesh>(null);

  return (
    <group position={[0, -0.5, 0]}>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={512}
          mixBlur={0.6}
          mixStrength={0.4}
          roughness={0.8}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.2}
          color="hsl(145, 50%, 18%)"
          metalness={0.2}
          mirror={0.3}
        />
      </mesh>

      {/* Pitch strip */}
      <mesh ref={pitchRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[1.8, 12]} />
        <meshStandardMaterial color="hsl(40, 40%, 45%)" roughness={0.9} />
      </mesh>

      {/* Pitch crease lines */}
      {[-5, 5].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, z]}>
          <planeGeometry args={[2.5, 0.05]} />
          <meshStandardMaterial color="white" />
        </mesh>
      ))}
    </group>
  );
}

function Stumps({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[-0.12, 0, 0.12].map((x, i) => (
        <mesh key={i} position={[x, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
          <meshStandardMaterial color="hsl(30, 60%, 70%)" roughness={0.4} />
        </mesh>
      ))}
      {/* Bails */}
      {[-0.06, 0.06].map((x, i) => (
        <mesh key={`bail-${i}`} position={[x, 0.41, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.12, 6]} />
          <meshStandardMaterial color="hsl(40, 70%, 60%)" />
        </mesh>
      ))}
    </group>
  );
}

function CricketBat() {
  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
      <group position={[3, 1.5, -1]} rotation={[0.3, -0.5, 0.2]}>
        {/* Blade */}
        <mesh castShadow>
          <boxGeometry args={[0.12, 0.7, 0.04]} />
          <meshStandardMaterial color="hsl(30, 50%, 55%)" roughness={0.5} />
        </mesh>
        {/* Handle */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.025, 0.4, 8]} />
          <meshStandardMaterial color="hsl(30, 30%, 35%)" roughness={0.6} />
        </mesh>
        {/* Grip */}
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.25, 8]} />
          <meshStandardMaterial color="hsl(145, 60%, 35%)" roughness={0.3} />
        </mesh>
      </group>
    </Float>
  );
}

function CricketBall() {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * 2;
      ref.current.rotation.z = state.clock.elapsedTime * 1.5;
      ref.current.position.y = -0.15 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
    }
  });

  return (
    <mesh ref={ref} position={[-2, 0.5, 2]} castShadow>
      <sphereGeometry args={[0.14, 32, 32]} />
      <meshStandardMaterial color="hsl(0, 70%, 35%)" roughness={0.3} metalness={0.1} />
    </mesh>
  );
}

function GlowingRing() {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = Math.PI / 2 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      ref.current.rotation.z = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <mesh ref={ref} position={[0, 1.5, -3]}>
      <torusGeometry args={[2.5, 0.03, 16, 100]} />
      <meshStandardMaterial
        color="hsl(145, 80%, 50%)"
        emissive="hsl(145, 80%, 40%)"
        emissiveIntensity={2}
        toneMapped={false}
      />
    </mesh>
  );
}

function FloatingParticles() {
  const count = 80;
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 25;
      pos[i * 3 + 1] = Math.random() * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 25;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="hsl(145, 70%, 50%)" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

function RotatingCamera() {
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime * 0.15;
    camera.position.x = Math.sin(t) * 8;
    camera.position.z = Math.cos(t) * 8;
    camera.position.y = 3 + Math.sin(t * 0.5) * 0.5;
    camera.lookAt(0, 0.5, 0);
  });

  return null;
}

export default function CricketScene3D() {
  return (
    <Canvas
      shadows
      camera={{ position: [8, 3, 8], fov: 50 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <fog attach="fog" args={["hsl(230, 20%, 6%)", 10, 35]} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[5, 8, 3]} intensity={1.5} castShadow color="hsl(40, 80%, 70%)" />
      <pointLight position={[-4, 4, -2]} intensity={0.8} color="hsl(145, 70%, 50%)" />
      <pointLight position={[4, 3, 4]} intensity={0.5} color="hsl(45, 90%, 55%)" />
      <spotLight position={[0, 10, 0]} angle={0.3} penumbra={0.8} intensity={2} color="hsl(145, 50%, 60%)" castShadow />

      <CricketPitch />
      <Stumps position={[0, -0.15, -5]} />
      <Stumps position={[0, -0.15, 5]} />
      <CricketBat />
      <CricketBall />
      <GlowingRing />
      <FloatingParticles />
      <Stars radius={40} depth={50} count={1500} factor={3} saturation={0.5} fade speed={1} />
      <RotatingCamera />
      <Environment preset="night" />
    </Canvas>
  );
}
