import React, { Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';

function FloatingShape({ position, color, speed, distort, scale, geometry }) {
  const meshRef = useRef();
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * speed * 0.4;
      meshRef.current.rotation.y = state.clock.elapsedTime * speed * 0.6;
    }
  });

  const getGeometry = () => {
    switch (geometry) {
      case 'icosahedron': return <icosahedronGeometry args={[1, 1]} />;
      case 'octahedron': return <octahedronGeometry args={[1, 0]} />;
      case 'dodecahedron': return <dodecahedronGeometry args={[1, 0]} />;
      case 'torus': return <torusGeometry args={[1, 0.35, 16, 100]} />;
      case 'torusKnot': return <torusKnotGeometry args={[0.8, 0.25, 128, 16]} />;
      case 'sphere': return <sphereGeometry args={[1, 32, 32]} />;
      default: return <icosahedronGeometry args={[1, 1]} />;
    }
  };

  return (
    <Float speed={speed} rotationIntensity={1.5} floatIntensity={2.5} floatingRange={[-0.2, 0.2]}>
      <mesh ref={meshRef} position={position} scale={scale}>
        {getGeometry()}
        <MeshDistortMaterial
          color={color}
          roughness={0.15}
          metalness={0.9}
          distort={distort}
          speed={speed * 1.5}
          transparent
          opacity={0.65}
        />
      </mesh>
    </Float>
  );
}

function GlassRing({ position, scale }) {
  const meshRef = useRef();
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={2} floatIntensity={1.5}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <torusGeometry args={[1, 0.15, 16, 100]} />
        <meshStandardMaterial
          color="#a5b4fc"
          roughness={0.05}
          metalness={1}
          transparent
          opacity={0.4}
        />
      </mesh>
    </Float>
  );
}

function Particles({ count = 30 }) {
  const meshRef = useRef();
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#818CF8" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

const Scene3D = ({ style }) => {
  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
      pointerEvents: 'none', zIndex: 2,
      ...style
    }}>
      <Suspense fallback={null}>
        <Canvas camera={{ position: [0, 0, 6], fov: 50 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <pointLight position={[-3, 2, 4]} intensity={0.8} color="#6366F1" />
          <pointLight position={[3, -2, 2]} intensity={0.5} color="#818CF8" />

          {/* Floating 3D shapes — reduced for performance */}
          <FloatingShape position={[-3.5, 1.2, 0]} color="#6366F1" speed={1.2} distort={0.4} scale={0.7} geometry="icosahedron" />
          <FloatingShape position={[3.2, -0.8, -1]} color="#818CF8" speed={0.8} distort={0.3} scale={0.55} geometry="octahedron" />
          <FloatingShape position={[2.5, 1.8, -0.5]} color="#a5b4fc" speed={1.5} distort={0.2} scale={0.5} geometry="torusKnot" />

          {/* Glass rings */}
          <GlassRing position={[1, 0, -1.5]} scale={0.8} />

          {/* Particles */}
          <Particles count={30} />
        </Canvas>
      </Suspense>
    </div>
  );
};

export default Scene3D;
